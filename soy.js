/* Soyağacı (v41; v43'te maket görünümü): Bayat damgasına dokununca büyük bir pencerede açılır.
   · Kişiler şifreli kayıtlardır ("hb-sy-…"); fotoğraflar küçültülüp kaydın içinde saklanır, öbür cihazlara da gelir.
   · Ağaç üç boyutlu, düşük poligonlu bir makettir ve herkes kalıcı bir yerde durur: soyun en eski atası gövdenin
     tepesinde, her çift bir dalın ucunda yan yana, çocukları o daldan yukarı. Evlilikle gelen kişinin kendi ailesi
     yanına ayrı bir ağaç olarak dikilir ve altın bir dalla bağlanır. Kişiye dokununca düzen değişmez; bakış ona kayar
     ve kartı açılır (bilgiler, yakınlar, akraba ekleme). Yakınlaştıkça etiketler ayrıntılanır: fotoğraf → ad → tam
     ad ve yıllar. Bilgi girildikçe ağaç yapraklanır.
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

  // ---------------------------------------------------------------- akrabalık: bana göre yakınlık adı
  const esMi = (x, y) => x.es.includes(y.id) || y.es.includes(x.id);
  const kardesMi = (x, y) => x.id !== y.id && ((!!x.anne && x.anne === y.anne) || (!!x.baba && x.baba === y.baba));
  const cins = (x, e, kd, n) => (x.c === 'e' ? e : x.c === 'k' ? kd : n);
  function yakinlik(k) {
    const b = ben();
    if (!b) return '';
    if (b.id === k.id) return 'Ben';
    if (b.anne === k.id) return 'Annem';
    if (b.baba === k.id) return 'Babam';
    if (esMi(b, k)) return 'Eşim';
    if (k.anne === b.id || k.baba === b.id) return cins(k, 'Oğlum', 'Kızım', 'Çocuğum');
    if (kardesMi(b, k)) {
      const yb = yil(b.dt), yk = yil(k.dt);
      return yb && yk && yk < yb ? cins(k, 'Ağabeyim', 'Ablam', 'Kardeşim') : 'Kardeşim';
    }
    for (const [p, baba] of [[K.get(b.baba), true], [K.get(b.anne), false]]) {
      if (!p) continue;
      if (p.baba === k.id) return 'Dedem';
      if (p.anne === k.id) return baba ? 'Babaannem' : 'Anneannem';
      if (kardesMi(p, k)) return baba ? cins(k, 'Amcam', 'Halam', 'Babamın kardeşi') : cins(k, 'Dayım', 'Teyzem', 'Annemin kardeşi');
      for (const s of kardesler(p)) {
        if (esMi(s, k)) return cins(k, 'Eniştem', 'Yengem', 'Akrabam');
        if (k.anne === s.id || k.baba === s.id) return 'Kuzenim';
      }
      for (const g of [K.get(p.baba), K.get(p.anne)]) { if (g && g.baba === k.id) return 'Büyük dedem'; if (g && g.anne === k.id) return 'Büyük ninem'; }
    }
    for (const c of cocuklar(b.id)) {
      if (k.anne === c.id || k.baba === c.id) return 'Torunum';
      if (esMi(c, k)) return cins(k, 'Damadım', 'Gelinim', 'Çocuğumun eşi');
    }
    for (const s of kardesler(b)) {
      if (k.anne === s.id || k.baba === s.id) return 'Yeğenim';
      if (esMi(s, k)) return cins(k, 'Eniştem', 'Yengem', 'Kardeşimin eşi');
    }
    for (const e of esler(b)) {
      if (e.baba === k.id) return 'Kayınpederim';
      if (e.anne === k.id) return 'Kayınvalidem';
      if (kardesMi(e, k)) return cins(k, 'Kayınbiraderim', e.c === 'k' ? 'Baldızım' : 'Görümcem', 'Eşimin kardeşi');
      if (k.anne === e.id || k.baba === e.id) return 'Eşimin çocuğu';
    }
    for (const c of cocuklar(b.id)) for (const e of esler(c)) if (e.anne === k.id || e.baba === k.id) return 'Dünürüm';
    return '';
  }
  const gun = (s) => { const m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec((s || '').trim()); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; };
  const yasFark = (a, b) => { let y = b.getFullYear() - a.getFullYear(); if (b.getMonth() < a.getMonth() || (b.getMonth() === a.getMonth() && b.getDate() < a.getDate())) y--; return y; };
  function omur(k) {
    const d = gun(k.dt), v = gun(k.vt);
    if (k.dt && k.vt) return `${k.dt} – ${k.vt}` + (d && v && yasFark(d, v) >= 0 ? ` (${yasFark(d, v)} yaşında)` : '');
    if (k.dt) return `Doğum: ${k.dt}` + (d && yasFark(d, new Date()) >= 0 ? ` · ${yasFark(d, new Date())} yaşında` : '');
    if (k.vt) return `Vefat: ${k.vt}`;
    return 'Tarihler girilmemiş';
  }

  // ---------------------------------------------------------------- koru: herkes tek bir kalıcı düzende durur
  /* Her çift bir dalın ucunda yan yana durur; çocukları o daldan yukarı dallanır. Bir soyun en eski atası gövdenin
     tepesindedir. Evlilikle gelen kişinin kendi ailesi kayıtlıysa yanına ayrı bir ağaç dikilir ve iki ağaç altın bir
     dalla (evlilik bağı) birleşir. Kişiye dokununca düzen değişmez; yalnızca bakış ona kayar. */
  const SY = 118, TH = 150, RXMIN = 108, YAY = 150, TAU = Math.PI * 2;
  let A = null;       // { G, grup, agaclar, kopru, kusak, enAz, kusakSayisi, E, ust }
  let KZ = 1, HK = 1; // haritanın yatay ve düşey büyütmesi: koru büyüdükçe harita da genişler
  /* arazi ağının (ekrandaki üçgenlerin) tam üstündeki yükseklik */
  function agY(x, z) {
    if (!ZEMIN) return 0;
    const u = sinirla((x / (HUCRE * KZ) + YARI) / (IZGARA - 1), 0, 1) * AG, v = sinirla((YARI - z / (HUCRE * KZ)) / (IZGARA - 1), 0, 1) * AG;
    const k0 = Math.min(AG - 1, Math.floor(u)), s0 = Math.min(AG - 1, Math.floor(v)), fu = u - k0, fv = v - s0, N = AG + 1, y = ZEMIN.y;
    const a = y[s0 * N + k0], b = y[s0 * N + k0 + 1], c2 = y[(s0 + 1) * N + k0], d = y[(s0 + 1) * N + k0 + 1];
    return (fu + fv <= 1 ? a + (b - a) * fu + (c2 - a) * fv : d + (c2 - d) * (1 - fu) + (b - d) * (1 - fv)) * HK;
  }
  function kur() {
    A = null; KZ = 1; HK = 1;
    const hepsi = [...K.values()].sort(yasSirasi);
    if (!hepsi.length) return;
    const b = ben() || hepsi[0];
    const cm = new Map();
    for (const k of hepsi) for (const p of new Set([k.anne, k.baba])) if (p) { if (!cm.has(p)) cm.set(p, []); cm.get(p).push(k); }
    const cocukOf = (id) => cm.get(id) || [];
    /* kan bağı: benim atalarım ve onların bütün torunları */
    const ata = new Set(), kan = new Set();
    const cik = (k) => { if (!k || ata.has(k.id)) return; ata.add(k.id); cik(K.get(k.anne)); cik(K.get(k.baba)); };
    cik(b);
    const in_ = (id) => { if (kan.has(id)) return; kan.add(id); for (const c of cocukOf(id)) in_(c.id); };
    for (const id of ata) in_(id);
    /* kuşak: ben 0; anne baba −1, çocuklar +1, eşler aynı kuşak */
    const kusak = new Map();
    const yay = (bas) => {
      const kuyruk = [bas]; kusak.set(bas.id, 0);
      while (kuyruk.length) {
        const k = kuyruk.shift(), n = kusak.get(k.id);
        const git = (x, m) => { if (x && !kusak.has(x.id)) { kusak.set(x.id, m); kuyruk.push(x); } };
        git(K.get(k.anne), n - 1); git(K.get(k.baba), n - 1);
        for (const e of esler(k)) git(e, n);
        for (const c of cocukOf(k.id)) git(c, n + 1);
      }
    };
    yay(b);
    for (const k of hepsi) if (!kusak.has(k.id)) yay(k);
    let enAz = Infinity, enCok = -Infinity;
    for (const n of kusak.values()) { enAz = Math.min(enAz, n); enCok = Math.max(enCok, n); }
    /* çiftler: eşler ve ortak çocuğu olan anne babalar */
    const cift = new Map();
    const ciftEkle = (x, y) => { if (!K.has(x) || !K.has(y) || x === y) return; const a = x < y ? x + '|' + y : y + '|' + x; if (!cift.has(a)) cift.set(a, [K.get(x), K.get(y)]); };
    for (const k of hepsi) { for (const e of k.es) ciftEkle(k.id, e); if (k.anne && k.baba) ciftEkle(k.anne, k.baba); }
    const ebeveynli = (k) => !!(k.anne || k.baba);
    /* çiftte dalın sahibi: kan bağı olan; ikisi de öyleyse ya da hiçbiri değilse erkek tarafı, sonra ana babası kayıtlı olan */
    const sahip = (x, y) => {
      const kx = kan.has(x.id), ky = kan.has(y.id);
      if (kx !== ky) return kx ? x : y;
      const ex = ebeveynli(x), ey = ebeveynli(y);
      if (!kx && ex !== ey) return ex ? x : y;
      if (x.c !== y.c) { if (x.c === 'e') return x; if (y.c === 'e') return y; }
      if (ex !== ey) return ex ? x : y;
      return yasSirasi(x, y) <= 0 ? x : y;
    };
    const konuk = new Map(); // dalın konuğu -> yanında durduğu kişi
    const kokBul = (id) => { let n = 0; while (konuk.has(id) && n++ < 60) id = konuk.get(id); return id; };
    const ciftler = [...cift.values()].sort((p, q) => Number(kan.has(q[0].id) || kan.has(q[1].id)) - Number(kan.has(p[0].id) || kan.has(p[1].id)));
    for (const [x, y] of ciftler) {
      let h = sahip(x, y), g = h === x ? y : x;
      if (konuk.has(g.id)) { if (konuk.has(h.id) || kan.has(h.id)) continue; [h, g] = [g, h]; }
      if (kokBul(h.id) === g.id) continue;
      konuk.set(g.id, h.id);
    }
    /* dal grupları: dalın sahibi ve yanındakiler */
    const yanlar = new Map();
    for (const [g, h] of konuk) { if (!yanlar.has(h)) yanlar.set(h, []); yanlar.get(h).push(g); }
    const G = [], grup = new Map();
    const grupAc = (k) => {
      const no = G.length, kisiler = [];
      const gez = (id) => { if (grup.has(id)) return; grup.set(id, no); kisiler.push(id); for (const x of yanlar.get(id) || []) gez(x); };
      gez(k.id);
      G.push({ no, kisiler, capa: k.id, ust: -1, cocuk: [], d: 0, a: 0, agac: -1, pos: [0, 0, 0] });
    };
    for (const k of hepsi) if (!konuk.has(k.id)) grupAc(k);
    for (const k of hepsi) if (!grup.has(k.id)) grupAc(k);
    for (const g of G) {
      const k = K.get(g.capa);
      for (const x of [K.get(k.baba), K.get(k.anne)]) if (x && grup.get(x.id) !== g.no) { g.ust = grup.get(x.id); break; }
    }
    for (const g of G) { let u = g.ust, n = 0; while (u >= 0 && n++ <= G.length) { if (u === g.no) { g.ust = -1; break; } u = G[u].ust; } } // bozuk veride döngü olmasın
    for (const g of G) if (g.ust >= 0) G[g.ust].cocuk.push(g.no);
    for (const g of G) g.cocuk.sort((x, y) => yasSirasi(K.get(G[x].capa), K.get(G[y].capa)));
    /* evlilik bağları: dala konuk gelen kişinin kendi ana babasının dalından uzanır */
    const kopru = [];
    for (const g of G) for (const id of g.kisiler) {
      const k = K.get(id);
      for (const x of [K.get(k.baba), K.get(k.anne)]) {
        if (!x) continue;
        const pg = grup.get(x.id);
        if (pg === g.no || (id === g.capa && pg === g.ust)) continue;
        if (!kopru.some((q) => q.kimden === pg && q.kisi === id)) kopru.push({ kimden: pg, kime: g.no, kisi: id });
      }
    }
    /* ağaçlar: kök gövdenin tepesinde; her kuşak bir halka dışarıda ve bir kat yukarıda */
    const agaclar = [];
    for (const g of G) {
      if (g.ust >= 0) continue;
      const agir = new Map();
      const say = (n) => { const alt = G[n].cocuk.reduce((s, c) => s + say(c), 0), w = alt || 1 + (G[n].kisiler.length - 1) * 0.5; agir.set(n, w); return w; };
      say(g.no);
      let maxD = 0, adet = 0;
      const no = agaclar.length;
      const yer = (n, d, a0, a1) => {
        const x = G[n];
        x.agac = no; x.d = d; x.a = (a0 + a1) / 2; maxD = Math.max(maxD, d); adet += x.kisiler.length;
        let a = a0;
        for (const c of x.cocuk) { const pay = (a1 - a0) * agir.get(c) / agir.get(n); yer(c, d + 1, a, a + pay); a += pay; }
      };
      yer(g.no, 0, 0, TAU);
      const RX = Math.max(RXMIN, agir.get(g.no) * YAY / (TAU * Math.max(1, maxD)));
      agaclar.push({ kok: g.no, maxD, RX, R: Math.max(150, RX * maxD + 85), adet, x: 0, y: 0, z: 0 });
    }
    const yerel = (g) => { const t = agaclar[g.agac]; return [Math.sin(g.a) * g.d * t.RX, Math.cos(g.a) * g.d * t.RX]; };
    const ana = G[grup.get(b.id)].agac, konan = [ana];
    let sayac = 0;
    for (const i of agaclar.map((_, n) => n).filter((n) => n !== ana).sort((p, q) => agaclar[q].adet - agaclar[p].adet)) {
      const t = agaclar[i];
      let a0 = null; // evlilik bağıyla bağlı olduğu dalın yönüne dikilir
      for (const q of kopru) {
        const x = G[q.kimden], y = G[q.kime], obur = x.agac === i ? y : y.agac === i ? x : null;
        if (!obur || obur.agac === i || !konan.includes(obur.agac)) continue;
        const o = agaclar[obur.agac], [lx, lz] = yerel(obur), wx = o.x + lx, wz = o.z + lz;
        if (Math.hypot(wx, wz) > 20) { a0 = Math.atan2(wx, wz); break; }
      }
      if (a0 == null) a0 = 2.2 + sayac++ * 2.4;
      let kondu = false;
      for (let halka = 0; halka < 14 && !kondu; halka++) for (let s = 0; s < 18 && !kondu; s++) {
        const a = a0 + (s % 2 ? 1 : -1) * Math.ceil(s / 2) * 0.35, r = agaclar[ana].R + t.R + 24 + halka * 130;
        const x = Math.sin(a) * r, z = Math.cos(a) * r;
        if (konan.every((j) => Math.hypot(agaclar[j].x - x, agaclar[j].z - z) >= agaclar[j].R + t.R + 20)) { t.x = x; t.z = z; kondu = true; }
      }
      if (!kondu) { const r = agaclar[ana].R + t.R + 24 + (14 + konan.length) * 130; t.x = Math.sin(a0) * r; t.z = Math.cos(a0) * r; } // yer bulunamazsa en dışa
      konan.push(i);
    }
    /* koru haritanın ortasına alınır; bakış haritaya değil, dalların kapladığı alana göre ayarlanır */
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const g of G) { const t = agaclar[g.agac], [lx, lz] = yerel(g); x0 = Math.min(x0, t.x + lx); x1 = Math.max(x1, t.x + lx); z0 = Math.min(z0, t.z + lz); z1 = Math.max(z1, t.z + lz); }
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    for (const t of agaclar) { t.x -= mx; t.z -= mz; }
    let E = 0;
    for (const g of G) { const t = agaclar[g.agac], [lx, lz] = yerel(g); E = Math.max(E, Math.hypot(t.x + lx, t.z + lz)); }
    E = Math.max(150, E + 70);
    KZ = Math.max(1, (E + 110) / 398); HK = Math.sqrt(KZ);
    for (const t of agaclar) t.y = agY(t.x, t.z);
    let ust = 0;
    for (const g of G) { const t = agaclar[g.agac], [lx, lz] = yerel(g); g.pos = [t.x + lx, t.y + TH + g.d * SY, t.z + lz]; ust = Math.max(ust, g.pos[1]); }
    A = { G, grup, agaclar, kopru, kusak, enAz, kusakSayisi: enCok - enAz + 1, E, ust: ust + 95 };
  }
  const renkNo = (k) => (A && A.kusak.has(k.id) ? (A.kusak.get(k.id) - A.enAz) % 6 : 0);
  const kusakNo = (k) => (A && A.kusak.has(k.id) ? A.kusak.get(k.id) - A.enAz + 1 : 1);

  // ---------------------------------------------------------------- sahne: düşük poligonlu maket (WebGL)
  const rk = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const KABUK = rk('#6d4a33'), YAPRAK_R = ['#3f8a3f', '#57a548', '#86bf58'].map(rk), SOLUK = rk('#a3a98c'), BAG = rk('#d9a93e'), DUVAR = rk('#8b6a48'), KAIDE = rk('#f1e7d2');
  const KUSAK_R = ['#c8553d', '#d4912a', '#4f9a3c', '#2a8a92', '#4b62b0', '#8a4f9e'].map(rk);
  const koyu = () => document.documentElement.dataset.tema === 'koyu';
  const tohum = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; };
  let KATI = [], SAYDAM = [];
  /* ic: cismin içindeki bir nokta; yüzeyin dışa baktığı yön ona göre bulunur (düz gölgeleme) */
  function ucgen(a, b, c, r, ic) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const n = Math.hypot(nx, ny, nz) || 1;
    nx /= n; ny /= n; nz /= n;
    if (ic && nx * (a[0] - ic[0]) + ny * (a[1] - ic[1]) + nz * (a[2] - ic[2]) < 0) { nx = -nx; ny = -ny; nz = -nz; }
    KATI.push(a[0], a[1], a[2], nx, ny, nz, r[0], r[1], r[2], b[0], b[1], b[2], nx, ny, nz, r[0], r[1], r[2], c[0], c[1], c[2], nx, ny, nz, r[0], r[1], r[2]);
  }
  const dortgen = (a, b, c, d, r, ic) => { ucgen(a, b, c, r, ic); ucgen(a, c, d, r, ic); };
  const sUcgen = (a, b, c, ra, rb, rc) => { SAYDAM.push(a[0], a[1], a[2], ra[0], ra[1], ra[2], ra[3], b[0], b[1], b[2], rb[0], rb[1], rb[2], rb[3], c[0], c[1], c[2], rc[0], rc[1], rc[2], rc[3]); };
  /* eğri boyunca incelen dal */
  function tup(P0, P1, P2, P3, w0, w1, renk, N, M) {
    const nokta = (t) => { const u = 1 - t, o = []; for (let i = 0; i < 3; i++) o.push(u * u * u * P0[i] + 3 * u * u * t * P1[i] + 3 * u * t * t * P2[i] + t * t * t * P3[i]); return o; };
    let once = null, onceC = null, bx = 1, by = 0, bz = 0;
    for (let i = 0; i <= N; i++) {
      const t = i / N, C = nokta(t), C1 = nokta(Math.max(0, t - 0.02)), C2 = nokta(Math.min(1, t + 0.02));
      let tx = C2[0] - C1[0], ty = C2[1] - C1[1], tz = C2[2] - C1[2];
      const tl = Math.hypot(tx, ty, tz) || 1;
      tx /= tl; ty /= tl; tz /= tl;
      /* yan yön bir önceki halkadan taşınır: dal burulmaz */
      let d = bx * tx + by * ty + bz * tz;
      bx -= tx * d; by -= ty * d; bz -= tz * d;
      let bl = Math.hypot(bx, by, bz);
      if (bl < 1e-4) { bx = Math.abs(ty) > 0.9 ? 1 : 0; by = Math.abs(ty) > 0.9 ? 0 : 1; bz = 0; d = bx * tx + by * ty + bz * tz; bx -= tx * d; by -= ty * d; bz -= tz * d; bl = Math.hypot(bx, by, bz) || 1; }
      bx /= bl; by /= bl; bz /= bl;
      const cx = by * tz - bz * ty, cy = bz * tx - bx * tz, cz = bx * ty - by * tx, w = w0 + (w1 - w0) * t, halka = [];
      for (let j = 0; j < M; j++) { const a = j / M * TAU, co = Math.cos(a) * w, si = Math.sin(a) * w; halka.push([C[0] + bx * co + cx * si, C[1] + by * co + cy * si, C[2] + bz * co + cz * si]); }
      if (once) for (let j = 0; j < M; j++) { const j2 = (j + 1) % M; dortgen(once[j], once[j2], halka[j2], halka[j], renk, onceC); }
      once = halka; onceC = C;
    }
  }
  function koni(m, y0, y1, r0, r1, n, renk) {
    for (let j = 0; j < n; j++) {
      const a0 = j / n * TAU, a1 = (j + 1) / n * TAU, s0 = Math.sin(a0), c0 = Math.cos(a0), s1 = Math.sin(a1), c1 = Math.cos(a1);
      dortgen([m[0] + s0 * r0, y0, m[2] + c0 * r0], [m[0] + s1 * r0, y0, m[2] + c1 * r0], [m[0] + s1 * r1, y1, m[2] + c1 * r1], [m[0] + s0 * r1, y1, m[2] + c0 * r1], renk, [m[0], (y0 + y1) / 2, m[2]]);
    }
  }
  let IKO = null; // 80 yüzlü küre: yaprak öbekleri
  function ikoHazirla() {
    if (IKO) return;
    const n3 = (p) => { const l = Math.hypot(p[0], p[1], p[2]); return [p[0] / l, p[1] / l, p[2] / l]; }, orta = (p, q) => n3([p[0] + q[0], p[1] + q[1], p[2] + q[2]]);
    const t = (1 + Math.sqrt(5)) / 2;
    const v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(n3);
    const f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    IKO = [];
    for (const [a, b, c] of f) { const ab = orta(v[a], v[b]), bc = orta(v[b], v[c]), ca = orta(v[c], v[a]); IKO.push([v[a], ab, ca], [v[b], bc, ab], [v[c], ca, bc], [ab, bc, ca]); }
  }
  function yaprakTopu(c, s, renk, r) {
    const a = r() * TAU, b = r() * TAU, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), ez = 0.8 + r() * 0.22, ton = 0.93 + r() * 0.14;
    const rr = [renk[0] * ton, renk[1] * ton, renk[2] * ton];
    const don = (p) => { const x = p[0] * ca - p[2] * sa, z = p[0] * sa + p[2] * ca, y = p[1] * cb - z * sb, z2 = p[1] * sb + z * cb; return [c[0] + x * s, c[1] + y * s * ez, c[2] + z2 * s]; };
    for (const f of IKO) ucgen(don(f[0]), don(f[1]), don(f[2]), rr, c);
  }
  /* zemine serilen halka (kuşak çizgisi) ve yumuşak gölge */
  function halka(cx, cz, r, w, renk, alfa) {
    const n = Math.max(48, Math.round(r / 5)), R4 = [renk[0], renk[1], renk[2], alfa];
    let o = null;
    for (let j = 0; j <= n; j++) {
      const a = j / n * TAU, s = Math.sin(a), c2 = Math.cos(a);
      const ic = [cx + s * (r - w), 0, cz + c2 * (r - w)], dis = [cx + s * (r + w), 0, cz + c2 * (r + w)];
      ic[1] = agY(ic[0], ic[2]) + 2.6; dis[1] = agY(dis[0], dis[2]) + 2.6;
      if (o) { sUcgen(o[0], o[1], dis, R4, R4, R4); sUcgen(o[0], dis, ic, R4, R4, R4); }
      o = [ic, dis];
    }
  }
  function golge(cx, cz, r) {
    const n = 36, m = [cx, agY(cx, cz) + 1.6, cz], koyuR = [0.05, 0.09, 0.05, 0.3], ortaR = [0.05, 0.09, 0.05, 0.2], bos = [0.05, 0.09, 0.05, 0];
    let o = null;
    for (let j = 0; j <= n; j++) {
      const a = j / n * TAU, s = Math.sin(a), c2 = Math.cos(a);
      const p = [cx + s * r * 0.5, 0, cz + c2 * r * 0.5], q = [cx + s * r, 0, cz + c2 * r];
      p[1] = agY(p[0], p[2]) + 1.6; q[1] = agY(q[0], q[2]) + 1.6;
      if (o) { sUcgen(m, o[0], p, koyuR, ortaR, ortaR); sUcgen(o[0], o[1], q, ortaR, bos, bos); sUcgen(o[0], q, p, ortaR, bos, ortaR); }
      o = [p, q];
    }
  }

  let gl = null, PR = null, TB = null, kayip = false, hazir = false, kirli = true;
  let tuval = null, W = 0, H = 0, adetKati = 0, adetSaydam = 0;
  const FOV = 36 * Math.PI / 180;
  const VS_K = 'attribute vec3 aK;attribute vec3 aN;attribute vec3 aR;uniform mat4 uM;uniform vec2 uKay;uniform vec3 uGunes;uniform vec3 uGunesR;uniform vec3 uGok;uniform vec3 uYer;varying vec3 vR;void main(){float d=max(dot(aN,uGunes),0.);vR=aR*(mix(uYer,uGok,aN.y*.5+.5)+uGunesR*d);vec4 p=uM*vec4(aK,1.);p.xy+=uKay*p.w;gl_Position=p;}';
  const FS_K = 'precision mediump float;varying vec3 vR;void main(){gl_FragColor=vec4(vR,1.);}';
  const VS_S = 'attribute vec3 aK;attribute vec4 aR;uniform mat4 uM;uniform vec2 uKay;varying vec4 vR;void main(){vR=aR;vec4 p=uM*vec4(aK,1.);p.xy+=uKay*p.w;gl_Position=p;}';
  const FS_S = 'precision mediump float;varying vec4 vR;void main(){gl_FragColor=vR;}';
  const VS_Z = 'attribute vec3 aK;attribute vec2 aUv;uniform mat4 uM;uniform vec2 uKay;varying vec2 vUv;void main(){vUv=aUv;vec4 p=uM*vec4(aK,1.);p.xy+=uKay*p.w;gl_Position=p;}';
  const FS_Z = 'precision mediump float;uniform sampler2D uDoku;uniform vec3 uTon;varying vec2 vUv;void main(){vec2 d=vUv-.5;if(dot(d,d)>.2025)discard;gl_FragColor=vec4(texture2D(uDoku,vUv).rgb*uTon,1.);}';
  function glKur() {
    gl = null;
    try { gl = tuval.getContext('webgl', { antialias: true, alpha: true }) || tuval.getContext('experimental-webgl', { antialias: true, alpha: true }); } catch { gl = null; }
    if (!gl) return;
    try {
      const derle = (tur, kod) => { const s = gl.createShader(tur); gl.shaderSource(s, kod); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('gölgelendirici'); return s; };
      const program = (vs, fs, adlar) => {
        const p = gl.createProgram();
        gl.attachShader(p, derle(gl.VERTEX_SHADER, vs)); gl.attachShader(p, derle(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('program');
        const o = { p };
        for (const a of adlar) o[a] = a[0] === 'a' ? gl.getAttribLocation(p, a) : gl.getUniformLocation(p, a);
        return o;
      };
      PR = {
        k: program(VS_K, FS_K, ['aK', 'aN', 'aR', 'uM', 'uKay', 'uGunes', 'uGunesR', 'uGok', 'uYer']),
        s: program(VS_S, FS_S, ['aK', 'aR', 'uM', 'uKay']),
        z: program(VS_Z, FS_Z, ['aK', 'aUv', 'uM', 'uKay', 'uDoku', 'uTon']),
      };
      TB = { kati: gl.createBuffer(), saydam: gl.createBuffer(), zemin: gl.createBuffer(), zeminI: gl.createBuffer(), doku: gl.createTexture() };
      const ix = new Uint16Array(AG * AG * 6), N = AG + 1;
      for (let s = 0, o = 0; s < AG; s++) for (let k = 0; k < AG; k++) { const a = s * N + k, b = a + 1, c2 = a + N, d = c2 + 1; ix[o++] = a; ix[o++] = c2; ix[o++] = b; ix[o++] = b; ix[o++] = c2; ix[o++] = d; }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, TB.zeminI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
      gl.bindTexture(gl.TEXTURE_2D, TB.doku);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, DOKU, DOKU, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(ZEMIN.doku.buffer));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      kayip = false;
    } catch { gl = null; }
  }
  let yaricapTaban = 398;
  function sahneKur() {
    if (!gl || kayip) return;
    ikoHazirla();
    KATI = []; SAYDAM = [];
    const RB = 397.8 * KZ, N = AG + 1, gen = (IZGARA - 1) * HUCRE * KZ, zv = new Float32Array(N * N * 5);
    yaricapTaban = RB;
    for (let s = 0; s < N; s++) for (let k = 0; k < N; k++) { const o = (s * N + k) * 5; zv[o] = (k / AG - 0.5) * gen; zv[o + 1] = ZEMIN.y[s * N + k] * HK; zv[o + 2] = (0.5 - s / AG) * gen; zv[o + 3] = k / AG; zv[o + 4] = s / AG; }
    gl.bindBuffer(gl.ARRAY_BUFFER, TB.zemin); gl.bufferData(gl.ARRAY_BUFFER, zv, gl.STATIC_DRAW);
    /* maketin kenarı: toprak kesiti ve açık renkli kaide */
    const kenar = [], KN = 168;
    let enAlt = Infinity;
    for (let j = 0; j <= KN; j++) { const a = j / KN * TAU, x = Math.sin(a) * RB * 0.996, z = Math.cos(a) * RB * 0.996, y = agY(x, z) + 1.2; kenar.push([x, y, z]); enAlt = Math.min(enAlt, y); }
    const YT = enAlt - 44 * HK, YA = YT - 26 * HK, RK = RB * 1.045;
    for (let j = 0; j < KN; j++) { const p = kenar[j], q = kenar[j + 1]; dortgen(p, q, [q[0], YT, q[2]], [p[0], YT, p[2]], DUVAR, [0, YT, 0]); }
    for (let j = 0; j < 72; j++) {
      const a0 = j / 72 * TAU, a1 = (j + 1) / 72 * TAU, s0 = Math.sin(a0), c0 = Math.cos(a0), s1 = Math.sin(a1), c1 = Math.cos(a1);
      dortgen([s0 * RB * 0.98, YT, c0 * RB * 0.98], [s1 * RB * 0.98, YT, c1 * RB * 0.98], [s1 * RK, YT, c1 * RK], [s0 * RK, YT, c0 * RK], KAIDE, [0, -1e6, 0]);
      dortgen([s0 * RK, YT, c0 * RK], [s1 * RK, YT, c1 * RK], [s1 * RK, YA, c1 * RK], [s0 * RK, YA, c0 * RK], KAIDE, [0, (YT + YA) / 2, 0]);
    }
    if (A) {
      const { G, agaclar, kopru, kusak, enAz } = A;
      for (const t of agaclar) {
        const f = sinirla(0.72 + t.adet * 0.035, 0.72, 1.6), m = [t.x, 0, t.z];
        koni(m, t.y - 8, t.y + TH, 25 * f, 13 * f, 9, KABUK);
        for (let i = 0; i < 5; i++) {
          const a = i / 5 * TAU + 0.4, s = Math.sin(a), c2 = Math.cos(a), ux = t.x + s * 64 * f, uz = t.z + c2 * 64 * f;
          tup([t.x + s * 8 * f, t.y + 44, t.z + c2 * 8 * f], [t.x + s * 26 * f, t.y + 26, t.z + c2 * 26 * f], [t.x + s * 44 * f, agY(ux, uz) + 9, t.z + c2 * 44 * f], [ux, agY(ux, uz) - 2, uz], 10 * f, 2, KABUK, 6, 5);
        }
        golge(t.x, t.z, t.R * 0.86);
        const k0 = kusak.get(G[t.kok].capa) - enAz;
        for (let d = 1; d <= t.maxD; d++) halka(t.x, t.z, d * t.RX, 3.2, KUSAK_R[(k0 + d) % 6], 0.72);
      }
      for (const g of G) {
        const C = g.pos;
        if (g.ust >= 0) {
          const P = G[g.ust].pos, w = Math.max(3.4, 12.5 - (g.d - 1) * 3.2);
          tup(P, [P[0], P[1] + SY * 0.55, P[2]], [C[0] + (P[0] - C[0]) * 0.22, C[1] - SY * 0.2, C[2] + (P[2] - C[2]) * 0.22], C, w, w * 0.5, KABUK, 16, 6);
        }
        /* bilgi girildikçe yapraklanır: her kişi doluluğu kadar yaprak öbeği verir */
        const r = tohum(g.capa);
        let sira = 0;
        for (const id of g.kisiler) {
          const k = K.get(id), n = 1 + Math.round(doluluk(k) * 4);
          for (let i = 0; i < n && sira < 9; i++, sira++) {
            const a = r() * TAU, rr = sira ? 16 + r() * 26 : 0, s = (sira ? 19 : 24) + r() * 12;
            yaprakTopu([C[0] + Math.sin(a) * rr, C[1] + 30 + r() * 28, C[2] + Math.cos(a) * rr], s, k.vt ? SOLUK : YAPRAK_R[sira % 3], r);
          }
        }
      }
      for (const q of kopru) {
        const P = G[q.kimden].pos, C = G[q.kime].pos, uz = Math.hypot(C[0] - P[0], C[2] - P[2]), tepe = Math.max(P[1], C[1]) + 70 + uz * 0.16;
        tup(P, [P[0], P[1] + SY * 0.8, P[2]], [(P[0] + C[0]) / 2, tepe, (P[2] + C[2]) / 2], C, 4.6, 2.4, BAG, 22, 5);
      }
    }
    adetKati = KATI.length / 9; adetSaydam = SAYDAM.length / 7;
    gl.bindBuffer(gl.ARRAY_BUFFER, TB.kati); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(KATI), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, TB.saydam); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(SAYDAM), gl.STATIC_DRAW);
    KATI = []; SAYDAM = [];
    kirli = true;
  }

  // ---------------------------------------------------------------- bakış: çevresinde dönen kamera
  const kam = { th: 0.6, ph: 1.22, uz: 1200, h: [0, 300, 0] }, hedef = { th: 0.6, ph: 1.22, uz: 1200, h: [0, 300, 0] };
  const MVP = new Float32Array(16), kay = [0, 0];
  let fit = 1200, fitY = 300, egim = 1.18, yakinD = 8, kare = 0, hareket = 0, secili = '';
  function boyutla() {
    if (!tuval) return;
    const w = tuval.clientWidth, h = tuval.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (tuval.width !== Math.round(w * dpr) || tuval.height !== Math.round(h * dpr)) { tuval.width = Math.round(w * dpr); tuval.height = Math.round(h * dpr); }
    W = w; H = h;
  }
  /* açık kart ağacın üstünü örtmesin: bakış kartın boş bıraktığı alana ortalanır */
  function gorunum() {
    boyutla();
    if (!W || !H) return;
    const sahne = tuval.parentElement, kart = $('soy-kart'), dar = W < 720, acik = !kart.hidden;
    sahne.classList.toggle('dar', dar);
    const ox = acik && !dar ? (kart.offsetWidth + 12) / 2 : 0, oy = acik && dar ? kart.offsetHeight / 2 : 0;
    kay[0] = -2 * ox / W; kay[1] = 2 * oy / H;
    const aw = W - ox * 2, ah = Math.max(120, H - oy * 2), tan = Math.tan(FOV / 2);
    const ust = A ? A.ust : 220, yay = A ? A.E : yaricapTaban * 1.02;
    egim = aw < ah ? 1.0 : 1.18; // dik ekranda biraz daha yukarıdan bakılır: dallar ekranda yayılır
    const dik = ust * Math.sin(egim) + 2 * yay * Math.cos(egim);
    fit = Math.max(dik / 2 / tan * (H / ah), yay / tan / (aw / H)) * 1.1; fitY = A ? A.ust * 0.42 : 30;
    kirli = true;
  }
  function ortala(aninda) {
    hedef.h = [0, fitY, 0]; hedef.uz = fit; hedef.ph = egim; hareket = performance.now();
    if (aninda) { kam.th = hedef.th; kam.ph = hedef.ph; kam.uz = hedef.uz; kam.h = [0, fitY, 0]; }
    kirli = true;
  }
  const yaklastir = (f) => { hedef.uz = sinirla(hedef.uz * f, fit * 0.08, fit * 2.2); hareket = performance.now(); kirli = true; };
  function odakla(id) {
    const g = A && A.G[A.grup.get(id)];
    if (!g) return;
    hedef.h = [g.pos[0], g.pos[1] + 12, g.pos[2]];
    hedef.uz = Math.min(hedef.uz, Math.max(fit * 0.2, H / (2 * Math.tan(FOV / 2) * 0.72)));
    hareket = performance.now(); kirli = true;
  }
  function matris() {
    const sp = Math.sin(kam.ph), ex = kam.h[0] + kam.uz * sp * Math.sin(kam.th), ey = kam.h[1] + kam.uz * Math.cos(kam.ph), ez = kam.h[2] + kam.uz * sp * Math.cos(kam.th);
    let zx = ex - kam.h[0], zy = ey - kam.h[1], zz = ez - kam.h[2];
    const zl = Math.hypot(zx, zy, zz) || 1;
    zx /= zl; zy /= zl; zz /= zl;
    let xx = zz, xy = 0, xz = -zx; // (0,1,0) × z
    const xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    yakinD = Math.max(6, kam.uz * 0.04);
    const uzak = kam.uz * 5 + 6000, f = 1 / Math.tan(FOV / 2), en = W / H;
    const a = f / en, c2 = (uzak + yakinD) / (yakinD - uzak), d = 2 * uzak * yakinD / (yakinD - uzak);
    const tx = -(xx * ex + xy * ey + xz * ez), ty = -(yx * ex + yy * ey + yz * ez), tz = -(zx * ex + zy * ey + zz * ez);
    /* MVP = izdüşüm × bakış (sütun sıralı) */
    MVP[0] = a * xx; MVP[1] = f * yx; MVP[2] = c2 * zx; MVP[3] = -zx;
    MVP[4] = a * xy; MVP[5] = f * yy; MVP[6] = c2 * zy; MVP[7] = -zy;
    MVP[8] = a * xz; MVP[9] = f * yz; MVP[10] = c2 * zz; MVP[11] = -zz;
    MVP[12] = a * tx; MVP[13] = f * ty; MVP[14] = c2 * tz + d; MVP[15] = -tz;
  }
  function parcaCiz(p, tampon, adim, duzen, is) {
    gl.useProgram(p.p);
    gl.uniformMatrix4fv(p.uM, false, MVP); gl.uniform2f(p.uKay, kay[0], kay[1]);
    gl.bindBuffer(gl.ARRAY_BUFFER, tampon);
    for (const [ad, n, o] of duzen) { gl.enableVertexAttribArray(p[ad]); gl.vertexAttribPointer(p[ad], n, gl.FLOAT, false, adim, o); }
    is();
    for (const [ad] of duzen) gl.disableVertexAttribArray(p[ad]);
  }
  function sahneCiz() {
    const gece = koyu();
    gl.viewport(0, 0, tuval.width, tuval.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true);
    parcaCiz(PR.z, TB.zemin, 20, [['aK', 3, 0], ['aUv', 2, 12]], () => {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TB.doku); gl.uniform1i(PR.z.uDoku, 0);
      if (gece) gl.uniform3f(PR.z.uTon, 0.5, 0.56, 0.8); else gl.uniform3f(PR.z.uTon, 1.04, 1.03, 1);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, TB.zeminI); gl.drawElements(gl.TRIANGLES, AG * AG * 6, gl.UNSIGNED_SHORT, 0);
    });
    if (adetKati) parcaCiz(PR.k, TB.kati, 36, [['aK', 3, 0], ['aN', 3, 12], ['aR', 3, 24]], () => {
      gl.uniform3f(PR.k.uGunes, 0.352, 0.834, 0.426);
      if (gece) { gl.uniform3f(PR.k.uGunesR, 0.3, 0.34, 0.5); gl.uniform3f(PR.k.uGok, 0.42, 0.48, 0.7); gl.uniform3f(PR.k.uYer, 0.2, 0.22, 0.34); } else { gl.uniform3f(PR.k.uGunesR, 0.66, 0.62, 0.54); gl.uniform3f(PR.k.uGok, 0.62, 0.66, 0.72); gl.uniform3f(PR.k.uYer, 0.36, 0.33, 0.3); }
      gl.drawArrays(gl.TRIANGLES, 0, adetKati);
    });
    if (adetSaydam) {
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -3);
      parcaCiz(PR.s, TB.saydam, 28, [['aK', 3, 0], ['aR', 4, 12]], () => gl.drawArrays(gl.TRIANGLES, 0, adetSaydam));
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.disable(gl.BLEND);
    }
  }
  const azHareket = window.matchMedia('(prefers-reduced-motion: reduce)');
  function kareCiz(simdi) {
    kare = requestAnimationFrame(kareCiz);
    if (!$('dlg-soy').open || !W) return;
    const k = azHareket.matches ? 1 : 0.14;
    if (!azHareket.matches && !parmak.size && !secili && !$('dlg-soy-kisi').open && simdi - hareket > 6000) hedef.th += 0.0011;
    const fark = Math.abs(hedef.th - kam.th) + Math.abs(hedef.ph - kam.ph) + Math.abs(hedef.uz - kam.uz) / kam.uz + (Math.abs(hedef.h[0] - kam.h[0]) + Math.abs(hedef.h[1] - kam.h[1]) + Math.abs(hedef.h[2] - kam.h[2])) / kam.uz;
    if (fark < 2e-4 && !kirli) return;
    kam.th += (hedef.th - kam.th) * k; kam.ph += (hedef.ph - kam.ph) * k; kam.uz += (hedef.uz - kam.uz) * k;
    for (let i = 0; i < 3; i++) kam.h[i] += (hedef.h[i] - kam.h[i]) * k;
    kirli = false;
    matris();
    if (gl && !kayip) sahneCiz();
    etiketYerles();
  }

  // ---------------------------------------------------------------- ad etiketleri: dalların ucunda, yakınlaştıkça ayrıntılanır
  let ETIKET = []; // { el, g, sev, gor, secili }
  function rozet(k, sinif) {
    const a = el('span', `soy-av ${sinif || ''} k${renkNo(k)}${k.vt ? ' vefat' : ''}${k.f ? '' : ' bos'}`);
    if (k.f) { const i = el('img'); i.src = k.f; i.alt = ''; i.draggable = false; a.appendChild(i); } else a.textContent = basHarf(k);
    return a;
  }
  function etiket(k) {
    const b = dugme(`soy-etiket${k.vt ? ' vefat' : ''}${k.ben ? ' ben' : ''}${k.id === secili ? ' secili' : ''}`, '', () => { if (performance.now() - surukleme > 350) sec(k.id); });
    b.dataset.id = k.id;
    b.setAttribute('aria-label', `${tamAd(k)}${yillar(k) ? ', ' + yillar(k) : ''}. Kartı aç`);
    const y = el('span', 'soy-et-yazi');
    y.append(el('b', 'kisa', k.ad || tamAd(k)), el('b', 'uzun', tamAd(k)));
    if (yillar(k)) y.appendChild(el('small', '', yillar(k)));
    b.append(rozet(k), y);
    return b;
  }
  function etiketCiz() {
    const kutu = $('soy-etiketler');
    kutu.replaceChildren(); ETIKET = [];
    kutu.classList.toggle('duz', !gl);
    if (!A) return;
    if (!gl) { // üç boyut açılamayan cihazda: aynı etiketler kuşak kuşak dizilir
      kutu.appendChild(el('p', '', 'Bu cihazda üç boyutlu görünüm açılamadı; ağaç en yaşlı kuşaktan başlayarak listelendi.'));
      const sira = [];
      for (const k of [...K.values()].sort(yasSirasi)) { const n = kusakNo(k); (sira[n] = sira[n] || el('div', 'soy-dugum s2')).appendChild(etiket(k)); }
      kutu.append(...sira.filter(Boolean));
      return;
    }
    for (const g of A.G) {
      const d = el('div', 'soy-dugum s0');
      for (const id of g.kisiler) d.appendChild(etiket(K.get(id)));
      d.style.visibility = 'hidden';
      kutu.appendChild(d);
      ETIKET.push({ el: d, g, sev: 0, gor: false, secili: g.kisiler.includes(secili), ben: g.kisiler.some((id) => K.get(id).ben), boy: [], sx: 0, sy: 0, w: 0, ist: 0 });
    }
  }
  function etiketYerles() {
    const tan = Math.tan(FOV / 2), esik = ETIKET.length <= 12 ? 0.2 : ETIKET.length <= 30 ? 0.28 : 0.36; // az kişide adlar uzaktan da okunur
    const gorunen = [];
    for (const e of ETIKET) {
      const p = e.g.pos, w = MVP[3] * p[0] + MVP[7] * p[1] + MVP[11] * p[2] + MVP[15];
      let gor = w > yakinD, sx = 0, sy = 0;
      if (gor) {
        sx = ((MVP[0] * p[0] + MVP[4] * p[1] + MVP[8] * p[2] + MVP[12]) / w + kay[0] + 1) / 2 * W;
        sy = (1 - ((MVP[1] * p[0] + MVP[5] * p[1] + MVP[9] * p[2] + MVP[13]) / w + kay[1])) / 2 * H;
        gor = sx > -90 && sx < W + 90 && sy > -60 && sy < H + 60;
      }
      if (gor !== e.gor) { e.gor = gor; e.el.style.visibility = gor ? '' : 'hidden'; }
      if (!gor) continue;
      const s = H / (2 * tan * w);
      e.sx = sx; e.sy = sy; e.w = w; e.ist = s < esik ? 0 : s < esik * 2 ? 1 : 2;
      gorunen.push(e);
    }
    /* öndeki etiket yerini alır; arkasında kalan, sığana kadar küçülür (ad → yalnız rozet): adlar üst üste binmez */
    gorunen.sort((a, b) => Number(b.secili) - Number(a.secili) || Number(b.ben) - Number(a.ben) || a.w - b.w);
    const dolu = [];
    for (const e of gorunen) {
      let sev = e.ist, x0, y0, x1, y1;
      for (;;) {
        const b = etiketBoy(e, sev);
        x0 = e.sx - b[0] / 2 + 4; x1 = e.sx + b[0] / 2 - 4; y0 = e.sy - b[1] / 2 + 3; y1 = e.sy + b[1] / 2 - 3;
        if (!sev || e.secili || !dolu.some((d) => x0 < d[2] && x1 > d[0] && y0 < d[3] && y1 > d[1])) break;
        sev--;
      }
      dolu.push([x0, y0, x1, y1]);
      if (sev !== e.sev) { e.sev = sev; e.el.className = 'soy-dugum s' + sev; }
      e.el.style.transform = `translate(${e.sx.toFixed(1)}px,${e.sy.toFixed(1)}px) translate(-50%,-50%)`;
      e.el.style.zIndex = String(e.secili ? 200000 : 100000 - Math.round(e.w / kam.uz * 20000));
      e.el.style.opacity = e.secili ? '1' : sinirla(1.8 - e.w / kam.uz * 0.8, 0.55, 1).toFixed(2);
    }
  }
  /* etiketin her ayrıntı düzeyindeki boyu bir kez ölçülür */
  function etiketBoy(e, sev) {
    if (!e.boy[sev]) {
      if (e.sev !== sev) { e.sev = sev; e.el.className = 'soy-dugum s' + sev; }
      e.boy[sev] = [e.el.offsetWidth, e.el.offsetHeight];
    }
    return e.boy[sev];
  }

  // ---------------------------------------------------------------- dokunma: döndür, yakınlaştır, kaydır
  const parmak = new Map();
  let cimdik = 0, oynadi = 0, surukleme = -1e9;
  function bagla() {
    tuval = $('soy-tuval');
    const sahne = tuval.parentElement, etk = $('soy-etiketler');
    const dokundu = () => { hareket = performance.now(); if (api) api.dokun(); };
    const bas = (e) => {
      if (e.target === tuval) { try { tuval.setPointerCapture(e.pointerId); } catch { /* yakalanamadı */ } }
      parmak.set(e.pointerId, { x: e.clientX, y: e.clientY, tuvalde: e.target === tuval });
      if (parmak.size === 1) oynadi = 0;
      cimdik = 0; dokundu();
    };
    const oyna = (e) => {
      const p = parmak.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      hareket = performance.now();
      const olcu = hedef.uz * 2 * Math.tan(FOV / 2) / Math.max(1, H), kaydir = (x, y) => { hedef.h[0] -= Math.cos(hedef.th) * x * olcu; hedef.h[2] += Math.sin(hedef.th) * x * olcu; hedef.h[1] += y * olcu; };
      if (parmak.size === 1) {
        oynadi += Math.abs(dx) + Math.abs(dy);
        if (oynadi <= 9 && !p.tuvalde) return;
        if (e.shiftKey || e.buttons === 2) kaydir(dx, dy); else { hedef.th -= dx * 0.008; hedef.ph = sinirla(hedef.ph - dy * 0.006, 0.2, 1.5); }
      } else if (parmak.size === 2) {
        const [a, b] = [...parmak.values()], ara = Math.hypot(a.x - b.x, a.y - b.y);
        if (cimdik && ara) hedef.uz = sinirla(hedef.uz * cimdik / ara, fit * 0.08, fit * 2.2);
        cimdik = ara; oynadi = 99;
        kaydir(dx / 2, dy / 2); // iki parmakla kaydırma
      }
      kirli = true;
    };
    const birak = (e) => {
      const p = parmak.get(e.pointerId);
      if (!p) return;
      parmak.delete(e.pointerId); cimdik = 0;
      if (oynadi > 9) surukleme = performance.now(); // sürüklemenin sonundaki tıklama kişi seçmez
      if (e.type === 'pointerup' && p.tuvalde && e.target === tuval && oynadi <= 9 && secili) sec('');
    };
    for (const h of [tuval, etk]) { h.addEventListener('pointerdown', bas); h.addEventListener('pointermove', oyna); h.addEventListener('pointerup', birak); h.addEventListener('pointercancel', birak); }
    window.addEventListener('pointerup', birak); window.addEventListener('pointercancel', birak);
    sahne.addEventListener('wheel', (e) => { if (e.target.closest('.soy-kart, .soy-liste')) return; e.preventDefault(); dokundu(); yaklastir(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
    tuval.addEventListener('contextmenu', (e) => e.preventDefault());
    tuval.addEventListener('webglcontextlost', (e) => { e.preventDefault(); kayip = true; });
    tuval.addEventListener('webglcontextrestored', () => { glKur(); sahneKur(); });
    if (window.ResizeObserver) new ResizeObserver(() => { if ($('dlg-soy').open) gorunum(); }).observe(sahne);
    $('soy-yakin').addEventListener('click', () => { dokundu(); yaklastir(0.74); });
    $('soy-uzak').addEventListener('click', () => { dokundu(); yaklastir(1.35); });
    $('soy-tum').addEventListener('click', () => { dokundu(); ortala(false); });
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
    if (!hazir) { hazir = true; zeminHazirla(); glKur(); }
    yukle();
    secili = '';
    kur(); sahneKur(); etiketCiz(); ustCiz(); listeAc(false); kartCiz();
    ortala(true);
    kam.uz = hedef.uz * 1.45; kam.th = hedef.th - 0.55; // açılışta ağaca doğru süzülür
    hareket = performance.now() - 3500; kirli = true;
    cancelAnimationFrame(kare);
    kare = requestAnimationFrame(kareCiz);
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
    K = new Map(); A = null; ETIKET = []; secili = ''; form = null; KATI = []; SAYDAM = []; adetKati = 0; adetSaydam = 0;
    for (const id of ['soy-kart', 'soy-liste-ic', 'soy-etiketler']) $(id).replaceChildren();
    $('soy-kart').hidden = true; $('soy-sayi').textContent = ''; $('soy-ara').value = '';
    $('soy-form').reset(); $('soy-foto-on').replaceChildren();
    if (gl && !kayip) {
      for (const t of [TB.kati, TB.saydam]) { gl.bindBuffer(gl.ARRAY_BUFFER, t); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(0), gl.STATIC_DRAW); }
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    }
  }
  function ustCiz() {
    $('soy-sayi').textContent = K.size ? `${K.size} kişi · ${A ? A.kusakSayisi : 1} kuşak · ağaç %${yesillik()} yeşil` : 'Henüz kimse yok';
    $('soy-bos').hidden = K.size > 0;
    $('soy-ben').hidden = !ben();
    $('soy-herkes').hidden = K.size < 2;
  }
  /* kayıtlar değişince: düzen, sahne ve etiketler yeniden kurulur; bakış yerinde kalır */
  function yenile() {
    yukle();
    if (!K.has(secili)) secili = '';
    kur(); sahneKur(); etiketCiz(); ustCiz(); kartCiz();
    if ($('soy-liste').classList.contains('acik')) listeCiz();
  }
  /* kişiye dokununca: ağaç yerinde kalır, bakış ona kayar ve kartı açılır */
  function sec(id) {
    if (id && !K.has(id)) return;
    if (api) api.dokun();
    hareket = performance.now();
    secili = id || '';
    for (const e of ETIKET) {
      let var_ = false;
      for (const b of e.el.children) { const s = b.dataset.id === secili; b.classList.toggle('secili', s); var_ = var_ || s; }
      if (var_ !== e.secili) e.boy = []; // seçilen etiket tam adı gösterir: boyu değişir
      e.secili = var_;
    }
    kirli = true;
    for (const b of document.querySelectorAll('#soy-etiketler.duz .soy-etiket')) b.classList.toggle('secili', b.dataset.id === secili);
    listeAc(false);
    kartCiz();
    if (secili) odakla(secili);
  }

  // ---------------------------------------------------------------- kişi kartı: bilgiler, yakınlar ve akraba ekleme tek yerde
  const cip = (k) => { const b = dugme('soy-cip', tamAd(k), () => sec(k.id)); b.prepend(rozet(k, 'kucuk')); b.setAttribute('aria-label', tamAd(k) + ' kartını aç'); return b; };
  function kartCiz() {
    const kutu = $('soy-kart'), k = K.get(secili);
    kutu.replaceChildren();
    kutu.hidden = !k;
    if (k) {
      const kapat = dugme('soy-kapat', '×', () => sec(''));
      kapat.setAttribute('aria-label', 'Kartı kapat');
      const kim = el('div', 'soy-kim'), yazi = el('div', 'soy-kim-yazi');
      yazi.append(el('h3', '', tamAd(k)), el('p', 'soy-omur', omur(k)));
      kim.append(rozet(k, 'buyuk'), yazi);
      const iz = el('p', 'soy-iz');
      iz.append(el('i', 'k' + renkNo(k)), document.createTextNode(`${kusakNo(k)}. kuşak`));
      const y = yakinlik(k);
      if (y) iz.appendChild(el('span', 'soy-yakinlik', y));
      kutu.append(kapat, kim, iz);
      const bilgi = [['Doğum yeri', k.dy], ['Yaşadığı yer', k.vt ? '' : k.yer], ['Mesleği', k.is]].filter((x) => x[1]);
      if (bilgi.length) { const dl = el('dl', 'soy-bilgi'); for (const [a, d] of bilgi) dl.append(el('dt', '', a), el('dd', '', d)); kutu.appendChild(dl); }
      const yakinlar = [['Anne ve babası', [K.get(k.anne), K.get(k.baba)].filter(Boolean)], [esler(k).length > 1 ? 'Eşleri' : 'Eşi', esler(k)], ['Kardeşleri', kardesler(k)], ['Çocukları', cocuklar(k.id)]].filter((x) => x[1].length);
      if (yakinlar.length) {
        const dl = el('dl', 'soy-yakinlar');
        for (const [a, liste] of yakinlar) { const dd = el('dd'); for (const x of liste) dd.appendChild(cip(x)); dl.append(el('dt', '', a), dd); }
        kutu.appendChild(dl);
      }
      const is = el('div', 'soy-kart-is');
      is.appendChild(dugme('btn primary', 'Bilgileri düzenle', () => formAc({ tur: 'duzenle', kisi: k })));
      const ek = el('div', 'soy-ekle'), sira = el('div');
      const ekle = (ad, tur) => sira.appendChild(dugme('soy-cip ekle', ad, () => formAc({ tur, kisi: k })));
      if (!k.anne) ekle('Anne', 'anne');
      if (!k.baba) ekle('Baba', 'baba');
      ekle('Eş', 'es'); ekle('Kardeş', 'kardes'); ekle('Çocuk', 'cocuk');
      ek.append(el('span', '', 'Akraba ekle'), sira);
      kutu.append(is, ek);
      kutu.scrollTop = 0;
    }
    gorunum();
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
      b.append(rozet(k, 'kucuk'), y);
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
      yenile();
      if (tur !== 'duzenle') ortala(false); // ağaç büyüdü: önce bütünü, sonra yeni kişi
      sec(yeni.id);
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
      yenile();
      ortala(false);
      api.bildir('Kişi silindi');
    } catch { $('soy-form-hata').textContent = 'Silinemedi.'; }
  }

  function baslat(verilen) { api = verilen; }
  bagla();
  return Object.freeze({ baslat, ac, temizle });
})();
