// Painel de Vendas PVSR HOLDING TECH BUY — contas, resgate e entregas.
// 1º cadastro vira admin. Comprador resgata código e vê link/app/login/senha entregues.
// ADM cadastra entrega (produto, link, login, senha, código), atribui comprador e revoga.
// Armazenamento: Vercel Blob PRIVADO (BLOB_READ_WRITE_TOKEN) ou pasta local em teste.
// Segredos só em env: AUTH_SECRET (sessão + criptografia das senhas entregues).
// Nada de entrega sai sem sessão válida; código guardado só como hash.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const SECRET = process.env.PAINEL_AUTH_SECRET || process.env.AUTH_SECRET || '';
const useBlob = !!process.env.BLOB_READ_WRITE_TOKEN;
const DATA_DIR = process.env.PAINEL_DATA_DIR || '/tmp/painel-data';
const ORIGENS = ['https://painel-vendas-pvsr.vercel.app'];
const U_PREFIX = 'painel/users/';
const E_PREFIX = 'painel/entregas/';
const P_PREFIX = 'painel/pedidos/';

const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const chaveUsuario = email => U_PREFIX + sha(email) + '.json';
const chaveEntrega = id => E_PREFIX + id + '.json';
const chavePedido = id => P_PREFIX + id + '.json';

