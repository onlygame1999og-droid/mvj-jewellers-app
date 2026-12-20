const CACHE_NAME = 'mvj-jewellers-v3';
const APP_FILES = ['./', './index.html', './manifest.json'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .catch(() => Promise.resolve())
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter(key => key.startsWith('mvj-jewellers-') && key !== CACHE_NAME)
        .map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);

    if (event.request.mode === 'navigate') {
      try {
        const fresh = await fetch(event.request, { cache: 'no-store' });
        if (fresh && fresh.ok) {
          await cache.put('./index.html', fresh.clone());
        }
        return fresh;
      } catch (error) {
        return (await cache.match('./index.html')) || Response.error();
      }
    }

    try {
      const fresh = await fetch(event.request);
      if (fresh && fresh.ok) await cache.put(event.request, fresh.clone());
      return fresh;
    } catch (error) {
      return (await cache.match(event.request)) || Response.error();
    }
  })());
});
