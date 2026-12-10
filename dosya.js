/* Şirketsel'e yüklenen Excel dosyaları: okunur, özetlenir, cihaza özel bir anahtarla şifrelenip yalnızca bu
   cihazda (IndexedDB) saklanır. Hiçbir yere gönderilmez; GitHub'a da yüklenmez. Listede yalnızca küçük özet
   çözülür, bu yüzden hızlı açılır. */
(() => {
  'use strict';
  const VT = 'anahtar-dosya';
  let api = null;
  let g = null; // açık dosya: { id, meta, sayfalar, s, q, sinir, acik }
  const onbellek = new Map();     // id -> çözülmüş özet (yalnızca kilit açıkken)
  const veriOnbellek = new Map(); // id -> çözülmüş satırlar (yalnızca kilit açıkken)
  const $ = (id) => document.getElementById(id);
  const el = (etiket, sinif, yazi) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; };

  // ---------------------------------------------------------------- depo
  const vtAc = () => new Promise((tamam, hata) => {
    const q = indexedDB.open(VT, 1);
    q.onupgradeneeded = () => { q.result.createObjectStore('ozet', { keyPath: 'id' }); q.result.createObjectStore('veri', { keyPath: 'id' }); };
    q.onsuccess = () => tamam(q.result);
    q.onerror = () => hata(q.error);
  });
  async function islem(depolar, kip, fn) {
    const db = await vtAc();
    return new Promise((tamam, hata) => {
      const t = db.transaction(depolar, kip);
      const istek = fn((ad) => t.objectStore(ad));
      t.oncomplete = () => { db.close(); tamam(istek && istek.result); };
      t.onerror = t.onabort = () => { db.close(); hata(t.error || new Error('Cihazda yer kalmamış olabilir.')); };
    });
  }
  async function sifrele(anahtar, nesne) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    return { iv, ct: await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, anahtar, new TextEncoder().encode(JSON.stringify(nesne))) };
  }
  const coz = async (anahtar, k) => JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: k.iv }, anahtar, k.ct)));

  // ---------------------------------------------------------------- inceleme: başlık, sütun türleri, toplamlar
  const kucuk = (s) => String(s).toLocaleLowerCase('tr');
  const bos = (v) => v === '' || v === null || v === undefined;
  const hucreTuru = (v) => (typeof v === 'number' ? 'n' : v && typeof v === 'object' ? ('d' in v ? 'd' : 'p') : 's');
  const TOPLAM = /(^|[\s:(])(genel\s+|ara\s+)?toplam(lar)?($|[\s:)])/;
  const TOPLANMAZ = /(kod|numara|(^|\s)no($|\s|\.)|sıra|(^|\s)yıl($|\s)|(^|\s)ay($|\s)|vkn|vergi no|(^|\s)tc($|\s)|iban|(^|\s)id($|\s)|oran|%|(^|\s)kur($|\s)|fiyat|^hesap$|telefon|tarih)/;
  const sayiYaz = (v) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(v);
  function yaz(v, tur) {
    if (bos(v)) return '';
    if (typeof v === 'number') return tur === 'k' ? String(v) : sayiYaz(v);
    if (typeof v === 'object') return 'd' in v ? v.d : '%' + sayiYaz(v.p * 100);
    return String(v);
  }
  const sutunHarfi = (i) => { let s = ''; for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };

  function incele(sayfa) {
    const satirlar = sayfa.satirlar.filter((r) => r.some((v) => !bos(v)));
    const genislik = Math.max(0, ...satirlar.map((r) => r.length));
    // başlık: ilk 15 satırda en çok yazılı hücresi olan, arkasından veri gelen satır
    let bi = -1, enCok = 1;
    for (let i = 0; i < Math.min(15, satirlar.length - 1); i++) {
      const dolu = satirlar[i].filter((v) => !bos(v));
      const yazili = dolu.filter((v) => typeof v === 'string').length;
      if (yazili > enCok && yazili / dolu.length >= 0.8 && satirlar[i + 1].filter((v) => !bos(v)).length >= 2) { bi = i; enCok = yazili; }
    }
    const govde = satirlar.slice(bi + 1);
    const ustYazi = bi > 0 ? satirlar.slice(0, bi).map((r) => r.filter((v) => !bos(v)).map((v) => yaz(v)).join(' ')) : [];
    const sutunlar = [...Array(genislik).keys()].filter((c) => govde.some((r) => !bos(r[c])) || (bi >= 0 && !bos(satirlar[bi][c])));
    const basliklar = sutunlar.map((c) => (bi >= 0 && !bos(satirlar[bi][c]) ? yaz(satirlar[bi][c], 'k') : `Sütun ${sutunHarfi(c)}`));
    const sec = (r) => sutunlar.map((c) => (r[c] === undefined ? '' : r[c]));
    const toplamMi = (r) => r.some((v) => typeof v === 'string' && TOPLAM.test(kucuk(v)));
    const veri = govde.filter((r) => !toplamMi(r)).map(sec);
    const toplamlar = govde.filter(toplamMi).map(sec);
    const turler = basliklar.map((b, c) => {
      const degerler = veri.map((r) => r[c]).filter((v) => !bos(v));
      if (!degerler.length) return 's';
      const pay = (t) => degerler.filter((v) => hucreTuru(v) === t).length / degerler.length;
      if (pay('d') >= 0.7) return 'd';
      if (pay('p') >= 0.7) return 'p';
      if (pay('n') < 0.7) return 's';
      const sayilar = degerler.filter((v) => typeof v === 'number');
      return TOPLANMAZ.test(kucuk(b)) || sayilar.every((v) => Number.isInteger(v) && v >= 1900 && v <= 2100) ? 'k' : 'n';
    });
    // en çok dört sayı sütunu: dosyada TOPLAM satırı varsa onun değeri, yoksa satırların toplamı
    const kartlar = [];
    for (let c = 0; c < basliklar.length && kartlar.length < 4; c++) {
      if (turler[c] !== 'n') continue;
      const dosyadaki = toplamlar.length ? toplamlar[toplamlar.length - 1][c] : null;
      if (typeof dosyadaki === 'number') kartlar.push({ c, ad: basliklar[c], deger: dosyadaki, kaynak: 'dosyadaki toplam' });
      else kartlar.push({ c, ad: basliklar[c], deger: veri.reduce((t, r) => t + (typeof r[c] === 'number' ? r[c] : 0), 0), kaynak: 'satırların toplamı' });
    }
    return { ad: sayfa.ad, ustYazi: ustYazi.slice(0, 4), basliklar, turler, satirlar: veri, toplamlar, kartlar };
  }

  // ---------------------------------------------------------------- dışarıya açık işlemler
  /** Yüklenen dosyaların özetleri (en yenisi önce). route verilirse yalnız o sayfanınkiler. */
  async function liste(route) {
    if (!api || !api.acik()) return [];
    const kayitlar = await islem(['ozet'], 'readonly', (d) => d('ozet').getAll());
    if (!kayitlar.length) return [];
    const anahtar = await api.cihazAnahtari(false);
    const out = [];
    for (const k of kayitlar) {
      let m = onbellek.get(k.id);
      if (!m) {
        try { if (!anahtar) throw new Error(); m = await coz(anahtar, k.kutu); } catch { m = { ad: 'Açılamayan dosya', route: 'genel', eklendi: 0, sayfalar: [], okunamadi: true }; }
        if (!api.acik()) return [];
        onbellek.set(k.id, m);
      }
      out.push({ id: k.id, ...m });
    }
    return out.filter((m) => !route || m.route === route).sort((a, b) => b.eklendi - a.eklendi);
  }
  async function ekle(route, dosya) {
    if (!api || !api.acik()) throw new Error('Uygulama kilitli.');
    const { sayfalar } = await window.AnahtarXlsx.oku(dosya);
    const incelenen = sayfalar.map(incele).filter((s) => s.satirlar.length || s.toplamlar.length);
    if (!incelenen.length) throw new Error('Dosyada veri bulunamadı.');
    const anahtar = await api.cihazAnahtari(true);
    const id = crypto.randomUUID();
    const meta = { route: String(route || 'genel'), ad: String(dosya.name), eklendi: Date.now(), sayfalar: incelenen.map((s) => ({ ad: s.ad, satir: s.satirlar.length, kartlar: s.kartlar })) };
    const [m, v] = [await sifrele(anahtar, meta), await sifrele(anahtar, { sayfalar: incelenen })];
    if (!api.acik()) throw new Error('Uygulama kilitlendi; dosya kaydedilmedi.');
    await islem(['ozet', 'veri'], 'readwrite', (d) => { d('ozet').put({ id, kutu: m }); d('veri').put({ id, kutu: v }); });
    onbellek.set(id, meta);
    return { id, ...meta };
  }
  async function sil(id) {
    await islem(['ozet', 'veri'], 'readwrite', (d) => { d('ozet').delete(id); d('veri').delete(id); });
    onbellek.delete(id);
    veriOnbellek.delete(id);
    try { $('ym-frame').contentWindow.ymDosyaYenile(); } catch { /* Şirketsel açık değil */ }
  }
  /* dosyanın satırları; kilit açıkken bellekte tutulur */
  async function veriAl(id) {
    if (!veriOnbellek.has(id)) {
      const k = await islem(['veri'], 'readonly', (d) => d('veri').get(id));
      const veri = await coz(await api.cihazAnahtari(false), k.kutu);
      if (!api.acik()) return null;
      veriOnbellek.set(id, veri);
    }
    return veriOnbellek.get(id);
  }
  /** Dosyanın çözülmüş sayfaları (Şirketsel raporları bununla çizilir); kilitliyken boş döner. */
  async function veri(id) {
    if (!api || !api.acik()) return null;
    try { return await veriAl(id); } catch { return null; }
  }
  /** Yüklenen bütün dosyaların satırlarında arar. */
  async function ara(sorgu) {
    const q = kucuk(String(sorgu || '').trim());
    if (q.length < 2) return [];
    const sonuc = [];
    for (const m of await liste()) {
      if (m.okunamadi) continue;
      let veri = null;
      try { veri = await veriAl(m.id); } catch { veri = null; }
      if (!veri) continue;
      veri.sayfalar.forEach((s, sira) => {
        const uyan = s.satirlar.filter((r) => r.some((v, c) => kucuk(yaz(v, s.turler[c])).includes(q)));
        if (uyan.length) {
          const ornek = uyan[0].map((v, c) => yaz(v, s.turler[c])).filter(Boolean).slice(0, 4).join(' · ');
          sonuc.push({ id: m.id, ad: m.ad, route: m.route, sayfa: s.ad, sira, adet: uyan.length, ornek });
        }
      });
    }
    return sonuc.slice(0, 20);
  }

  // ---------------------------------------------------------------- görüntüleyici
  /** Dosyanın özetini açar; arama sonucundan gelinirse o sayfa ve arama sözüyle açılır. */
  async function goster(id, secim) {
    if (!api || !api.acik()) return;
    const meta = (await liste()).find((m) => m.id === id);
    if (!meta) return;
    let veri = null;
    try { veri = await veriAl(id); } catch { veri = null; }
    if (!api.acik()) return;
    const sayfalar = veri ? veri.sayfalar : [];
    const q = (secim && secim.q) || '';
    g = { id, meta, sayfalar, s: Math.min(Math.max(0, (secim && secim.sira) || 0), Math.max(0, sayfalar.length - 1)), q, sinir: 60, acik: new Set() };
    $('dx-ara').value = q;
    ciz();
    if (!$('dlg-dosya').open) $('dlg-dosya').showModal();
    $('dlg-dosya').scrollTop = 0;
  }
  const sayfaMetni = (s) => [`*${g.meta.ad}*${g.sayfalar.length > 1 ? ' · ' + s.ad : ''}`, ...s.ustYazi, `Satır: ${s.satirlar.length}`, ...s.kartlar.map((k) => `${k.ad} (toplam): ${sayiYaz(k.deger)}`)].join('\n');
  const satirMetni = (s, r, baslik) => [`*${baslik}*`, ...s.basliklar.map((b, c) => (bos(r[c]) ? null : `${b}: ${yaz(r[c], s.turler[c])}`)).filter(Boolean)].join('\n');
  /* telefondaki kartta görünecek sütunlar: ad (en uzun yazılı sütun), alt satır ve iki sayı */
  function kartSutunlari(s) {
    const uzunluk = (c) => s.satirlar.slice(0, 50).reduce((t, r) => t + yaz(r[c], s.turler[c]).length, 0);
    const yazili = s.turler.map((t, c) => c).filter((c) => s.turler[c] === 's').sort((a, b) => uzunluk(b) - uzunluk(a));
    const ad = yazili.length ? yazili[0] : 0;
    const sayilar = [...s.kartlar.map((k) => k.c), ...s.turler.map((t, c) => c).filter((c) => s.turler[c] === 'p')].filter((c) => c !== ad).slice(0, 2);
    const alt = s.turler.map((t, c) => c).filter((c) => c !== ad && !sayilar.includes(c) && s.turler[c] !== 'n').slice(0, 3);
    return { ad, alt, sayilar };
  }
  function satirKarti(s, r, i, sut, toplamMi) {
    const baslik = yaz(r[sut.ad], s.turler[sut.ad]) || (toplamMi ? 'TOPLAM' : `Satır ${i + 1}`);
    const anahtar = (toplamMi ? 't' : 'r') + i;
    const kart = el('div', 'dx-row' + (toplamMi ? ' toplam' : '') + (g.acik.has(anahtar) ? ' acik' : ''));
    const bas = el('button', 'dx-row-h');
    bas.type = 'button';
    bas.setAttribute('aria-expanded', String(g.acik.has(anahtar)));
    const sol = el('span', 'dx-row-t');
    sol.append(el('b', '', toplamMi && !/toplam/i.test(baslik) ? 'TOPLAM' : baslik), el('small', '', sut.alt.map((c) => yaz(r[c], s.turler[c])).filter((v) => v && v !== baslik).join(' · ')));
    const sag = el('span', 'dx-row-n');
    for (const c of sut.sayilar) {
      if (bos(r[c])) continue;
      const n = el('span');
      n.append(el('small', '', s.basliklar[c]), el('b', '', yaz(r[c], s.turler[c])));
      sag.appendChild(n);
    }
    bas.append(sol, sag);
    bas.addEventListener('click', () => { if (g.acik.has(anahtar)) g.acik.delete(anahtar); else g.acik.add(anahtar); kart.replaceWith(satirKarti(s, r, i, sut, toplamMi)); });
    kart.appendChild(bas);
    if (g.acik.has(anahtar)) {
      const liste2 = el('dl', 'dx-dl');
      s.basliklar.forEach((b, c) => { if (!bos(r[c])) liste2.append(el('dt', '', b), el('dd', '', yaz(r[c], s.turler[c]))); });
      kart.append(liste2, window.AnahtarHizli.paylasCubugu(() => satirMetni(s, r, baslik), baslik));
    }
    return kart;
  }
  function tablo(s, satirlar) {
    const sar = el('div', 'dx-table-wrap');
    const t = el('table', 'dx-table');
    const bas = el('tr');
    s.basliklar.forEach((b, c) => bas.appendChild(el('th', s.turler[c] === 'n' || s.turler[c] === 'p' ? 'num' : '', b)));
    const th = el('thead'); th.appendChild(bas);
    const tb = el('tbody');
    for (const [r, toplamMi] of satirlar) {
      const tr = el('tr', toplamMi ? 'toplam' : '');
      tr.title = 'Satırı kopyala';
      r.forEach((v, c) => tr.appendChild(el('td', s.turler[c] === 'n' || s.turler[c] === 'p' ? 'num' : '', yaz(v, s.turler[c]))));
      tr.addEventListener('click', () => api.paketKopyala(satirMetni(s, r, yaz(r[0], s.turler[0]) || 'Satır').replace(/^\*(.*)\*$/gm, '$1'), 'Satır'));
      tb.appendChild(tr);
    }
    t.append(th, tb);
    sar.appendChild(t);
    return sar;
  }
  function govdeCiz() {
    const s = g.sayfalar[g.s];
    if (!s) return;
    const q = kucuk(g.q.trim());
    const uyan = q ? s.satirlar.filter((r) => r.some((v, c) => kucuk(yaz(v, s.turler[c])).includes(q))) : s.satirlar;
    const gosterilen = uyan.slice(0, g.sinir);
    const toplamGoster = !q && uyan.length <= g.sinir ? s.toplamlar : [];
    const dugumler = [el('p', 'dx-count', q ? `${uyan.length} / ${s.satirlar.length} satır` : '')];
    if (matchMedia('(min-width: 760px)').matches) {
      dugumler.push(tablo(s, [...gosterilen.map((r) => [r, false]), ...toplamGoster.map((r) => [r, true])]));
    } else {
      const sut = kartSutunlari(s);
      dugumler.push(...gosterilen.map((r, i) => satirKarti(s, r, i, sut, false)), ...toplamGoster.map((r, i) => satirKarti(s, r, i, sut, true)));
    }
    if (uyan.length > g.sinir) {
      const daha = el('button', 'btn', `Daha fazla göster (${uyan.length - g.sinir})`);
      daha.type = 'button';
      daha.addEventListener('click', () => { g.sinir += 200; govdeCiz(); });
      dugumler.push(daha);
    }
    if (!uyan.length) dugumler.push(el('p', 'muted small', 'Eşleşen satır yok.'));
    $('dx-govde').replaceChildren(...dugumler);
  }
  function ciz() {
    const s = g.sayfalar[g.s];
    $('dx-ad').textContent = g.meta.ad.replace(/\.(xlsx|csv|tsv|txt)$/i, '');
    $('dx-alt').textContent = g.meta.eklendi ? `${new Date(g.meta.eklendi).toLocaleDateString('tr-TR')} · yalnızca bu cihazda, şifreli` : 'Bu dosya bu cihazın anahtarıyla açılamıyor.';
    $('dx-sayfalar').replaceChildren(...(g.sayfalar.length > 1 ? g.sayfalar.map((x, i) => {
      const b = el('button', 'dx-chip' + (i === g.s ? ' on' : ''), x.ad);
      b.type = 'button';
      b.addEventListener('click', () => { g.s = i; g.sinir = 60; g.acik.clear(); ciz(); });
      return b;
    }) : []));
    const kartlar = [];
    if (s) {
      const k0 = el('div', 'dx-card'); k0.append(el('small', '', 'Satır'), el('b', '', sayiYaz(s.satirlar.length))); kartlar.push(k0);
      for (const k of s.kartlar) { const c = el('div', 'dx-card'); c.append(el('small', '', k.ad), el('b', '', sayiYaz(k.deger)), el('em', '', k.kaynak)); kartlar.push(c); }
      if (s.ustYazi.length) kartlar.push(el('p', 'dx-note', s.ustYazi.join(' · ')));
    }
    $('dx-kartlar').replaceChildren(...kartlar);
    $('dx-ara-kutu').hidden = !s;
    $('dx-paylas').replaceChildren(...(s ? [el('p', 'hb-share-h', 'Özeti paylaş'), window.AnahtarHizli.paylasCubugu(() => sayfaMetni(g.sayfalar[g.s]), g.meta.ad)] : []));
    if (s) govdeCiz(); else $('dx-govde').replaceChildren();
  }

  function temizle() {
    g = null;
    onbellek.clear();
    veriOnbellek.clear();
    for (const id of ['dx-sayfalar', 'dx-kartlar', 'dx-govde', 'dx-paylas']) if ($(id)) $(id).replaceChildren();
    for (const id of ['dx-ad', 'dx-alt']) if ($(id)) $(id).textContent = '';
    if ($('dx-ara')) $('dx-ara').value = '';
  }
  function baslat(verilen) {
    if (api) return; // yalnızca uygulama bir kez bağlar
    api = verilen;
    $('dx-ara').addEventListener('input', () => { if (g) { g.q = $('dx-ara').value; g.sinir = 60; govdeCiz(); } });
    $('dx-sil').addEventListener('click', async () => {
      if (!g || !confirm(`"${g.meta.ad}" bu cihazdan silinsin mi?`)) return;
      const id = g.id;
      $('dlg-dosya').close();
      await sil(id);
      api.bildir('Dosya silindi');
    });
    $('dlg-dosya').addEventListener('close', temizleGorunum);
  }
  function temizleGorunum() {
    g = null;
    for (const id of ['dx-sayfalar', 'dx-kartlar', 'dx-govde', 'dx-paylas']) $(id).replaceChildren();
  }

  window.AnahtarDosya = Object.freeze({ baslat, liste, ekle, ara, goster, temizle, incele, veri });
})();