async function lerJSON(k) {
  if (useBlob) {
    const { get } = require('@vercel/blob');
    try {
      const r = await get(k, { access: 'private' });
      if (!r || r.statusCode !== 200) return null;
      return JSON.parse(await new Response(r.stream).text());
    } catch (e) { return null; }
  }
  try { return JSON.parse(fs.readFileSync(path.join(DATA_DIR, k), 'utf8')); }
  catch (e) { return null; }
}
async function gravarJSON(k, obj) {
  const body = JSON.stringify(obj);
  if (useBlob) {
    const { put } = require('@vercel/blob');
    await put(k, body, { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
    return;
  }
  fs.mkdirSync(path.dirname(path.join(DATA_DIR, k)), { recursive: true });
  fs.writeFileSync(path.join(DATA_DIR, k), body);
}
async function apagarJSON(k) {
  if (useBlob) {
    const { del } = require('@vercel/blob');
    try { await del(k); } catch (e) {}
    return;
  }
  try { fs.unlinkSync(path.join(DATA_DIR, k)); } catch (e) {}
}
async function listar(prefix) {
  if (useBlob) {
    const { list, get } = require('@vercel/blob');
    const { blobs } = await list({ prefix, limit: 1000 });
    const lidos = await Promise.all(blobs.map(async b => {
      try {
        const r = await get(b.pathname, { access: 'private' });
        if (r && r.statusCode === 200) return JSON.parse(await new Response(r.stream).text());
      } catch (e) {}
      return null;
    }));
    return lidos.filter(Boolean);
  }
  const dir = path.join(DATA_DIR, prefix);
  try {
    return fs.readdirSync(dir).filter(f => f.endsWith('.json'))
      .map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  } catch (e) { return []; }
}
const lerUsuario = email => lerJSON(chaveUsuario(email));
const gravarUsuario = u => gravarJSON(chaveUsuario(u.email), u);
const gravarEntrega = e => gravarJSON(chaveEntrega(e.id), e);
const gravarPedido = p => gravarJSON(chavePedido(p.id), p);

// Senha entregue: AES-256-GCM com chave derivada do AUTH_SECRET (nunca em texto puro no Blob).
function chaveAES() { return crypto.createHash('sha256').update('painel-entrega:' + SECRET).digest(); }
function cifrar(texto) {
  if (!texto) return '';
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', chaveAES(), iv);
  const enc = Buffer.concat([c.update(String(texto), 'utf8'), c.final()]);
  return [iv.toString('base64url'), c.getAuthTag().toString('base64url'), enc.toString('base64url')].join('.');
}
function decifrar(valor) {
  if (!valor) return '';
  try {
    const [iv, tag, enc] = valor.split('.').map(s => Buffer.from(s, 'base64url'));
    const d = crypto.createDecipheriv('aes-256-gcm', chaveAES(), iv);
    d.setAuthTag(tag);
    return Buffer.concat([d.update(enc), d.final()]).toString('utf8');
  } catch (e) { return ''; }
}

const hashSenha = (senha, salt) => crypto.scryptSync(senha, salt, 64).toString('hex');
function senhaConfere(senha, u) {
  const h = Buffer.from(hashSenha(senha, u.salt), 'hex');
  const esp = Buffer.from(u.senhaHash, 'hex');
  return h.length === esp.length && crypto.timingSafeEqual(h, esp);
}
function fazerToken(email) {
  const payload = Buffer.from(JSON.stringify({ email, exp: Date.now() + 30 * 24 * 3600 * 1000 })).toString('base64url');
  return payload + '.' + crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
}
function verificarToken(token) {
  if (!token || !SECRET) return null;
  const p = token.split('.');
  if (p.length !== 2) return null;
  const esp = crypto.createHmac('sha256', SECRET).update(p[0]).digest('base64url');
  const a = Buffer.from(p[1]), b = Buffer.from(esp);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const d = JSON.parse(Buffer.from(p[0], 'base64url').toString());
    return (!d.email || d.exp < Date.now()) ? null : d.email;
  } catch (e) { return null; }
}
function emailDaSessao(req) {
  const h = req.headers.authorization || '';
  if (h.startsWith('Bearer ')) { const e = verificarToken(h.slice(7)); if (e) return e; }
  const m = (req.headers.cookie || '').match(/(?:^|;\s*)painel_sessao=([^;]+)/);
  return m ? verificarToken(decodeURIComponent(m[1])) : null;
}
const publico = u => ({ nome: u.nome, email: u.email, contato: u.contato || '', papel: u.papel, status: u.status, criadoEm: u.criadoEm });
function entregaPublica(e) {
  return {
    id: e.id, produto: e.produto, link: e.link || '', login: e.login || '',
    senha: decifrar(e.senhaCifrada), instrucoes: e.instrucoes || '',
    status: e.status, criadoEm: e.criadoEm, resgatadoEm: e.resgatadoEm || null
  };
}
function pedidoPublico(p, paraAdmin) {
  const o = {
    id: p.id, produto: p.produto, nome: p.nome, contato: p.contato,
    observacao: p.observacao || '', status: p.status,
    criadoEm: p.criadoEm, atualizadoEm: p.atualizadoEm || p.criadoEm,
    codigo: p.status === 'entregue' ? decifrar(p.codigoCifrado) : ''
  };
  if (paraAdmin) o.compradorEmail = p.compradorEmail;
  return o;
}
function cors(req, res) {
  const origem = req.headers.origin || '';
  if (ORIGENS.includes(origem) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origem)) {
    res.setHeader('Access-Control-Allow-Origin', origem);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}
function enviar(res, codigo, obj, cookie) {
  res.statusCode = codigo;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (cookie) res.setHeader('Set-Cookie', cookie);
  res.end(JSON.stringify(obj));
}
const cookieSessao = t => 'painel_sessao=' + encodeURIComponent(t) +
  '; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=' + (30 * 24 * 3600);
async function lerCorpo(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  let bruto = '';
  for await (const p of req) { bruto += p; if (bruto.length > 65536) return {}; }
  try { return JSON.parse(bruto || '{}'); } catch (e) { return {}; }
}
const normEmail = e => String(e || '').trim().toLowerCase();
const normCodigo = c => String(c || '').trim().toUpperCase().replace(/\s+/g, '');
const novoCodigoRecuperacao = () => 'PVSR-REC-' + crypto.randomBytes(6).toString('hex').toUpperCase();
const hashRecuperacao = c => sha('recuperacao:' + normCodigo(c));
const texto = (v, max) => String(v || '').trim().slice(0, max);

module.exports = async (req, res) => {
  cors(req, res);
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  try {
    if (!SECRET) return enviar(res, 500, { erro: 'Servidor sem chave de sessão configurada.' });
    if (!useBlob && !process.env.PAINEL_DATA_DIR && process.env.VERCEL) {
      return enviar(res, 500, { erro: 'Armazenamento ainda não conectado (Blob privado).' });
    }
    if (req.method !== 'POST') return enviar(res, 405, { erro: 'Método não permitido.' });
    const b = await lerCorpo(req);
    const acao = String(b.acao || '');

    if (acao === 'status-publico') {
      const usuarios = await listar(U_PREFIX);
      return enviar(res, 200, { temAdmin: usuarios.some(u => u.papel === 'admin') });
    }
    if (acao === 'criar' || acao === 'entrar' || acao === 'recuperar') {
      const email = normEmail(b.email), senha = String(b.senha || '').slice(0, 200);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return enviar(res, 400, { erro: 'Informe um e-mail válido.' });
      if (acao === 'criar') {
        if (senha.length < 8) return enviar(res, 400, { erro: 'A senha precisa de pelo menos 8 caracteres.' });
        const nome = texto(b.nome, 80);
        if (!nome) return enviar(res, 400, { erro: 'Informe seu nome.' });
        if (await lerUsuario(email)) return enviar(res, 409, { erro: 'Já existe conta com esse e-mail. Entre ou recupere o acesso.' });
        const primeiro = (await listar(U_PREFIX)).length === 0;
        const salt = crypto.randomBytes(16).toString('hex');
        const codigoRecuperacao = novoCodigoRecuperacao();
        const u = {
          nome, email, contato: texto(b.contato, 40), salt, senhaHash: hashSenha(senha, salt),
          recuperacaoHash: hashRecuperacao(codigoRecuperacao),
          papel: primeiro ? 'admin' : 'comprador', status: 'autorizado',
          criadoEm: new Date().toISOString()
        };
        await gravarUsuario(u);
        const token = fazerToken(email);
        return enviar(res, 201, { token, usuario: publico(u), codigoRecuperacao }, cookieSessao(token));
      }
      if (acao === 'recuperar') {
        if (senha.length < 8) return enviar(res, 400, { erro: 'A nova senha precisa de pelo menos 8 caracteres.' });
        const u = await lerUsuario(email);
        const confere = u && u.recuperacaoHash &&
          crypto.timingSafeEqual(Buffer.from(hashRecuperacao(b.codigo)), Buffer.from(u.recuperacaoHash));
        if (!confere) return enviar(res, 401, { erro: 'E-mail ou código de recuperação incorretos.' });
        if (u.status !== 'autorizado') return enviar(res, 403, { erro: 'Conta revogada. Fale com o atendimento.' });
        u.salt = crypto.randomBytes(16).toString('hex');
        u.senhaHash = hashSenha(senha, u.salt);
        const codigoRecuperacao = novoCodigoRecuperacao();
        u.recuperacaoHash = hashRecuperacao(codigoRecuperacao);
        await gravarUsuario(u);
        const token = fazerToken(email);
        return enviar(res, 200, { token, usuario: publico(u), codigoRecuperacao }, cookieSessao(token));
      }
      if (senha.length < 6) return enviar(res, 400, { erro: 'Informe sua senha.' });
      const u = await lerUsuario(email);
      if (!u || !senhaConfere(senha, u)) return enviar(res, 401, { erro: 'E-mail ou senha incorretos.' });
      if (u.status !== 'autorizado') return enviar(res, 403, { erro: 'Conta revogada. Fale com o atendimento.' });
      const token = fazerToken(email);
      return enviar(res, 200, { token, usuario: publico(u) }, cookieSessao(token));
    }

    const emailSessao = emailDaSessao(req);
    if (!emailSessao) return enviar(res, 401, { erro: 'Entre na sua conta primeiro.' });
    const eu = await lerUsuario(emailSessao);
    if (!eu) return enviar(res, 404, { erro: 'Conta não encontrada.' });
    if (eu.status !== 'autorizado') return enviar(res, 403, { erro: 'Conta revogada. Fale com o atendimento.' });

    if (acao === 'sair') return enviar(res, 200, { ok: true },
      'painel_sessao=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0');
    if (acao === 'eu') return enviar(res, 200, { usuario: publico(eu) });
    if (acao === 'perfil-atualizar') {
      const nome = texto(b.nome, 80);
      if (!nome) return enviar(res, 400, { erro: 'Informe seu nome.' });
      eu.nome = nome; eu.contato = texto(b.contato, 40);
      await gravarUsuario(eu);
      return enviar(res, 200, { ok: true, usuario: publico(eu) });
    }
    if (acao === 'trocar-senha') {
      const atual = String(b.senhaAtual || '').slice(0, 200), nova = String(b.senhaNova || '').slice(0, 200);
      if (nova.length < 8) return enviar(res, 400, { erro: 'A nova senha precisa de pelo menos 8 caracteres.' });
      if (!senhaConfere(atual, eu)) return enviar(res, 401, { erro: 'Senha atual incorreta.' });
      eu.salt = crypto.randomBytes(16).toString('hex');
      eu.senhaHash = hashSenha(nova, eu.salt);
      const codigoRecuperacao = novoCodigoRecuperacao();
      eu.recuperacaoHash = hashRecuperacao(codigoRecuperacao);
      await gravarUsuario(eu);
      return enviar(res, 200, { ok: true, codigoRecuperacao });
    }

    if (acao === 'minhas') {
      const todas = await listar(E_PREFIX);
      const minhas = todas
        .filter(e => e.compradorEmail === eu.email && e.status === 'ativa')
        .sort((x, y) => String(y.criadoEm).localeCompare(String(x.criadoEm)))
        .map(entregaPublica);
      return enviar(res, 200, { entregas: minhas });
    }

    if (acao === 'resgatar') {
      const codigo = normCodigo(b.codigo);
      if (codigo.length < 6) return enviar(res, 400, { erro: 'Informe o código de resgate.' });
      const hash = sha('codigo:' + codigo);
      const todas = await listar(E_PREFIX);
      const e = todas.find(x => x.codigoHash === hash);
      if (!e) return enviar(res, 404, { erro: 'Código não encontrado. Confira e tente de novo.' });
      if (e.status !== 'ativa') return enviar(res, 403, { erro: 'Este acesso foi revogado. Fale com o atendimento.' });
      if (e.compradorEmail && e.compradorEmail !== eu.email) {
        return enviar(res, 403, { erro: 'Este código já foi resgatado por outra conta.' });
      }
      if (!e.compradorEmail) {
        e.compradorEmail = eu.email;
        e.resgatadoEm = new Date().toISOString();
        await gravarEntrega(e);
      }
      return enviar(res, 200, { ok: true, entrega: entregaPublica(e) });
    }

    if (acao === 'pedido-criar') {
      const produto = texto(b.produto, 120), nome = texto(b.nome, 80) || eu.nome;
      const contato = texto(b.contato, 120), observacao = texto(b.observacao, 2000);
      if (!produto) return enviar(res, 400, { erro: 'Escolha o produto do pedido.' });
      if (!contato) return enviar(res, 400, { erro: 'Informe um contato (WhatsApp ou e-mail).' });
      const meus = (await listar(P_PREFIX)).filter(x => x.compradorEmail === eu.email);
      if (meus.filter(x => x.status === 'pendente').length >= 10) {
        return enviar(res, 429, { erro: 'Você já tem muitos pedidos aguardando. Aguarde o atendimento.' });
      }
      const pedido = {
        id: crypto.randomBytes(9).toString('hex'), produto, nome, contato, observacao,
        compradorEmail: eu.email, status: 'pendente', codigoCifrado: '', entregaId: null,
        criadoEm: new Date().toISOString(), atualizadoEm: new Date().toISOString()
      };
      await gravarPedido(pedido);
      return enviar(res, 201, { ok: true, pedido: pedidoPublico(pedido) });
    }
    if (acao === 'meus-pedidos') {
      const pedidos = (await listar(P_PREFIX))
        .filter(x => x.compradorEmail === eu.email)
        .sort((x, y) => String(y.criadoEm).localeCompare(String(x.criadoEm)))
        .map(x => pedidoPublico(x));
      return enviar(res, 200, { pedidos });
    }

    // ADM
    if (acao.startsWith('admin-')) {
      if (eu.papel !== 'admin') return enviar(res, 403, { erro: 'Só o administrador pode ver isso.' });

      if (acao === 'admin-listar') {
        const usuarios = (await listar(U_PREFIX))
          .sort((x, y) => String(x.criadoEm).localeCompare(String(y.criadoEm))).map(publico);
        const entregas = (await listar(E_PREFIX))
          .sort((x, y) => String(y.criadoEm).localeCompare(String(x.criadoEm)))
          .map(e => Object.assign(entregaPublica(e), {
            compradorEmail: e.compradorEmail || '', temCodigo: !!e.codigoHash
          }));
        const pedidos = (await listar(P_PREFIX))
          .sort((x, y) => String(y.criadoEm).localeCompare(String(x.criadoEm)))
          .map(x => pedidoPublico(x, true));
        return enviar(res, 200, { usuarios, entregas, pedidos });
      }

      if (acao === 'admin-entrega-criar') {
        const produto = texto(b.produto, 120);
        if (!produto) return enviar(res, 400, { erro: 'Informe o produto.' });
        const link = texto(b.link, 500);
        if (link && !/^https?:\/\//i.test(link)) return enviar(res, 400, { erro: 'Link precisa começar com http:// ou https://' });
        const compradorEmail = normEmail(b.compradorEmail);
        if (compradorEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(compradorEmail)) {
          return enviar(res, 400, { erro: 'E-mail do comprador inválido.' });
        }
        let codigo = normCodigo(b.codigo);
        if (!codigo) codigo = 'PVSR-' + crypto.randomBytes(6).toString('hex').toUpperCase();
        if (codigo.length < 6) return enviar(res, 400, { erro: 'Código precisa de pelo menos 6 caracteres.' });
        const hash = sha('codigo:' + codigo);
        const existentes = await listar(E_PREFIX);
        if (existentes.some(x => x.codigoHash === hash)) {
          return enviar(res, 409, { erro: 'Já existe entrega com esse código.' });
        }
        const e = {
          id: crypto.randomBytes(9).toString('hex'),
          produto, link, login: texto(b.login, 200),
          senhaCifrada: cifrar(texto(b.senha, 200)),
          instrucoes: texto(b.instrucoes, 1000),
          codigoHash: hash, compradorEmail: compradorEmail || null,
          status: 'ativa', criadoEm: new Date().toISOString(), resgatadoEm: null
        };
        await gravarEntrega(e);
        // Código volta UMA vez pro admin entregar ao comprador (não fica guardado em texto).
        return enviar(res, 201, { ok: true, codigo, entrega: entregaPublica(e) });
      }

      if (acao === 'admin-entrega-decidir') {
        const id = texto(b.id, 40), decisao = String(b.decisao || '');
        if (!/^[a-f0-9]+$/.test(id)) return enviar(res, 400, { erro: 'Entrega inválida.' });
        const e = await lerJSON(chaveEntrega(id));
        if (!e) return enviar(res, 404, { erro: 'Entrega não encontrada.' });
        if (decisao === 'excluir') { await apagarJSON(chaveEntrega(id)); return enviar(res, 200, { ok: true }); }
        if (decisao === 'revogar') e.status = 'revogada';
        else if (decisao === 'reativar') e.status = 'ativa';
        else if (decisao === 'atribuir') {
          const email = normEmail(b.compradorEmail);
          if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return enviar(res, 400, { erro: 'E-mail inválido.' });
          e.compradorEmail = email || null;
          if (!email) e.resgatadoEm = null;
        } else return enviar(res, 400, { erro: 'Decisão inválida.' });
        await gravarEntrega(e);
        return enviar(res, 200, { ok: true, entrega: entregaPublica(e) });
      }

      if (acao === 'admin-pedido-decidir') {
        const id = texto(b.id, 40), decisao = String(b.decisao || '');
        if (!/^[a-f0-9]+$/.test(id)) return enviar(res, 400, { erro: 'Pedido inválido.' });
        const pedido = await lerJSON(chavePedido(id));
        if (!pedido) return enviar(res, 404, { erro: 'Pedido não encontrado.' });
        if (decisao === 'aprovar') {
          if (pedido.status !== 'pendente') return enviar(res, 409, { erro: 'Só pedido aguardando pode ser aprovado.' });
          pedido.status = 'aprovado';
        } else if (decisao === 'recusar') {
          if (pedido.status === 'entregue' || pedido.status === 'recusado') return enviar(res, 409, { erro: 'Pedido já finalizado.' });
          pedido.status = 'recusado';
        } else if (decisao === 'entregar') {
          if (pedido.status === 'entregue') return enviar(res, 409, { erro: 'Pedido já entregue.' });
          if (pedido.status === 'recusado') return enviar(res, 409, { erro: 'Pedido recusado não pode ser entregue.' });
          const link = texto(b.link, 500);
          if (link && !/^https?:\/\//i.test(link)) return enviar(res, 400, { erro: 'Link precisa começar com http:// ou https://' });
          let codigo = normCodigo(b.codigo);
          if (!codigo) codigo = 'PVSR-' + crypto.randomBytes(6).toString('hex').toUpperCase();
          if (codigo.length < 6) return enviar(res, 400, { erro: 'Código precisa de pelo menos 6 caracteres.' });
          const hash = sha('codigo:' + codigo);
          const existentes = await listar(E_PREFIX);
          if (existentes.some(x => x.codigoHash === hash)) return enviar(res, 409, { erro: 'Já existe entrega com esse código.' });
          const entrega = {
            id: crypto.randomBytes(9).toString('hex'), produto: pedido.produto, link,
            login: texto(b.login, 200), senhaCifrada: cifrar(texto(b.senha, 200)),
            instrucoes: texto(b.instrucoes, 1000), codigoHash: hash,
            compradorEmail: null, status: 'ativa',
            criadoEm: new Date().toISOString(), resgatadoEm: null
          };
          await gravarEntrega(entrega);
          pedido.status = 'entregue'; pedido.entregaId = entrega.id;
          pedido.codigoCifrado = cifrar(codigo);
          pedido.atualizadoEm = new Date().toISOString();
          await gravarPedido(pedido);
          return enviar(res, 200, { ok: true, codigo, pedido: pedidoPublico(pedido, true) });
        } else return enviar(res, 400, { erro: 'Decisão inválida.' });
        pedido.atualizadoEm = new Date().toISOString();
        await gravarPedido(pedido);
        return enviar(res, 200, { ok: true, pedido: pedidoPublico(pedido, true) });
      }

      if (acao === 'admin-usuario-senha') {
        const alvoEmail = normEmail(b.email), nova = String(b.senha || '').slice(0, 200);
        if (nova.length < 8) return enviar(res, 400, { erro: 'A nova senha precisa de pelo menos 8 caracteres.' });
        const alvo = await lerUsuario(alvoEmail);
        if (!alvo) return enviar(res, 404, { erro: 'Cadastro não encontrado.' });
        alvo.salt = crypto.randomBytes(16).toString('hex');
        alvo.senhaHash = hashSenha(nova, alvo.salt);
        await gravarUsuario(alvo);
        return enviar(res, 200, { ok: true });
      }
      if (acao === 'admin-usuario-decidir') {
        const alvoEmail = normEmail(b.email), decisao = String(b.decisao || '');
        if (alvoEmail === eu.email) return enviar(res, 400, { erro: 'Você não pode mudar a própria conta.' });
        const alvo = await lerUsuario(alvoEmail);
        if (!alvo) return enviar(res, 404, { erro: 'Cadastro não encontrado.' });
        if (decisao === 'revogar') alvo.status = 'revogado';
        else if (decisao === 'autorizar') alvo.status = 'autorizado';
        else return enviar(res, 400, { erro: 'Decisão inválida.' });
        await gravarUsuario(alvo);
        return enviar(res, 200, { ok: true, usuario: publico(alvo) });
      }
    }
    return enviar(res, 400, { erro: 'Ação inválida.' });
  } catch (e) {
    return enviar(res, 500, { erro: 'Erro no servidor. Tente de novo.' });
  }
};
