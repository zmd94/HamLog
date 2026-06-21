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

// Fetch Event (Network first, fall back to offline cache)
self.addEventListener('fetch', (event) => {
  // Only handle GET requests to prevent Cache API exceptions (like POST requests trying to cache)
  if (event.request.method !== 'GET') return;

  // Only handle standard HTTP/HTTPS schemes to prevent Chrome extensions or data: URLs blockages
  if (!event.request.url.startsWith('http')) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // If valid response, clone and cache it for offline support
        if (response && response.status === 200) {
          const url = new URL(event.request.url);
          // Cache same-origin GET requests to ensure all local scripts, stylesheets, and assets are saved
          if (url.origin === self.location.origin) {
            const responseToCache = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
        }
        return response;
      })
      .catch(() => {
        // Fallback to cache if network fails
        return caches.match(event.request);
      })
  );
});
