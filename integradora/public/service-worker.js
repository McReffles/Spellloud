
const CACHE_NAME = 'spellloud-static-v1';

const PRECACHE_URLS = [
    '/offline.html',
    '/favicon.svg',
    '/manifest.webmanifest'
];

// Instalar el Service Worker y guardar recursos públicos.
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(PRECACHE_URLS);
        })
    );

    self.skipWaiting();
});

// Activar y eliminar versiones antiguas de la caché.
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((name) => name.startsWith('spellloud-') && name !== CACHE_NAME)
                    .map((name) => caches.delete(name))
            );
        })
    );

    self.clients.claim();
});

// Interceptar solicitudes sin almacenar páginas privadas.
self.addEventListener('fetch', (event) => {
    const request = event.request;
    const url = new URL(request.url);

    // Solo solicitudes GET del mismo origen.
    if (request.method !== 'GET' || url.origin !== self.location.origin) {
        return;
    }

    // Nunca almacenar navegación, páginas HTML ni solicitudes de Inertia.
    if (
        request.mode === 'navigate' ||
        request.headers.has('X-Inertia') ||
        request.headers.has('X-Inertia-Version')
    ) {
        event.respondWith(
            fetch(request).catch(async () => {
                if (request.mode === 'navigate') {
                    return await caches.match('/offline.html');
                }

                return Response.error();
            })
        );

        return;
    }

    // Solo almacenar recursos estáticos públicos.
    const isStaticAsset =
        url.pathname.startsWith('/build/assets/') ||
        url.pathname.startsWith('/icons/') ||
        url.pathname === '/favicon.svg' ||
        url.pathname === '/favicon.ico' ||
        url.pathname === '/apple-touch-icon.png';

    if (!isStaticAsset) {
        return;
    }

    event.respondWith(
        caches.match(request).then(async (cachedResponse) => {
            if (cachedResponse) {
                return cachedResponse;
            }

            const response = await fetch(request);

            if (response.ok && response.type === 'basic') {
                const cache = await caches.open(CACHE_NAME);
                await cache.put(request, response.clone());
            }

            return response;
        })
    );
});
