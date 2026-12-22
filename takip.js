/* Şirketsel · Notlarım: takip ettiğin işlerin kısa notları.
   Her not "hb-tn-…" kimliğiyle şifrelerle aynı şifreli dosyada durur ve eşitlenir. Sayfanın kendisi Şirketsel'dedir
   (ym/index.html › Notlarım); okuma ve yazma buradan yapılır. Bu dosyada not içeriği yoktur.
   Not alanları: m metin · t yazıldığı an (ms) · o önem (0 normal, 1 önemli, 2 çok önemli) · a arşive alındığı an (0: takipte) · s önem sırası (1, 2, 3…; 0: sırasız) · y yıldız (1: yıldızlı, öne çıkarılmış) */
(() => {
  'use strict';
  const ON = 'hb-tn-';
  const EN_UZUN = 4000;
  let api = null;

  const kimlik = () => ON + Date.now().toString(36) + '-' + [...crypto.getRandomValues(new Uint8Array(5))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const temiz = (s) => String(s == null ? '' : s).replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').replace(/^\n+|\n+$/g, '').slice(0, EN_UZUN);
  const acik = () => !!(api && api.acik());

  function oku(e) {
    if (!e.id.startsWith(ON)) return null;
    try {
      const d = JSON.parse(e.notes);
      if (!d || d.tn !== 1 || typeof d.m !== 'string' || !d.m) return null;
      return { id: e.id, metin: d.m, tarih: Number(d.t) || e.createdAt || 0, onem: [0, 1, 2].includes(d.o) ? d.o : 0, arsiv: Number(d.a) || 0, sira: Number(d.s) > 0 ? Math.floor(Number(d.s)) : 0, yildiz: d.y === 1 };
    } catch { return null; }
  }
  const alanlar = (n) => ({
    id: n.id, title: 'Takip notu', username: '', password: '', url: '',
    notes: JSON.stringify({ tn: 1, m: n.metin, t: n.tarih, o: n.onem || undefined, a: n.arsiv || undefined, s: n.sira || undefined, y: n.yildiz ? 1 : undefined }),
  });
  /** bütün notlar, en yeni üstte */
  const veri = () => (acik() ? api.kayitlar().map(oku).filter(Boolean).sort((a, b) => b.tarih - a.tarih) : []);
  const bul = (id) => veri().find((n) => n.id === id) || null;

  /** yeni not(lar): birden çok satır verilirse her biri ayrı not olur; ilk satır en üstte görünsün diye zaman sırası tersten verilir */
  async function ekle(metinler) {
    if (!acik()) return 0;
    const L = (Array.isArray(metinler) ? metinler : [metinler]).map(temiz).filter(Boolean);
    if (!L.length) return 0;
    api.dokun();
    const simdi = Date.now();
    await api.topluYaz(L.map((m, i) => alanlar({ id: kimlik(), metin: m, tarih: simdi + (L.length - 1 - i), onem: 0, arsiv: 0 })));
    ciz();
    return L.length;
  }
  /** d: { metin?, onem?, arsiv?, yildiz? } — verilen notların hepsine uygulanır */
  async function degistir(idler, d) {
    if (!acik()) return 0;
    const N = new Set([].concat(idler)), L = veri().filter((n) => N.has(n.id));
    const yeni = L.map((n) => {
      const x = { ...n };
      if (typeof d.metin === 'string') { const m = temiz(d.metin); if (m) x.metin = m; }
      if ([0, 1, 2].includes(d.onem)) x.onem = d.onem;
      if ('yildiz' in d) x.yildiz = !!d.yildiz;
      if ('arsiv' in d) { x.arsiv = d.arsiv ? Date.now() : 0; if (d.arsiv) x.sira = 0; } // arşive giden sıradan çıkar
      return x;
    });
    if (!yeni.length) return 0;
    api.dokun();
    await api.topluYaz(yeni.map(alanlar));
    ciz();
    return yeni.length;
  }
  /** önem sırası: verilen kimlikler bu sırayla 1, 2, 3… olur; listede olmayanların sırası kalkar. Yalnızca değişenler yazılır. */
  async function sirala(idler) {
    if (!acik()) return 0;
    const yer = new Map([].concat(idler).map((id, i) => [id, i + 1]));
    const yeni = veri().filter((n) => (yer.get(n.id) || 0) !== n.sira).map((n) => ({ ...n, sira: yer.get(n.id) || 0 }));
    if (!yeni.length) { ciz(); return 0; }
    api.dokun();
    await api.topluYaz(yeni.map(alanlar));
    ciz();
    return yeni.length;
  }
  async function sil(idler) {
    if (!acik()) return 0;
    const N = new Set([].concat(idler)), L = veri().filter((n) => N.has(n.id));
    api.dokun();
    for (const n of L) await api.sil(n.id);
    ciz();
    return L.length;
  }
  const kopyala = (metin, ad) => (acik() ? api.kopyala(metin, ad || 'Notlar') : Promise.resolve(false));
  const bildir = (y) => { if (api) api.bildir(y); };
  const dokun = () => { if (acik()) api.dokun(); };

  /* ---- Notları üç yerde gösteren ortak çizim: Şirketsel › Notlarım dışında
     1) sağ kenardaki açılır kapanır kulakçık (çekmece), 2) "Ekranda tut" ile açılan, her zaman üstte duran küçük pencere
     (Chrome/Edge "Document Picture-in-Picture"; RaDe sekmesi açıkken durur). Kilitlenince ikisinden de notlar silinir. */
  const IKI = (n) => String(n).padStart(2, '0');
  const penSira = () => { try { return localStorage.getItem('rade.tn.sira') === 'onem' ? 'onem' : 'tarih'; } catch { return 'tarih'; } };
  function el(d, etiket, sinif, yazi) { const e = d.createElement(etiket); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; }
  function dugme(d, sinif, yazi, ad, fn) { const b = el(d, 'button', sinif, yazi); b.type = 'button'; if (ad) { b.title = ad; b.setAttribute('aria-label', ad); } b.addEventListener('click', fn); return b; }
  const takipte = () => {
    const L = veri().filter((n) => !n.arsiv);
    if (penSira() === 'onem') L.sort((x, y) => (x.sira || 1e9) - (y.sira || 1e9) || y.onem - x.onem || y.tarih - x.tarih);
    return L;
  };
  /* Y: bir yüzeyin durumu ({taslak, ust, ta, liste}); ek: başlığın sağına konacak düğmeler */
  function yuzeyCiz(Y, d, kok, ek) {
    if (!acik()) { Y.taslak = ''; Y.ust = Y.ta = Y.liste = null; return false; }
    const L = takipte();
    if (!Y.ust || !kok.contains(Y.ust)) {
      Y.ust = el(d, 'header', 'np-ust');
      const ta = Y.ta = el(d, 'textarea', 'np-yaz'); ta.rows = 1; ta.placeholder = 'Notunuzu yazın'; ta.setAttribute('aria-label', 'Yeni takip notu');
      const boy = () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight + 3, 160) + 'px'; ta.style.overflowY = ta.scrollHeight > 160 ? 'auto' : 'hidden'; };
      ta.addEventListener('input', () => { Y.taslak = ta.value; boy(); });
      ta.addEventListener('keydown', async (e) => {
        if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
        e.preventDefault();
        const M = ta.value.split('\n').map((x) => x.trim()).filter(Boolean);
        if (!M.length) return;
        ta.value = ''; Y.taslak = ''; boy();
        await ekle(M);
        ta.focus();
      });
      Y.liste = el(d, 'ul', 'np-liste');
      kok.replaceChildren(Y.ust, ta, Y.liste);
    }
    if (Y.ta.value !== Y.taslak && d.activeElement !== Y.ta) Y.ta.value = Y.taslak;
    Y.ust.replaceChildren(el(d, 'b', '', 'Notlarım'), el(d, 'span', 'np-say', `${L.length} not · ${penSira() === 'onem' ? 'önem sırası' : 'tarihe göre'}`), ...(ek || []));
    const satirlar = L.map((n) => {
      const li = el(d, 'li', 'np-satir o' + n.onem);
      const t = new Date(n.tarih);
      const tarih = el(d, 'span', 'np-tarih', `${IKI(t.getDate())}.${IKI(t.getMonth() + 1)}`);
      const metin = el(d, 'span', 'np-metin');
      if (n.sira) metin.appendChild(el(d, 'span', 'np-no', n.sira + '.'));
      metin.appendChild(d.createTextNode(n.metin));
      const tamam = dugme(d, 'np-tamam', '✓', 'Tamamlandı, arşive at: ' + n.metin.slice(0, 60), async () => {
        tamam.disabled = true;
        await degistir(n.id, { arsiv: true });
        const R = veri().filter((x) => !x.arsiv && x.sira).sort((x, y) => x.sira - y.sira).map((x) => x.id); // arşive gidenin sırası kapanır
        await sirala(R);
      });
      li.append(tarih, metin, tamam);
      return li;
    });
    Y.liste.replaceChildren(...(satirlar.length ? satirlar : [el(d, 'li', 'np-bos', 'Takipte not yok.')]));
    return true;
  }

  /* 1) sağ kenarda kulakçık + çekmece */
  const cekY = { taslak: '' };
  let kulak = null, cekmece = null, cekIc = null, cekAcik = false;
  function cekmeceAcKapa(ac) {
    cekAcik = ac;
    if (!kulak) return;
    kulak.setAttribute('aria-expanded', String(ac));
    kulak.title = ac ? 'Notları kapat' : 'Notlarım';
    kulak.classList.toggle('acik', ac); cekmece.classList.toggle('acik', ac);
    cekmece.inert = !ac;
    if (ac) setTimeout(() => { if (cekAcik && cekY.ta) cekY.ta.focus(); }, 220);
  }
  function cekmeceCiz() {
    if (!acik() || notPen()) {
      if (kulak) { kulak.remove(); cekmece.remove(); kulak = cekmece = cekIc = null; }
      cekAcik = false; cekY.taslak = ''; cekY.ust = cekY.ta = cekY.liste = null;
      return;
    }
    if (!kulak) {
      kulak = dugme(document, 'np-kulak', null, null, () => cekmeceAcKapa(!cekAcik));
      kulak.setAttribute('aria-controls', 'npCekmece');
      cekmece = el(document, 'aside', 'np-cekmece'); cekmece.id = 'npCekmece'; cekmece.setAttribute('aria-label', 'Notlarım');
      cekIc = el(document, 'div', 'np-kok');
      cekmece.appendChild(cekIc);
      cekmece.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); cekmeceAcKapa(false); kulak.focus(); } });
      document.body.append(cekmece, kulak);
      cekmeceAcKapa(false);
    }
    const n = takipte().length;
    kulak.replaceChildren(el(document, 'span', 'np-kulak-yazi', 'Notlarım'), el(document, 'span', 'np-kulak-say', String(n)));
    kulak.setAttribute('aria-label', `Notlarım, ${n} not takipte`);
    yuzeyCiz(cekY, document, cekIc, [dugme(document, 'np-kapat', '✕', 'Notları kapat', () => { cekmeceAcKapa(false); kulak.focus(); })]);
  }

  /* 2) Ekranda tut: her zaman üstte duran pencere; "Küçült" ile ince bir şeride iner */
  let pen = null;
  const penY = { taslak: '', kucuk: false, boy: null };
  const notPen = () => !!(window.AnahtarNotPen && window.AnahtarNotPen.aktif);
  const penVar = () => 'documentPictureInPicture' in window && !matchMedia('(pointer:coarse)').matches && !notPen();
  async function pencereAc() {
    if (!acik() || !penVar()) return false;
    if (pen && !pen.closed) { try { pen.focus(); } catch { /* yok say */ } return true; }
    const w = await window.documentPictureInPicture.requestWindow({ width: 340, height: 560 });
    pen = w; penY.kucuk = false; penY.ust = null;
    const d = w.document;
    d.documentElement.lang = 'tr';
    d.title = 'Notlarım';
    const css = d.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('notpencere.css', location.href).href;
    d.head.appendChild(css);
    d.body.className = 'np-kok np-pen';
    w.addEventListener('pagehide', () => { if (pen === w) pen = null; });
    for (const ad of ['pointerdown', 'keydown', 'wheel']) w.addEventListener(ad, () => dokun(), { passive: true, capture: true }); // pencerede çalışmak da uygulamayı açık tutar
    penCiz();
    return true;
  }
  function penKucult(k) {
    if (!pen || pen.closed) return;
    penY.kucuk = k;
    try {
      if (k) { penY.boy = [pen.outerWidth, pen.outerHeight]; pen.resizeTo(pen.outerWidth - pen.innerWidth + 240, pen.outerHeight - pen.innerHeight + 52); }
      else if (penY.boy) pen.resizeTo(penY.boy[0], penY.boy[1]);
    } catch { /* tarayıcı izin vermezse boyut kalır */ }
    penY.ust = null;
    penCiz();
  }
  function penCiz() {
    if (!pen || pen.closed) return;
    const d = pen.document, b = d.body;
    d.documentElement.dataset.tema = document.documentElement.dataset.tema || 'acik';
    b.classList.toggle('np-kucuk', penY.kucuk && acik());
    if (!acik()) { penY.taslak = ''; penY.ust = null; b.replaceChildren(el(d, 'p', 'np-kilit', 'RaDe kilitli. Notlar, uygulamanın kilidi açılınca burada yeniden görünür.')); return; }
    if (penY.kucuk) {
      const n = takipte().length;
      b.replaceChildren(dugme(d, 'np-ac', null, 'Notları büyüt', () => penKucult(false)));
      b.firstChild.append(el(d, 'b', '', 'Notlarım'), el(d, 'span', 'np-say', `${n} not`), el(d, 'span', 'np-ac-ok', '⌄'));
      return;
    }
    yuzeyCiz(penY, d, b, [dugme(d, 'np-kapat', '–', 'Küçült', () => penKucult(true))]);
  }
  function pencereKilit() { penCiz(); cekmeceCiz(); }

  function ciz() {
    penCiz(); cekmeceCiz();
    if (window.AnahtarNotPenCiz) window.AnahtarNotPenCiz(); // ayrı not penceresinin başlığındaki sayı
    if (!acik()) return;
    try { const w = document.getElementById('ym-frame').contentWindow; if (w && typeof w.ymNotlarimCiz === 'function') w.ymNotlarimCiz(); } catch { /* Şirketsel kapalı */ }
  }
  function temizle() {
    pencereKilit();
    if (window.AnahtarNotPenCiz) window.AnahtarNotPenCiz();
    try { const w = document.getElementById('ym-frame').contentWindow; if (w && typeof w.ymNotlarimTemizle === 'function') w.ymNotlarimTemizle(); } catch { /* yok say */ }
  }
  function baslat(verilen) { if (!api) api = verilen; }
  window.AnahtarTakip = Object.freeze({ baslat, veri, bul, ekle, degistir, sirala, sil, pencereVar: penVar, pencereAc, kopyala, bildir, dokun, ciz, temizle, acik });
})();
