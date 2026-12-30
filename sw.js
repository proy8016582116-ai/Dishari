/* দিশারী বাংলা (Dishari Bangla) — Production Service Worker v9.1.0 */
const CACHE_VERSION = 'dishari-bangla-v9.1.0';

// Lightweight core shell (fast atomic install)
const CORE_SHELL_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './assets/favicon.svg',
  './assets/icon-192.svg',
  './assets/icon-512.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon-maskable-512.png',
  './assets/apple-touch-icon.png',
  './data/manifest.json'
];

// Large offline bundle cached best-effort so slow mobile networks never abort SW install
const LARGE_OFFLINE_ASSETS = [
  './data/packs_bundle.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(async (cache) => {
      await cache.addAll(CORE_SHELL_ASSETS);
      await Promise.allSettled(
        LARGE_OFFLINE_ASSETS.map((url) =>
          fetch(url).then((res) => {
            if (res && res.ok) return cache.put(url, res);
          }).catch(() => {})
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

function offlineFallbackResponse(request) {
  if (request.mode === 'navigate' || (request.headers.get('accept') || '').includes('text/html')) {
    return caches.match('./index.html').then((r) => r || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
  }
  return Promise.resolve(new Response('', { status: 503, statusText: 'Offline' }));
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  // Network-first with guaranteed Response fallback for JSON data packs
  if (reqUrl.pathname.includes('/data/') && reqUrl.pathname.endsWith('.json')) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(event.request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(event.request).then((cached) => cached || offlineFallbackResponse(event.request)))
    );
    return;
  }

  // Cache-first with safe background refresh & guaranteed Response fallback for static app shell
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(event.request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached || offlineFallbackResponse(event.request));
      return cached || networkFetch;
    })
  );
});
