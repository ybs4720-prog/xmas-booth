/* Christmas photobooth service worker: offline app shell. Same-origin only, nothing is uploaded. */
const VERSION = "pb-v8-hat-2026-12-26";
const CORE = [
  "./", "index.html", "manifest.webmanifest",
  "fonts/PretendardVariable.woff2", "fonts/pinyon-script.woff2", "fonts/playfair-500.woff2", "fonts/playfair-italic.woff2",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  const put = res => { if (res && res.ok && res.type === "basic") { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return res; };
  if (req.mode === "navigate") { // page: network first so fixes arrive, cache when offline
    e.respondWith(fetch(req).then(put).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("index.html"))));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(put))); // fonts, icons, MediaPipe files (background cloth, face finding for the hat): cache first
});
