/* Soyağacı (v41): Bayat damgasına dokununca büyük bir pencerede açılır.
   · Kişiler şifreli kayıtlardır ("hb-sy-…"); fotoğraflar küçültülüp kaydın içinde saklanır, öbür cihazlara da gelir.
   · Ağaç üç boyutludur: ortada bakılan kişi, altında anne babası ve ataları (kökler), üstünde çocukları ve torunları
     (dallar). Kardeşler, amcalar, kuzenler dışarı doğru ayrı dallar olur. Sürüklenince döner, yakınlaşınca fotoğraflar
     ve adlar belirir. Bilgi girildikçe ağaç yapraklanır.
   · Zemin Şambayat (Besni, Adıyaman) çevresinin gerçek yükseklik haritasıdır: 20 km × 20 km, 27 × 27 nokta
     (Open-Meteo yükseklik servisi, Copernicus DEM GLO-90). Yükseklikler görünsün diye üç kat abartılır.
   Hiçbir kişi adı bu dosyada yazılı değildir; hepsi kullanıcının girdiği şifreli kayıtlardan gelir. */
window.AnahtarSoy = (() => {
  'use strict';
  const ON = 'hb-sy-';
  const $ = (id) => document.getElementById(id);
  const el = (etiket, sinif, metin) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (metin != null) e.textContent = metin; return e; };
  const dugme = (sinif, metin, is) => { const b = el('button', sinif, metin); b.type = 'button'; b.addEventListener('click', is); return b; };
  const sinirla = (x, a, b) => Math.min(b, Math.max(a, x));
  const str = (x) => (typeof x === 'string' ? x.trim().slice(0, 120) : '');
  let api = null;

  // ---------------------------------------------------------------- zemin: Şambayat çevresi
  const IZGARA = 27, HUCRE = 34, ABARTI = 3; // 27 × 27 nokta; bir hücre ≈ 770 m
  /* kuzeyden güneye satır satır, batıdan doğuya metre; ortadaki nokta Şambayat (37,68441° K · 38,04676° D) */
  const YUKSEKLIK = '776,772,725,675,637,624,668,723,712,744,677,724,668,694,766,666,588,668,718,805,820,810,785,754,750,724,747,698,662,623,568,565,610,675,655,683,716,618,702,651,747,744,636,579,657,731,807,792,786,767,748,725,731,728,582,590,669,707,582,559,646,613,584,642,590,618,614,629,646,645,574,659,787,793,784,758,759,737,721,724,701,927,935,840,858,770,739,561,571,546,565,668,632,602,724,717,576,597,740,788,773,763,758,746,737,726,684,683,909,877,871,932,1028,1024,970,922,674,541,579,640,602,697,697,555,697,784,769,757,749,750,732,735,724,684,668,870,889,937,820,873,913,886,929,858,704,535,572,606,666,574,582,624,766,751,736,736,734,745,699,706,684,659,727,753,784,889,777,785,799,818,838,754,679,558,585,598,539,708,722,742,706,723,743,703,711,696,687,672,650,700,782,697,766,807,751,777,831,808,851,766,526,565,534,671,667,680,730,699,709,716,693,693,684,668,667,653,641,660,668,666,754,777,735,765,816,824,892,643,521,530,619,585,568,600,568,694,697,690,675,683,659,668,661,620,598,612,658,660,802,781,733,784,804,814,818,597,520,510,553,560,556,582,706,687,674,669,676,668,662,657,649,646,589,601,601,652,719,715,709,723,754,772,779,628,549,530,499,500,592,703,692,661,664,666,664,649,647,699,777,722,593,588,618,636,686,761,688,734,686,697,700,692,602,597,522,581,640,669,669,652,656,655,647,647,777,731,654,620,611,586,583,648,744,710,677,668,658,660,671,659,563,493,527,598,638,660,647,647,647,642,612,788,697,665,666,622,554,560,573,752,705,721,686,652,654,645,642,553,487,521,590,621,656,656,647,647,647,638,837,795,738,773,781,614,583,536,602,605,704,670,678,631,596,617,593,538,481,554,652,640,644,637,628,662,671,792,860,812,778,765,743,748,709,528,567,646,664,666,672,634,581,558,590,511,547,655,645,625,642,619,652,666,844,805,773,756,742,730,738,731,575,519,538,639,610,653,664,633,567,512,521,480,628,649,634,630,633,608,626,807,767,727,721,708,711,704,719,729,637,609,527,622,584,623,644,628,607,509,510,623,638,631,623,607,618,577,734,725,708,691,687,688,678,702,712,680,626,584,522,545,545,618,625,586,530,470,515,607,608,623,622,592,602,712,688,705,695,690,682,657,679,685,717,646,649,598,616,514,607,585,610,493,464,512,589,597,620,614,607,599,692,668,670,674,644,666,651,652,685,686,699,689,653,680,573,539,594,605,531,470,506,553,601,615,599,611,610,663,646,654,648,622,664,643,636,660,651,678,668,666,634,564,476,522,573,527,462,484,557,594,603,602,611,601,636,607,594,587,605,589,625,629,633,665,661,687,653,650,606,542,469,506,515,456,486,540,587,597,606,598,583,684,682,686,686,637,658,568,561,598,606,670,666,674,632,638,581,524,470,495,454,471,527,590,601,605,568,578,724,667,643,649,652,657,649,676,716,569,570,565,615,637,621,616,593,556,474,452,471,506,564,594,597,586,538,656,629,624,633,636,638,659,705,655,634,609,551,613,622,612,615,606,581,521,445,471,521,562,590,585,587,512,617,614,615,622,627,626,641,641,630,627,623,531,583,600,615,591,600,571,500,437,467,542,532,583,593,561,551'.split(',').map(Number);
  const METRE = (HUCRE / 770) * ABARTI; // bir metrenin sahnedeki karşılığı
  const ORTA_Y = YUKSEKLIK[(IZGARA * IZGARA - 1) / 2] || 650;
  const YARI = (IZGARA - 1) / 2;
  /* ızgara noktaları arasında yumuşak (Catmull-Rom) yükseklik, metre: arazi köşeli değil, kıvrımlı görünür */
  const cr = (a, b, e, d, t) => b + 0.5 * t * (e - a + t * (2 * a - 5 * b + 4 * e - d + t * (3 * (b - e) + d - a)));
  const ham = (s, k) => YUKSEKLIK[sinirla(s, 0, IZGARA - 1) * IZGARA + sinirla(k, 0, IZGARA - 1)];
  function metre(gs, gk) {
    const s0 = Math.floor(gs), k0 = Math.floor(gk), v = gs - s0, u = gk - k0;
    const satir = (s) => cr(ham(s, k0 - 1), ham(s, k0), ham(s, k0 + 1), ham(s, k0 + 2), u);
    return cr(satir(s0 - 1), satir(s0), satir(s0 + 1), satir(s0 + 2), v);
  }
  /* sahnedeki (x, z) noktasında zeminin yüksekliği (zemin düzlemine göre) */
  function zeminde(x, z) {
    return (metre(sinirla(YARI - z / HUCRE, 0, IZGARA - 1), sinirla(x / HUCRE + YARI, 0, IZGARA - 1)) - ORTA_Y) * METRE;
  }
  /* ---- arazi dokusu: yükseklik rengi, tarlalar, kayalık yamaçlar ve kuzeybatıdan vuran güneşle gölgelendirme.
     Bir kez üretilir; her karede bu doku, yükseklik ağının üzerine giydirilir. */
  const DOKU = 448, AG = 52; // doku 448 × 448 nokta; ağ 52 × 52 kare
  let ZEMIN = null; // { doku: Uint32Array (ABGR), y: ağ köşelerinin sahne yüksekliği }
  const sm = (a, b, x) => { const t = sinirla((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const kar = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function gurultu(x, y) {
    const x0 = Math.floor(x), y0 = Math.floor(y), u = x - x0, v = y - y0, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
    return (kar(x0, y0) * (1 - a) + kar(x0 + 1, y0) * a) * (1 - b) + (kar(x0, y0 + 1) * (1 - a) + kar(x0 + 1, y0 + 1) * a) * b;
  }
  /* yüksekliğe göre renk: sulak vadi → ekili ova → bozkır → kayalık */
  const PALET = [[440, [66, 110, 62]], [540, [96, 134, 72]], [640, [144, 154, 88]], [740, [184, 168, 110]], [860, [166, 140, 102]], [1040, [142, 130, 120]]];
  const TARLA = [[92, 140, 66], [200, 184, 108], [152, 118, 82], [122, 158, 82]]; // yeşil ekin, anız, sürülmüş toprak, çayır
  function zeminHazirla() {
    if (ZEMIN) return;
    damgaHazirla();
    const T = DOKU, N = T + 2, yuks = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) yuks[j * N + i] = metre((j - 1) / (T - 1) * (IZGARA - 1), (i - 1) / (T - 1) * (IZGARA - 1));
    /* Bayat damgası toprağa kakılmış bir mühür gibi dokuya işlenir */
    const mk = document.createElement('canvas'); mk.width = mk.height = T;
    const mc = mk.getContext('2d'), tx = (x) => (x / HUCRE + YARI) / (IZGARA - 1) * (T - 1), tz = (z) => (YARI - z / HUCRE) / (IZGARA - 1) * (T - 1);
    mc.fillStyle = '#fff';
    for (const parca of DAMGA) { mc.beginPath(); parca.forEach(([x, z], i) => (i ? mc.lineTo(tx(x), tz(z)) : mc.moveTo(tx(x), tz(z)))); mc.closePath(); mc.fill(); }
    const maske = mc.getImageData(0, 0, T, T).data, mas = (i, j) => (i < 0 || j < 0 || i >= T || j >= T ? 0 : maske[(j * T + i) * 4 + 3] / 255);
    const doku = new Uint32Array(T * T), hucreM = (IZGARA - 1) * 770 / (T - 1); // bir doku noktası kaç metre
    const yuksel = 0.62, Lx = -Math.cos(yuksel) * 0.7071, Ly = -Math.cos(yuksel) * 0.7071, Lz = Math.sin(yuksel); // güneş kuzeybatıda
    const ca = Math.cos(0.38), sa = Math.sin(0.38), kabart = ABARTI * 1.7;
    for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
      const o = (j + 1) * N + i + 1, m = yuks[o];
      const gx = (yuks[o + 1] - yuks[o - 1]) / (2 * hucreM), gy = (yuks[o + N] - yuks[o - N]) / (2 * hucreM), egim = Math.hypot(gx, gy);
      let p = PALET.length - 1;
      for (let q = 1; q < PALET.length; q++) if (m <= PALET[q][0]) { p = q; break; }
      const t = sinirla((m - PALET[p - 1][0]) / (PALET[p][0] - PALET[p - 1][0]), 0, 1), A = PALET[p - 1][1], B = PALET[p][1];
      let r = A[0] + (B[0] - A[0]) * t, g = A[1] + (B[1] - A[1]) * t, b = A[2] + (B[2] - A[2]) * t;
      /* düz ve alçak yerlerde tarla dokusu */
      const tarla = (1 - sm(0.04, 0.085, egim)) * (1 - sm(690, 780, m));
      if (tarla > 0.02) {
        const u = i / T * 74, v = j / T * 74, fu = u * ca - v * sa + gurultu(u * 0.33, v * 0.33) * 1.7, fv = u * sa + v * ca + gurultu(v * 0.33 + 9, u * 0.33) * 1.7;
        const h = kar(Math.floor(fu), Math.floor(fv)), tur = TARLA[h < 0.34 ? 0 : h < 0.6 ? 1 : h < 0.8 ? 2 : 3], k = tarla * 0.4;
        r += (tur[0] - r) * k; g += (tur[1] - g) * k; b += (tur[2] - b) * k;
      }
      const kaya = sm(0.12, 0.3, egim) * 0.72; // dik yamaç: çıplak kaya
      r += (128 - r) * kaya; g += (116 - g) * kaya; b += (106 - b) * kaya;
      const d = mas(i, j), d1 = mas(i - 2, j - 2), d2 = mas(i + 2, j + 2);
      if (d > 0 || d1 > 0 || d2 > 0) { const kab = 1 + (d2 - d1) * 0.3; r += (218 - r) * d * 0.62; g += (174 - g) * d * 0.62; b += (84 - b) * d * 0.62; r *= kab; g *= kab; b *= kab; }
      const nx = -gx * kabart, ny = -gy * kabart, isik = sinirla((nx * Lx + ny * Ly + Lz) / Math.hypot(nx, ny, 1) / Lz, 0.38, 1.5);
      const ton = (0.3 + 0.7 * isik) * (0.9 + (gurultu(i * 0.11, j * 0.11) * 0.5 + gurultu(i * 0.37 + 40, j * 0.37) * 0.3 + kar(i, j) * 0.2) * 0.2);
      const uzak = Math.hypot(i - T / 2, j - T / 2) / (T / 2) + (gurultu(i * 0.05, j * 0.05) - 0.5) * 0.05; // harita yuvarlak bir tepsi gibi durur, kenarı pusa karışır
      const alfa = Math.round(255 * (1 - sm(0.85, 0.99, uzak)));
      doku[j * T + i] = ((alfa << 24) | (sinirla(b * ton, 0, 255) << 16) | (sinirla(g * ton, 0, 255) << 8) | sinirla(r * ton, 0, 255)) >>> 0;
    }
    const y = new Float32Array((AG + 1) * (AG + 1));
    for (let s = 0; s <= AG; s++) for (let k = 0; k <= AG; k++) y[s * (AG + 1) + k] = (metre(s / AG * (IZGARA - 1), k / AG * (IZGARA - 1)) - ORTA_Y) * METRE;
    ZEMIN = { doku, y };
  }

  // ---------------------------------------------------------------- Bayat damgası (zemindeki mühür)
  const DAMGA_D = 'M0 0C-26 0-48-10-60-28C-66-38-74-46-86-46C-94-46-102-44-108-50C-112-70-102-94-80-98C-66-101-54-98-46-90C-48-122-28-150-1-150C26-150 46-122 44-90C52-98 64-101 78-98C102-94 114-72 110-50C104-44 96-46 88-46C76-46 68-38 62-28C48-10 26 0 0 0Z';
  let DAMGA = null;
  function damgaHazirla() {
    if (DAMGA) return;
    const s = DAMGA_D.match(/-?\d+(?:\.\d+)?/g).map(Number);
    let x0 = s[0], y0 = s[1];
    const bas = [[x0, y0]];
    for (let i = 2; i + 5 < s.length; i += 6) {
      const [x1, y1, x2, y2, x3, y3] = s.slice(i, i + 6);
      for (let t = 1; t <= 5; t++) { const u = t / 5, v = 1 - u; bas.push([v * v * v * x0 + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x3, v * v * v * y0 + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y3]); }
      x0 = x3; y0 = y3;
    }
    const sap = [[-9, -4], [9, -4], [9, 60], [9, 126], [-9, 126], [-9, 60]];
    const D = 1.3; // damga ≈ 330 × 400 birim; baş kuzeye bakar
    DAMGA = [bas, sap].map((p) => p.map(([x, y]) => [x * D, -(y + 12) * D]));
  }

  // ---------------------------------------------------------------- kişiler
  let K = new Map();
  const gecerli = (x) => typeof x === 'string' && x.startsWith(ON);
  function oku(e) {
    try {
      const v = JSON.parse(e.notes);
      if (!v || v.sy !== 1) return null;
      return {
        id: e.id, ad: str(v.ad), soyad: str(v.soyad), c: v.c === 'e' || v.c === 'k' ? v.c : '', dt: str(v.dt), dy: str(v.dy), vt: str(v.vt), yer: str(v.yer), is: str(v.is),
        anne: gecerli(v.anne) ? v.anne : '', baba: gecerli(v.baba) ? v.baba : '', es: Array.isArray(v.es) ? v.es.filter(gecerli) : [], ben: v.ben === 1,
        f: typeof v.f === 'string' && v.f.startsWith('data:image/jpeg;base64,') ? v.f : '',
      };
    } catch { return null; }
  }
  function yukle() {
    K = new Map();
    if (!api || !api.acik()) return;
    for (const e of api.kayitlar()) { const k = oku(e); if (k) K.set(k.id, k); }
    for (const k of K.values()) { // kopuk bağlar gösterilmez (kayıt değişmez)
      if (!K.has(k.anne) || k.anne === k.id) k.anne = '';
      if (!K.has(k.baba) || k.baba === k.id) k.baba = '';
      k.es = k.es.filter((id) => K.has(id) && id !== k.id);
    }
  }
  const kayit = (k) => ({
    id: k.id, title: tamAd(k), username: '', password: '', url: '',
    notes: JSON.stringify({ sy: 1, ad: k.ad, soyad: k.soyad, c: k.c || undefined, dt: k.dt || undefined, dy: k.dy || undefined, vt: k.vt || undefined, yer: k.yer || undefined, is: k.is || undefined, anne: k.anne || undefined, baba: k.baba || undefined, es: k.es.length ? k.es : undefined, ben: k.ben ? 1 : undefined, f: k.f || undefined }),
  });
  const tamAd = (k) => [k.ad, k.soyad].filter(Boolean).join(' ') || 'Adsız';
  const basHarf = (k) => ((k.ad[0] || '') + (k.soyad[0] || '')).toLocaleUpperCase('tr') || '?';
  const yil = (s) => { const m = /(\d{4})/.exec(s || ''); return m ? +m[1] : 0; };
  const yasSirasi = (a, b) => (yil(a.dt) || 9999) - (yil(b.dt) || 9999) || tamAd(a).localeCompare(tamAd(b), 'tr');
  const cocuklar = (id) => [...K.values()].filter((k) => k.anne === id || k.baba === id).sort(yasSirasi);
  const kardesler = (k) => [...K.values()].filter((x) => x.id !== k.id && ((k.anne && x.anne === k.anne) || (k.baba && x.baba === k.baba))).sort(yasSirasi);
  const esler = (k) => k.es.map((id) => K.get(id)).filter(Boolean);
  const ben = () => [...K.values()].find((k) => k.ben) || null;
  /* doluluk: ad, soyad, doğum tarihi, doğum yeri, yaşadığı yer (ya da vefat), iş, fotoğraf */
  const doluluk = (k) => [k.ad, k.soyad, k.dt, k.dy, k.yer || k.vt, k.is, k.f].filter(Boolean).length / 7;
  const yesillik = () => (K.size ? Math.round([...K.values()].reduce((s, k) => s + doluluk(k), 0) / K.size * 100) : 0);
  const yillar = (k) => { const d = yil(k.dt), v = yil(k.vt); return d && v ? `${d} – ${v}` : d ? String(d) : v ? `– ${v}` : ''; };

  // ---------------------------------------------------------------- yerleşim
  const KAT = 150;
  let odak = '', secili = '';
  let dugum = new Map(); // id -> { x, y, z (şimdiki), hx, hy, hz (hedef), kat, tur, tomurcuk }
  let dal = [];          // { a, b, tur: 'kok' | 'dal' | 'es' }
  let zeminY = -150, ustY = 60, yaricap = 200;
  const ataR = (d) => 100 + 84 * (d - 1);
  function yerles() {
    const eski = dugum;
    const yer = new Map();
    dal = [];
    const o = K.get(odak);
    if (!o) { dugum = yer; zeminY = -150; ustY = 60; yaricap = 200; return; }
    const koy = (id, aci, r, kat, tur) => {
      if (yer.has(id)) return false;
      yer.set(id, { id, hx: Math.cos(aci) * r, hy: kat * KAT, hz: Math.sin(aci) * r, aci, r, kat, tur });
      return true;
    };
    /* eşler kişinin hemen yanında durur */
    const esKoy = (k) => {
      const p = yer.get(k.id);
      esler(k).forEach((e, i) => {
        if (yer.has(e.id)) return;
        const yon = i % 2 ? -1 : 1, uz = 66 + 52 * Math.floor(i / 2);
        const tx = p.r < 1 ? 1 : -Math.sin(p.aci), tz = p.r < 1 ? 0 : Math.cos(p.aci);
        yer.set(e.id, { id: e.id, hx: p.hx + tx * uz * yon, hy: p.hy, hz: p.hz + tz * uz * yon, aci: p.aci, r: p.r, kat: p.kat, tur: 'es' });
        dal.push({ a: k.id, b: e.id, tur: 'es' });
      });
    };
    koy(o.id, 0, 0, 0, 'odak');
    /* atalar: her kuşak bir alt katta, baba tarafı yayın ilk yarısında, anne tarafı ikinci yarısında */
    let derin = 0;
    const ciftler = [], gorulen = new Set([o.id]);
    const cik = (k, d, a0, a1) => {
      if (d > 14) return;
      const orta = (a0 + a1) / 2, b = K.get(k.baba), a = K.get(k.anne);
      if (!b && !a) return;
      derin = Math.max(derin, d);
      if (b) { koy(b.id, (a0 + orta) / 2, ataR(d), -d, 'ata'); dal.push({ a: b.id, b: k.id, tur: 'kok' }); }
      if (a) { koy(a.id, (orta + a1) / 2, ataR(d), -d, 'ata'); dal.push({ a: a.id, b: k.id, tur: 'kok' }); }
      ciftler.push({ es: [b, a].filter(Boolean), d, a0, a1 });
      if (b && !gorulen.has(b.id)) { gorulen.add(b.id); cik(b, d + 1, a0, orta); }
      if (a && !gorulen.has(a.id)) { gorulen.add(a.id); cik(a, d + 1, orta, a1); }
    };
    cik(o, 1, Math.PI / 2, Math.PI * 2.5);
    /* torunlar: her çocuk, alt soyunun büyüklüğü kadar yay payı alır */
    const agirlik = (id, gor) => {
      if (gor.has(id)) return 0;
      gor.add(id);
      const c = cocuklar(id).filter((x) => !yer.has(x.id));
      return Math.max(1, c.reduce((s, x) => s + agirlik(x.id, gor), 0));
    };
    const yay = (ebeveyn, liste, kat, r, a0, a1, adim, derinlik) => {
      if (!liste.length || derinlik > 14) return;
      const w = liste.map((x) => agirlik(x.id, new Set())), top = w.reduce((s, x) => s + x, 0) || 1;
      let a = a0;
      liste.forEach((c, i) => {
        const pay = (a1 - a0) * w[i] / top;
        if (koy(c.id, a + pay / 2, r, kat, 'dal')) {
          dal.push({ a: ebeveyn, b: c.id, tur: 'dal' });
          esKoy(c);
          yay(c.id, cocuklar(c.id).filter((x) => !yer.has(x.id)), kat + 1, r + adim, a, a + pay, adim, derinlik + 1);
        }
        a += pay;
      });
    };
    esKoy(o);
    const kendi = cocuklar(o.id);
    yay(o.id, kendi, 1, kendi.length === 1 ? 0 : sinirla(30 * kendi.length, 78, 150), 0.35, 0.35 + Math.PI * 2, 84, 0);
    /* yan dallar: ataların öbür çocukları (kardeşler, amcalar, halalar, dayılar, teyzeler) ve onların soyu */
    for (const c of ciftler) {
      const hepsi = new Map();
      for (const e of c.es) for (const x of cocuklar(e.id)) if (!yer.has(x.id)) hepsi.set(x.id, x);
      const liste = [...hepsi.values()].sort(yasSirasi);
      if (!liste.length) continue;
      const r = (c.d === 1 ? 0 : ataR(c.d - 1)) + 176;
      const tam = c.d === 1;
      yay(c.es[0].id, liste, 1 - c.d, r, tam ? 0.9 : c.a0, tam ? 0.9 + Math.PI * 2 : c.a1, 84, 0);
    }
    /* ağaçta görünmeyen yakını olanlar tomurcukla işaretlenir */
    for (const p of yer.values()) {
      const k = K.get(p.id);
      p.tomurcuk = [k.anne, k.baba, ...k.es].some((id) => id && K.has(id) && !yer.has(id)) || cocuklar(k.id).some((x) => !yer.has(x.id));
    }
    /* yumuşak geçiş: eski yerinden yenisine kayar; yeni gelenler ortadan filizlenir */
    const kaynak = eski.get(odak);
    for (const p of yer.values()) {
      const e = eski.get(p.id);
      p.x = e ? e.x : kaynak ? kaynak.x : p.hx * 0.2; p.y = e ? e.y : kaynak ? kaynak.y : p.hy * 0.2; p.z = e ? e.z : kaynak ? kaynak.z : p.hz * 0.2;
    }
    dugum = yer;
    zeminY = -derin * KAT - 132;
    ustY = Math.max(...[...yer.values()].map((p) => p.hy)) + 60;
    yaricap = Math.max(170, ...[...yer.values()].map((p) => Math.hypot(p.hx, p.hz) + 60));
    yapraklar.clear();
  }

  // ---------------------------------------------------------------- kamera ve çizim
  const kam = { yon: 0.5, egim: 0.46, buyut: 1, hb: 1, y: 0, hy: 0, kx: 0, ky: 0, doner: true };
  const UZAK = 1250;
  let tuval = null, c = null, W = 0, H = 0, dpr = 1, olcek = 1, kare = 0, sonKare = 0, zaman = 0, hareket = 0;
  let vurus = []; // dokunma sınaması: { id, x, y, r }
  const resimler = new Map(); // id -> { kaynak, img }
  const yapraklar = new Map(); // anahtar -> yaprak listesi (yerleşim değişince yenilenir)
  const koyu = () => document.documentElement.dataset.tema === 'koyu';
  let cy = 1, sy = 0, ce = 1, se = 0;
  function izdusum(x, y, z) {
    const Y = y - kam.y;
    const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
    const y2 = Y * ce + z1 * se, z2 = z1 * ce - Y * se;
    const d = z2 + UZAK;
    if (d < 90) return null;
    const f = UZAK / d * kam.buyut * olcek;
    return { x: W / 2 + kam.kx + x1 * f, y: H / 2 + kam.ky - y2 * f, f, d };
  }
  function boyutla() {
    if (!tuval) return;
    const w = tuval.clientWidth, h = tuval.clientHeight;
    if (!w || !h) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    if (tuval.width !== Math.round(w * dpr) || tuval.height !== Math.round(h * dpr)) { tuval.width = Math.round(w * dpr); tuval.height = Math.round(h * dpr); }
    W = w; H = h;
  }
  /* bütün ağaç ekrana sığar */
  function sigdir(aninda) {
    boyutla();
    const yuks = Math.max(260, ustY - zeminY), gen = K.size ? yaricap * 2 + 80 : 900; // boşken haritanın tamamı görünür
    olcek = 1;
    kam.hb = sinirla(Math.min(W / gen, (H - 30) / (yuks * 1.12 + 90)), 0.12, 3);
    kam.hy = (ustY + zeminY) / 2 + 10;
    kam.kx = 0; kam.ky = 0;
    if (aninda) { kam.buyut = kam.hb; kam.y = kam.hy; }
  }
  /* kişiye yaklaşır: kişi ortada, yakınları çevresinde */
  function yaklas() {
    boyutla();
    kam.hb = sinirla(Math.min(W, H) / 430, 0.5, 3);
    kam.hy = 6; kam.kx = 0; kam.ky = 0;
  }
  const tohum = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; };
  const YESIL = [[58, 122, 52], [84, 150, 62], [112, 170, 76], [44, 104, 58], [140, 186, 88]];
  let YAPRAK = null; // [ton][gölgede / güneşte] damarlı yaprak kalıpları
  function yaprakHazirla() {
    if (YAPRAK) return;
    YAPRAK = YESIL.map((ton) => [0.7, 1.08].map((isik) => {
      const t = document.createElement('canvas'); t.width = 48; t.height = 28;
      const x = t.getContext('2d'), renk = (k) => `rgb(${ton.map((v) => Math.round(sinirla(v * isik * k, 0, 255))).join(',')})`;
      x.beginPath(); x.moveTo(2, 14); x.bezierCurveTo(12, 0, 32, 1, 46, 14); x.bezierCurveTo(32, 27, 12, 28, 2, 14); x.closePath();
      const g = x.createLinearGradient(0, 2, 0, 26); g.addColorStop(0, renk(1.24)); g.addColorStop(0.5, renk(1)); g.addColorStop(1, renk(0.68));
      x.fillStyle = g; x.fill();
      x.strokeStyle = renk(0.5); x.lineWidth = 1; x.stroke();
      x.strokeStyle = renk(1.4);
      x.globalAlpha = 0.7; x.lineWidth = 1.1; x.beginPath(); x.moveTo(3, 14); x.lineTo(45, 14); x.stroke();
      x.globalAlpha = 0.34; x.lineWidth = 0.7; x.beginPath();
      for (let i = 0; i < 4; i++) { const px = 11 + i * 8; x.moveTo(px, 14); x.lineTo(px + 6, 6.5); x.moveTo(px, 14); x.lineTo(px + 6, 21.5); }
      x.stroke();
      return t;
    }));
  }
  function yaprakUret(anahtar, adet, cap, yukari) {
    let l = yapraklar.get(anahtar);
    if (l && l.length === adet) return l;
    const r = tohum(anahtar);
    l = [];
    for (let i = 0; i < adet; i++) {
      const a = r() * Math.PI * 2, u = cap * (0.9 + r() * 0.55), y = (r() - 0.5 + yukari) * cap * 1.1, ton = Math.floor(r() * YESIL.length);
      /* e: yaprağın bize dönüklüğü (yandan görünen incelir); a: üstteki yapraklar güneş alır */
      l.push({ x: Math.cos(a) * u, y, z: Math.sin(a) * u, b: 6 + r() * 5.5, d: r() * Math.PI, f: r() * 6.28, e: 0.5 + r() * 0.5, r: ton, a: y > cap * (yukari - 0.1) && r() < 0.8 ? 1 : 0, nokta: `rgb(${YESIL[ton].join(',')})` });
    }
    yapraklar.set(anahtar, l);
    return l;
  }
  function resim(k) {
    if (!k.f) { resimler.delete(k.id); return null; }
    let r = resimler.get(k.id);
    if (!r || r.kaynak !== k.f) {
      r = { kaynak: k.f, img: new Image(), hazir: false };
      r.img.onload = () => { r.hazir = true; };
      r.img.src = k.f;
      resimler.set(k.id, r);
    }
    return r.hazir ? r.img : null;
  }
  const RENK = { e: ['#3d6fb6', '#2a4f8a'], k: ['#c9506a', '#9c3550'], '': ['#c99a3a', '#9a7020'] };
  /* a (aşağıdaki) ile b (yukarıdaki) arasında eğri: dal gövdeden yana çıkıp yukarı kıvrılır, kök aşağı inip yana yayılır */
  function egri(a, b, tur, n) {
    const kok = tur === 'kok';
    const kx = kok ? b.x * 0.92 + a.x * 0.08 : b.x * 0.9 + a.x * 0.1, kz = kok ? b.z * 0.92 + a.z * 0.08 : b.z * 0.9 + a.z * 0.1;
    const ky = kok ? a.y + (b.y - a.y) * 0.12 : a.y + (b.y - a.y) * 0.18;
    const p = [];
    for (let i = 0; i <= n; i++) { const t = i / n, v = 1 - t; p.push({ x: v * v * a.x + 2 * v * t * kx + t * t * b.x, y: v * v * a.y + 2 * v * t * ky + t * t * b.y, z: v * v * a.z + 2 * v * t * kz + t * t * b.z }); }
    return p;
  }
  function ciz(simdi) {
    kare = requestAnimationFrame(ciz);
    if (!tuval || !$('dlg-soy').open) return;
    const bosta = simdi - hareket > 2500;
    if (bosta && simdi - sonKare < 30) return; // boştayken saniyede ~30 kare
    const dt = sinirla((simdi - (sonKare || simdi)) / 1000, 0, 0.05);
    sonKare = simdi; zaman += dt;
    boyutla();
    if (!W) return;
    /* yumuşak geçişler */
    const k1 = Math.min(1, dt * 5);
    kam.buyut += (kam.hb - kam.buyut) * k1; kam.y += (kam.hy - kam.y) * k1;
    if (kam.doner) kam.yon += dt * 0.07;
    for (const p of dugum.values()) { p.x += (p.hx - p.x) * k1; p.y += (p.hy - p.y) * k1; p.z += (p.hz - p.z) * k1; }
    cy = Math.cos(kam.yon); sy = Math.sin(kam.yon); ce = Math.cos(kam.egim); se = Math.sin(kam.egim);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gece = koyu();
    gokCiz(gece);
    zeminCiz(gece);
    agacCiz(gece);
    if (GOK) c.drawImage(GOK.k, 0, 0, W, H); // kenar kararması
  }
  let GOK = null;
  /* ---- gök: ufka doğru açılan mavi, güneş, ağır ağır kayan bulutlar; gece yıldızlar ve ay */
  let BULUT = null;
  const YILDIZ = Array.from({ length: 90 }, (_, i) => ({ x: kar(i, 7), y: kar(i, 19) * 0.62, b: 0.5 + kar(i, 31) * 1.1, f: kar(i, 43) * 6.28 }));
  function bulutHazirla() {
    if (BULUT) return;
    BULUT = [0, 1, 2].map((no) => {
      const t = document.createElement('canvas'); t.width = 360; t.height = 150;
      const x = t.getContext('2d'), r = tohum('bulut' + no);
      const top = (renk, kay, n) => { for (let i = 0; i < n; i++) { const u = r(), px = 56 + u * 248, py = 82 + kay - Math.sin(u * Math.PI) * 26 * r() + (r() - 0.5) * 14, R = 22 + r() * 30; const g = x.createRadialGradient(px, py, 0, px, py, R); g.addColorStop(0, renk + '.85)'); g.addColorStop(0.6, renk + '.4)'); g.addColorStop(1, renk + '0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, R, 0, Math.PI * 2); x.fill(); } };
      top('rgba(150,168,196,', 12, 12); // alt yüzdeki gölge
      top('rgba(255,255,255,', 0, 20);
      return t;
    });
  }
  function gokCiz(gece) {
    /* göğün değişmeyen kısmı (renk geçişi, güneş ya da ay) bir kez çizilip saklanır */
    if (!GOK || GOK.w !== W || GOK.h !== H || GOK.gece !== gece) {
      const t = document.createElement('canvas'); t.width = Math.round(W / 2); t.height = Math.round(H / 2);
      const x = t.getContext('2d'); x.scale(t.width / W, t.height / H);
      const g = x.createLinearGradient(0, 0, 0, H);
      if (gece) { g.addColorStop(0, '#060a1c'); g.addColorStop(0.5, '#152048'); g.addColorStop(0.85, '#2e3158'); g.addColorStop(1, '#4a3f58'); } else { g.addColorStop(0, '#3a7cc6'); g.addColorStop(0.42, '#8fc0ea'); g.addColorStop(0.76, '#dcebf2'); g.addColorStop(1, '#f4e4c2'); }
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      const gx = W * 0.17, gy = Math.max(46, H * 0.12), R = Math.max(W, H) * 0.55, isik = x.createRadialGradient(gx, gy, 0, gx, gy, R);
      if (gece) {
        isik.addColorStop(0, 'rgba(214,224,255,.55)'); isik.addColorStop(0.04, 'rgba(190,204,255,.26)'); isik.addColorStop(0.3, 'rgba(150,170,255,.06)'); isik.addColorStop(1, 'rgba(150,170,255,0)');
        x.fillStyle = isik; x.fillRect(0, 0, W, H);
        x.beginPath(); x.arc(gx, gy, 13, 0, Math.PI * 2); x.fillStyle = '#f4f1e2'; x.fill();
        x.beginPath(); x.arc(gx + 6, gy - 3, 11.5, 0, Math.PI * 2); x.fillStyle = '#0d1432'; x.fill(); // hilal
      } else {
        isik.addColorStop(0, 'rgba(255,252,232,.98)'); isik.addColorStop(0.035, 'rgba(255,246,206,.8)'); isik.addColorStop(0.16, 'rgba(255,238,184,.3)'); isik.addColorStop(0.5, 'rgba(255,238,184,.08)'); isik.addColorStop(1, 'rgba(255,238,184,0)');
        x.fillStyle = isik; x.fillRect(0, 0, W, H);
      }
      /* kenarlara doğru hafif kararma (fotoğraftaki derinlik duygusu) ayrı bir katmandır, en üste basılır */
      const k = document.createElement('canvas'); k.width = t.width; k.height = t.height;
      const kx = k.getContext('2d'); kx.scale(k.width / W, k.height / H);
      const v = kx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.hypot(W, H) * 0.62);
      v.addColorStop(0, 'rgba(8,10,28,0)'); v.addColorStop(1, gece ? 'rgba(4,6,18,.42)' : 'rgba(8,10,28,.2)');
      kx.fillStyle = v; kx.fillRect(0, 0, W, H);
      GOK = { w: W, h: H, gece, t, k };
    }
    c.drawImage(GOK.t, 0, 0, W, H);
    if (gece) {
      for (const y of YILDIZ) { c.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(zaman * 0.8 + y.f)); c.fillStyle = '#eef2ff'; c.fillRect(y.x * W, y.y * H, y.b, y.b); }
      c.globalAlpha = 1;
    }
    bulutHazirla();
    const o = Math.max(0.7, Math.min(1.5, W / 520));
    c.globalAlpha = gece ? 0.13 : 0.92;
    BULUT.forEach((b, i) => { const bw = b.width * o * (1 - i * 0.14), yol = W + bw, x = ((zaman * (5 + i * 2.4) + yol * (0.18 + i * 0.37)) % yol) - bw; c.drawImage(b, x, H * (0.05 + i * 0.105), bw, b.height * o * (1 - i * 0.14)); });
    c.globalAlpha = 1;
  }
  /* ---- zemin: doku, yükseklik ağının üçgenlerine tek tek giydirilir (uzaktan yakına), sonra tuvale basılır */
  let zt = null;
  const AGP = new Float32Array((AG + 1) * (AG + 1) * 2), AGV = new Uint8Array((AG + 1) * (AG + 1));
  function zeminCiz(gece) {
    zeminHazirla();
    const zs = Math.min(1, Math.sqrt(430000 / (W * H))), bw = Math.max(2, Math.round(W * zs)), bh = Math.max(2, Math.round(H * zs));
    if (!zt || zt.w !== bw || zt.h !== bh) { const cv = document.createElement('canvas'); cv.width = bw; cv.height = bh; const cx = cv.getContext('2d'), img = cx.createImageData(bw, bh); zt = { cv, cx, img, buf: new Uint32Array(img.data.buffer), w: bw, h: bh }; }
    const buf = zt.buf, doku = ZEMIN.doku, T = DOKU, n = AG + 1, adim = (IZGARA - 1) * HUCRE / AG, yari = AG / 2, uv = (T - 1) / AG, TS = T - 1.001;
    buf.fill(0);
    const ox = (W / 2 + kam.kx) * zs, oy = (H / 2 + kam.ky) * zs, bf = UZAK * kam.buyut * olcek * zs;
    for (let s = 0, o = 0; s < n; s++) for (let k = 0; k < n; k++, o++) {
      const X = (k - yari) * adim, Z = (yari - s) * adim, Y = zeminY + ZEMIN.y[o] - kam.y;
      const x1 = X * cy - Z * sy, z1 = X * sy + Z * cy, d = z1 * ce - Y * se + UZAK;
      if (d < 90) { AGV[o] = 0; continue; }
      AGP[o * 2] = ox + x1 * bf / d; AGP[o * 2 + 1] = oy - (Y * ce + z1 * se) * bf / d; AGV[o] = 1;
    }
    const yumusak = bf / UZAK * adim / uv > 1.15; // doku büyütülüyorsa noktalar arası yumuşatılır
    const ucgen = (a, ua, va, b, ub, vb, e, ue, ve) => {
      const x0 = AGP[a * 2], y0 = AGP[a * 2 + 1], x1 = AGP[b * 2], y1 = AGP[b * 2 + 1], x2 = AGP[e * 2], y2 = AGP[e * 2 + 1];
      const alan = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
      if (alan > -1e-6 && alan < 1e-6) return;
      let minX = Math.floor(Math.min(x0, x1, x2)), maxX = Math.ceil(Math.max(x0, x1, x2)), minY = Math.floor(Math.min(y0, y1, y2)), maxY = Math.ceil(Math.max(y0, y1, y2));
      if (minX < 0) minX = 0; if (minY < 0) minY = 0; if (maxX > bw - 1) maxX = bw - 1; if (maxY > bh - 1) maxY = bh - 1;
      if (minX > maxX || minY > maxY) return;
      const ia = 1 / alan, A0 = (y1 - y2) * ia, B0 = (x2 - x1) * ia, A1 = (y2 - y0) * ia, B1 = (x0 - x2) * ia, dua = ua - ue, dub = ub - ue, dva = va - ve, dvb = vb - ve;
      for (let y = minY; y <= maxY; y++) {
        const px = minX + 0.5 - x2, py = y + 0.5 - y2;
        let w0 = A0 * px + B0 * py, w1 = A1 * px + B1 * py, o = y * bw + minX;
        for (let x = minX; x <= maxX; x++, o++, w0 += A0, w1 += A1) {
          if (w0 < -0.003 || w1 < -0.003 || w0 + w1 > 1.003) continue;
          let u = ue + w0 * dua + w1 * dub, v = ve + w0 * dva + w1 * dvb, t;
          if (u < 0) u = 0; else if (u > TS) u = TS;
          if (v < 0) v = 0; else if (v > TS) v = TS;
          if (yumusak) {
            const u0 = u | 0, v0 = v | 0, fu = u - u0, fv = v - v0, i0 = v0 * T + u0, p = doku[i0], q = doku[i0 + 1], r = doku[i0 + T], z = doku[i0 + T + 1];
            const k00 = (1 - fu) * (1 - fv), k01 = fu * (1 - fv), k10 = (1 - fu) * fv, k11 = fu * fv;
            t = (((p >>> 24) * k00 + (q >>> 24) * k01 + (r >>> 24) * k10 + (z >>> 24) * k11) << 24 | ((p >> 16 & 255) * k00 + (q >> 16 & 255) * k01 + (r >> 16 & 255) * k10 + (z >> 16 & 255) * k11) << 16
              | ((p >> 8 & 255) * k00 + (q >> 8 & 255) * k01 + (r >> 8 & 255) * k10 + (z >> 8 & 255) * k11) << 8 | ((p & 255) * k00 + (q & 255) * k01 + (r & 255) * k10 + (z & 255) * k11)) >>> 0;
          } else t = doku[(v | 0) * T + (u | 0)];
          const al = t >>> 24;
          if (al > 251) buf[o] = t;
          else if (al > 3) {
            const eski = buf[o], ea = eski >>> 24;
            if (!ea) buf[o] = t;
            else { const k = al / 255, m = 1 - k; buf[o] = ((al > ea ? al : ea) << 24 | ((t >> 16 & 255) * k + (eski >> 16 & 255) * m) << 16 | ((t >> 8 & 255) * k + (eski >> 8 & 255) * m) << 8 | ((t & 255) * k + (eski & 255) * m)) >>> 0; }
          }
        }
      }
    };
    /* uzaktan yakına: derinlik k·sin(yön) − s·cos(yön) ile artar; baskın eksen dış döngüdür */
    const sIleri = cy > 0, kIleri = sy <= 0, disS = Math.abs(cy) >= Math.abs(sy), sinir = yari * 1.02;
    for (let i1 = 0; i1 < AG; i1++) for (let i2 = 0; i2 < AG; i2++) {
      const si = disS ? i1 : i2, ki = disS ? i2 : i1, s = sIleri ? si : AG - 1 - si, k = kIleri ? ki : AG - 1 - ki;
      if (Math.hypot(s + 0.5 - yari, k + 0.5 - yari) > sinir) continue;
      const a = s * n + k, b = a + 1, d = a + n, e = d + 1;
      if (!(AGV[a] & AGV[b] & AGV[d] & AGV[e])) continue;
      ucgen(a, k * uv, s * uv, b, (k + 1) * uv, s * uv, e, (k + 1) * uv, (s + 1) * uv);
      ucgen(a, k * uv, s * uv, e, (k + 1) * uv, (s + 1) * uv, d, k * uv, (s + 1) * uv);
    }
    const zc = zt.cx, R = yari * adim, uzakUc = izdusum(sy * R, zeminY, cy * R), orta = izdusum(0, zeminY, 0);
    zc.putImageData(zt.img, 0, 0);
    zc.globalCompositeOperation = 'source-atop';
    if (gece) { zc.fillStyle = 'rgba(8,14,46,.58)'; zc.fillRect(0, 0, bw, bh); }
    if (uzakUc && orta && orta.y - uzakUc.y > 4) { // uzak yaka pusa karışır
      const pus = zc.createLinearGradient(0, uzakUc.y * zs, 0, orta.y * zs), renk = gece ? 'rgba(52,62,112,' : 'rgba(216,232,244,';
      pus.addColorStop(0, renk + '.62)'); pus.addColorStop(0.55, renk + '.16)'); pus.addColorStop(1, renk + '0)');
      zc.fillStyle = pus; zc.fillRect(0, 0, bw, bh);
    }
    zc.globalCompositeOperation = 'source-over';
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(zt.cv, 0, 0, W, H);
    /* yer adı */
    const m = izdusum(0, zeminY + 2, -YARI * HUCRE * 0.56);
    if (m && m.f > 0.2) {
      const b = sinirla(15 * m.f, 10, 26);
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      c.font = `italic 700 ${b}px Georgia, "Times New Roman", serif`;
      c.lineWidth = 3; c.strokeStyle = gece ? 'rgba(10,12,30,.75)' : 'rgba(255,255,255,.78)'; c.fillStyle = gece ? '#ffe9b0' : '#3d2a0e';
      c.strokeText('Şambayat', m.x, m.y); c.fillText('Şambayat', m.x, m.y);
      c.font = `italic 500 ${b * 0.68}px Georgia, "Times New Roman", serif`;
      c.strokeText('Besni · Adıyaman', m.x, m.y + b * 0.98); c.fillText('Besni · Adıyaman', m.x, m.y + b * 0.98);
    }
  }
  /* dal türleri: incelme oranı, hangi uçtan inceldiği */
  const DAL = { govde: [0.3, 0], dal: [0.46, 0], kok: [0.46, 1], sacak: [0.78, 0] };
  function agacCiz(gece) {
    yaprakHazirla();
    const is = []; // { d, tur, … } uzaktan yakına çizilir
    const yer = (id) => dugum.get(id);
    const kabuk = gece ? { kenar: '#17110d', dal: '#5a4532', kok: '#46362a', isik: 'rgba(176,170,200,.3)' } : { kenar: '#33210f', dal: '#7c5734', kok: '#614226', isik: 'rgba(232,192,134,.55)' };
    const cizgi = (noktalar, kalin, cins) => {
      const p = noktalar.map((n) => izdusum(n.x, n.y, n.z));
      if (p.some((x) => !x)) return;
      is.push({ d: Math.max(p.reduce((s, x) => s + x.d, 0) / p.length, p[0].d, p[p.length - 1].d), tur: 'dal', p, kalin, cins }); // dal, iki ucundaki kişinin arkasında kalır
    };
    /* ağacın gölgesi toprağa düşer (güneş kuzeybatıda) */
    if (dugum.size) {
      const R = yaricap * 0.9, gx = R * 0.2, gz = -R * 0.2, g0 = izdusum(gx, zeminY + zeminde(gx, gz) + 2, gz);
      if (g0) {
        const rx = R * g0.f, golge = gece ? 'rgba(0,0,12,' : 'rgba(16,28,12,';
        c.save(); c.translate(g0.x, g0.y); c.scale(1, Math.max(0.12, se));
        const g = c.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx); g.addColorStop(0, golge + '.44)'); g.addColorStop(0.55, golge + '.2)'); g.addColorStop(1, golge + '0)');
        c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, Math.PI * 2); c.fill(); c.restore();
      }
    }
    /* gövde ve kökler toprağa iner */
    const ustler = [...dugum.values()].filter((p) => (p.tur === 'ata' || p.tur === 'odak') && !['anne', 'baba'].some((a) => dugum.has(K.get(p.id)[a])));
    for (const p of ustler) {
      const ucX = p.x * 1.08, ucZ = p.z * 1.08, ucY = zeminY + zeminde(ucX, ucZ);
      cizgi(egri({ x: ucX, y: ucY, z: ucZ }, p, 'dal', 7), p.tur === 'odak' ? 18 : 11.5, 'govde');
      for (let i = 0; i < 5; i++) { const a = i * 1.257 + p.aci, ux = ucX + Math.cos(a) * 40, uz = ucZ + Math.sin(a) * 40; cizgi([{ x: ucX, y: ucY + 24, z: ucZ }, { x: ucX + Math.cos(a) * 15, y: ucY + 7, z: ucZ + Math.sin(a) * 15 }, { x: ux, y: zeminY + zeminde(ux, uz) + 0.5, z: uz }], p.tur === 'odak' ? 9 : 6.5, 'sacak'); }
    }
    let yaprakSayisi = 0;
    const yaprakEkle = (liste, kx, ky, kz) => {
      for (const y of liste) {
        if (yaprakSayisi > 1600) return;
        const p = izdusum(kx + y.x + Math.sin(zaman * 1.1 + y.f) * 1.6, ky + y.y + Math.cos(zaman * 0.9 + y.f) * 1.1, kz + y.z);
        if (!p) continue;
        yaprakSayisi++;
        is.push({ d: p.d, tur: 'yaprak', p, y });
      }
    };
    for (const d of dal) {
      const a = yer(d.a), b = yer(d.b);
      if (!a || !b) continue;
      if (d.tur === 'es') { cizgi([a, b], 2.2, 'es'); continue; }
      const kat = Math.min(Math.abs(a.kat), Math.abs(b.kat));
      const n = egri(a, b, d.tur, 9);
      cizgi(n, Math.max(3.6, (d.tur === 'kok' ? 11 : 9.5) - kat * 1.6), d.tur === 'kok' ? 'kok' : 'dal');
      /* dal boyunca yapraklar: iki ucundaki kişilerin bilgisi doldukça çoğalır */
      const dolu = (doluluk(K.get(d.a)) + doluluk(K.get(d.b))) / 2, adet = Math.round(dolu * 9);
      const l = yaprakUret(`d${d.a}${d.b}`, adet, 15, 0.2);
      l.forEach((y, i) => { const m = n[2 + (i * 2) % 7]; yaprakEkle([y], m.x, m.y, m.z); });
    }
    for (const p of dugum.values()) {
      const k = K.get(p.id), q = izdusum(p.x, p.y, p.z);
      if (!q) continue;
      yaprakEkle(yaprakUret(`k${p.id}`, Math.round(doluluk(k) * 17), 36, 0.35), p.x, p.y, p.z);
      is.push({ d: q.d - 34, tur: 'kisi', p, k, q }); // kişi, kendine değen dalların önünde durur
    }
    is.sort((m, n) => n.d - m.d);
    vurus = [];
    let donuk = false; // yaprak çizerken tuvalin dönüşümü değişir
    const duzelt = () => { if (donuk) { c.setTransform(dpr, 0, 0, dpr, 0, 0); donuk = false; } };
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const x of is) {
      if (x.tur === 'dal') {
        duzelt();
        const n = x.p.length - 1;
        if (x.cins === 'es') { // eşleri bağlayan altın tel
          const w = Math.max(1, x.kalin * x.p[0].f);
          for (const [renk, ek] of [['rgba(92,62,12,.55)', 1.4], ['#edc15a', 0]]) { c.strokeStyle = renk; c.lineWidth = w + ek; c.beginPath(); c.moveTo(x.p[0].x, x.p[0].y); c.lineTo(x.p[n].x, x.p[n].y); c.stroke(); }
          continue;
        }
        /* kabuk: koyu kenar, gövde rengi, güneş alan yüzde açık şerit; dal ucuna doğru incelir */
        const [incel, ters] = DAL[x.cins], renk = x.cins === 'dal' ? kabuk.dal : kabuk.kok;
        for (let gecis = 0; gecis < 3; gecis++) {
          c.strokeStyle = gecis === 0 ? kabuk.kenar : gecis === 1 ? renk : kabuk.isik;
          for (let i = 0; i < n; i++) {
            const a = x.p[i], b = x.p[i + 1], t = (i + 0.5) / n, w = Math.max(0.8, x.kalin * (1 - incel * (ters ? 1 - t : t)) * (a.f + b.f) / 2);
            if (gecis === 2 && w < 2.6) continue;
            const kay = gecis === 2 ? w * 0.24 : 0;
            c.lineWidth = gecis === 0 ? w + Math.max(0.9, w * 0.2) : gecis === 1 ? w : w * 0.3;
            c.beginPath(); c.moveTo(a.x - kay, a.y - kay * 0.6); c.lineTo(b.x - kay, b.y - kay * 0.6); c.stroke();
          }
        }
      } else if (x.tur === 'yaprak') {
        const b = x.y.b * x.p.f;
        if (b < 0.7) continue;
        if (b < 2.3) { duzelt(); c.globalAlpha = gece ? 0.7 : 0.9; c.fillStyle = x.y.nokta; c.fillRect(x.p.x - b, x.p.y - b * 0.55, b * 2, b * 1.1); c.globalAlpha = 1; continue; }
        const aci = x.y.d + Math.sin(zaman + x.y.f) * 0.25, co = Math.cos(aci) * dpr, si = Math.sin(aci) * dpr;
        c.setTransform(co, si, -si * x.y.e, co * x.y.e, x.p.x * dpr, x.p.y * dpr); donuk = true;
        c.globalAlpha = gece ? 0.62 : 1;
        c.drawImage(YAPRAK[x.y.r][gece ? 0 : x.y.a], -b, -b * 0.58, b * 2, b * 1.16);
        c.globalAlpha = 1;
      }
    }
    duzelt();
    /* kişiler en son çizilir: yüzler ve adlar yaprakların, dalların arkasında kalmaz */
    for (const x of is) if (x.tur === 'kisi') kisiCiz(x, gece);
  }
  const yuvarlak = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  /* kişi bir madalyon gibi durur: metal çerçeve, içinde fotoğraf ya da siluet.
     Yakınlaştıkça ayrıntı artar: nokta → baş harfler → ad → fotoğraf, tam ad ve yıllar → yer ve iş */
  function kisiCiz({ p, k, q }, gece) {
    const odakMi = p.id === odak, seciliMi = p.id === secili;
    const r = (odakMi ? 31 : p.tur === 'es' ? 22 : 25) * q.f;
    const x = q.x, y = q.y;
    vurus.push({ id: p.id, x, y, r: Math.max(r, 13), d: q.d });
    const [acik, koyuR] = RENK[k.c];
    if (r < 5) { c.beginPath(); c.arc(x, y, Math.max(2.2, r), 0, Math.PI * 2); c.fillStyle = acik; c.fill(); c.lineWidth = 0.8; c.strokeStyle = 'rgba(255,250,236,.9)'; c.stroke(); return; }
    c.save();
    const R = r * 1.1; // çerçevenin dışı
    const golge = c.createRadialGradient(x, y + r * 0.2, r * 0.7, x, y + r * 0.2, r * 1.5); golge.addColorStop(0, 'rgba(0,0,0,.42)'); golge.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = golge; c.beginPath(); c.arc(x, y + r * 0.2, r * 1.5, 0, Math.PI * 2); c.fill();
    const metal = c.createLinearGradient(x - R, y - R, x + R, y + R);
    if (odakMi) { metal.addColorStop(0, '#fff0b8'); metal.addColorStop(0.35, '#e2b24a'); metal.addColorStop(0.7, '#9a6c1c'); metal.addColorStop(1, '#5e3f0c'); } else { metal.addColorStop(0, '#ffffff'); metal.addColorStop(0.35, '#ded6c4'); metal.addColorStop(0.7, '#9a927e'); metal.addColorStop(1, '#5f594c'); }
    c.beginPath(); c.arc(x, y, R, 0, Math.PI * 2); c.fillStyle = metal; c.fill();
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    const img = r >= 9 ? resim(k) : null;
    if (img) { c.save(); c.clip(); c.drawImage(img, x - r, y - r, r * 2, r * 2); c.restore(); } else {
      const g = c.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r * 1.05); g.addColorStop(0, acik); g.addColorStop(1, koyuR); c.fillStyle = g; c.fill();
      if (r >= 14) { // baş ve omuz silueti
        c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.84)';
        c.beginPath(); c.arc(x, y - r * 0.2, r * 0.31, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(x, y + r * 0.8, r * 0.6, r * 0.5, 0, 0, Math.PI * 2); c.fill();
        c.restore();
      } else if (r >= 9) { c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${r * 0.78}px system-ui, "Segoe UI", sans-serif`; c.fillText(basHarf(k), x, y + r * 0.04); }
    }
    /* camın iç gölgesi ve üstteki parıltı */
    c.beginPath(); c.arc(x, y, r * 0.97, 0, Math.PI * 2); c.lineWidth = Math.max(0.8, r * 0.07); c.strokeStyle = 'rgba(0,0,0,.3)'; c.stroke();
    c.beginPath(); c.arc(x, y, r * 0.86, Math.PI * 1.08, Math.PI * 1.62); c.lineWidth = Math.max(0.8, r * 0.08); c.strokeStyle = 'rgba(255,255,255,.4)'; c.stroke();
    if (seciliMi) { c.beginPath(); c.arc(x, y, r * 1.26, 0, Math.PI * 2); c.lineWidth = Math.max(1.2, r * 0.07); c.strokeStyle = gece ? '#ffe9b0' : '#3a3866'; c.setLineDash([r * 0.3, r * 0.22]); c.stroke(); c.setLineDash([]); }
    if (p.tomurcuk) { c.beginPath(); c.arc(x + r * 0.8, y - r * 0.8, Math.max(3, r * 0.24), 0, Math.PI * 2); c.fillStyle = '#58b947'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#fff'; c.stroke(); }
    if (r >= 14) { // ad levhası
      const b = sinirla(r * 0.5, 10.5, 21), ad = r >= 26 ? tamAd(k) : k.ad || tamAd(k), satirlar = [];
      if (r >= 26 && yillar(k)) satirlar.push(yillar(k));
      if (r >= 46) { if (k.yer) satirlar.push(k.yer); if (k.is) satirlar.push(k.is); }
      const buyuk = `600 ${b}px Georgia, "Times New Roman", serif`, kucuk = `500 ${b * 0.78}px system-ui, "Segoe UI", sans-serif`;
      c.font = buyuk; let gen = c.measureText(ad).width;
      c.font = kucuk; for (const s of satirlar) gen = Math.max(gen, c.measureText(s).width);
      const lw = gen + b * 1.3, lh = b * 1.62 + satirlar.length * b * 1.02, lx = x - lw / 2, ly = y + R + b * 0.34;
      yuvarlak(lx, ly + 1.5, lw, lh, Math.min(b * 0.6, lh / 2)); c.fillStyle = 'rgba(0,0,0,.22)'; c.fill();
      yuvarlak(lx, ly, lw, lh, Math.min(b * 0.6, lh / 2));
      c.fillStyle = gece ? 'rgba(16,20,46,.9)' : 'rgba(255,252,243,.95)'; c.fill();
      c.lineWidth = 1; c.strokeStyle = gece ? 'rgba(255,220,150,.45)' : odakMi ? 'rgba(160,112,28,.75)' : 'rgba(110,92,60,.4)'; c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = buyuk; c.fillStyle = gece ? '#fff3d6' : '#231d14';
      let ty = ly + b * 0.84;
      c.fillText(ad, x, ty);
      c.font = kucuk; c.fillStyle = gece ? '#cfc6ae' : '#5e5646';
      for (const s of satirlar) { ty += b * 1.02; c.fillText(s, x, ty + b * 0.06); }
    }
    c.restore();
  }

  // ---------------------------------------------------------------- dokunma: döndür, yakınlaştır, seç
  const parmak = new Map();
  let cimdik = 0, oynadi = 0;
  function bagla() {
    tuval = $('soy-tuval'); c = tuval.getContext('2d');
    const dokundu = () => { hareket = performance.now(); kam.doner = false; if (api) api.dokun(); };
    tuval.addEventListener('pointerdown', (e) => { tuval.setPointerCapture(e.pointerId); parmak.set(e.pointerId, { x: e.clientX, y: e.clientY, bx: e.clientX, by: e.clientY }); oynadi = 0; cimdik = 0; dokundu(); });
    tuval.addEventListener('pointermove', (e) => {
      const p = parmak.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      hareket = performance.now();
      if (parmak.size === 1) {
        oynadi += Math.abs(dx) + Math.abs(dy);
        if (e.shiftKey || e.buttons === 2) { kam.kx += dx; kam.ky += dy; } else { kam.yon -= dx * 0.008; kam.egim = sinirla(kam.egim + dy * 0.006, 0.08, 1.3); }
      } else if (parmak.size === 2) {
        const [a, b] = [...parmak.values()], ara = Math.hypot(a.x - b.x, a.y - b.y);
        if (cimdik) { kam.hb = sinirla(kam.hb * ara / cimdik, 0.1, 9); kam.buyut = kam.hb; }
        cimdik = ara; oynadi = 99;
        kam.kx += dx / 2; kam.ky += dy / 2; // iki parmakla kaydırma
      }
    });
    const birak = (e) => {
      const p = parmak.get(e.pointerId);
      parmak.delete(e.pointerId); cimdik = 0;
      if (!p || oynadi > 9 || e.type !== 'pointerup') return;
      const k = tuval.getBoundingClientRect(), x = e.clientX - k.left, y = e.clientY - k.top;
      const v = vurus.filter((n) => Math.hypot(n.x - x, n.y - y) <= n.r + 6).sort((m, n) => m.d - n.d)[0];
      if (v) sec(v.id); else if (secili) { secili = ''; kartCiz(); }
    };
    tuval.addEventListener('pointerup', birak); tuval.addEventListener('pointercancel', birak);
    tuval.addEventListener('wheel', (e) => { e.preventDefault(); dokundu(); kam.hb = sinirla(kam.hb * Math.exp(-e.deltaY * 0.0016), 0.1, 9); }, { passive: false });
    tuval.addEventListener('contextmenu', (e) => e.preventDefault());
    $('soy-yakin').addEventListener('click', () => { dokundu(); kam.hb = sinirla(kam.hb * 1.45, 0.1, 9); });
    $('soy-uzak').addEventListener('click', () => { dokundu(); kam.hb = sinirla(kam.hb / 1.45, 0.1, 9); });
    $('soy-tum').addEventListener('click', () => { dokundu(); sigdir(false); });
    $('soy-ben').addEventListener('click', () => { const b = ben(); if (b) sec(b.id); });
    $('soy-herkes').addEventListener('click', () => listeAc(!$('soy-liste').classList.contains('acik')));
    $('soy-ara').addEventListener('input', listeCiz);
    $('soy-basla').addEventListener('click', () => formAc({ tur: 'ben' }));
    $('dlg-soy').addEventListener('close', kapandi);
    $('soy-form').addEventListener('submit', (e) => { e.preventDefault(); kaydet(); });
    $('soy-foto-sec').addEventListener('click', () => $('soy-foto-dosya').click());
    $('soy-foto-dosya').addEventListener('change', fotoSecildi);
    $('soy-foto-sil').addEventListener('click', () => { form.f = ''; fotoGoster(); });
    $('soy-sil').addEventListener('click', silIste);
    for (const d of document.querySelectorAll('[data-soy-ac]')) d.addEventListener('click', ac);
  }

  // ---------------------------------------------------------------- pencere
  function ac() {
    if (!api || !api.acik()) return;
    api.dokun();
    const p = $('dlg-soy');
    if (!p.open) p.showModal();
    yukle();
    const b = ben() || [...K.values()][0];
    odak = b ? b.id : ''; secili = '';
    dugum = new Map();
    yerles();
    for (const n of dugum.values()) { n.x = n.hx * 0.15; n.y = n.hy * 0.15; n.z = n.hz * 0.15; } // açılışta ağaç ortadan büyür
    boyutla();
    kam.yon = 0.5; kam.egim = 0.46; kam.doner = true; hareket = 0;
    sigdir(true);
    kam.buyut = kam.hb * 0.55;
    ustCiz(); kartCiz(); listeAc(false);
    cancelAnimationFrame(kare); sonKare = 0;
    kare = requestAnimationFrame(ciz);
  }
  function kapandi() {
    cancelAnimationFrame(kare); kare = 0;
    parmak.clear();
    if ($('dlg-soy-kisi').open) $('dlg-soy-kisi').close();
  }
  /* kilitlenince hiçbir ad, fotoğraf ya da çizim kalmaz */
  function temizle() {
    if ($('dlg-soy-kisi').open) $('dlg-soy-kisi').close();
    if ($('dlg-soy').open) $('dlg-soy').close();
    cancelAnimationFrame(kare); kare = 0;
    K = new Map(); dugum = new Map(); dal = []; vurus = []; odak = ''; secili = ''; form = null;
    resimler.clear(); yapraklar.clear();
    for (const id of ['soy-kart', 'soy-liste-ic']) $(id).replaceChildren();
    $('soy-kart').hidden = true; $('soy-sayi').textContent = ''; $('soy-ara').value = '';
    $('soy-form').reset(); $('soy-foto-on').replaceChildren();
    if (tuval && c) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, tuval.width, tuval.height); }
  }
  function ustCiz() {
    $('soy-sayi').textContent = K.size ? `${K.size} kişi · ağaç %${yesillik()} yeşil` : 'Henüz kimse yok';
    $('soy-bos').hidden = K.size > 0;
    $('soy-ben').hidden = !ben();
    $('soy-herkes').hidden = K.size < 2;
  }
  function yenile(odakla) {
    yukle();
    if (!K.has(odak)) { const b = ben() || [...K.values()][0]; odak = b ? b.id : ''; }
    if (!K.has(secili)) secili = '';
    if (odakla && K.has(odakla)) { odak = odakla; secili = odakla; }
    yerles();
    ustCiz(); kartCiz();
    if ($('soy-liste').classList.contains('acik')) listeCiz();
  }
  /* kişiye dokununca: ağaç onun çevresinde yeniden kurulur ve kısa kartı açılır */
  function sec(id) {
    if (!K.has(id)) return;
    api.dokun();
    kam.doner = false; hareket = performance.now();
    secili = id;
    if (odak !== id) { odak = id; yerles(); }
    yaklas();
    listeAc(false);
    kart = { ayrinti: false, ekle: false };
    kartCiz();
  }

  // ---------------------------------------------------------------- kişi kartı: her dokunuş bir kat açar
  let kart = { ayrinti: false, ekle: false };
  function avatar(k, sinif) {
    const a = el('span', `soy-av ${sinif || ''} c-${k.c || 'x'}`);
    if (k.f) { const i = el('img'); i.src = k.f; i.alt = ''; a.appendChild(i); } else a.textContent = basHarf(k);
    return a;
  }
  const cip = (k) => { const b = dugme('soy-cip', tamAd(k), () => sec(k.id)); b.prepend(avatar(k, 'kucuk')); return b; };
  function kartCiz() {
    const kutu = $('soy-kart'), k = K.get(secili);
    kutu.replaceChildren();
    kutu.hidden = !k;
    if (!k) return;
    const ust = el('div', 'soy-kart-ust');
    const yazi = el('div', 'soy-kart-yazi');
    yazi.appendChild(el('b', '', tamAd(k) + (k.ben ? ' · ben' : '')));
    const ozet = [yillar(k), k.vt ? '' : k.yer, k.is].filter(Boolean).join(' · ');
    yazi.appendChild(el('small', '', ozet || 'Bilgi girilmemiş'));
    ust.append(avatar(k), yazi, dugme('soy-kapat', '×', () => { secili = ''; kartCiz(); }));
    ust.lastChild.setAttribute('aria-label', 'Kartı kapat');
    kutu.appendChild(ust);
    const sira = el('div', 'soy-kart-d');
    const d1 = dugme('soy-d' + (kart.ayrinti ? ' acik' : ''), 'Ayrıntı', () => { kart = { ayrinti: !kart.ayrinti, ekle: false }; kartCiz(); });
    const d2 = dugme('soy-d' + (kart.ekle ? ' acik' : ''), 'Yakın ekle', () => { kart = { ayrinti: false, ekle: !kart.ekle }; kartCiz(); });
    const d3 = dugme('soy-d', 'Düzenle', () => formAc({ tur: 'duzenle', kisi: k }));
    sira.append(d1, d2, d3);
    kutu.appendChild(sira);
    if (kart.ekle) {
      const e = el('div', 'soy-kart-ek');
      const sec_ = (ad, tur) => e.appendChild(dugme('soy-cip ekle', ad, () => formAc({ tur, kisi: k })));
      if (!k.anne) sec_('Annesi', 'anne');
      if (!k.baba) sec_('Babası', 'baba');
      sec_('Eşi', 'es'); sec_('Çocuğu', 'cocuk'); sec_('Kardeşi', 'kardes');
      kutu.appendChild(e);
    }
    if (kart.ayrinti) {
      const a = el('dl', 'soy-kart-ayr');
      const satir = (ad, deger) => { if (!deger) return; a.append(el('dt', '', ad), el('dd', '', deger)); };
      const kisiler = (ad, liste) => { if (!liste.length) return; const dd = el('dd', 'cipler'); liste.forEach((x) => dd.appendChild(cip(x))); a.append(el('dt', '', ad), dd); };
      satir('Doğum', [k.dt, k.dy].filter(Boolean).join(' · '));
      satir('Vefat', k.vt);
      satir('Yaşadığı yer', k.yer);
      satir('Mesleği', k.is);
      kisiler(esler(k).length > 1 ? 'Eşleri' : 'Eşi', esler(k));
      kisiler('Çocukları', cocuklar(k.id));
      kisiler('Anne ve babası', [K.get(k.anne), K.get(k.baba)].filter(Boolean));
      kisiler('Kardeşleri', kardesler(k));
      if (!a.children.length) a.append(el('dd', 'bos', 'Henüz ayrıntı girilmemiş. “Düzenle” ile ekleyebilirsin.'));
      kutu.appendChild(a);
    }
  }

  // ---------------------------------------------------------------- herkes listesi
  function listeAc(acik) {
    $('soy-liste').classList.toggle('acik', acik);
    $('soy-liste').hidden = !acik;
    $('soy-herkes').setAttribute('aria-expanded', String(acik));
    if (acik) { $('soy-ara').value = ''; listeCiz(); }
  }
  function listeCiz() {
    const q = $('soy-ara').value.trim().toLocaleLowerCase('tr');
    const liste = [...K.values()].filter((k) => !q || tamAd(k).toLocaleLowerCase('tr').includes(q)).sort((a, b) => tamAd(a).localeCompare(tamAd(b), 'tr'));
    const kutu = $('soy-liste-ic');
    kutu.replaceChildren();
    for (const k of liste) {
      const b = dugme('soy-satir', '', () => sec(k.id));
      const y = el('span', 'soy-satir-yazi');
      y.append(el('b', '', tamAd(k)), el('small', '', [yillar(k), k.yer].filter(Boolean).join(' · ')));
      b.append(avatar(k, 'kucuk'), y);
      kutu.appendChild(b);
    }
    if (!liste.length) kutu.appendChild(el('p', 'soy-liste-bos', 'Eşleşen kişi yok.'));
  }

  // ---------------------------------------------------------------- kişi formu
  let form = null; // { tur, kisi (ilgili kişi), f (fotoğraf), id (düzenlenen) }
  const BASLIK = { ben: 'Önce kendini ekle', anne: 'annesini ekle', baba: 'babasını ekle', es: 'eşini ekle', cocuk: 'çocuğunu ekle', kardes: 'kardeşini ekle' };
  function formAc(o) {
    if (!api.acik()) return;
    const k = o.kisi || null;
    if (o.tur === 'kardes' && !k.anne && !k.baba) { api.bildir('Kardeş eklemek için önce annesini ya da babasını ekle.'); return; }
    form = { tur: o.tur, kisi: k ? k.id : '', f: o.tur === 'duzenle' ? k.f : '', id: o.tur === 'duzenle' ? k.id : '' };
    const d = o.tur === 'duzenle' ? k : { ad: '', soyad: o.tur === 'cocuk' || o.tur === 'kardes' || o.tur === 'baba' ? k.soyad : '', c: o.tur === 'anne' ? 'k' : o.tur === 'baba' ? 'e' : o.tur === 'es' ? (k.c === 'e' ? 'k' : k.c === 'k' ? 'e' : '') : '', dt: '', dy: '', vt: '', yer: '', is: '' };
    $('soy-form-baslik').textContent = o.tur === 'duzenle' ? `${tamAd(k)} · düzenle` : o.tur === 'ben' ? BASLIK.ben : `${tamAd(k)}: ${BASLIK[o.tur]}`;
    $('soy-f-ad').value = d.ad; $('soy-f-soyad').value = d.soyad; $('soy-f-dt').value = d.dt; $('soy-f-dy').value = d.dy; $('soy-f-vt').value = d.vt; $('soy-f-yer').value = d.yer; $('soy-f-is').value = d.is;
    for (const r of document.querySelectorAll('input[name="soy-f-c"]')) r.checked = r.value === d.c;
    /* çocuk eklerken, birden çok eş varsa öbür ebeveyn sorulur */
    const es = o.tur === 'cocuk' ? esler(k) : [];
    $('soy-f-diger-satir').hidden = es.length < 2;
    $('soy-f-diger').replaceChildren(...es.map((e) => { const s = el('option', '', tamAd(e)); s.value = e.id; return s; }));
    $('soy-sil').hidden = o.tur !== 'duzenle';
    $('soy-sil').textContent = 'Kişiyi sil'; $('soy-sil').dataset.onay = '';
    $('soy-form-hata').textContent = '';
    fotoGoster();
    $('dlg-soy-kisi').showModal();
    $('soy-f-ad').focus();
  }
  function fotoGoster() {
    const kutu = $('soy-foto-on');
    kutu.replaceChildren();
    if (form && form.f) { const i = el('img'); i.src = form.f; i.alt = 'Seçilen fotoğraf'; kutu.appendChild(i); }
    $('soy-foto-sil').hidden = !(form && form.f);
    $('soy-foto-sec').textContent = form && form.f ? 'Fotoğrafı değiştir' : 'Fotoğraf seç';
  }
  /* fotoğraf 256 × 256 kareye küçültülür (ortadan kırpılır): kayıt küçük kalır, eşitlemeyi yormaz */
  async function fotoSecildi(e) {
    const dosya = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!dosya || !form) return;
    try {
      const bmp = await createImageBitmap(dosya);
      const t = document.createElement('canvas'), kenar = Math.min(bmp.width, bmp.height);
      t.width = 256; t.height = 256;
      t.getContext('2d').drawImage(bmp, (bmp.width - kenar) / 2, (bmp.height - kenar) / 2, kenar, kenar, 0, 0, 256, 256);
      if (bmp.close) bmp.close();
      form.f = t.toDataURL('image/jpeg', 0.8);
      fotoGoster();
    } catch { $('soy-form-hata').textContent = 'Bu dosya fotoğraf olarak açılamadı.'; }
  }
  async function kaydet() {
    if (!form || !api.acik()) return;
    api.dokun();
    const al = (id) => str($(id).value);
    const cins = (document.querySelector('input[name="soy-f-c"]:checked') || {}).value || '';
    const v = { ad: al('soy-f-ad'), soyad: al('soy-f-soyad'), c: cins, dt: al('soy-f-dt'), dy: al('soy-f-dy'), vt: al('soy-f-vt'), yer: al('soy-f-yer'), is: al('soy-f-is'), f: form.f };
    if (!v.ad && !v.soyad) { $('soy-form-hata').textContent = 'En azından adını yaz.'; return; }
    const yaz = new Map(); // değişen kayıtlar
    let yeni;
    if (form.tur === 'duzenle') {
      yeni = { ...K.get(form.id), ...v };
    } else {
      yeni = { id: ON + crypto.randomUUID(), anne: '', baba: '', es: [], ben: form.tur === 'ben', ...v };
      const k = K.get(form.kisi);
      const esle = (a, b) => { if (!a.es.includes(b.id)) a.es = [...a.es, b.id]; if (!b.es.includes(a.id)) b.es = [...b.es, a.id]; };
      if (form.tur === 'anne' || form.tur === 'baba') {
        const cocuk = { ...k, [form.tur]: yeni.id };
        const obur = K.get(form.tur === 'anne' ? k.baba : k.anne);
        if (obur) { const o2 = { ...obur }; esle(yeni, o2); yaz.set(o2.id, o2); } // anne ile baba birbirinin eşidir
        yaz.set(cocuk.id, cocuk);
      } else if (form.tur === 'es') {
        const k2 = { ...k };
        const ilk = !k2.es.length;
        esle(yeni, k2); yaz.set(k2.id, k2);
        /* ilk eşse, kişinin öbür ebeveyni boş çocukları ona bağlanır */
        const bos = yeni.c === 'k' ? 'anne' : yeni.c === 'e' ? 'baba' : k.c === 'e' ? 'anne' : k.c === 'k' ? 'baba' : '';
        if (ilk && bos) for (const x of cocuklar(k.id)) if (!x[bos]) yaz.set(x.id, { ...x, [bos]: yeni.id });
      } else if (form.tur === 'cocuk') {
        const rol = k.c === 'k' ? 'anne' : 'baba', oburRol = rol === 'anne' ? 'baba' : 'anne';
        yeni[rol] = k.id;
        const es = esler(k), obur = es.length === 1 ? es[0] : es.find((e) => e.id === $('soy-f-diger').value);
        if (obur) yeni[oburRol] = obur.id;
      } else if (form.tur === 'kardes') {
        yeni.anne = k.anne; yeni.baba = k.baba;
      }
    }
    yaz.set(yeni.id, yeni);
    try {
      await api.topluYaz([...yaz.values()].map(kayit));
      $('dlg-soy-kisi').close();
      const tur = form.tur;
      form = null;
      yenile(tur === 'duzenle' ? '' : tur === 'ben' ? yeni.id : '');
      secili = yeni.id;
      if (!dugum.has(yeni.id)) { odak = yeni.id; yerles(); }
      kart = { ayrinti: false, ekle: false };
      kartCiz();
      if (tur === 'ben') { yaklas(); } else if (tur !== 'duzenle') sigdir(false);
      api.bildir(tur === 'duzenle' ? 'Kaydedildi' : `${tamAd(yeni)} ağaca eklendi`);
    } catch { $('soy-form-hata').textContent = 'Kaydedilemedi.'; }
  }
  /* silme iki dokunuşladır; kişi silinince öbür kayıtlardaki bağları da kaldırılır */
  async function silIste() {
    const d = $('soy-sil');
    if (!form || form.tur !== 'duzenle') return;
    if (!d.dataset.onay) { d.dataset.onay = '1'; d.textContent = 'Emin misin? Evet, sil'; return; }
    const id = form.id, yaz = [];
    for (const k of K.values()) {
      if (k.id === id) continue;
      if (k.anne === id || k.baba === id || k.es.includes(id)) yaz.push({ ...k, anne: k.anne === id ? '' : k.anne, baba: k.baba === id ? '' : k.baba, es: k.es.filter((x) => x !== id) });
    }
    try {
      if (yaz.length) await api.topluYaz(yaz.map(kayit));
      await api.sil(id);
      $('dlg-soy-kisi').close();
      form = null; secili = '';
      resimler.delete(id);
      yenile('');
      sigdir(false);
      api.bildir('Kişi silindi');
    } catch { $('soy-form-hata').textContent = 'Silinemedi.'; }
  }

  function baslat(verilen) { api = verilen; }
  bagla();
  return Object.freeze({ baslat, ac, temizle });
})();
