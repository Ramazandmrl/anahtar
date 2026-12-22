/* RaDe · Not penceresi: index.html?pencere=notlar ayrı bir küçük uygulama penceresinde açılınca yalnızca Notlarım görünür
   (Şirketsel › Notlarım'ın bütün özellikleriyle). Pencere ekranın sağ alt köşesine, görev çubuğunun üstüne yerleşir.
   Üstte RaDe simgesi, "Gizle" ve "Kapat" vardır: "Gizle" (ya da simge) pencereyi sağ kenarda dikey bir kulakçığa indirir,
   kulakçığa dokununca yeniden açılır; "Kapat" pencereyi kapatır. Pencere büyütülüp eski boyuna döndürüldüğünde ya da
   elle kaydırıldığında kendiliğinden yine yerine oturur.
   Bilgisayardaki başlatıcı (masaüstü kısayolu) bu adresi Chrome'un uygulama penceresi olarak açar, her zaman üstte tutar;
   gizliyken pencereyi ekranın tamamen dışına alır ve sağ kenarda yalnızca küçük RaDe ikonunu gösterir, ikona tıklanınca
   pencereyi büyütür (sayfa bunu kendisi yapamaz: tarayıcı pencereyi ekranın içinde tutar). Notlar şifreli kasadan okunur: pencere de RaDe'nin kendisidir,
   kilitliyse şifre sorar. */
