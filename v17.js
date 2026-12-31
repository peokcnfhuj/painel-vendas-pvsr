/* PVSR v17 — atualizacao 30/12/2026. Nao altera login, pedidos nem exclusoes:
   usa as mesmas funcoes render/card/post/painelEscolherPedido do painel. */
(function(){
'use strict';
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
/* ---------- capas desenhadas (sem emoji, sem foto inventada) ---------- */
function capa(tipo,titulo,sub){
 var desenho='';
 if(tipo==='lugares')desenho='<circle cx="600" cy="215" r="120" fill="none" stroke="#d4af37" stroke-width="2" opacity=".55"/><circle cx="600" cy="215" r="74" fill="none" stroke="#7ea2e8" stroke-width="2" opacity=".6"/><path d="M600 130c-34 0-58 24-58 54 0 40 58 96 58 96s58-56 58-96c0-30-24-54-58-54z" fill="none" stroke="#f0d98c" stroke-width="5"/><circle cx="600" cy="186" r="19" fill="#d4af37"/><path d="M120 420c150-70 300 30 470-20 120-35 230 10 330-30" fill="none" stroke="#3b6fe0" stroke-width="3" opacity=".7"/>';
 else if(tipo==='compras')desenho='<path d="M470 360l90-95 70 55 130-150" fill="none" stroke="#f0d98c" stroke-width="6" stroke-linecap="round"/><path d="M700 165h62v62" fill="none" stroke="#d4af37" stroke-width="6" stroke-linecap="round"/><circle cx="470" cy="360" r="13" fill="#d4af37"/><circle cx="630" cy="320" r="13" fill="#7ea2e8"/><path d="M430 420h420" stroke="#54688f" stroke-width="2"/><path d="M470 420v-40M560 420v-70M650 420v-52M740 420v-105" stroke="#3b6fe0" stroke-width="14" opacity=".55"/>';
 else if(tipo==='campeoes')desenho='<path d="M520 120h160v70c0 62-34 104-80 104s-80-42-80-104z" fill="none" stroke="#f0d98c" stroke-width="5"/><path d="M520 145h-55c0 55 28 88 72 96M680 145h55c0 55-28 88-72 96" fill="none" stroke="#d4af37" stroke-width="5"/><path d="M600 294v52M535 392h130M560 346h80l14 46H546z" fill="none" stroke="#c9d4e8" stroke-width="5" stroke-linejoin="round"/><path d="M600 160l13 27 30 4-22 21 6 30-27-15-27 15 6-30-22-21 30-4z" fill="#d4af37"/>';
 else desenho='<circle cx="600" cy="230" r="105" fill="none" stroke="#d4af37" stroke-width="2" opacity=".6"/><circle cx="600" cy="230" r="62" fill="none" stroke="#7ea2e8" stroke-width="2" opacity=".65"/><path d="M600 150v160M520 230h160" stroke="#f0d98c" stroke-width="3" opacity=".8"/>';
 var svg='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0a1730"/><stop offset=".55" stop-color="#050b18"/><stop offset="1" stop-color="#0d1020"/></linearGradient></defs><rect width="1200" height="675" fill="url(#g)"/><g fill="#c9d4e8"><circle cx="130" cy="90" r="2"/><circle cx="300" cy="150" r="1.6"/><circle cx="1020" cy="100" r="2"/><circle cx="900" cy="540" r="1.6"/><circle cx="180" cy="540" r="1.8"/><circle cx="1080" cy="300" r="1.5"/></g>'+desenho+'<text x="70" y="560" font-family="Georgia,serif" font-size="52" fill="#eef2fb">'+esc(titulo)+'</text><text x="72" y="605" font-family="Arial,sans-serif" font-size="24" letter-spacing="5" fill="#d4af37">'+esc(sub)+'</text><rect x="70" y="70" width="64" height="3" fill="#d4af37"/></svg>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
var artOriginal=(typeof art==='function')?art:null;
if(artOriginal){art=function(p){if(p&&typeof p.a==='string'&&p.a.indexOf('v17-')===0){var t=p.a.slice(4);return capa(t,p.n,'PVSR HOLDING TECH BUY')}return artOriginal(p)}}
/* ---------- catalogo: Arcanum lancado + dois Radar novos ---------- */
var astro=null;
P.forEach(function(p){if(/Arcanum Astroflow/i.test(p.n))astro=p});
if(astro){
 astro.s='Lançado em 23/12/2026';
 astro.t='Pago ou anúncios';
 astro.u='https://arcanum-astroflow-jornal.vercel.app/';
 astro.d='Jornal de astrologia já lançado: prévia grátis para conhecer e edição completa por R$ 13,90 no gift card. Céu do dia, mapa e leituras em linguagem clara, direto no celular.';
 astro.q='Para quem gosta de astrologia e quer uma leitura completa, bonita e fácil de acompanhar todo dia, sem complicação.';
 astro.r='Prévia grátis para experimentar e, na edição completa (R$ 13,90 por gift card), o jornal inteiro liberado com todas as leituras.';
}
function jaTem(nome){return P.some(function(p){return p.n===nome})}
if(!jaTem('Radar PVSR de lugares'))P.push({n:'Radar PVSR de lugares',c:'Apps',s:'No ar',t:'Pago ou anúncios',u:'https://radar-pvsr.vercel.app',a:'v17-lugares',
 d:'Acha qualquer lugar para ir pela sua localização ou pela descrição do que você procura: mapa GPS 3D, roteiro montado com IA e blog de ideias. Público, com anúncio.',
 q:'Para quem quer decidir onde ir sem perder tempo: passeio, comida, serviço ou um lugar novo na cidade ou em viagem.',
 r:'Acesso ao Radar de lugares no navegador, com busca por localização ou descrição, mapa GPS 3D, roteiro com IA e blog.'});
if(!jaTem('Radar de compras e revendas PVSR'))P.push({n:'Radar de compras e revendas PVSR',c:'Apps',s:'No ar',t:'Pago ou anúncios',u:'https://radar-pvsr-compras-nine.vercel.app',a:'v17-compras',
 d:'Varre os marketplaces pelo menor preço real, com foto do anúncio, referência FIPE e cálculo do lucro de revenda. Com extensão para o Chrome.',
 q:'Para quem compra para usar ou revender e quer enxergar o preço de verdade antes de fechar negócio.',
 r:'Acesso ao Radar de compras e revendas, com varredura de marketplaces, foto, FIPE, estimativa de lucro de revenda e extensão Chrome.'});
/* ---------- em andamento: sai Arcanum, entra Campeoes de Vendas ---------- */
for(var i=AND.length-1;i>=0;i--){if(/Arcanum Astroflow/i.test(AND[i].n))AND.splice(i,1)}
var campeoes={n:'Radar PVSR — Campeões de Vendas',c:'Em andamento',s:'Em andamento',t:'Em breve',u:'',a:'v17-campeoes',
 d:'App no estilo Radar que acha o que mais está vendendo em todos os sites — ou num site específico, colando o link ou abrindo a loja. Em andamento, chegando.',
 q:'Para quem vende ou quer vender e precisa saber, sem achismo, quais produtos estão saindo mais.',
 r:'Projeto em andamento: ainda sem link e sem preço. Entre na lista pelo botão Pedir para ser avisado quando chegar.'};
if(!AND.some(function(p){return p.n===campeoes.n}))AND.push(campeoes);
/* ---------- contadores, grade e lista de pedidos ---------- */
function txt(id,v){var e=document.getElementById(id);if(e)e.textContent=v}
txt('st-total',P.length);
txt('st-free',P.filter(function(p){return p.t!=='Pago ou anúncios'}).length);
txt('st-paid',P.filter(function(p){return p.t==='Pago ou anúncios'}).length);
txt('st-and',AND.length);
if(typeof render==='function')render();
var gradeAnd=document.getElementById('grid-andamento');
if(gradeAnd){
 $$('.card',gradeAnd).forEach(function(card){var h=card.querySelector('h3');if(h&&/Arcanum Astroflow/i.test(h.textContent))card.remove()});
 var modelo=$('.card',gradeAnd);
 if(modelo&&!$$('.card',gradeAnd).some(function(c){var h=c.querySelector('h3');return h&&h.textContent.trim()===campeoes.n})){
  var novo=modelo.cloneNode(true);
  var img=novo.querySelector('img');if(img){img.src=capa('campeoes',campeoes.n,'EM ANDAMENTO');img.alt=campeoes.n}
  var h3=novo.querySelector('h3');if(h3)h3.textContent=campeoes.n;
  var desc=novo.querySelector('.desc');if(desc)desc.textContent=campeoes.d;

setTimeout(function(){document.querySelectorAll('.card p').forEach(function(p){var t=p.textContent.trim();if(t==='Você recebe: Leitura gratuita e completa para compartilhar.'||t.indexOf('Você recebe: App grátis de astrologia')===0||t.indexOf('Você recebe: Entrar na lista de espera')===0)p.remove()})},900);

/* correcao final v19 */
setTimeout(function(){
 var mapa={
 'Arcanum Astroflow Jornal':'Você recebe: prévia grátis para experimentar e, na edição completa (R$ 13,90 por gift card), o jornal inteiro liberado com todas as leituras.',
 'Radar PVSR de lugares':'Você recebe: acesso ao Radar de lugares no navegador, com busca por localização ou descrição, mapa GPS 3D, roteiro com IA e blog.',
 'Radar de compras e revendas PVSR':'Você recebe: acesso ao Radar de compras e revendas, com varredura de marketplaces, foto, FIPE, estimativa de lucro de revenda e extensão Chrome.',
 'Radar PVSR — Campeões de Vendas':'Você recebe: projeto em andamento, ainda sem link e sem preço. Entre na lista pelo botão Pedir para ser avisado quando chegar.'};
 document.querySelectorAll('.card').forEach(function(c){
  var h=c.querySelector('h2,h3');if(!h)return;var nome=h.textContent.trim();if(!mapa[nome])return;
  var achou=false;
  c.querySelectorAll('p').forEach(function(p){if(p.textContent.indexOf('Você recebe:')===0){p.textContent=mapa[nome];achou=true}});
  if(!achou){var p=document.createElement('p');p.textContent=mapa[nome];var b=c.querySelector('.btn-ver-projeto');if(b)c.insertBefore(p,b);else c.appendChild(p)}
 });
 var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),nos=[];while(w.nextNode())nos.push(w.nextNode());
 nos.forEach(function(n){
  if(n.nodeValue.indexOf('Arcanum Astroflow Jornal (lançamento')>-1)n.nodeValue=n.nodeValue.replace('Arcanum Astroflow Jornal (lançamento 23/12/2026)','Radar PVSR — Campeões de Vendas');
  if(n.nodeValue.indexOf('Arcanum Jornal, Astroflow e PVSR INVEST')>-1)n.nodeValue=n.nodeValue.replace('Arcanum Jornal, Astroflow e PVSR INVEST','Arcanum Jornal e PVSR INVEST — e o Astroflow já lançado, com prévia grátis');
 });
},600);
  $$('.tag',novo).forEach(function(t){if(/andamento|breve|lan/i.test(t.textContent))t.textContent='Em andamento'});
  $$('a',novo).forEach(function(a){if(/abrir/i.test(a.textContent))a.remove()});
  $$('button',novo).forEach(function(b){
   if(/pedir/i.test(b.textContent)){b.removeAttribute('data-p');b.onclick=function(){if(typeof painelEscolherPedido==='function')painelEscolherPedido(campeoes.n+' (em andamento)')}} 
   else if(/divulgar|copiar/i.test(b.textContent)){b.removeAttribute('data-s');b.onclick=function(){if(typeof copy==='function'&&typeof postAnd==='function')copy(postAnd(campeoes))}}
  });
  gradeAnd.appendChild(novo);
 }
}
var sel=document.getElementById('order-produto'),dl=document.getElementById('order-produtos');
if(sel)sel.innerHTML='';if(dl)dl.innerHTML='';
if(typeof painelPopularProdutos==='function')painelPopularProdutos();
/* ---------- textos que citavam o Arcanum como futuro ---------- */
function trocarTextos(raiz,pares){
 if(!raiz)return;
 var walker=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT),nos=[];
 while(walker.nextNode())nos.push(walker.currentNode);
 nos.forEach(function(no){var v=no.nodeValue;pares.forEach(function(par){v=v.split(par[0]).join(par[1])});no.nodeValue=v});
}
var pares=[['18 projetos','20 projetos'],['Arcanum Astroflow, ',''],['Arcanum Astroflow (lançamento 23/12/2026)','Arcanum Astroflow (já lançado em 23/12/2026)'],['lançamento marcado para 23/12/2026','já lançado em 23/12/2026'],['em andamento (Arcanum Astroflow','em andamento (Radar PVSR — Campeões de Vendas']];
['.hero','.faq','#postlist','#andamento'].forEach(function(s){trocarTextos($(s),pares)});
/* ---------- polimento: sem emoji como objeto ---------- */
$$('.mi').forEach(function(e){e.textContent='—'});
$$('.chooser button,.sec-head h2,.kick').forEach(function(e){
 var walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),no=walker.nextNode();
 if(no)no.nodeValue=no.nodeValue.replace(/^[^\p{L}\p{N}]+/u,'');
});
/* ---------- pagina propria de cada projeto ---------- */
var pagina=document.createElement('div');pagina.id='v17-pagina';pagina.setAttribute('role','dialog');pagina.setAttribute('aria-modal','true');document.body.appendChild(pagina);
function fecharPagina(){pagina.classList.remove('aberta');document.body.style.overflow='';if(location.hash.indexOf('#projeto=')===0||location.hash.indexOf('#blog=')===0)history.replaceState(null,'',location.pathname+location.search)}
function acharProjeto(nome){
 var p=P.filter(function(x){return x.n===nome})[0];if(p)return{p:p,tipo:'catalogo'};
 p=AND.filter(function(x){return x.n===nome})[0];if(p)return{p:p,tipo:'andamento'};
 if(typeof SERV!=='undefined'){p=SERV.filter(function(x){return x.n===nome})[0];if(p)return{p:p,tipo:'servico'}}
 return null;
}
function abrirProjeto(nome){
 var achado=acharProjeto(nome);if(!achado)return;
 var p=achado.p,img=(typeof art==='function')?art(p):'';
 var meta=[p.c,p.s,p.t].filter(Boolean).join('  ·  ');
 var link=(p.u&&/^https?:/.test(p.u))?'<a class="btn btn-ghost" href="'+esc(p.u)+'" target="_blank" rel="noopener">Abrir projeto</a>':'';
 pagina.innerHTML='<div class="v17-inner"><button class="v17-voltar" id="v17-voltar">← Voltar ao painel</button>'+
 '<div class="v17-capa"><img src="'+esc(img)+'" alt="Capa de '+esc(p.n)+'"></div>'+
 '<div class="v17-meta" style="margin-top:24px">'+esc(meta)+'</div>'+
 '<h2 class="v17-titulo">'+esc(p.n)+'</h2>'+
 '<p class="v17-texto">'+esc(p.d||'')+'</p>'+
 '<div class="v17-blocos"><div class="v17-bloco"><h4>Para quem serve</h4><p>'+esc(p.q||'Para quem quer conhecer o projeto e decidir com calma, vendo tudo antes de pedir.')+'</p></div>'+
 '<div class="v17-bloco"><h4>O que você recebe</h4><p>'+esc(p.r||(achado.tipo==='andamento'?'Projeto em andamento: entre na lista pelo botão Pedir e seja avisado quando chegar.':'Acesso ao projeto e acompanhamento pelo painel PVSR.'))+'</p></div></div>'+
 '<div class="v17-secao-rotulo">Galeria</div><div class="v17-galeria"><img src="'+esc(img)+'" alt=""><img src="'+esc(img)+'" alt=""><img src="'+esc(img)+'" alt=""></div>'+
 '<div class="v17-acoes"><button class="btn btn-gold" id="v17-pedir">Pedir</button><button class="btn btn-ghost" id="v17-divulgar">Divulgar</button>'+link+'</div></div>';
 pagina.classList.add('aberta');pagina.scrollTop=0;document.body.style.overflow='hidden';
 history.replaceState(null,'','#projeto='+encodeURIComponent(p.n));
 $('#v17-voltar').onclick=fecharPagina;
 $('#v17-pedir').onclick=function(){fecharPagina();if(typeof painelEscolherPedido==='function')painelEscolherPedido(achado.tipo==='andamento'?p.n+' (em andamento)':p.n)};
 $('#v17-divulgar').onclick=function(){if(typeof copy!=='function')return;if(achado.tipo==='andamento'&&typeof postAnd==='function')copy(postAnd(p));else if(achado.tipo==='servico'&&typeof postServ==='function')copy(postServ(p));else if(typeof post==='function')copy(post(p))};
}
function injetarBotoes(){
 $$('.card').forEach(function(card){
  var h=card.querySelector('h3'),body=card.querySelector('.body')||card;
  if(!h||card.querySelector('.btn-ver-projeto'))return;
  var nome=h.textContent.trim();if(!acharProjeto(nome))return;
  var b=document.createElement('button');b.className='btn-ver-projeto';b.type='button';b.textContent='Ver página do projeto';
  b.onclick=function(){abrirProjeto(nome)};body.appendChild(b);
 });
}
injetarBotoes();
new MutationObserver(function(){injetarBotoes()}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('keydown',function(e){if(e.key==='Escape')fecharPagina()});
/* ---------- blog de novidades (2 edicoes por dia: manha e noite) ----------
   Para publicar a edicao do dia, acrescente um objeto no topo desta lista. */
var BLOG=[
 {data:'30/12/2026',edicao:'Edição da noite',titulo:'Radar de compras e revendas: o preço de verdade, com foto',resumo:'O novo Radar varre os marketplaces pelo menor preço real e mostra FIPE e lucro de revenda.',texto:'Quem compra para revender conhece a cena: o mesmo produto aparece em dez anúncios, com dez preços diferentes, e o menor deles nem sempre é o que parece.\n\nO Radar de compras e revendas PVSR nasceu para encurtar esse caminho. Ele varre os marketplaces em busca do menor preço real, mostra a foto do anúncio para você conferir o que está comprando, traz a referência FIPE quando o assunto é veículo e estima o lucro de revenda antes de você fechar negócio.\n\nPara completar, há uma extensão para o Chrome, pensada para quem vive com várias abas de marketplace abertas. O Radar já está no catálogo do painel, com link para abrir, pedir e divulgar.'},
 {data:'30/12/2026',edicao:'Edição da manhã',titulo:'Dois Radar novos no ar — e o Arcanum Astroflow lançado',resumo:'Radar PVSR de lugares e Radar de compras entram no catálogo; Arcanum Astroflow saiu do em andamento.',texto:'O catálogo PVSR amanheceu maior. O Arcanum Astroflow, que estava em andamento com lançamento marcado, já lançou em 23/12/2026: a prévia é grátis e a edição completa sai por R$ 13,90 no gift card.\n\nEntraram também dois projetos novos. O Radar PVSR de lugares acha qualquer lugar para ir pela sua localização ou pela descrição do que você procura, com mapa GPS 3D, roteiro montado com IA e blog — público, com anúncio. E o Radar de compras e revendas PVSR varre os marketplaces pelo menor preço real, com foto, FIPE, lucro de revenda e extensão para o Chrome.\n\nNos bastidores, um terceiro Radar está em andamento: o Radar PVSR — Campeões de Vendas, que vai mostrar o que mais está vendendo em todos os sites ou num site específico. Ainda sem link e sem preço — quando chegar, aparece aqui primeiro.'}
];
var secaoBlog=document.createElement('section');secaoBlog.className='sec wrap';secaoBlog.id='blog';
secaoBlog.innerHTML='<div class="sec-head"><div class="kick">Blog de novidades</div><h2>Novidades PVSR, todo dia</h2><p>Duas edições por dia — manhã e noite — sobre os projetos e produtos PVSR. Conteúdo original, sem preço nem lançamento inventado.</p></div><div class="blog-grid">'+
 BLOG.map(function(b,i){return '<article class="blog-card" data-blog="'+i+'" tabindex="0"><div class="blog-edicao">'+esc(b.data)+' · '+esc(b.edicao)+'</div><h3>'+esc(b.titulo)+'</h3><p>'+esc(b.resumo)+'</p><span class="blog-ler">Ler a edição →</span></article>'}).join('')+'</div>';
var secaoPosts=document.getElementById('posts');
if(secaoPosts&&secaoPosts.parentNode)secaoPosts.parentNode.insertBefore(secaoBlog,secaoPosts);else document.body.appendChild(secaoBlog);
function abrirArtigo(i){
 var b=BLOG[i];if(!b)return;
 pagina.innerHTML='<div class="v17-inner"><button class="v17-voltar" id="v17-voltar">← Voltar ao painel</button>'+
 '<div class="v17-capa"><img src="'+capa('blog','Blog PVSR','NOVIDADES · MANHÃ E NOITE')+'" alt="Capa do blog PVSR"></div>'+
 '<div class="v17-meta" style="margin-top:24px">'+esc(b.data)+' · '+esc(b.edicao)+'</div>'+
 '<h2 class="v17-titulo">'+esc(b.titulo)+'</h2><p class="v17-texto">'+esc(b.texto)+'</p></div>';
 pagina.classList.add('aberta');pagina.scrollTop=0;document.body.style.overflow='hidden';
 history.replaceState(null,'','#blog='+i);
 $('#v17-voltar').onclick=fecharPagina;
}
$$('.blog-card').forEach(function(card){card.addEventListener('click',function(){abrirArtigo(+card.getAttribute('data-blog'))})});
/* ---------- instalar como app (PWA) ---------- */
var promptInstalar=null;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();promptInstalar=e});
var hero=$('.hero');
if(hero&&!document.getElementById('btn-instalar')){
 var caixa=document.createElement('div');
 caixa.innerHTML='<button id="btn-instalar" type="button"><span class="dot"></span>Instalar app</button><div class="instalar-dica" id="instalar-dica">Instale o Painel na tela inicial do celular e abra como aplicativo, sem passar pelo navegador.</div>';
 hero.appendChild(caixa);
 if(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)caixa.style.display='none';
 $('#btn-instalar').onclick=function(){
  var dica=$('#instalar-dica');
  if(promptInstalar){promptInstalar.prompt();promptInstalar.userChoice.then(function(r){if(r&&r.outcome==='accepted')dica.textContent='Pronto: o Painel foi instalado na sua tela inicial.';promptInstalar=null});return}
  var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  dica.textContent=ios?'No iPhone: toque em Compartilhar no Safari e escolha “Adicionar à Tela de Início”.':'No Android: abra o menu do Chrome (três pontos) e toque em “Instalar app” ou “Adicionar à tela inicial”.';
 };
}
/* ---------- menu: blog + instalar ---------- */
var menuNav=$('.menu nav')||$('.menu');
if(menuNav){
 var modeloLink=$('a',menuNav);
 function itemMenu(rotulo,href,acao){
  if(!modeloLink)return;var a=modeloLink.cloneNode(true);a.href=href;
  var mi=a.querySelector('.mi');if(mi)mi.textContent='—';
  var walker=document.createTreeWalker(a,NodeFilter.SHOW_TEXT),trocou=false,no;
  while((no=walker.nextNode())){if(no.nodeValue.trim()&&(!mi||no.parentNode!==mi)){no.nodeValue=trocou?'':rotulo;trocou=true}}
  if(acao)a.addEventListener('click',acao);
  menuNav.appendChild(a);
 }
 itemMenu('Blog de novidades','#blog');
 itemMenu('Instalar app','#inicio',function(){var b=document.getElementById('btn-instalar');if(b)setTimeout(function(){b.click()},350)});
}
/* ---------- abrir direto por link ---------- */
if(location.hash.indexOf('#projeto=')===0)abrirProjeto(decodeURIComponent(location.hash.slice(9)));
else if(location.hash.indexOf('#blog=')===0)abrirArtigo(+location.hash.slice(6));
})();

