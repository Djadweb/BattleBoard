const CACHE_NAME = 'project-board-v3';
const APP_SHELL = [
  '/',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/icon-192-maskable.png',
  '/icons/icon-512.png',
  '/icons/icon-512-maskable.png',
  '/icons/apple-touch-icon.png',
  '/splash/apple-splash-750x1334.png',
  '/splash/apple-splash-1242x2208.png',
  '/splash/apple-splash-1125x2436.png',
  '/splash/apple-splash-828x1792.png',
  '/splash/apple-splash-1170x2532.png',
  '/splash/apple-splash-1284x2778.png',
  '/splash/apple-splash-1179x2556.png',
  '/splash/apple-splash-1206x2622.png',
  '/splash/apple-splash-1290x2796.png',
  '/splash/apple-splash-1320x2868.png',
  '/splash/apple-splash-1620x2160.png',
  '/splash/apple-splash-1640x2360.png',
  '/splash/apple-splash-1668x2388.png',
  '/splash/apple-splash-2048x2732.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// The app asks for this on sign-out so no cached shell survives the session.
self.addEventListener('message', (event) => {
  if (!event.data || event.data.type !== 'CLEAR_CACHES') return;
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const responseClone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/', responseClone));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || caches.match('/');
        })
    );
    return;
  }

  if (url.pathname.startsWith('/_next/')) return;

  if (url.pathname.startsWith('/icons/') || url.pathname.startsWith('/splash/') || APP_SHELL.includes(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response.ok) {
              const responseClone = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    );
  }
});
