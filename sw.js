// Praca offline: najpierw sieć (żeby po aktualizacji pytań od razu widzieć nową wersję),
// a bez internetu – ostatnia zapisana kopia.
const CACHE = "fizjo-v1";
const PLIKI = ["./", "index.html", "dane/pytania.js", "manifest.webmanifest", "ikona-180.png", "ikona-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PLIKI)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const kopia = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, kopia));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html")))
  );
});
