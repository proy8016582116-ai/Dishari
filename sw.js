/* দিশারী বাংলা (Dishari Bangla — প্রসেনজিৎ রায়) — Service Worker v10.0.2 */
const CACHE_VERSION = 'dishari-bangla-v10.0.2';

const CORE_SHELL_ASSETS = [
  './',
  './index.html',
  './styles.css?v=10.0.2',
  './app.js?v=10.0.2',
  './manifest.webmanifest',
  './creator-prasenjit.png',
  './favicon.svg',
  './icon-192.svg',
  './icon-512.svg',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './data_manifest.json'
];

const LARGE_OFFLINE_ASSETS = [
  './packs_bundle.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(async (cache) => {
      await Promise.allSettled(
        CORE_SHELL_ASSETS.map((url) =>
          fetch(url, { cache: 'no-cache' }).then((res) => { if (res && res.ok) return cache.put(url, res); }).catch(() => {})
        )
      );
      await Promise.allSettled(
        LARGE_OFFLINE_ASSETS.map((url) =>
          fetch(url).then((res) => { if (res && res.ok) return cache.put(url, res); }).catch(() => {})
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

  const p = reqUrl.pathname;
  const isNetworkFirst =
    event.request.mode === 'navigate' ||
    p.endsWith('/') ||
    p.endsWith('.html') ||
    p.endsWith('.css') ||
    p.endsWith('app.js') ||
    p.endsWith('.json') ||
    p.endsWith('.webmanifest');

  if (isNetworkFirst) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(event.request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(event.request, { ignoreSearch: true }).then((cached) => cached || offlineFallbackResponse(event.request)))
    );
    return;
  }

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
