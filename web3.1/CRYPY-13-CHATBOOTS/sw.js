// BABY app (PWA) — cache honesto: só a casca do app.
// Nunca cacheia API, login, conversa ou preço/notícia: dado vivo é sempre da rede.
// v34 voz: banco oficial baby-voice/ rede-primeiro com cache de reserva;
// manifest, ícones e baby-anim/*.js idem, para o app atualizar de verdade.
const CACHE = 'baby-app-v2027-01-01.106-espelho-sync-avatar-lua-padrao';
const SHELL = [
  './chat-baby-muse.html?v=20261222-v81',
  './app/manifest.webmanifest?v=20261222-v78-oficial',
  './app/icon-192.svg?v=20261222-v78-oficial',
  './app/icon-512.svg?v=20261222-v78-oficial',
  './app/offline.html'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Só GET da própria origem entra no cache. API/backend/login: rede direta, sem cache.
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.includes('/api/')) return;
  const fresh = e.request.mode === 'navigate'
    || url.pathname.endsWith('.webmanifest')
    || url.pathname.includes('/baby-anim/')
    || url.pathname.includes('/baby-voice/')
    || url.pathname.includes('/app/icon-')
    || url.pathname.includes('/assets/js/')
    || url.pathname.includes('/espelho/');
  if (fresh) {
    // Página/manifest/ícone/animações: rede primeiro (versão nova vence),
    // cache só como reserva sem internet.
    e.respondWith(fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, {ignoreSearch: true})
      .then(m => m || caches.match('./app/offline.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(m => m || fetch(e.request)));
});
