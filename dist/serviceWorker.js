const CACHE_NAME = 'pwa-tareas-shell-v1';
const API_CACHE = 'pwa-tareas-api-v1';

// Archivos estáticos básicos de la app
const urlsToCache = [
  '/',
  '/index.html',
  '/favicon.svg',
  '/manifest.json',
  '/assets/icons/list.png',
  '/assets/icons/homework.png',
  // Agrega aquí otros archivos estáticos que quieras cachear
];

// Instalar el service worker y cachear los assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
  );
});

// Activar el service worker
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Estrategia de fetch
self.addEventListener('fetch', (event) => {
  const requestUrl = new URL(event.request.url);

  // Si es la API de tareas, usar network-first
  if (requestUrl.pathname.startsWith('/api/tasks')) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          // Clonamos y guardamos en cache
          const copy = response.clone();
          caches.open(API_CACHE).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => {
          // Si no hay red, usar cache
          return caches.match(event.request);
        })
    );
  } else {
    // Para archivos estáticos: cache-first
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) return cachedResponse;

        return fetch(event.request)
          .then((networkResponse) => {
            // Evitar cachear respuestas inválidas
            if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
              return networkResponse;
            }

            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseToCache));

            return networkResponse;
          })
          .catch(() => {
            // Opcional: fallback para imágenes o html si falla
            if (event.request.destination === 'image') {
              return new Response('', { status: 404 });
            }
          });
      })
    );
  }
});
