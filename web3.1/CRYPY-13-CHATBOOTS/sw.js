// BABY app (PWA) — cache honesto: só a casca do app.
// Nunca cacheia API, login, conversa ou preço/notícia: dado vivo é sempre da rede.
const CACHE = 'baby-app-v2026-12-21.19-calibracao';
const SHELL = [
  './chat-baby-muse.html',
  './app/manifest.webmanifest',
  './app/icon-192.svg',
  './app/icon-512.svg',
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
  if (e.request.mode === 'navigate') {
    // Página: rede primeiro (versão nova vence), cache/offline só sem internet.
    e.respondWith(fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put('./chat-baby-muse.html', copy));
      return r;
    }).catch(() => caches.match('./chat-baby-muse.html').then(m => m || caches.match('./app/offline.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(m => m || fetch(e.request)));
});
