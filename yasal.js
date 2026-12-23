// Yasal Rakamlar: asgari ücret, SGK taban ve tavanı, kıdem tazminatı tavanı, gelir vergisi dilimleri.
// Hızlı Bilgi'de bir başlık; tabloda konular alt alta, yıllar üstte. Bir konuya dokununca yıllara göre değişim,
// döküm ve paylaşım açılır. Rakamlar "Güncelle" ile değiştirilir ya da yeni yıl eklenir: yalnızca değişen
// konular şifreli kayıt olarak saklanır ("hb-ys-<yıl>") ve cihazlar arasında eşitlenir.
(() => {
  'use strict';
  const ON = 'hb-ys-';

  /* ucret: [brüt, net] (yılda iki dönem varsa iki satır) · sgk: [taban, tavan] · kidem: [ocak–haziran, temmuz–aralık]
     gv: yıllık matrah sınırları [1. dilim, 2. dilim, 3. dilim (ücret dışı), 3. dilim (ücret), 4. dilim]
     isv, iss: işverenin SGK ve işsizlik primi (%) · tesvik: SGK işveren primindeki puan indirimi */
  const GUNCEL = '23 Aralık 2026';
  /* derlendiği gün resmî olarak açıklanmamış olanlar: açıklanınca "Güncelle" ile yazılır */
  const BEKLEYEN = { 2027: ['Kıdem tazminatı tavanı (Ocak 2027 enflasyonu ve memur katsayısıyla açıklanır)', 'Gelir vergisi dilimleri (Gelir Vergisi Genel Tebliği ile yayımlanır)'] };
  const HAZIR = {
    2027: { ucret: [[42966, 36521.1]], sgk: [[42966, 386694]], isv: 21.75, iss: 2, tesvik: [['İmalat sektörü (indirim 2027’ye uzatılırsa)', 5], ['Diğer sektörler', 2]] },
    2026: { ucret: [[33030, 28075.5]], sgk: [[33030, 297270]], kidem: [64948.77, 73729.87], gv: [190000, 400000, 1000000, 1500000, 5300000], isv: 21.75, iss: 2, tesvik: [['İmalat sektörü', 5], ['Diğer sektörler', 2]] },
    2025: { ucret: [[26005.5, 22104.67]], sgk: [[26005.5, 195041.4]], kidem: [46655.43, 53919.68], gv: [158000, 330000, 800000, 1200000, 4300000], isv: 20.75, iss: 2 },
    2024: { ucret: [[20002.5, 17002.12]], sgk: [[20002.5, 150018.9]], kidem: [35058.58, 41828.42], gv: [110000, 230000, 580000, 870000, 3000000] },
    2023: { ucret: [[10008, 8506.8], [13414.5, 11402.32]], sgk: [[10008, 75060], [13414.5, 100608.9]], kidem: [19982.83, 23489.83], gv: [70000, 150000, 370000, 550000, 1900000] },
    2022: { ucret: [[5004, 4253.4], [6471, 5500.35]], sgk: [[5004, 37530], [6471, 48532.5]], kidem: [10848.59, 15371.4], gv: [32000, 70000, 170000, 250000, 880000] },
    2021: { ucret: [[3577.5, 2825.9]], sgk: [[3577.5, 26831.4]], kidem: [7638.96, 8284.51], gv: [24000, 53000, 130000, 190000, 650000], agi: true },
    2020: { ucret: [[2943, 2324.71]], sgk: [[2943, 22072.5]], kidem: [6730.15, 7117.17], gv: [22000, 49000, 120000, 180000, 600000], agi: true },
  };
  const KAYNAK = [
    ['alomaliye.com · 2027 asgari ücretin işverene maliyeti', 'https://www.alomaliye.com/2026/12/22/asgari-ucretin-isverene-maliyeti-2027/'],
    ['alomaliye.com · asgari ücret', 'https://www.alomaliye.com/asgari-ucret/'],
    ['csgb.gov.tr · asgari ücret', 'https://csgb.gov.tr/tr/poco-pages/asgari-ucret/'],
    ['pwc.com.tr · 2026 işveren maliyeti', 'https://www.pwc.com.tr/tr/medya/kose-yazilari/celal-ozcan/2026-yili-asgari-ucreti-ve-sektorlere-gore-isveren-maliyeti.html'],
    ['alomaliye.com · 2026 asgari ücret bilgilendirmesi', 'https://www.alomaliye.com/2025/12/23/2026-yili-asgari-ucreti-2026-yili-asgari-ucret-bilgilendirme/'],
    ['ismmmo.org.tr · 2025 asgari ücret', 'https://ismmmo.org.tr/dosya/5199/Uye-Dosya/27122024-asgari-ucret-2025.pdf'],
    ['alomaliye.com · SGK taban ve tavan', 'https://www.alomaliye.com/sgk-taban-tavan-matrahi/'],
    ['kpmgvergi.com · pratik bilgiler', 'https://kpmgvergi.com/pratik-bilgiler/4/1'],
    ['alomaliye.com · kıdem tazminatı tavanı', 'https://www.alomaliye.com/kidem-tazminati-tavani/'],
    ['isletmerotasi.com.tr · kıdem tazminatı tavanı', 'https://isletmerotasi.com.tr/blog/kidem-tazminati-tavani/'],
    ['tekmetalis.org · kıdem tazminatı tavanı', 'https://tekmetalis.org/kidem-tazminati-tavani/'],
    ['praxio.tax · gelir vergisi dilimleri', 'https://praxio.tax/oranlar/gelir-vergisi-dilimleri'],
    ['alomaliye.com · 2020 vergi dilimleri', 'https://alomaliye.com/2019/12/27/2020-vergi-dilimleri/'],
    ['grantthornton.com.tr · 2021 tebliği', 'https://www.grantthornton.com.tr/vergi-sirkuleri/2021-vergi-sirkuleri/2021-yili-gelir-vergisi-genel-tebligi/'],
    ['alomaliye.com · 2022 tebliği (seri no 317)', 'https://www.alomaliye.com/2021/12/21/gelir-vergisi-genel-tebligi-seri-no-317/'],
  ];
  const YARI = ['Ocak–Haziran', 'Temmuz–Aralık'];
  const KIDEM_DAMGA = 7.59; // binde: kıdem tazminatından yalnızca damga vergisi kesilir
  const ORANLAR = [15, 20, 27, 35, 40];
  const KONULAR = {
    ucret: { ad: 'Asgari ücret', kisa: 'Asgari ücret', simge: '💼' },
    sgk: { ad: 'SGK taban ve tavan', kisa: 'SGK taban / tavan', simge: '🛡️' },
    kidem: { ad: 'Kıdem tazminatı tavanı', kisa: 'Kıdem tavanı', simge: '🤝' },
    gv: { ad: 'Gelir vergisi dilimleri', kisa: 'Gelir vergisi', simge: '🧮' },
  };

  let api = null;
  const D = { gorunum: 'tablo', konu: 'ucret', yil: 0, yari: 0, gvUcret: true, olcu: { ucret: 'net', sgk: 'tavan', kidem: 'tum', gv: 0 }, form: null };

  const $ = (id) => document.getElementById(id);
  const el = (etiket, sinif, yazi) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; };
  const simge = (ad) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', '#i-' + ad); s.appendChild(u); return s;
  };
  const dugme = (sinif, yazi, fn, ad) => { const b = el('button', sinif, yazi); b.type = 'button'; if (ad) b.setAttribute('aria-label', ad); b.addEventListener('click', fn); return b; };
  const ikonlu = (sinif, ikon, yazi, fn) => { const b = dugme(sinif, null, fn); b.append(simge(ikon), el('span', '', yazi)); return b; };
  const dokunmatik = () => !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  // ---------------------------------------------------------------- sayılar
  const para = (n) => new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  const tam = (n) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 }).format(n);
  const esnek = (n) => (Number.isInteger(n) ? tam(n) : para(n));
  const oranYaz = (n) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(n);
  const yuvarla = (x) => Math.round(Number((x * 100).toFixed(6))) / 100; // kuruşa, kayan nokta payı olmadan
  const artis = (yeni, eski) => (yeni > 0 && eski > 0 ? (yeni / eski - 1) * 100 : null);
  const artisYaz = (a) => (a === null ? '' : `${a >= 0 ? '▲' : '▼'} %${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 }).format(Math.abs(a))}`);
  /* "33.030,50", "33030,5", "33030" ya da "33030.50" yazılabilir */
  function sayiOku(yazi) {
    let s = String(yazi || '').replace(/(TL|₺|%)/gi, '').replace(/\s/g, '');
    if (!s) return null;
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    const n = Number(s);
    return Number.isFinite(n) && n > 0 ? n : NaN;
  }

  // ---------------------------------------------------------------- veriler: hazır rakamlar + elle yapılan değişiklikler
  const pozitif = (n) => typeof n === 'number' && Number.isFinite(n) && n > 0;
  const ciftler = (a) => Array.isArray(a) && a.length >= 1 && a.length <= 2 && a.every((x) => Array.isArray(x) && x.length === 2 && x.every(pozitif));
  const GECERLI = {
    ucret: ciftler,
    sgk: ciftler,
    kidem: (a) => Array.isArray(a) && a.length >= 1 && a.length <= 2 && a.every(pozitif),
    gv: (a) => Array.isArray(a) && a.length === 5 && a.every(pozitif),
    isv: pozitif,
    iss: pozitif,
  };
  function kayitOku(k) {
    try {
      const d = JSON.parse(k.notes);
      if (!d || d.ys !== 1 || !Number.isInteger(d.y) || !d.v) return null;
      const v = {};
      for (const [alan, dogru] of Object.entries(GECERLI)) if (d.v[alan] !== undefined && dogru(d.v[alan])) v[alan] = d.v[alan];
      return Object.keys(v).length ? { y: d.y, v, id: k.id, t: Number(d.t) || 0 } : null;
    } catch { return null; }
  }
  const kayitlar = () => (api ? api.kayitlar().map(kayitOku).filter(Boolean) : []);
  /* yıl -> veri; elle değiştirilen konular "elle" kümesinde durur */
  function veriler() {
    const m = new Map(Object.entries(HAZIR).map(([y, v]) => [Number(y), { ...v, elle: new Set() }]));
    for (const k of kayitlar()) {
      const eski = m.get(k.y) || { elle: new Set() };
      m.set(k.y, { ...eski, ...k.v, elle: new Set([...eski.elle, ...Object.keys(k.v)]), kayit: k.id });
    }
    return m;
  }
  const yillar = (m) => [...m.keys()].sort((a, b) => b - a);
  const simdi = () => { const d = new Date(); return { y: d.getFullYear(), h: d.getMonth() < 6 ? 0 : 1 }; };
  /* yılda tek dönem varsa 0; iki dönem varsa istenen yarı */
  const donemNo = (a, h) => Math.min(h, a.length - 1);
  /* kıdem tavanı hep yarı yıllıktır; öbürlerinde tek dönem bütün yıl geçerlidir */
  const suAnMi = (konu, y, i, adet) => { const s = simdi(); return y === s.y && (i === s.h || (adet === 1 && konu !== 'kidem')); };
  /* konu için şu an geçerli (yoksa en yeni) yıl ve dönem */
  function gecerli(m, konu) {
    const s = simdi(), sira = yillar(m).filter((y) => m.get(y)[konu]);
    const y = sira.includes(s.y) ? s.y : sira.find((x) => x < s.y) || sira[0];
    if (!y) return null;
    const adet = konu === 'gv' ? 1 : m.get(y)[konu].length;
    return { y, i: y === s.y ? donemNo({ length: adet }, s.h) : adet - 1, adet };
  }
  const donemAdi = (konu, i, adet) => (konu === 'kidem' ? YARI[i] : adet > 1 ? YARI[i] : '');
  const donemEtiketi = (y, konu, i, adet) => (donemAdi(konu, i, adet) ? `${y} · ${i + 1}. yarı` : String(y));
  /* konunun bütün dönemleri, eskiden yeniye */
  function donemler(m, konu) {
    return yillar(m).reverse().filter((y) => m.get(y)[konu]).flatMap((y) => {
      const a = konu === 'gv' ? [m.get(y).gv] : m.get(y)[konu];
      return a.map((x, i) => ({ y, i, adet: a.length, x }));
    });
  }
  /* bir önceki döneme göre artış (al: dönemden sayıyı alır) */
  function oncekineGore(m, konu, y, i, al) {
    const l = donemler(m, konu), n = l.findIndex((d) => d.y === y && d.i === i);
    return n > 0 ? { oran: artis(al(l[n].x), al(l[n - 1].x)), once: l[n - 1] } : null;
  }

  // ---------------------------------------------------------------- hesaplar
  function ucretDokumu(brut, net) {
    const sgk = yuvarla(brut * 0.14), iss = yuvarla(brut * 0.01);
    const vergi = yuvarla(brut - sgk - iss - net);
    return { brut, net, sgk, iss, vergi: Math.abs(vergi) < 0.05 ? 0 : vergi };
  }
  function isveren(v, brut) {
    if (!pozitif(v.isv) || !pozitif(v.iss)) return null;
    const satir = (puan) => { const s = yuvarla(brut * (v.isv - puan) / 100), i = yuvarla(brut * v.iss / 100); return { sgk: s, iss: i, toplam: yuvarla(brut + s + i) }; };
    return { ...satir(0), oran: v.isv, issOran: v.iss, tesvik: (v.tesvik || []).map(([ad, puan]) => ({ ad, puan, ...satir(puan) })) };
  }
  function dilimler(gv, ucret) {
    const [a, b, disi, uc, d] = gv, sinir = [0, a, b, ucret ? uc : disi, d];
    let once = 0;
    return ORANLAR.map((oran, i) => {
      const alt = sinir[i], ust = sinir[i + 1] || 0, satir = { alt, ust, oran, once };
      if (ust) once += (ust - alt) * oran / 100;
      return satir;
    });
  }
  const aralik = (d) => (d.ust ? `${tam(d.alt)} – ${tam(d.ust)}` : `${tam(d.alt)} üstü`);
  const katsayi = (taban, tavan) => oranYaz(Math.round((tavan / taban) * 100) / 100);

  /* "tavan ▲ %30 · önceki dönem 2025" */
  const onceYazi = (konu, o, ad) => (o && o.oran !== null ? `${ad}${artisYaz(o.oran)} · önceki ${konu === 'gv' ? 'yıl' : 'dönem'} ${donemEtiketi(o.once.y, konu, o.once.i, konu === 'kidem' ? 2 : o.once.adet)}` : '');

  // ---------------------------------------------------------------- paylaşılan yazı ve görsel için tek kaynak
  /* { baslik, alt, bolumler: [{ ad, satirlar: [[etiket, değer, kalın]] }], buyuk: [etiket, değer, not], cubuklar } */
  function konuOzeti(m, konu, y, i) {
    const v = m.get(y), K = KONULAR[konu], bol = [];
    let buyuk = null, adet = 1, cubuklar = null;
    if (konu === 'ucret') {
      adet = v.ucret.length;
      const [brut, net] = v.ucret[i], d = ucretDokumu(brut, net), o = oncekineGore(m, konu, y, i, (x) => x[0]);
      buyuk = ['Net asgari ücret (aylık)', `${para(net)} TL`, [`Brüt ${para(brut)} TL`, onceYazi(konu, o, 'brüt ')].filter(Boolean).join(' · ')];
      const s = [['Brüt ücret', `${para(brut)} TL`], ['SGK işçi payı (%14)', `−${para(d.sgk)} TL`], ['İşsizlik sigortası (%1)', `−${para(d.iss)} TL`],
        [v.agi ? 'Gelir ve damga vergisi (AGİ düşülmüş)' : 'Gelir ve damga vergisi', d.vergi ? `${d.vergi > 0 ? '−' : '+'}${para(Math.abs(d.vergi))} TL` : 'yok (istisna)'], ['Net ücret', `${para(net)} TL`, true]];
      bol.push({ ad: 'Brütten nete', satirlar: s });
      const isv = isveren(v, brut);
      if (isv) {
        const t = [['Brüt ücret', `${para(brut)} TL`], [`SGK işveren payı (%${oranYaz(isv.oran)})`, `+${para(isv.sgk)} TL`], [`İşsizlik işveren payı (%${oranYaz(isv.issOran)})`, `+${para(isv.iss)} TL`], ['Toplam maliyet', `${para(isv.toplam)} TL`, true]];
        for (const x of isv.tesvik) t.push([`${x.ad} (${x.puan} puan teşvikli)`, `${para(x.toplam)} TL`]);
        bol.push({ ad: 'İşverene aylık maliyet', satirlar: t });
      }
      const al = D.olcu.ucret === 'brut' ? 0 : 1;
      cubuklar = { ad: al ? 'Net asgari ücret' : 'Brüt asgari ücret', satirlar: donemler(m, konu).map((d) => ({ ...d, deger: d.x[al], yazi: para(d.x[al]) })) };
    } else if (konu === 'sgk') {
      adet = v.sgk.length;
      const [taban, tavan] = v.sgk[i], o = oncekineGore(m, konu, y, i, (x) => x[1]);
      buyuk = ['SGK prime esas kazanç tavanı (aylık)', `${para(tavan)} TL`, [`Taban ${para(taban)} TL`, onceYazi(konu, o, 'tavan ')].filter(Boolean).join(' · ')];
      bol.push({ ad: 'Aylık', satirlar: [['Taban', `${para(taban)} TL`], ['Tavan', `${para(tavan)} TL`, true], ['Tavan / taban', `${katsayi(taban, tavan)} kat`]] });
      bol.push({ ad: 'Günlük (30 gün)', satirlar: [['Taban', `${para(yuvarla(taban / 30))} TL`], ['Tavan', `${para(yuvarla(tavan / 30))} TL`]] });
      const al = D.olcu.sgk === 'taban' ? 0 : 1;
      cubuklar = { ad: al ? 'SGK tavanı' : 'SGK tabanı', satirlar: donemler(m, konu).map((d) => ({ ...d, deger: d.x[al], yazi: para(d.x[al]) })) };
    } else if (konu === 'kidem') {
      adet = v.kidem.length;
      const t = v.kidem[i], o = oncekineGore(m, konu, y, i, (x) => x), damga = yuvarla(t * KIDEM_DAMGA / 1000);
      buyuk = [`Kıdem tazminatı tavanı (brüt) · ${YARI[i]}`, `${para(t)} TL`, onceYazi(konu, o, '') || 'Her tam hizmet yılı için üst sınır'];
      bol.push({ ad: 'Her tam hizmet yılı için (tavandan)', satirlar: [['Brüt', `${para(t)} TL`], [`Damga vergisi (binde ${oranYaz(KIDEM_DAMGA)})`, `−${para(damga)} TL`], ['Net', `${para(yuvarla(t - damga))} TL`, true]] });
      cubuklar = { ad: 'Kıdem tazminatı tavanı', satirlar: donemler(m, konu).map((d) => ({ ...d, adet: 2, deger: d.x, yazi: para(d.x) })) };
    } else {
      const o = oncekineGore(m, konu, y, 0, (x) => x[0]), l = dilimler(v.gv, D.gvUcret);
      buyuk = ['İlk dilim (%15) üst sınırı · yıllık', `${tam(v.gv[0])} TL`, onceYazi(konu, o, '')];
      bol.push({ ad: D.gvUcret ? 'Ücret gelirleri · yıllık matrah (TL)' : 'Ücret dışı gelirler · yıllık matrah (TL)', satirlar: l.map((x) => [aralik(x), `%${x.oran}`]) });
      const n = D.olcu.gv;
      const al = (x) => dilimler(x, D.gvUcret)[n].ust;
      cubuklar = { ad: `%${ORANLAR[n]} diliminin üst sınırı`, satirlar: donemler(m, konu).map((d) => ({ ...d, deger: al(d.x), yazi: tam(al(d.x)) })) };
    }
    const yariAdi = donemAdi(konu, i, konu === 'kidem' ? 2 : adet);
    return { konu, K, baslik: `${K.ad} · ${y}`, alt: konu === 'gv' ? 'Yıllık gelir vergisi tarifesi' : yariAdi, buyuk, bolumler: bol, cubuklar, adet };
  }
  const SON_NOT = 'Resmî işlemde Resmî Gazete, SGK ve Gelir İdaresi duyurularını esas alın.';
  function konuMetni(o) {
    const m = [`${o.K.simge} *${o.baslik.toLocaleUpperCase('tr')}*`];
    if (o.alt) m.push(o.alt);
    m.push('', `${o.buyuk[0]}: *${o.buyuk[1]}*`);
    if (o.buyuk[2]) m.push(o.buyuk[2]);
    for (const b of o.bolumler) {
      m.push('', `*${b.ad}*`);
      for (const [k, v, kalin] of b.satirlar) m.push(kalin ? `• *${k}: ${v}*` : `• ${k}: ${v}`);
    }
    return m.join('\n');
  }
  function tabloMetni(m) {
    const l = yillar(m), s = ['📊 *YASAL RAKAMLAR (TL)*'];
    const bolum = (ad, satirlar) => { if (satirlar.length) s.push('', `*${ad}*`, ...satirlar); };
    const yillik = (konu, yaz) => l.filter((y) => m.get(y)[konu]).map((y) => { const a = m.get(y)[konu]; return `${y}: ${konu === 'gv' ? yaz(a) : a.map((x, i) => `${a.length > 1 || konu === 'kidem' ? `${i + 1}. yarı ` : ''}${yaz(x)}`).join(' · ')}`; });
    bolum('Asgari ücret (aylık) · brüt / net', yillik('ucret', (x) => `${para(x[0])} / ${para(x[1])}`));
    bolum('SGK (aylık) · taban / tavan', yillik('sgk', (x) => `${para(x[0])} / ${para(x[1])}`));
    bolum('Kıdem tazminatı tavanı', yillik('kidem', para));
    bolum('Gelir vergisi · %15 diliminin üst sınırı (yıllık)', yillik('gv', (g) => tam(g[0])));
    return s.join('\n');
  }
  const duz = (t) => t.replace(/\*([^*\n]+)\*/g, '$1');

  // ---------------------------------------------------------------- görsel (kendi tuvalimiz)
  const R = { lacivert: '#1f2a44', lacivert2: '#34406a', altin: '#c9a45c', altinAcik: '#f6d9a4', yazi: '#1d2233', soluk: '#6b7085', cizgi: '#e3e5ee', zemin: '#ffffff', ac: '#f4f5fa', cubuk: '#a9b0cf' };
  const YAZI = '"Segoe UI", -apple-system, system-ui, Roboto, Arial, sans-serif';
  const SERIF = '"Palatino Linotype", Palatino, Georgia, "Times New Roman", serif';
  const G = 1080, KENAR = 64;
  function sigdir(c, yazi, en, boy, agirlik = 700, aile = YAZI) {
    let b = boy;
    do { c.font = `${agirlik} ${b}px ${aile}`; b -= 2; } while (c.measureText(yazi).width > en && b > 14);
  }
  /* satıra sığmayan yazı alt satıra geçer; satır sayısını döndürür */
  function sarili(c, yazi, x, y, en, aralikY) {
    const kelime = String(yazi).split(' '), satir = [];
    let s = '';
    for (const k of kelime) {
      const d = s ? `${s} ${k}` : k;
      if (s && c.measureText(d).width > en) { satir.push(s); s = k; } else s = d;
    }
    satir.push(s);
    satir.forEach((t, i) => c.fillText(t, x, y + i * aralikY));
    return satir.length;
  }
  function yuvarlak(c, x, y, w, h, r) {
    const k = Array.isArray(r) ? r : [r, r, r, r];
    c.beginPath();
    c.moveTo(x + k[0], y); c.lineTo(x + w - k[1], y); c.arcTo(x + w, y, x + w, y + k[1], k[1]);
    c.lineTo(x + w, y + h - k[2]); c.arcTo(x + w, y + h, x + w - k[2], y + h, k[2]);
    c.lineTo(x + k[3], y + h); c.arcTo(x, y + h, x, y + h - k[3], k[3]);
    c.lineTo(x, y + k[0]); c.arcTo(x, y, x + k[0], y, k[0]);
    c.closePath();
  }
  function ustBant(c, ust, baslik, alt) {
    const h = alt ? 232 : 196;
    const g = c.createLinearGradient(0, 0, G, h);
    g.addColorStop(0, R.lacivert); g.addColorStop(1, R.lacivert2);
    c.fillStyle = g; c.fillRect(0, 0, G, h);
    c.fillStyle = R.altin; c.fillRect(0, h - 8, G, 8);
    c.fillStyle = R.altinAcik; c.font = `700 26px ${YAZI}`; c.fillText(ust, KENAR, 72);
    c.fillStyle = '#fff'; sigdir(c, baslik, G - 2 * KENAR, 54, 700, SERIF); c.fillText(baslik, KENAR, 140);
    if (alt) { c.fillStyle = '#dfe3f2'; c.font = `600 28px ${YAZI}`; c.fillText(alt, KENAR, 188); }
    return h;
  }
  function altBilgi(c, y) {
    c.fillStyle = R.cizgi; c.fillRect(KENAR, y, G - 2 * KENAR, 2);
    c.fillStyle = R.soluk; c.font = `500 22px ${YAZI}`;
    const n = sarili(c, SON_NOT, KENAR, y + 40, G - 2 * KENAR, 30);
    return y + 40 + n * 30 + 14;
  }
  /* iki geçiş: ilkinde yükseklik ölçülür, ikincisinde o boyda çizilir */
  function tuvalYap(ciz) {
    const t = document.createElement('canvas');
    t.width = G; t.height = 4000;
    const boy = Math.ceil(ciz(t.getContext('2d')));
    t.height = boy;
    const c = t.getContext('2d');
    c.fillStyle = R.zemin; c.fillRect(0, 0, G, boy);
    ciz(c);
    return t;
  }
  function konuTuvali(o) {
    return tuvalYap((c) => {
      let y = ustBant(c, 'YASAL RAKAMLAR', o.baslik, o.alt) + 36;
      // büyük rakam
      c.fillStyle = R.ac; yuvarlak(c, KENAR - 8, y, G - 2 * KENAR + 16, 214, 24); c.fill();
      c.fillStyle = R.soluk; sigdir(c, o.buyuk[0], G - 2 * KENAR - 40, 28, 600); c.fillText(o.buyuk[0], KENAR + 24, y + 54);
      c.fillStyle = R.lacivert; sigdir(c, o.buyuk[1], G - 2 * KENAR - 40, 86, 800); c.fillText(o.buyuk[1], KENAR + 24, y + 140);
      if (o.buyuk[2]) { c.fillStyle = R.lacivert2; sigdir(c, o.buyuk[2], G - 2 * KENAR - 40, 26, 600); c.fillText(o.buyuk[2], KENAR + 24, y + 186); }
      y += 214 + 28;
      for (const b of o.bolumler) {
        c.fillStyle = R.lacivert2; c.font = `800 27px ${YAZI}`; c.fillText(b.ad.toLocaleUpperCase('tr'), KENAR, y + 28);
        c.fillStyle = R.altin; c.fillRect(KENAR, y + 42, 74, 5);
        y += 62;
        for (const [k, v, kalin] of b.satirlar) {
          if (kalin) { c.fillStyle = R.ac; c.fillRect(KENAR - 8, y, G - 2 * KENAR + 16, 58); }
          c.fillStyle = kalin ? R.lacivert : R.yazi; sigdir(c, k, 600, 29, kalin ? 800 : 500); c.fillText(k, KENAR + 8, y + 39);
          c.textAlign = 'right'; sigdir(c, v, 330, 31, kalin ? 800 : 700); c.fillText(v, G - KENAR - 8, y + 39); c.textAlign = 'left';
          c.fillStyle = R.cizgi; c.fillRect(KENAR, y + 58, G - 2 * KENAR, 2);
          y += 60;
        }
        y += 30;
      }
      // yıllara göre değişim: en yeni dokuz dönem
      const liste = o.cubuklar.satirlar.slice(-9).reverse();
      if (liste.length > 1) {
        c.fillStyle = R.lacivert2; c.font = `800 27px ${YAZI}`; c.fillText(`YILLARA GÖRE · ${o.cubuklar.ad.toLocaleUpperCase('tr')}`, KENAR, y + 28);
        c.fillStyle = R.altin; c.fillRect(KENAR, y + 42, 74, 5);
        y += 66;
        const enBuyuk = Math.max(...liste.map((d) => d.deger)), bas = KENAR + 190, boyEn = G - KENAR - 210 - bas;
        for (const d of liste) {
          const sec = d.secili;
          c.fillStyle = sec ? R.lacivert : R.yazi; c.font = `${sec ? 800 : 600} 25px ${YAZI}`; c.fillText(donemEtiketi(d.y, o.konu, d.i, d.adet), KENAR, y + 25);
          c.fillStyle = sec ? R.lacivert : R.cubuk; yuvarlak(c, bas, y + 4, Math.max(6, (boyEn * d.deger) / enBuyuk), 28, [0, 7, 7, 0]); c.fill();
          c.fillStyle = sec ? R.lacivert : R.yazi; c.textAlign = 'right'; c.font = `${sec ? 800 : 600} 25px ${YAZI}`; c.fillText(d.yazi, G - KENAR, y + 27); c.textAlign = 'left';
          y += 46;
        }
        y += 18;
      }
      return altBilgi(c, y);
    });
  }
  /* tablo görseli: konular alt alta, son dört yıl üstte */
  function tabloTuvali(m) {
    const sutun = yillar(m).slice(0, 4);
    return tuvalYap((c) => {
      let y = ustBant(c, 'YASAL RAKAMLAR (TL)', 'Yıllara göre', `${sutun[sutun.length - 1]} – ${sutun[0]}`) + 24;
      const ilk = 292, gen = (G - 2 * KENAR + 32 - ilk) / sutun.length, sag = (i) => KENAR - 16 + ilk + gen * (i + 1) - 10;
      c.font = `800 32px ${YAZI}`; c.fillStyle = R.lacivert; c.textAlign = 'right';
      sutun.forEach((yil, i) => c.fillText(String(yil), sag(i), y + 40));
      c.textAlign = 'left';
      c.fillStyle = R.lacivert2; c.fillRect(KENAR - 16, y + 58, G - 2 * KENAR + 32, 4);
      y += 62;
      for (const g of tabloGruplari(m)) {
        c.fillStyle = R.ac; c.fillRect(KENAR - 16, y, G - 2 * KENAR + 32, 52);
        c.fillStyle = R.lacivert2; c.font = `800 25px ${YAZI}`; c.fillText(g.ad.toLocaleUpperCase('tr'), KENAR, y + 35);
        y += 52;
        for (const s of g.satirlar) {
          const hucre = sutun.map((yil) => s.hucre(yil)), cok = Math.max(1, ...hucre.map((h) => h.length));
          const boy = 22 + cok * 34;
          c.fillStyle = R.yazi; sigdir(c, s.ad, ilk - 20, 24, 600); c.fillText(s.ad, KENAR, y + 36);
          c.textAlign = 'right';
          hucre.forEach((h, i) => {
            if (!h.length) { c.fillStyle = R.soluk; c.font = `500 24px ${YAZI}`; c.fillText('—', sag(i), y + 36); return; }
            h.forEach((x, n) => { c.fillStyle = n && h.length > 1 ? R.soluk : R.yazi; sigdir(c, x, gen - 18, 25, 700); c.fillText(x, sag(i), y + 36 + n * 34); });
          });
          c.textAlign = 'left';
          c.fillStyle = R.cizgi; c.fillRect(KENAR - 16, y + boy, G - 2 * KENAR + 32, 2);
          y += boy + 2;
        }
      }
      c.fillStyle = R.soluk; c.font = `500 21px ${YAZI}`; c.fillText('Yılda iki dönem varsa üstte ikinci yarı, altta birinci yarı yazılıdır.', KENAR, y + 36);
      return altBilgi(c, y + 56);
    });
  }
  function gorselGonder(tuval, ad) {
    const P = window.AnahtarPost;
    if (!P) { api.bildir('Görsel hazırlanamadı.'); return; }
    if (dokunmatik() && P.paylasilabilir()) {
      navigator.share({ files: [P.gorselDosyasi(tuval, ad)] }).catch((e) => { if (!e || e.name !== 'AbortError') api.bildir('Paylaşım açılamadı.'); });
      return;
    }
    P.panoya(tuval).then(() => api.bildir('Görsel kopyalandı: sohbete ya da e-postaya yapıştır'))
      .catch(() => { P.indir(P.gorselDosyasi(tuval, ad)); api.bildir('Görsel indirildi.'); });
  }
  function paylasCubugu(konuBasligi, metin, tuval) {
    const gonder = (yol) => { if (window.AnahtarHizli) window.AnahtarHizli.metinGonder(yol, konuBasligi, metin()); };
    const c = el('div', 'ys-paylas');
    c.append(
      ikonlu('ys-pb kopya', 'copy', 'Kopyala', () => { if (window.AnahtarHizli) window.AnahtarHizli.alanKopyala(duz(metin()), konuBasligi); }),
      ikonlu('ys-pb wa', 'chat', 'WhatsApp', () => gonder('whatsapp')),
      ikonlu('ys-pb', 'mail', 'E-posta', () => gonder('eposta')),
      ikonlu('ys-pb gorsel', 'image', 'Görsel', () => gorselGonder(tuval(), konuBasligi)));
    return c;
  }

  // ---------------------------------------------------------------- Hızlı Bilgi'deki başlık
  function ozet() {
    const m = veriler(), g = gecerli(m, 'ucret');
    return g ? `${g.y} · net asgari ücret ${para(m.get(g.y).ucret[g.i][1])} TL` : 'Asgari ücret, SGK, kıdem, vergi dilimleri';
  }
  /* konuların şu anki değeri: { konu, ad, deger, alt } */
  function konuSatirlari() {
    const m = veriler();
    return Object.keys(KONULAR).map((konu) => {
      const g = gecerli(m, konu), K = KONULAR[konu];
      if (!g) return { konu, ad: K.kisa, deger: '—', alt: 'Henüz girilmedi' };
      const v = m.get(g.y)[konu];
      const al = konu === 'ucret' ? (x) => x[0] : konu === 'sgk' ? (x) => x[1] : konu === 'gv' ? (x) => x[0] : (x) => x;
      const o = oncekineGore(m, konu, g.y, g.i, al), d = o && o.oran !== null ? artisYaz(o.oran) : '';
      const donem = [String(g.y), donemAdi(konu, g.i, konu === 'kidem' ? 2 : g.adet)].filter(Boolean).join(' ');
      if (konu === 'ucret') return { konu, ad: K.kisa, deger: para(v[g.i][1]), birim: 'net', alt: [`Brüt ${para(v[g.i][0])}`, d].filter(Boolean).join(' · '), donem };
      if (konu === 'sgk') return { konu, ad: K.kisa, deger: para(v[g.i][1]), birim: 'tavan', alt: [`Taban ${para(v[g.i][0])}`, d].filter(Boolean).join(' · '), donem };
      if (konu === 'kidem') return { konu, ad: K.kisa, deger: para(v[g.i]), birim: 'brüt', alt: [donem, d].filter(Boolean).join(' · '), donem };
      return { konu, ad: K.kisa, deger: tam(v[0]), birim: '%15 sınırı', alt: [`${g.y} tarifesi · %15 – %40`, d].filter(Boolean).join(' · '), donem };
    });
  }
  function hizliIcerik() {
    const liste = el('div', 'ys-satirlar');
    for (const s of konuSatirlari()) {
      const b = dugme('ys-satir', null, () => ac(s.konu));
      b.dataset.konu = s.konu;
      const t = el('span', 'ys-satir-t'); t.append(el('b', '', s.ad), el('small', '', s.alt));
      const v = el('span', 'ys-satir-v'); v.append(el('b', '', s.deger), el('small', '', s.birim ? `TL · ${s.birim}` : ''));
      const ok = el('span', 'ys-satir-ok'); ok.appendChild(simge('chevron'));
      b.append(el('span', 'ys-satir-s', KONULAR[s.konu].simge), t, v, ok);
      liste.appendChild(b);
    }
    const eylem = el('div', 'ys-eylem');
    eylem.append(ikonlu('ys-ana', 'liste', 'Tüm yıllar tablosu', () => ac()), ikonlu('ys-ikinci', 'edit', 'Güncelle', () => guncelleAc()));
    const parcalar = [liste, eylem];
    const m = veriler(), s = simdi();
    if (!m.has(s.y) || !m.get(s.y).ucret) parcalar.unshift(el('p', 'ys-uyari', `${s.y} rakamları henüz girilmedi: “Güncelle” ile ekleyebilirsin.`));
    return parcalar;
  }

  // ---------------------------------------------------------------- tablo: konular alt alta, yıllar üstte
  function tabloGruplari(m) {
    const donemli = (konu, al, yaz) => (y) => {
      const v = m.get(y) && m.get(y)[konu];
      if (!v) return [];
      return v.map((x) => yaz(al(x))).reverse(); // iki dönemde yeni olan üstte
    };
    return [
      { konu: 'ucret', ad: 'Asgari ücret (aylık)', satirlar: [{ ad: 'Brüt', al: (x) => x[0], hucre: donemli('ucret', (x) => x[0], para) }, { ad: 'Net', al: (x) => x[1], hucre: donemli('ucret', (x) => x[1], para) }] },
      { konu: 'sgk', ad: 'SGK prime esas kazanç (aylık)', satirlar: [{ ad: 'Taban', al: (x) => x[0], hucre: donemli('sgk', (x) => x[0], para) }, { ad: 'Tavan', al: (x) => x[1], hucre: donemli('sgk', (x) => x[1], para) }] },
      { konu: 'kidem', ad: 'Kıdem tazminatı tavanı', satirlar: [{ ad: 'Brüt tavan', al: (x) => x, hucre: donemli('kidem', (x) => x, para) }] },
      { konu: 'gv', ad: 'Gelir vergisi · ücret (yıllık sınır)', satirlar: [0, 1, 2, 3].map((n) => ({ ad: `%${ORANLAR[n]} dilimi`, al: (g) => dilimler(g, true)[n].ust, hucre: (y) => { const v = m.get(y) && m.get(y).gv; return v ? [tam(dilimler(v, true)[n].ust)] : []; } })) },
    ];
  }
  function tabloCiz(m) {
    const kok = el('div', 'ys-ic');
    const l = yillar(m), s = simdi();
    if (!m.has(s.y)) kok.appendChild(el('p', 'ys-uyari', `${s.y} rakamları henüz girilmedi: “Güncelle” ile ekleyebilirsin.`));
    kok.appendChild(el('p', 'ys-ipucu', 'Konuya dokun: döküm, yıllara göre değişim ve paylaşım açılır. Tabloyu yana kaydır.'));
    const kap = el('div', 'ys-tablo-kap');
    const t = el('table', 'ys-tablo');
    const bas = el('thead'), br = el('tr');
    br.appendChild(el('th', '', ''));
    for (const y of l) { const h = el('th', y === s.y ? 'simdi' : '', String(y)); h.scope = 'col'; br.appendChild(h); }
    bas.appendChild(br);
    const govde = el('tbody');
    for (const g of tabloGruplari(m)) {
      const gr = el('tr', 'ys-grup'), h = el('th'); h.colSpan = l.length + 1; h.scope = 'colgroup';
      const b = dugme('ys-grup-d', null, () => ac(g.konu)); b.dataset.konu = g.konu;
      b.append(el('span', '', `${KONULAR[g.konu].simge} ${g.ad}`), simge('chevron'));
      h.appendChild(b); gr.appendChild(h); govde.appendChild(gr);
      for (const satir of g.satirlar) {
        const r = el('tr'), k = el('th', '', satir.ad); k.scope = 'row'; r.appendChild(k);
        for (const y of l) {
          const hucre = satir.hucre(y), td = el('td', y === s.y ? 'simdi' : '');
          const v = m.get(y) && m.get(y)[g.konu];
          if (!hucre.length) td.appendChild(el('span', 'ys-yok', '—'));
          else {
            hucre.forEach((x, i) => td.appendChild(el('span', i ? 'ys-eski' : 'ys-deger', x)));
            const i = g.konu === 'gv' ? 0 : v.length - 1, o = oncekineGore(m, g.konu, y, i, satir.al);
            if (o && o.oran !== null) td.appendChild(el('span', 'ys-artis', artisYaz(o.oran)));
            if (m.get(y).elle.has(g.konu)) { td.classList.add('elle'); td.title = 'Elle güncellendi'; }
          }
          td.addEventListener('click', () => { D.yil = y; ac(g.konu, y); });
          r.appendChild(td);
        }
        govde.appendChild(r);
      }
    }
    t.append(bas, govde); kap.appendChild(t); kok.appendChild(kap);
    kok.appendChild(el('p', 'ys-not', 'Yılda iki dönem olan hücrede üstte ikinci yarı (Temmuz–Aralık), altta birinci yarı yazılıdır. Artış bir önceki döneme göredir. Altın nokta: elle güncellenen rakam.'));
    kok.append(paylasCubugu('Yasal rakamlar', () => tabloMetni(veriler()), () => tabloTuvali(veriler())),
      ikonlu('ys-ikinci genis', 'edit', 'Güncelle', () => guncelleAc()), kaynaklar());
    return kok;
  }
  /* "2027 için henüz açıklanmayanlar: …. " (elle yazılanlar düşülür) */
  function bekleyenYazi(yil) {
    const m = veriler(), l = Object.entries(BEKLEYEN).filter(([y]) => !yil || Number(y) === yil).map(([y, liste]) => {
      const v = m.get(Number(y)) || {}, kalan = liste.filter((ad) => !(/^Kıdem/.test(ad) ? v.kidem : v.gv));
      return kalan.length ? `${y} için henüz açıklanmayanlar: ${kalan.map((x) => x.replace(/ \(.*\)$/, '').toLocaleLowerCase('tr-TR')).join(', ')}. ` : '';
    });
    return l.join('');
  }
  function kaynaklar() {
    const k = el('div', 'ys-alt');
    k.appendChild(el('p', 'ys-not', `Hazır rakamlar ${GUNCEL} tarihinde derlendi. ${bekleyenYazi()}Çoğunlukla ikincil kaynaklardan alındı: ${SON_NOT}`));
    const d = el('details', 'ys-kaynak'), u = el('ul');
    d.appendChild(el('summary', '', 'Kaynaklar'));
    for (const [ad, url] of KAYNAK) {
      const li = el('li'), a = el('a', '', ad);
      a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      li.appendChild(a); u.appendChild(li);
    }
    d.appendChild(u); k.appendChild(d);
    return k;
  }

  // ---------------------------------------------------------------- konu ayrıntısı
  function secenekler(ad, liste, deger, fn, sinif) {
    const k = el('div', sinif || 'ys-seg');
    k.setAttribute('role', 'group'); k.setAttribute('aria-label', ad);
    for (const [v, yazi] of liste) {
      const b = dugme(v === deger ? 'on' : '', yazi, () => fn(v));
      b.dataset.secenek = String(v); b.setAttribute('aria-pressed', String(v === deger));
      k.appendChild(b);
    }
    return k;
  }
  function konuCiz(m) {
    const kok = el('div', 'ys-ic'), konu = D.konu;
    const l = yillar(m).filter((y) => m.get(y)[konu]);
    kok.appendChild(secenekler('Konu', Object.entries(KONULAR).map(([k, v]) => [k, v.kisa]), konu, (k) => { D.konu = k; ciz(true); }, 'ys-konular'));
    if (!l.length) { kok.appendChild(el('p', 'ys-uyari', 'Bu konuda henüz rakam yok.')); return kok; }
    if (!l.includes(D.yil)) { const g = gecerli(m, konu); D.yil = g.y; D.yari = g.i; }
    const v = m.get(D.yil), adet = konu === 'gv' ? 1 : v[konu].length;
    D.yari = Math.min(D.yari, adet - 1);
    kok.appendChild(secenekler('Yıl', l.map((y) => [y, String(y)]), D.yil, (y) => { D.yil = y; const s = simdi(); D.yari = y === s.y ? s.h : 1; ciz(); }, 'ys-yillar'));
    if (adet > 1) kok.appendChild(secenekler('Dönem', YARI.map((a, i) => [i, a]), D.yari, (i) => { D.yari = i; ciz(); }));
    const o = konuOzeti(m, konu, D.yil, D.yari);
    // büyük rakam
    const hero = el('section', 'ys-hero');
    hero.append(el('small', '', o.buyuk[0]), el('b', '', o.buyuk[1]));
    if (o.buyuk[2]) hero.appendChild(el('span', '', o.buyuk[2]));
    if (suAnMi(konu, D.yil, D.yari, adet)) hero.appendChild(el('em', '', 'Şu an geçerli'));
    else if (v.elle.has(konu)) hero.appendChild(el('em', '', 'Elle güncellendi'));
    kok.appendChild(hero);
    if (konu === 'gv') kok.appendChild(secenekler('Gelir türü', [[true, 'Ücret'], [false, 'Ücret dışı']], D.gvUcret, (x) => { D.gvUcret = x; ciz(); }));
    for (const b of o.bolumler) {
      const k = el('section', 'ys-kutu');
      k.appendChild(el('h3', '', b.ad));
      const dl = el('dl', 'ys-dokum');
      for (const [ad, deger, kalin] of b.satirlar) {
        const s = el('div', kalin ? 'toplam' : '');
        const dt = el('dt', '', ad), dd = el('dd', '', deger);
        s.append(dt, dd);
        s.addEventListener('click', () => { if (window.AnahtarHizli) window.AnahtarHizli.alanKopyala(konu === 'gv' ? `${ad}: ${deger}` : deger.replace(/^[−+]/, ''), konu === 'gv' ? 'Dilim' : ad); });
        s.title = 'Dokun, kopyala';
        dl.appendChild(s);
      }
      k.appendChild(dl);
      if (konu === 'gv') {
        const x = dilimler(v.gv, D.gvUcret).filter((d) => d.once);
        k.appendChild(el('p', 'ys-not', `Her oran yalnızca kendi dilimine giren tutara uygulanır. Alt dilimlerin toplam vergisi: ${x.map((d) => `${tam(d.alt)} TL’de ${tam(d.once)}`).join(' · ')} TL.`));
      }
      if (konu === 'ucret' && v.agi && b.ad === 'Brütten nete') k.appendChild(el('p', 'ys-not', 'Net: bekâr ve çocuksuz çalışan için, asgari geçim indirimi (AGİ) dahil.'));
      kok.appendChild(k);
    }
    // yıllara göre değişim
    const g = el('section', 'ys-kutu');
    g.appendChild(el('h3', '', 'Yıllara göre değişim'));
    if (konu === 'ucret') g.appendChild(secenekler('Ölçü', [['net', 'Net'], ['brut', 'Brüt']], D.olcu.ucret, (x) => { D.olcu.ucret = x; ciz(); }));
    if (konu === 'sgk') g.appendChild(secenekler('Ölçü', [['tavan', 'Tavan'], ['taban', 'Taban']], D.olcu.sgk, (x) => { D.olcu.sgk = x; ciz(); }));
    if (konu === 'gv') g.appendChild(secenekler('Dilim', [0, 1, 2, 3].map((n) => [n, `%${ORANLAR[n]}`]), D.olcu.gv, (x) => { D.olcu.gv = x; ciz(); }));
    g.appendChild(el('p', 'ys-cubuk-ad', `${o.cubuklar.ad} (TL) · yanında bir önceki döneme göre artış`));
    const liste = o.cubuklar.satirlar, enBuyuk = Math.max(...liste.map((d) => d.deger));
    const cubuklar = el('ol', 'ys-cubuklar');
    for (let n = liste.length - 1; n >= 0; n--) {
      const d = liste[n], a = n ? artis(d.deger, liste[n - 1].deger) : null;
      d.secili = d.y === D.yil && (konu === 'gv' || d.i === D.yari);
      const li = el('li');
      const b = dugme('ys-cubuk' + (d.secili ? ' on' : ''), null, () => { D.yil = d.y; D.yari = d.i; ciz(); });
      const ad = donemEtiketi(d.y, konu, d.i, d.adet);
      b.title = `${ad}: ${d.yazi} TL${a === null ? '' : ` (${artisYaz(a)})`}`;
      const iz = el('span', 'ys-iz'), dolu = el('i'); dolu.style.width = `${Math.max(1.5, (100 * d.deger) / enBuyuk)}%`; iz.appendChild(dolu);
      b.append(el('span', 'ys-cubuk-y', ad), iz, el('span', 'ys-cubuk-v', d.yazi), el('span', 'ys-cubuk-a', a === null ? '' : artisYaz(a)));
      li.appendChild(b); cubuklar.appendChild(li);
    }
    g.appendChild(cubuklar);
    if (konu === 'ucret') g.appendChild(el('p', 'ys-not', '2020–2021 neti bekâr çalışan için, asgari geçim indirimi dahildir.'));
    kok.appendChild(g);
    kok.append(paylasCubugu(o.baslik, () => konuMetni(konuOzeti(veriler(), D.konu, D.yil, D.yari)), () => {
      const taze = konuOzeti(veriler(), D.konu, D.yil, D.yari);
      for (const d of taze.cubuklar.satirlar) d.secili = d.y === D.yil && (D.konu === 'gv' || d.i === D.yari);
      return konuTuvali(taze);
    }), ikonlu('ys-ikinci genis', 'edit', `${D.yil} rakamlarını güncelle`, () => guncelleAc(D.yil)), kaynaklar());
    return kok;
  }

  // ---------------------------------------------------------------- Güncelle formu
  const ALANLAR = {
    ub1: 'Asgari ücret · brüt', un1: 'Asgari ücret · net', ub2: 'Asgari ücret · brüt (Temmuz)', un2: 'Asgari ücret · net (Temmuz)',
    st1: 'SGK taban', sv1: 'SGK tavan', st2: 'SGK taban (Temmuz)', sv2: 'SGK tavan (Temmuz)',
    k1: 'Kıdem tavanı · Ocak–Haziran', k2: 'Kıdem tavanı · Temmuz–Aralık',
    g1: '%15 dilimi üst sınırı', g2: '%20 dilimi üst sınırı', g3u: '%27 dilimi üst sınırı · ücret', g3d: '%27 dilimi üst sınırı · ücret dışı', g4: '%35 dilimi üst sınırı',
    isv: 'SGK işveren payı (%)', iss: 'İşsizlik işveren payı (%)',
  };
  /* yıl verisinden form yazıları */
  function formDegerleri(v) {
    const f = {};
    const yaz = (k, n) => { f[k] = pozitif(n) ? esnek(n) : ''; };
    const u = v && v.ucret, s = v && v.sgk, k = v && v.kidem, g = v && v.gv;
    yaz('ub1', u && u[0][0]); yaz('un1', u && u[0][1]); yaz('ub2', u && u[1] && u[1][0]); yaz('un2', u && u[1] && u[1][1]);
    yaz('st1', s && s[0][0]); yaz('sv1', s && s[0][1]); yaz('st2', s && s[1] && s[1][0]); yaz('sv2', s && s[1] && s[1][1]);
    yaz('k1', k && k[0]); yaz('k2', k && k[1]);
    yaz('g1', g && g[0]); yaz('g2', g && g[1]); yaz('g3d', g && g[2]); yaz('g3u', g && g[3]); yaz('g4', g && g[4]);
    f.isv = v && pozitif(v.isv) ? oranYaz(v.isv) : ''; f.iss = v && pozitif(v.iss) ? oranYaz(v.iss) : '';
    return f;
  }
  function formKur(y) {
    const m = veriler(), v = m.get(y);
    const son = yillar(m).find((x) => x < y && pozitif(m.get(x).isv)) || yillar(m).find((x) => pozitif(m.get(x).isv));
    const f = formDegerleri(v);
    if (!v && son) { f.isv = oranYaz(m.get(son).isv); f.iss = oranYaz(m.get(son).iss); }
    D.form = { y, f, iki: !!(v && ((v.ucret && v.ucret.length > 1) || (v.sgk && v.sgk.length > 1))), oto: new Set(), hata: '', silOnay: 0 };
  }
  function guncelleAc(y) {
    if (!api || !api.acik()) return;
    /* yıl verilmezse: bu yılın rakamları yoksa bu yıl; aralıkta gelecek yıl (yeni rakamlar o ay açıklanır) */
    const m = veriler(), s = simdi();
    formKur(y || (m.has(s.y) && new Date().getMonth() === 11 ? yillar(m)[0] + (yillar(m)[0] > s.y ? 0 : 1) : s.y));
    D.onceki = D.gorunum === 'form' ? D.onceki : $('dlg-yasal').open ? D.gorunum : null;
    D.gorunum = 'form';
    ciz(true);
    goster();
  }
  function girdi(k, ipucu) {
    const f = D.form;
    const l = el('label', 'ys-alan');
    l.appendChild(el('span', '', ALANLAR[k]));
    const i = el('input'); i.type = 'text'; i.inputMode = 'decimal'; i.autocomplete = 'off'; i.id = `ys-f-${k}`;
    i.value = f.f[k] || ''; i.placeholder = ipucu || '';
    if (f.oto.has(k)) l.classList.add('oto');
    i.addEventListener('input', () => { f.f[k] = i.value; f.oto.delete(k); l.classList.remove('oto'); f.hata = ''; const h = $('ys-hata'); if (h) h.textContent = ''; });
    i.addEventListener('change', () => doldur(k));
    l.appendChild(i);
    return l;
  }
  /* boş kalan ilgili alanlar kendiliğinden hesaplanır; sarı çerçeveli olanları kontrol et */
  function doldur(k) {
    const f = D.form, n = sayiOku(f.f[k]);
    if (!pozitif(n)) return;
    const koy = (alan, deger) => {
      if (f.f[alan] && !f.oto.has(alan)) return;
      f.f[alan] = esnek(yuvarla(deger)); f.oto.add(alan);
      const i = $(`ys-f-${alan}`);
      if (i) { i.value = f.f[alan]; i.parentElement.classList.add('oto'); }
    };
    const m = /^ub([12])$/.exec(k);
    if (m) { koy(`un${m[1]}`, n * 0.85); koy(`st${m[1]}`, n); koy(`sv${m[1]}`, n * 9); }
    const t = /^st([12])$/.exec(k);
    if (t) koy(`sv${t[1]}`, n * 9);
  }
  /* formdan yıl verisi; hata varsa metin döner */
  function formOku() {
    const f = D.form, sayi = {};
    for (const k of Object.keys(ALANLAR)) {
      if (!f.iki && /^(ub2|un2|st2|sv2)$/.test(k)) continue;
      const s = sayiOku(f.f[k]);
      if (Number.isNaN(s)) return `“${ALANLAR[k]}” sayı olarak okunamadı.`;
      sayi[k] = s;
    }
    const v = {};
    const cift = (alan, a1, b1, a2, b2, kural, hata) => {
      const l = [];
      for (const [a, b, n] of [[a1, b1, 1], [a2, b2, 2]]) {
        const x = sayi[a], y = sayi[b];
        if (!x && !y) continue;
        if (!x || !y) return `“${ALANLAR[x ? b : a]}” alanını da yaz.`;
        if (!kural(x, y)) return hata;
        if (n === 2 && !l.length) return `Önce ${ALANLAR[a1].split(' · ')[0].toLocaleLowerCase('tr')} için ilk dönemi yaz.`;
        l.push([x, y]);
      }
      if (l.length) v[alan] = l;
      return '';
    };
    let h = cift('ucret', 'ub1', 'un1', 'ub2', 'un2', (b, n) => n <= b, 'Net ücret brütten büyük olamaz.')
      || cift('sgk', 'st1', 'sv1', 'st2', 'sv2', (t, tv) => tv >= t, 'SGK tavanı tabandan küçük olamaz.');
    if (h) return h;
    if (sayi.k1 || sayi.k2) {
      if (!sayi.k1) return 'Kıdem tavanında önce Ocak–Haziran rakamını yaz.';
      v.kidem = [sayi.k1, sayi.k2].filter(Boolean);
    }
    const g = ['g1', 'g2', 'g3d', 'g3u', 'g4'].map((k) => sayi[k]);
    if (g.some(Boolean)) {
      if (!g.every(Boolean)) return 'Gelir vergisi dilimlerinin beş sınırını da yaz.';
      const [a, b, disi, uc, d] = g;
      if (!(a < b && b < disi && b < uc && disi < d && uc < d)) return 'Dilim sınırları küçükten büyüğe olmalı.';
      v.gv = g;
    }
    if (sayi.isv) v.isv = sayi.isv;
    if (sayi.iss) v.iss = sayi.iss;
    if (!v.ucret && !v.sgk && !v.kidem && !v.gv) return 'Kaydedilecek rakam yok.';
    return v;
  }
  async function kaydet() {
    const f = D.form, v = formOku();
    if (typeof v === 'string') { f.hata = v; const h = $('ys-hata'); if (h) { h.textContent = v; h.scrollIntoView({ block: 'nearest' }); } return; }
    /* yalnızca hazır rakamlardan farklı olan konular saklanır; işveren primi asgari ücretsiz anlamsızdır */
    const hazir = HAZIR[f.y] || {}, fark = {};
    for (const [alan, deger] of Object.entries(v)) if (JSON.stringify(hazir[alan]) !== JSON.stringify(deger)) fark[alan] = deger;
    if (!v.ucret) { delete fark.isv; delete fark.iss; }
    if (!Object.keys(fark).length) {
      if (kayitlar().some((k) => k.y === f.y)) await api.sil(ON + f.y);
      api.bildir('Rakamlar hazır hâliyle aynı.');
    } else {
      await api.yaz({ id: ON + f.y, title: `Yasal rakamlar ${f.y}`, notes: JSON.stringify({ ys: 1, y: f.y, v: fark, t: Date.now() }) });
      api.bildir(`${f.y} rakamları kaydedildi`);
    }
    const konu = ['ucret', 'sgk', 'kidem', 'gv'].find((k) => fark[k]) || ['ucret', 'sgk', 'kidem', 'gv'].find((k) => v[k]);
    D.form = null; D.konu = konu; D.yil = f.y; D.yari = konu === 'gv' ? 0 : v[konu].length - 1;
    D.gorunum = 'konu';
    ciz(true);
  }
  function formCiz() {
    const f = D.form, m = veriler();
    const kok = el('form', 'ys-ic ys-form');
    kok.noValidate = true;
    kok.addEventListener('submit', (e) => { e.preventDefault(); kaydet(); });
    const l = yillar(m), yeni = l[0] + 1;
    const secim = [...new Set([yeni, f.y, ...l])].sort((a, b) => b - a);
    kok.appendChild(secenekler('Yıl', secim.map((y) => [y, m.has(y) ? String(y) : `＋ ${y}`]), f.y, (y) => { formKur(y); ciz(); }, 'ys-yillar'));
    if (BEKLEYEN[f.y]) {
      const v = m.get(f.y) || {}, kalan = BEKLEYEN[f.y].filter((ad) => !(/^Kıdem/.test(ad) ? v.kidem : v.gv));
      if (kalan.length) {
        const b = el('div', 'ys-bekleyen');
        b.appendChild(el('b', '', `Hazır rakamlar ${GUNCEL} tarihinde kontrol edildi. ${f.y} için henüz açıklanmayanlar:`));
        const u = el('ul'); kalan.forEach((x) => u.appendChild(el('li', '', x))); b.appendChild(u);
        kok.appendChild(b);
      }
    }
    kok.appendChild(el('p', 'ys-ipucu', 'Yeni rakamlar açıklanınca buraya yaz; bildiklerin yeter, boş bıraktıkların değişmez. Brütü yazınca net, taban ve tavan kendiliğinden hesaplanır (sarı çerçeveliler): kontrol et.'));
    const sor = ikonlu('ys-sor', 'sor', 'Güncel rakamları Claude’a sor', () => {
      if (window.AnahtarSor) window.AnahtarSor.ac(`Türkiye ${f.y} yılı yasal rakamları: asgari ücret brüt ve net, SGK prime esas kazanç taban ve tavanı, kıdem tazminatı tavanı, gelir vergisi dilimleri (ücret ve ücret dışı gelirler), işveren SGK ve işsizlik prim oranları. Resmî kaynaklarıyla birlikte yaz; henüz açıklanmayanları belirt.`);
    });
    kok.appendChild(sor);
    const bolum = (ad, ...alanlar) => { const s = el('fieldset', 'ys-fs'); s.appendChild(el('legend', '', ad)); const izgara = el('div', 'ys-izgara'); izgara.append(...alanlar); s.appendChild(izgara); return s; };
    const iki = el('label', 'ys-iki');
    const kutu = el('input'); kutu.type = 'checkbox'; kutu.checked = f.iki; kutu.id = 'ys-f-iki';
    kutu.addEventListener('change', () => { f.iki = kutu.checked; ciz(); });
    iki.append(kutu, el('span', '', 'Yıl ortasında (Temmuz) yeni asgari ücret açıklandı'));
    kok.appendChild(iki);
    kok.appendChild(bolum(f.iki ? 'Asgari ücret · aylık (üstte Ocak, altta Temmuz)' : 'Asgari ücret · aylık', girdi('ub1', 'ör. 33.030'), girdi('un1', 'ör. 28.075,50'), ...(f.iki ? [girdi('ub2'), girdi('un2')] : [])));
    kok.appendChild(bolum('SGK prime esas kazanç · aylık', girdi('st1'), girdi('sv1'), ...(f.iki ? [girdi('st2'), girdi('sv2')] : [])));
    kok.appendChild(bolum('Kıdem tazminatı tavanı · brüt', girdi('k1'), girdi('k2', 'açıklanınca')));
    kok.appendChild(bolum('Gelir vergisi · yıllık matrah sınırları', girdi('g1'), girdi('g2'), girdi('g3u'), girdi('g3d'), girdi('g4')));
    kok.appendChild(bolum('İşveren primleri (maliyet hesabı için)', girdi('isv', 'ör. 21,75'), girdi('iss', 'ör. 2')));
    const hata = el('p', 'error', f.hata); hata.id = 'ys-hata'; hata.setAttribute('role', 'alert');
    kok.appendChild(hata);
    const alt = el('div', 'ys-eylem');
    const k = el('button', 'ys-ana'); k.type = 'submit'; k.id = 'ys-kaydet'; k.append(simge('check'), el('span', '', `${f.y} rakamlarını kaydet`));
    alt.appendChild(k);
    if (kayitlar().some((x) => x.y === f.y)) {
      const sil = ikonlu('ys-ikinci sil', 'x', HAZIR[f.y] ? 'Hazır rakamlara dön' : 'Bu yılı sil', async () => {
        if (Date.now() - f.silOnay > 5000) { f.silOnay = Date.now(); sil.querySelector('span').textContent = HAZIR[f.y] ? 'Değişikliklerim silinsin, eminim' : 'Silinsin, eminim'; return; }
        await api.sil(ON + f.y);
        api.bildir(HAZIR[f.y] ? 'Hazır rakamlara dönüldü' : `${f.y} silindi`);
        D.form = null; D.gorunum = 'tablo'; ciz(true);
      });
      alt.appendChild(sil);
    }
    kok.appendChild(alt);
    return kok;
  }

  // ---------------------------------------------------------------- pencere
  function ciz(basa) {
    const dlg = $('dlg-yasal');
    if (!dlg || !api || !api.acik()) return;
    const govde = $('ys-govde'), m = veriler();
    const form = D.gorunum === 'form' && D.form;
    $('ys-ust').textContent = form ? 'Güncelle' : 'Yasal Rakamlar';
    $('ys-baslik').textContent = form ? `${D.form.y} rakamları` : D.gorunum === 'konu' ? KONULAR[D.konu].ad : 'Yıllara göre';
    $('ys-geri').hidden = D.gorunum === 'tablo';
    dlg.dataset.gorunum = D.gorunum;
    const acik = !!govde.querySelector('.ys-kaynak[open]');
    const kayma = govde.querySelector('.ys-tablo-kap'), yana = kayma ? kayma.scrollLeft : 0;
    const eski = {};
    govde.querySelectorAll('.ys-konular, .ys-yillar').forEach((k) => { eski[k.className] = k.scrollLeft; });
    govde.replaceChildren(form ? formCiz() : D.gorunum === 'konu' ? konuCiz(m) : tabloCiz(m));
    if (acik) { const d = govde.querySelector('.ys-kaynak'); if (d) d.open = true; }
    if (basa) dlg.scrollTop = 0;
    else {
      const t = govde.querySelector('.ys-tablo-kap'); if (t) t.scrollLeft = yana;
      govde.querySelectorAll('.ys-konular, .ys-yillar').forEach((k) => { if (eski[k.className] !== undefined) k.scrollLeft = eski[k.className]; });
    }
    /* seçili konu ve yıl çipi görünür kalsın */
    govde.querySelectorAll('.ys-konular .on, .ys-yillar .on').forEach((b) => {
      const k = b.parentElement, a = b.offsetLeft - k.offsetLeft;
      if (a < k.scrollLeft || a + b.offsetWidth > k.scrollLeft + k.clientWidth) k.scrollLeft = a - (k.clientWidth - b.offsetWidth) / 2;
    });
  }
  function goster() {
    const dlg = $('dlg-yasal');
    if (!dlg.open) dlg.showModal();
  }
  /* konu verilmezse tablo açılır */
  function ac(konu, yil) {
    if (!api || !api.acik()) return;
    const m = veriler();
    if (konu && KONULAR[konu]) {
      const g = gecerli(m, konu);
      D.konu = konu; D.gorunum = 'konu';
      if (yil && m.get(yil) && m.get(yil)[konu]) { D.yil = yil; D.yari = konu === 'gv' ? 0 : m.get(yil)[konu].length - 1; } else if (g) { D.yil = g.y; D.yari = g.i; }
    } else D.gorunum = 'tablo';
    D.form = null;
    ciz(true);
    goster();
    $('dlg-yasal').scrollTop = 0;
  }
  function geri() {
    if (D.gorunum === 'form') {
      D.form = null;
      if (!D.onceki) { $('dlg-yasal').close(); return; }
      D.gorunum = D.onceki; ciz(true); return;
    }
    D.gorunum = 'tablo'; ciz(true);
  }

  // ---------------------------------------------------------------- Şirketsel: Excel çıktısı
  /* bütün yıllar, yeniden eskiye; iki dönemli yıllar iki satır. Tek dönemli ücret ve SGK bütün yıl geçerlidir. */
  function disaAktar() {
    const m = veriler(), satirlar = [];
    const bos = (x) => (x === undefined || x === null ? '' : x);
    for (const y of yillar(m)) {
      const v = m.get(y), adet = Math.max(v.ucret ? v.ucret.length : 0, v.sgk ? v.sgk.length : 0, v.kidem ? 2 : 0, 1);
      for (let i = 0; i < adet; i++) {
        const ucret = v.ucret ? v.ucret[donemNo(v.ucret, i)] : [], sgk = v.sgk ? v.sgk[donemNo(v.sgk, i)] : [];
        satirlar.push([String(y), adet > 1 ? YARI[i] : 'Tüm yıl', bos(ucret[0]), bos(ucret[1]), bos(sgk[0]), bos(sgk[1]), bos(v.kidem && v.kidem[i]),
          ...[0, 1, 2, 3, 4].map((n) => bos(v.gv && v.gv[n])), v.elle.size ? 'Elle güncellendi' : '']);
      }
    }
    return {
      basliklar: ['Yıl', 'Dönem', 'Asgari ücret brüt', 'Asgari ücret net', 'SGK taban', 'SGK tavan', 'Kıdem tavanı (brüt)',
        'Vergi %15 üst sınır', 'Vergi %20 üst sınır', 'Vergi %27 üst sınır (ücret dışı)', 'Vergi %27 üst sınır (ücret)', 'Vergi %35 üst sınır', 'Not'],
      satirlar,
    };
  }

  // ---------------------------------------------------------------- bağlantı
  function temizle() {
    D.form = null; D.gorunum = 'tablo';
    const g = $('ys-govde'); if (g) g.replaceChildren();
  }
  function baslat(verilen) {
    if (api) return;
    api = verilen;
    $('ys-geri').addEventListener('click', geri);
    $('dlg-yasal').addEventListener('close', () => { if ($('dlg-yasal').open) return; D.form = null; D.gorunum = 'tablo'; D.onceki = null; $('ys-govde').replaceChildren(); });
    $('dlg-yasal').addEventListener('click', () => api.dokun());
  }
  /* uygulama verisi değişince açık pencere yenilenir; yazılmakta olan form olduğu gibi kalır */
  function yenile() {
    const dlg = $('dlg-yasal');
    if (dlg && dlg.open && D.gorunum !== 'form') ciz();
  }

  window.AnahtarYasal = Object.freeze({ baslat, ciz: yenile, temizle, ac, guncelle: guncelleAc, ozet, hizliIcerik, konuSatirlari: () => konuSatirlari(), disaAktar });
})();
