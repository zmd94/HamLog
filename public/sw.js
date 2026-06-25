const CACHE_NAME = 'hamlog-pwa-cache-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  '/HamLog_48.png',
  '/HamLog_72.png',
  '/HamLog_96.png',
  '/HamLog_128.png',
  '/HamLog_144.png',
  '/HamLog_180.png',
  '/HamLog_192.png',
  '/HamLog_384.png',
  '/HamLog_512.png'
];

// Install Event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Offline fallback asset caching safely (using return to avoid blocking if some asset misses)
      return cache.addAll(ASSETS_TO_CACHE).catch(err => console.log('Asset caching delayed or skipped:', err));
    })
  );
  self.skipWaiting();
});

// Activate Event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch Event (Cache first for local static assets, Network first for APIs)
self.addEventListener('fetch', (event) => {
  // Only handle GET requests to prevent Cache API exceptions (like POST requests trying to cache)
  if (event.request.method !== 'GET') return;

  // Only handle standard HTTP/HTTPS schemes to prevent Chrome extensions or data: URLs blockages
  if (!event.request.url.startsWith('http')) return;

  const url = new URL(event.request.url);
  const isApi = url.pathname.startsWith('/api/');
  const isSameOrigin = url.origin === self.location.origin;

  if (isSameOrigin && !isApi) {
    // Cache-First strategy for same-origin static assets
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return fetch(event.request).then((response) => {
          if (response && response.status === 200) {
            const responseToCache = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return response;
        });
      })
    );
  } else {
    // Network first for APIs and external resources
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          // If valid same-origin API or external response, clone and cache it for offline support if relevant
          if (isSameOrigin && response && response.status === 200) {
            const responseToCache = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return response;
        })
        .catch(() => {
          // Fallback to cache if network fails
          return caches.match(event.request);
        })
    );
  }
});
