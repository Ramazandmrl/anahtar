/* RaDe · Not penceresi: index.html?pencere=notlar ayrı bir küçük uygulama penceresinde açılınca yalnızca Notlarım görünür
   (Şirketsel › Notlarım'ın bütün özellikleriyle). Pencere ekranın sağ kenarına yerleşir; üstteki RaDe simgesine ya da
   "Kapat"a dokununca sağ kenarda küçük bir karta iner, karta dokununca yeniden açılır. Pencere büyütülüp eski boyuna
   döndürüldüğünde ya da elle kaydırıldığında kendiliğinden yine sağ kenara oturur.
   Bilgisayardaki başlatıcı (masaüstü kısayolu) bu adresi Chrome'un uygulama penceresi olarak açar. Notlar şifreli
   kasadan okunur: pencere de RaDe'nin kendisidir, kilitliyse şifre sorar. */
(() => {
  'use strict';
  const aktif = new URLSearchParams(location.search).get('pencere') === 'notlar';
  window.AnahtarNotPen = Object.freeze({ aktif });
  if (!aktif) return;
  const kok = document.documentElement;
  kok.dataset.pencere = 'notlar';
  document.title = 'RaDe Notlarım';
  const ACIK_EN = 400, DAR_EN = 178, DAR_BOY = 100, ANAHTAR = 'rade.notpen.dar';
  let dar = false;
  try { dar = localStorage.getItem(ANAHTAR) === '1'; } catch { /* yok say */ }
  let sonYerlesme = 0;

  function hedef() {
    const s = screen, sol = s.availLeft || 0, ust = s.availTop || 0;
    return dar
      ? { x: sol + s.availWidth - DAR_EN, y: ust + Math.round((s.availHeight - DAR_BOY) / 2), w: DAR_EN, h: DAR_BOY }
      : { x: sol + s.availWidth - ACIK_EN, y: ust, w: ACIK_EN, h: s.availHeight };
  }
  function yerles() {
    const h = hedef();
    sonYerlesme = Date.now();
    try { window.resizeTo(h.w, h.h); window.moveTo(h.x, h.y); } catch { /* tarayıcı izin vermezse olduğu yerde kalır */ }
  }
  const buyutulmus = () => window.outerWidth >= screen.availWidth - 16 && window.outerHeight >= screen.availHeight - 16;
  function denetle() {
    if (Date.now() - sonYerlesme < 900) return; // kendi yerleştirmemiz
    if (buyutulmus()) return; // kullanıcı tam ekran yaptı; eski boyuna dönünce yeniden yerleşir
    const h = hedef();
    if (Math.abs(window.outerWidth - h.w) > 8 || Math.abs(window.outerHeight - h.h) > 8 || Math.abs(window.screenX - h.x) > 8 || Math.abs(window.screenY - h.y) > 8) yerles();
  }
  let bekle = 0;
  addEventListener('resize', () => { clearTimeout(bekle); bekle = setTimeout(denetle, 500); });
  setInterval(denetle, 1500); // pencere yalnızca kaydırıldıysa (boyu değişmediyse) "resize" gelmez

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
    bas.querySelector('.npp-say').textContent = n == null ? '' : `${n} not takipte`;
  }
  function degistir(d) {
    dar = d;
    try { localStorage.setItem(ANAHTAR, dar ? '1' : '0'); } catch { /* yok say */ }
    ciz();
    yerles();
  }
  function kur() {
    const logo = () => { const i = el('img', 'npp-logo'); i.src = 'icons/rade-mavi-192.png'; i.alt = ''; return i; };
    bas = el('header', 'npp-bas');
    const ikon = el('button', 'npp-ikon'); ikon.type = 'button';
    ikon.title = 'Küçült'; ikon.setAttribute('aria-label', 'RaDe: notları sağ kenara küçült');
    ikon.append(logo(), el('b', 'npp-ad', 'RaDe'));
    ikon.addEventListener('click', () => degistir(true));
    const kapat = el('button', 'npp-kapat', 'Kapat ›'); kapat.type = 'button';
    kapat.title = 'Sağ kenara küçült';
    kapat.addEventListener('click', () => degistir(true));
    bas.append(ikon, el('span', 'npp-baslik', 'Notlarım'), el('span', 'npp-say'), kapat);
    kart = el('button', 'npp-kart'); kart.type = 'button';
    kart.title = 'Notlarımı aç'; kart.setAttribute('aria-label', 'Notlarımı aç');
    const yazi = el('span', 'npp-kart-yazi');
    yazi.append(el('b', '', 'Notlarım'), el('span', 'npp-kart-say'));
    kart.append(logo(), yazi, el('span', 'npp-kart-ac', '‹ Aç'));
    kart.addEventListener('click', () => degistir(false));
    document.body.append(bas, kart);
    ciz();
    yerles();
    setInterval(ciz, 4000); // not sayısı ve kilit durumu
  }
  document.addEventListener('DOMContentLoaded', kur);
  window.AnahtarNotPenCiz = () => ciz();
})();
