/* Şirketsel · Notlarım: takip ettiğin işlerin kısa notları.
   Her not "hb-tn-…" kimliğiyle şifrelerle aynı şifreli dosyada durur ve eşitlenir. Sayfanın kendisi Şirketsel'dedir
   (ym/index.html › Notlarım); okuma ve yazma buradan yapılır. Bu dosyada not içeriği yoktur.
   Not alanları: m metin · t yazıldığı an (ms) · o önem (0 normal, 1 önemli, 2 çok önemli) · a arşive alındığı an (0: takipte) · s önem sırası (1, 2, 3…; 0: sırasız) */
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
      return { id: e.id, metin: d.m, tarih: Number(d.t) || e.createdAt || 0, onem: [0, 1, 2].includes(d.o) ? d.o : 0, arsiv: Number(d.a) || 0, sira: Number(d.s) > 0 ? Math.floor(Number(d.s)) : 0 };
    } catch { return null; }
  }
  const alanlar = (n) => ({
    id: n.id, title: 'Takip notu', username: '', password: '', url: '',
    notes: JSON.stringify({ tn: 1, m: n.metin, t: n.tarih, o: n.onem || undefined, a: n.arsiv || undefined, s: n.sira || undefined }),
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
  /** d: { metin?, onem?, arsiv? } — verilen notların hepsine uygulanır */
  async function degistir(idler, d) {
    if (!acik()) return 0;
    const N = new Set([].concat(idler)), L = veri().filter((n) => N.has(n.id));
    const yeni = L.map((n) => {
      const x = { ...n };
      if (typeof d.metin === 'string') { const m = temiz(d.metin); if (m) x.metin = m; }
      if ([0, 1, 2].includes(d.onem)) x.onem = d.onem;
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

  /* ---- Ekranda tut: masaüstünde her zaman üstte duran küçük not penceresi (Chrome/Edge "Document Picture-in-Picture").
     Pencere RaDe açıkken durur; uygulama kilitlenince içindeki notlar silinir, yalnızca "kilitli" yazısı kalır. */
  let pen = null, penTaslak = '';
  const penVar = () => 'documentPictureInPicture' in window && !matchMedia('(pointer:coarse)').matches;
  const IKI = (n) => String(n).padStart(2, '0');
  const penSira = () => { try { return localStorage.getItem('rade.tn.sira') === 'onem' ? 'onem' : 'tarih'; } catch { return 'tarih'; } };
  function el(d, etiket, sinif, yazi) { const e = d.createElement(etiket); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; }
  async function pencereAc() {
    if (!acik() || !penVar()) return false;
    if (pen && !pen.closed) { try { pen.focus(); } catch { /* yok say */ } return true; }
    const w = await window.documentPictureInPicture.requestWindow({ width: 340, height: 560 });
    pen = w;
    const d = w.document;
    d.documentElement.lang = 'tr';
    d.title = 'Notlarım';
    const css = d.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('notpencere.css', location.href).href;
    d.head.appendChild(css);
    w.addEventListener('pagehide', () => { if (pen === w) pen = null; });
    for (const ad of ['pointerdown', 'keydown', 'wheel']) w.addEventListener(ad, () => dokun(), { passive: true, capture: true }); // pencerede çalışmak da uygulamayı açık tutar
    penCiz();
    return true;
  }
  function penCiz() {
    if (!pen || pen.closed) return;
    const d = pen.document, b = d.body;
    d.documentElement.dataset.tema = document.documentElement.dataset.tema || 'acik';
    const yazan = d.activeElement && d.activeElement.id === 'npYaz';
    if (!acik()) { penTaslak = ''; b.replaceChildren(el(d, 'p', 'np-kilit', 'RaDe kilitli. Notlar, uygulamanın kilidi açılınca burada yeniden görünür.')); return; }
    const L = veri().filter((n) => !n.arsiv);
    if (penSira() === 'onem') L.sort((x, y) => (x.sira || 1e9) - (y.sira || 1e9) || y.onem - x.onem || y.tarih - x.tarih);
    let ust = d.getElementById('npUst'), ta = d.getElementById('npYaz'), liste = d.getElementById('npListe');
    if (!ust) {
      ust = el(d, 'header', 'np-ust'); ust.id = 'npUst';
      ta = el(d, 'textarea'); ta.id = 'npYaz'; ta.rows = 1; ta.placeholder = 'Notunuzu yazın'; ta.setAttribute('aria-label', 'Yeni takip notu');
      const boy = () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight + 3, 160) + 'px'; ta.style.overflowY = ta.scrollHeight > 160 ? 'auto' : 'hidden'; };
      ta.addEventListener('input', () => { penTaslak = ta.value; boy(); });
      ta.addEventListener('keydown', async (e) => {
        if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
        e.preventDefault();
        const M = ta.value.split('\n').map((x) => x.trim()).filter(Boolean);
        if (!M.length) return;
        ta.value = ''; penTaslak = ''; boy();
        await ekle(M);
        ta.focus();
      });
      liste = el(d, 'ul', 'np-liste'); liste.id = 'npListe';
      b.replaceChildren(ust, ta, liste);
    }
    if (ta.value !== penTaslak && !yazan) ta.value = penTaslak;
    ust.replaceChildren(el(d, 'b', '', 'Notlarım'), el(d, 'span', 'np-say', `${L.length} not · ${penSira() === 'onem' ? 'önem sırası' : 'tarihe göre'}`));
    const satirlar = L.map((n) => {
      const li = el(d, 'li', 'np-satir o' + n.onem);
      const t = new Date(n.tarih);
      const tarih = el(d, 'span', 'np-tarih', `${IKI(t.getDate())}.${IKI(t.getMonth() + 1)}`);
      const metin = el(d, 'span', 'np-metin');
      if (n.sira) metin.appendChild(el(d, 'span', 'np-no', n.sira + '.'));
      metin.appendChild(d.createTextNode(n.metin));
      const tamam = el(d, 'button', 'np-tamam', '✓'); tamam.type = 'button';
      tamam.title = 'Tamamlandı: arşive at'; tamam.setAttribute('aria-label', 'Tamamlandı, arşive at: ' + n.metin.slice(0, 60));
      tamam.addEventListener('click', async () => {
        tamam.disabled = true;
        await degistir(n.id, { arsiv: true });
        const R = veri().filter((x) => !x.arsiv && x.sira).sort((x, y) => x.sira - y.sira).map((x) => x.id); // arşive gidenin sırası kapanır
        await sirala(R);
      });
      li.append(tarih, metin, tamam);
      return li;
    });
    liste.replaceChildren(...(satirlar.length ? satirlar : [el(d, 'li', 'np-bos', 'Takipte not yok.')]));
  }
  function pencereKilit() { penCiz(); }

  function ciz() {
    penCiz();
    if (!acik()) return;
    try { const w = document.getElementById('ym-frame').contentWindow; if (w && typeof w.ymNotlarimCiz === 'function') w.ymNotlarimCiz(); } catch { /* Şirketsel kapalı */ }
  }
  function temizle() {
    pencereKilit();
    try { const w = document.getElementById('ym-frame').contentWindow; if (w && typeof w.ymNotlarimTemizle === 'function') w.ymNotlarimTemizle(); } catch { /* yok say */ }
  }
  function baslat(verilen) { if (!api) api = verilen; }
  window.AnahtarTakip = Object.freeze({ baslat, veri, bul, ekle, degistir, sirala, sil, pencereVar: penVar, pencereAc, kopyala, bildir, dokun, ciz, temizle, acik });
})();