/* ajuste as classes reais do painel (titulos h2) */
(function(){
var st=document.createElement('style');st.textContent='header{background:rgba(4,8,17,.9)!important;backdrop-filter:blur(14px);border-bottom:1px solid rgba(212,175,55,.25)!important}.card h2{font-family:Georgia,serif!important;font-weight:500!important}.card p{color:#9aa7bf;line-height:1.68}.open,.share{border-radius:999px!important;letter-spacing:.03em}.chips button{border-radius:999px!important}nav{background:rgba(4,8,17,.92)!important;backdrop-filter:blur(14px);border-top:1px solid rgba(212,175,55,.25)!important}.btn-ver-projeto{margin:0 18px 18px;width:calc(100% - 36px)}#blog{max-width:1120px;margin:0 auto;padding:44px 20px}';document.head.appendChild(st);
function cards(r){return Array.prototype.slice.call((r||document).querySelectorAll('.card'))}
function titulo(c){var h=c.querySelector('h2,h3');return h?h.textContent.trim():''}
var grade=document.getElementById('grid-andamento');
if(grade){
 cards(grade).forEach(function(c){if(/Arcanum Astroflow/i.test(titulo(c)))c.remove()});
 var lista=cards(grade),clone=lista[lista.length-1];
 if(clone&&titulo(clone)!=='Radar PVSR — Campeões de Vendas'){
  var h=clone.querySelector('h2,h3');if(h)h.textContent='Radar PVSR — Campeões de Vendas';
  var ps=clone.querySelectorAll('p');
  if(ps[0])ps[0].textContent='App no estilo Radar que acha o que mais está vendendo em todos os sites — ou num site específico, colando o link ou abrindo a loja. Em andamento, chegando.';
  if(ps[1])ps[1].textContent='Pra quem: quem vende ou quer vender e precisa saber, sem achismo, quais produtos estão saindo mais.';
  if(ps[2])ps[2].textContent='Você recebe: projeto em andamento, ainda sem link e sem preço. Entre na lista pelo botão Pedir para ser avisado quando chegar.';
  var w=document.createTreeWalker(clone,NodeFilter.SHOW_TEXT),nos=[];while(w.nextNode())nos.push(w.nextNode());
  nos.forEach(function(n){n.nodeValue=n.nodeValue.split('Lista de espera').join('Em andamento')});
 }
}
var stats=document.querySelector('.stats');
if(stats){var nums=Array.prototype.slice.call(stats.querySelectorAll('b,strong')).filter(function(e){return /^\d+$/.test(e.textContent.trim())});var vals=[String(P.length),String(P.filter(function(p){return p.t!=='Pago ou anúncios'}).length),String(P.filter(function(p){return p.t==='Pago ou anúncios'}).length),String(AND.length)];nums.forEach(function(e,i){if(vals[i])e.textContent=vals[i]})}
function injetar(){
 cards().forEach(function(c){
  if(c.querySelector('.btn-ver-projeto'))return;var nome=titulo(c);if(!nome)return;
  var b=document.createElement('button');b.className='btn-ver-projeto';b.type='button';b.textContent='Ver página do projeto';
  b.onclick=function(){location.hash='#projeto='+encodeURIComponent(nome);location.reload()};
  c.appendChild(b);
 });
}
injetar();new MutationObserver(injetar).observe(document.body,{childList:true,subtree:true});
})();

