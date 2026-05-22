const CACHE_NAME = 'resqnet-v2';
const ASSETS_TO_CACHE = [
  '/',
  '/user',
  '/user/report',
  '/user/report/status',
  '/missing-persons',
  '/admin',
  '/favicon.ico'
];

// Install Event - Pre-cache core shell pages
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('⚡ SW: Pre-caching core shell routes...');
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

// Activate Event - Clean up stale caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('⚡ SW: Clearing old cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event - Network first for page routes, cache first for static assets
self.addEventListener('fetch', (event) => {
  const requestUrl = new URL(event.request.url);

  // Avoid intercepting non-GET requests (like Firestore/Firebase auth / API calls)
  if (event.request.method !== 'GET') {
    return;
  }

  // Avoid intercepting chrome-extension or external third-party APIs
  if (!event.request.url.startsWith(self.location.origin)) {
    return;
  }

  // Handle page routes with a Network-First strategy (fallback to cached HTML)
  const isPageRoute = ASSETS_TO_CACHE.some(path => 
    requestUrl.pathname === path || 
    requestUrl.pathname.startsWith('/user/report/status')
  ) || requestUrl.pathname === '/missing-persons';

  if (isPageRoute) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          // Clone the response and put it in cache only if it is a successful response
          if (response.ok && response.status === 200) {
            const responseCopy = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseCopy);
            });
          }
          return response;
        })
        .catch(() => {
          console.log('⚡ SW: Offline fallback serving route:', requestUrl.pathname);
          return caches.match(event.request, { ignoreSearch: true }).then((cachedResponse) => {
            if (cachedResponse) {
              return cachedResponse;
            }
            // Fallback to cached index shell if the exact route isn't cached
            return caches.match('/');
          });
        })
    );
    return;
  }

  // Handle static assets (JS, CSS, fonts, image files) with a Cache-First strategy
  const isStaticAsset = requestUrl.pathname.includes('/_next/') || 
                         requestUrl.pathname.includes('/fonts/') ||
                         requestUrl.pathname.endsWith('.png') ||
                         requestUrl.pathname.endsWith('.jpg') ||
                         requestUrl.pathname.endsWith('.svg') ||
                         requestUrl.pathname.endsWith('.js') ||
                         requestUrl.pathname.endsWith('.css');

  if (isStaticAsset) {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return fetch(event.request).then((response) => {
          if (response.ok && response.status === 200) {
            const responseCopy = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseCopy);
            });
          }
          return response;
        });
      })
    );
    return;
  }

  // Default fetch behavior
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
