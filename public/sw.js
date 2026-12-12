/**
 * Splitz PWA Service Worker (network-only pass-through + legacy Workbox cache cleanup).
 * Ensures browsers never serve stale HTML/JS/CSS bundles from old Vite/Workbox caches
 * while still satisfying browser PWA installability criteria.
 */
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cacheKeys = await caches.keys();
      const hadCaches = cacheKeys.length > 0;
      await Promise.all(cacheKeys.map((key) => caches.delete(key)));
      await self.clients.claim();

      if (hadCaches) {
        const clientList = await self.clients.matchAll({
          type: "window",
          includeUncontrolled: true,
        });
        for (const client of clientList) {
          client.postMessage({ type: "SPLITZ_LEGACY_CACHE_CLEARED" });
        }
      }
    })(),
  );
});
