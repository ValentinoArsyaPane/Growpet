
const C = 'growpet-v4';

const A = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/data.js',
  './js/scanner.js',
  './js/photos.js',
  './data/plant_types.json',
  './data/pest_guides.json',
  './data/config.json',
  './manifest.webmanifest',
  './icons/icon.svg'
];

// Install: simpan file aplikasi ke cache
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(C).then(cache => cache.addAll(A))
  );

  self.skipWaiting();
});

// Activate: hapus cache versi lama
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key.startsWith('growpet-') && key !== C)
          .map(key => caches.delete(key))
      )
    )
  );

  self.clients.claim();
});

// Network first: ambil file terbaru dari GitHub
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response.ok) {
          const copy = response.clone();

          caches.open(C).then(cache => {
            cache.put(event.request, copy);
          });
        }

        return response;
      })
      .catch(async () => {
        return await caches.match(event.request) ||
          new Response('Koneksi internet tidak tersedia.', {
            status: 503,
            headers: {
              'Content-Type': 'text/plain'
            }
          });
      })
  );
});

// Klik notifikasi
self.addEventListener('notificationclick', event => {
  event.notification.close();

  event.waitUntil(
    clients.openWindow('./')
  );
});