/* textos finais dos cards novos e posts */
(function(){
var recebe={
'Arcanum Astroflow Jornal':'Você recebe: prévia grátis para experimentar e, na edição completa (R$ 13,90 por gift card), o jornal inteiro liberado com todas as leituras.',
'Radar PVSR de lugares':'Você recebe: acesso ao Radar de lugares no navegador, com busca por localização ou descrição, mapa GPS 3D, roteiro com IA e blog.',
'Radar de compras e revendas PVSR':'Você recebe: acesso ao Radar de compras e revendas, com varredura de marketplaces, foto, FIPE, estimativa de lucro de revenda e extensão Chrome.',
'Radar PVSR — Campeões de Vendas':'Você recebe: projeto em andamento, ainda sem link e sem preço. Entre na lista pelo botão Pedir para ser avisado quando chegar.'};
function corrigir(){
 Array.prototype.forEach.call(document.querySelectorAll('.card'),function(c){
  var h=c.querySelector('h2,h3');if(!h)return;var nome=h.textContent.trim();if(!recebe[nome])return;
  var alvo=null;Array.prototype.forEach.call(c.querySelectorAll('p,div'),function(e){if(!alvo&&e.children.length===0&&/^Você recebe:/.test(e.textContent.trim()))alvo=e});
  if(alvo){if(alvo.textContent.trim()!==recebe[nome])alvo.textContent=recebe[nome]}
  else{var p=document.createElement('p');p.textContent=recebe[nome];var row=c.querySelector('.row');if(row)c.insertBefore(p,row);else c.appendChild(p)}
 });
}
corrigir();new MutationObserver(corrigir).observe(document.body,{childList:true,subtree:true});
var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),nos=[];while(w.nextNode())nos.push(w.nextNode());
nos.forEach(function(n){
 n.nodeValue=n.nodeValue.replace(/Arcanum Astroflow Jornal \(lançamento 23\/12\/2026\)/g,'Radar PVSR — Campeões de Vendas')
 .replace('Arcanum Jornal, Astroflow e PVSR INVEST','Arcanum Jornal e PVSR INVEST — e o Astroflow já lançado, com prévia grátis')
 .replace(/Arcanum Astroflow \(lançamento 23\/12\/2026\)/g,'Radar PVSR — Campeões de Vendas');
});
})();
