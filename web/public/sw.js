// Service worker for the installable app. It only keeps the app's own files (the page shell, scripts, styles, icons)
// so the app opens quickly and shows its offline screen without a network.
// It NEVER stores data from the backend: requests to the API go straight to the network, so no logins or records are kept here.
const VERSION = 'nova-v2';
const SHELL_CACHE = `${VERSION}-shell`;
const ASSET_CACHE = `${VERSION}-assets`;
const HASHED = /^\/assets\/.+-[A-Za-z0-9_-]{8}\.[a-z0-9]+$/;
const SHELL_FILES = ['/', '/manifest.webmanifest', '/favicon.svg', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;     // the backend is on another address: leave it alone
  if (url.pathname.startsWith('/api/')) return;

  // Opening a page: try the network first so a new deployment shows up, fall back to the saved shell when offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => { const copy = res.clone(); caches.open(SHELL_CACHE).then((c) => c.put('/', copy)); return res; })
        .catch(() => caches.match('/')));
    return;
  }

  // Built files have a fingerprint in their name (index-BrBL8uNq.js), so a saved copy is never out of date.
  if (url.pathname.startsWith('/assets/') && HASHED.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(ASSET_CACHE).then((c) => c.put(req, copy)); }
        return res;
      })));
    return;
  }

  // Other pictures in /assets/ (like the login photo) have no fingerprint: show the saved copy, refresh it in the background.
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.open(ASSET_CACHE).then((cache) => cache.match(req).then((hit) => {
        const fresh = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => hit);
        return hit || fresh;
      })));
    return;
  }

  // Icons, manifest and favicon: saved copy first, refreshed in the background.
  if (SHELL_FILES.includes(url.pathname)) {
    event.respondWith(
      caches.match(req).then((hit) => {
        const fresh = fetch(req).then((res) => { if (res.ok) caches.open(SHELL_CACHE).then((c) => c.put(req, res.clone())); return res; }).catch(() => hit);
        return hit || fresh;
      }));
  }
});
