// Anahtar service worker: çevrimdışı açılış için uygulama dosyalarını önbellekler.
// Strateji: önce ağ (güncellemeler hemen gelsin), ağ yoksa önbellek.
// Yalnızca aynı kökenli dosyalar önbelleğe alınır; GitHub istekleri hiç dokunulmadan geçer.
const CACHE = 'anahtar-v12';
const SHELL = [
  './', 'index.html', 'style.css', 'app.js', 'karakter.js', 'sahne.js', 'muzik.js', 'hikaye.js', 'journal.js', 'manifest.webmanifest', 'img/rade.svg', 'img/rade-koyu.svg', 'img/sirketsel.svg', 'ym/index.html',
  'icons/simge.svg', 'icons/simge-192.png', 'icons/simge-512.png', 'icons/simge-maskable-512.png', 'icons/simge-apple-180.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
  );
});
