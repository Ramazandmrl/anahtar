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
      const k = {
        id: e.id, ad: str(v.ad), soyad: str(v.soyad), c: v.c === 'e' || v.c === 'k' ? v.c : '', dt: str(v.dt), dy: str(v.dy), vt: str(v.vt), yer: str(v.yer), is: str(v.is),
        il: str(v.il), ilce: str(v.ilce), not: uzun(v.not),
        anne: gecerli(v.anne) ? v.anne : '', baba: gecerli(v.baba) ? v.baba : '', es: Array.isArray(v.es) ? v.es.filter(gecerli) : [], ben: v.ben === 1, an: v.an === 1,
        f: typeof v.f === 'string' && v.f.startsWith('data:image/jpeg;base64,') ? v.f : '',
      };
      /* v46: yaşadığı yer il ve ilçe olarak ayrı tutulur; eski kayıtta tek yazıdan ayrılır (yazı haritada aynen kullanılır) */
      if (k.il || k.ilce) k.yer = yerBirlestir(k.il, k.ilce);
      else if (k.yer) { const a = yerAyir(k.yer); if (a) { k.il = a.il; k.ilce = a.ilce; } else k.il = k.yer; }
      return k;
    } catch { return null; }
  }
  const uzun = (x) => (typeof x === 'string' ? x.trim().slice(0, 600) : '');
  const yerBirlestir = (il, ilce) => [ilce, il].filter(Boolean).join(', ');
  function yukle() {
    K = new Map();
    if (!api || !api.acik()) return;
    for (const e of api.kayitlar()) { const k = oku(e); if (k) K.set(k.id, k); }
    for (const k of K.values()) { // kopuk bağlar gösterilmez (kayıt değişmez)
      if (!K.has(k.anne) || k.anne === k.id) k.anne = '';
      if (!K.has(k.baba) || k.baba === k.id) k.baba = '';
      k.es = k.es.filter((id) => K.has(id) && id !== k.id);
    }
    /* anne hanesinde erkek ya da baba hanesinde kadın duruyorsa (kişi yanlış düğmeyle eklenmiş ya da cinsiyeti sonradan
       girilmiş olabilir) haneler cinsiyete göre düzeltilir: akrabalık adları ve tablo buna göre kurulur */
    for (const k of K.values()) {
      const a = cinsi(K.get(k.anne)), b = cinsi(K.get(k.baba));
      if ((a === 'e' && b !== 'e') || (b === 'k' && a !== 'k')) [k.anne, k.baba] = [k.baba, k.anne];
    }
  }
  /* cinsiyet: yazılmışsa o; yazılmamışsa eşinin cinsiyetinden çıkarılır */
  function cinsi(x) {
    if (!x) return '';
    if (x.c) return x.c;
    const e = x.es.map((id) => K.get(id)).find((y) => y && y.c);
    return e ? (e.c === 'e' ? 'k' : 'e') : '';
  }
  const kayit = (k) => ({
    id: k.id, title: tamAd(k), username: '', password: '', url: '',
    notes: JSON.stringify({ sy: 1, ad: k.ad, soyad: k.soyad, c: k.c || undefined, dt: k.dt || undefined, dy: k.dy || undefined, vt: k.vt || undefined, yer: k.yer || undefined, il: k.il || undefined, ilce: k.ilce || undefined, not: k.not || undefined, is: k.is || undefined, anne: k.anne || undefined, baba: k.baba || undefined, es: k.es.length ? k.es : undefined, ben: k.ben ? 1 : undefined, an: k.an ? 1 : undefined, f: k.f || undefined }),
  });
  const tamAd = (k) => [k.ad, k.soyad].filter(Boolean).join(' ') || 'Adsız';
  const basHarf = (k) => ((k.ad[0] || '') + (k.soyad[0] || '')).toLocaleUpperCase('tr') || '?';
  const yil = (s) => { const m = /(\d{4})/.exec(s || ''); return m ? +m[1] : 0; };
  const gun = (s) => {
    const m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec((s || '').trim());
    if (!m) return null;
    const d = new Date(+m[3], +m[2] - 1, +m[1]);
    return d.getMonth() === +m[2] - 1 && d.getDate() === +m[1] ? d : null; // 31.02 gibi olmayan günler tarih sayılmaz
  };
  const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const iki = (n) => String(n).padStart(2, '0');
  /* v46: tarih her yerde aynı biçimde yazılır: gg.aa.yyyy (12.06.1987); yalnız yıl girilmişse yıl kalır */
  const tarihYaz = (s) => { const d = gun(s); return d ? `${iki(d.getDate())}.${iki(d.getMonth() + 1)}.${d.getFullYear()}` : (s || ''); };
  /* sesli okumada ay adıyla söylenir: 12 Haziran 1987 */
  const tarihSoz = (s) => { const d = gun(s); return d ? `${d.getDate()} ${AYLAR[d.getMonth()]} ${d.getFullYear()}` : (s || ''); };
  /* formda tarih: rakamlar yazıldıkça gg.aa.yyyy biçimine oturur; dört rakam yalnız yıl olarak kalır */
  function tarihBicimle(k, son) {
    let v = k.value;
    if (/[./\-\s]/.test(v)) v = v.replace(/[^\d./\-\s]/g, '').slice(0, 10);
    else { const r = v.replace(/\D/g, '').slice(0, 8); v = r.length > 4 ? `${r.slice(0, 2)}.${r.slice(2, 4)}.${r.slice(4)}` : r; }
    if (son) { const m = /^(\d{1,2})[./\-\s]+(\d{1,2})[./\-\s]+(\d{4})$/.exec(v.trim()); v = m ? `${iki(+m[1])}.${iki(+m[2])}.${m[3]}` : v.trim(); }
    if (k.value !== v) k.value = v;
  }
  const tarihGecerli = (s) => !s || /^\d{4}$/.test(s) || !!gun(s);
  /* yaş sırası: önce doğum yılı, aynı yılda ay ve gün; tarihi olmayan sona */
  const dogumNo = (k) => { const d = gun(k.dt); return d ? d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() : (yil(k.dt) || 9999) * 10000; };
  const yasSirasi = (a, b) => dogumNo(a) - dogumNo(b) || tamAd(a).localeCompare(tamAd(b), 'tr');
  const cocuklar = (id) => [...K.values()].filter((k) => k.anne === id || k.baba === id).sort(yasSirasi);
  /* v47 · kendinden sonra gelenler: çocuklar, torunlar, onların çocukları… kuşak kuşak (evlilikle gelenler sayılmaz) */
  let SOY = new Map();
  function sonrakiler(id) {
    if (SOY.has(id)) return SOY.get(id);
    const kat = [], gorulen = new Set([id]);
    let sira = [id];
    while (sira.length && kat.length < 40) {
      const yeni = [];
      for (const p of sira) for (const c of cocuklar(p)) if (!gorulen.has(c.id)) { gorulen.add(c.id); yeni.push(c); }
      if (!yeni.length) break;
      kat.push(yeni.sort(yasSirasi)); sira = yeni.map((c) => c.id);
    }
    const o = { kat, toplam: kat.reduce((s, x) => s + x.length, 0) };
    SOY.set(id, o);
    return o;
  }
  const KAT_AD = ['Çocukları', 'Torunları', 'Torunlarının çocukları', 'Torunlarının torunları'], KAT_KISA = ['çocuk', 'torun', 'torun çocuğu', 'torunun torunu'];
  const katAdi = (i) => KAT_AD[i] || `${i + 1}. kuşaktan torunları`;
  const sonraOzet = (o) => o.kat.map((x, i) => `${x.length} ${KAT_KISA[i] || (i + 1) + '. kuşak torun'}`).join(', ');
  const kardesler = (k) => [...K.values()].filter((x) => x.id !== k.id && ((k.anne && x.anne === k.anne) || (k.baba && x.baba === k.baba))).sort(yasSirasi);
  const esler = (k) => k.es.map((id) => K.get(id)).filter(Boolean);
  /* v50 · bakış: anahtar rol verilen kişinin ağacı açıldığında tablo, maket ve yakınlıklar onun gözünden kurulur */
  let bakis = '';
  const asilBen = () => [...K.values()].find((k) => k.ben) || null;
  const ben = () => (bakis && K.get(bakis)) || asilBen();
  /* doluluk: ad, soyad, doğum tarihi, doğum yeri, yaşadığı yer (ya da vefat), iş, fotoğraf */
  const doluluk = (k) => [k.ad, k.soyad, k.dt, k.dy, k.yer || k.vt, k.is, k.f].filter(Boolean).length / 7;
  const yesillik = () => (K.size ? Math.round([...K.values()].reduce((s, k) => s + doluluk(k), 0) / K.size * 100) : 0);
  const yillar = (k) => { const d = yil(k.dt), v = yil(k.vt); return d && v ? `${d} – ${v}` : d ? String(d) : v ? `– ${v}` : ''; };

  // ---------------------------------------------------------------- akrabalık: bana göre yakınlık adı
  const esMi = (x, y) => x.es.includes(y.id) || y.es.includes(x.id);
  const kardesMi = (x, y) => x.id !== y.id && ((!!x.anne && x.anne === y.anne) || (!!x.baba && x.baba === y.baba));
  const cins = (x, e, kd, n) => { const c = cinsi(x); return c === 'e' ? e : c === 'k' ? kd : n; };
  const erkekMi = (x, hane) => { const c = cinsi(x); return c ? c === 'e' : hane; }; // cinsiyet bilinmiyorsa kayıtlı haneye bakılır
  /* Türkçe ekler: "Kuzenim" → "Kuzenimin", "kuzeni" → "kuzeninin", "Ali Örnek" → "Ali Örnek’in" */
  const sonUnlu = (s) => { const m = /[aeıioöuü](?=[^aeıioöuü]*$)/.exec(s.toLocaleLowerCase('tr')); return m ? m[0] : 'e'; };
  const unlu4 = (s) => { const u = sonUnlu(s); return 'aı'.includes(u) ? 'ı' : 'ei'.includes(u) ? 'i' : 'ou'.includes(u) ? 'u' : 'ü'; };
  const unluyleBiter = (s) => /[aeıioöuü]$/.test(s.toLocaleLowerCase('tr'));
  const ilgi = (s) => s + (unluyleBiter(s) ? 'n' : '') + unlu4(s) + 'n';
  const adIlgi = (ad) => ad + '’' + (unluyleBiter(ad) ? 'n' : '') + unlu4(ad) + 'n';
  /* k, b'nin nesi olur: [benim ağzımdan ("Dedem"), başkasının ağzından ("dedesi")]; bağ bulunamazsa null */
  const T = (m, s) => [m, s];
  function bagBul(b, k, derin) {
    if (!b || !k || b.id === k.id) return null;
    if (b.anne === k.id || b.baba === k.id) return erkekMi(k, b.baba === k.id) ? T('Babam', 'babası') : T('Annem', 'annesi');
    if (esMi(b, k)) return T('Eşim', 'eşi');
    if (k.anne === b.id || k.baba === b.id) return cins(k, T('Oğlum', 'oğlu'), T('Kızım', 'kızı'), T('Çocuğum', 'çocuğu'));
    if (kardesMi(b, k)) {
      const buyuk = yil(b.dt) && yil(k.dt) && dogumNo(k) < dogumNo(b);
      return buyuk ? cins(k, T('Ağabeyim', 'ağabeyi'), T('Ablam', 'ablası'), T('Kardeşim', 'kardeşi')) : T('Kardeşim', 'kardeşi');
    }
    for (const [p, hane] of [[K.get(b.baba), true], [K.get(b.anne), false]]) {
      if (!p) continue;
      const baba = erkekMi(p, hane); // baba tarafı mı, anne tarafı mı
      if (p.baba === k.id || p.anne === k.id) return erkekMi(k, p.baba === k.id) ? T('Dedem', 'dedesi') : baba ? T('Babaannem', 'babaannesi') : T('Anneannem', 'anneannesi');
      if (kardesMi(p, k)) return baba ? cins(k, T('Amcam', 'amcası'), T('Halam', 'halası'), T('Babamın kardeşi', 'babasının kardeşi')) : cins(k, T('Dayım', 'dayısı'), T('Teyzem', 'teyzesi'), T('Annemin kardeşi', 'annesinin kardeşi'));
      for (const s of kardesler(p)) {
        if (esMi(s, k)) return cins(k, T('Eniştem', 'eniştesi'), T('Yengem', 'yengesi'), T('Akrabam', 'akrabası'));
        if (k.anne === s.id || k.baba === s.id) return T('Kuzenim', 'kuzeni');
      }
      for (const g of [K.get(p.baba), K.get(p.anne)]) if (g && (g.baba === k.id || g.anne === k.id)) return erkekMi(k, g.baba === k.id) ? T('Büyük dedem', 'büyük dedesi') : T('Büyük ninem', 'büyük ninesi');
    }
    for (const c of cocuklar(b.id)) {
      if (k.anne === c.id || k.baba === c.id) return T('Torunum', 'torunu');
      if (esMi(c, k)) return cins(k, T('Damadım', 'damadı'), T('Gelinim', 'gelini'), T('Çocuğumun eşi', 'çocuğunun eşi'));
    }
    for (const s of kardesler(b)) {
      if (k.anne === s.id || k.baba === s.id) return T('Yeğenim', 'yeğeni');
      if (esMi(s, k)) return cins(k, T('Eniştem', 'eniştesi'), T('Yengem', 'yengesi'), T('Kardeşimin eşi', 'kardeşinin eşi'));
    }
    for (const e of esler(b)) {
      if (e.baba === k.id || e.anne === k.id) return erkekMi(k, e.baba === k.id) ? T('Kayınpederim', 'kayınpederi') : T('Kayınvalidem', 'kayınvalidesi');
      if (kardesMi(e, k)) return cins(k, T('Kayınbiraderim', 'kayınbiraderi'), cinsi(e) === 'k' ? T('Baldızım', 'baldızı') : cinsi(e) === 'e' ? T('Görümcem', 'görümcesi') : T('Eşimin kız kardeşi', 'eşinin kız kardeşi'), T('Eşimin kardeşi', 'eşinin kardeşi'));
      if (k.anne === e.id || k.baba === e.id) return T('Eşimin çocuğu', 'eşinin çocuğu');
      /* eşimin kardeşinin eşi: iki kız kardeşin kocaları bacanak, iki erkek kardeşin karıları elti */
      for (const s of kardesler(e)) if (esMi(s, k)) {
        if (cinsi(e) === 'k' && cinsi(s) === 'k' && cinsi(k) === 'e') return T('Bacanağım', 'bacanağı');
        if (cinsi(e) === 'e' && cinsi(s) === 'e' && cinsi(k) === 'k') return T('Eltim', 'eltisi');
      }
    }
    for (const c of cocuklar(b.id)) for (const e of esler(c)) if (e.anne === k.id || e.baba === k.id) return T('Dünürüm', 'dünürü');
    /* daha uzak kan bağı: en yakın ortak ataya kaçar kuşak uzaktalar */
    const yukari = (x) => { const m = new Map([[x.id, 0]]), kuyruk = [x]; while (kuyruk.length) { const y = kuyruk.shift(), d = m.get(y.id); if (d >= 9) continue; for (const p of [K.get(y.anne), K.get(y.baba)]) if (p && !m.has(p.id)) { m.set(p.id, d + 1); kuyruk.push(p); } } return m; };
    const ub = yukari(b), uk = yukari(k);
    let en = null;
    for (const [id, d1] of ub) { const d2 = uk.get(id); if (d2 != null && (!en || d1 + d2 < en[0] + en[1])) en = [d1, d2]; }
    if (en) {
      const [u, a] = en;
      if (u === 0) return a === 3 ? T('Torunumun çocuğu', 'torununun çocuğu') : T(`${a}. kuşaktan torunum`, `${a}. kuşaktan torunu`);
      if (a === 0) return T(`${u}. kuşaktan atam`, `${u}. kuşaktan atası`);
      if (u === 3 && a === 1) return T('Dedemin ya da ninemin kardeşi', 'dedesinin ya da ninesinin kardeşi');
      if (u === 1 && a === 3) return T('Kardeşimin torunu', 'kardeşinin torunu');
      if (u === 2 && a === 3) return T('Kuzenimin çocuğu', 'kuzeninin çocuğu');
      if (u === 3 && a === 2) return T('Annemin ya da babamın kuzeni', 'annesinin ya da babasının kuzeni');
      if (u === 3 && a === 3) return T('İkinci göbekten kuzenim', 'ikinci göbekten kuzeni');
      return T('Uzak akrabam', 'uzak akrabası');
    }
    /* evlilik üzerinden: bir akrabamın eşi ya da eşimin bir akrabası */
    if (!derin) {
      for (const e of esler(k)) { const r = e.id !== b.id ? bagBul(b, e, 1) : null; if (r) return T(`${ilgi(r[0])} eşi`, `${ilgi(r[1])} eşi`); }
      for (const e of esler(b)) { const r = e.id !== k.id ? bagBul(e, k, 1) : null; if (r) return T(`Eşimin ${r[1]}`, `eşinin ${r[1]}`); }
    }
    return null;
  }
  function yakinlik(k) {
    const b = ben();
    if (!b) return '';
    if (b.id === k.id) return 'Ben';
    const r = bagBul(b, k, 0);
    return r ? r[0] : '';
  }
  /* "Ece Örnek, Ali Örnek’in torunu": a, b'nin nesi olur */
  const iliskiYaz = (a, b) => { const r = bagBul(b, a, 0); return r ? `${tamAd(a)}, ${adIlgi(tamAd(b))} ${r[1]}` : ''; };
  const yasFark = (a, b) => { let y = b.getFullYear() - a.getFullYear(); if (b.getMonth() < a.getMonth() || (b.getMonth() === a.getMonth() && b.getDate() < a.getDate())) y--; return y; };
  function omur(k) {
    const d = gun(k.dt), v = gun(k.vt);
    if (k.dt && k.vt) return `${tarihYaz(k.dt)} – ${tarihYaz(k.vt)}` + (d && v && yasFark(d, v) >= 0 ? ` (${yasFark(d, v)} yaşında)` : '');
    if (k.dt) return `Doğum: ${tarihYaz(k.dt)}` + (d && yasFark(d, new Date()) >= 0 ? ` · ${yasFark(d, new Date())} yaşında` : '');
    if (k.vt) return `Vefat: ${tarihYaz(k.vt)}`;
    return 'Tarihler girilmemiş';
  }
  /* yaş: tam tarih varsa gününe göre, yalnız yıl varsa yaklaşık */
  function yasi(k) {
    const d = gun(k.dt), y = yil(k.dt), v = gun(k.vt), vy = yil(k.vt);
    if (!y) return null;
    if (k.vt) return vy ? (d && v ? yasFark(d, v) : vy - y) : null;
    return d ? yasFark(d, new Date()) : new Date().getFullYear() - y;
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
  function gruplar(S, odak) {
    const var_ = (id) => !!id && K.has(id) && (!S || S.has(id)), al = (id) => (var_(id) ? K.get(id) : undefined);
    const hepsi = [...K.values()].filter((k) => var_(k.id)).sort(yasSirasi);
    if (!hepsi.length) return null;
    const b = (odak && var_(odak.id) ? odak : null) || hepsi[0];
    const cm = new Map();
    for (const k of hepsi) for (const p of new Set([k.anne, k.baba])) if (var_(p)) { if (!cm.has(p)) cm.set(p, []); cm.get(p).push(k); }
    const cocukOf = (id) => cm.get(id) || [];
    /* kan bağı: benim atalarım ve onların bütün torunları */
    const ata = new Set(), kan = new Set();
    const cik = (k) => { if (!k || ata.has(k.id)) return; ata.add(k.id); cik(al(k.anne)); cik(al(k.baba)); };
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
        git(al(k.anne), n - 1); git(al(k.baba), n - 1);
        for (const e of esler(k).filter((e) => var_(e.id))) git(e, n);
        for (const c of cocukOf(k.id)) git(c, n + 1);
      }
    };
    yay(b);
    for (const k of hepsi) if (!kusak.has(k.id)) yay(k);
    let enAz = Infinity, enCok = -Infinity;
    for (const n of kusak.values()) { enAz = Math.min(enAz, n); enCok = Math.max(enCok, n); }
    /* çiftler: eşler ve ortak çocuğu olan anne babalar */
    const cift = new Map();
    const ciftEkle = (x, y) => { if (!var_(x) || !var_(y) || x === y) return; const a = x < y ? x + '|' + y : y + '|' + x; if (!cift.has(a)) cift.set(a, [al(x), al(y)]); };
    for (const k of hepsi) { for (const e of k.es) ciftEkle(k.id, e); if (k.anne && k.baba) ciftEkle(k.anne, k.baba); }
    const ebeveynli = (k) => !!(al(k.anne) || al(k.baba));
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
    /* çiftte hep aynı düzen: erkek solda, kadın sağda (dal yine soyun çocuğuna iner) */
    for (const g of G) if (g.kisiler.length === 2 && al(g.kisiler[0]).c === 'k' && al(g.kisiler[1]).c === 'e') g.kisiler.reverse();
    for (const g of G) {
      const k = al(g.capa);
      for (const x of [al(k.baba), al(k.anne)]) if (x && grup.get(x.id) !== g.no) { g.ust = grup.get(x.id); break; }
    }
    for (const g of G) { let u = g.ust, n = 0; while (u >= 0 && n++ <= G.length) { if (u === g.no) { g.ust = -1; break; } u = G[u].ust; } } // bozuk veride döngü olmasın
    for (const g of G) if (g.ust >= 0) G[g.ust].cocuk.push(g.no);
    for (const g of G) g.cocuk.sort((x, y) => yasSirasi(al(G[x].capa), al(G[y].capa)));
    /* evlilik bağları: dala konuk gelen kişinin kendi ana babasının dalından uzanır */
    const kopru = [];
    for (const g of G) for (const id of g.kisiler) {
      const k = al(id);
      for (const x of [al(k.baba), al(k.anne)]) {
        if (!x) continue;
        const pg = grup.get(x.id);
        if (pg === g.no || (id === g.capa && pg === g.ust)) continue;
        if (!kopru.some((q) => q.kimden === pg && q.kisi === id)) kopru.push({ kimden: pg, kime: g.no, kisi: id });
      }
    }
    return { G, grup, kopru, kusak, enAz, enCok };
  }
  function kur() {
    A = null; KZ = 1; HK = 1; RENK = new Map(); SOY = new Map();
    const o = gruplar(null, ben());
    if (!o) return;
    const { G, grup, kopru, kusak, enAz, enCok } = o, b = ben() || K.get(G[0].capa);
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
    /* dal bir ailedir, yaprak bir çocuk: kendi ailesi (eşi, çocuğu) olmayan çocuk, ana babasının dalında bir yapraktır;
       ailesi olan çocuk ise o daldan çıkan yeni bir daldır. Yaprak dalın ucuna yakın durur. */
    for (const g of G) {
      g.yaprak = g.ust >= 0 && g.kisiler.length === 1 && !g.cocuk.length;
      if (g.yaprak) { const P = G[g.ust].pos, C = g.pos; g.pos = [P[0] + (C[0] - P[0]) * 0.64, P[1] + SY * 0.52, P[2] + (C[2] - P[2]) * 0.64]; }
    }
    A = { G, grup, agaclar, kopru, kusak, enAz, kusakSayisi: enCok - enAz + 1, E, ust: ust + 95 };
    aileRenkle();
  }
  /* v46 · çekirdek aile renkleri: anne, baba ve çocukları aynı rengin tonlarını taşır. Kendi ailesini kuran çocuk iki
     ailenin de üyesidir: kutusu, geldiği ailenin renginden kurduğu ailenin rengine geçer. Renkler Bayat renkleridir. */
  const AILE_R = ['#c8322b', '#17969a', '#d9861e', '#2f5fd0', '#c79a12', '#3f8a3f', '#8a4f9e'];
  let RENK = new Map(); // kişi -> { ust, alt }: geldiği ve kurduğu ailenin renk sırası (yoksa -1)
  const karis = (h, t) => 'rgb(' + [1, 3, 5].map((i) => { const x = parseInt(h.slice(i, i + 2), 16); return Math.round(x + (255 - x) * t); }).join(',') + ')';
  function aileRenkle() {
    RENK = new Map();
    if (!A) return;
    const { G, kopru } = A, N = AILE_R.length, no = new Map();
    const aile = (g) => g.cocuk.length > 0 || g.kisiler.length > 1 || kopru.some((q) => q.kimden === g.no);
    /* v47: her aileye, ana babasının renginden farklı ve o ana dek en az kullanılmış renk verilir:
       yedi aileye kadar herkesin rengi ayrıdır (çekirdek aile kutuları birbirine karışmaz) */
    const say = new Array(N).fill(0);
    const renkSec = (yasak, tercih) => { let en = -1; for (let i = 0; i < N; i++) { const c = (tercih + i) % N; if (c !== yasak && (en < 0 || say[c] < say[en])) en = c; } say[en]++; return en; };
    const gez = (g, renk) => {
      no.set(g.no, renk);
      let j = 0;
      for (const c of g.cocuk) { const x = G[c]; if (aile(x)) gez(x, renkSec(renk, (renk + 1 + (j++ % (N - 1))) % N)); }
    };
    G.filter((g) => g.ust < 0).forEach((g, i) => gez(g, aile(g) ? renkSec(-1, (i * 3) % N) : (i * 3) % N));
    for (const g of G) for (const id of g.kisiler) {
      let alt = no.has(g.no) ? no.get(g.no) : -1, ust = -1;
      if (id === g.capa && g.ust >= 0) ust = no.get(G[g.ust].no);
      else { const q = kopru.find((x) => x.kisi === id); if (q && no.has(q.kimden)) ust = no.get(q.kimden); }
      if (alt < 0 && ust < 0) alt = 0;
      RENK.set(id, { ust: ust == null ? -1 : ust, alt });
    }
  }
  const aileRengi = (id) => { const r = RENK.get(id); return r ? AILE_R[r.alt >= 0 ? r.alt : r.ust] : ''; };
  /* kutunun rengi: üstte geldiği aile, altta kurduğu aile; yalnız birine bağlıysa o rengin iki tonu */
  function renkVer(e, id) {
    const r = RENK.get(id);
    if (!r) return;
    const ust = AILE_R[r.ust >= 0 ? r.ust : r.alt], alt = AILE_R[r.alt >= 0 ? r.alt : r.ust];
    e.classList.add('renkli');
    e.style.setProperty('--ra', karis(ust, r.alt >= 0 && r.ust >= 0 ? 0.7 : 0.86));
    e.style.setProperty('--rb', karis(alt, r.alt >= 0 ? 0.6 : 0.74));
    e.style.setProperty('--rc', alt);
  }
  const renkNo = (k) => (A && A.kusak.has(k.id) ? (A.kusak.get(k.id) - A.enAz) % 6 : 0);
  const kusakNo = (k) => (A && A.kusak.has(k.id) ? A.kusak.get(k.id) - A.enAz + 1 : 1);

  // ---------------------------------------------------------------- sahne: düşük poligonlu maket (WebGL)
  const rk = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const KABUK = rk('#6d4a33'), BAG = rk('#d9a93e'), DUVAR = rk('#8b6a48'), KAIDE = rk('#f1e7d2');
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
  /* v48: yaprak çizen yardımcılar kaldırıldı (ağaç yapraksız) */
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
      /* v48 · yapraksız, ince dallı ağaç: kişi, dalın ucundaki ad etiketidir. Bir kişi seçilince ondan sonra gelenlere
         uzanan dallar ailesinin rengini alır, öteki dallar solar: kişinin dallanması tek bakışta görülür. */
      VURGU = vurguBul();
      for (const e of ETIKET) e.sonuk = !!VURGU && !VURGU.grup.has(e.g.no);
      const V = VURGU, vr = V ? rk(V.renk) : null, sol = (r) => (V ? [r[0] * 0.42 + 0.44, r[1] * 0.42 + 0.42, r[2] * 0.42 + 0.39] : r);
      for (const t of agaclar) {
        const f = sinirla(0.72 + t.adet * 0.035, 0.72, 1.6), m = [t.x, 0, t.z], govde = sol(KABUK);
        koni(m, t.y - 8, t.y + TH, 10.5 * f, 5.2 * f, 9, govde);
        for (let i = 0; i < 5; i++) {
          const a = i / 5 * TAU + 0.4, s = Math.sin(a), c2 = Math.cos(a), ux = t.x + s * 46 * f, uz = t.z + c2 * 46 * f;
          tup([t.x + s * 4 * f, t.y + 30, t.z + c2 * 4 * f], [t.x + s * 16 * f, t.y + 18, t.z + c2 * 16 * f], [t.x + s * 30 * f, agY(ux, uz) + 7, t.z + c2 * 30 * f], [ux, agY(ux, uz) - 2, uz], 4.6 * f, 0.9, govde, 6, 5);
        }
        golge(t.x, t.z, t.R * 0.42);
        const k0 = kusak.get(G[t.kok].capa) - enAz;
        for (let d = 1; d <= t.maxD; d++) halka(t.x, t.z, d * t.RX, 2.2, KUSAK_R[(k0 + d) % 6], V ? 0.38 : 0.66);
      }
      for (const g of G) {
        const C = g.pos, P = g.ust >= 0 ? G[g.ust].pos : null;
        const parlak = !!V && V.dal.has(g.no), renk = parlak ? vr : sol(KABUK), kat = parlak ? 1.4 : 1;
        if (P) {
          const a0 = Math.atan2(C[0] - P[0], C[2] - P[2]), dx = Math.sin(a0), dz = Math.cos(a0);
          if (g.yaprak) tup(P, [P[0] + dx * 8, P[1] + SY * 0.26, P[2] + dz * 8], [C[0] - dx * 18, C[1] - 14, C[2] - dz * 18], C, 2.3 * kat, 0.8 * kat, renk, 10, 5); // kendi ailesi olmayan çocuk: ince bir sürgün
          else { const w = Math.max(2.3, 5.4 - (g.d - 1) * 1.25) * kat; tup(P, [P[0], P[1] + SY * 0.55, P[2]], [C[0] + (P[0] - C[0]) * 0.22, C[1] - SY * 0.2, C[2] + (P[2] - C[2]) * 0.22], C, w, w * 0.46, renk, 16, 6); }
        }
        /* dalın ucunda küçük bir boğum: ad etiketi buraya oturur */
        koni([C[0], 0, C[2]], C[1] - 2, C[1] + 4, g.yaprak ? 1.8 : 3.2, 0.6, 7, renk);
      }
      for (const q of kopru) {
        const P = G[q.kimden].pos, C = G[q.kime].pos, uz = Math.hypot(C[0] - P[0], C[2] - P[2]), tepe = Math.max(P[1], C[1]) + 70 + uz * 0.16;
        const parlak = !!V && V.kisi.has(q.kisi) && q.kisi !== secili;
        tup(P, [P[0], P[1] + SY * 0.8, P[2]], [(P[0] + C[0]) / 2, tepe, (P[2] + C[2]) / 2], C, parlak ? 2.8 : 2, parlak ? 1.5 : 1, parlak ? vr : sol(BAG), 22, 5);
      }
      /* evlilik bağı: eşlerin durduğu dalın ucunu ince, altın bir halka (yüzük) sarar */
      for (const g of G) if (g.kisiler.length > 1) { const C = g.pos, r = V && !V.grup.has(g.no) ? sol(BAG) : BAG; koni([C[0], 0, C[2]], C[1] - 5, C[1] - 1, 5.6, 5.6, 12, r); koni([C[0], 0, C[2]], C[1] - 1, C[1] + 1.5, 5.6, 3.4, 12, r); }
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
    const w = tuval.parentElement.clientWidth, h = tuval.parentElement.clientHeight; // sahne: tuval gizliyken de ölçülür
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
  /* v48 · seçili kişinin dallanması: ondan sonra gelenler (çocuklar, torunlar…), durdukları dallar ve onlara uzanan dallar.
     Kendisinden sonra kimse yoksa vurgu olmaz: ağaç olağan renginde kalır. */
  let VURGU = null;
  function vurguBul() {
    const k = A && secili ? K.get(secili) : null;
    if (!k || !A.grup.has(k.id)) return null;
    const o = sonrakiler(k.id);
    if (!o.toplam) return null;
    const kisi = new Set([k.id]);
    for (const kat of o.kat) for (const x of kat) kisi.add(x.id);
    const grup = new Set(), dal = new Set();
    for (const id of kisi) if (A.grup.has(id)) grup.add(A.grup.get(id));
    for (const g of A.G) if (g.ust >= 0 && g.capa !== k.id && kisi.has(g.capa)) dal.add(g.no);
    return { kisi, grup, dal, renk: aileRengi(k.id) || AILE_R[0] };
  }
  /* bakış, kişinin bütün dallanmasını (kendisi ve ondan sonra gelenler) kartın boş bıraktığı alana sığdırır */
  function odakla(id) {
    const g = A && A.G[A.grup.get(id)];
    if (!g) return;
    const P = [g.pos];
    if (VURGU) for (const n of VURGU.grup) P.push(A.G[n].pos);
    const alt = [Infinity, Infinity, Infinity], tepe = [-Infinity, -Infinity, -Infinity];
    for (const p of P) for (let i = 0; i < 3; i++) { alt[i] = Math.min(alt[i], p[i]); tepe[i] = Math.max(tepe[i], p[i]); }
    const m = [(alt[0] + tepe[0]) / 2, (alt[1] + tepe[1]) / 2 + 12, (alt[2] + tepe[2]) / 2];
    let r = 0;
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - m[0], p[1] - m[1], p[2] - m[2]));
    r += 62; // ad etiketleri için pay
    const tan = Math.tan(FOV / 2), aw = Math.max(120, W * (1 - Math.abs(kay[0]))), ah = Math.max(120, H * (1 - Math.abs(kay[1])));
    hedef.h = m; hedef.ph = 1.34; // yandan bakış: kuşaklar ekranda alt alta açılır
    hedef.uz = sinirla(Math.max(r / tan * (H / ah), r / tan * (H / aw)), fit * 0.16, fit * 1.15);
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
    if (gorunus === 'tablo') { tabloKare(); return; }
    if (gorunus === 'harita') { haritaKare(simdi); return; }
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
    const r = aileRengi(k.id);
    if (r) a.style.setProperty('--c', r); // rozet, kişinin çekirdek ailesinin rengini taşır
    return a;
  }
  function etiket(k) {
    const b = dugme(`soy-etiket${k.c ? ' c-' + k.c : ''}${k.vt ? ' vefat' : ''}${k.ben ? ' ben' : ''}${k.id === secili ? ' secili' : ''}`, '', () => { if (performance.now() - surukleme > 350) sec(k.id); });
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
      g.kisiler.forEach((id, i) => { if (i) d.appendChild(el('span', 'soy-es-bag')); d.appendChild(etiket(K.get(id))); }); // eşler arasında iki halka: evlilik bağı
      d.style.visibility = 'hidden';
      kutu.appendChild(d);
      ETIKET.push({ el: d, g, sev: 0, gor: false, secili: g.kisiler.includes(secili), sonuk: !!VURGU && !VURGU.grup.has(g.no), ben: g.kisiler.some((id) => K.get(id).ben), boy: [], sx: 0, sy: 0, w: 0, ist: 0 });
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
        x0 = e.sx - b[0] / 2 + 4; x1 = e.sx + b[0] / 2 - 4; y0 = e.sy - b[1] * 0.9 + 3; y1 = e.sy + b[1] * 0.1 - 3; // v48: etiket dalın ucuna oturur, dalı örtmez
        if (!sev || e.secili || !dolu.some((d) => x0 < d[2] && x1 > d[0] && y0 < d[3] && y1 > d[1])) break;
        sev--;
      }
      dolu.push([x0, y0, x1, y1]);
      if (sev !== e.sev) { e.sev = sev; e.el.className = 'soy-dugum s' + sev; }
      e.el.style.transform = `translate(${e.sx.toFixed(1)}px,${e.sy.toFixed(1)}px) translate(-50%,-90%)`;
      e.el.style.zIndex = String(e.secili ? 200000 : 100000 - Math.round(e.w / kam.uz * 20000));
      e.el.style.opacity = e.secili ? '1' : e.sonuk ? '0.3' : sinirla(1.8 - e.w / kam.uz * 0.8, 0.55, 1).toFixed(2);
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
    sahne.addEventListener('wheel', (e) => { if (gorunus !== 'maket' || e.target.closest('.soy-kart, .soy-liste')) return; e.preventDefault(); dokundu(); yaklastir(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
    tuval.addEventListener('contextmenu', (e) => e.preventDefault());
    tuval.addEventListener('webglcontextlost', (e) => { e.preventDefault(); kayip = true; });
    tuval.addEventListener('webglcontextrestored', () => { glKur(); sahneKur(); });
    if (window.ResizeObserver) new ResizeObserver(() => { if ($('dlg-soy').open) gorunum(); }).observe(sahne);
    $('soy-tum').addEventListener('click', () => { dokundu(); yolcuSil(); kartBuyut(false); butunu(false); });
    /* tam sayfa: başlık gizlenir, pencere ekranın tamamını kaplar */
    $('soy-tam').addEventListener('click', () => {
      dokundu();
      /* v46: bakış bozulmaz: ortada ne görünüyorsa ve ne kadar yakınsa, pencere büyüyüp küçülünce de o kalır */
      const g = gorunus === 'tablo' ? [TH2, TT] : gorunus === 'harita' ? [HH2, HV] : null, a0 = bosAlan();
      const orta = g ? [(a0.w / 2 - g[0].x) / g[0].s, (a0.h / 2 - g[0].y) / g[0].s] : null;
      const acik = $('dlg-soy').classList.toggle('tam');
      $('soy-tam').setAttribute('aria-pressed', String(acik));
      $('soy-tam').textContent = acik ? 'Küçült' : 'Tam sayfa';
      gorunum();
      if (g) { const a1 = bosAlan(); g[0].x = a1.w / 2 - orta[0] * g[0].s; g[0].y = a1.h / 2 - orta[1] * g[0].s; g[1].x = g[0].x; g[1].y = g[0].y; g[1].s = g[0].s; }
      kirli = true;
    });
    /* v46: ses düğmesi, tarih alanları ve il listesi */
    const sesYaz = () => { $('soy-ses').setAttribute('aria-pressed', String(sesAcik)); $('soy-ses').setAttribute('aria-label', sesAcik ? 'Ses açık. Kapat' : 'Ses kapalı. Aç'); };
    sesYaz();
    $('soy-ses').addEventListener('click', () => {
      dokundu();
      sesAcik = !sesAcik;
      try { localStorage.setItem('soy-ses', sesAcik ? '1' : '0'); } catch { /* saklanamıyor */ }
      if (!sesAcik) { sesSus(); sesYol(false); }
      sesYaz();
      if (api) api.bildir(sesAcik ? 'Ses açık' : 'Ses kapalı');
    });
    if (SS) SS.getVoices(); // ses listesi ilk istekte boş gelebilir: önceden istenir
    for (const id of ['soy-f-dt', 'soy-f-vt']) { $(id).addEventListener('input', () => tarihBicimle($(id), false)); $(id).addEventListener('blur', () => tarihBicimle($(id), true)); }
    $('soy-iller').replaceChildren(...YERLER.filter((y) => !y.ilce).map((y) => y.ad).sort((a, b) => a.localeCompare(b, 'tr')).map((ad) => { const o = el('option'); o.value = ad; return o; }));
    gorunumBagla();
    ayarBagla();
    $('soy-herkes').addEventListener('click', () => listeAc(!$('soy-liste').classList.contains('acik')));
    $('soy-ara').addEventListener('input', listeCiz);
    $('soy-coklu').addEventListener('click', () => { dokundu(); coklu = !coklu; eksikGor = false; if (!coklu) secilenler = []; listeCiz(); cokluIsaretle(); });
    /* v47: Kişiler listesinde çekirdek aile kutuları · tabloda Yatay / Dikey */
    $('soy-aile').addEventListener('click', () => { dokundu(); aileGor = !aileGor; eksikGor = false; $('soy-liste-ic').scrollTop = 0; listeCiz(); });
    /* v49: bilgisi eksik kişiler · hızlı girişten eksikler listesine geçiş */
    $('soy-eksik').addEventListener('click', () => { dokundu(); eksikGor = !eksikGor; if (eksikGor) { aileGor = false; coklu = false; secilenler = []; cokluIsaretle(); } $('soy-liste-ic').scrollTop = 0; listeCiz(); });
    $('soy-h-eksik').addEventListener('click', () => { $('dlg-soy-hizli').close(); eksikAc(); });
    $('soy-hk-ac').addEventListener('click', hikayeAc);
    $('soy-hk-geri').addEventListener('click', () => hikayeGit(-1));
    $('soy-hk-ileri').addEventListener('click', () => hikayeGit(1));
    $('soy-hk-dinle').addEventListener('click', () => { if (api) api.dokun(); if (sesKonusuyor()) sesSus(); else soyle([SHK[hkNo].ad + '.', ...hikayeYazi(hkNo)], true); });
    $('dlg-soy-hikaye').addEventListener('close', sesSus);
    $('dlg-soy-kisi').addEventListener('close', () => { if (form) eksikAkis = false; });
    const yonYaz = () => { $('soy-yon-y').setAttribute('aria-pressed', String(!tabloYon)); $('soy-yon-d').setAttribute('aria-pressed', String(!!tabloYon)); };
    yonYaz();
    for (const [id, dik] of [['soy-yon-y', false], ['soy-yon-d', true]]) $(id).addEventListener('click', () => {
      dokundu();
      if (!!tabloYon === dik) return;
      tabloYon = dik ? DIKEY : '';
      try { localStorage.setItem('soy-tablo-yon', dik ? 'dikey' : 'yatay'); } catch { /* saklanamıyor */ }
      yonYaz(); tabloCiz(); tabloSigdir(false, true);
      if (secili) { kartCiz(); tabloOdak(secili); }
    });
    $('soy-tema').addEventListener('click', () => { dokundu(); temaAyarla(TEMALAR[(TEMALAR.indexOf(tema) + 1) % TEMALAR.length]); if (api) api.bildir(`Tablo rengi: ${TEMA_AD[tema]}`); });
    $('soy-basla').addEventListener('click', () => formAc({ tur: 'ben' }));
    $('soy-hizli').addEventListener('click', hizliAc);
    $('soy-h-form').addEventListener('submit', (e) => { e.preventDefault(); hizliIleri(); });
    $('soy-h-kim').addEventListener('change', () => { if ($('soy-h-kim').value && HZ >= 2) HZ = 3; hzSecim = -1; $('soy-h-hata').textContent = ''; hizliCiz(); });
    $('soy-h-ad').addEventListener('input', () => { if (HZ >= 3) hizliCiz(); });
    $('dlg-soy').addEventListener('close', kapandi);
    $('soy-form').addEventListener('submit', (e) => { e.preventDefault(); kaydet(); });
    $('soy-foto-sec').addEventListener('click', () => $('soy-foto-dosya').click());
    $('soy-foto-dosya').addEventListener('change', fotoSecildi);
    $('soy-foto-sil').addEventListener('click', () => { form.f = ''; fotoGoster(); });
    $('soy-sil').addEventListener('click', silIste);
    for (const d of document.querySelectorAll('[data-soy-ac]')) d.addEventListener('click', ac);
  }

  // ---------------------------------------------------------------- görünümler (v44): tablo · maket · harita
  /* Tablo: kuşaklar yatay şeritlerdir, soy yukarıdan aşağıya dallanır. Kişiye dokununca ana tablo buğulanır, o kişinin
     kendi soyu (anne babası, eşi, çocukları, torunları) kartta ayrı bir ağaç olarak açılır ve tabloya ışıklı bir bağla
     bağlı kalır. Harita: ağaç Şambayat'tan çıkar, dallar kişilerin yaşadığı yerlere uzanır. */
  let gorunus = 'tablo', maketEski = true, iz = [], seciliYer = null;
  let coklu = false, secilenler = []; // Kişiler listesinde çoklu seçim: akrabalık karşılaştırması
  try { const g = localStorage.getItem('soy-gorunus'); if (g === 'maket' || g === 'harita') gorunus = g; } catch { /* saklanamıyor */ }
  /* tablonun artalanı: gün (Gün Han'ın güneşi, altın), gök (gök mavisi ve yıldızlar), kilim (turkuaz ve toprak kırmızısı) */
  const TEMALAR = ['gun', 'gok', 'kilim'], TEMA_AD = { gun: 'Gün', gok: 'Gök', kilim: 'Kilim' };
  let tema = 'gun';
  try { const t = localStorage.getItem('soy-tema'); if (TEMALAR.includes(t)) tema = t; } catch { /* saklanamıyor */ }
  function temaAyarla(t) {
    tema = TEMALAR.includes(t) ? t : 'gun';
    try { localStorage.setItem('soy-tema', tema); } catch { /* saklanamıyor */ }
    tuval.parentElement.dataset.soytema = tema;
    $('soy-tema').setAttribute('aria-label', `Tablo rengi: ${TEMA_AD[tema]}. Değiştir`);
  }
  /* kartın örtmediği alan: tablo ve harita buraya ortalanır */
  function bosAlan() {
    const kart = $('soy-kart'), dar = W < 720, acik = !kart.hidden && !kart.classList.contains('kucuk'); // küçülmüş kart yer tutmaz
    return { w: Math.max(120, acik && !dar ? W - kart.offsetWidth - 24 : W), h: Math.max(100, acik && dar ? H - kart.offsetHeight - 16 : H) };
  }

  // ---- tablo düzeni: her çift bir kutu grubudur; çocuklar bir sonraki şeritte, ana babalarının hizasında durur
  /* v47 · iki yön: Yatay'da kardeşler yan yana dizilir, kuşaklar aşağıya iner; Dikey'de kardeşler alt alta dizilir,
     kuşaklar sağa doğru ilerler (telefonun boyuna daha iyi oturur). Hesap tek eksen çiftiyle yapılır:
     a = kardeşlerin dizildiği eksen, b = kuşak ekseni; yatayda (a, b) = (x, y), dikeyde (a, b) = (y, x). */
  const HW = 152, HH = 58, HG = 18, KG = 24, AGB = 70, SH = 128;
  const DIKEY = 'sutun'; // v49: Dikey sağa doğru dallanır (kök solda, kuşaklar sütun sütun sağa); 'basamak' denemelik kalır · Dikey düğmesinin açtığı düzen: 'basamak' (alt alta, içeri girintili) ya da 'sutun' (kuşaklar yan yana sütun)
  let tabloYon = ''; // '' = yatay
  try { const y = localStorage.getItem('soy-tablo-yon'); tabloYon = y === 'dikey' ? DIKEY : y === 'sutun' || y === 'basamak' ? y : ''; } catch { /* okunamıyor */ }
  function tabloDuzen(o, anaId, sol, ken, dik) {
    const { G, grup, kopru, kusak, enAz } = o;
    const U = dik ? HH : HW, V = dik ? HW : HH, kg = dik ? 16 : KG, agb = dik ? 46 : AGB, S = dik ? HW + 78 : SH;
    const P = (a, b) => (dik ? `${b} ${a}` : `${a} ${b}`);
    const kendi = (g) => g.kisiler.length * U + (g.kisiler.length - 1) * HG;
    const tw = new Map(), cx = new Map();
    const olc = (n) => { let alt = 0; G[n].cocuk.forEach((c, i) => { alt += olc(c) + (i ? kg : 0); }); const w = Math.max(kendi(G[n]), alt); tw.set(n, w); return w; };
    const koy = (n, x0) => {
      const g = G[n], w = tw.get(n);
      let alt = 0;
      g.cocuk.forEach((c, i) => { alt += tw.get(c) + (i ? kg : 0); });
      let x = x0 + (w - alt) / 2;
      for (const c of g.cocuk) { koy(c, x); x += tw.get(c) + kg; }
      const orta = g.cocuk.length ? (cx.get(g.cocuk[0]) + cx.get(g.cocuk[g.cocuk.length - 1])) / 2 : x0 + w / 2;
      cx.set(n, sinirla(orta, x0 + kendi(g) / 2, x0 + w - kendi(g) / 2));
    };
    const kokOf = (n) => { let i = 0; while (G[n].ust >= 0 && i++ < G.length) n = G[n].ust; return n; };
    const kokler = G.filter((g) => g.ust < 0).map((g) => g.no);
    for (const r of kokler) olc(r);
    const ana = kokOf(grup.has(anaId) ? grup.get(anaId) : kokler[0]);
    const x0lar = new Map([[ana, 0]]);
    koy(ana, 0);
    /* evlilikle bağlı öbür soylar, bağlandıkları kişinin durduğu yana dizilir */
    let solUc = -agb, sagUc = tw.get(ana) + agb;
    for (const r of kokler.filter((x) => x !== ana).sort((p, q) => tw.get(q) - tw.get(p))) {
      let solda = false;
      for (const q of kopru) {
        const obur = kokOf(q.kimden) === r ? q.kime : kokOf(q.kime) === r ? q.kimden : -1;
        if (obur < 0 || !cx.has(obur) || kokOf(obur) === r) continue;
        const k0 = kokOf(obur);
        solda = cx.get(obur) < x0lar.get(k0) + tw.get(k0) / 2;
        break;
      }
      const x0 = solda ? solUc - tw.get(r) : sagUc;
      koy(r, x0); x0lar.set(r, x0);
      if (solda) solUc = x0 - agb; else sagUc = x0 + tw.get(r) + agb;
    }
    const kaydir = sol - Math.min(...x0lar.values());
    const gb = (g) => ken + (kusak.get(g.capa) - enAz) * S, yer = new Map(), ab = new Map(), yollar = [];
    let maxA = 0, maxK = 0;
    for (const g of G) {
      const a0 = cx.get(g.no) + kaydir - kendi(g) / 2, b = gb(g);
      g.kisiler.forEach((id, i) => { const a = a0 + i * (U + HG); ab.set(id, a); yer.set(id, dik ? [b, a] : [a, b]); });
      maxA = Math.max(maxA, a0 + kendi(g)); maxK = Math.max(maxK, kusak.get(g.capa) - enAz);
    }
    for (const g of G) {
      const b = gb(g);
      for (let i = 1; i < g.kisiler.length; i++) {
        const a = ab.get(g.kisiler[i]), ya = a - HG / 2, yb = b + V / 2;
        yollar.push({ tur: 'es', d: `M${P(a - HG, yb)}L${P(a, yb)}`, yx: dik ? yb : ya, yy: dik ? ya : yb });
      }
      const ur = RENK.get(g.capa); // dal, çocuğun geldiği ailenin rengindedir
      if (g.ust >= 0) {
        const p = G[g.ust], pa = cx.get(p.no) + kaydir, pb = gb(p) + V, ca = ab.get(g.capa) + U / 2, mb = b - (S - V) / 2;
        const r = Math.min(14, Math.abs(ca - pa) / 2), yon = ca > pa ? 1 : -1; // köşeler yuvarlak: dal gibi kıvrılır
        yollar.push({ tur: 'dal', renk: ur && ur.ust >= 0 ? AILE_R[ur.ust] : '', d: r < 1 ? `M${P(pa, pb)}L${P(pa, b)}` : `M${P(pa, pb)}L${P(pa, mb - r)}Q${P(pa, mb)} ${P(pa + yon * r, mb)}L${P(ca - yon * r, mb)}Q${P(ca, mb)} ${P(ca, mb + r)}L${P(ca, b)}` });
      }
    }
    for (const q of kopru) {
      const p = G[q.kimden], pa = cx.get(p.no) + kaydir, pb = gb(p) + V, ca = ab.get(q.kisi) + U / 2, kb = gb(G[q.kime]);
      const br = RENK.get(q.kisi);
      yollar.push({ tur: 'bag', renk: br && br.ust >= 0 ? AILE_R[br.ust] : '', d: `M${P(pa, pb)}C${P(pa, pb + 48)},${P(ca, kb - 48)},${P(ca, kb)}` });
    }
    const satirlar = [];
    for (let n = 0; n <= maxK; n++) satirlar.push({ n, y: ken + n * S });
    const boyA = maxA + ken, boyB = ken * 2 + maxK * S + V;
    return { w: dik ? boyB : boyA, h: dik ? boyA : boyB, yer, yollar, satirlar, dik: !!dik, halkaDik: !!dik, S, V };
  }
  /* v47 · basamaklı düzen: her aile bir satırdır, çocuklar ana babalarının altında bir basamak içeride durur.
     Ağaç dar ve uzundur: telefonda yana kaydırmadan, yukarıdan aşağıya okunur. */
  function tabloBasamak(o, anaId, sol, ken) {
    const { G, grup, kopru, kusak, enAz } = o, GIR = 34, AR = 14, AGB2 = 30;
    const yer = new Map(), yollar = [], gx = new Map(), gy = new Map(), son = new Map();
    const sira = (g) => [g.capa, ...g.kisiler.filter((id) => id !== g.capa)]; // dal soyun çocuğuna iner: o başta, eşi yanında
    const kokOf = (n) => { let i = 0; while (G[n].ust >= 0 && i++ < G.length) n = G[n].ust; return n; };
    const kokler = G.filter((g) => g.ust < 0).map((g) => g.no);
    const ana = kokOf(grup.has(anaId) ? grup.get(anaId) : kokler[0]);
    let y = ken, maxX = 0, maxK = 0;
    const koy = (n) => {
      const g = G[n], d = kusak.get(g.capa) - enAz, x = sol + d * GIR, L = sira(g);
      gx.set(n, x); gy.set(n, y);
      L.forEach((id, i) => { yer.set(id, [x + i * (HW + HG), y]); if (i) yollar.push({ tur: 'es', d: `M${x + i * (HW + HG) - HG} ${y + HH / 2}H${x + i * (HW + HG)}`, yx: x + i * (HW + HG) - HG / 2, yy: y + HH / 2 }); });
      son.set(n, x + L.length * (HW + HG) - HG);
      maxX = Math.max(maxX, son.get(n)); maxK = Math.max(maxK, d);
      y += HH + AR;
      for (const c of g.cocuk) koy(c);
    };
    for (const r of [ana, ...kokler.filter((x) => x !== ana)]) { koy(r); y += AGB2; }
    for (const g of G) if (g.ust >= 0) {
      const ur = RENK.get(g.capa), tx = gx.get(g.ust) + 16, py = gy.get(g.ust) + HH, cx = gx.get(g.no), cy = gy.get(g.no) + HH / 2, r = Math.min(10, (cx - tx) / 2);
      yollar.push({ tur: 'dal', renk: ur && ur.ust >= 0 ? AILE_R[ur.ust] : '', d: r < 1 ? `M${tx} ${py}V${cy}` : `M${tx} ${py}V${cy - r}Q${tx} ${cy} ${tx + r} ${cy}H${cx}` });
    }
    /* evlilikle gelen kişinin kendi ana babası başka bir kökte durur: bağ sağ kenardan dolanır */
    for (const q of kopru) {
      const p = yer.get(q.kisi), br = RENK.get(q.kisi);
      if (!p || !gy.has(q.kimden)) continue;
      const px = son.get(q.kimden), py = gy.get(q.kimden) + HH / 2, sonda = p[0] + HW >= son.get(q.kime) - 1;
      const tx = sonda ? p[0] + HW : p[0] + HW / 2, ty = sonda ? p[1] + HH / 2 : p[1], dis = Math.max(px, tx) + 46;
      yollar.push({ tur: 'bag', renk: br && br.ust >= 0 ? AILE_R[br.ust] : '', d: sonda ? `M${px} ${py}C${dis} ${py},${dis} ${ty},${tx} ${ty}` : `M${px} ${py}C${px + 46} ${py},${tx} ${ty - 56},${tx} ${ty}` });
      maxX = Math.max(maxX, dis - 10);
    }
    const satirlar = [];
    for (let n = 0; n <= maxK; n++) satirlar.push({ n, y: sol + n * GIR });
    return { w: maxX + ken, h: y - AGB2 + ken, yer, yollar, satirlar, dik: true, bas: true, S: GIR, V: GIR - 16 };
  }
  const tabloYap = (o, anaId, kucuk2) => (tabloYon === 'basamak' ? tabloBasamak(o, anaId, kucuk2 ? 10 : 18, kucuk2 ? 10 : 46) : tabloDuzen(o, anaId, kucuk2 ? 10 : tabloYon ? 78 : 96, kucuk2 ? 10 : 46, !!tabloYon));
  const SVGNS = 'http://www.w3.org/2000/svg';
  const svgEl = (ad, oz) => { const e = document.createElementNS(SVGNS, ad); for (const k in oz) e.setAttribute(k, oz[k]); return e; };
  function hucre(k) {
    const b = dugme(`soy-hucre${k.c ? ' c-' + k.c : ''}${k.vt ? ' vefat' : ''}${k.ben ? ' ben' : ''}${k.id === secili ? ' secili' : ''}${secilenler.includes(k.id) ? ' coklu' : ''}${eksigi(k).length ? ' eksik' : ''}${k.an ? ' anahtar' : ''}`, '', () => { if (performance.now() - surukleme > 350) sec(k.id); });
    b.dataset.id = k.id;
    b.setAttribute('aria-label', `${tamAd(k)}${yillar(k) ? ', ' + yillar(k) : ''}. Kendi soyunu ve bilgilerini aç`);
    const y = el('span', 'soy-hucre-yazi');
    y.append(el('b', '', tamAd(k)), el('small', '', !k.vt && gun(k.dt) ? tarihYaz(k.dt) : yillar(k)));
    b.append(rozet(k), y);
    if (k.an) b.appendChild(anahtarIm());
    renkVer(b, k.id);
    return b;
  }
  function tabloKur(kap, d, serit) {
    kap.replaceChildren();
    kap.style.width = d.w + 'px'; kap.style.height = d.h + 'px';
    if (serit) for (const s of d.satirlar) {
      const r = el('div', `soy-serit k${s.n % 6}${s.n % 2 ? ' tek' : ''}${d.dik ? ' dik' : ''}${d.bas ? ' bas' : ''}`);
      if (d.dik) { r.style.left = (s.y - (d.S - d.V) / 2) + 'px'; r.style.width = d.S + 'px'; }
      else { r.style.top = (s.y - (d.S - d.V) / 2) + 'px'; r.style.height = d.S + 'px'; }
      r.appendChild(el('span', '', d.bas ? `${s.n + 1}.` : `${s.n + 1}. kuşak`));
      kap.appendChild(r);
    }
    const svg = svgEl('svg', { width: d.w, height: d.h, viewBox: `0 0 ${d.w} ${d.h}`, class: 'soy-cizgi', 'aria-hidden': 'true' });
    for (const y of d.yollar) if (y.tur !== 'es') svg.appendChild(svgEl('path', { d: y.d, class: 'alt' })); // açık bir hale: renkli dal her artalanda okunur
    for (const y of d.yollar) { const p = svgEl('path', { d: y.d, class: y.tur }); if (y.renk) p.style.stroke = y.renk; svg.appendChild(p); }
    for (const y of d.yollar) if (y.tur === 'es') for (const dx of [-3.2, 3.2]) svg.appendChild(svgEl('circle', { cx: y.yx + (d.halkaDik ? 0 : dx), cy: y.yy + (d.halkaDik ? dx : 0), r: 4.8, class: 'yuzuk' })); // evlilik: iç içe iki halka
    kap.appendChild(svg);
    for (const [id, [x, y]] of d.yer) { const b = hucre(K.get(id)); b.style.left = x + 'px'; b.style.top = y + 'px'; kap.appendChild(b); }
  }
  let TD = null; // ana tablonun düzeni
  const TT = { x: 0, y: 0, s: 1 }, TH2 = { x: 0, y: 0, s: 1 };
  function tabloCiz() {
    TD = A ? tabloYap(A, (ben() || {}).id, false) : null;
    if (!TD) { $('soy-tablo-ic').replaceChildren(); return; }
    tabloKur($('soy-tablo-ic'), TD, true);
    $('soy-tablo').classList.toggle('odakli', !!secili);
  }
  function tabloSigdir(tum, aninda) {
    if (!TD) return;
    const a = bosAlan(), b = ben(), p = b && TD.yer.get(b.id);
    let s = sinirla(Math.min(a.w / TD.w, a.h / TD.h) * 0.96, 0.04, 1.3), mx = TD.w / 2, my = TD.h / 2;
    if (!tum && TD.bas) { // basamaklı düzen ene sığdırılır: yalnız aşağı kaydırılır
      s = sinirla(a.w / TD.w * 0.97, 0.55, 1.05);
      const yx = a.w / 2 / s, yy = a.h / 2 / s;
      if (TD.w * s > a.w) mx = sinirla(p ? p[0] + HW / 2 : mx, yx, TD.w - yx);
      if (TD.h * s > a.h) my = sinirla(p ? p[1] + HH / 2 : my, yy, TD.h - yy);
    } else if (!tum && s < 0.72) { // sığmıyorsa okunur boyda, benim çevrem ortada
      s = 0.72;
      const yx = a.w / 2 / s, yy = a.h / 2 / s;
      if (TD.w * s > a.w) mx = sinirla(p ? p[0] + HW / 2 : mx, yx, TD.w - yx);
      if (TD.h * s > a.h) my = sinirla(p ? p[1] + HH / 2 : my, yy, TD.h - yy);
    }
    TH2.s = s; TH2.x = a.w / 2 - mx * s; TH2.y = a.h / 2 - my * s;
    if (aninda) { TT.s = TH2.s; TT.x = TH2.x; TT.y = TH2.y; }
    kirli = true;
  }
  function tabloOdak(id) {
    const p = TD && TD.yer.get(id);
    if (!p) return;
    const a = bosAlan();
    if (TH2.s < 0.6) TH2.s = 0.8;
    TH2.x = a.w / 2 - (p[0] + HW / 2) * TH2.s; TH2.y = a.h * 0.45 - (p[1] + HH / 2) * TH2.s;
    kirli = true;
  }
  const tabloBuyut = (f, x, y) => { const s = sinirla(TH2.s * f, 0.04, 8), g = s / TH2.s; TH2.x = x - (x - TH2.x) * g; TH2.y = y - (y - TH2.y) * g; TH2.s = s; kirli = true; };
  const tabloNokta = (id) => { const p = TD && TD.yer.get(id); return p ? { x: TT.x + (p[0] + HW / 2) * TT.s, y: TT.y + (p[1] + HH / 2) * TT.s, w: HW * TT.s, h: HH * TT.s } : null; };
  /* yumuşak geçiş: görünen değer hedefe doğru kayar */
  function yaklas(g, h, olcek) {
    const f = Math.abs(h.x - g.x) + Math.abs(h.y - g.y) + Math.abs(h.s - g.s) * olcek;
    if (f < 0.05 && !kirli) return false;
    const k = f < 0.5 || azHareket.matches ? 1 : 0.22;
    g.x += (h.x - g.x) * k; g.y += (h.y - g.y) * k; g.s += (h.s - g.s) * k;
    kirli = false;
    return true;
  }
  function tabloKare() {
    if (!yaklas(TT, TH2, 400)) return;
    $('soy-tablo-ic').style.transform = `translate(${TT.x.toFixed(1)}px,${TT.y.toFixed(1)}px) scale(${TT.s.toFixed(4)})`;
    bagCiz();
  }
  /* kişinin kendi soyu: bütün ataları, eşi, çocukları ve onların çocukları ayrı bir ağaç olarak */
  function soyKutusu(k) {
    const S = new Set([k.id]), gezilen = new Set();
    for (const e of esler(k)) S.add(e.id);
    /* v46: yukarı doğru soy nereye kadar kayıtlıysa oraya kadar çıkar (anne baba, dedeler, nineler…) */
    /* v48: ana babadan yalnız biri kayıtlıysa onun eşi de gösterilir (çocuğuna anne ya da baba olarak bağlanmamış olsa bile dedenin yanında nine durur) */
    const cik = (id, n) => {
      const x = K.get(id);
      if (!x || n > 40) return;
      for (const p of [x.anne, x.baba]) if (K.has(p) && !S.has(p)) { S.add(p); cik(p, n + 1); }
      if (K.has(x.anne) !== K.has(x.baba)) for (const e of esler(K.get(K.has(x.anne) ? x.anne : x.baba))) S.add(e.id);
    };
    cik(k.id, 0);
    const in_ =(id) => { if (gezilen.has(id)) return; gezilen.add(id); for (const c of cocuklar(id)) { S.add(c.id); for (const e of esler(c)) S.add(e.id); in_(c.id); } };
    in_(k.id);
    if (S.size < 2) return null;
    const o = gruplar(S, k);
    if (!o) return null;
    const d = tabloYap(o, k.id, true), olcek = 0.76;
    const kutu = el('div', 'soy-soy'), dis = el('div', 'soy-soy-dis'), ic = el('div', 'soy-tablo-ic mini');
    tabloKur(ic, d, false);
    dis.style.width = Math.ceil(d.w * olcek) + 'px'; dis.style.height = Math.ceil(d.h * olcek) + 'px';
    ic.style.transform = `scale(${olcek})`;
    dis.appendChild(ic); kutu.appendChild(dis);
    kutu.setAttribute('role', 'group'); kutu.setAttribute('aria-label', `${tamAd(k)}: kendi soy ağacı`);
    const p = d.yer.get(k.id);
    return { kutu, ortala: () => { kutu.scrollLeft = (p[0] + HW / 2) * olcek - kutu.clientWidth / 2; kutu.scrollTop = (p[1] + HH / 2) * olcek - kutu.clientHeight / 2; } };
  }
  /* buğulu bağ: seçilen kişiyle (ya da yerle) kart arasında ışıklı bir yol; ana görünümle bağ kopmaz */
  function bagCiz() {
    const svg = $('soy-bag'), kart = $('soy-kart');
    const p = kart.hidden || kart.classList.contains('kucuk') ? null : gorunus === 'tablo' && secili ? tabloNokta(secili) : gorunus === 'harita' ? haritaNokta() : null;
    let d = '';
    if (p && W < 720) {
      const tx = kart.offsetLeft + kart.offsetWidth / 2, ty = kart.offsetTop + 3, sy = p.y + p.h / 2, m = (ty - sy) / 2;
      if (m > 6) d = `M${p.x.toFixed(1)} ${sy.toFixed(1)}C${p.x.toFixed(1)} ${(sy + m).toFixed(1)},${tx} ${(ty - m).toFixed(1)},${tx} ${ty}`;
    } else if (p) {
      const tx = kart.offsetLeft + 3, sx = p.x + p.w / 2, ty = sinirla(p.y, kart.offsetTop + 50, kart.offsetTop + kart.offsetHeight - 50), m = (tx - sx) / 2;
      if (m > 6) d = `M${sx.toFixed(1)} ${p.y.toFixed(1)}C${(sx + m).toFixed(1)} ${p.y.toFixed(1)},${(tx - m).toFixed(1)} ${ty.toFixed(1)},${tx} ${ty.toFixed(1)}`;
    }
    svg.classList.toggle('yok', !d);
    if (d) for (const y of svg.children) y.setAttribute('d', d);
  }

  // ---- harita: Türkiye'nin sadeleştirilmiş çizimi; ağaç Şambayat'tan büyür, dallar yaşanan yerlere uzanır
  /* kıyı ve sınır elle sadeleştirilmiş bir çizimdir (boylam, enlem); ölçü almak için değil, yön göstermek içindir */
  const ANADOLU = [29.15, 41.22, 29.6, 41.18, 30.2, 41.15, 30.7, 41.1, 31.2, 41.1, 31.4, 41.3, 31.8, 41.46, 32.2, 41.72, 32.8, 41.87, 33.3, 42.02, 34, 41.98, 34.6, 41.95, 34.95, 42.1, 35.2, 42.02, 35.1, 41.65, 35.5, 41.65, 35.95, 41.74, 36.15, 41.45, 36.4, 41.25, 36.7, 41.38, 37.05, 41.2, 37.3, 41.12, 37.6, 41.05, 37.9, 40.98, 38.4, 40.93, 38.8, 41.02, 39.2, 41.08, 39.7, 41, 40.2, 40.93, 40.5, 41.03, 41, 41.2, 41.4, 41.4, 41.55, 41.52, 42, 41.5, 42.5, 41.44, 42.85, 41.58, 43.2, 41.3, 43.47, 41.12, 43.75, 40.74, 43.6, 40.45, 43.7, 40.1, 44.3, 40.03, 44.8, 39.7, 44.45, 39.42, 44.1, 39.38, 44.05, 39, 44.3, 38.85, 44.3, 38.4, 44.48, 38.3, 44.25, 37.95, 44.6, 37.72, 44.8, 37.2, 44.3, 37, 43.9, 37.25, 43, 37.35, 42.36, 37.11, 42.2, 37.28, 41.2, 37.07, 40.2, 36.88, 39.2, 36.66, 38.4, 36.9, 37.6, 36.75, 37.1, 36.65, 36.7, 36.83, 36.6, 36.25, 36.4, 36.2, 36.38, 36, 36.15, 35.83, 35.92, 35.93, 35.98, 36.1, 35.78, 36.32, 36.17, 36.6, 36.2, 36.9, 35.8, 36.78, 35.4, 36.57, 34.9, 36.75, 34.6, 36.78, 34.1, 36.3, 33.6, 36.14, 33, 36.08, 32.8, 36.02, 32.3, 36.25, 32, 36.54, 31.4, 36.78, 30.75, 36.86, 30.57, 36.6, 30.5, 36.3, 30.4, 36.2, 30.15, 36.3, 29.65, 36.18, 29.3, 36.25, 29.1, 36.63, 28.7, 36.7, 28.25, 36.83, 28, 36.58, 27.4, 36.68, 28.2, 37.02, 27.4, 37, 27.25, 37.35, 27.2, 37.7, 27, 38.05, 26.4, 38.25, 26.3, 38.32, 26.4, 38.66, 26.75, 38.4, 27.1, 38.42, 26.75, 38.67, 26.9, 39.07, 26.7, 39.3, 26.95, 39.56, 26.07, 39.47, 26.17, 40, 26.4, 40.15, 26.7, 40.4, 27.3, 40.42, 27.9, 40.52, 28, 40.35, 28.9, 40.37, 29.15, 40.43, 28.8, 40.53, 29.27, 40.66, 29.92, 40.73, 29.35, 40.8, 29.05, 40.98];
  const TRAKYA = [26.04, 40.74, 26.36, 41.25, 26.6, 41.35, 26.33, 41.72, 26.6, 41.95, 27, 42, 27.3, 42.1, 27.6, 41.97, 28.03, 41.98, 28.15, 41.58, 28.6, 41.37, 29.07, 41.24, 29.05, 41.05, 28.98, 41, 28.6, 40.96, 28.25, 41.07, 27.5, 40.97, 27.1, 40.6, 26.67, 40.4, 26.2, 40.05, 26.25, 40.3, 26.8, 40.62, 26.3, 40.6];
  /* yer adları: önce Şambayat ve Adıyaman ilçeleri, sonra 81 il (yaklaşık merkez konumları; ":" sonrası öbür adı) */
  const ILCELER = 'Şambayat:38.05:37.68|Besni:37.86:37.69|Gölbaşı:37.65:37.78|Kâhta:38.62:37.78|Çelikhan:38.24:38.03|Gerger:39.03:38.03|Samsat:38.48:37.58|Sincik:38.62:38.04|Tut:37.92:37.8';
  const ILLER = 'Adana:35.32:37|Adıyaman:38.28:37.76|Afyonkarahisar:30.54:38.76:afyon|Ağrı:43.05:39.72|Aksaray:34.03:38.37|Amasya:35.83:40.65|Ankara:32.85:39.93|Antalya:30.7:36.89|Ardahan:42.7:41.11|Artvin:41.82:41.18|Aydın:27.84:37.85|Balıkesir:27.89:39.65|Bartın:32.34:41.64|Batman:41.13:37.88|Bayburt:40.23:40.26|Bilecik:29.98:40.14|Bingöl:40.5:38.88|Bitlis:42.11:38.4|Bolu:31.61:40.73|Burdur:30.29:37.72|Bursa:29.06:40.19|Çanakkale:26.41:40.15|Çankırı:33.62:40.6|Çorum:34.95:40.55|Denizli:29.09:37.78|Diyarbakır:40.23:37.91|Düzce:31.16:40.84|Edirne:26.56:41.68|Elazığ:39.22:38.68|Erzincan:39.49:39.75|Erzurum:41.27:39.9|Eskişehir:30.52:39.78|Gaziantep:37.38:37.07:antep|Giresun:38.39:40.91|Gümüşhane:39.48:40.46|Hakkari:43.74:37.57|Hatay:36.16:36.2:antakya|Iğdır:44.04:39.92|Isparta:30.55:37.76|İstanbul:28.98:41.01|İzmir:27.14:38.42|Kahramanmaraş:36.93:37.58:maras|Karabük:32.62:41.2|Karaman:33.22:37.18|Kars:43.1:40.6|Kastamonu:33.78:41.38|Kayseri:35.49:38.73|Kırıkkale:33.51:39.85|Kırklareli:27.23:41.73|Kırşehir:34.16:39.15|Kilis:37.12:36.72|Kocaeli:29.92:40.77:izmit|Konya:32.48:37.87|Kütahya:29.98:39.42|Malatya:38.31:38.35|Manisa:27.43:38.61|Mardin:40.74:37.31|Mersin:34.63:36.8:icel|Muğla:28.36:37.22|Muş:41.49:38.74|Nevşehir:34.71:38.62|Niğde:34.68:37.97|Ordu:37.88:40.98|Osmaniye:36.25:37.07|Rize:40.52:41.02|Sakarya:30.4:40.78:adapazari|Samsun:36.33:41.29|Siirt:41.94:37.93|Sinop:35.15:42.03|Sivas:37.02:39.75|Şanlıurfa:38.79:37.16:urfa|Şırnak:42.46:37.52|Tekirdağ:27.51:40.98|Tokat:36.55:40.31|Trabzon:39.72:41|Tunceli:39.55:39.11|Uşak:29.41:38.68|Van:43.38:38.49|Yalova:29.27:40.65|Yozgat:34.81:39.82|Zonguldak:31.79:41.45';
  const duz = (s) => (s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[âá]/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u').replace(/[^a-z0-9]+/g, ' ').trim();
  const yerOku = (s, ilce) => s.split('|').map((x) => { const [ad, lon, lat, ...takma] = x.split(':'); return { ad, lon: +lon, lat: +lat, ilce, anahtar: [duz(ad), ...takma] }; });
  const YERLER = [...yerOku(ILCELER, true), ...yerOku(ILLER, false)], KOK = 0, IL_ADIYAMAN = YERLER.findIndex((y) => !y.ilce && y.anahtar[0] === 'adiyaman');
  const DIS = { ad: 'Harita dışı', lon: 26.5, lat: 42.3 };
  /* yedi coğrafi bölge ve illeri; her bölgenin kendi rengi var */
  const BOLGE_AD = ['Marmara', 'Ege', 'Akdeniz', 'İç Anadolu', 'Karadeniz', 'Doğu Anadolu', 'Güneydoğu Anadolu'];
  const BOLGE_IL = ['istanbul edirne kirklareli tekirdag canakkale balikesir bursa bilecik kocaeli sakarya yalova', 'izmir manisa aydin denizli mugla usak kutahya afyonkarahisar', 'antalya isparta burdur mersin adana osmaniye hatay kahramanmaras', 'ankara konya eskisehir kayseri sivas yozgat kirikkale kirsehir nevsehir nigde aksaray karaman cankiri', 'bolu duzce zonguldak bartin karabuk kastamonu sinop corum amasya samsun tokat ordu giresun trabzon rize artvin gumushane bayburt', 'erzurum erzincan kars ardahan igdir agri van hakkari bitlis mus bingol tunceli elazig malatya', 'gaziantep kilis adiyaman sanliurfa diyarbakir mardin batman siirt sirnak'];
  /* v46: bölgeler Bayat renklerinde: gök mavisi, turkuaz, kehribar, gün sarısı, çimen, al, altın (kökün bölgesi) */
  const BOLGE_R = [[104, 142, 236], [46, 184, 180], [244, 150, 60], [250, 222, 120], [104, 190, 112], [226, 98, 84], [246, 190, 52]];
  /* yakınlaşınca görünen ayrıntılar: ana nehirler, göller ve dağlar (kabaca; yön göstermek içindir) */
  const NEHIR = [['Fırat', [39.5, 39.72, 39.05, 39.3, 38.75, 38.82, 38.5, 38.45, 38.75, 38.1, 38.9, 37.75, 38.6, 37.55, 38.3, 37.48, 37.95, 37.25, 37.98, 37.02, 38.05, 36.83]], ['Dicle', [39.5, 38.45, 39.9, 38.15, 40.22, 37.92, 40.75, 37.8, 41.2, 37.78, 41.8, 37.6, 42.2, 37.33]], ['Kızılırmak', [37.9, 39.9, 37, 39.75, 36.2, 39.45, 35.5, 39, 34.9, 38.72, 34.3, 38.8, 33.9, 39.3, 33.5, 39.9, 33.8, 40.5, 34.4, 40.95, 35, 41.2, 35.9, 41.72]], ['Sakarya', [31, 39.1, 31.6, 39.6, 31.9, 40, 30.9, 40.05, 30.3, 40.3, 30.4, 40.75, 30.65, 41.12]], ['Yeşilırmak', [37.6, 40.2, 36.6, 40.3, 35.85, 40.65, 36.3, 40.75, 36.65, 41.37]], ['Seyhan', [35.6, 38.6, 35.45, 37.9, 35.3, 37.3, 35.3, 36.98, 34.95, 36.72]], ['Ceyhan', [36.9, 38.2, 36.6, 37.6, 36.2, 37.2, 35.8, 37, 35.6, 36.6]], ['Gediz', [29.4, 39, 28.6, 38.55, 27.5, 38.6, 26.85, 38.6]], ['Büyük Menderes', [30.2, 38.1, 29, 37.9, 28, 37.85, 27.25, 37.55]]];
  const GOL = [['Van Gölü', 42.95, 38.65, 0.55, 0.3], ['Tuz Gölü', 33.4, 38.75, 0.2, 0.3], ['Atatürk Barajı', 38.55, 37.5, 0.32, 0.09], ['Keban Barajı', 38.95, 38.8, 0.24, 0.08], ['Beyşehir', 31.5, 37.75, 0.11, 0.2], ['Eğirdir', 30.87, 38.05, 0.06, 0.2], ['İznik', 29.52, 40.43, 0.16, 0.06]];
  const DAG = [['Nemrut', 38.74, 37.98], ['Ağrı', 44.3, 39.7], ['Erciyes', 35.45, 38.53], ['Uludağ', 29.22, 40.07], ['Kaçkar', 41.16, 40.83], ['Süphan', 42.83, 38.92], ['Hasan Dağı', 34.17, 38.13]];
  /* yazılan yerden haritadaki yer: null = boş, −1 = bulunamadı. Birden çok il geçiyorsa sonuncusu (adres sonu) alınır. */
  function yerBul(metin) {
    const t = ' ' + duz(metin) + ' ';
    if (t.length < 3) return null;
    let il = -1, ilK = -1, ilce = -1;
    YERLER.forEach((y, i) => {
      for (const a of y.anahtar) {
        const k = t.lastIndexOf(' ' + a + ' ');
        if (k < 0) continue;
        if (y.ilce) { if (ilce < 0) ilce = i; } else if (k > ilK) { il = i; ilK = k; }
      }
    });
    return ilce >= 0 && (il < 0 || il === IL_ADIYAMAN) ? ilce : il;
  }
  /* yazılan yerden il ve ilçe: "Bornova, İzmir" → il İzmir, ilçe Bornova. İl bulunamazsa null (yazı olduğu gibi gösterilir). */
  function yerAyir(metin) {
    const i = yerBul(metin);
    if (i == null || i < 0) return null;
    const y = YERLER[i];
    if (y.ilce) return { il: 'Adıyaman', ilce: y.ad };
    const ilce = (metin || '').split(/[\s,;/–-]+/).filter((x) => x && !y.anahtar.includes(duz(x)) && !['ili', 'il', 'ilcesi', 'merkez'].includes(duz(x))).join(' ');
    return { il: y.ad, ilce: ilce || (/merkez/i.test(metin) ? 'Merkez' : '') };
  }
  const hx = (lon) => (lon - 25.4) * 46.6, hy = (lat) => (42.6 - lat) * 60, HGEN = hx(45.1), HBOY = hy(35.5);
  let HM = null, YB = []; // harita modeli ve yer düğmeleri
  const HV = { x: 0, y: 0, s: 1 }, HH2 = { x: 0, y: 0, s: 1 };
  /* il alanları: her nokta en yakın il merkezine verilir (Voronoi). Gerçek il sınırı değildir, yaklaşık bir bölmedir;
     kıyı çizgisiyle kırpılır ve il, bağlı olduğu bölgenin rengiyle boyanır. */
  let VOR = null, BOLGE_M = [];
  function voronoiHazirla() {
    if (VOR) return;
    const il = YERLER.filter((y) => !y.ilce).map((y) => ({ ad: y.ad, x: hx(y.lon), y: hy(y.lat), b: BOLGE_IL.findIndex((s) => (' ' + s + ' ').includes(' ' + y.anahtar[0] + ' ')) }));
    VOR = il.map((p, i) => {
      let P = [[-80, -80], [HGEN + 80, -80], [HGEN + 80, HBOY + 80], [-80, HBOY + 80]];
      for (let j = 0; j < il.length && P.length; j++) {
        if (j === i) continue;
        const q = il[j], nx = q.x - p.x, ny = q.y - p.y, c = (q.x * q.x + q.y * q.y - p.x * p.x - p.y * p.y) / 2, R = [];
        for (let a = 0; a < P.length; a++) {
          const A = P[a], B = P[(a + 1) % P.length], da = nx * A[0] + ny * A[1] - c, db = nx * B[0] + ny * B[1] - c;
          if (da <= 0) R.push(A);
          if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); R.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); }
        }
        P = R;
      }
      const r = BOLGE_R[Math.max(0, p.b)], f = 1 + (kar(i * 7 + 3, i * 13 + 1) - 0.5) * 0.14;
      const boya = (g) => 'rgb(' + r.map((x, n) => Math.round(sinirla(g ? x * f * 0.46 + [18, 24, 52][n] : x * f, 0, 255))).join(',') + ')';
      return { ...p, P, renk: [boya(false), boya(true)] };
    });
    BOLGE_M = BOLGE_AD.map((ad, b) => { const u = VOR.filter((v) => v.b === b); return { ad, x: u.reduce((s, v) => s + v.x, 0) / u.length, y: u.reduce((s, v) => s + v.y, 0) / u.length }; });
  }
  /* yolculuk (v46): seçilen kişinin işareti doğduğu yerden yaşadığı yere yavaşça gider; karttan haritaya geçilince yol
     Şambayat'tan (soyun kökünden) başlar. Harita önce ilk durağa yaklaşır, yol boyunca yükselip yolu gösterir, varınca
     yeniden yaklaşır. Yolculuk sürerken kişi kartı küçülür; varınca geri açılır. */
  let YOLCU = null, sonHarita = 0;
  const yum = (t) => { const x = sinirla(t, 0, 1); return x * x * (3 - 2 * x); };
  const ikili = (a, k, b, t) => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * k[0] + t * t * b[0], u * u * a[1] + 2 * u * t * k[1] + t * t * b[1]]; };
  const egriTepe = (a, b) => [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.22];
  const haritaOrta = () => { const a = bosAlan(); return [a.w / 2, a.h / 2, a]; };
  const yakinOlcek = (alan) => sinirla(Math.min(alan.w / 250, alan.h / 150), 1.2, 9);
  function kartKucult() {
    const k = $('soy-kart');
    if (k.hidden || !secili || k.classList.contains('kucuk')) return;
    if (kartTam) { kartTam = false; kartCiz(); }
    k.classList.add('kucuk'); k.scrollTop = 0;
    gorunum();
  }
  function kartBuyut(ortala) {
    const k = $('soy-kart');
    if (!k.classList.contains('kucuk')) return;
    k.classList.remove('kucuk');
    gorunum();
    if (ortala && gorunus === 'harita' && YOLCU) { const [cx, cy] = haritaOrta(), b = YOLCU.D[YOLCU.D.length - 1].p; HH2.s = HV.s; HH2.x = cx - b[0] * HV.s; HH2.y = cy - b[1] * HV.s; }
    kirli = true;
  }
  function yolcuSil() { YOLCU = null; sesYol(false); }
  function yolculuk(id, kokten) {
    YOLCU = null;
    const o = HM && id ? HM.kisi.get(id) : null;
    if (!o || o.yer == null) return false;
    const D = [], ekle = (key) => { if (key == null || (D.length && D[D.length - 1].key === key)) return; const n = HM.noktalar.get(key); if (n) D.push({ key, ad: n.ad, p: [n.X, n.Y] }); };
    if (kokten) ekle(KOK);
    ekle(o.dogum); ekle(o.yer);
    if (!azHareket.matches) kartKucult();
    const [cx, cy, alan] = haritaOrta(), sY = yakinOlcek(alan), adim = [];
    const sIlk = D.length === 1 ? sY : kokten ? sY * 1.25 : sY * 0.7;
    adim.push({ tur: 'giris', sure: kokten ? 1900 : 1500, a: [(cx - HV.x) / HV.s, (cy - HV.y) / HV.s], b: D[0].p, sa: HV.s, sb: sIlk });
    for (let i = 0; i + 1 < D.length; i++) {
      const a = D[i].p, b = D[i + 1].p, L = Math.hypot(b[0] - a[0], b[1] - a[1]), son = i + 2 === D.length;
      const sa = i ? sY * 0.8 : sIlk, sb = son ? sY : sY * 0.8;
      const sig = Math.min(alan.w / (Math.abs(b[0] - a[0]) * 1.25 + 150), alan.h / (Math.abs(b[1] - a[1]) * 1.25 + 150));
      adim.push({ tur: 'dur', sure: i ? 800 : 1100, i });
      adim.push({ tur: 'yol', sure: sinirla(2600 + L * 11, 3800, 8000), i, a, b, k: egriTepe(a, b), sa, sb, so: Math.min(sig, Math.sqrt(sa * sb)) });
    }
    let t = 0;
    for (const a of adim) { a.t0 = t; t += a.sure; }
    YOLCU = { id, t0: performance.now(), D, adim, seg: 0, p: 0, gor: false, bitti: false };
    if (azHareket.matches) yolcuBitir(); else sesYol(true);
    kirli = true;
    return true;
  }
  /* hareket azaltılmışsa: yol gösterilmeden doğrudan yaşadığı yere bakılır */
  function yolcuBitir() {
    if (!YOLCU) return;
    const y = YOLCU, [cx, cy, alan] = haritaOrta(), b = y.D[y.D.length - 1].p, s = yakinOlcek(alan);
    y.bitti = true; y.seg = y.D.length - 1; y.p = 0; y.gor = true;
    HH2.s = HV.s = s; HH2.x = HV.x = cx - b[0] * s; HH2.y = HV.y = cy - b[1] * s;
    kirli = true;
  }
  /* harita elle oynatılınca yolculuk orada kalır: işaret yaşadığı yere konur, bakış kullanıcıya bırakılır */
  function yolcuDur() {
    if (!YOLCU || YOLCU.bitti) return;
    const y = YOLCU;
    y.bitti = true; y.seg = y.D.length - 1; y.p = 0; y.gor = true;
    HH2.x = HV.x; HH2.y = HV.y; HH2.s = HV.s;
    sesYol(false); kartBuyut(false);
    kirli = true;
  }
  function yolcuVar() {
    const y = YOLCU;
    y.bitti = true; y.seg = y.D.length - 1; y.p = 0; y.gor = true;
    sesYol(false); sesVaris(K.get(y.id));
    kartBuyut(true);
  }
  function yolcuAdim(simdi) {
    const y = YOLCU, t = simdi - y.t0, [cx, cy] = haritaOrta(), a = y.adim.find((x) => t < x.t0 + x.sure);
    if (!a) { yolcuVar(); return; }
    const p = sinirla((t - a.t0) / a.sure, 0, 1), e = yum(p);
    let C, s;
    if (a.tur === 'giris') { C = [a.a[0] + (a.b[0] - a.a[0]) * e, a.a[1] + (a.b[1] - a.a[1]) * e]; s = Math.exp(Math.log(a.sa) + (Math.log(a.sb) - Math.log(a.sa)) * e); y.seg = 0; y.p = 0; y.gor = p > 0.7; }
    else if (a.tur === 'dur') { C = y.D[a.i].p; s = HV.s; y.seg = a.i; y.p = 0; y.gor = true; }
    else {
      /* yolun ortasında harita yükselir: iki durak birlikte görünür; varırken yeniden yaklaşır */
      const duzL = Math.log(a.sa) + (Math.log(a.sb) - Math.log(a.sa)) * e, cukur = Math.min(0, Math.log(a.so) - (Math.log(a.sa) + Math.log(a.sb)) / 2);
      C = ikili(a.a, a.k, a.b, e); s = Math.exp(duzL + cukur * Math.sin(Math.PI * e));
      y.seg = a.i; y.p = e; y.gor = true;
    }
    HH2.s = HV.s = s; HH2.x = HV.x = cx - C[0] * s; HH2.y = HV.y = cy - C[1] * s;
  }
  function haritaKur() {
    HM = null;
    if (!K.size) return;
    const noktalar = new Map(), kisi = new Map();
    const nokta = (key) => {
      if (!noktalar.has(key)) { const y = key === 'dis' ? DIS : YERLER[key]; noktalar.set(key, { key, ad: y.ad, X: hx(y.lon), Y: hy(y.lat), yasayan: [], dogan: [], ex: 0, ey: 0 }); }
      return noktalar.get(key);
    };
    const anahtar = (metin) => { const i = yerBul(metin); return i == null ? null : i < 0 ? 'dis' : i; };
    nokta(KOK);
    let yersiz = 0;
    for (const k of K.values()) {
      const dogum = anahtar(k.dy), yasam = anahtar(k.yer), yer = yasam != null ? yasam : dogum;
      kisi.set(k.id, { yer, dogum });
      if (yer == null) { yersiz++; continue; }
      nokta(yer).yasayan.push(k.id);
      if (dogum != null && dogum !== yer) nokta(dogum).dogan.push(k.id);
    }
    /* haritada kişinin bağlandığı kişi: yeri bilinen babası ya da annesi; yoksa yanında durduğu eşi */
    const ust = (k) => {
      for (const p of [K.get(k.baba), K.get(k.anne)]) if (p && kisi.get(p.id).yer != null) return p;
      const g = A && A.G[A.grup.get(k.id)];
      if (g && g.capa !== k.id) { const h = K.get(g.capa); if (h && kisi.get(h.id).yer != null) return h; }
      return null;
    };
    const dallar = new Map();
    for (const k of K.values()) {
      const y = kisi.get(k.id).yer;
      if (y == null) continue;
      const u = ust(k), a = u ? kisi.get(u.id).yer : KOK;
      if (a === y) continue;
      const key = a + '>' + y;
      if (!dallar.has(key)) dallar.set(key, { a, b: y, ids: new Set(), yon: tohum(key)() < 0.5 ? 1 : -1 });
      dallar.get(key).ids.add(k.id);
    }
    HM = { noktalar, kisi, dallar: [...dallar.values()], yersiz, ust };
  }
  function haritaYerKur() {
    const kutu = $('soy-yerler');
    kutu.replaceChildren(); YB = [];
    if (!HM) return;
    for (const n of HM.noktalar.values()) {
      const adet = n.yasayan.length;
      const b = dugme(`soy-yer${n.key === KOK ? ' kok' : ''}${n.key === 'dis' ? ' dis' : ''}`, '', () => { if (performance.now() - surukleme > 350) yerSec(n.key); });
      b.append(el('i', '', adet ? String(adet) : '·'), el('span', '', n.ad), el('small', '', ''));
      b.setAttribute('aria-label', `${n.ad}: ${adet} kişi kayıtlı. Ayrıntıları göster`);
      kutu.appendChild(b);
      YB.push({ el: b, n });
    }
    haritaIsaretle();
  }
  /* seçilen kişinin doğduğu ve yaşadığı yer düğmelerde yazıyla belirtilir */
  function haritaIsaretle() {
    const o = HM && secili ? HM.kisi.get(secili) : null;
    for (const y of YB) {
      const yasam = !!o && o.yer === y.n.key, dogum = !!o && o.dogum === y.n.key;
      y.el.classList.toggle('secili', yasam || dogum || (!secili && seciliYer === y.n.key));
      y.el.lastChild.textContent = yasam && dogum ? (K.get(secili).yer ? 'doğdu · yaşıyor' : 'doğum yeri') : yasam ? 'yaşadığı yer' : dogum ? 'doğum yeri' : '';
    }
  }
  const yolKumesi = (id) => { const s = new Set(); let k = K.get(id), n = 0; while (k && !s.has(k.id) && n++ < 60) { s.add(k.id); k = HM.ust(k); } return s; };
  /* verilen yerleri (yoksa bütün Türkiye'yi) boş alana sığdırır */
  function haritaSigdir(anahtarlar, aninda) {
    const a = bosAlan();
    let x0 = -14, y0 = -8, x1 = HGEN + 14, y1 = HBOY + 8;
    if (anahtarlar && HM) {
      x0 = y0 = Infinity; x1 = y1 = -Infinity;
      for (const key of anahtarlar) { const n = HM.noktalar.get(key); if (!n) continue; x0 = Math.min(x0, n.X); x1 = Math.max(x1, n.X); y0 = Math.min(y0, n.Y); y1 = Math.max(y1, n.Y); }
      if (x0 === Infinity) return haritaSigdir(null, aninda);
      const gen = Math.max(300, (x1 - x0) * 1.5 + 90), boy = Math.max(170, (y1 - y0) * 1.5 + 90), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      x0 = mx - gen / 2; x1 = mx + gen / 2; y0 = my - boy / 2; y1 = my + boy / 2;
    }
    const s = Math.min(a.w / (x1 - x0), a.h / (y1 - y0));
    HH2.s = s; HH2.x = a.w / 2 - (x0 + x1) / 2 * s; HH2.y = a.h / 2 - (y0 + y1) / 2 * s;
    if (aninda) { HV.s = HH2.s; HV.x = HH2.x; HV.y = HH2.y; }
    kirli = true;
  }
  /* seçilen kişinin yolu: Şambayat, atalarının yerleri, doğduğu ve yaşadığı yer */
  function haritaOdak() {
    if (!HM) return;
    if (!secili) { if (seciliYer != null) haritaSigdir([KOK, seciliYer], false); return; }
    const yerler = [KOK];
    for (const id of yolKumesi(secili)) { const o = HM.kisi.get(id); if (o && o.yer != null) yerler.push(o.yer); }
    const o = HM.kisi.get(secili);
    if (o && o.dogum != null) yerler.push(o.dogum);
    if (yerler.length > 1) haritaSigdir(yerler, false);
  }
  const haritaBuyut = (f, x, y) => { const s = sinirla(HH2.s * f, 0.15, 60), g = s / HH2.s; HH2.x = x - (x - HH2.x) * g; HH2.y = y - (y - HH2.y) * g; HH2.s = s; kirli = true; };
  function haritaNokta() {
    if (!HM) return null;
    const o = secili ? HM.kisi.get(secili) : null, n = HM.noktalar.get(o ? o.yer : seciliYer);
    return n && (secili ? o.yer != null : seciliYer != null) ? { x: n.ex, y: n.ey, w: 30, h: 30 } : null;
  }
  function dalYolu(c, x0, y0, x1, y1, w0, yon) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
    if (L < 3) return false;
    const kx = (x0 + x1) / 2 - dy * 0.16 * yon, ky = (y0 + y1) / 2 + dx * 0.16 * yon - L * 0.05, N = 18, sol = [], sag = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, u = 1 - t, x = u * u * x0 + 2 * u * t * kx + t * t * x1, y = u * u * y0 + 2 * u * t * ky + t * t * y1;
      let tx = u * (kx - x0) + t * (x1 - kx), ty = u * (ky - y0) + t * (y1 - ky);
      const tl = Math.hypot(tx, ty) || 1, w = (w0 + (1.4 - w0) * Math.pow(t, 0.75)) / 2;
      tx /= tl; ty /= tl;
      sol.push(x - ty * w, y + tx * w); sag.push(x + ty * w, y - tx * w);
    }
    c.beginPath();
    for (let i = 0; i <= N; i++) { if (i) c.lineTo(sol[i * 2], sol[i * 2 + 1]); else c.moveTo(sol[0], sol[1]); }
    for (let i = N; i >= 0; i--) c.lineTo(sag[i * 2], sag[i * 2 + 1]);
    c.closePath();
    return true;
  }
  const YAZI = '"Palatino Linotype", Palatino, "Book Antiqua", Georgia, "Noto Serif", serif';
  /* v46: haritanın değişmeyen katmanı (kara, bölgeler, sınırlar, adlar) ayrı bir tuvalde tutulur; bakış değişmedikçe
     yeniden çizilmez. Üstüne her karede hareketli katman gelir: kıyı köpüğü, akan nehirler, bulutlar, yapraklar, yol. */
  let HTABAN = null, HTABAN_A = '';
  const karaYolu = (c, X, Y) => { c.beginPath(); for (const P of [ANADOLU, TRAKYA]) { for (let i = 0; i < P.length; i += 2) { const x = X(hx(P[i])), y = Y(hy(P[i + 1])); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.closePath(); } };
  const nehirYolu = (c, X, Y, P) => { c.beginPath(); for (let i = 0; i < P.length; i += 2) { const x = X(hx(P[i])), y = Y(hy(P[i + 1])); if (i) c.lineTo(x, y); else c.moveTo(x, y); } };
  function yuvarlak(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function tabanCiz(c, s, X, Y, gece) {
    c.lineJoin = 'round'; c.lineCap = 'round';
    /* kara: gölgesiyle denizden yükselir */
    c.save();
    c.shadowColor = gece ? 'rgba(0,0,0,.55)' : 'rgba(12,36,104,.5)'; c.shadowBlur = 18; c.shadowOffsetY = 7;
    c.fillStyle = gece ? '#3a4a70' : '#f2d27a';
    karaYolu(c, X, Y); c.fill();
    c.restore();
    /* bölgeler: her il bölgesinin rengiyle boyanır; yaklaşınca il sınırları (yaklaşık) belirir */
    voronoiHazirla();
    const alan = (v) => { c.beginPath(); v.P.forEach((p, i) => { const x = X(p[0]), y = Y(p[1]); if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.closePath(); };
    const yakin = sinirla((s - 1.3) / 0.9, 0, 1), cokYakin = sinirla((s - 2.4) / 0.8, 0, 1);
    c.save();
    karaYolu(c, X, Y); c.clip();
    for (const v of VOR) { if (!v.P.length) continue; alan(v); c.fillStyle = c.strokeStyle = v.renk[gece ? 1 : 0]; c.lineWidth = 1; c.fill(); c.stroke(); }
    if (yakin > 0) {
      c.strokeStyle = gece ? `rgba(200,214,255,${(0.4 * yakin).toFixed(2)})` : `rgba(255,255,255,${(0.9 * yakin).toFixed(2)})`; c.lineWidth = sinirla(0.5 + s * 0.2, 0.9, 2.2);
      for (const v of VOR) { if (v.P.length) { alan(v); c.stroke(); } }
    }
    /* gün ışığı: kuzeybatıdan aydınlık, güneydoğuya doğru sıcak altın */
    const isik = c.createLinearGradient(X(0), Y(0), X(HGEN), Y(HBOY));
    isik.addColorStop(0, gece ? 'rgba(120,150,255,.12)' : 'rgba(255,255,255,.3)'); isik.addColorStop(0.5, 'rgba(255,255,255,0)'); isik.addColorStop(1, gece ? 'rgba(0,0,0,.2)' : 'rgba(200,60,20,.16)');
    c.fillStyle = isik; c.fillRect(0, 0, W, H);
    if (yakin > 0) {
      c.strokeStyle = gece ? `rgba(120,170,255,${(0.75 * yakin).toFixed(2)})` : `rgba(38,96,206,${(0.85 * yakin).toFixed(2)})`; c.lineWidth = sinirla(0.5 + s * 0.4, 1, 3.4);
      for (const [, P] of NEHIR) { nehirYolu(c, X, Y, P); c.stroke(); }
    }
    c.restore();
    c.strokeStyle = gece ? '#8fa3cf' : '#7a4a21'; c.lineWidth = 1.6;
    karaYolu(c, X, Y); c.stroke();
    c.fillStyle = gece ? '#1b2447' : '#5fa8ee';
    GOL.forEach(([, lon, lat, rx, ry], i) => { if (i > 1 && !yakin) return; c.beginPath(); c.ellipse(X(hx(lon)), Y(hy(lat)), rx * 46.6 * s, ry * 60 * s, 0, 0, TAU); c.fill(); });
    c.fillStyle = gece ? 'rgba(190,205,240,.6)' : 'rgba(255,255,255,.82)'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `italic 600 ${sinirla(11.5 * Math.sqrt(s), 10.5, 23).toFixed(1)}px ${YAZI}`;
    for (const [ad, lon, lat] of [['Karadeniz', 35.2, 42.42], ['Akdeniz', 31.6, 35.78], ['Ege', 25.95, 38.9]]) c.fillText(ad, X(hx(lon)), Y(hy(lat)));
    /* uzaktan bölge adları; yaklaşınca il adları, nehir, göl ve dağ adları */
    if (cokYakin < 1) {
      c.fillStyle = gece ? `rgba(235,240,255,${(0.66 * (1 - cokYakin)).toFixed(2)})` : `rgba(58,30,8,${(0.72 * (1 - cokYakin)).toFixed(2)})`;
      c.font = `italic 600 ${sinirla(11 * Math.sqrt(s), 10, 21).toFixed(1)}px ${YAZI}`;
      for (const m of BOLGE_M) { const [a, ...b] = m.ad.split(' '); if (b.length && s < 1.6) { c.fillText(a, X(m.x), Y(m.y) - 7); c.fillText(b.join(' '), X(m.x), Y(m.y) + 7); } else c.fillText(m.ad, X(m.x), Y(m.y)); }
    }
    c.font = '500 10px system-ui, "Segoe UI", sans-serif'; c.textBaseline = 'top';
    for (const y of YERLER) {
      if (y.ilce && s < 3.2) continue;
      const x = X(hx(y.lon)), yy = Y(hy(y.lat));
      if (x < -40 || x > W + 40 || yy < -20 || yy > H + 20) continue;
      c.fillStyle = gece ? 'rgba(220,228,250,.5)' : 'rgba(60,34,10,.5)';
      c.beginPath(); c.arc(x, yy, y.ilce ? 1.4 : 1.9, 0, TAU); c.fill();
      if (s > 2.1) { c.fillStyle = gece ? 'rgba(226,232,252,.75)' : 'rgba(52,30,8,.78)'; c.font = `${y.ilce ? 400 : 600} ${y.ilce ? 9.5 : sinirla(8 + s * 0.9, 10, 13).toFixed(1)}px system-ui, "Segoe UI", sans-serif`; c.fillText(y.ad, x, yy + 4); }
    }
    if (cokYakin > 0) {
      c.textBaseline = 'middle';
      c.font = `italic 500 11px ${YAZI}`; c.fillStyle = gece ? `rgba(150,190,255,${(0.85 * cokYakin).toFixed(2)})` : `rgba(20,66,160,${(0.9 * cokYakin).toFixed(2)})`;
      for (const [ad, P] of NEHIR) { const i = (P.length >> 2) * 2; c.fillText(ad, X(hx(P[i])) + 4, Y(hy(P[i + 1])) - 8); }
      for (const [ad, lon, lat, , ry] of GOL) c.fillText(ad, X(hx(lon)), Y(hy(lat)) + ry * 60 * s + 8);
      c.fillStyle = gece ? `rgba(230,220,200,${(0.8 * cokYakin).toFixed(2)})` : `rgba(96,48,16,${(0.85 * cokYakin).toFixed(2)})`;
      for (const [ad, lon, lat] of DAG) { const x = X(hx(lon)), y = Y(hy(lat)); c.beginPath(); c.moveTo(x - 6, y + 4); c.lineTo(x, y - 6); c.lineTo(x + 6, y + 4); c.closePath(); c.fill(); c.fillText(ad, x, y + 12); }
    }
  }
  function haritaCizim(simdi) {
    const t = $('soy-harita-tuval'), dpr = Math.min(2, window.devicePixelRatio || 1);
    if (t.width !== Math.round(W * dpr) || t.height !== Math.round(H * dpr)) { t.width = Math.round(W * dpr); t.height = Math.round(H * dpr); }
    const c = t.getContext('2d'), gece = koyu(), s = HV.s, X = (x) => HV.x + x * s, Y = (y) => HV.y + y * s;
    const zaman = azHareket.matches ? 0 : (simdi || performance.now()) / 1000; // 0: hareket yok
    const anahtar = [t.width, t.height, HV.x.toFixed(2), HV.y.toFixed(2), s.toFixed(5), gece].join('|');
    if (!HTABAN) HTABAN = document.createElement('canvas');
    if (HTABAN_A !== anahtar) {
      if (HTABAN.width !== t.width || HTABAN.height !== t.height) { HTABAN.width = t.width; HTABAN.height = t.height; }
      const c2 = HTABAN.getContext('2d');
      c2.setTransform(dpr, 0, 0, dpr, 0, 0); c2.clearRect(0, 0, W, H);
      tabanCiz(c2, s, X, Y, gece);
      HTABAN_A = anahtar;
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, t.width, t.height);
    c.drawImage(HTABAN, 0, 0);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.lineJoin = 'round'; c.lineCap = 'round';
    const yakin = sinirla((s - 1.3) / 0.9, 0, 1), cokYakin = sinirla((s - 2.4) / 0.8, 0, 1);
    if (zaman) {
      /* kıyıda köpük: kıyı boyunca akan beyaz kesikler · nehirler akar · bulutlar batıdan doğuya süzülür */
      c.save();
      c.setLineDash([3, 14]); c.lineDashOffset = -zaman * 7; c.lineWidth = sinirla(1.6 + s * 0.5, 2, 4.6); c.strokeStyle = gece ? 'rgba(170,200,255,.4)' : 'rgba(255,255,255,.8)';
      karaYolu(c, X, Y); c.stroke();
      if (yakin > 0) {
        c.setLineDash([2, 10]); c.lineDashOffset = -zaman * 12; c.lineWidth = sinirla(0.4 + s * 0.3, 0.9, 2.4); c.strokeStyle = `rgba(255,255,255,${(0.8 * yakin).toFixed(2)})`;
        for (const [, P] of NEHIR) { nehirYolu(c, X, Y, P); c.stroke(); }
      }
      c.restore();
      const bulutA = (gece ? 0.16 : 0.4) * (1 - cokYakin * 0.75);
      for (let i = 0; i < 5; i++) {
        const gen = HGEN + 360, bx = ((i * 263 + zaman * (9 + i * 2.5)) % gen) - 180, by = 30 + ((i * 137) % (HBOY - 50)), r = (30 + (i % 3) * 13) * Math.max(1, Math.sqrt(s));
        const x = X(bx), y = Y(by);
        if (x < -r * 3 || x > W + r * 3 || y < -r * 2 || y > H + r * 2) continue;
        for (const [dx, dy, k] of [[-0.9, 0.1, 0.8], [0, -0.15, 1], [0.95, 0.12, 0.75]]) {
          const g = c.createRadialGradient(x + dx * r, y + dy * r, 0, x + dx * r, y + dy * r, r * k);
          g.addColorStop(0, `rgba(255,255,255,${bulutA.toFixed(2)})`); g.addColorStop(1, 'rgba(255,255,255,0)');
          c.fillStyle = g; c.beginPath(); c.arc(x + dx * r, y + dy * r, r * k, 0, TAU); c.fill();
        }
      }
    }
    c.textAlign = 'center'; c.textBaseline = 'top';
    if (!HM) return;
    /* üst üste gelen yerler birbirini iter; kök (Şambayat) yerinde kalır */
    const N = [...HM.noktalar.values()];
    for (const n of N) { n.ex = X(n.X); n.ey = Y(n.Y); }
    for (let tur = 0; tur < 8; tur++) for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
      const p = N[i], q = N[j];
      let dx = (q.ex - p.ex) / 1.5, dy = q.ey - p.ey, u = Math.hypot(dx, dy);
      if (u >= 50) continue;
      if (u < 0.01) { dx = 1; dy = 0.4; u = Math.hypot(dx, dy); }
      const it = (50 - u) / u, fp = p.key === KOK ? 0 : q.key === KOK ? 1 : 0.5, fq = 1 - fp;
      p.ex -= dx * 1.5 * it * fp; p.ey -= dy * it * fp; q.ex += dx * 1.5 * it * fq; q.ey += dy * it * fq;
    }
    const zf = sinirla(Math.sqrt(s / 1.2), 0.75, 1.9), yol = secili && HM.kisi.has(secili) ? yolKumesi(secili) : null;
    const kabuk = gece ? '#a07a56' : '#6d4a33';
    for (const gecis of [0, 1]) for (const d of HM.dallar) { // önce silik dallar, sonra seçilen kişinin yolu
      const vurgu = !!yol && [...d.ids].some((id) => yol.has(id));
      if (Number(vurgu) !== gecis) continue;
      const a = HM.noktalar.get(d.a), b = HM.noktalar.get(d.b);
      if (!dalYolu(c, a.ex, a.ey, b.ex, b.ey, (4 + 2.4 * Math.sqrt(d.ids.size)) * zf, d.yon)) continue;
      c.globalAlpha = yol && !vurgu ? 0.32 : 1;
      if (vurgu) { c.strokeStyle = '#f2c14e'; c.lineWidth = 5; c.stroke(); }
      c.fillStyle = kabuk; c.fill();
      c.globalAlpha = 1;
    }
    /* seçilen kişinin yolu: duraklar arasında beyaz zemin üstünde akan al kesikler; gidilen kısım altın ve ışıklı */
    const o = secili ? HM.kisi.get(secili) : null, yc = YOLCU && YOLCU.id === secili && !YOLCU.bitti ? YOLCU : null;
    let igne = null, altYazi = '';
    if (o && o.yer != null) {
      const anahtarlar = yc ? yc.D.map((d) => d.key) : o.dogum != null && o.dogum !== o.yer ? [o.dogum, o.yer] : [o.yer];
      const P = anahtarlar.map((key) => { const n = HM.noktalar.get(key); return [n.ex, n.ey]; });
      const seg = yc ? yc.seg : P.length - 1, pay = yc ? yc.p : 0;
      for (let i = 0; i + 1 < P.length; i++) {
        const A0 = P[i], B = P[i + 1], T0 = egriTepe(A0, B), p = i < seg ? 1 : i === seg ? pay : 0;
        c.save();
        c.lineWidth = 7; c.strokeStyle = gece ? 'rgba(8,12,40,.6)' : 'rgba(255,255,255,.88)';
        c.beginPath(); c.moveTo(A0[0], A0[1]); c.quadraticCurveTo(T0[0], T0[1], B[0], B[1]); c.stroke();
        c.setLineDash([9, 8]); c.lineDashOffset = -zaman * 24; c.lineWidth = 3.2; c.strokeStyle = gece ? '#ff9a86' : '#c8322b';
        c.beginPath(); c.moveTo(A0[0], A0[1]); c.quadraticCurveTo(T0[0], T0[1], B[0], B[1]); c.stroke();
        if (p > 0) {
          const q = [A0[0] + (T0[0] - A0[0]) * p, A0[1] + (T0[1] - A0[1]) * p], r = ikili(A0, T0, B, p), boya = c.createLinearGradient(A0[0], A0[1], r[0], r[1]);
          boya.addColorStop(0, '#c8322b'); boya.addColorStop(1, '#ffc21a');
          c.setLineDash([]); c.shadowColor = 'rgba(255,190,40,.95)'; c.shadowBlur = 12; c.lineWidth = 5.6; c.strokeStyle = boya;
          c.beginPath(); c.moveTo(A0[0], A0[1]); c.quadraticCurveTo(q[0], q[1], r[0], r[1]); c.stroke();
        }
        c.restore();
      }
      if (!yc || yc.gor) igne = seg < P.length - 1 && pay > 0 ? ikili(P[seg], egriTepe(P[seg], P[seg + 1]), P[seg + 1], pay) : P[Math.min(seg, P.length - 1)];
      if (yc && yc.D.length > 1) { const i = Math.min(yc.seg, yc.D.length - 2); altYazi = `${yc.D[i].ad} → ${yc.D[i + 1].ad}`; }
    }
    /* kök: Şambayat'ta altın bir ışık atar; gövde ve kökler */
    const k0 = HM.noktalar.get(KOK);
    if (zaman) {
      const r = (26 + 7 * Math.sin(zaman * 2.1)) * zf, g = c.createRadialGradient(k0.ex, k0.ey, 0, k0.ex, k0.ey, r);
      g.addColorStop(0, 'rgba(255,214,90,.75)'); g.addColorStop(1, 'rgba(255,214,90,0)');
      c.fillStyle = g; c.beginPath(); c.arc(k0.ex, k0.ey, r, 0, TAU); c.fill();
    }
    c.fillStyle = kabuk;
    for (let i = 0; i < 5; i++) { const a = Math.PI * (0.15 + i * 0.175); c.beginPath(); c.moveTo(k0.ex - 3 * zf, k0.ey); c.quadraticCurveTo(k0.ex + Math.cos(a) * 9 * zf, k0.ey + 6 * zf, k0.ex + Math.cos(a) * 17 * zf, k0.ey + Math.sin(a) * 13 * zf); c.quadraticCurveTo(k0.ex + Math.cos(a) * 7 * zf, k0.ey + 3 * zf, k0.ex + 3 * zf, k0.ey); c.fill(); }
    c.beginPath(); c.arc(k0.ex, k0.ey, 8 * zf, 0, TAU); c.fill();
    /* yapraklar: yaşayan sayısı kadar büyür; rüzgârda hafifçe salınır */
    for (const n of N) {
      if (!n.yasayan.length) continue;
      const r = (17 + 5 * Math.sqrt(n.yasayan.length)) * zf, rn = tohum('y' + n.key), adet = 4 + Math.floor(rn() * 3), soluk = n.yasayan.every((id) => K.get(id).vt);
      c.globalAlpha = yol && !(o && (o.yer === n.key || o.dogum === n.key)) ? 0.55 : 1;
      for (let i = 0; i < adet; i++) {
        const a = rn() * TAU, u = r * (0.3 + rn() * 0.55), rr = r * (0.5 + rn() * 0.25), sal = zaman ? Math.sin(zaman * 1.5 + i * 1.9 + n.X * 0.06) : 0;
        c.beginPath(); c.arc(n.ex + Math.cos(a) * u + sal * 1.8 * zf, n.ey + Math.sin(a) * u * 0.8 - r * 0.1, rr * (1 + sal * 0.035), 0, TAU);
        c.fillStyle = soluk ? '#a3a98c' : ['#3f8a3f', '#57a548', '#86bf58'][i % 3]; c.fill();
      }
      c.globalAlpha = 1;
    }
    /* kişinin işareti: yerin üstünde duran altın bir iğne; üstünde adı okunaklı bir şeritte yazar */
    if (igne) {
      const kisi = K.get(secili), x = igne[0], ucY = igne[1] - 14, r = 11, my = ucY - 20;
      if (yc && zaman) { // yol alırken iğnenin altında ışık halkası
        const hr = 12 + 5 * Math.sin(zaman * 6), g = c.createRadialGradient(igne[0], igne[1], 0, igne[0], igne[1], hr * 1.8);
        g.addColorStop(0, 'rgba(255,205,60,.9)'); g.addColorStop(1, 'rgba(255,205,60,0)');
        c.fillStyle = g; c.beginPath(); c.arc(igne[0], igne[1], hr * 1.8, 0, TAU); c.fill();
      }
      c.save();
      c.shadowColor = 'rgba(10,20,50,.5)'; c.shadowBlur = 8; c.shadowOffsetY = 3;
      c.beginPath(); c.moveTo(x, ucY); c.quadraticCurveTo(x - r * 1.05, my + r * 0.9, x - r, my); c.arc(x, my, r, Math.PI, 0); c.quadraticCurveTo(x + r * 1.05, my + r * 0.9, x, ucY); c.closePath();
      const dolgu = c.createLinearGradient(x, my - r, x, ucY); dolgu.addColorStop(0, '#ffe08a'); dolgu.addColorStop(1, '#e2551c');
      c.fillStyle = dolgu; c.fill();
      c.restore();
      c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke();
      c.beginPath(); c.arc(x, my, r - 4.5, 0, TAU); c.fillStyle = '#232349'; c.fill();
      if (kisi) {
        const ad = tamAd(kisi);
        c.font = '700 13.5px system-ui, "Segoe UI", sans-serif';
        const w1 = c.measureText(ad).width;
        c.font = '600 10.5px system-ui, "Segoe UI", sans-serif';
        const w2 = altYazi ? c.measureText(altYazi).width : 0, w = Math.min(W - 12, Math.max(w1, w2) + 24), h = altYazi ? 40 : 26;
        const bx = sinirla(x - w / 2, 6, Math.max(6, W - w - 6)), by = Math.max(4, my - r - 8 - h);
        c.save();
        c.shadowColor = 'rgba(8,12,40,.5)'; c.shadowBlur = 10; c.shadowOffsetY = 3;
        yuvarlak(c, bx, by, w, h, 12); c.fillStyle = 'rgba(28,36,64,.95)'; c.fill();
        c.restore();
        c.lineWidth = 1.6; c.strokeStyle = '#f2c14e'; c.stroke();
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = '#ffe9b0'; c.font = '700 13.5px system-ui, "Segoe UI", sans-serif'; c.fillText(ad, bx + w / 2, by + 13.5, w - 14);
        if (altYazi) { c.fillStyle = '#fff'; c.font = '600 10.5px system-ui, "Segoe UI", sans-serif'; c.fillText(altYazi, bx + w / 2, by + 29, w - 14); }
      }
    }
    for (const y of YB) y.el.style.transform = `translate(${y.n.ex.toFixed(1)}px,${y.n.ey.toFixed(1)}px) translate(-50%,-15px)`;
  }
  function haritaKare(simdi) {
    if (YOLCU && !YOLCU.bitti) { yolcuAdim(simdi); kirli = false; sonHarita = simdi; haritaCizim(simdi); bagCiz(); return; }
    const oynadi = yaklas(HV, HH2, 300);
    if (!oynadi && (azHareket.matches || simdi - sonHarita < 46)) return; // durgun haritada hareketli katman saniyede ~20 kare
    sonHarita = simdi;
    haritaCizim(simdi);
    if (oynadi) bagCiz();
  }
  function yerSec(key) {
    if (api) api.dokun();
    secili = ''; iz = []; seciliYer = key; yolcuSil();
    haritaIsaretle();
    kartCiz();
    haritaOdak();
    kirli = true;
  }
  /* v48 · yer kartı: sayılarla özet; ilçelere göre yaşayanlar; burada yaşamış olup vefat edenler; burada doğup başka
     yerde yaşayanlar; soyadları ve meslekler. Hepsi kayıtlardan hesaplanır, başka hiçbir yerden bilgi alınmaz. */
  const kusUcusu = (a, b) => {
    const f = Math.PI / 180, dLat = (b.lat - a.lat) * f, dLon = (b.lon - a.lon) * f;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * f) * Math.cos(b.lat * f) * Math.sin(dLon / 2) ** 2;
    return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)) / 5) * 5;
  };
  // ---------------------------------------------------------------- Ayar ve anahtar roller (v50)
  /* Ayar penceresi: "Beni göster" ve Anahtar roller. Anahtar rol kişinin kaydına yazılır (şifreli kayıt).
     Rol verilen kişinin kendi ağacı açılabilir: tablo, maket ve yakınlıklar onun gözünden kurulur;
     böylece evlilikle gelen birinin kendi anne, baba ve kardeşleri de onun ağacı olarak görünür. */
  const anahtarlar = () => [...K.values()].filter((k) => k.an).sort((a, b) => tamAd(a).localeCompare(tamAd(b), 'tr'));
  function anahtarIm() {
    const s = svgEl('svg', { viewBox: '0 0 16 16', class: 'soy-an-im', 'aria-hidden': 'true' });
    s.appendChild(svgEl('circle', { cx: 5, cy: 8, r: 3.2, fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }));
    s.appendChild(svgEl('path', { d: 'M8.2,8 H14.5 M12,8 V11 M14.5,8 V10.4', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' }));
    return s;
  }
  function bakisAyarla(id) {
    if (!api || !api.acik()) return;
    api.dokun();
    const a = asilBen();
    bakis = id && K.has(id) && !(a && a.id === id) ? id : '';
    kartTam = false; iz = []; secili = '';
    yenile();
    const b = ben();
    if (b) sec(b.id);
    api.bildir(bakis ? `${tamAd(K.get(bakis))}: kendi ağacı açıldı` : 'Kendi ağacına döndün');
  }
  function bakisCiz() {
    const k = bakis ? K.get(bakis) : null;
    $('soy-bakis').hidden = !k;
    $('soy-ayar').setAttribute('aria-pressed', String(!!k));
    $('soy-bakis-yazi').textContent = k ? `${tamAd(k)}: kendi ağacı. Yakınlıklar ona göre yazılır.` : '';
  }
  async function anahtarYaz(k, ver) {
    if (!api || !api.acik()) return;
    api.dokun();
    try {
      await api.topluYaz([kayit({ ...k, an: ver })]);
      if (!ver && bakis === k.id) bakis = '';
      yenile(); ayarCiz();
      api.bildir(ver ? `${tamAd(k)} anahtar rol aldı` : `${tamAd(k)}: anahtar rol kaldırıldı`);
    } catch { api.bildir('Kaydedilemedi.'); }
  }
  function ayarCiz() {
    const b = asilBen(), L = anahtarlar(), liste = $('soy-ay-liste'), kim = $('soy-ay-kim');
    $('soy-ay-ben').hidden = !b;
    $('soy-ay-don').hidden = !bakis;
    liste.replaceChildren();
    if (!L.length) liste.appendChild(el('li', 'bos', 'Henüz kimseye anahtar rol verilmedi.'));
    for (const k of L) {
      const li = el('li'), ad = el('span', 'kim'), yazi = el('span', 'yazi'), r = b && b.id !== k.id ? bagBul(b, k, 0) : null;
      yazi.append(el('b', '', tamAd(k)), el('small', '', bakis === k.id ? 'ağacı şimdi açık' : r ? r[0] : ''));
      ad.append(rozet(k, 'kucuk'), yazi);
      const ac = dugme('btn primary', bakis === k.id ? 'Açık' : 'Ağacını aç', () => { $('dlg-soy-ayar').close(); bakisAyarla(k.id); });
      ac.disabled = bakis === k.id;
      const kaldir = dugme('btn', 'Kaldır', () => anahtarYaz(k, false));
      kaldir.setAttribute('aria-label', `${tamAd(k)}: anahtar rolü kaldır`);
      li.append(ad, ac, kaldir);
      liste.appendChild(li);
    }
    kim.replaceChildren();
    const ilk = el('option', '', 'Kişi seç');
    ilk.value = '';
    kim.appendChild(ilk);
    for (const k of [...K.values()].filter((x) => !x.an && !x.ben).sort((p, q) => tamAd(p).localeCompare(tamAd(q), 'tr'))) { const o = el('option', '', tamAd(k) + (yillar(k) ? ` (${yillar(k)})` : '')); o.value = k.id; kim.appendChild(o); }
  }
  function ayarAc() {
    if (!api || !api.acik() || !K.size) return;
    api.dokun();
    ayarCiz();
    if (!$('dlg-soy-ayar').open) $('dlg-soy-ayar').showModal();
  }
  /* v50 · taşıma: soyağacı kayıtları parolayla şifrelenmiş tek dosyaya yazılır (PBKDF2-SHA256 → AES-GCM 256).
     Soy Ağacım uygulaması dosyayı "Yedekten yükle" ile, aynı parolayla açar. Kasadaki kayıtlar yerinde kalır. */
  const b64 = (buf) => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
  async function tasimaDosyasi(parola) {
    const kayitlar = api.kayitlar().map((e) => ({ id: e.id, title: e.title, notes: e.notes }));
    const tuz = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), yaz = new TextEncoder();
    const ham = await crypto.subtle.importKey('raw', yaz.encode(parola), 'PBKDF2', false, ['deriveKey']);
    const anahtar = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: tuz, iterations: 310000, hash: 'SHA-256' }, ham, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
    const veri = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, anahtar, yaz.encode(JSON.stringify({ kayitlar })));
    return { adet: kayitlar.length, govde: JSON.stringify({ uygulama: 'soyagaci', bicim: 2, sifreli: 1, tur: 'PBKDF2-SHA256-310000/AES-GCM-256', tarih: new Date().toISOString(), tuz: b64(tuz), iv: b64(iv), veri: b64(veri) }) };
  }
  const tasimaTemizle = () => { for (const id of ['soy-ay-p1', 'soy-ay-p2']) $(id).value = ''; $('soy-ay-hata').textContent = ''; };
  async function tasimaYap() {
    if (!api || !api.acik()) return;
    api.dokun();
    const p1 = $('soy-ay-p1').value, p2 = $('soy-ay-p2').value, hata = $('soy-ay-hata'), d = $('soy-ay-aktar');
    hata.textContent = '';
    if (!K.size) { hata.textContent = 'Ağaçta aktarılacak kişi yok.'; return; }
    if (p1.length < 8) { hata.textContent = 'Parola en az 8 karakter olmalı.'; $('soy-ay-p1').focus(); return; }
    if (p1 !== p2) { hata.textContent = 'İki parola aynı değil.'; $('soy-ay-p2').focus(); return; }
    d.disabled = true;
    try {
      const { adet, govde } = await tasimaDosyasi(p1);
      const url = URL.createObjectURL(new Blob([govde], { type: 'application/json' })), a = document.createElement('a');
      a.href = url; a.download = `soyagaci-tasima-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      tasimaTemizle();
      api.bildir(`${adet} kişi şifreli dosyaya aktarıldı. Soy Ağacım uygulamasında “Yedekten yükle” ile aç.`, 5200);
    } catch { hata.textContent = 'Dosya hazırlanamadı.'; }
    d.disabled = false;
  }
  function ayarSil() {
    tasimaTemizle();
    if ($('dlg-soy-ayar').open) $('dlg-soy-ayar').close();
    $('soy-ay-liste').replaceChildren(); $('soy-ay-kim').replaceChildren();
    $('soy-bakis').hidden = true; $('soy-bakis-yazi').textContent = '';
    $('soy-ayar').setAttribute('aria-pressed', 'false');
  }
  function ayarBagla() {
    $('soy-ayar').addEventListener('click', ayarAc);
    $('soy-ay-aktar').addEventListener('click', tasimaYap);
    $('dlg-soy-ayar').addEventListener('close', tasimaTemizle);
    $('soy-ay-ben').addEventListener('click', () => { $('dlg-soy-ayar').close(); const b = asilBen(); if (bakis) bakisAyarla(''); else if (b) sec(b.id); });
    $('soy-ay-don').addEventListener('click', () => { $('dlg-soy-ayar').close(); bakisAyarla(''); });
    $('soy-bakis-don').addEventListener('click', () => bakisAyarla(''));
    $('soy-ay-ver').addEventListener('click', () => { const k = K.get($('soy-ay-kim').value); if (k) anahtarYaz(k, true); else $('soy-ay-kim').focus(); });
  }
  // ---------------------------------------------------------------- Şambayat'ın hikâyesi (v50)
  /* Haritadaki düğmeden ve kök yerin kartından açılır. Sekiz kısa durak; her dokunuşta bir durak.
     Kaynak: Vikipedi (Bayat boyu, Besni, Şambayat, Ma'mûretü'l-Azîz Vilayeti maddeleri) ve DergiPark'taki Dulkadirli
     Türkmenleri çalışmaları; metin kendi cümlelerimizle yazıldı. Çizimler özgündür, kodla çizilir; indirilen görsel yoktur. */
  const SHK = [
    { cag: 'Destan çağı', ad: 'Oğuz’un yirmi dört boyu', yazi: ['Bayat, Oğuzların yirmi dört boyundan biridir.', 'Bozok kolundan, Gün Han’ın soyundan sayılır.', 'Adı “varlıklı, devletli” anlamına gelir.'] },
    { cag: '11. yüzyıl', ad: 'Batıya göç', yazi: ['Oğuz boyları Selçuklularla birlikte batıya yürüdü.', 'Büyük boylar bölünerek ayrı yerlere yerleştirildi.', 'Bayat adı bu yüzden Anadolu’nun dört yanında köylerde yaşar.'] },
    { cag: '14.–16. yüzyıl', ad: 'Şam Bayadı', yazi: ['Bayatların bir kolu kışı Şam, Halep, Kilis ve Antep arasında geçirirdi.', 'Yazın Bozok yaylalarına çıkardı.', 'Kışlağının adıyla “Şam Bayadı” diye anıldı.'] },
    { cag: '14.–15. yüzyıl', ad: 'Dulkadir çağı', yazi: ['Şam Bayadı, Maraş ve Elbistan’da kurulan Dulkadir Beyliği’ne bağlıydı.', 'Bu yüzden “Dulkadirli Bayadı” da dendi.', 'O yüzyıllarda Besni çevresine pek çok Türkmen obası yerleşti.'] },
    { cag: '1084 – 1516', ad: 'Behisni Kalesi', yazi: ['Besni’nin eski adı Behisni’dir; şehir kalenin eteğinde kuruluydu.', 'Kale Selçuklu, Eyyubi, Memluk ve Dulkadirli arasında el değiştirdi.', '1516’da Yavuz Sultan Selim’in seferiyle Osmanlı’ya katıldı.'] },
    { cag: 'Osmanlı yüzyılları', ad: 'Göçten köye', yazi: ['Konargöçer obalar zamanla kışlaklarında kalıp toprağı ekmeye başladı.', 'Osmanlı kayıtlarında Behisni kazasının nahiyeleri arasında “Şam Bayadı” adı geçer.', 'Ad, dilden dile Şambayat’a döndü.'] },
    { cag: '1968', ad: 'Belde', yazi: ['28 Aralık 1968’de belediye kuruldu; Şambayat belde oldu.', 'Adıyaman’a 30, Besni’ye 20 kilometre uzaklıktadır.', 'Eski Besni de 1950 ile 1965 arasında bugünkü yerine taşınmıştı.'] },
    { cag: 'Bugün', ad: 'Kök ve dallar', yazi: [] }, // sayılar kayıtlardan gelir
  ];
  const HK_RENK = ['#c8322b', '#1f3f9a', '#2f9e44', '#f08a24', '#7a3fb0', '#17969a', '#d9488f', '#8a5a14'];
  let hkNo = 0;
  /* son durak: ağaçtaki kişi ve yer sayıları (kilitlenince silinir) */
  function hikayeBugun() {
    const sag = [...K.values()].filter((k) => !k.vt), yer = new Set(sag.map((k) => duz(k.il || k.yer || '')).filter(Boolean));
    const c = [`Bu ağaçta ${K.size} kişi kayıtlı.`];
    if (yer.size) c.push(`Hayatta olanlar bugün ${yer.size} ayrı yerde yaşıyor.`);
    c.push('Hepsinin dalı bu kökten çıkıyor.');
    return { c, yer: yer.size };
  }
  const hikayeYazi = (no) => (no === SHK.length - 1 ? hikayeBugun().c : SHK[no].yazi);
  function hikayeResmi(no) {
    const W = 360, H = 200, svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'soy-hk-resim', role: 'img', 'aria-label': `${SHK[no].ad}: çizim` });
    const c = (ad, oz) => { const e = svgEl(ad, oz); svg.appendChild(e); return e; };
    const gok = (...renk) => {
      const d = c('defs', {}), g = svgEl('linearGradient', { id: 'hk-gok-' + no, x1: 0, y1: 0, x2: 0, y2: 1 });
      renk.forEach((r, i) => g.appendChild(svgEl('stop', { offset: i / (renk.length - 1), 'stop-color': r })));
      d.appendChild(g);
      c('rect', { width: W, height: H, fill: `url(#hk-gok-${no})` });
    };
    const yaz = (x, y, t, oz) => { const e = c('text', { x, y, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, 'font-family': 'system-ui, Segoe UI, sans-serif', fill: '#2a2210', ...oz }); e.textContent = t; return e; };
    const cadir = (x, y, s, renk) => { // topak ev: kubbe, kuşak ve kapı
      c('path', { d: `M${x - 11 * s},${y} v${-7 * s} q${11 * s},${-13 * s} ${22 * s},0 v${7 * s} z`, fill: '#fff4dc', stroke: '#7a4a21', 'stroke-width': 1 });
      c('path', { d: `M${x - 11 * s},${y - 7 * s} h${22 * s}`, stroke: renk || '#c8322b', 'stroke-width': 2.2 * s });
      c('rect', { x: x - 2.5 * s, y: y - 6.5 * s, width: 5 * s, height: 6.5 * s, fill: '#7a4a21' });
    };
    const at = (x, y, s, renk) => { // batıya dönük at
      const f = renk || '#5a3413';
      c('ellipse', { cx: x, cy: y, rx: 6.5 * s, ry: 3.4 * s, fill: f });
      c('path', { d: `M${x - 5 * s},${y + s} v${7 * s} M${x - 2 * s},${y + 2 * s} v${6 * s} M${x + 3 * s},${y + 2 * s} v${6 * s} M${x + 5.5 * s},${y + s} v${7 * s}`, stroke: f, 'stroke-width': 1.5 * s, fill: 'none' });
      c('path', { d: `M${x - 4 * s},${y - 2 * s} l${-4 * s},${-6 * s} l${-4 * s},${1.5 * s} l${s},${2.5 * s} l${3 * s},${0.5 * s} l${2 * s},${5 * s} z`, fill: f });
      c('path', { d: `M${x + 6 * s},${y - s} q${4 * s},${s} ${3 * s},${6 * s}`, stroke: f, 'stroke-width': 1.2 * s, fill: 'none' });
    };
    const ev = (x, y, s, renk) => { // düz damlı taş ev
      c('rect', { x: x - 13 * s, y: y - 14 * s, width: 26 * s, height: 14 * s, fill: renk || '#f4e3c1', stroke: '#7a4a21', 'stroke-width': 1 });
      c('rect', { x: x - 15 * s, y: y - 17 * s, width: 30 * s, height: 4 * s, fill: '#9a6a3a' });
      c('rect', { x: x - 2.5 * s, y: y - 8 * s, width: 5 * s, height: 8 * s, fill: '#7a4a21' });
      c('rect', { x: x + 5 * s, y: y - 10 * s, width: 4.5 * s, height: 4.5 * s, fill: '#2f8fd0' });
    };
    const agac = (x, y, s, renk) => { c('rect', { x: x - 1.3 * s, y: y - 9 * s, width: 2.6 * s, height: 9 * s, fill: '#7a4a21' }); c('circle', { cx: x, cy: y - 13 * s, r: 7 * s, fill: renk || '#2f9e44' }); };
    const minare = (x, y, h) => { c('rect', { x: x - 4, y: y - h, width: 8, height: h, fill: '#f1e2ba', stroke: '#7a4a21', 'stroke-width': 0.8 }); c('rect', { x: x - 6.5, y: y - h * 0.72, width: 13, height: 4, fill: '#9a6a3a' }); c('path', { d: `M${x - 4.5},${y - h} L${x},${y - h - 15} L${x + 4.5},${y - h} z`, fill: '#1f5fb0' }); };
    const ok = (d, renk) => c('path', { d, stroke: renk, 'stroke-width': 3.5, 'stroke-linecap': 'round', fill: 'none', 'marker-end': '' });
    const mazgal = (x, y, w, n) => { const a = w / (n * 2 - 1); for (let i = 0; i < n; i++) c('rect', { x: x + i * 2 * a, y: y - 5, width: a, height: 5, fill: '#f1e2ba', stroke: '#6b4a1f', 'stroke-width': 0.6 }); };
    if (no === 0) {
      gok('#141a52', '#3b2a7a', '#c9582a', '#f6b04a');
      for (let i = 0; i < 24; i++) { const a = Math.PI * (1.08 + 0.84 * i / 23), x = 180 + 158 * Math.cos(a), y = 132 + 104 * Math.sin(a); if (i === 1) { c('circle', { cx: x, cy: y, r: 9, fill: 'rgba(242, 193, 78, .35)' }); c('circle', { cx: x, cy: y, r: 4.6, fill: '#f2c14e' }); yaz(x + 6, y + 20, 'Bayat', { fill: '#f2c14e' }); } else c('circle', { cx: x, cy: y, r: 2.3, fill: '#fff' }); }
      c('path', { d: 'M0,150 q60,-28 120,-8 t120,-6 t120,-10 V200 H0 z', fill: '#2a1c4a' });
      c('path', { d: 'M0,172 q90,-18 180,-6 t180,-10 V200 H0 z', fill: '#4a2a12' });
      c('circle', { cx: 180, cy: 108, r: 35, fill: 'rgba(255, 244, 220, .94)', stroke: '#f2c14e', 'stroke-width': 3 });
      c('image', { href: 'img/damga.svg', x: 160, y: 80, width: 40, height: 56 });
      cadir(64, 184, 1.4); cadir(116, 190, 1.05, '#1f3f9a'); cadir(292, 184, 1.3, '#2f9e44'); cadir(250, 190, 0.9);
      c('circle', { cx: 180, cy: 186, r: 5, fill: '#f08a24' }); c('circle', { cx: 180, cy: 184, r: 2.6, fill: '#ffe08a' });
    } else if (no === 1) {
      gok('#8ed0f2', '#cfeaf6', '#f6e2a8');
      c('ellipse', { cx: 100, cy: 58, rx: 40, ry: 9, fill: '#3f8fd0' }); c('ellipse', { cx: 56, cy: 164, rx: 54, ry: 15, fill: '#3f8fd0' }); c('ellipse', { cx: 214, cy: 84, rx: 9, ry: 22, fill: '#3f8fd0' });
      c('path', { d: 'M20,86 q40,-18 90,-10 q50,-14 96,6 q10,34 40,20 q50,-34 114,-16 V140 q-60,22 -130,8 q-60,20 -120,4 q-50,10 -90,-12 z', fill: '#bfe08a', stroke: '#6f8f3a', 'stroke-width': 1.5 });
      c('path', { d: 'M222,104 q30,-30 70,-18 q30,6 50,-8 V140 q-60,14 -120,-10 z', fill: '#e9c877' });
      c('path', { d: 'M332,92 C286,70 262,126 214,122 S124,96 62,112', stroke: '#c8322b', 'stroke-width': 3.2, 'stroke-dasharray': '1 8', 'stroke-linecap': 'round', fill: 'none' });
      c('path', { d: 'M62,112 l13,-9 l-1,15 z', fill: '#c8322b' });
      for (const [x, y, t, dy] of [[332, 92, 'Orta Asya', -12], [246, 120, 'Horasan', 22], [66, 112, 'Anadolu', -14]]) { c('circle', { cx: x, cy: y, r: 5, fill: '#fff', stroke: '#c8322b', 'stroke-width': 2.5 }); yaz(x - (x > 300 ? 14 : 0), y + dy, t); }
      at(300, 108, 1.15); at(276, 116, 1, '#8a5a14'); at(176, 104, 1.1, '#3a2410'); at(150, 100, 0.95); at(124, 96, 1.05, '#8a5a14');
      c('circle', { cx: 38, cy: 32, r: 15, fill: '#ffd34d' });
    } else if (no === 2) {
      gok('#9ad4f5', '#d8f0c8', '#f3c766', '#eaa63a');
      c('path', { d: 'M0,92 L50,40 L85,78 L130,30 L170,84 L215,44 L260,88 L300,52 L360,92 z', fill: '#6f8fb8' });
      for (const [x, y] of [[50, 40], [130, 30], [215, 44], [300, 52]]) c('path', { d: `M${x - 9},${y + 12} L${x},${y} L${x + 9},${y + 12} l-5,-3 l-4,4 l-4,-4 z`, fill: '#fff' });
      c('path', { d: 'M0,90 q90,-12 180,-2 t180,-4 V128 H0 z', fill: '#6cc04f' });
      c('path', { d: 'M0,130 q90,-10 180,0 t180,-4 V200 H0 z', fill: '#f0b64a' });
      yaz(86, 112, 'Bozok yaylası', { fill: '#14501a' }); yaz(118, 192, 'Şam · Halep · Kilis · Antep', { fill: '#6b3a06' });
      cadir(170, 118, 0.9, '#1f3f9a'); cadir(200, 122, 0.75); cadir(70, 168, 1.25); cadir(118, 172, 1, '#2f9e44');
      for (const [x, y] of [[150, 170], [162, 176], [176, 169], [226, 121], [236, 124]]) { c('ellipse', { cx: x, cy: y, rx: 5, ry: 3.4, fill: '#fff' }); c('circle', { cx: x - 5, cy: y - 1, r: 2, fill: '#3a2410' }); }
      c('path', { d: 'M300,172 C336,146 336,124 306,108', stroke: '#1f7a34', 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none' }); c('path', { d: 'M306,108 l14,0 l-9,11 z', fill: '#1f7a34' }); yaz(338, 150, 'yazın', { fill: '#1f7a34', 'font-size': 10 });
      c('path', { d: 'M278,106 C246,128 246,150 272,168', stroke: '#c8322b', 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none' }); c('path', { d: 'M272,168 l-14,-2 l10,-10 z', fill: '#c8322b' }); yaz(236, 142, 'kışın', { fill: '#c8322b', 'font-size': 10 });
    } else if (no === 3) {
      gok('#4a3f9a', '#f4845f', '#f7b267');
      c('circle', { cx: 300, cy: 62, r: 22, fill: '#ffd34d' });
      c('path', { d: 'M0,132 L60,62 L110,114 L170,50 L235,120 L290,74 L360,130 V200 H0 z', fill: '#5b3f8c' });
      for (const [x, y] of [[60, 62], [170, 50], [290, 74]]) c('path', { d: `M${x - 10},${y + 13} L${x},${y} L${x + 10},${y + 13} l-6,-3 l-4,4 l-4,-4 z`, fill: '#fff' });
      c('path', { d: 'M0,152 q80,-30 170,-8 t190,-12 V200 H0 z', fill: '#3f7d4a' });
      c('rect', { x: 150, y: 112, width: 46, height: 24, fill: '#f1e2ba', stroke: '#6b4a1f', 'stroke-width': 1 }); mazgal(150, 112, 46, 5);
      c('rect', { x: 144, y: 102, width: 12, height: 34, fill: '#f1e2ba', stroke: '#6b4a1f', 'stroke-width': 1 }); mazgal(144, 102, 12, 2);
      c('rect', { x: 190, y: 102, width: 12, height: 34, fill: '#f1e2ba', stroke: '#6b4a1f', 'stroke-width': 1 }); mazgal(190, 102, 12, 2);
      c('path', { d: 'M168,136 v-9 q5,-6 10,0 v9 z', fill: '#6b4a1f' });
      c('path', { d: 'M173,112 V72', stroke: '#3a2410', 'stroke-width': 2 }); c('path', { d: 'M173,72 h34 l-8,9 l8,9 h-34 z', fill: '#c8322b' }); c('circle', { cx: 186, cy: 81, r: 4, fill: '#f2c14e' });
      cadir(58, 182, 1.25); cadir(100, 188, 0.95, '#1f3f9a'); cadir(298, 182, 1.2, '#2f9e44'); cadir(256, 178, 0.85);
      at(214, 176, 1.05); at(236, 182, 0.9, '#8a5a14');
      yaz(180, 160, 'Maraş · Elbistan', { fill: '#fff', 'font-size': 12 });
    } else if (no === 4) {
      gok('#3a3f9a', '#e86a4a', '#f6c453');
      c('path', { d: 'M64,172 L108,100 L146,72 L214,68 L256,100 L296,172 z', fill: '#8a6a4a' });
      c('path', { d: 'M146,72 L214,68 L256,100 L296,172 L226,172 L196,110 z', fill: '#6b4f36' });
      c('rect', { x: 138, y: 50, width: 86, height: 22, fill: '#f1e2ba', stroke: '#6b4a1f', 'stroke-width': 1 }); mazgal(138, 50, 86, 8);
      for (const [x, y, w, h] of [[130, 40, 16, 32], [216, 40, 16, 32], [171, 32, 20, 40]]) { c('rect', { x, y, width: w, height: h, fill: '#f6ebcb', stroke: '#6b4a1f', 'stroke-width': 1 }); mazgal(x, y, w, 3); }
      c('path', { d: 'M176,72 v-12 q5,-7 10,0 v12 z', fill: '#6b4a1f' });
      c('path', { d: 'M181,32 V14', stroke: '#3a2410', 'stroke-width': 1.6 }); c('path', { d: 'M181,14 h20 l-5,6 l5,6 h-20 z', fill: '#c8322b' });
      c('path', { d: 'M0,170 q90,-14 180,-4 t180,-6 V200 H0 z', fill: '#3f7d4a' });
      ev(40, 166, 0.9); ev(74, 170, 0.8, '#ead2a4'); minare(318, 166, 62); ev(336, 170, 0.8);
      c('path', { d: 'M0,188 q120,-16 360,-6', stroke: '#fff4dc', 'stroke-width': 2.4, 'stroke-dasharray': '2 7', 'stroke-linecap': 'round', fill: 'none' });
      at(150, 180, 1); at(174, 180, 0.9, '#8a5a14'); at(198, 179, 1, '#3a2410');
      yaz(250, 196, 'İpek Yolu', { fill: '#fff4dc', 'font-size': 10 });
    } else if (no === 5) {
      gok('#7ec8f0', '#cdeaf7', '#f7f0c8');
      c('circle', { cx: 44, cy: 36, r: 16, fill: '#ffd34d' });
      c('path', { d: 'M0,112 q70,-34 150,-12 t210,-14 V200 H0 z', fill: '#6cc04f' });
      for (let i = 0; i < 6; i++) c('path', { d: `M${206 + i * 26},200 l-34,-46 h22 l38,46 z`, fill: i % 2 ? '#f0c64a' : '#4f9e44' });
      c('path', { d: 'M0,152 C80,132 120,178 200,162 S320,152 360,178', stroke: '#1f7fc8', 'stroke-width': 11, 'stroke-linecap': 'round', fill: 'none' });
      c('path', { d: 'M0,152 C80,132 120,178 200,162 S320,152 360,178', stroke: '#8fd0f5', 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none' });
      cadir(54, 128, 1.35); cadir(96, 134, 1, '#1f3f9a');
      c('path', { d: 'M124,116 q40,-22 84,-8', stroke: '#c8322b', 'stroke-width': 3, 'stroke-dasharray': '1 7', 'stroke-linecap': 'round', fill: 'none' }); c('path', { d: 'M208,108 l-13,-6 l3,13 z', fill: '#c8322b' });
      ev(238, 130, 1.1); ev(282, 136, 1, '#ead2a4'); ev(322, 128, 1.05);
      agac(214, 138, 0.9); agac(304, 118, 0.8, '#1f7a34'); agac(346, 140, 0.9);
      for (const [x, y, r] of [[246, 104, 3], [250, 96, 4], [256, 87, 5]]) c('circle', { cx: x, cy: y, r, fill: 'rgba(255, 255, 255, .85)' });
      c('rect', { x: 142, y: 62, width: 86, height: 22, rx: 6, fill: '#fff4dc', stroke: '#7a4a21', 'stroke-width': 1.5 }); yaz(185, 77, 'Şam Bayadı', { fill: '#7a3a05', 'font-size': 12 });
    } else if (no === 6) {
      gok('#4aa6e6', '#bfe3f5', '#eaf5d0');
      c('circle', { cx: 316, cy: 38, r: 18, fill: '#ffd34d' });
      c('path', { d: 'M0,128 q90,-22 180,-8 t180,-10 V200 H0 z', fill: '#6cc04f' });
      c('rect', { x: 0, y: 168, width: W, height: 22, fill: '#55525f' }); c('path', { d: 'M8,179 H352', stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '14 12' });
      c('path', { d: 'M52,150 q18,-30 36,0 z', fill: '#1f8f8a' }); c('rect', { x: 50, y: 150, width: 40, height: 18, fill: '#f4e3c1', stroke: '#7a4a21', 'stroke-width': 1 }); minare(104, 168, 66);
      c('rect', { x: 140, y: 108, width: 84, height: 60, fill: '#f4e3c1', stroke: '#7a4a21', 'stroke-width': 1 }); c('path', { d: 'M134,108 L182,84 L230,108 z', fill: '#c8322b' });
      for (let i = 0; i < 4; i++) c('rect', { x: 149 + i * 20, y: 118, width: 7, height: 50, fill: '#fff' });
      c('rect', { x: 174, y: 142, width: 16, height: 26, fill: '#7a4a21' });
      c('path', { d: 'M182,84 V56', stroke: '#3a2410', 'stroke-width': 1.8 }); c('path', { d: 'M182,56 h24 v15 h-24 z', fill: '#e30a17' }); c('circle', { cx: 191, cy: 63.5, r: 4, fill: '#fff' }); c('circle', { cx: 192.4, cy: 63.5, r: 3.2, fill: '#e30a17' });
      yaz(182, 104, '1968', { fill: '#fff', 'font-size': 10 });
      ev(262, 168, 1.1); ev(304, 168, 1, '#ead2a4'); ev(340, 168, 0.9); agac(244, 168, 1); agac(30, 168, 1.1, '#1f7a34'); agac(126, 168, 0.8);
      for (const [x, t] of [[62, 'Adıyaman 30 km'], [296, 'Besni 20 km']]) { c('rect', { x: x - 46, y: 22, width: 92, height: 20, rx: 4, fill: '#1f5fb0', stroke: '#fff', 'stroke-width': 1.5 }); yaz(x, 36, t, { fill: '#fff', 'font-size': 10.5 }); c('path', { d: `M${x},42 V64`, stroke: '#55525f', 'stroke-width': 2.5 }); }
    } else {
      gok('#fff3c8', '#ffd98a', '#f4a94a');
      const n = Math.max(3, Math.min(8, hikayeBugun().yer || 5));
      c('path', { d: 'M180,170 q-26,14 -52,10 M180,170 q26,14 52,10 M180,170 v22', stroke: '#8a5a14', 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none' });
      c('path', { d: 'M180,172 V112', stroke: '#7a4a21', 'stroke-width': 9, 'stroke-linecap': 'round' });
      for (let i = 0; i < n; i++) {
        const t = n === 1 ? 0.5 : i / (n - 1), x = 36 + 288 * t, y = 34 + 44 * Math.abs(t - 0.5) * 2 * (i % 2 ? 0.55 : 1);
        c('path', { d: `M180,${118 - (i % 3) * 5} Q${180 + (x - 180) * 0.35},${y + 40} ${x},${y}`, stroke: '#7a4a21', 'stroke-width': 3.4 - (i % 2), 'stroke-linecap': 'round', fill: 'none' });
        c('circle', { cx: x, cy: y, r: 11, fill: HK_RENK[i % HK_RENK.length], stroke: '#fff', 'stroke-width': 2.5 });
      }
      c('circle', { cx: 180, cy: 156, r: 27, fill: '#fff4dc', stroke: '#f2c14e', 'stroke-width': 3 });
      c('image', { href: 'img/damga.svg', x: 165, y: 135, width: 30, height: 42 });
      yaz(180, 196, 'Şambayat', { fill: '#5a3413', 'font-size': 12 });
    }
    return svg;
  }
  function hikayeCiz() {
    const s = SHK[hkNo], son = hkNo === SHK.length - 1, yazi = $('soy-hk-yazi'), nok = $('soy-hk-noktalar');
    const resim = hikayeResmi(hkNo);
    resim.addEventListener('click', () => hikayeGit(1));
    $('soy-hk-sahne').replaceChildren(resim);
    yazi.replaceChildren(el('small', '', `${hkNo + 1} / ${SHK.length} · ${s.cag}`), el('h3', '', s.ad));
    for (const c of hikayeYazi(hkNo)) yazi.appendChild(el('p', '', c));
    if (son) yazi.appendChild(el('p', 'not', 'Kaynak: Vikipedi ve DergiPark; özetlenerek yazıldı. Adın Şam Bayadı obasından geldiği eski yer adı kayıtlarına dayanır, kesin bir belge değildir.'));
    nok.replaceChildren();
    SHK.forEach((x, i) => { const li = el('li', i === hkNo ? 'simdi' : i < hkNo ? 'gecti' : ''); li.setAttribute('aria-label', `${i + 1}. durak: ${x.ad}${i === hkNo ? ' (şimdi)' : ''}`); nok.appendChild(li); });
    $('soy-hk-geri').disabled = !hkNo;
    $('soy-hk-ileri').textContent = son ? 'Bitti' : 'İleri';
    $('soy-hk-dinle').hidden = !SS;
  }
  function hikayeGit(yon) {
    if (api) api.dokun();
    sesSus();
    if (yon > 0 && hkNo === SHK.length - 1) { $('dlg-soy-hikaye').close(); return; }
    hkNo = sinirla(hkNo + yon, 0, SHK.length - 1);
    hikayeCiz();
  }
  function hikayeAc() {
    if (!api || !api.acik()) return;
    api.dokun();
    hkNo = 0; hikayeCiz();
    if (!$('dlg-soy-hikaye').open) $('dlg-soy-hikaye').showModal();
  }
  function hikayeSil() {
    if ($('dlg-soy-hikaye').open) $('dlg-soy-hikaye').close();
    for (const id of ['soy-hk-sahne', 'soy-hk-yazi', 'soy-hk-noktalar']) $(id).replaceChildren();
    hkNo = 0;
  }
  /* v49 · yer kartı: orada yaşayanların akrabalık sıradüzeni. Buradaki en büyükler üstte, eşleri yanında; çocukları ve
     torunları içeri girintili. Anne babası başka yerde olan kişi kendi satırında başlar, kimin çocuğu olduğu yazılır. */
  function yerSoyu(hepsi) {
    const S = new Set(hepsi.map((k) => k.id)), gorulen = new Set(), ul = el('ul', 'soy-yer-soy'), b0 = ben();
    const evlat = (c) => (c.c === 'e' ? 'oğlu' : c.c === 'k' ? 'kızı' : 'çocuğu');
    const kisi = (k) => { const s = el('span', 'kisi'); s.appendChild(cip(k)); const y = k.ben ? 'Ben' : b0 ? yakinlik(k) : ''; if (y) s.appendChild(el('small', '', y)); return s; };
    const dal = (k, kap, bag) => {
      if (gorulen.has(k.id)) return;
      gorulen.add(k.id);
      const li = el('li'), sat = el('div', 'soy-yer-dal'), cift = [k];
      const grup = (on, x) => { const g = el('span', 'grup'); if (on) g.appendChild(on); g.appendChild(kisi(x)); return g; };
      sat.appendChild(grup(bag ? el('em', '', bag) : null, k));
      for (const e of esler(k)) if (S.has(e.id) && !gorulen.has(e.id)) { gorulen.add(e.id); cift.push(e); sat.appendChild(grup(el('i', '', 'eşi'), e)); }
      li.appendChild(sat);
      const co = [], var2 = new Set();
      for (const p of cift) for (const c of cocuklar(p.id)) if (S.has(c.id) && !gorulen.has(c.id) && !var2.has(c.id)) { var2.add(c.id); co.push(c); }
      if (co.length) { const alt = el('ul'); for (const c of co.sort(yasSirasi)) dal(c, alt, evlat(c)); if (alt.children.length) li.appendChild(alt); }
      kap.appendChild(li);
    };
    const disBag = (k) => { const p = K.get(k.baba) || K.get(k.anne); return p ? `${adIlgi(p.ad || tamAd(p))} ${evlat(k)}` : ''; };
    /* kökler: anne babası burada olmayanlar; evlilikle gelen eş, eşinin satırında durur */
    for (const k of hepsi) { if (S.has(k.anne) || S.has(k.baba)) continue; if (esler(k).some((e) => S.has(e.id) && (S.has(e.anne) || S.has(e.baba)))) continue; dal(k, ul, disBag(k)); }
    for (const k of hepsi) dal(k, ul, disBag(k));
    return ul;
  }
  const sayim = (liste, al) => { const m = new Map(); for (const k of liste) { const a = al(k); if (a) m.set(a, (m.get(a) || 0) + 1); } return [...m].sort((p, q) => q[1] - p[1] || p[0].localeCompare(q[0], 'tr')); };
  function yerKarti(kutu, n) {
    const kapat = dugme('soy-kapat', '×', () => { seciliYer = null; haritaIsaretle(); kartCiz(); kirli = true; });
    kapat.setAttribute('aria-label', 'Kartı kapat');
    const dis = n.key === 'dis', y = dis ? null : YERLER[n.key];
    const hepsi = n.yasayan.map((id) => K.get(id)).filter(Boolean).sort(yasSirasi), sag = hepsi.filter((k) => !k.vt), olmus = hepsi.filter((k) => k.vt);
    const dogan = dis ? [] : [...K.values()].filter((k) => { const o = HM.kisi.get(k.id); return !!o && o.dogum === n.key; });
    const alt = [];
    if (n.key === KOK) alt.push('Soyun kökü: ağaç buradan büyür');
    else if (dis) alt.push('Haritada yeri bulunamayanlar');
    else {
      const b = y.ilce ? -1 : BOLGE_IL.findIndex((s) => (' ' + s + ' ').includes(' ' + y.anahtar[0] + ' '));
      alt.push(y.ilce ? 'Adıyaman' : b >= 0 ? BOLGE_AD[b] + ' Bölgesi' : '', `Şambayat’a kuş uçuşu ${kusUcusu(YERLER[KOK], y)} km`);
    }
    const bas = el('div', 'soy-kim'), yazi = el('div', 'soy-kim-yazi');
    yazi.append(el('h3', '', n.ad), el('p', 'soy-omur', alt.filter(Boolean).join(' · ')));
    bas.appendChild(yazi);
    kutu.append(kapat, bas);
    if (n.key === KOK) kutu.appendChild(dugme('btn primary soy-hk-kart', 'Şambayat’ın hikâyesini aç', hikayeAc));
    if (!dis) {
      const ozet = el('div', 'soy-yer-ozet');
      for (const [sayi, ad] of [[sag.length, 'yaşıyor'], [dogan.length, 'burada doğdu'], [olmus.length, 'vefat etti']]) { const d = el('div', sayi ? '' : 'bos'); d.append(el('b', '', String(sayi)), el('span', '', ad)); ozet.appendChild(d); }
      ozet.setAttribute('aria-label', `${sag.length} kişi yaşıyor, ${dogan.length} kişi burada doğdu, ${olmus.length} kişi vefat etti`);
      kutu.appendChild(ozet);
      /* en büyük ve en küçük: yaşı bilinen, hayattaki kişiler */
      const yasli = sag.filter((k) => yasi(k) != null);
      if (yasli.length > 1) { const a = yasli[0], z = yasli[yasli.length - 1]; kutu.appendChild(el('p', 'soy-yer-satir', `En büyükleri ${tamAd(a)} (${yasi(a)} yaşında), en küçükleri ${tamAd(z)} (${yasi(z)} yaşında).`)); }
    }
    const soylu = !dis && hepsi.length > 1;
    if (soylu) kutu.append(el('h4', 'soy-alt-baslik', 'Akrabalık sırasıyla'), yerSoyu(hepsi));
    const dl = el('dl', 'soy-yakinlar');
    const sira = (ad, liste, yan) => {
      if (!liste.length) return;
      const dd = el('dd');
      for (const k of liste) { const c = cip(k), s = yan ? yan(k) : ''; if (s) c.appendChild(el('small', '', s)); dd.appendChild(c); }
      dl.append(el('dt', '', ad), dd);
    };
    if (dis) sira('Kişiler ve yazılan yer', hepsi, (k) => k.yer || k.dy);
    else {
      /* ilde: ilçesi yazılanlar ilçe ilçe; yazılmayanlar ayrı başlıkta */
      const ilceler = y.ilce ? [] : sayim(sag, (k) => (k.ilce || '').trim());
      if (ilceler.length) {
        for (const [ilce, adet] of ilceler) sira(`${ilce} (${adet})`, sag.filter((k) => (k.ilce || '').trim() === ilce));
        const yok = sag.filter((k) => !(k.ilce || '').trim());
        sira(`İlçesi yazılmamış (${yok.length})`, yok);
      } else if (!soylu) sira('Burada yaşayanlar', sag);
      if (!soylu) sira('Burada yaşamış, vefat edenler', olmus, (k) => yillar(k));
      sira('Burada doğup başka yerde yaşayanlar', n.dogan.map((id) => K.get(id)).filter(Boolean).sort(yasSirasi), (k) => k.il || k.yer);
    }
    if (dl.children.length) kutu.appendChild(dl);
    if (!dis) {
      const etiketler = (ad, liste) => {
        if (!liste.length) return;
        const p = el('p', 'soy-yer-etiketler');
        p.appendChild(el('b', '', ad));
        for (const [yazi2, adet] of liste) { const s = el('span', '', yazi2); if (adet > 1) s.appendChild(el('i', '', String(adet))); p.appendChild(s); }
        kutu.appendChild(p);
      };
      etiketler('Soyadları', sayim(hepsi, (k) => (k.soyad || '').trim()));
      etiketler('Meslekler', sayim(sag, (k) => (k.is || '').trim().toLocaleLowerCase('tr')));
    }
    if (dis) kutu.appendChild(el('p', 'soy-not', '“Yaşadığı il” alanına il adını yazarsan (örnek: İstanbul) kişi haritada o ilde görünür.'));
    else if (!hepsi.length && !n.dogan.length) kutu.appendChild(el('p', 'soy-not', 'Şu an burada yaşadığı yazılı kimse yok.'));
  }

  // ---- görünüm seçimi ve ortak hareketler
  const IPUCU = { tablo: 'Sürükle: kaydır · tekerlek ya da iki parmak: yakınlaş · kişiye dokun: kendi soyunu aç', maket: 'Sürükle: döndür · kaydır ya da iki parmak: yakınlaş · kişiye dokun: dallanması ve kartı gelir', harita: 'Dallar Şambayat’tan çıkar · yere ya da kişiye dokun · kesikli çizgi: doğduğu yerden yaşadığı yere' };
  function butunu(aninda) {
    if (gorunus === 'maket') ortala(aninda); else if (gorunus === 'tablo') tabloSigdir(true, aninda); else haritaSigdir(null, aninda);
  }
  function gorunumHazirla() { // seçili görünümün içeriğini kurar
    if (gorunus === 'maket') {
      if (!hazir) { hazir = true; zeminHazirla(); glKur(); maketEski = true; }
      if (maketEski) { maketEski = false; sahneKur(); etiketCiz(); }
    } else if (gorunus === 'tablo') tabloCiz();
    else { haritaKur(); haritaYerKur(); }
  }
  function gorunusAyarla(ad, aninda) {
    gorunus = ad;
    try { localStorage.setItem('soy-gorunus', ad); } catch { /* saklanamıyor */ }
    const sahne = tuval.parentElement;
    for (const g of ['tablo', 'maket', 'harita']) { sahne.classList.toggle('g-' + g, g === ad); $('soy-g-' + g).setAttribute('aria-pressed', String(g === ad)); }
    tuval.hidden = ad !== 'maket'; $('soy-etiketler').hidden = ad !== 'maket';
    $('soy-tablo').hidden = ad !== 'tablo'; $('soy-harita').hidden = ad !== 'harita';
    $('soy-tema').hidden = ad !== 'tablo'; // artalan rengi yalnız tabloda
    seciliYer = null;
    boyutla();
    gorunumHazirla();
    ipucuYaz();
    kartCiz();
    if (ad === 'maket') { ortala(aninda !== false); if (secili) odakla(secili); }
    else if (ad === 'tablo') { tabloSigdir(false, true); if (secili) { tabloOdak(secili); TT.x = TH2.x; TT.y = TH2.y; TT.s = TH2.s; } }
    else { yolcuSil(); haritaSigdir(HM ? [...HM.noktalar.keys()] : null, true); if (secili && !yolculuk(secili, true)) haritaOdak(); } // karttan haritaya: yol Şambayat'tan başlar
    kirli = true; hareket = performance.now();
  }
  function ipucuYaz() {
    const ek = gorunus === 'harita' && HM && HM.yersiz ? ` · ${HM.yersiz} kişinin yeri girilmemiş` : '';
    $('soy-ipucu').textContent = IPUCU[gorunus] + ek;
  }
  /* tablo ve haritada sürükleme, iki parmakla ve tekerlekle yakınlaştırma */
  function surukleBagla(kutu, is) {
    const pm = new Map();
    let ara0 = 0, yol = 0;
    kutu.addEventListener('pointerdown', (e) => { pm.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pm.size === 1) yol = 0; ara0 = 0; hareket = performance.now(); if (api) api.dokun(); });
    kutu.addEventListener('pointermove', (e) => {
      const p = pm.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      if (pm.size === 1) { yol += Math.abs(dx) + Math.abs(dy); if (yol > 9) is.kaydir(dx, dy); }
      else if (pm.size === 2) {
        const [a, b] = [...pm.values()], ara = Math.hypot(a.x - b.x, a.y - b.y), r = kutu.getBoundingClientRect();
        if (ara0 && ara) is.buyut(ara / ara0, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
        ara0 = ara; yol = 99;
        is.kaydir(dx / 2, dy / 2);
      }
    });
    const birak = (e) => {
      if (!pm.has(e.pointerId)) return;
      pm.delete(e.pointerId); ara0 = 0;
      if (yol > 9) surukleme = performance.now();
      else if (e.type === 'pointerup' && kutu.contains(e.target) && !e.target.closest('button')) is.bos();
    };
    kutu.addEventListener('pointerup', birak); kutu.addEventListener('pointercancel', birak);
    window.addEventListener('pointerup', birak); window.addEventListener('pointercancel', birak);
    kutu.addEventListener('wheel', (e) => { e.preventDefault(); if (api) api.dokun(); const r = kutu.getBoundingClientRect(); is.buyut(Math.exp(-e.deltaY * 0.0014), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  }
  function gorunumBagla() {
    surukleBagla($('soy-tablo'), {
      kaydir: (dx, dy) => { TH2.x += dx; TH2.y += dy; TT.x += dx; TT.y += dy; kirli = true; },
      buyut: (f, x, y) => { tabloBuyut(f, x, y); TT.x = TH2.x; TT.y = TH2.y; TT.s = TH2.s; },
      bos: () => { if (secili) sec(''); },
    });
    surukleBagla($('soy-harita'), {
      kaydir: (dx, dy) => { yolcuDur(); HH2.x += dx; HH2.y += dy; HV.x += dx; HV.y += dy; kirli = true; },
      buyut: (f, x, y) => { yolcuDur(); haritaBuyut(f, x, y); HV.x = HH2.x; HV.y = HH2.y; HV.s = HH2.s; },
      bos: () => { if (secili) sec(''); else if (seciliYer != null) { seciliYer = null; haritaIsaretle(); kartCiz(); kirli = true; } },
    });
    for (const g of ['tablo', 'maket', 'harita']) $('soy-g-' + g).addEventListener('click', () => { if (api) api.dokun(); if (gorunus !== g) gorunusAyarla(g, true); });
  }

  // ---------------------------------------------------------------- pencere
  function ac() {
    if (!api || !api.acik()) return;
    api.dokun();
    const p = $('dlg-soy');
    if (!p.open) p.showModal();
    yukle();
    secili = ''; iz = []; seciliYer = null; yolcuSil();
    temaAyarla(tema);
    kur(); maketEski = true; ustCiz(); listeAc(false);
    gorunusAyarla(gorunus, true);
    if (gorunus === 'maket') { kam.uz = hedef.uz * 1.45; kam.th = hedef.th - 0.55; hareket = performance.now() - 3500; } // açılışta ağaca doğru süzülür
    kirli = true;
    cancelAnimationFrame(kare);
    kare = requestAnimationFrame(kareCiz);
  }
  function kapandi() {
    cancelAnimationFrame(kare); kare = 0;
    parmak.clear(); yolcuSil(); sesKapat();
    $('dlg-soy').classList.remove('tam'); $('soy-tam').setAttribute('aria-pressed', 'false'); $('soy-tam').textContent = 'Tam sayfa';
    if ($('dlg-soy-kisi').open) $('dlg-soy-kisi').close();
    if ($('dlg-soy-hizli').open) $('dlg-soy-hizli').close();
  }
  /* kilitlenince hiçbir ad, fotoğraf ya da çizim kalmaz */
  function temizle() {
    hizliSil();
    hikayeSil();
    eksikGor = false; eksikAkis = false;
    for (const id of ['soy-eksik', 'soy-h-eksik']) { $(id).textContent = 'Eksikleri tamamla'; $(id).hidden = true; }
    $('soy-liste').classList.remove('eksik');
    if ($('dlg-soy-kisi').open) $('dlg-soy-kisi').close();
    if ($('dlg-soy').open) $('dlg-soy').close();
    cancelAnimationFrame(kare); kare = 0;
    K = new Map(); A = null; ETIKET = []; secili = ''; form = null; KATI = []; SAYDAM = []; adetKati = 0; adetSaydam = 0;
    TD = null; HM = null; YB = []; iz = []; seciliYer = null; maketEski = true; yolcuSil(); sesKapat(); HTABAN = null; HTABAN_A = ''; kartTam = false; bakis = ''; ayarSil(); $('soy-kart').classList.remove('kucuk', 'tam'); coklu = false; secilenler = [];
    for (const id of ['soy-kart', 'soy-liste-ic', 'soy-etiketler', 'soy-tablo-ic', 'soy-yerler', 'soy-iliski']) $(id).replaceChildren();
    $('soy-bag').classList.add('yok'); $('soy-adet').textContent = ''; $('soy-herkes').textContent = 'Kişiler'; $('soy-liste').hidden = true; $('soy-liste').classList.remove('acik');
    if ($('soy-ac-adet')) $('soy-ac-adet').textContent = '';
    { const t = $('soy-harita-tuval'); t.getContext('2d').clearRect(0, 0, t.width, t.height); t.width = t.height = 1; }
    $('soy-kart').hidden = true; $('soy-sayi').textContent = ''; $('soy-ara').value = '';
    $('soy-form').reset(); $('soy-foto-on').replaceChildren();
    if (gl && !kayip) {
      for (const t of [TB.kati, TB.saydam]) { gl.bindBuffer(gl.ARRAY_BUFFER, t); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(0), gl.STATIC_DRAW); }
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    }
  }
  function ustCiz() {
    $('soy-sayi').textContent = K.size ? `${K.size} kişi · ${A ? A.kusakSayisi : 1} kuşak · kayıtlar %${yesillik()} dolu` : 'Henüz kimse yok';
    $('soy-bos').hidden = K.size > 0;
    /* sağ altta küçük bir rakam: ağaçta kaç kişi var */
    $('soy-adet').textContent = K.size ? String(K.size) : '';
    $('soy-adet').setAttribute('aria-label', `Ağaçta ${K.size} kişi var`);
    $('soy-ayar').hidden = K.size < 1; bakisCiz();
    $('soy-herkes').hidden = K.size < 2;
    $('soy-hizli').hidden = K.size < 1;
    $('soy-herkes').replaceChildren(document.createTextNode('Kişiler'), el('b', '', String(K.size)));
    rozetYaz();
  }
  /* kayıtlar değişince: düzen, sahne ve etiketler yeniden kurulur; bakış yerinde kalır */
  function yenile() {
    yukle();
    if (!K.has(secili)) secili = '';
    if (bakis && !K.has(bakis)) bakis = '';
    iz = iz.filter((id) => K.has(id)); seciliYer = null;
    kur(); maketEski = true; gorunumHazirla(); ustCiz(); ipucuYaz(); kartCiz();
    kirli = true;
    if ($('soy-liste').classList.contains('acik')) listeCiz();
  }
  /* kişiye dokununca: ağaç yerinde kalır, bakış ona kayar ve kartı açılır */
  function sec(id) {
    if (id && !K.has(id)) return;
    if (api) api.dokun();
    hareket = performance.now();
    secili = id || ''; seciliYer = null;
    /* gelinen yol: ana görünümden bu kişiye kadar dokunulan kişiler */
    if (!secili) iz = []; else { const i = iz.indexOf(secili); if (i >= 0) iz.length = i + 1; else iz.push(secili); }
    for (const b of $('soy-tablo-ic').querySelectorAll('.soy-hucre')) b.classList.toggle('secili', b.dataset.id === secili);
    $('soy-tablo').classList.toggle('odakli', !!secili);
    haritaIsaretle();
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
    yolcuSil(); sesSus();
    if (gorunus === 'maket') { sahneKur(); if (!secili) hedef.ph = egim; } else maketEski = true; // v48: seçilen kişinin dallanması boyanır
    if (secili) {
      if (gorunus === 'maket') odakla(secili);
      else if (gorunus === 'tablo') { tabloOdak(secili); nabiz(secili); }
      else if (!yolculuk(secili)) haritaOdak();
    }
    kirli = true;
  }
  /* tabloda seçilen kişinin kutusu bir an parlar: yeri kolay bulunsun */
  function nabiz(id) {
    for (const b of $('soy-tablo-ic').querySelectorAll('.soy-hucre')) if (b.dataset.id === id) { b.classList.remove('nabiz'); void b.offsetWidth; b.classList.add('nabiz'); }
  }

  // ---------------------------------------------------------------- kişi kartı: bilgiler, yakınlar ve akraba ekleme tek yerde
  const cip = (k) => { const b = dugme('soy-cip', tamAd(k), () => sec(k.id)); b.prepend(rozet(k, 'kucuk')); b.setAttribute('aria-label', tamAd(k) + ' kartını aç'); return b; };
  function kartCiz() {
    const kutu = $('soy-kart'), k = K.get(secili), yer = !k && gorunus === 'harita' && HM && seciliYer != null ? HM.noktalar.get(seciliYer) : null;
    let soy = null;
    kutu.replaceChildren(); kutu.classList.remove('kucuk');
    if (!k) kartTam = false;
    kutu.classList.toggle('tam', kartTam);
    kutu.hidden = !k && !yer;
    if (yer) yerKarti(kutu, yer);
    if (k) {
      const kapat = dugme('soy-kapat', '×', () => sec(''));
      kapat.setAttribute('aria-label', 'Kartı kapat');
      /* gelinen yol: ana görünümle bağ kopmaz, her adıma geri dönülebilir */
      const yol = el('nav', 'soy-yol');
      yol.setAttribute('aria-label', 'Gelinen yol');
      yol.appendChild(dugme('', gorunus === 'harita' ? 'Harita' : gorunus === 'maket' ? 'Maket' : 'Ana tablo', () => sec('')));
      iz.forEach((id, i) => {
        const x = K.get(id);
        if (!x) return;
        yol.appendChild(el('span', '', '›'));
        yol.appendChild(i === iz.length - 1 ? el('b', '', x.ad || tamAd(x)) : dugme('', x.ad || tamAd(x), () => sec(id)));
      });
      const kim = el('div', 'soy-kim'), yazi = el('div', 'soy-kim-yazi');
      yazi.append(el('h3', '', tamAd(k)), el('p', 'soy-omur', omur(k)));
      kim.append(rozet(k, 'buyuk'), yazi);
      const kus = el('p', 'soy-iz');
      kus.append(el('i', 'k' + renkNo(k)), document.createTextNode(`${kusakNo(k)}. kuşak`));
      const y = yakinlik(k);
      if (y) kus.appendChild(el('span', 'soy-yakinlik', y));
      if (k.an) { const a = el('span', 'soy-an-rol', 'Anahtar'); a.prepend(anahtarIm()); kus.appendChild(a); }
      /* v46: kişiyi özetleyen ses (cihazın kendi Türkçe sesiyle okunur) */
      const dinle = dugme('soy-dinle', 'Dinle', () => { if (sesKonusuyor()) sesSus(); else kisiOku(k); });
      dinle.setAttribute('aria-label', `${tamAd(k)} bilgilerini sesli dinle`);
      kus.appendChild(dinle);
      /* v50: kart tam ekran açılır; orada sayılar ve yaşam öyküsü de görünür */
      const tam = dugme('soy-dinle soy-tam-dugme', kartTam ? 'Küçült' : 'Tam ekran', () => { if (api) api.dokun(); kartTam = !kartTam; kartCiz(); });
      tam.setAttribute('aria-pressed', String(kartTam));
      tam.setAttribute('aria-label', kartTam ? 'Kartı küçült' : `${tamAd(k)} kartını tam ekran aç`);
      kus.appendChild(tam);
      const bas = el('div', 'soy-kart-bas');
      renkVer(bas, k.id);
      bas.append(kapat, yol, kim, kus);
      bas.addEventListener('click', (e) => { if (kutu.classList.contains('kucuk') && !e.target.closest('button')) { yolcuDur(); kartBuyut(); } });
      kutu.append(bas);
      /* v50: kart kaydırılırken ad ve künye üstte sabit kalır; yalnız "gelinen yol" satırı yukarı kayar.
         Kapat düğmesi ad satırına iner ki o da hep görünsün. */
      { const t = kim.offsetTop, y2 = yol.offsetTop + yol.offsetHeight; if (t > 0) { kapat.style.top = t + 'px'; bas.style.top = -(Math.max(0, y2) + (parseFloat(getComputedStyle(kutu).paddingTop) || 0)) + 'px'; } }
      if (kartTam) {
        const yas = yasi(k), co = cocuklar(k.id).length, sn2 = sonrakiler(k.id).toplam, ka = kardesler(k).length, ozet = el('div', 'soy-yer-ozet soy-kisi-ozet');
        for (const [sayi, ad] of [[yas != null && yas >= 0 ? yas : '–', k.vt ? 'yaşında vefat' : 'yaşında'], [co, 'çocuğu'], [sn2, 'soyundan gelen'], [ka, 'kardeşi']]) { const d = el('div', sayi && sayi !== '–' ? '' : 'bos'); d.append(el('b', '', String(sayi)), el('span', '', ad)); ozet.appendChild(d); }
        const oyku = el('div', 'soy-kisi-not soy-oyku');
        oyku.append(el('b', '', 'Yaşam öyküsü'), el('p', '', kisiCumleleri(k).slice(1).join(' ') || 'Henüz yazılacak bilgi yok; “Bilgileri düzenle” ile ekleyebilirsin.'));
        kutu.append(ozet, oyku);
      }
      /* v47: kendisinden sonra gelenler: toplam sayı; dokununca kuşak kuşak kimler olduğu açılır */
      const sn = sonrakiler(k.id), sonra = el('div', 'soy-sonra');
      if (sn.toplam) {
        const ayr = el('dl', 'soy-yakinlar soy-sonra-liste');
        ayr.hidden = !kartTam;
        sn.kat.forEach((L, i) => { const dd = el('dd'); for (const x of L) dd.appendChild(cip(x)); ayr.append(el('dt', '', `${katAdi(i)} (${L.length})`), dd); });
        const ac = dugme('soy-sonra-ac', '', () => { const a = ac.getAttribute('aria-expanded') !== 'true'; ac.setAttribute('aria-expanded', String(a)); ayr.hidden = !a; });
        ac.setAttribute('aria-expanded', String(kartTam));
        const yazi2 = el('span', '');
        const alt = el('small', '', sonraOzet(sn));
        alt.appendChild(el('i', '', ' · kimler olduğunu görmek için dokun'));
        yazi2.append(el('strong', '', `Kendisinden sonra ${sn.toplam} kişi`), alt);
        ac.append(el('b', '', String(sn.toplam)), yazi2);
        sonra.append(ac, ayr);
      } else sonra.appendChild(el('p', 'soy-sonra-yok', 'Kendisinden sonra kayıtlı kimse yok.'));
      kutu.append(sonra);
      /* v49 · eşlerin "kendisinden sonra" sayısı tutmuyorsa nedeni: eşlerden birine bağlı olup öbürüne bağlanmamış çocuklar.
         Tek eşli çiftte, öbür ebeveyn hanesi boş çocuklar adlarıyla gösterilir ve tek dokunuşla bağlanır. */
      {
        const kopuk = (p, q) => (p.es.length === 1 && p.es[0] === q.id ? cocuklar(p.id).filter((x) => x.id !== q.id && x.anne !== q.id && x.baba !== q.id && !K.has(x.anne === p.id ? x.baba : x.anne)) : []);
        const bagKutu = (var_, yok, L, yazi, dugmeAd) => {
          const d = el('div', 'soy-kopuk');
          d.append(el('b', '', yazi), el('p', '', kisaAdlar(L) + '.'), dugme('btn primary', dugmeAd, async () => {
            if (!api.acik()) return;
            api.dokun();
            try { await api.topluYaz(L.map((x) => kayit({ ...x, [x.anne === var_.id ? 'baba' : 'anne']: yok.id }))); yenile(); sec(k.id); api.bildir(`${L.length} çocuk ${tamAd(yok)} ile bağlandı`); } catch { api.bildir('Bağlanamadı.'); }
          }));
          kutu.appendChild(d);
        };
        for (const e of esler(k)) {
          const bana = kopuk(e, k), ona = kopuk(k, e);
          if (bana.length) bagKutu(e, k, bana, `Eşi ${tamAd(e)} üzerinden kayıtlı ${bana.length} çocuk bu kişiye bağlı değil; sayıların farkı bundan.`, `${bana.length} çocuğu ${k.ad || tamAd(k)} ile de bağla`);
          if (ona.length) bagKutu(k, e, ona, `${ona.length} çocuğu eşi ${tamAd(e)} ile bağlı değil; eşlerin sayıları bu yüzden farklı çıkar.`, `${ona.length} çocuğu ${e.ad || tamAd(e)} ile de bağla`);
        }
      }
      /* v49 · eksik bilgi: kartta işaret ve tamamlama düğmesi */
      { const eks = eksigi(k); if (eks.length) { const d = el('div', 'soy-eksik-kutu'); d.append(el('span', '', 'Eksik bilgi: ' + eks.join(', ')), dugme('btn', 'Tamamla', () => formAc({ tur: 'duzenle', kisi: k }))); kutu.appendChild(d); } }
      /* kendi soyu: bu kişiden dallanan ayrı bir ağaç */
      soy = soyKutusu(k);
      if (soy) kutu.append(el('h4', 'soy-alt-baslik', 'Kendi soy ağacı'), soy.kutu);
      /* ayrıntı: doğum tarihi gün ay yıl, yaşadığı il ve ilçe, akrabalık ve eş bilgileri */
      const b0 = ben(), onceki = iz.length > 1 ? K.get(iz[iz.length - 2]) : null, akraba = [];
      if (b0 && b0.id !== k.id && y) akraba.push(`Bana göre: ${y}`);
      if (onceki && onceki.id !== k.id && (!b0 || onceki.id !== b0.id)) { const r = bagBul(onceki, k, 0); if (r) akraba.push(`${adIlgi(tamAd(onceki))} ${r[1]}`); }
      const bilgi = [['Doğum tarihi', tarihYaz(k.dt)], ['Vefat tarihi', tarihYaz(k.vt)], ['Doğum yeri', k.dy], ['Yaşadığı il', k.il], ['İlçe', k.ilce || (k.il && !k.vt ? 'yazılmamış' : '')], ['Mesleği', k.is], ['Akrabalık', akraba.join(' · ')]].filter((x) => x[1]);
      const dl = el('dl', 'soy-bilgi');
      for (const [a, d] of bilgi) dl.append(el('dt', '', a), el('dd', d === 'yazılmamış' ? 'soluk' : '', d));
      for (const e of esler(k)) {
        const dd = el('dd', 'soy-es');
        dd.append(cip(e), el('small', '', [tarihYaz(e.dt), e.dy ? `${e.dy} doğumlu` : '', e.is, e.vt ? `vefat: ${tarihYaz(e.vt)}` : ''].filter(Boolean).join(' · ')));
        dl.append(el('dt', '', 'Eşi'), dd);
      }
      if (dl.children.length) kutu.appendChild(dl);
      if (k.not) { const n = el('div', 'soy-kisi-not'); n.append(el('b', '', 'Not'), el('p', '', k.not)); kutu.appendChild(n); }
      if (gorunus === 'harita' && HM) {
        const o = HM.kisi.get(k.id);
        if (o && o.yer == null) kutu.appendChild(el('p', 'soy-not', 'Haritada görünmesi için doğum yeri ya da yaşadığı il yazılmalı.'));
        else if (o && o.yer === 'dis') kutu.appendChild(el('p', 'soy-not', 'Yazılan yer haritada bulunamadı. “Yaşadığı il” alanına il adını yazarsan (örnek: İstanbul) o ilde görünür.'));
      }
      /* anne baba, eş ve çocuklar ağaçta göründüğü için burada yalnız kardeşler sıralanır */
      const yakinlar = (soy ? [['Kardeşleri', kardesler(k)]] : [['Anne ve babası', [K.get(k.anne), K.get(k.baba)].filter(Boolean)], [esler(k).length > 1 ? 'Eşleri' : 'Eşi', esler(k)], ['Kardeşleri', kardesler(k)], ['Çocukları', cocuklar(k.id)]]).filter((x) => x[1].length);
      if (yakinlar.length) {
        const dl = el('dl', 'soy-yakinlar');
        for (const [a, liste] of yakinlar) { const dd = el('dd'); for (const x of liste) dd.appendChild(cip(x)); dl.append(el('dt', '', a), dd); }
        kutu.appendChild(dl);
      }
      const is = el('div', 'soy-kart-is');
      is.appendChild(dugme('btn primary', 'Bilgileri düzenle', () => formAc({ tur: 'duzenle', kisi: k })));
      const kucult = () => { if (kartTam) { kartTam = false; kartCiz(); } };
      if (k.an || bakis === k.id) is.appendChild(dugme('btn soy-an-ac', bakis === k.id ? 'Kendi ağacıma dön' : 'Kendi ağacını aç', () => bakisAyarla(bakis === k.id ? '' : k.id)));
      if (gorunus !== 'harita') is.appendChild(dugme('btn', 'Haritada göster', () => { kucult(); gorunusAyarla('harita', true); }));
      if (gorunus !== 'tablo') is.appendChild(dugme('btn', 'Tabloda göster', () => { kucult(); gorunusAyarla('tablo', true); }));
      if (K.size > 1) is.appendChild(dugme('btn', 'Akrabalık karşılaştır', () => { kucult(); coklu = true; secilenler = [k.id]; listeAc(true); cokluIsaretle(); }));
      const ek = el('div', 'soy-ekle'), sira = el('div');
      const ekle = (ad, tur) => sira.appendChild(dugme('soy-cip ekle', ad, () => formAc({ tur, kisi: k })));
      if (!k.anne) ekle('Anne', 'anne');
      if (!k.baba) ekle('Baba', 'baba');
      ekle('Eş', 'es'); ekle('Kardeş', 'kardes'); ekle('Çocuk', 'cocuk');
      ek.append(el('span', '', 'Akraba ekle'), sira);
      /* v48: annesi (ya da babası) boşsa ve kayıtlı ebeveyninin eşi ağaçta varsa, tek dokunuşla bağlanır (yeni kişi açılmaz) */
      if (K.has(k.anne) !== K.has(k.baba)) {
        const hane = K.has(k.anne) ? 'baba' : 'anne', aday = esler(K.get(k.anne || k.baba)).filter((e) => e.id !== k.id && (!cinsi(e) || cinsi(e) === (hane === 'anne' ? 'k' : 'e')));
        if (aday.length) {
          const bagla2 = el('div');
          for (const e of aday) bagla2.appendChild(dugme('soy-cip ekle bagla', `${tamAd(e)}: ${hane === 'anne' ? 'annesi' : 'babası'} olarak bağla`, async () => {
            if (!api.acik()) return;
            api.dokun();
            try { await api.topluYaz([kayit({ ...k, [hane]: e.id })]); yenile(); sec(k.id); api.bildir(`${tamAd(e)}, ${adIlgi(tamAd(k))} ${hane === 'anne' ? 'annesi' : 'babası'} olarak bağlandı`); } catch { api.bildir('Bağlanamadı.'); }
          }));
          ek.append(el('span', '', hane === 'anne' ? 'Annesi kayıtlı mı?' : 'Babası kayıtlı mı?'), bagla2);
        }
      }
      kutu.append(is, ek);
      kutu.scrollTop = 0;
    }
    gorunum();
    if (soy) soy.ortala();
    bagCiz();
  }

  // ---------------------------------------------------------------- herkes listesi
  /* Kişiler: en yaşlıdan gence, yukarıdan aşağıya açılır. Kişiye dokununca görünümde yeri gösterilir.
     "Çoklu seç" açıkken dokunulan kişiler işaretlenir ve aralarındaki akrabalık listenin altında yazılır. */
  function listeAc(acik) {
    const l = $('soy-liste');
    if (!acik && coklu) { coklu = false; secilenler = []; cokluIsaretle(); }
    l.classList.toggle('acik', acik);
    l.hidden = !acik;
    $('soy-herkes').setAttribute('aria-expanded', String(acik));
    if (!acik) eksikGor = false;
    if (acik) { $('soy-ara').value = ''; listeCiz(); }
  }
  function listeCiz() {
    const q = duz($('soy-ara').value);
    const eksikSayi = eksikler().length;
    if (eksikGor && !eksikSayi) eksikGor = false;
    const liste = [...K.values()].filter((k) => (!q || duz(tamAd(k)).includes(q)) && (!eksikGor || eksigi(k).length)).sort(yasSirasi);
    { const b = $('soy-eksik'); b.hidden = !eksikSayi; b.textContent = 'Eksikleri tamamla'; b.appendChild(el('i', '', String(eksikSayi))); b.setAttribute('aria-pressed', String(eksikGor)); b.setAttribute('aria-label', `Eksikleri tamamla: bilgisi eksik ${eksikSayi} kişi`); }
    const kutu = $('soy-liste-ic');
    kutu.replaceChildren();
    $('soy-coklu').setAttribute('aria-pressed', String(coklu));
    $('soy-aile').setAttribute('aria-pressed', String(aileGor));
    $('soy-liste-not').textContent = eksikGor ? 'Bilgisi eksik kişiler. Kişiye dokun: eksiğini tamamla; tamamlanınca listeden çıkar.' : coklu ? 'Akrabalığını görmek istediğin kişilere dokun (en çok 6 kişi).' : aileGor ? 'Her kutu bir çekirdek aile: anne, baba ve çocukları. Kişiye dokun: yeri gösterilir.' : 'En yaşlıdan gence. Kişiye dokun: yeri gösterilir.';
    /* v47: iki sayı sütunu: Yaş ve Çocuğu (kendisinden sonra gelen çocuk, torun… toplamı) */
    const satir = (k, i, sira, rol) => {
      const secik = secilenler.includes(k.id), yas = yasi(k), sn = sonrakiler(k.id).toplam, eks = eksigi(k);
      const b = dugme(`soy-satir${k.c ? ' c-' + k.c : ''}${k.vt ? ' vefat' : ''}${secik ? ' secik' : ''}`, '', () => { if (coklu) cokluDokun(k.id); else if (eksikGor) { listeAc(false); sec(k.id); eksikAkis = true; formAc({ tur: 'duzenle', kisi: k }); } else { listeAc(false); sec(k.id); } });
      if (coklu) b.setAttribute('aria-pressed', String(secik));
      b.setAttribute('aria-label', `${tamAd(k)}${rol ? ', ' + rol : ''}${yas != null && yas >= 0 ? ', ' + yas + ' yaşında' : ''}, kendisinden sonra ${sn} kişi`);
      const y = el('span', 'soy-satir-yazi');
      const adi = el('b', '', tamAd(k));
      if (eks.length) { const im = el('i', 'soy-eksik-im', 'eksik'); im.title = 'Eksik: ' + eks.join(', '); adi.appendChild(im); }
      if (k.an) adi.appendChild(el('i', 'soy-eksik-im soy-an-etiket', 'anahtar'));
      y.append(adi, eksikGor ? el('small', 'soy-eksik-ne', 'Eksik: ' + eks.join(', ')) : el('small', '', [rol, tarihYaz(k.dt) || 'doğum tarihi yok', k.vt ? `vefat ${tarihYaz(k.vt)}`.trim() : (k.il || k.yer)].filter(Boolean).join(' · ')));
      if (eks.length) b.setAttribute('aria-label', b.getAttribute('aria-label') + ', eksik: ' + eks.join(', '));
      /* v46: listede ad kısaltması yok; solda çekirdek ailenin rengi (fotoğraf varsa fotoğraf) durur */
      const iz2 = k.f ? rozet(k, 'kucuk') : el('i', 'soy-renk');
      if (!k.f && aileRengi(k.id)) iz2.style.setProperty('--c', aileRengi(k.id));
      if (sira) b.appendChild(el('i', 'soy-sira', String(sira)));
      b.append(iz2, y, el('em', 'soy-yas' + (yas != null && yas >= 0 ? '' : ' bos'), yas != null && yas >= 0 ? String(yas) : '–'), el('em', 'soy-soyu' + (sn ? '' : ' bos'), sn ? String(sn) : '–'));
      b.style.setProperty('--n', String(Math.min(i, 16)));
      return b;
    };
    let adet = 0;
    if (aileGor && !eksikGor) {
      /* çekirdek aile kutuları: her aile kendi renginde bir çerçevede; kendi ailesini kuran çocuk iki kutuda da görünür */
      for (const a of aileler()) {
        const uyeler = [...a.buyukler, ...a.cocuk];
        if (q && !uyeler.some((k) => duz(tamAd(k)).includes(q))) continue;
        const kap = el('section', 'soy-aile'), bas = el('header', ''), erkek = a.buyukler.find((k) => k.c === 'e') || a.buyukler[0];
        kap.style.setProperty('--c', a.renk);
        const ad = a.buyukler.length > 1 || a.cocuk.length ? `${a.buyukler.map((k) => k.ad || tamAd(k)).join(' ve ')}${erkek.soyad ? ' ' + erkek.soyad : ''} ailesi` : tamAd(erkek);
        bas.append(el('b', '', ad), el('small', '', `${a.cocuk.length ? a.cocuk.length + ' çocuk' : 'çocuk kaydı yok'} · kendilerinden sonra ${a.sonra} kişi`));
        kap.appendChild(bas);
        for (const k of a.buyukler) kap.appendChild(satir(k, adet++, 0, a.cocuk.length ? (k.c === 'e' ? 'baba' : k.c === 'k' ? 'anne' : 'eş') : (a.buyukler.length > 1 ? 'eş' : '')));
        for (const k of a.cocuk) kap.appendChild(satir(k, adet++, 0, k.c === 'e' ? 'oğlu' : k.c === 'k' ? 'kızı' : 'çocuğu'));
        kutu.appendChild(kap);
      }
    } else liste.forEach((k, i) => { kutu.appendChild(satir(k, i, i + 1, '')); adet++; });
    if (!adet) kutu.appendChild(el('p', 'soy-liste-bos', 'Eşleşen kişi yok.'));
    $('soy-liste').classList.toggle('eksik', eksikGor);
    iliskiCiz();
  }
  /* çekirdek aileler: dal grupları (anne, baba) ve çocukları; en yaşlı aileden gence */
  let aileGor = false, eksikGor = false, kartTam = false;
  /* v49 · eksik bilgi: soyadı, doğum tarihi ya da cinsiyeti yazılmamış kişiler (hızlı girişle eklenenler böyle başlar) */
  const eksigi = (k) => [!k.soyad && 'soyadı', !k.dt && 'doğum tarihi', !cinsi(k) && 'cinsiyeti'].filter(Boolean);
  const eksikler = () => [...K.values()].filter((k) => eksigi(k).length).sort(yasSirasi);
  function eksikAc() { if (!K.size) return; aileGor = false; coklu = false; secilenler = []; eksikGor = true; listeAc(true); cokluIsaretle(); }
  function aileler() {
    if (!A) return [];
    const { G, kopru } = A, L = [];
    for (const g of G) {
      const cocuk = [...new Set([...g.cocuk.map((c) => G[c].capa), ...kopru.filter((q) => q.kimden === g.no).map((q) => q.kisi)])].map((id) => K.get(id)).filter(Boolean).sort(yasSirasi);
      const buyukler = g.kisiler.map((id) => K.get(id)).filter(Boolean);
      if (!buyukler.length) continue;
      if (!cocuk.length && buyukler.length < 2 && (g.ust >= 0 || kopru.some((q) => q.kisi === g.capa))) continue; // yalnız bir ailenin çocuğu: ana babasının kutusunda görünür
      const r = RENK.get(g.capa), sonra = new Set();
      for (const b of buyukler) for (const kat of sonrakiler(b.id).kat) for (const x of kat) sonra.add(x.id);
      L.push({ buyukler, cocuk, renk: AILE_R[r && r.alt >= 0 ? r.alt : r && r.ust >= 0 ? r.ust : 0], sonra: sonra.size, yas: Math.min(...buyukler.map(dogumNo)) });
    }
    return L.sort((a, b) => a.yas - b.yas);
  }
  function cokluDokun(id) {
    const i = secilenler.indexOf(id);
    if (i >= 0) secilenler.splice(i, 1);
    else if (secilenler.length < 6) secilenler.push(id);
    else { api.bildir('En çok 6 kişi seçilebilir.'); return; }
    if (api) api.dokun();
    listeCiz(); cokluIsaretle();
    if (secilenler.length > 1) soyle(akrabaMetni()); else sesSus(); // seçilenlerin akrabalığı sesli söylenir (Ses açıksa)
  }
  function cokluIsaretle() {
    for (const b of $('soy-tablo-ic').querySelectorAll('.soy-hucre')) b.classList.toggle('coklu', secilenler.includes(b.dataset.id));
    $('soy-tablo').classList.toggle('coklu', secilenler.length > 0);
  }
  /* seçilen kişilerin ikişer ikişer akrabalığı: her iki yönden yazılır */
  function iliskiCiz() {
    const kutu = $('soy-iliski'), S = secilenler.map((id) => K.get(id)).filter(Boolean);
    kutu.replaceChildren();
    kutu.hidden = !coklu;
    if (!coklu) return;
    kutu.appendChild(el('h4', '', S.length < 2 ? 'Akrabalık' : `Akrabalık · ${S.length} kişi`));
    if (S.length > 1 && SS) kutu.firstChild.appendChild(dugme('soy-dinle', 'Dinle', () => { if (sesKonusuyor()) sesSus(); else soyle(akrabaMetni(), true); }));
    if (S.length < 2) { kutu.appendChild(el('p', 'yok', S.length ? `${tamAd(S[0])} seçildi. Bir kişi daha seç.` : 'İki ya da daha çok kişi seç.')); return; }
    for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
      const a = S[i], b = S[j], s1 = iliskiYaz(a, b), s2 = iliskiYaz(b, a), d = el('div', 'soy-cift');
      if (s1) d.appendChild(el('p', '', s1 + '.'));
      if (s2) d.appendChild(el('p', '', s2 + '.'));
      if (!s1 && !s2) d.appendChild(el('p', 'yok', `${tamAd(a)} ile ${tamAd(b)} arasında kayıtlı bir bağ bulunamadı.`));
      kutu.appendChild(d);
    }
  }
  /* Bayat damgasının sağ altındaki küçük rakam: ağaçtaki kişi sayısı (yalnız giriş yapılmışken) */
  function rozetYaz() {
    const r = $('soy-ac-adet');
    if (!r) return;
    let n = 0;
    if (api && api.acik()) for (const e of api.kayitlar()) if (typeof e.notes === 'string' && e.notes.startsWith('{"sy":1')) n++;
    r.textContent = n ? String(n) : '';
    $('soy-ac').setAttribute('aria-label', n ? `Soyağacını aç: ${n} kişi` : 'Soyağacını aç');
  }

  // ---------------------------------------------------------------- ses (v46)
  /* Konuşma, cihazın kendi (çevrimdışı) Türkçe sesiyle yapılır: adlar ve tarihler cihazdan dışarı çıkmaz; yalnız internet
     üzerinden çalışan sesler kullanılmaz. Harita yolculuğundaki hafif rüzgâr ve varış çıngırağı tarayıcıda üretilir,
     ses dosyası yoktur. "Ses" düğmesi kapalıyken yalnız kişi kartındaki "Dinle" konuşur. */
  const SS = window.speechSynthesis || null;
  let sesAcik = true, AC = null, ruzgar = null;
  try { if (localStorage.getItem('soy-ses') === '0') sesAcik = false; } catch { /* okunamıyor */ }
  function soyle(metin, zorla) {
    if (!SS || !metin || (!sesAcik && !zorla)) return false;
    /* v47: cihazda birden çok yerel Türkçe ses varsa en iyisi seçilir (gelişmiş / doğal sesler öne alınır);
       metin cümle cümle okunur: aralarda kısa bir nefes olur, uzun metin yarıda kesilmez */
    const hepsi = SS.getVoices(), tr = hepsi.filter((x) => /^tr([-_]|$)/i.test(x.lang));
    const puan = (x) => (/enhanced|premium|geli[sş]mi[sş]|natural|neural|do[gğ]al/i.test(x.name) ? 4 : 0) + (/google|microsoft|apple|siri/i.test(x.name) ? 1 : 0) + (x.default ? 0.5 : 0) - (/compact|eloquence|espeak/i.test(x.name) ? 3 : 0);
    const ses = tr.filter((x) => x.localService).sort((a, b) => puan(b) - puan(a))[0] || null;
    if (hepsi.length && !ses) {
      if (zorla && api) api.bildir(tr.length ? 'Bu cihazdaki Türkçe ses internet üzerinden çalışıyor; adlar dışarı gitmesin diye kullanılmıyor.' : 'Bu cihazda Türkçe ses yüklü değil.');
      return false;
    }
    SS.cancel();
    const L = Array.isArray(metin) ? metin : (metin.match(/[^.!?…]+[.!?…]*/g) || [metin]);
    for (const s of L) {
      const c = String(s).trim();
      if (!c) continue;
      const u = new SpeechSynthesisUtterance(c);
      u.lang = 'tr-TR'; u.rate = 0.92; u.pitch = 1;
      if (ses) u.voice = ses;
      SS.speak(u);
    }
    return true;
  }
  const sesKonusuyor = () => !!SS && (SS.speaking || SS.pending);
  function sesSus() { if (SS) SS.cancel(); }
  const adlar = (L) => { const a = L.map(tamAd); return a.length > 1 ? a.slice(0, -1).join(', ') + ' ve ' + a[a.length - 1] : a[0]; };
  /* v47 · anlatım: kişinin kısa yaşam öyküsü, Türkçe eklerle kurulur ("1987'de", "Gaziantep'te", "İzmir'in Bornova
     ilçesinde"). Yaşayan için şimdiki zaman ("yaşıyor", "evli"), vefat eden için geçmiş zaman ("yaşadı", "evliydi")
     kullanılır; yazılan not öykünün sonuna eklenir. */
  const SERT = /[fstkçşhp]$/, kucuk = (s) => s.toLocaleLowerCase('tr'), kalin = (s) => 'aıou'.includes(sonUnlu(s));
  const BIRLER = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], ONLAR = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  const sayiSonu = (n) => (n % 10 ? BIRLER[n % 10] : n % 100 ? ONLAR[(n % 100) / 10] : n % 1000 ? 'yüz' : n ? 'bin' : 'sıfır');
  /* ekin uyacağı söyleniş: sonu rakamsa rakamın okunuşu ("1987" → "yedi"), değilse sözün kendisi */
  const okunus = (s) => { const m = /(\d+)\s*$/.exec(s); return kucuk(m ? sayiSonu(+m[1]) : s.trim()); };
  const TAMLAMA = /(başı|ağzı|pınarı|ovası|kalesi|hisarı|köprüsü|dağı|kocaeli|kırklareli)$/; // "Gölbaşı'nda", "Kocaeli'nde"
  const de = (s) => { const o = okunus(s), n = TAMLAMA.test(o); return `${s.trim()}'${n ? 'n' : ''}${!n && SERT.test(o) ? 't' : 'd'}${kalin(o) ? 'a' : 'e'}`; };
  const nin = (s) => { const o = okunus(s); return `${s.trim()}'${unluyleBiter(o) ? 'n' : ''}${unlu4(o)}n`; };
  const idi = (s) => { const o = kucuk(s.trim()); return s.trim() + (unluyleBiter(o) ? 'y' : '') + (SERT.test(o) ? 't' : 'd') + unlu4(o); };
  const tarihDe = (s) => (gun(s) ? de(tarihSoz(s)) : yil(s) ? `${yil(s)} yılında` : '');
  const yerDe = (il, ilce) => (il && ilce ? `${nin(il)} ${ilce.trim()} ilçesinde` : de(il || ilce));
  const kisaAdlar = (L) => { const a = L.map((x) => x.ad || tamAd(x)); return a.length > 1 ? a.slice(0, -1).join(', ') + ' ve ' + a[a.length - 1] : a[0]; };
  function kisiCumleleri(k) {
    const c = [], y = yakinlik(k), yas = yasi(k), yasVar = yas != null && yas >= 0, an = K.get(k.anne), ba = K.get(k.baba), es = esler(k), co = cocuklar(k.id), sn = sonrakiler(k.id), oldu = !!k.vt;
    c.push(y && y !== 'Ben' ? `${tamAd(k)}, ${kucuk(y)}.` : `${tamAd(k)}.`);
    const dogum = [tarihDe(k.dt), k.dy ? de(k.dy) : ''].filter(Boolean).join(' ');
    if (dogum) c.push(`${dogum} doğdu.`);
    if (oldu) { const v = [tarihDe(k.vt), yasVar ? `${yas} yaşında` : ''].filter(Boolean).join(', '); c.push(v ? `${v} vefat etti.` : 'Vefat etti.'); }
    else if (yasVar) c.push(`Şimdi ${yas} yaşında.`);
    if (k.il || k.ilce) c.push(oldu ? (k.il && !k.ilce && k.dy && duz(k.dy) === duz(k.il) ? `Ömrünü ${de(k.il)} geçirdi.` : `${yerDe(k.il, k.ilce)} yaşadı.`) : `${yerDe(k.il, k.ilce)} yaşıyor.`);
    if (k.is) { const is = /^.[a-zçğıöşü]/.test(k.is) ? kucuk(k.is.charAt(0)) + k.is.slice(1) : k.is; c.push(oldu ? `Mesleği ${idi(is)}.` : `Mesleği ${is.trim()}.`); }
    if (an && ba) c.push(`Annesi ${tamAd(an)}, babası ${tamAd(ba)}.`); else if (an) c.push(`Annesi ${tamAd(an)}.`); else if (ba) c.push(`Babası ${tamAd(ba)}.`);
    if (es.length > 1) c.push(`Eşleri ${adlar(es)}.`);
    else if (es.length) c.push(oldu ? `${tamAd(es[0])} ile evliydi.` : es[0].vt ? `Eşi ${tamAd(es[0])} vefat etti.` : `${tamAd(es[0])} ile evli.`);
    if (co.length) c.push(`${co.length} çocuğu ${oldu ? 'oldu' : 'var'}: ${kisaAdlar(co)}.`);
    if (sn.kat.length > 1) c.push(oldu ? `Ardında ${sn.toplam} kişilik bir soy bıraktı: ${sonraOzet(sn)}.` : `Soyundan toplam ${sn.toplam} kişi geliyor: ${sonraOzet(sn)}.`);
    if (k.not) { const n = k.not.replace(/\s+/g, ' ').trim(); c.push(`Hakkında yazılan not: ${n}${/[.!?…]$/.test(n) ? '' : '.'}`); }
    return c;
  }
  const kisiMetni = (k) => kisiCumleleri(k).join(' ');
  function kisiOku(k) { if (api) api.dokun(); if (!SS) { if (api) api.bildir('Bu cihaz sesli okumayı desteklemiyor.'); return; } soyle(kisiCumleleri(k), true); }
  /* çoklu seçimde: seçilenlerin akrabalığı sesli söylenir (üç kişiye kadar iki yönden, daha çoğunda tek yönden) */
  function akrabaMetni() {
    const S = secilenler.map((id) => K.get(id)).filter(Boolean), c = [];
    for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
      const s1 = iliskiYaz(S[i], S[j]), s2 = S.length <= 3 ? iliskiYaz(S[j], S[i]) : '';
      if (s1) c.push(s1 + '.');
      if (s2) c.push(s2 + '.');
      if (!s1 && !s2) c.push(`${tamAd(S[i])} ile ${tamAd(S[j])} arasında kayıtlı bir bağ yok.`);
    }
    return c.join(' ').replace(/’/g, "'");
  }
  function sesBagi() { if (AC) return AC; const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { AC = new C(); } catch { AC = null; } return AC; }
  function cin(a, notalar, guc) {
    notalar.forEach((hz, i) => {
      const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * 0.17;
      o.type = 'sine'; o.frequency.value = hz;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(guc, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
      o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + 1.4);
    });
  }
  /* yolculuk sesi: yol boyunca hafif bir rüzgâr; başlarken tek, varınca iki notalık çıngırak */
  function sesYol(basla) {
    if (ruzgar && AC) { const r = ruzgar; ruzgar = null; try { r.g.gain.cancelScheduledValues(AC.currentTime); r.g.gain.setTargetAtTime(0.0001, AC.currentTime, 0.25); r.src.stop(AC.currentTime + 1.4); } catch { /* zaten durmuş */ } }
    if (!basla || !sesAcik) return;
    const a = sesBagi();
    if (!a) return;
    try {
      if (a.state === 'suspended') a.resume().catch(() => {});
      const n = a.sampleRate * 2, tampon = a.createBuffer(1, n, a.sampleRate), d = tampon.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = tampon; src.loop = true; f.type = 'bandpass'; f.frequency.value = 480; f.Q.value = 0.7;
      g.gain.value = 0.0001; g.gain.setTargetAtTime(0.03, a.currentTime, 0.9);
      f.frequency.setTargetAtTime(880, a.currentTime + 1, 3);
      src.connect(f); f.connect(g); g.connect(a.destination); src.start();
      ruzgar = { src, g };
      cin(a, [293.66], 0.05);
    } catch { ruzgar = null; }
  }
  function sesVaris(k) {
    if (!sesAcik || !k) return;
    const a = sesBagi();
    if (a) { try { cin(a, [587.33, 880], 0.06); } catch { /* ses verilemedi */ } }
    setTimeout(() => { if (secili === k.id && K.has(k.id)) soyle([tamAd(k) + '.', [k.dy ? `${de(k.dy)} doğdu` : '', k.il || k.ilce ? `${yerDe(k.il, k.ilce)} ${k.vt ? 'yaşadı' : 'yaşıyor'}` : ''].filter(Boolean).join(', ') + '.'].filter((x) => x.length > 1)); }, 600);
  }
  function sesKapat() { sesSus(); sesYol(false); if (AC) { try { AC.close(); } catch { /* kapalı */ } AC = null; } }

  // ---------------------------------------------------------------- kişi formu
  let form = null, eksikAkis = false; // { tur, kisi (ilgili kişi), f (fotoğraf), id (düzenlenen) } · eksikAkis: kayıttan sonra eksikler listesine dönülür
  const BASLIK = { ben: 'Önce kendini ekle', anne: 'annesini ekle', baba: 'babasını ekle', es: 'eşini ekle', cocuk: 'çocuğunu ekle', kardes: 'kardeşini ekle' };
  function formAc(o) {
    if (!api.acik()) return;
    const k = o.kisi || null;
    if (o.tur === 'kardes' && !k.anne && !k.baba) { api.bildir('Kardeş eklemek için önce annesini ya da babasını ekle.'); return; }
    form = { tur: o.tur, kisi: k ? k.id : '', f: o.tur === 'duzenle' ? k.f : '', id: o.tur === 'duzenle' ? k.id : '' };
    const d = o.tur === 'duzenle' ? k : { ad: '', soyad: o.tur === 'cocuk' || o.tur === 'kardes' || o.tur === 'baba' ? k.soyad : '', c: o.tur === 'anne' ? 'k' : o.tur === 'baba' ? 'e' : o.tur === 'es' ? (k.c === 'e' ? 'k' : k.c === 'k' ? 'e' : '') : '', dt: '', dy: '', vt: '', yer: '', il: '', ilce: '', not: '', is: '' };
    $('soy-form-baslik').textContent = o.tur === 'duzenle' ? `${tamAd(k)} · düzenle` : o.tur === 'ben' ? BASLIK.ben : `${tamAd(k)}: ${BASLIK[o.tur]}`;
    $('soy-f-ad').value = d.ad; $('soy-f-soyad').value = d.soyad; $('soy-f-dt').value = tarihYaz(d.dt); $('soy-f-dy').value = d.dy; $('soy-f-vt').value = tarihYaz(d.vt); $('soy-f-il').value = d.il || ''; $('soy-f-ilce').value = d.ilce || ''; $('soy-f-not').value = d.not || ''; $('soy-f-is').value = d.is;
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
    tarihBicimle($('soy-f-dt'), true); tarihBicimle($('soy-f-vt'), true);
    const v = { ad: al('soy-f-ad'), soyad: al('soy-f-soyad'), c: cins, dt: al('soy-f-dt'), dy: al('soy-f-dy'), vt: al('soy-f-vt'), il: al('soy-f-il'), ilce: al('soy-f-ilce'), not: uzun($('soy-f-not').value), is: al('soy-f-is'), f: form.f };
    if (!v.ad && !v.soyad) { $('soy-form-hata').textContent = 'En azından adını yaz.'; return; }
    if (!tarihGecerli(v.dt) || !tarihGecerli(v.vt)) { $('soy-form-hata').textContent = 'Tarihi gün, ay, yıl olarak (12.06.1987) ya da yalnız yıl olarak (1987) yaz.'; return; }
    /* il alanına "Bornova, İzmir" yazılmışsa il ve ilçe ayrılır */
    if (v.il && !v.ilce && /[,;/]/.test(v.il)) { const a = yerAyir(v.il); if (a && a.ilce) { v.il = a.il; v.ilce = a.ilce; } }
    v.yer = yerBirlestir(v.il, v.ilce);
    const yaz = new Map(); // değişen kayıtlar
    let yeni;
    if (form.tur === 'duzenle') {
      yeni = { ...K.get(form.id), ...v };
    } else {
      yeni = { id: ON + crypto.randomUUID(), anne: '', baba: '', es: [], ben: form.tur === 'ben', ...v };
      const k = K.get(form.kisi);
      const esle = (a, b) => { if (!a.es.includes(b.id)) a.es = [...a.es, b.id]; if (!b.es.includes(a.id)) b.es = [...b.es, a.id]; };
      if (form.tur === 'anne' || form.tur === 'baba') {
        /* "Anne" düğmesiyle eklenip cinsiyeti erkek seçilen kişi (ya da tersi) boşsa doğru haneye yazılır */
        const istenen = yeni.c === 'e' ? 'baba' : yeni.c === 'k' ? 'anne' : form.tur, hane = k[istenen] ? form.tur : istenen;
        const cocuk = { ...k, [hane]: yeni.id };
        const obur = K.get(hane === 'anne' ? k.baba : k.anne);
        if (obur) {
          /* v48: öbür ebeveynin ilk eşiyse, onun bu hanesi boş öbür çocukları (kardeşler) da yeni kişiye bağlanır */
          if (!obur.es.length) for (const x of cocuklar(obur.id)) if (x.id !== k.id && !x[hane]) yaz.set(x.id, { ...x, [hane]: yeni.id });
          const o2 = { ...obur }; esle(yeni, o2); yaz.set(o2.id, o2); // anne ile baba birbirinin eşidir
        }
        yaz.set(cocuk.id, cocuk);
      } else if (form.tur === 'es') {
        const k2 = { ...k };
        const ilk = !k2.es.length;
        esle(yeni, k2); yaz.set(k2.id, k2);
        /* ilk eşse, kişinin öbür ebeveyni boş çocukları ona bağlanır */
        const bos = yeni.c === 'k' ? 'anne' : yeni.c === 'e' ? 'baba' : k.c === 'e' ? 'anne' : k.c === 'k' ? 'baba' : '';
        if (ilk && bos) for (const x of cocuklar(k.id)) if (!x[bos]) yaz.set(x.id, { ...x, [bos]: yeni.id });
      } else if (form.tur === 'cocuk') {
        const es = esler(k), obur = es.length === 1 ? es[0] : es.find((e) => e.id === $('soy-f-diger').value);
        /* kişinin cinsiyeti yazılmamışsa eşinin cinsiyetine bakılır: anne ile baba haneleri karışmasın */
        const kc = k.c || (obur && obur.c ? (obur.c === 'e' ? 'k' : 'e') : cinsi(k));
        const rol = kc === 'k' ? 'anne' : 'baba', oburRol = rol === 'anne' ? 'baba' : 'anne';
        yeni[rol] = k.id;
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
      if (tur !== 'duzenle') butunu(false); // ağaç büyüdü: önce bütünü, sonra yeni kişi
      sec(yeni.id);
      api.bildir(tur === 'duzenle' ? 'Kaydedildi' : `${tamAd(yeni)} ağaca eklendi`);
      if (eksikAkis) { eksikAkis = false; if (eksikler().length) eksikAc(); else api.bildir('Eksik bilgi kalmadı'); }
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
      butunu(false);
      api.bildir('Kişi silindi');
    } catch { $('soy-form-hata').textContent = 'Silinemedi.'; }
  }

  /* v47 · Hızlı giriş: üç kısa adım (ad → kiminle ilişkili → yakınlığı). Kişi bu kadarıyla ağaca eklenir;
     doğum tarihi, yer, not gibi ayrıntılar sonra kartındaki "Düzenle" ile doldurulur. Kayıt, kişi formuyla aynı
     yoldan (kaydet) geçer: anne, baba, eş ve çocuk bağları tek yerde kurulur. */
  let HZ = 1; // hangi adımdayız
  const HZ_BAG = [['anne', 'k', 'Annesi'], ['baba', 'e', 'Babası'], ['es', '', 'Eşi'], ['cocuk', 'e', 'Oğlu'], ['cocuk', 'k', 'Kızı'], ['kardes', 'e', 'Erkek kardeşi'], ['kardes', 'k', 'Kız kardeşi']];
  let hzSecim = -1;
  function hizliKisiler() {
    const s = $('soy-h-kim'), eski = s.value, bos = el('option', '', 'Kişi seç…');
    bos.value = '';
    s.replaceChildren(bos, ...[...K.values()].sort((a, b) => tamAd(a).localeCompare(tamAd(b), 'tr')).map((k) => { const o = el('option', '', tamAd(k) + (yil(k.dt) ? ` (${yil(k.dt)})` : '')); o.value = k.id; return o; }));
    s.value = K.has(eski) ? eski : '';
  }
  function hizliAc() {
    if (!api.acik() || !K.size) return;
    api.dokun();
    $('soy-h-form').reset(); hizliKisiler();
    $('soy-h-kim').value = K.has(secili) ? secili : '';
    HZ = 1; hzSecim = -1;
    $('soy-h-not').textContent = 'Yalnız adını, kiminle ilişkili olduğunu ve yakınlığını gir; ayrıntıları sonra kartındaki “Düzenle” ile doldurursun.';
    $('soy-h-hata').textContent = '';
    hizliCiz();
    $('dlg-soy-hizli').showModal();
    $('soy-h-ad').focus();
  }
  function hizliCiz() {
    const k = K.get($('soy-h-kim').value), ad = str($('soy-h-ad').value) || str($('soy-h-soyad').value);
    $('soy-h-2').hidden = HZ < 2; $('soy-h-3').hidden = HZ < 3 || !k;
    $('soy-h-ileri').textContent = HZ >= 3 && k ? 'Ağaca ekle' : 'İleri';
    { const n = eksikler().length, b = $('soy-h-eksik'); b.hidden = !n; b.textContent = `Eksikleri tamamla (${n})`; }
    const kutu = $('soy-h-bag');
    kutu.replaceChildren();
    if (HZ < 3 || !k) return;
    $('soy-h-soru').textContent = `${ad || 'Bu kişi'}, ${adIlgi(tamAd(k))} nesi?`;
    const yok = [];
    HZ_BAG.forEach(([tur, , yazi], i) => {
      const olmaz = (tur === 'anne' && k.anne) || (tur === 'baba' && k.baba) || (tur === 'kardes' && !k.anne && !k.baba);
      if (olmaz) { if (hzSecim === i) hzSecim = -1; if (tur !== 'kardes') yok.push(tur === 'anne' ? 'annesi' : 'babası'); return; }
      const b = dugme('soy-cip', yazi, () => { hzSecim = i; $('soy-h-hata').textContent = ''; hizliCiz(); });
      b.setAttribute('aria-pressed', String(hzSecim === i));
      kutu.appendChild(b);
    });
    $('soy-h-bag-not').textContent = [yok.length ? `${yok.join(' ve ')[0].toLocaleUpperCase('tr')}${yok.join(' ve ').slice(1)} zaten kayıtlı.` : '', !k.anne && !k.baba ? 'Kardeş eklemek için önce annesi ya da babası eklenmeli.' : ''].filter(Boolean).join(' ');
  }
  async function hizliIleri() {
    if (!api.acik()) return;
    api.dokun();
    const hata = $('soy-h-hata'), ad = str($('soy-h-ad').value), soyad = str($('soy-h-soyad').value), k = K.get($('soy-h-kim').value);
    hata.textContent = '';
    if (!ad && !soyad) { HZ = 1; hizliCiz(); hata.textContent = 'Önce adını yaz.'; $('soy-h-ad').focus(); return; }
    if (HZ < 2) { HZ = k ? 3 : 2; hizliCiz(); (k ? $('soy-h-bag').querySelector('button') || $('soy-h-kim') : $('soy-h-kim')).focus(); return; }
    if (!k) { HZ = 2; hizliCiz(); hata.textContent = 'Kiminle ilişkili olduğunu seç.'; $('soy-h-kim').focus(); return; }
    if (HZ < 3) { HZ = 3; hizliCiz(); return; }
    if (hzSecim < 0) { hata.textContent = 'Yakınlığını seç.'; return; }
    const [tur, c] = HZ_BAG[hzSecim];
    /* kişi formunun alanları doldurulur ve aynı kayıt yolu kullanılır */
    $('soy-form').reset(); $('soy-f-diger').replaceChildren();
    form = { tur, kisi: k.id, f: '', id: '' };
    $('soy-f-ad').value = ad;
    $('soy-f-soyad').value = soyad || (tur === 'cocuk' || tur === 'kardes' || tur === 'baba' ? k.soyad : '');
    const cins = tur === 'es' ? (k.c === 'e' ? 'k' : k.c === 'k' ? 'e' : '') : c;
    for (const r of document.querySelectorAll('input[name="soy-f-c"]')) r.checked = r.value === cins;
    $('soy-form-hata').textContent = '';
    await kaydet();
    if (form) { form = null; hata.textContent = $('soy-form-hata').textContent || 'Kaydedilemedi.'; return; }
    const yeniAd = [ad, $('soy-f-soyad').value].filter(Boolean).join(' '), bag = HZ_BAG[hzSecim][2].toLocaleLowerCase('tr');
    $('soy-form').reset();
    hizliKisiler(); $('soy-h-kim').value = k.id;
    $('soy-h-ad').value = ''; $('soy-h-soyad').value = '';
    HZ = 1; hzSecim = -1;
    $('soy-h-not').textContent = `${yeniAd}, ${adIlgi(tamAd(k))} ${bag} olarak eklendi ve eksikler listesine alındı. Sıradaki kişiyi yazabilirsin; işin bittiyse “Bitti”.`;
    hizliCiz();
    $('soy-h-ad').focus();
  }
  function hizliSil() {
    if ($('dlg-soy-hizli').open) $('dlg-soy-hizli').close();
    $('soy-h-form').reset(); $('soy-h-kim').replaceChildren(); $('soy-h-bag').replaceChildren();
    for (const id of ['soy-h-not', 'soy-h-hata', 'soy-h-soru', 'soy-h-bag-not']) $(id).textContent = '';
    HZ = 1; hzSecim = -1;
  }

  function baslat(verilen) { api = verilen; }
  bagla();
  return Object.freeze({ baslat, ac, temizle, rozet: rozetYaz });
})();
