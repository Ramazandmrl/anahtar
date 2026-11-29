/* Anahtar · Claude'a sor: uygulamada seçilen yazıyı Claude'a sormak.
   - Yazı seçilince altta "Claude'a sor" düğmesi çıkar. Şifreler bölümünde, giriş, parola ve ayar pencerelerinde
     çıkmaz.
   - Açılan pencerede gidecek yazı görülür ve düzeltilir. Uygulama kendiliğinden bir şey göndermez.
   - "Claude uygulamasında sor" claude:// bağlantısıyla Claude uygulamasını soru yazılı açar (bilgisayar uygulaması
     için belgelenmiş bağlantı); "Tarayıcıda sor" claude.ai'yi ayrı pencerede açar. Soru her iki durumda da panoya
     kopyalanır; internet adresine yazılmaz. */
(() => {
  'use strict';
  const EN_UZUN = 12000; // claude:// bağlantısında yaklaşık 14.000 harften sonrası kesilir
  const TURLER = [
    ['arastir', 'Araştır', 'Şunu araştır; Türkçe, kısa ve net anlat:'],
    ['acikla', 'Açıkla', 'Şunu sade bir Türkçeyle açıkla:'],
    ['cevir', 'Çevir', 'Şunu Türkçeye çevir (zaten Türkçeyse İngilizceye):'],
    ['ozetle', 'Özetle', 'Şunu birkaç maddeyle özetle:'],
    ['duzelt', 'Düzelt', 'Şu yazının yazımını ve anlatımını düzelt, anlamını değiştirme:'],
  ];
  /* göndermeden önce uyarılacaklar (02–05 ile başlayan 11 haneliler telefon sayılır) */
  const HASSAS = [
    [/(?<!\d)(?!0[2-5])\d{11}(?!\d)/, 'TC kimlik numarasına benzeyen bir sayı'],
    [/\bTR\s?\d{2}(?:\s?\d{4}){5}\s?\d{2}(?!\d)/i, 'IBAN'],
    [/(?<!\d)(?:\d{4}[ -]?){3}\d{4}(?!\d)/, 'kart numarasına benzeyen bir sayı'],
    [/(?:şifre|sifre|parola|password|pin)\s*(?:[:=]|numaras[ıi])/i, 'şifre gibi görünen bir bilgi'],
  ];
  /* yazı seçilse de düğmenin çıkmadığı yerler */
  const KAPALI = '#screen-auth, #panel-sifreler, #dlg-entry, #dlg-tc, #dlg-settings, #dlg-prompt, #dlg-sor, [data-sor="yok"]';

  let api = null;
  let son = '';            // son seçilen yazı (iPhone'da düğmeye dokununca seçim silinebilir)
  let tur = 'arastir';
  let onaylandi = false;   // uyarılan yazı için ikinci dokunuş
  let bekleyen = 0, gizleyen = 0;

  const $ = (id) => document.getElementById(id);
  const dokunmatik = () => !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  /* IBAN bulunursa içindeki rakamlar ayrıca kart ya da TC sayılmaz */
  function hassasBul(metin) {
    let kalan = String(metin);
    const bulunan = [];
    const iban = HASSAS.find(([, ad]) => ad === 'IBAN')[0];
    if (iban.test(kalan)) { bulunan.push('IBAN'); kalan = kalan.replace(new RegExp(iban.source, 'gi'), ' '); }
    for (const [desen, ad] of HASSAS) if (ad !== 'IBAN' && desen.test(kalan)) bulunan.push(ad);
    return bulunan;
  }

  function secimBul(belge) {
    const a = belge.activeElement;
    if (a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && /^(text|search|url|email|tel)$/.test(a.type)))) {
      const bas = a.selectionStart, bit = a.selectionEnd;
      return bas != null && bit > bas ? { metin: a.value.slice(bas, bit), yer: a, secim: null } : null;
    }
    const s = belge.getSelection();
    if (!s || s.isCollapsed || !s.rangeCount) return null;
    const dugum = s.getRangeAt(0).commonAncestorContainer;
    return { metin: s.toString(), yer: dugum.nodeType === 1 ? dugum : dugum.parentElement, secim: s };
  }
  function izinli(belge, bulunan) {
    if (!bulunan.yer || bulunan.yer.closest(KAPALI)) return false;
    /* geniş bir seçim kapalı bir bölüme de değiyorsa yine çıkmaz */
    return !bulunan.secim || ![...belge.querySelectorAll(KAPALI)].some((e) => e.getClientRects().length && bulunan.secim.containsNode(e, true));
  }
  function dugmeGizle() {
    clearTimeout(gizleyen);
    $('sor-yuzen').hidden = true;
  }
  function guncelle(belge) {
    if (!api || !api.acik() || $('dlg-sor').open) { dugmeGizle(); return; }
    const bulunan = secimBul(belge);
    const metin = bulunan ? bulunan.metin.trim() : '';
    if (metin.length < 2 || !izinli(belge, bulunan)) {
      clearTimeout(gizleyen);
      gizleyen = setTimeout(dugmeGizle, 400);
      return;
    }
    clearTimeout(gizleyen);
    son = metin;
    /* açık pencere varsa düğme onun içinde durur (dışarıdaki dokunulamaz) */
    const pencere = [...document.querySelectorAll('dialog[open]')].pop();
    const ev = pencere || document.body;
    const b = $('sor-yuzen');
    if (b.parentNode !== ev) ev.appendChild(b);
    b.hidden = false;
    yerlestir();
  }
  /* telefonda klavye açıkken düğme klavyenin arkasında kalmasın */
  function yerlestir() {
    const g = window.visualViewport;
    const ortulu = g ? Math.max(0, Math.round(window.innerHeight - g.height - g.offsetTop)) : 0;
    $('sor-yuzen').style.marginBottom = ortulu ? `${ortulu}px` : '';
  }
  function izle(belge) {
    const planla = () => { clearTimeout(bekleyen); bekleyen = setTimeout(() => guncelle(belge), 220); };
    belge.addEventListener('selectionchange', planla);
    for (const olay of ['select', 'mouseup', 'keyup', 'touchend']) belge.addEventListener(olay, planla, { capture: true, passive: true });
  }

  // ---------------------------------------------------------------- soru penceresi
  function turCiz() {
    $('sor-tur').replaceChildren(...TURLER.map(([v, ad]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `nt-cip${tur === v ? ' on' : ''}`;
      b.textContent = ad;
      b.dataset.v = v;
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(tur === v));
      b.addEventListener('click', () => { tur = v; turCiz(); });
      return b;
    }));
  }
  function uyariCiz() {
    const bulunan = hassasBul(`${$('sor-metin').value} ${$('sor-ek').value}`);
    onaylandi = false;
    $('sor-uyari').hidden = !bulunan.length;
    $('sor-uyari').textContent = bulunan.length ? `Dikkat: bu yazıda ${bulunan.join(', ')} olabilir. Göndermeden önce silmeyi düşün.` : '';
  }
  function soruMetni() {
    const bas = TURLER.find(([v]) => v === tur)[2];
    const metin = $('sor-metin').value.trim(), ek = $('sor-ek').value.trim();
    return (metin ? [bas, '', `«${metin}»`, ...(ek ? ['', ek] : [])] : [ek]).join('\n').slice(0, EN_UZUN);
  }
  function git(ev, yol) {
    if (!$('sor-metin').value.trim() && !$('sor-ek').value.trim()) { ev.preventDefault(); api.bildir('Sorulacak bir şey yaz.'); return; }
    if (!$('sor-uyari').hidden && !onaylandi) { // uyarılan yazı yalnızca ikinci dokunuşla gider
      ev.preventDefault();
      onaylandi = true;
      api.bildir('Uyarıyı okudun mu? Yine de göndermek için bir kez daha dokun.', 6000);
      return;
    }
    api.dokun();
    const soru = soruMetni();
    if (navigator.clipboard) navigator.clipboard.writeText(soru).catch(() => {});
    const bag = ev.currentTarget;
    if (yol === 'uygulama') {
      bag.href = `claude://claude.ai/new?q=${encodeURIComponent(soru)}`;
      api.bildir('Soru kopyalandı. Claude boş açılırsa yapıştır, sonra gönder.', 8000);
      return;
    }
    bag.href = 'https://claude.ai/new';
    api.bildir('Soru kopyalandı: açılan Claude sayfasına yapıştır.', 8000);
    if (!dokunmatik()) { // bilgisayarda ayrı pencere
      ev.preventDefault();
      window.open('https://claude.ai/new', 'claude-sor', 'noopener,noreferrer,width=560,height=820');
    }
  }
  function ac(metin) {
    if (!api || !api.acik()) return;
    const t = String(metin || '').trim();
    if (!t) return;
    dugmeGizle();
    tur = 'arastir';
    $('sor-metin').value = t.slice(0, EN_UZUN);
    $('sor-ek').value = '';
    turCiz();
    uyariCiz();
    if (!$('dlg-sor').open) $('dlg-sor').showModal();
    $('dlg-sor').scrollTop = 0;
  }
  function temizle() {
    son = '';
    dugmeGizle();
    for (const id of ['sor-metin', 'sor-ek']) $(id).value = '';
    $('sor-tur').replaceChildren();
    $('sor-uyari').textContent = '';
  }
  function baslat(verilen) {
    if (api) return; // yalnızca uygulama bir kez bağlar
    api = verilen;
    izle(document);
    if (window.visualViewport) for (const olay of ['resize', 'scroll']) window.visualViewport.addEventListener(olay, () => { if (!$('sor-yuzen').hidden) yerlestir(); });
    const b = $('sor-yuzen');
    for (const olay of ['pointerdown', 'mousedown']) b.addEventListener(olay, (ev) => ev.preventDefault()); // seçim kaybolmasın
    b.addEventListener('click', () => ac(son));
    $('sor-uygulama').addEventListener('click', (ev) => git(ev, 'uygulama'));
    $('sor-web').addEventListener('click', (ev) => git(ev, 'web'));
    for (const id of ['sor-metin', 'sor-ek']) $(id).addEventListener('input', uyariCiz);
    $('dlg-sor').addEventListener('close', () => { if (!$('dlg-sor').open) { $('sor-metin').value = ''; $('sor-ek').value = ''; } });
  }
  /* Şirketsel (aynı kökenli çerçeve) içindeki seçimler de sorulabilir */
  function cerceve(pencere) {
    try { izle(pencere.document); } catch { /* farklı kökenli sayfa: yok say */ }
  }

  window.AnahtarSor = Object.freeze({ baslat, ac, temizle, cerceve, hassasBul });
})();
