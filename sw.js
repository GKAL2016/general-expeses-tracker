// Trip Expenses - Service Worker v1.0 - 21_12_2026
// Caches the app shell so the tracker opens and works with no signal.
const CACHE_PREFIX = 'trip-expenses-';
const CACHE_NAME = CACHE_PREFIX + 'v1';
const SHELL_FILES = [
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) => Promise.all(
      // Only clear this app's old caches -- other apps on the same github.io origin keep theirs.
      names.filter((n) => n.startsWith(CACHE_PREFIX) && n !== CACHE_NAME).map((n) => caches.delete(n))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  // Network-first for the SheetJS CDN script (needs to be fresh when online),
  // cache-first for everything else in the app shell (works offline).
  if (req.url.includes('cdnjs.cloudflare.com')) {
    event.respondWith(
      fetch(req).catch(() => caches.match(req))
    );
    return;
  }
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req).then((resp) => {
      const respClone = resp.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(req, respClone));
      return resp;
    }).catch(() => cached))
  );
});
