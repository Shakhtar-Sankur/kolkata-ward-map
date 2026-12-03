/* Offline cache for the app shell and ward data. Map tiles stay online-only. */
const CACHE = "kwm-v15";
const SHELL = ["./", "index.html", "style.css", "app.js", "manifest.webmanifest", "logo.svg", "icon-192.png",
  "data/wards144.geojson", "data/boroughs.geojson", "data/labels.geojson", "data/places.geojson",
  "data/city.geojson", "data/schedule209.json", "data/search.json", "data/wardinfo.json", "data/firereach.json"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) =>
  Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request)));
});
