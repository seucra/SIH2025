/* KavachPay Service Worker — Offline Support */

const CACHE_NAME = 'kavachpay-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/css/variables.css',
  '/css/base.css',
  '/css/animations.css',
  '/css/components.css',
  '/css/components2.css',
  '/css/components3.css',
  '/js/i18n.js',
  '/js/crypto.js',
  '/js/storage.js',
  '/js/fraud.js',
  '/js/transactions.js',
  '/js/auth.js',
  '/js/app.js',
  '/js/app2.js',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});
