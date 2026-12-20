// Painel Vendas v15 — HTML sempre da rede (versão nova chega), imagens em cache.
const C = 'pvsr-buy-v15';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  const ehPagina = e.request.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('.html');
  if (ehPagina) {
    e.respondWith(fetch(e.request).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(C).then(c => c.put('index.html', copia)); }
      return r;
    }).catch(async () => (await caches.match('index.html')) ||
      new Response('Painel offline. Confira sua internet e recarregue.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => {
    const rede = fetch(e.request).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(C).then(c => c.put(e.request, copia)); }
      return r;
    }).catch(() => hit);
    return hit || rede;
  }));
});
