// Guarda la "cascara" de la app (logo, iconos, pagina) para que abra rapido.
// Los pedidos y productos NO se guardan aqui: siempre se leen de la planilla en Google.
var CACHE = 'pedidos-esquina-v1';
var ARCHIVOS = ['./', 'index.html', 'manifest.webmanifest', 'logo.png', 'icono-192.png', 'icono-512.png', 'icono-maskable.png', 'apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARCHIVOS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// Primero internet (para tener siempre la ultima version); si no hay, lo guardado.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(function (r) {
      var copia = r.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
      return r;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match('index.html'); });
    })
  );
});
