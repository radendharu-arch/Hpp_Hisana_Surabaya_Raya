// Service worker HPP Hisana.
// Tujuannya bikin web ini bisa di-install (PWA) dan tetap kebuka kalau sinyal putus.
// Network-first: selalu ambil versi terbaru dulu; cache cuma cadangan offline.
// Request ke domain lain (Google Sheet, font, CDN) tidak disentuh, jadi data tetap live.
const CACHE_NAME = 'hpp-hisana-v1';
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './logo-hisana.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(req).then(res => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() =>
      caches.match(req, { ignoreSearch: true }).then(hit =>
        hit || (req.mode === 'navigate'
          ? caches.match('./index.html').then(r => r || Response.error())
          : Response.error())
      )
    )
  );
});
