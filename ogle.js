/* Anahtar · Öğle yemeği günlüğü: takvimde seçili güne "Öğlen ne yedin?" küçük simgelere dokunarak işaretlenir;
   istenirse yazı ve fotoğraf da eklenir. Yalnız sahibine özeldir: simgeler, yazı ve küçük resim şifreli dosyada durur
   ve eşitlenir ("hb-tk-ogle-YYYY-AA-GG" kayıtları; eski sürümler göstermez). Büyük fotoğraf cihaz anahtarıyla
   şifrelenip yalnızca çekildiği cihazda (IndexedDB) saklanır. Hiçbir yere gönderilmez. Bu dosyada gerçek bilgi yoktur. */
(() => {
  'use strict';
  const ON = 'hb-tk-ogle-';
  const VT = 'anahtar-ogle';
  const KUCUK = 72, BUYUK = 1280;          // küçük resim (eşitlenir) ve cihazda kalan büyük fotoğrafın kenarı
  const TARIH = /^\d{4}-\d{2}-\d{2}$/;
  const CIHAZ_EKI = { iPhone: 'iPhone’da', iPad: 'iPad’de', 'Android telefon': 'Android telefonda', 'Windows bilgisayar': 'Windows bilgisayarda', Mac: 'Mac’te' };
  /* öğünün küçük simgeleri (kayıtta "i" alanında anahtarlarıyla durur); "yemedim" tek başına seçilir */
  const OGUNLER = [
    ['corba', '🍲', 'Çorba'], ['tavuk', '🍗', 'Tavuk'], ['et', '🥩', 'Et'], ['balik', '🐟', 'Balık'],
    ['doner', '🥙', 'Döner, dürüm'], ['pide', '🍕', 'Pide, pizza'], ['makarna', '🍝', 'Makarna'], ['pilav', '🍚', 'Pilav'],
    ['salata', '🥗', 'Salata, sebze'], ['tost', '🥪', 'Tost, sandviç'], ['tatli', '🍰', 'Tatlı'], ['yok', '🚫', 'Yemedim'],
  ];
  const OGUN = new Map(OGUNLER.map(([k, s, ad]) => [k, { s, ad }]));
  let api = null;
  let gunu = '';        // takvimde seçili gün
  let taslak = null;    // açık form: { t, k (küçük resim), buyuk (yeni fotoğraf), f (cihazdaki fotoğraf), kirli }
  let sira = Promise.resolve(); // simge dokunuşları sırayla yazılır

  const $ = (id) => document.getElementById(id);
  const el = (etiket, sinif, yazi) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; };
  const iki = (n) => String(n).padStart(2, '0');
  const gunKey = (d) => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
  const gunden = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const uzun = (k) => gunden(k).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
  const tam = (k) => gunden(k).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' });
  const dokunmatik = () => !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  // ---------------------------------------------------------------- kayıtlar
  function oku(e) {
    if (!e.id.startsWith(ON)) return null;
    try {
      const d = JSON.parse(e.notes);
      if (!d || d.og !== 1 || !TARIH.test(d.t)) return null;
      return { id: e.id, t: d.t, y: String(d.y || ''), k: typeof d.k === 'string' && d.k.startsWith('data:image/') ? d.k : '', f: d.f && d.f.id ? d.f : null, i: Array.isArray(d.i) ? d.i.filter((x) => OGUN.has(x)) : [] };
    } catch { return null; }
  }
  const kayit = (t, y, k, f, i) => ({ id: ON + t, title: 'Öğle yemeği', username: '', password: '', url: '', notes: JSON.stringify({ og: 1, t, y: y || undefined, k: k || undefined, f: f || undefined, i: i && i.length ? i : undefined }) });
  const tumu = () => (api && api.acik() ? api.kayitlar().map(oku).filter(Boolean).sort((a, b) => b.t.localeCompare(a.t)) : []);
  const bul = (t) => tumu().find((r) => r.t === t) || null;
  const gunler = () => tumu().map((r) => r.t);
  const simgeleri = (r) => r.i.map((x) => OGUN.get(x).s).join('');
  const adlari = (r) => r.i.map((x) => OGUN.get(x).ad).join(', ');
  /* takvimde günün altındaki küçük simge: ilk işaret, yoksa tabak */
  const gunSimgeleri = () => new Map(tumu().map((r) => [r.t, r.i.length ? OGUN.get(r.i[0]).s : '🍽️']));

  // ---------------------------------------------------------------- büyük fotoğraf: yalnızca bu cihazda, şifreli
  const cihazim = () => api.cihazKimligi() || '';
  const buCihazda = (f) => !!f && f.c === cihazim();
  function cihazAdi() {
    const u = navigator.userAgent;
    return /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android telefon' : /Windows/.test(u) ? 'Windows bilgisayar' : /Mac/.test(u) ? 'Mac' : '';
  }
  const vtAc = () => new Promise((tamam, hata) => {
    const q = indexedDB.open(VT, 1);
    q.onupgradeneeded = () => q.result.createObjectStore('foto', { keyPath: 'id' });
    q.onsuccess = () => tamam(q.result);
    q.onerror = () => hata(q.error);
  });
  async function islem(kip, fn) {
    const db = await vtAc();
    return new Promise((tamam, hata) => {
      const t = db.transaction('foto', kip);
      const istek = fn(t.objectStore('foto'));
      t.oncomplete = () => { db.close(); tamam(istek && istek.result); };
      t.onerror = t.onabort = () => { db.close(); hata(t.error || new Error('Cihazda yer kalmamış olabilir.')); };
    });
  }
  async function depoYaz(id, blob) {
    const anahtar = await api.cihazAnahtari(true);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, anahtar, await blob.arrayBuffer());
    await islem('readwrite', (d) => d.put({ id, iv, ct }));
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  }
  const veriAdresi = (blob) => new Promise((tamam, hata) => {
    const f = new FileReader();
    f.onload = () => tamam(f.result);
    f.onerror = () => hata(f.error);
    f.readAsDataURL(blob);
  });
  async function depoOku(id) {
    try {
      const k = await islem('readonly', (d) => d.get(id));
      const anahtar = k && api.acik() ? await api.cihazAnahtari(false) : null;
      if (!anahtar) return '';
      return await veriAdresi(new Blob([await crypto.subtle.decrypt({ name: 'AES-GCM', iv: k.iv }, anahtar, k.ct)], { type: 'image/jpeg' }));
    } catch { return ''; }
  }
  const depoSil = (id) => islem('readwrite', (d) => d.delete(id)).catch(() => {});

  // ---------------------------------------------------------------- resim küçültme
  async function resimAc(dosya) {
    const img = new Image();
    img.src = await veriAdresi(dosya);
    await img.decode();
    return img;
  }
  function tuval(en, boy) { const t = document.createElement('canvas'); t.width = en; t.height = boy; return t; }
  function kucukResim(img) {
    const n = Math.min(img.naturalWidth, img.naturalHeight), t = tuval(KUCUK, KUCUK);
    t.getContext('2d').drawImage(img, (img.naturalWidth - n) / 2, (img.naturalHeight - n) / 2, n, n, 0, 0, KUCUK, KUCUK);
    return t.toDataURL('image/jpeg', 0.6);
  }
  const buyukResim = (img) => new Promise((tamam, hata) => {
    const o = Math.min(1, BUYUK / Math.max(img.naturalWidth, img.naturalHeight));
    const t = tuval(Math.max(1, Math.round(img.naturalWidth * o)), Math.max(1, Math.round(img.naturalHeight * o)));
    t.getContext('2d').drawImage(img, 0, 0, t.width, t.height);
    t.toBlob((b) => (b ? tamam(b) : hata(new Error('resim'))), 'image/jpeg', 0.82);
  });

  // ---------------------------------------------------------------- takvimde seçili gün
  function gunCiz(k) {
    if (!api || !api.acik()) return;
    gunu = k;
    const bugun = gunKey(new Date());
    if (taslak && taslak.t !== k && !taslak.kirli) formKapat();
    $('tk-ogle').hidden = k > bugun && !taslak; // henüz gelmemiş güne yemek sorulmaz
    if ($('tk-ogle').hidden) return;
    const r = bul(k);
    $('ogle-ozet').hidden = $('ogle-simgeler').hidden = k > bugun;
    $('ogle-baslik').textContent = k === bugun ? 'Öğlen ne yedin?' : 'O gün öğlen ne yedin?';
    $('ogle-alt').textContent = r ? [adlari(r), r.y].filter(Boolean).join(' · ') || 'Fotoğraf eklendi' : 'Simgeye dokun · yalnız sana özel';
    const img = $('ogle-kucuk');
    $('ogle-resim').hidden = !(r && r.k);
    if (r && r.k) img.src = r.k; else img.removeAttribute('src');
    const secili = new Set(r ? r.i : []);
    for (const b of $('ogle-simgeler').children) b.setAttribute('aria-pressed', String(secili.has(b.dataset.ogun)));
    $('ogle-ac').querySelector('span').textContent = r && (r.y || r.k) ? 'Düzenle' : 'Not, foto';
    $('tk-ogle').classList.toggle('dolu', !!r);
  }
  /* simgeye dokunmak hemen kaydeder; hiçbir şey kalmazsa o günün kaydı kalkar */
  function simgeDokun(anahtar) {
    if (!api || !api.acik() || !gunu) return;
    api.dokun();
    const t = gunu;
    sira = sira.then(async () => {
      if (!api.acik()) return;
      const r = bul(t);
      let secili = new Set(r ? r.i : []);
      if (secili.has(anahtar)) secili.delete(anahtar);
      else if (anahtar === 'yok') secili = new Set(['yok']);
      else { secili.delete('yok'); secili.add(anahtar); }
      const i = OGUNLER.map(([x]) => x).filter((x) => secili.has(x));
      if (!i.length && !(r && (r.y || r.k))) { if (r) await api.sil(r.id); return; }
      await api.yaz(kayit(t, r ? r.y : '', r ? r.k : '', r ? r.f : null, i));
    }).catch(() => api.bildir('Kaydedilemedi.'));
  }
  function fotoCiz() {
    const k = taslak && taslak.k;
    $('ogle-onizle').hidden = !k;
    if (k) $('ogle-onizle').src = k; else $('ogle-onizle').removeAttribute('src');
    $('ogle-foto').textContent = k ? '📷 Fotoğrafı değiştir' : '📷 Fotoğraf ekle';
    $('ogle-foto-kaldir').hidden = !k;
  }
  function formAc(t) {
    if (!api.acik()) return;
    api.dokun();
    const r = bul(t);
    taslak = { t, k: r ? r.k : '', buyuk: null, f: r ? r.f : null, kirli: false };
    $('ogle-f-ust').textContent = `${uzun(t)} · öğle yemeği`;
    $('ogle-metin').value = r ? r.y : '';
    $('ogle-hata').textContent = '';
    $('ogle-sil').hidden = !r;
    fotoCiz();
    $('tk-ogle').hidden = false;
    $('ogle-form').hidden = false;
    $('ogle-form').scrollIntoView({ block: 'nearest' });
    if (!dokunmatik()) $('ogle-metin').focus();
  }
  function formKapat() {
    taslak = null;
    $('ogle-form').hidden = true;
    $('ogle-metin').value = '';
    $('ogle-hata').textContent = '';
    $('ogle-onizle').removeAttribute('src');
  }
  function fotoSec() {
    if (!taslak || !window.AnahtarFoto) return;
    api.dokun();
    window.AnahtarFoto.sec({ coklu: false, bildir: api.bildir, ipucu: 'Yemeğin fotoğrafını çek ya da görüntülerinden seç.', secildi: (dosyalar) => fotoAl(dosyalar[0]) });
  }
  async function fotoAl(dosya) {
    const bu = taslak;
    if (!bu || !dosya) return;
    try {
      const img = await resimAc(dosya);
      const k = kucukResim(img), b = await buyukResim(img);
      if (taslak !== bu || !api.acik()) return;
      bu.k = k; bu.buyuk = b; bu.kirli = true;
      fotoCiz();
    } catch { api.bildir('Fotoğraf okunamadı; başka bir görüntü dene.', 5000); }
  }
  async function kaydet(ev) {
    ev.preventDefault();
    const bu = taslak;
    if (!bu || !api.acik()) return;
    const y = $('ogle-metin').value.trim();
    const eski = bul(bu.t);
    if (!y && !bu.k && !(eski && eski.i.length)) { $('ogle-hata').textContent = 'Ne yediğini yaz ya da fotoğraf ekle.'; return; }
    let f = bu.k ? bu.f : null;
    $('ogle-kaydet').disabled = true;
    try {
      if (bu.buyuk) {
        const id = crypto.randomUUID();
        await depoYaz(id, bu.buyuk);
        f = { id, c: cihazim(), ad: cihazAdi() };
      }
      await sira; // süren simge dokunuşları önce yazılsın
      if (!api.acik()) return;
      formKapat();
      const guncel = bul(bu.t);
      await api.yaz(kayit(bu.t, y, bu.k, f, guncel ? guncel.i : []));
      if (eski && buCihazda(eski.f) && (!f || f.id !== eski.f.id)) await depoSil(eski.f.id);
      api.bildir(eski ? 'Öğle notu güncellendi' : 'Afiyet olsun, günlüğe eklendi');
    } catch (e) {
      $('ogle-hata').textContent = `Kaydedilemedi: ${(e && e.message) || 'cihazda yer kalmamış olabilir.'}`;
    } finally { $('ogle-kaydet').disabled = false; }
  }
  async function sil() {
    const r = taslak && bul(taslak.t);
    if (!r || !confirm(`${uzun(r.t)} öğle notu silinsin mi?`)) return;
    formKapat();
    await api.sil(r.id);
    if (buCihazda(r.f)) await depoSil(r.f.id);
    api.bildir('Öğle notu silindi');
  }

  // ---------------------------------------------------------------- fotoğrafı büyütme
  async function buyukGoster(r) {
    api.dokun();
    const d = $('dlg-ogle-foto'), img = $('ogle-buyuk');
    $('ogle-foto-baslik').textContent = uzun(r.t);
    $('ogle-foto-yazi').textContent = [simgeleri(r), r.y].filter(Boolean).join(' ');
    $('ogle-foto-not').textContent = '';
    img.src = r.k;
    d.dataset.gun = r.t;
    d.showModal();
    if (!r.f) return;
    if (!buCihazda(r.f)) { $('ogle-foto-not').textContent = `Büyük fotoğraf ${CIHAZ_EKI[r.f.ad] || 'çekildiği cihazda'} duruyor; burada küçük resmi görünüyor.`; return; }
    const buyuk = await depoOku(r.f.id);
    if (buyuk && d.open && d.dataset.gun === r.t) img.src = buyuk;
  }

  // ---------------------------------------------------------------- yemek günlüğü listesi
  const satirYazisi = (r) => `${tam(r.t)}: ${[adlari(r), r.y].filter(Boolean).join(' · ') || '(fotoğraf)'}`;
  const defterMetni = () => tumu().map(satirYazisi).join('\n');
  function defterCiz(kutu) {
    let ay = '', ul = null;
    const parcalar = [];
    for (const r of tumu()) {
      const g = gunden(r.t);
      const a = g.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
      if (a !== ay) { ay = a; ul = el('ul', 'defter-ul'); parcalar.push(el('h3', 'defter-ay', a), ul); }
      const li = el('li', 'defter-satir yemek');
      const tarih = el('span', 'defter-gun');
      tarih.append(el('b', '', String(g.getDate())), el('small', '', g.toLocaleDateString('tr-TR', { weekday: 'short' })));
      let resim;
      if (r.k) {
        resim = el('button', 'defter-resim');
        resim.type = 'button';
        resim.setAttribute('aria-label', 'Fotoğrafı büyüt');
        const i = el('img'); i.src = r.k; i.alt = '';
        resim.append(i);
        resim.addEventListener('click', () => buyukGoster(r));
      } else { resim = el('span', 'defter-resim bos', r.i.length ? OGUN.get(r.i[0]).s : '🍽️'); resim.setAttribute('aria-hidden', 'true'); }
      const metin = el('button', 'defter-metin');
      metin.type = 'button';
      metin.append(el('b', '', r.y || adlari(r) || 'Fotoğraf'));
      if (r.i.length) metin.append(el('small', '', r.y ? `${simgeleri(r)} ${adlari(r)}` : simgeleri(r)));
      metin.addEventListener('click', () => { $('dlg-defter').close(); window.AnahtarJournal.gunSec(g); formAc(r.t); });
      li.append(tarih, resim, metin);
      li.metinAl = () => satirYazisi(r);
      ul.append(li);
    }
    kutu.replaceChildren(...parcalar);
  }

  // ---------------------------------------------------------------- bağlantı
  function temizle() {
    formKapat();
    gunu = '';
    if ($('dlg-ogle-foto').open) $('dlg-ogle-foto').close();
    $('tk-ogle').hidden = true;
    for (const id of ['ogle-kucuk', 'ogle-buyuk']) $(id).removeAttribute('src');
    for (const id of ['ogle-alt', 'ogle-foto-yazi', 'ogle-foto-not', 'ogle-foto-baslik']) $(id).textContent = '';
  }
  function baslat(verilen) {
    if (api) return;
    api = verilen;
    $('ogle-simgeler').replaceChildren(...OGUNLER.map(([anahtar, s, ad]) => {
      const b = el('button', 'ogle-simge', s);
      b.type = 'button';
      b.dataset.ogun = anahtar;
      b.title = ad;
      b.setAttribute('aria-label', ad);
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => simgeDokun(anahtar));
      return b;
    }));
    $('ogle-ac').addEventListener('click', () => formAc(gunu));
    $('ogle-resim').addEventListener('click', () => { const r = bul(gunu); if (r && r.k) buyukGoster(r); else formAc(gunu); });
    $('ogle-form').addEventListener('submit', kaydet);
    $('ogle-metin').addEventListener('input', () => { if (taslak) taslak.kirli = true; });
    $('ogle-foto').addEventListener('click', fotoSec);
    $('ogle-foto-kaldir').addEventListener('click', () => { if (!taslak) return; taslak.k = ''; taslak.buyuk = null; taslak.kirli = true; fotoCiz(); });
    $('ogle-vazgec').addEventListener('click', () => { formKapat(); gunCiz(gunu); });
    $('ogle-sil').addEventListener('click', sil);
    $('dlg-ogle-foto').addEventListener('close', () => { if (!$('dlg-ogle-foto').open) $('ogle-buyuk').removeAttribute('src'); });
  }

  window.AnahtarOgle = Object.freeze({ baslat, gunCiz, gunler, gunSimgeleri, defterCiz, defterMetni, formKapat, temizle });
})();
