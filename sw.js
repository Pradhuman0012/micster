/* MICSTER service worker: works offline, but always tries the network first so a new deploy shows up on the next open. */
const CACHE = 'micster-shell-v23';
const CORE = ['./', './index.html', './css/style.css', './js/theme.js', './js/app.js', './js/scripts.js', './js/shayari.js', './js/storage.js',
  './assets/icon.svg', './assets/icon-192.png', './assets/icon-512.png', './manifest.webmanifest'];

self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())));

self.addEventListener('fetch', event => {
  // The font never changes, so keep one copy on the phone: the stage looks the same without a network.
  if (/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(event.request.url)) {
    event.respondWith(caches.match(event.request.url).then(cached => cached || fetch(event.request.url, { mode: 'cors', credentials: 'omit' }).then(response => {
      if (response.ok) { const copy = response.clone(); event.waitUntil(caches.open(CACHE).then(cache => cache.put(event.request.url, copy))); }
      return response;
    })));
    return;
  }
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request.url, { cache: 'no-cache' }).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(event.request, copy)); }
    return response;
  }).catch(() => caches.match(event.request).then(cached => cached || caches.match('./index.html'))));
});
