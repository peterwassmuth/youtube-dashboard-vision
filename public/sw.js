// Bump this name whenever the caching strategy or the precached files change. The activate
// handler deletes every other cache, so the previous build is dropped at once.
const CACHE_NAME = 'yt-dashboard-v3';
const INDEX_URL = './index.html';
const ASSETS_TO_CACHE = [
  './app-icon.png',
  './manifest.json'
];

// Install: pre-cache the static files only. index.html is deliberately left out — it is the
// file that changes on every build, and precaching it is what made the browser serve old builds.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Activate: clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// Navigation: network-first, so a rebuilt page is shown as soon as it is online. The last
// successful page is stored and used only when the network is unavailable.
async function handleNavigation(request) {
  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(INDEX_URL, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    const cachedPage = await caches.match(INDEX_URL);
    if (cachedPage) return cachedPage;
    throw error;
  }
}

// Fetch: navigation is network-first, everything else stays cache-first with runtime caching.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request));
    return;
  }

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(request).then((networkResponse) => {
        // Cache new requests for future offline use
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseClone);
          });
        }
        return networkResponse;
      });
    })
  );
});
