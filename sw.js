// Anahtar service worker: çevrimdışı açılış için uygulama dosyalarını önbellekler.
// Strateji: önce ağ (güncellemeler hemen gelsin), ağ yoksa önbellek.
// Yalnızca aynı kökenli dosyalar önbelleğe alınır; GitHub istekleri hiç dokunulmadan geçer.
const CACHE = 'anahtar-v23';
const SHELL = [
  './', 'index.html', 'style.css', 'app.js', 'tema.js',
  'karakter.js', 'onyuz.js', 'hayvanlar.js', 'dekor.js', 'esyalar.js', 'sahne.js', 'muzik.js', 'doga.js', 'besteci.js', 'bolumler.js', 'gunluk.js', 'ses.js', 'hikaye.js', 'journal.js', 'xlsx.js', 'aktar.js', 'post.js', 'pdf.js', 'hizli.js', 'dosya.js',
  'manifest.webmanifest', 'img/rade.svg', 'img/rade-koyu.svg', 'img/sirketsel.svg', 'img/hizli-bilgi.svg', 'img/sifreler.svg', 'img/hikayeler.svg', 'img/damga.svg', 'ym/index.html',
  'icons/portre.svg', 'icons/dost.svg', 'icons/dost-192.png', 'icons/dost-512.png', 'icons/dost-maskable-512.png', 'icons/dost-apple-180.png',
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
  // ses dosyaları parça parça (Range) istenir; iPhone'da doğru çalışması için tarayıcıya bırakılır
  if (req.headers.has('range') || new URL(req.url).pathname.endsWith('.mp3')) return;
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
