const CACHE = 'moja-potovanja-offline-v1';
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  const app = new URL('predogled.html', self.registration.scope);
  if (event.request.mode !== 'navigate' || url.origin !== app.origin || url.pathname !== app.pathname) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(event.request);
      if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
        try { await cache.put(app, response.clone()); } catch {}
      }
      return response;
    } catch {
      return (await cache.match(app)) || new Response('Prvi obisk aplikacije zahteva internetno povezavo.', {
        status: 503,
        headers: {'Content-Type':'text/plain; charset=utf-8'}
      });
    }
  })());
});