(() => {
  'use strict';
  const aktif = new URLSearchParams(location.search).get('pencere') === 'notlar';
  window.AnahtarNotPen = Object.freeze({ aktif });
  if (!aktif) return;
  const kok = document.documentElement;
  kok.dataset.pencere = 'notlar';
  document.title = 'RaDe Notlarım';
  // Gizliyken pencere 178 x 120 olur (Chrome daha küçüğüne izin vermez); başlatıcı onu yalnızca soldaki kulakçık
  // görünecek kadar sağa kaydırır. Başlatıcı yoksa pencerenin tamamı küçük bir kart olarak görünür.
  const ACIK_EN = 400, ACIK_BOY = 896, DAR_EN = 178, DAR_BOY = 120, ANAHTAR = 'rade.notpen.dar', YER = 'rade.notpen.yer';
  let dar = false, yerler = {};
  try { dar = localStorage.getItem(ANAHTAR) === '1'; yerler = JSON.parse(localStorage.getItem(YER) || '{}') || {}; } catch { /* yok say */ }
  let sonYerlesme = 0;

  /* Pencere sürüklenip bırakıldığı yerde kalır (açıkken ve gizliyken ayrı ayrı hatırlanır); ilk açılışta
     ekranın sağ alt köşesine, görev çubuğunun üstüne yerleşir. Boyu sabittir. */
  function hedef() {
    const s = screen, sol = s.availLeft || 0, ust = s.availTop || 0, sag = sol + s.availWidth, alt = ust + s.availHeight;
    const w = dar ? DAR_EN : ACIK_EN, h = dar ? DAR_BOY : Math.min(ACIK_BOY, s.availHeight);
    const kayit = yerler[dar ? 'dar' : 'acik'];
    let x = sag - w, y = dar ? alt - h - 24 : alt - h;
    if (kayit && Number.isFinite(kayit.x) && Number.isFinite(kayit.y)) { x = kayit.x; y = kayit.y; }
    x = Math.min(Math.max(x, sol), sag - w);
    y = Math.min(Math.max(y, ust), alt - h);
    return { x, y, w, h, sag };
  }
  function yerles() {
    const h = hedef();
    sonYerlesme = Date.now();
    try { window.resizeTo(h.w, h.h); window.moveTo(h.x, h.y); } catch { /* tarayıcı izin vermezse olduğu yerde kalır */ }
  }
  function yerKaydet(x, y) {
    const ad = dar ? 'dar' : 'acik', k = yerler[ad];
    if (k && k.x === x && k.y === y) return;
    yerler[ad] = { x, y };
    try { localStorage.setItem(YER, JSON.stringify(yerler)); } catch { /* yok say */ }
  }
  const buyutulmus = () => window.outerWidth >= screen.availWidth - 16 && window.outerHeight >= screen.availHeight - 16;
  function denetle() {
    if (Date.now() - sonYerlesme < 900) return; // kendi yerleştirmemiz
    if (!window.outerWidth || buyutulmus()) return; // simge durumunda ya da tam ekran: eski boyuna dönünce yine düzelir
    // gizliyken başlatıcının ikonuna tıklanınca başlatıcı pencereyi büyütür: bu, "aç" demektir
    if (dar && window.outerHeight > DAR_BOY * 2) { degistir(false); return; }
    const h = hedef();
    if (Math.abs(window.outerWidth - h.w) > 8 || Math.abs(window.outerHeight - h.h) > 8) { yerles(); return; } // boy sabit
    // gizliyken başlatıcı pencereyi sağ kenarın dışına kaydırır: o yer, kenara dayalı sayılır
    const x = dar && window.screenX > h.sag - h.w ? h.sag - h.w : window.screenX;
    yerKaydet(x, window.screenY);
    // ekranın dışına taştıysa içeri alınır
    const yeni = hedef();
    if (Math.abs(yeni.x - x) > 8 || Math.abs(yeni.y - window.screenY) > 8) yerles();
  }
  let bekle = 0;
  addEventListener('resize', () => { clearTimeout(bekle); bekle = setTimeout(denetle, 500); });
  setInterval(denetle, 1500); // pencere yalnızca kaydırıldıysa (boyu değişmediyse) "resize" gelmez

  /* Bazı tarayıcı eklentileri (ör. yapay zekâ yardımcıları) her sayfaya kendi yüzen düğmelerini ekler; bu küçük
     pencerede notların üstüne binip açılışı bozar. Bu pencerede sayfanın kendisine ait olmayan eklemeler gizlenir. */
  const yabanci = (e) => e.nodeType === 1 && (e.parentNode === kok ? !/^(HEAD|BODY)$/.test(e.tagName) : /^monica|^glarity|^sider/i.test(e.id || '') || /^(monica|sider)/i.test(String(e.tagName)));
  const gizleYabanci = (e) => { if (yabanci(e)) e.style.setProperty('display', 'none', 'important'); };
  new MutationObserver((kayitlar) => { for (const k of kayitlar) k.addedNodes.forEach(gizleYabanci); })
    .observe(kok, { childList: true });
  document.addEventListener('DOMContentLoaded', () => {
    [...kok.children, ...document.body.children].forEach(gizleYabanci);
    new MutationObserver((kayitlar) => { for (const k of kayitlar) k.addedNodes.forEach(gizleYabanci); })
      .observe(document.body, { childList: true });
  });

  function sayi() {
    const a = window.AnahtarTakip;
    if (!a || !a.acik()) return null;
    return a.veri().filter((n) => !n.arsiv).length;
  }
  function el(etiket, sinif, yazi) { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; }
  let bas = null, kart = null;
  function ciz() {
    if (!bas) return;
    kok.classList.toggle('npp-dar', dar);
    const n = sayi();
    kart.querySelector('.npp-kart-say').textContent = n == null ? 'kilitli' : `${n} not`;
    const rozet = kart.querySelector('.npp-kulak-say');
    rozet.textContent = n == null ? '–' : String(n);
    bas.querySelector('.npp-say').textContent = n == null ? '' : `${n} not`;
  }
  function degistir(d) {
    dar = d;
    try { localStorage.setItem(ANAHTAR, dar ? '1' : '0'); } catch { /* yok say */ }
    ciz();
    yerles();
  }
  function kapat() {
    window.close(); // uygulama penceresi kendini kapatabilir
    // kapanmadıysa (tarayıcı izin vermediyse) en azından kulakçığa iner
    setTimeout(() => { if (!window.closed) degistir(true); }, 300);
  }
  function kur() {
    const logo = () => { const i = el('img', 'npp-logo'); i.src = 'icons/rade-mavi-192.png'; i.alt = ''; return i; };
    bas = el('header', 'npp-bas');
    const ikon = el('button', 'npp-ikon'); ikon.type = 'button';
    ikon.title = 'Gizle'; ikon.setAttribute('aria-label', 'RaDe: notları sağ kenardaki kulakçığa gizle');
    const yazi1 = el('img', 'npp-yazi'); yazi1.src = 'icons/rade-yazi.svg'; yazi1.alt = 'RaDe'; // ikondaki harflerle
    ikon.append(logo(), yazi1);
    ikon.addEventListener('click', () => degistir(true));
    const gizle = el('button', 'npp-dugme npp-gizle', 'Gizle ›'); gizle.type = 'button';
    gizle.title = 'Sağ kenardaki kulakçığa gizle';
    gizle.addEventListener('click', () => degistir(true));
    const kapa = el('button', 'npp-dugme npp-kapat', 'Kapat ✕'); kapa.type = 'button';
    kapa.title = 'Not penceresini kapat';
    kapa.addEventListener('click', kapat);
    bas.append(ikon, el('span', 'npp-baslik', 'Notlarım'), el('span', 'npp-say'), gizle, kapa);

    kart = el('button', 'npp-kart'); kart.type = 'button';
    kart.title = 'Notlarımı aç'; kart.setAttribute('aria-label', 'Notlarımı aç');
    const kulak = el('span', 'npp-kulak');
    kulak.append(logo(), el('span', 'npp-kulak-say')); // kulakçıkta küçük RaDe ikonu ve not sayısı
    const yazi = el('span', 'npp-kart-yazi');
    yazi.append(logo(), el('b', '', 'Notlarım'), el('span', 'npp-kart-say'), el('span', 'npp-kart-ac', '‹ Aç'));
    kart.append(kulak, yazi);
    kart.addEventListener('click', () => degistir(false));
    document.body.append(bas, kart);
    ciz();
    yerles();
    setInterval(ciz, 4000); // not sayısı ve kilit durumu
  }
  document.addEventListener('DOMContentLoaded', kur);
  window.AnahtarNotPenCiz = () => ciz();
})();
