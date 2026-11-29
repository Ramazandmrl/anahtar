/* Anahtar · Takvim ve hatırlatmalar
   - Girişten sonra üst resmin sağ köşesinde küçük bir takvim yaprağı durur; dokununca tam ekran takvim açılır
     (giriş ekranındaki takvimin kendisi bu pencereye taşınır).
   - Takvime eklenen hatırlatmalar şifrelerle aynı şifreli dosyada durur ve eşitlenir ("hb-tk-…" kayıtları; eski
     sürümler bu kayıtları göstermez). Not Defteri hatırlatmaları ile resmî tatil ve önemli günler de uyarır.
   - Uyarılar uygulama açıkken gelir (giriş ekranında ve kilitliyken de). İzin verilirse bekleyen sayısı ana ekran
     simgesinde de görünür. Uygulama kapalıyken kendiliğinden yeni uyarı gelemez.
   - Kilitliyken uyarabilmek için cihazda yalnızca tarih ve saatler tutulur; hatırlatma yazıları şifreli kalır. */
(() => {
  'use strict';
  const ON = 'hb-tk-';
  const LS_PLAN = 'anahtar.hatirlatplan';     // yalnızca tarih ve saat
  const LS_GORULEN = 'anahtar.uyarigorulen';  // bugün gösterilmiş uyarılar: her girişte yinelenmesin
  const ARALIK = 15000;                       // vakti gelen hatırlatma denetimi (ms)
  const TARIH = /^\d{4}-\d{2}-\d{2}$/, SAAT = /^\d{2}:\d{2}$/;
  const TUR_AD = { resmi: 'Resmî tatil', arife: 'Arife', onemli: 'Önemli gün' };
  const BASLIK = document.title;

  let api = null;
  let plan = planOku();
  let harita = new Map();       // gün → bekleyen hatırlatma sayısı (takvimdeki kırmızı noktalar)
  let secili = null;            // takvim penceresinde seçili gün
  let duzenlenen = null;        // formda düzenlenen hatırlatma
  let girildiMi = false;        // giriş uyarısından önce ara uyarı açılmaz
  let girisZamani = 0;
  let uyaridakiler = bosUyari();
  let rozetDegeri = null;
  const bildirilen = new Set(); // sistem bildirimi için işlenen saatler (bu oturum)

  const $ = (id) => document.getElementById(id);
  const T = () => window.AnahtarJournal;
  const el = (etiket, sinif, yazi) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; };
  const simge = (ad) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', '#i-' + ad);
    s.appendChild(u);
    return s;
  };
  const dugme = (sinif, ikon, ad, fn) => {
    const b = el('button', sinif);
    b.type = 'button';
    if (ikon) b.appendChild(simge(ikon));
    if (ad) { b.setAttribute('aria-label', ad); b.title = ad; }
    b.addEventListener('click', fn);
    return b;
  };
  const iki = (n) => String(n).padStart(2, '0');
  const gunKey = (d) => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
  const saatKey = (d) => `${iki(d.getHours())}:${iki(d.getMinutes())}`;
  const gunden = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const kisaGun = (k) => gunden(k).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
  const uzunGun = (d) => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });

  // ---------------------------------------------------------------- kayıtlar
  function oku(e) {
    if (!e.id.startsWith(ON)) return null;
    try {
      const d = JSON.parse(e.notes);
      if (!d || d.tk !== 1 || !TARIH.test(d.t)) return null;
      return { kaynak: 'tk', id: e.id, baslik: e.title || 'Hatırlatma', t: d.t, s: SAAT.test(d.s || '') ? d.s : '', ok: !!d.ok };
    } catch { return null; }
  }
  const alanlar = (r) => ({ id: r.id, title: r.baslik, username: '', password: '', url: '', notes: JSON.stringify({ tk: 1, t: r.t, s: r.s, ok: r.ok || undefined }) });
  const takvimdekiler = () => (api && api.acik() ? api.kayitlar().map(oku).filter(Boolean) : []);
  const notlardakiler = () => (api && api.acik() && window.AnahtarNot ? window.AnahtarNot.hatirlatmalar() : []);
  const sirala = (a, b) => a.t.localeCompare(b.t) || a.s.localeCompare(b.s) || a.baslik.localeCompare(b.baslik, 'tr');
  const tumu = () => [...takvimdekiler(), ...notlardakiler()].sort(sirala);

  // ---------------------------------------------------------------- kilitliyken kullanılan plan (yazı yok)
  function planOku() {
    try {
      const v = JSON.parse(localStorage.getItem(LS_PLAN));
      return Array.isArray(v) ? v.filter((x) => x && TARIH.test(x.t)).map((x) => ({ t: x.t, s: SAAT.test(x.s || '') ? x.s : '' })) : [];
    } catch { return []; }
  }
  function planYaz(liste) {
    plan = liste.filter((r) => !r.ok).map((r) => ({ t: r.t, s: r.s }));
    try { if (plan.length) localStorage.setItem(LS_PLAN, JSON.stringify(plan)); else localStorage.removeItem(LS_PLAN); } catch { /* yok say */ }
  }

  // ---------------------------------------------------------------- gösterilmiş uyarılar (her gün sıfırlanır)
  function gorulenOku() {
    try {
      const v = JSON.parse(localStorage.getItem(LS_GORULEN));
      return new Set(v && v.gun === gunKey(new Date()) && Array.isArray(v.k) ? v.k : []);
    } catch { return new Set(); }
  }
  function gorulduYaz(anahtarlar) {
    if (!anahtarlar.length) return;
    const set = gorulenOku();
    anahtarlar.forEach((a) => set.add(a));
    try { localStorage.setItem(LS_GORULEN, JSON.stringify({ gun: gunKey(new Date()), k: [...set] })); } catch { /* yok say */ }
  }
  /** Saati gelmiş mi? Saatsiz hatırlatmanın vakti o günün başıdır. */
  const vakti = (r, d) => r.t < d.bugun || (r.t === d.bugun && (!r.s || r.s <= d.saat));
  const anahtari = (r, d) => `${r.id}|${r.t}|${r.s}|${vakti(r, d) ? 1 : 0}`; // vakti gelince bir kez daha uyarır
  const tatilAnahtari = (x) => `tatil|${x.name}`;

  // ---------------------------------------------------------------- durum
  /** Şu an bekleyenler. Kilitliyken yazı bilinmez: yalnızca tarih ve saat planı kullanılır. */
  function durum(simdi = new Date()) {
    const bugun = gunKey(simdi);
    const liste = api && api.acik() ? tumu().filter((r) => !r.ok) : plan;
    return {
      bugun, saat: saatKey(simdi),
      gecikmis: liste.filter((r) => r.t < bugun),
      bugunku: liste.filter((r) => r.t === bugun),
      tatil: T() ? T().tatiller(gunden(bugun)) : [],
    };
  }
  function sayi(d) {
    const g = gorulenOku();
    return d.gecikmis.length + d.bugunku.length + d.tatil.filter((x) => !g.has(tatilAnahtari(x))).length;
  }

  // ---------------------------------------------------------------- simgeler ve giriş ekranı
  function rozetYaz(n) {
    const s = $('tk-ac-sayi');
    s.hidden = !n;
    s.textContent = n > 9 ? '9+' : String(n);
    $('tk-ac').classList.toggle('zil', n > 0);
    $('tk-ac').setAttribute('aria-label', n ? `Takvimi aç, ${n} uyarı` : 'Takvimi aç');
    if (n === rozetDegeri) return;
    rozetDegeri = n;
    document.title = n ? `(${n}) ${BASLIK}` : BASLIK;
    if ('setAppBadge' in navigator) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {});
  }
  function simgeTarihi(simdi) {
    $('tk-ac-ay').textContent = simdi.toLocaleDateString('tr-TR', { month: 'short' }).replace(/\./g, '').toLocaleUpperCase('tr');
    $('tk-ac-gun').textContent = String(simdi.getDate());
  }
  function kilitUyarisi(d) {
    const b = $('jr-hatirlat');
    const adet = d.gecikmis.length + d.bugunku.length;
    b.hidden = $('screen-lock').hidden || $('screen-auth').hidden || !(adet || d.tatil.length);
    b.querySelector('span').textContent = adet ? `Hatırlatman var${adet > 1 ? ` · ${adet}` : ''}` : 'Bugün özel gün';
  }
  /* uygulama açık ama arkadayken (ör. bilgisayarda küçültülmüş) saati gelen hatırlatma: yazısız sistem bildirimi */
  function sistemBildirimi(d) {
    const gonder = document.hidden && typeof Notification !== 'undefined' && Notification.permission === 'granted' && !!navigator.serviceWorker;
    for (const r of d.bugunku) {
      const k = `${r.t}|${r.s}`;
      if (!r.s || r.s > d.saat || bildirilen.has(k)) continue;
      bildirilen.add(k);
      if (gonder) {
        navigator.serviceWorker.ready
          .then((kayit) => kayit.showNotification('Hatırlatman var', { body: `Saat ${r.s} · görmek için RaDe’yi aç`, tag: `anahtar-${k}`, icon: 'icons/dost-192.png' }))
          .catch(() => {});
      }
    }
  }

  /** Düzenli denetim: sayılar, giriş ekranı uyarısı ve vakti gelen uyarılar */
  function tik() {
    if (!api) return;
    const simdi = new Date(), d = durum(simdi);
    simgeTarihi(simdi);
    kilitUyarisi(d);
    sistemBildirimi(d);
    if (api.acik() && girildiMi) {
      const g = gorulenOku();
      const kayitlar = [...d.gecikmis, ...d.bugunku].filter((r) => vakti(r, d) && !g.has(anahtari(r, d)));
      const tatil = d.tatil.filter((x) => !g.has(tatilAnahtari(x)));
      if (kayitlar.length || tatil.length) uyariGoster(kayitlar, tatil);
    }
    rozetYaz(sayi(durum(simdi)));
  }

  // ---------------------------------------------------------------- uyarı penceresi
  function bosUyari() { return { kayit: new Set(), tatil: new Map() }; }
  function uyariCiz() {
    const d = durum();
    const kayitlar = tumu().filter((r) => !r.ok && uyaridakiler.kayit.has(r.id));
    const tatil = [...uyaridakiler.tatil.values()];
    $('tk-uyari-baslik').textContent = kayitlar.length ? 'Hatırlatman var' : 'Bugün özel gün';
    $('tk-uyari-liste').replaceChildren(...tatil.map((x) => tatilSatiri(x, 'Bugün')), ...kayitlar.map((r) => kayitSatiri(r, 'uyari', d)));
    const adet = kayitlar.length + tatil.length;
    if (!adet && $('dlg-uyari').open) $('dlg-uyari').close();
    return adet;
  }
  function uyariGoster(kayitlar, tatil) {
    const d = durum();
    kayitlar.forEach((r) => uyaridakiler.kayit.add(r.id));
    tatil.forEach((x) => uyaridakiler.tatil.set(x.name, x));
    gorulduYaz([...kayitlar.map((r) => anahtari(r, d)), ...tatil.map(tatilAnahtari)]);
    if (uyariCiz() && !$('dlg-uyari').open) $('dlg-uyari').showModal();
  }
  function girisUyarisi() {
    if (!api.acik()) return;
    girildiMi = true;
    const d = durum(), g = gorulenOku();
    const hepsi = [...d.gecikmis, ...d.bugunku];
    const yeniKayit = hepsi.some((r) => !g.has(anahtari(r, d)));
    const yeniTatil = d.tatil.filter((x) => !g.has(tatilAnahtari(x)));
    if (yeniKayit || yeniTatil.length) uyariGoster(yeniKayit ? hepsi : [], yeniTatil);
    tik();
  }

  // ---------------------------------------------------------------- satırlar
  function zamanYazisi(r, yer, d) {
    const gecikti = !r.ok && r.t < d.bugun;
    const p = [];
    if (yer === 'gun') { p.push(r.s || 'Gün içinde'); if (gecikti) p.push('Gecikti'); }
    else p.push(gecikti ? `Gecikti · ${kisaGun(r.t)}` : r.t === d.bugun ? 'Bugün' : kisaGun(r.t), r.s);
    if (r.kaynak === 'not') p.push('Not Defteri');
    return p.filter(Boolean).join(' · ');
  }
  function kayitSatiri(r, yer, d) {
    const li = el('li', `tk-satir${r.ok ? ' tamam' : ''}${!r.ok && r.t < d.bugun ? ' gecikti' : ''}`);
    const bitir = dugme('tk-bitir', 'check', r.ok ? 'Yapıldı işaretini kaldır' : 'Yapıldı olarak işaretle', () => bitirDegistir(r));
    bitir.setAttribute('aria-pressed', String(r.ok));
    const metin = dugme('tk-metin', null, null, () => (r.kaynak === 'not' ? notaGit(r.id) : duzenle(r)));
    metin.append(el('b', '', r.baslik), el('small', '', zamanYazisi(r, yer, d)));
    li.append(bitir, metin, dugme('tk-kucuk', 'takvim', 'Telefon takvimine ekle', () => takvimeVer(r)));
    return li;
  }
  function tatilSatiri(x, onek) {
    const li = el('li', `tk-satir tatil ${x.type}`);
    const m = el('span', 'tk-metin');
    m.append(el('b', '', x.name), el('small', '', [onek, TUR_AD[x.type] || 'Özel gün'].filter(Boolean).join(' · ')));
    li.append(el('span', 'tk-tatil-nokta'), m);
    return li;
  }

  // ---------------------------------------------------------------- takvim penceresi
  function haritaKur(liste) {
    harita = new Map();
    for (const r of liste) if (!r.ok) harita.set(r.t, (harita.get(r.t) || 0) + 1);
  }
  function gunCiz() {
    if (!$('dlg-takvim').open) return;
    const gun = secili || new Date(), k = gunKey(gun), d = durum();
    $('tk-gun-baslik').textContent = k === d.bugun ? `Bugün · ${uzunGun(gun)}` : uzunGun(gun);
    const satirlar = [...T().tatiller(gun).map((x) => tatilSatiri(x, '')), ...tumu().filter((r) => r.t === k).map((r) => kayitSatiri(r, 'gun', d))];
    $('tk-gun-liste').replaceChildren(...satirlar);
    $('tk-gun-bos').hidden = satirlar.length > 0;
  }
  function yaklasanCiz() {
    if (!$('dlg-takvim').open) return;
    const d = durum(), son = new Date();
    son.setDate(son.getDate() + 60);
    const liste = tumu().filter((r) => !r.ok && r.t <= gunKey(son)); // gecikenler ve önümüzdeki iki ay
    $('tk-yaklasan').hidden = !liste.length;
    $('tk-yaklasan-liste').replaceChildren(...liste.slice(0, 30).map((r) => kayitSatiri(r, 'bekleyen', d)));
  }
  function izinCiz() {
    const rozet = 'setAppBadge' in navigator, bildirim = typeof Notification !== 'undefined';
    let yazi, sor = false;
    if (!rozet && !bildirim) yazi = 'Ana ekran simgesinde sayı görmek için uygulamayı ana ekrana ekleyip oradan aç.';
    else if (!bildirim || Notification.permission === 'granted') yazi = 'Simgede sayı açık: bekleyenlerin sayısı uygulama simgesinde de görünür.';
    else if (Notification.permission === 'denied') yazi = 'Bildirim izni kapalı. Simgede sayı için cihazın bildirim ayarlarından bu uygulamaya izin ver.';
    else { yazi = 'Bekleyenlerin sayısı ana ekrandaki RaDe simgesinde de görünsün.'; sor = true; }
    $('tk-simge-yazi').textContent = yazi;
    $('tk-izin').hidden = !sor;
  }
  async function izinIste() {
    try { await Notification.requestPermission(); } catch { /* yok say */ }
    rozetDegeri = null; // izinden sonra simgeye yeniden yazılır
    tik();
    izinCiz();
  }
  function ac() {
    if (!api.acik() || $('dlg-takvim').open) return;
    api.dokun();
    formKapat();
    haritaKur(tumu());
    $('dlg-takvim').showModal();
    // form açıkken güne dokunmak formdaki tarihi değiştirir; yazılan silinmez
    T().tak($('tk-yuva'), { isaret: (k) => harita.get(k) || 0, secim: (g) => { secili = g; if (!$('tk-form').hidden) $('tk-f-tarih').value = gunKey(g); gunCiz(); } });
    yaklasanCiz();
    izinCiz();
    $('dlg-takvim').scrollTop = 0;
  }
  function pencereKapandi() {
    if ($('dlg-takvim').open) return;
    T().birak();
    secili = null;
    formKapat();
  }

  // ---------------------------------------------------------------- ekleme, düzenleme
  function formAc(r) {
    duzenlenen = r;
    $('tk-f-baslik').value = r ? r.baslik : '';
    $('tk-f-tarih').value = r ? r.t : gunKey(secili || new Date());
    $('tk-f-saat').value = r ? r.s : '';
    $('tk-f-hata').textContent = '';
    $('tk-f-ust').textContent = r ? 'Hatırlatmayı düzenle' : 'Yeni hatırlatma';
    $('tk-f-sil').hidden = !r;
    $('tk-form').hidden = false;
    $('tk-ekle').hidden = true;
    $('tk-f-baslik').focus();
    $('tk-form').scrollIntoView({ block: 'nearest' });
  }
  function formKapat() {
    duzenlenen = null;
    $('tk-form').hidden = true;
    $('tk-ekle').hidden = false;
  }
  function duzenle(r) {
    if ($('dlg-uyari').open) $('dlg-uyari').close();
    ac();
    T().gunSec(gunden(r.t));
    formAc(r);
  }
  async function formKaydet(ev) {
    ev.preventDefault();
    if (!api.acik()) return;
    const baslik = $('tk-f-baslik').value.trim(), t = $('tk-f-tarih').value, s = $('tk-f-saat').value;
    if (!baslik) { $('tk-f-hata').textContent = 'Neyi hatırlatayım? Kısaca yaz.'; $('tk-f-baslik').focus(); return; }
    if (!TARIH.test(t)) { $('tk-f-hata').textContent = 'Bir tarih seç.'; $('tk-f-tarih').focus(); return; }
    const eski = duzenlenen;
    const ayniZaman = !!eski && eski.t === t && eski.s === s;
    const r = { id: eski ? eski.id : ON + crypto.randomUUID(), baslik, t, s: SAAT.test(s) ? s : '', ok: ayniZaman && eski.ok };
    duyuruldu(r.id, r.t, r.s); // geçmiş bir vakte eklenirse hemen uyarı penceresi açılmaz
    formKapat();
    await api.yaz(alanlar(r));
    api.bildir(eski ? 'Hatırlatma güncellendi' : 'Hatırlatma eklendi');
    if ($('dlg-takvim').open) T().gunSec(gunden(r.t));
    yenile();
  }
  async function formSil() {
    const r = duzenlenen;
    if (!r || !confirm(`“${r.baslik}” hatırlatması silinsin mi?`)) return;
    formKapat();
    await api.sil(r.id);
    api.bildir('Hatırlatma silindi');
    yenile();
  }
  async function bitirDegistir(r) {
    api.dokun();
    if (r.kaynak === 'not') await window.AnahtarNot.hatirlatBitir(r.id, !r.ok);
    else {
      const guncel = takvimdekiler().find((x) => x.id === r.id);
      if (!guncel) return;
      await api.yaz(alanlar({ ...guncel, ok: !r.ok }));
    }
    yenile();
  }
  function notaGit(id) {
    for (const d of ['dlg-uyari', 'dlg-takvim']) if ($(d).open) $(d).close();
    api.notaGit(id);
  }
  function takvimeVer(r) {
    api.dokun();
    window.AnahtarNot.takvimeVer(r.id, r.baslik, r.t, r.s);
  }

  // ---------------------------------------------------------------- uygulama ile bağlantı
  /** Kayıtlar değişince (ekleme, eşitleme, not kaydı) her şey yenilenir */
  function yenile() {
    if (!api) return;
    if (api.acik()) {
      const liste = tumu();
      planYaz(liste);
      if ($('dlg-takvim').open) { haritaKur(liste); T().isaretleriYenile(); gunCiz(); yaklasanCiz(); }
      if ($('dlg-uyari').open) uyariCiz();
    }
    tik();
  }
  function girildi() {
    clearTimeout(girisZamani);
    girisZamani = setTimeout(girisUyarisi, 700); // ana ekran çizildikten sonra
  }
  function kilitlendi() {
    girildiMi = false;
    clearTimeout(girisZamani);
    for (const id of ['dlg-uyari', 'dlg-takvim']) if ($(id).open) $(id).close();
    T().birak();
    formKapat();
    uyaridakiler = bosUyari();
    harita = new Map();
    secili = null;
    for (const id of ['tk-gun-liste', 'tk-yaklasan-liste', 'tk-uyari-liste']) $(id).replaceChildren();
    for (const id of ['tk-f-baslik', 'tk-f-tarih', 'tk-f-saat']) $(id).value = '';
    $('tk-gun-baslik').textContent = '';
  }
  /** Saati geçmiş bir zamana kurulan hatırlatma için hemen pencere açılmaz */
  function duyuruldu(id, t, s) {
    const d = durum(), r = { id, t, s: s || '' };
    if (vakti(r, d)) gorulduYaz([anahtari(r, d)]);
  }
  function cihazdanSil() {
    try { localStorage.removeItem(LS_PLAN); localStorage.removeItem(LS_GORULEN); } catch { /* yok say */ }
    plan = [];
    if ('clearAppBadge' in navigator) navigator.clearAppBadge().catch(() => {});
  }
  function baslat(verilen) {
    if (api) return; // yalnızca uygulama bir kez bağlar
    api = verilen;
    $('tk-ac').addEventListener('click', ac);
    $('tk-ekle').addEventListener('click', () => formAc(null));
    $('tk-form').addEventListener('submit', formKaydet);
    $('tk-f-vazgec').addEventListener('click', formKapat);
    $('tk-f-sil').addEventListener('click', formSil);
    $('tk-izin').addEventListener('click', izinIste);
    $('tk-uyari-takvim').addEventListener('click', () => { $('dlg-uyari').close(); ac(); });
    $('dlg-takvim').addEventListener('close', pencereKapandi);
    $('dlg-uyari').addEventListener('close', () => { if (!$('dlg-uyari').open) uyaridakiler = bosUyari(); });
    $('jr-hatirlat').addEventListener('click', () => $('unlock-pw').focus());
    document.addEventListener('visibilitychange', tik);
    setInterval(tik, ARALIK);
  }

  window.AnahtarTakvim = Object.freeze({ baslat, ciz: yenile, ekran: tik, girildi, kilitlendi, duyuruldu, cihazdanSil });
})();
