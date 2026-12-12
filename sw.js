/* eGanita offline cache — same-origin only, no analytics, no third-party calls.
   Bump CACHE on every deploy so clients pick up the new pages. */
const CACHE = "eganita-v4-2026-12-12";
const ASSETS = [
  "./", "./index.html", "./certificate.html", "./verify.html", "./privacy.html",
  "./manifest.json", "./icons/icon-192.png", "./icons/icon-512.png", "./og.png"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit ||
    fetch(e.request).then(res => {
      const cp = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, cp));
      return res;
    }).catch(() => caches.match("./index.html"))));
});
