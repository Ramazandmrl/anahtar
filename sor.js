/* Anahtar · Claude'a sor ve uzun basma menüsü.
   - Yazı seçilince altta "Claude'a sor" düğmesi çıkar. Kişiler ve Diğer Şifreler listelerinde, giriş, parola ve
     ayar pencerelerinde çıkmaz.
   - Bir alana uzun basınca (telefonda parmakla, bilgisayarda fareyle) alan işaretlenir: Kopyala / Claude'a sor.
   - Üstteki Claude simgesi küçük bir alan açar; seçili yazı oraya kendiliğinden gelir ve Claude açılır.
   - "Claude uygulamasında sor" claude:// bağlantısıyla Claude uygulamasını soru yazılı açar (bilgisayar uygulaması
     için belgelenmiş bağlantı); "Tarayıcıda sor" claude.ai'yi ayrı pencerede açar. Soru her iki durumda da panoya
     kopyalanır; internet adresine yazılmaz. Gönderme düğmesine Claude'da kullanıcı basar. */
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
  const KAPALI = '#screen-auth, #panel-sifreler, #dlg-entry, #dlg-tc, #dlg-settings, #dlg-prompt, #dlg-sor, #dlg-hsor, [data-sor="yok"]';
  /* uzun basmanın çalışmadığı yerler: yazı kutuları (kendi menüleri var), giriş ve ayar pencereleri, oyun */
  const BASMA_YOK = 'input, textarea, select, video, audio, canvas, [contenteditable="true"], #screen-auth, #dlg-entry, #dlg-tc, #dlg-settings, #dlg-prompt, #dlg-sor, #dlg-hsor, #dlg-foto, #bas-menu, .topbar, .bas-sec, [data-uzun="yok"]';
  const BASMA = 560, KAYMA = 10; // uzun basma süresi (ms) ve parmağın oynama payı (px)

  let api = null;
  let son = '';            // son seçilen yazı (iPhone'da düğmeye dokununca seçim silinebilir)
  let kayboldu = 0;        // seçimin kaybolduğu an
  let tur = 'arastir';
  let onaylandi = false;   // uyarılan yazı için ikinci dokunuş
  let bekleyen = 0, gizleyen = 0;
  let basSayac = 0, basX = 0, basY = 0, yut = false, secili = null; // uzun basma
  let ustSecim = '', hsorSecimden = '', hsorOnay = false;           // üstteki simgenin küçük alanı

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
      if (!$('sor-yuzen').hidden) kayboldu = Date.now();
      gizleyen = setTimeout(dugmeGizle, 400);
      if (!metin) for (const e of belge.querySelectorAll('.bas-sec')) e.classList.remove('bas-sec');
      return;
    }
    clearTimeout(gizleyen);
    son = metin;
    kayboldu = 0;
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
  // ---------------------------------------------------------------- uzun basma: alanı işaretle → Kopyala / Claude'a sor
  const metniAl = (e) => String(e.innerText || e.textContent || '').replace(/[ \t ]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{2,}/g, '\n').trim();
  /* basılan yerdeki anlamlı alan: satır, kart ya da paragraf */
  function alanBul(hedef) {
    const belge = hedef.ownerDocument, p = belge.defaultView;
    for (let e = hedef; e && e !== belge.body; e = e.parentElement) {
      if (typeof e.metinAl === 'function') { const m = String(e.metinAl() || '').trim(); if (m) return { el: e, metin: m }; }
    }
    let e = hedef;
    const satir = e.closest('tr, li, blockquote, [data-blok]');
    if (satir && metniAl(satir).length >= 2 && metniAl(satir).length <= 600) e = satir;
    else {
      while (e && e !== belge.body && (e instanceof p.SVGElement || metniAl(e).length < 2 || p.getComputedStyle(e).display === 'inline')) e = e.parentElement;
      const kart = e && e.closest('button, a, label, p, h1, h2, h3, h4, dd, dt'); // küçük bir etiketse içinde durduğu düğme ya da kart
      if (kart && metniAl(kart).length <= 600) e = kart;
    }
    if (!e || e === belge.body || e === belge.documentElement) return null;
    const m = metniAl(e);
    return m.length >= 2 && m.length <= 4000 ? { el: e, metin: m } : null;
  }
  function isaretiKaldir() {
    if (!secili) return;
    secili.el.classList.remove('bas-secili');
    if (secili.el.ownerDocument !== document) secili.el.style.outline = '';
    secili = null;
  }
  function menuKapat() {
    const m = $('bas-menu');
    m.hidden = true;
    if (m.parentNode !== document.body) document.body.appendChild(m);
    isaretiKaldir();
  }
  function tetikle(hedef, x, y, cerceveEl) {
    const bulunan = alanBul(hedef);
    if (!bulunan) return;
    menuKapat();
    dugmeGizle();
    yut = true; // parmak kalkınca gelen dokunuş alttaki düğmeye gitmesin
    secili = bulunan;
    if (bulunan.el.ownerDocument === document) bulunan.el.classList.add('bas-secili'); else bulunan.el.style.outline = '3px solid #f2af44';
    const s = bulunan.el.ownerDocument.getSelection();
    if (s) s.removeAllRanges();
    if (navigator.vibrate) navigator.vibrate(15);
    api.dokun();
    if (cerceveEl) { const r = cerceveEl.getBoundingClientRect(); x += r.left; y += r.top; }
    const m = $('bas-menu');
    const pencere = [...document.querySelectorAll('dialog[open]')].pop(); // açık pencere varsa menü onun içinde durur
    (pencere || document.body).appendChild(m);
    $('bas-sor').hidden = !!(bulunan.el.closest(KAPALI) || (cerceveEl && cerceveEl.closest(KAPALI)));
    $('bas-metin').hidden = !dokunmatik();
    m.hidden = false;
    const g = m.offsetWidth, yk = m.offsetHeight;
    m.style.left = `${Math.max(8, Math.min(window.innerWidth - g - 8, x - g / 2))}px`;
    m.style.top = `${y - yk - 24 >= 8 ? y - yk - 24 : Math.min(window.innerHeight - yk - 8, y + 28)}px`;
  }
  function basIzle(belge, cerceveEl) {
    const iptal = () => { clearTimeout(basSayac); basSayac = 0; };
    belge.addEventListener('pointerdown', (ev) => {
      iptal();
      if ($('bas-menu').contains(ev.target)) return;
      yut = false;
      if (!$('bas-menu').hidden) menuKapat();
      if (!api || !api.acik() || !ev.isPrimary || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
      const t = ev.target.nodeType === 1 ? ev.target : ev.target.parentElement;
      if (!t || t.closest(BASMA_YOK) || (cerceveEl && cerceveEl.closest(BASMA_YOK))) return;
      basX = ev.clientX; basY = ev.clientY;
      basSayac = setTimeout(() => { basSayac = 0; if (t.isConnected) tetikle(t, basX, basY, cerceveEl); }, BASMA);
    }, true);
    belge.addEventListener('pointermove', (ev) => { if (basSayac && Math.hypot(ev.clientX - basX, ev.clientY - basY) > KAYMA) iptal(); }, { capture: true, passive: true });
    for (const olay of ['pointerup', 'pointercancel', 'dragstart', 'wheel']) belge.addEventListener(olay, iptal, { capture: true, passive: true });
    belge.addEventListener('scroll', (ev) => { iptal(); if (secili && ev.target.contains && ev.target.contains(secili.el)) menuKapat(); }, { capture: true, passive: true });
    belge.addEventListener('click', (ev) => { if (yut && !$('bas-menu').contains(ev.target)) { ev.preventDefault(); ev.stopImmediatePropagation(); yut = false; } }, true);
    belge.addEventListener('contextmenu', (ev) => { if (yut || (basSayac && dokunmatik())) ev.preventDefault(); }, true);
    belge.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !$('bas-menu').hidden) { ev.preventDefault(); menuKapat(); } }, true);
  }
  function menuBagla() {
    $('bas-kopya').addEventListener('click', () => { if (!secili) return; const m = secili.metin; yut = false; menuKapat(); api.kopyala(m, 'Seçilen alan'); });
    $('bas-sor').addEventListener('click', () => { if (!secili) return; const m = secili.metin; yut = false; menuKapat(); ac(m); });
    /* telefonda parçasını seçmek için: alan, telefonun kendi seçim tutamaklarıyla işaretlenir */
    $('bas-metin').addEventListener('click', () => {
      if (!secili) return;
      const e = secili.el;
      yut = false;
      menuKapat();
      if (e.ownerDocument === document) e.classList.add('bas-sec'); else e.style.userSelect = e.style.webkitUserSelect = 'text';
      const s = e.ownerDocument.getSelection(), r = e.ownerDocument.createRange();
      r.selectNodeContents(e);
      s.removeAllRanges();
      s.addRange(r);
    });
  }

  // ---------------------------------------------------------------- üstteki simge: küçük alan; seçim kendiliğinden gelir
  function suankiSecim() {
    const belgeler = [document];
    try { const f = $('ym-frame'); if (f && f.contentDocument && !$('panel-sirketler').hidden) belgeler.push(f.contentDocument); } catch { /* yok say */ }
    for (const b of belgeler) {
      const s = secimBul(b);
      if (s && s.metin.trim().length >= 2 && (b !== document || izinli(b, s))) return s.metin.trim();
    }
    return !$('sor-yuzen').hidden || (kayboldu && Date.now() - kayboldu < 1500) ? son : '';
  }
  /* seçimden gelen yazı "araştır" diye sorulur; soru cümlesi ya da elle yazılan olduğu gibi gider */
  function hsorSoru() {
    const m = $('hsor-metin').value.trim();
    if (!m) return '';
    return (m === hsorSecimden && !/\?\s*$/.test(m) ? [TURLER[0][2], '', `«${m}»`].join('\n') : m).slice(0, EN_UZUN);
  }
  function hsorUyari() {
    const bulunan = hassasBul($('hsor-metin').value);
    hsorOnay = false;
    $('hsor-uyari').hidden = !bulunan.length;
    $('hsor-uyari').textContent = bulunan.length ? `Dikkat: bu yazıda ${bulunan.join(', ')} olabilir. Yine de sormak için “Sor”a bir kez daha dokunun.` : '';
    return bulunan.length > 0;
  }
  /* soru panoya kopyalanır; bilgisayarda Claude uygulaması soru yazılı, telefonda Claude sayfası açılır */
  function claudeyeGit(web) {
    const soru = hsorSoru();
    if (!soru) { api.bildir('Sorulacak bir şey yazın.'); $('hsor-metin').focus(); return; }
    api.dokun();
    if (navigator.clipboard) navigator.clipboard.writeText(soru).catch(() => {});
    if (web || dokunmatik()) {
      window.open('https://claude.ai/new', dokunmatik() ? '_blank' : 'claude-sor', dokunmatik() ? 'noopener,noreferrer' : 'noopener,noreferrer,width=560,height=820');
      $('hsor-not').textContent = 'Soru kopyalandı: açılan Claude sayfasına yapıştırıp gönderin.';
      return;
    }
    const a = document.createElement('a');
    a.href = `claude://claude.ai/new?q=${encodeURIComponent(soru)}`;
    $('dlg-hsor').appendChild(a);
    a.click();
    a.remove();
    $('hsor-not').textContent = 'Claude uygulaması soru yazılı açılıyor; orada gönderin. Açılmazsa “Tarayıcıda”ya dokunun.';
  }
  function ustAc() {
    if (!api || !api.acik() || $('dlg-hsor').open) return;
    const metin = ustSecim.slice(0, EN_UZUN);
    ustSecim = '';
    clearTimeout(basSayac);
    dugmeGizle();
    menuKapat();
    api.dokun();
    $('hsor-metin').value = metin;
    hsorSecimden = metin.trim();
    $('hsor-web').hidden = dokunmatik();
    $('hsor-not').textContent = metin ? '' : 'Sorunuzu yazıp “Sor”a dokunun. Bir yazıyı seçip bu simgeye dokunursanız kendiliğinden sorulur.';
    const uyari = hsorUyari();
    $('dlg-hsor').showModal();
    if (!metin) $('hsor-metin').focus();
    else if (!uyari) claudeyeGit(false); // seçim varsa kendiliğinden sorulur
  }
  function ustBagla() {
    const b = $('ust-sor');
    /* seçim, düğmeye basılırken okunur (dokununca silinmeden) */
    b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); ustSecim = api && api.acik() ? suankiSecim() : ''; });
    b.addEventListener('mousedown', (ev) => ev.preventDefault());
    b.addEventListener('click', ustAc);
    $('hsor-metin').addEventListener('input', hsorUyari);
    const sor = (web) => {
      if (!$('hsor-uyari').hidden && !hsorOnay) { hsorOnay = true; api.bildir('Uyarıyı okuduysanız bir kez daha dokunun.', 5000); return; }
      claudeyeGit(web);
    };
    $('hsor-git').addEventListener('click', () => sor(false));
    $('hsor-web').addEventListener('click', () => sor(true));
    $('hsor-diger').addEventListener('click', () => { const m = $('hsor-metin').value; if (!m.trim()) { api.bildir('Önce bir şeyler yazın.'); return; } $('dlg-hsor').close(); ac(m); });
    $('dlg-hsor').addEventListener('close', () => { if (!$('dlg-hsor').open) { $('hsor-metin').value = ''; hsorSecimden = ''; } });
  }

  function temizle() {
    son = ''; kayboldu = 0; ustSecim = ''; hsorSecimden = ''; yut = false;
    dugmeGizle();
    clearTimeout(basSayac);
    menuKapat();
    for (const id of ['sor-metin', 'sor-ek', 'hsor-metin']) $(id).value = '';
    $('sor-tur').replaceChildren();
    $('sor-uyari').textContent = '';
    $('hsor-uyari').textContent = '';
  }
  function baslat(verilen) {
    if (api) return; // yalnızca uygulama bir kez bağlar
    api = verilen;
    izle(document);
    basIzle(document);
    menuBagla();
    ustBagla();
    if (window.visualViewport) for (const olay of ['resize', 'scroll']) window.visualViewport.addEventListener(olay, () => { if (!$('sor-yuzen').hidden) yerlestir(); });
    const b = $('sor-yuzen');
    for (const olay of ['pointerdown', 'mousedown']) b.addEventListener(olay, (ev) => ev.preventDefault()); // seçim kaybolmasın
    b.addEventListener('click', () => ac(son));
    $('sor-uygulama').addEventListener('click', (ev) => git(ev, 'uygulama'));
    $('sor-web').addEventListener('click', (ev) => git(ev, 'web'));
    for (const id of ['sor-metin', 'sor-ek']) $(id).addEventListener('input', uyariCiz);
    $('dlg-sor').addEventListener('close', () => { if (!$('dlg-sor').open) { $('sor-metin').value = ''; $('sor-ek').value = ''; } });
  }
  /* Şirketsel (aynı kökenli çerçeve) içindeki seçimler ve uzun basma da çalışır */
  function cerceve(pencere) {
    try {
      izle(pencere.document);
      basIzle(pencere.document, pencere.frameElement);
      if (dokunmatik()) { const s = pencere.document.body.style; s.webkitUserSelect = s.userSelect = 'none'; s.webkitTouchCallout = 'none'; }
    } catch { /* farklı kökenli sayfa: yok say */ }
  }

  window.AnahtarSor = Object.freeze({ baslat, ac, temizle, cerceve, hassasBul });
})();
