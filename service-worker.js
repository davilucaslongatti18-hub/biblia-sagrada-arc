const CACHE_NAME = 'biblia-cache-v1';
const PRECACHE_URLS = [
  '/', 
  '/index.html',
  '/manifest.json',
  '/logo.png'
  // inclua aqui outros recursos (css, fontes, bible.xml se você usar arquivo separado)
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

/* Strategy: network first, fallback to cache */
self.addEventListener('fetch', (event) => {
  // only handle GET
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then(resp => {
        // put a clone in cache
        const respClone = resp.clone();
        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, respClone).catch(()=>{});
        });
        return resp;
      })
      .catch(() => {
        return caches.match(event.request).then(cached => cached || caches.match('/index.html'));
      })
  );
});
