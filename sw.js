// Anahtar service worker: çevrimdışı açılış için uygulama dosyalarını önbellekler.
// Strateji: önce ağ (güncellemeler hemen gelsin); ağ yoksa ya da site dosyayı veremiyorsa (404, 5xx) önbellek.
// Yalnızca aynı kökenli dosyalar önbelleğe alınır; GitHub istekleri hiç dokunulmadan geçer.
const CACHE = 'anahtar-v80';
// Okuma motoru (ocr/): ilk kullanımda indirilir, uygulama güncellense de yeniden inmez.
// ocr/ klasöründeki dosyalar değişirse bu adın sonundaki sayı artırılmalı.
const OCR_CACHE = 'anahtar-ocr-1';
// Ses çevirme motoru (yazi/): yazi-isci.js kendi önbelleğinde tutar; servis çalışanı bu klasöre karışmaz ve
// güncellemede silmez. (yazi/transformers.min.js uygulama dosyası gibi önbelleğe alınır.)
const YAZI_CACHE = 'anahtar-yazi-1';
// Samuray hikâyelerinin sesleri (ses/samuray/): ilk dinlemede saklanır, sonra internetsiz de çalar.
// Klasördeki bir ses değişirse bu adın sonundaki sayı artırılmalı.
const SAMURAY_CACHE = 'anahtar-samuray-2';
const SHELL = [
  './', 'index.html', 'style.css', 'sade.css', 'app.js', 'tema.js',
  'karakter.js', 'onyuz.js', 'hayvanlar.js', 'dekor.js', 'esyalar.js', 'sahne.js', 'muzik.js', 'doga.js', 'besteci.js', 'bolumler.js', 'gunluk.js', 'ses.js', 'seslendir.js', 'ozdeyis.js', 'oyun.js', 'samuray-kayit.js', 'samuray-ses.js', 'samuray.js', 'soy.js', 'butce.js', 'sesli-veri.js', 'sesli-veri-ek.js', 'sesli.js', 'izle-veri.js', 'izle.js', 'izle.html', 'hikaye.js','journal.js', 'xlsx.js', 'aktar.js', 'post.js', 'pdf.js', 'yasal.js', 'hizli.js', 'liste.js', 'dosya.js', 'foto.js', 'ocr.js', 'not.js', 'ogle.js', 'takvim.js','sor.js', 'serit.js', 'spotify.js', 'personel.js', 'takip.js', 'yazi.js', 'yazi-isci.js', 'yazi/transformers.min.js',
  'manifest.webmanifest', 'img/sirketsel.svg', 'img/hizli-bilgi.svg', 'img/sifreler.svg', 'img/hikayeler.svg', 'img/notlar.svg', 'img/damga.svg', 'img/gunbatimi.svg', 'ym/index.html', 'notpencere.css', 'notpencere.js', 'icons/rade-yazi.svg',
  'icons/rade-mavi.svg', 'icons/rade-mavi-192.png', 'icons/rade-mavi-512.png', 'icons/rade-mavi-maskable-512.png', 'icons/rade-mavi-apple-180.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      // yalnızca bu uygulamanın eski önbellekleri silinir; aynı adresteki başka uygulamalarınkine dokunulmaz
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('anahtar-') && k !== CACHE && k !== OCR_CACHE && k !== YAZI_CACHE && k !== SAMURAY_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// hatırlatma bildirimine dokununca uygulama öne gelir
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    .then((pencereler) => {
      const acik = pencereler.find((p) => p.url.startsWith(self.registration.scope));
      return acik ? acik.focus() : self.clients.openWindow('./');
    }));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // samuray sesleri bütün dosya olarak istenir: önce önbellek
  if (new URL(req.url).pathname.includes('/ses/samuray/') && !req.headers.has('range')) {
    e.respondWith(caches.open(SAMURAY_CACHE).then((c) => c.match(req).then((r) => r || fetch(req).then((res) => {
      if (res.status === 200) c.put(req, res.clone());
      return res;
    }))));
    return;
  }
  // ses dosyaları parça parça (Range) istenir; iPhone'da doğru çalışması için tarayıcıya bırakılır
  // (Sesli Hikâyeler'in anlatım ve müzikleri de, sesli/*.mp3; görselleri ise görüldükçe önbelleğe girer)
  // kısa filmler (sesli/video/*.mp4) de tarayıcıya bırakılır ve önbelleğe alınmaz
  if (req.headers.has('range') || /\.(mp3|mp4)$/.test(new URL(req.url).pathname)) return;
  const yol = new URL(req.url).pathname;
  if (yol.includes('/yazi/') && !yol.endsWith('/yazi/transformers.min.js')) return;
  const motor = new URL(req.url).pathname.includes('/ocr/'); // okuma motoru: önce önbellek
  // GitHub Pages dosyaları tarayıcıya "10 dakika sakla" diye verir; kod ve sayfa dosyaları her açılışta siteye sorulur
  // (değişmediyse yeniden inmez), böylece yeni sürüm beklemeden gelir
  const taze = req.mode === 'navigate' || /\.(js|css|html|webmanifest)$/.test(yol);
  const agdan = () => (taze ? fetch(req, { cache: 'no-cache' }) : fetch(req)).then((res) => {
    if (res.ok) {
      const copy = res.clone();
      caches.open(motor ? OCR_CACHE : CACHE).then((c) => c.put(req, copy));
    }
    return res;
  });
  if (motor) {
    e.respondWith(caches.open(OCR_CACHE).then((c) => c.match(req)).then((r) => r || agdan()));
    return;
  }
  // kayıtlı kopya: aynı dosya; yalnızca sayfa açılışında index.html (başka dosyanın yerine sayfa verilmez)
  const kayitli = () => caches.match(req, { ignoreSearch: true })
    .then((r) => r || (req.mode === 'navigate' ? caches.match('index.html') : undefined));
  e.respondWith(
    // internet yoksa ya da site dosyayı veremiyorsa (404, 5xx: ör. site yayından kalktıysa) kayıtlı kopya açılır;
    // böylece kurulu uygulama açılmaya ve gist ile senkron olmaya devam eder
    agdan()
      .then((res) => (res.ok || res.type === 'opaqueredirect' ? res : kayitli().then((r) => r || res)))
      .catch(() => kayitli().then((r) => r || Response.error()))
  );
});
