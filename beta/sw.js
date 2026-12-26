// The test version moved to ../time/. This removes its offline copy so old installs reach the new page.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("aft-beta-")).map(k => caches.delete(k)))).then(() => self.registration.unregister()));
});
