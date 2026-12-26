const PREFIX = "aft-beta-";
const CACHE = PREFIX + "v1";
const FILES = ["./", "./index.html", "./manifest.json", "../icon-192.png", "../icon-512.png", "../icon-maskable.png", "../logo-light.svg", "../logo-dark.svg"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
// Only this app's caches: other apps on the same github.io address keep theirs.
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Newest version first. If the signal is weak, use the saved copy after 3 seconds.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(new URL("../", self.registration.scope).href)) return;
  const saved = () => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }).then(hit => hit || (e.request.mode === "navigate" ? c.match("./index.html") : undefined)));
  const live = fetch(e.request, { cache: "no-cache" }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  });
  e.waitUntil(live.catch(() => {}));
  const slow = new Promise(r => setTimeout(r, 3000)).then(saved).then(hit => hit || live);
  e.respondWith(Promise.race([live, slow]).catch(() => saved().then(hit => hit || Response.error())));
});
