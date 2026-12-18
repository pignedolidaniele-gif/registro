const CACHE = "registro-v2";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  // Cancella solo le vecchie copie di questa app, non quelle di altre app sullo stesso sito
  e.waitUntil(caches.keys().then(k => Promise.all(
    k.filter(x => x.startsWith("registro-") && x !== CACHE).map(x => caches.delete(x))
  )));
  self.clients.claim();
});

// Prima la rete (così gli aggiornamenti si vedono subito), altrimenti la copia salvata
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) {
        const copy = r.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
      }
      return r;
    }).catch(async () =>
      (await caches.match(e.request)) ||
      (e.request.mode === "navigate" ? caches.match("./index.html") : Response.error())
    )
  );
});
