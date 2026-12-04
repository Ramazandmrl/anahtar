/* RaDe · Ortam sesi: sahnenin yeri, saati, mevsimi, havası, hayvanları ve eşyalarına göre özgün sesler (dalga, martı,
   orman kuşları, köyde horoz ve koyun çanı, çarşı uğultusu, tren, vapur, ofiste klavye, kamp ateşi…). Ses dosyası ya
   da hazır kayıt yoktur; hepsi o anda tarayıcıda üretilir. Hikâyelerde müziğin altında, "İzle" görünümünde tek başına
   çalar. */
'use strict';
window.AnahtarDoga = (() => {
  let ctx = null, ana = null, olcer = null, beyaz = null, kahve = null, saat = null, katmanlar = null;
  let acik = false, taban = 0.9, kisma = 1;
  let ortam = { season: 'sonbahar', part: 'gun', wx: 'yok', indoor: false, set: 'park', hayvanlar: [], esyalar: [] };
  let olaylar = []; // [ad, en az sn, en çok sn, sıradaki zaman]
  const rast = (a, b) => a + Math.random() * (b - a);
  const secim = (...x) => x[Math.floor(Math.random() * x.length)];

  // ---------------------------------------------------------------- temel yapı taşları
  function gurultu(saniye, yumusak) {
    const n = Math.floor(ctx.sampleRate * saniye), t = ctx.createBuffer(1, n, ctx.sampleRate), d = t.getChannelData(0);
    let son = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (yumusak) { son = (son + 0.02 * w) / 1.02; d[i] = son * 3.4; } else d[i] = w;
    }
    return t;
  }
  function dongu(tampon, tur, frekans, q) {
    const k = ctx.createBufferSource(); k.buffer = tampon; k.loop = true;
    const s = ctx.createBiquadFilter(); s.type = tur; s.frequency.value = frekans; if (q) s.Q.value = q;
    const g = ctx.createGain(); g.gain.value = 0;
    k.connect(s); s.connect(g); g.connect(ana); k.start(0, Math.random() * tampon.duration);
    return { g, s };
  }
  function cikis(yon) {
    if (!ctx.createStereoPanner) return ana;
    const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, yon || 0)); p.connect(ana);
    return p;
  }
  /* tek ses: frekans kayar, ses yükselip söner */
  function nota(t, bas, bitis, sure, siddet, yon, tur = 'sine', suzgec) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tur;
    o.frequency.setValueAtTime(bas, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, bitis), t + sure);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(siddet, t + Math.min(0.02, sure / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    let son = g;
    if (suzgec) { const f = ctx.createBiquadFilter(); f.type = suzgec[0]; f.frequency.value = suzgec[1]; f.Q.value = suzgec[2] || 1; g.connect(f); son = f; }
    o.connect(g); son.connect(cikis(yon));
    o.start(t); o.stop(t + sure + 0.05);
  }
  /* kısa gürültü patlaması (tıkırtı, sıçrama, sayfa…) */
  function patlama(t, sure, siddet, tur, frekans, q, yon, bitisFrekansi) {
    const k = ctx.createBufferSource(); k.buffer = beyaz;
    const s = ctx.createBiquadFilter(); s.type = tur; s.frequency.setValueAtTime(frekans, t); s.Q.value = q || 0.8;
    if (bitisFrekansi) s.frequency.exponentialRampToValueAtTime(bitisFrekansi, t + sure);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(siddet, t + Math.min(0.015, sure / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    k.connect(s); s.connect(g); g.connect(cikis(yon));
    k.start(t, Math.random() * 1.4, sure + 0.02);
  }
  /* titreşimli uzun ses (koyun, inek, kurt…) */
  function titrek(t, bas, orta, bitis, sure, siddet, tur, suzgec, hiz, derinlik, yon) {
    const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
    o.type = tur;
    o.frequency.setValueAtTime(bas, t);
    o.frequency.linearRampToValueAtTime(orta, t + sure * 0.4);
    o.frequency.linearRampToValueAtTime(bitis, t + sure);
    l.frequency.value = hiz; lg.gain.value = derinlik; l.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(siddet, t + Math.min(0.12, sure / 4));
    g.gain.setValueAtTime(siddet, t + sure * 0.75);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    const f = ctx.createBiquadFilter(); f.type = suzgec[0]; f.frequency.value = suzgec[1]; f.Q.value = suzgec[2] || 1;
    o.connect(g); g.connect(f); f.connect(cikis(yon));
    o.start(t); l.start(t); o.stop(t + sure + 0.05); l.stop(t + sure + 0.05);
  }

  // ---------------------------------------------------------------- olaylar (her biri t anında bir kez)
  const OLAY = {
    kus(t) { const y = rast(-0.7, 0.7), ton = rast(2300, 3900), n = 2 + Math.floor(Math.random() * 4), serce = Math.random() < 0.5; for (let i = 0; i < n; i++) nota(t + i * rast(0.09, 0.15), ton * rast(0.95, 1.08), ton * (serce ? rast(1.25, 1.5) : rast(0.68, 0.82)), rast(0.05, 0.11), rast(0.022, 0.05), y); },
    circir(t) { const y = rast(-0.8, 0.8), ton = rast(4300, 4900); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) nota(t + i * 0.16 + j * 0.022, ton, ton * 0.99, 0.018, 0.012, y); },
    baykus(t) { const y = rast(-0.6, 0.6); nota(t, 430, 392, 0.32, 0.05, y); nota(t + 0.52, 395, 372, 0.55, 0.055, y); },
    marti(t) { const y = rast(-0.8, 0.8), n = secim(1, 2, 3); for (let i = 0; i < n; i++) { const a = t + i * 0.48; nota(a, rast(1000, 1150), rast(1700, 1900), 0.12, 0.03, y, 'sawtooth', ['bandpass', 1900, 3]); nota(a + 0.11, 1750, rast(900, 1050), 0.3, 0.034, y, 'sawtooth', ['bandpass', 1500, 3]); } },
    miyav(t) { titrek(t, 520, 720, 430, 0.62, 0.035, 'sawtooth', ['bandpass', 1150, 2.5], 6, 12, rast(-0.4, 0.4)); },
    havlama(t) { const y = rast(-0.7, 0.7); for (let i = 0; i < secim(1, 2, 3); i++) { const a = t + i * 0.3; nota(a, 330, 170, 0.14, 0.07, y, 'square', ['bandpass', 650, 1.4]); patlama(a, 0.1, 0.05, 'bandpass', 900, 1, y); } },
    horoz(t) { const y = rast(-0.7, 0.7); [[0, 560, 640, 0.14], [0.17, 760, 820, 0.14], [0.34, 900, 960, 0.26]].forEach(([d, a, b, s]) => nota(t + d, a, b, s, 0.03, y, 'sawtooth', ['bandpass', 1600, 2])); titrek(t + 0.63, 980, 880, 520, 0.72, 0.032, 'sawtooth', ['bandpass', 1500, 2], 14, 24, y); },
    mo(t) { titrek(t, 132, 150, 104, 1.35, 0.09, 'sawtooth', ['lowpass', 620, 0.8], 5, 4, rast(-0.5, 0.5)); },
    koyun(t) { titrek(t, 300, 340, 290, 0.62, 0.04, 'sawtooth', ['bandpass', 950, 1.6], 9, 28, rast(-0.7, 0.7)); },
    can(t) { const y = rast(-0.7, 0.7); for (let i = 0; i < secim(2, 3, 4); i++) { const a = t + i * rast(0.2, 0.42); nota(a, 1180, 1170, 0.42, 0.016, y, 'triangle'); nota(a, 1765, 1750, 0.3, 0.01, y); nota(a, 2630, 2610, 0.2, 0.007, y); } },
    kisneme(t) { titrek(t, 950, 1150, 420, 1.05, 0.028, 'sawtooth', ['bandpass', 1250, 1.4], 18, 90, rast(-0.7, 0.7)); },
    ordek(t) { const y = rast(-0.7, 0.7); for (let i = 0; i < secim(2, 3, 4); i++) nota(t + i * 0.17, 360, 260, 0.11, 0.04, y, 'square', ['bandpass', 1050, 2.2]); },
    guvercin(t) { const y = rast(-0.7, 0.7); [[0, 0.22], [0.3, 0.12], [0.46, 0.34]].forEach(([d, s]) => titrek(t + d, 410, 440, 380, s, 0.04, 'sine', ['lowpass', 900, 0.8], 24, 16, y)); },
    karga(t) { const y = rast(-0.8, 0.8); for (let i = 0; i < secim(2, 3); i++) { nota(t + i * 0.34, 620, 480, 0.2, 0.03, y, 'sawtooth', ['bandpass', 1350, 2.5]); patlama(t + i * 0.34, 0.18, 0.018, 'bandpass', 1500, 3, y); } },
    leylek(t) { const y = rast(-0.7, 0.7); for (let i = 0; i < 14; i++) patlama(t + i * 0.065, 0.025, 0.06, 'bandpass', 2300, 4, y); },
    uluma(t) { titrek(t, 300, 540, 330, 2.6, 0.04, 'sine', ['lowpass', 1200, 0.8], 5, 7, rast(-0.8, 0.8)); },
    sicrama(t) { const y = rast(-0.5, 0.5); patlama(t, 0.42, 0.09, 'bandpass', 600, 0.9, y, 2400); patlama(t + 0.3, 0.3, 0.05, 'bandpass', 2000, 1.2, y, 700); },
    kurbaga(t) { const y = rast(-0.8, 0.8), ton = rast(150, 230); for (let i = 0; i < secim(3, 4, 5); i++) nota(t + i * 0.07, ton, ton * 0.92, 0.045, 0.05, y, 'square', ['bandpass', 720, 3]); },
    fincan(t) { const y = rast(-0.5, 0.5), ton = rast(1900, 2400); nota(t, ton, ton * 0.995, 0.28, 0.022, y, 'triangle'); nota(t, ton * 1.58, ton * 1.57, 0.2, 0.012, y); if (Math.random() < 0.4) nota(t + 0.14, ton * 1.03, ton, 0.2, 0.014, y, 'triangle'); },
    tabak(t) { const y = rast(-0.5, 0.5); nota(t, 1420, 1400, 0.14, 0.02, y, 'triangle'); nota(t + 0.01, 2260, 2230, 0.1, 0.012, y); },
    sayfa(t) { patlama(t, rast(0.25, 0.45), 0.03, 'highpass', 2100, 0.6, rast(-0.4, 0.4), 4200); },
    saat(t) { patlama(t, 0.018, 0.045, 'bandpass', Math.floor(t) % 2 ? 3300 : 2600, 6, 0.35); },
    klavye(t) { let a = t; const y = rast(-0.6, 0.6); for (let i = 0; i < 4 + Math.floor(Math.random() * 12); i++) { patlama(a, 0.022, rast(0.02, 0.05), 'bandpass', rast(2400, 4200), 2.5, y); a += rast(0.06, 0.17); } },
    zil(t) { const y = rast(-0.8, 0.8); for (let i = 0; i < 2; i++) { nota(t + i * 0.2, 2210, 2200, 0.3, 0.014, y); nota(t + i * 0.2, 2790, 2780, 0.24, 0.01, y); } },
    cocuk(t) { const y = rast(-0.8, 0.8), ton = rast(620, 820); for (let i = 0; i < secim(3, 4, 5); i++) nota(t + i * 0.13, ton * (1.35 - i * 0.07), ton * (1.1 - i * 0.06), 0.09, 0.018, y, 'triangle', ['bandpass', 1500, 1]); },
    agackakan(t) { const y = rast(-0.8, 0.8); for (let i = 0; i < secim(8, 11, 14); i++) patlama(t + i * 0.055, 0.02, 0.09 - i * 0.004, 'bandpass', 920, 7, y); },
    dal(t) { patlama(t, 0.05, 0.08, 'bandpass', rast(1500, 2300), 3, rast(-0.8, 0.8)); },
    ari(t) { titrek(t, 196, 214, 188, rast(1.1, 2), 0.012, 'sawtooth', ['bandpass', 820, 1.2], 31, 14, rast(-0.9, 0.9)); },
    damla(t) { const y = rast(-0.6, 0.6); nota(t, rast(760, 980), rast(1500, 1900), 0.07, 0.025, y); },
    vapur(t) { [[176, 0.05], [221, 0.035]].forEach(([f, s]) => titrek(t, f, f, f * 0.985, 1.7, s, 'sawtooth', ['lowpass', 720, 0.7], 5, 1.5, -0.3)); },
    trenDudugu(t) { [[622, 0.022], [741, 0.018]].forEach(([f, s]) => titrek(t, f, f * 1.01, f * 0.97, 1.15, s, 'triangle', ['lowpass', 2400, 0.7], 6, 3, 0.2)); },
    tikirti(t) { [0, 0.11, 0.46, 0.57].forEach((d, i) => patlama(t + d, 0.07, i % 2 ? 0.11 : 0.16, 'lowpass', 520, 1, i < 2 ? -0.25 : 0.25)); },
    balon(t) { patlama(t, rast(1.1, 1.9), 0.09, 'bandpass', 420, 0.6, rast(-0.6, 0.6), 640); },
    kartal(t) { titrek(t, 2500, 2300, 1650, 0.8, 0.022, 'triangle', ['bandpass', 2200, 1.2], 22, 60, rast(-0.8, 0.8)); },
    gok(t) {
      const k = ctx.createBufferSource(); k.buffer = kahve;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 190;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.75, t + 0.18); g.gain.exponentialRampToValueAtTime(0.18, t + 1); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
      k.connect(f); f.connect(g); g.connect(cikis(rast(-0.5, 0.5))); k.start(t, rast(0, 1), 3.8);
    },
    tramvay(t) { for (let i = 0; i < 2; i++) { const a = t + i * 0.36; nota(a, 1052, 1048, 0.55, 0.03, -0.2, 'triangle'); nota(a, 1583, 1578, 0.4, 0.016, -0.2); } },
    citirti(t) { const y = rast(-0.3, 0.5); for (let i = 0; i < secim(1, 2, 3, 5); i++) patlama(t + rast(0, 0.35), rast(0.008, 0.03), rast(0.03, 0.13), 'bandpass', rast(1100, 4200), 2, y); },
  };

  // ---------------------------------------------------------------- yer → ortam
  const YER = {
    ev: [{ oda: 0.11 }, { saat: [1, 1], fincan: [10, 24], sayfa: [14, 32] }],
    mutfak: [{ oda: 0.08, cizirti: 0.035 }, { fincan: [4, 11], tabak: [6, 16] }],
    ofis: [{ oda: 0.13 }, { klavye: [1.4, 4.2], sayfa: [9, 22], fincan: [16, 36] }],
    toplanti: [{ oda: 0.11, ugultu: 0.03 }, { sayfa: [6, 14], klavye: [9, 20], fincan: [12, 26] }],
    kutuphane: [{ oda: 0.07 }, { sayfa: [5, 13], saat: [1, 1] }],
    carsi: [{ ugultu: 0.12, ruzgar: 0.04 }, { zil: [9, 22], tabak: [7, 18], guvercin: [12, 28] }],
    meydan: [{ ugultu: 0.07, ruzgar: 0.07 }, { guvercin: [3, 9], zil: [18, 40], cocuk: [14, 30] }],
    bahce: [{ ruzgar: 0.09 }, { kus: [2, 6], ari: [9, 22] }],
    park: [{ ruzgar: 0.11 }, { kus: [2.5, 7], cocuk: [13, 30] }],
    orman: [{ ruzgar: 0.13, su: 0.012 }, { kus: [1.4, 4], agackakan: [11, 26], dal: [9, 24] }],
    koy: [{ ruzgar: 0.09 }, { horoz: [15, 36], can: [6, 15], koyun: [11, 26], havlama: [20, 44], kus: [4, 11] }],
    gol: [{ su: 0.05, ruzgar: 0.06 }, { kus: [4, 11], ordek: [8, 20], damla: [3, 9] }],
    sahil: [{ dalga: 0.26, ruzgar: 0.1 }, { marti: [4.5, 13] }],
    plaj: [{ dalga: 0.28, ruzgar: 0.08 }, { marti: [6, 16], cocuk: [14, 32] }],
    vapur: [{ dalga: 0.15, motor: 0.07, ruzgar: 0.13 }, { marti: [3, 9], vapur: [24, 50] }],
    tren: [{ motor: 0.08, oda: 0.07 }, { tikirti: [1.15, 1.15], trenDudugu: [26, 55] }],
    dag: [{ ruzgar: 0.27 }, { kartal: [12, 30] }],
    kapadokya: [{ ruzgar: 0.14 }, { balon: [6, 15], kus: [7, 17] }],
    antik: [{ ruzgar: 0.15 }, { kus: [6, 16], guvercin: [12, 28] }],
  };
  const HAYVAN = { marti: ['marti', 4, 11], kedi: ['miyav', 9, 22], dog: ['havlama', 10, 26], kangal: ['havlama', 12, 28], kopekSiyah: ['havlama', 12, 28], horoz: ['horoz', 12, 30], inek: ['mo', 10, 24], koyun: ['koyun', 7, 18], Kurban: ['koyun', 9, 22], at: ['kisneme', 14, 34], ordek: ['ordek', 6, 16], kugu: ['sicrama', 14, 30], guvercin: ['guvercin', 4, 12], karga: ['karga', 9, 22], baykus: ['baykus', 9, 20], leylek: ['leylek', 11, 26], serce: ['kus', 2, 5], kirlangic: ['kus', 3, 8], wolf: ['uluma', 18, 40], oturankurt: ['uluma', 20, 44], yunus: ['sicrama', 7, 17], balik: ['damla', 5, 13] };
  const ESYA = { campfire: { ates: 1 }, stove: { ates: 1 }, tram: { olay: ['tramvay', 9, 20] }, teaStand: { olay: ['fincan', 4, 10] }, coffeeCorner: { olay: ['fincan', 4, 11] }, sofra: { olay: ['tabak', 5, 13] }, picnic: { olay: ['fincan', 7, 16] }, table: { olay: ['tabak', 14, 30] }, rain: { yagmur: 1 }, yagmur: { yagmur: 1 }, balloons: { olay: ['cocuk', 8, 18] }, kite: { olay: ['cocuk', 10, 24] }, desk: { olay: ['sayfa', 9, 22] }, books: { olay: ['sayfa', 8, 20] }, bookstall: { olay: ['sayfa', 7, 18] }, bakery: { olay: ['zil', 14, 30] }, busStop: { olay: ['zil', 16, 34] } };
  const KUS_OLAYLARI = new Set(['kus', 'ari', 'cocuk', 'agackakan', 'kartal']);

  /* o anki ortamdan sürekli katmanların düzeyi ve olay listesi */
  function profil(o) {
    const [katmanDuzeyi, olayListesi] = YER[o.set] || YER.park;
    const k = { ruzgar: 0, dalga: 0, su: 0, ugultu: 0, oda: 0, motor: 0, cizirti: 0, ates: 0, yagmur: 0, agustos: 0, ...katmanDuzeyi };
    const e = new Map(Object.entries(olayListesi).map(([ad, [a, b]]) => [ad, [a, b]]));
    const ekle = (ad, a, b) => { const x = e.get(ad); if (!x || a < x[0]) e.set(ad, [a, b]); };
    const kapali = !!o.indoor, gece = o.part === 'gece', aksam = o.part === 'aksam', kis = o.season === 'kis';
    for (const ad of o.hayvanlar || []) if (HAYVAN[ad]) ekle(...HAYVAN[ad]);
    for (const ad of o.esyalar || []) {
      const x = ESYA[ad];
      if (!x) continue;
      if (x.ates) { k.ates = 0.05; ekle('citirti', 0.18, 0.7); }
      if (x.yagmur && !kapali) k.yagmur = 0.06;
      if (x.olay) ekle(...x.olay);
    }
    if (!kapali) {
      const islak = o.wx === 'yagmur' || o.wx === 'firtina';
      if (islak) { k.yagmur = o.wx === 'firtina' ? 0.11 : 0.075; for (const ad of KUS_OLAYLARI) e.delete(ad); if (o.wx === 'firtina') ekle('gok', 8, 20); }
      if (gece) {
        for (const ad of KUS_OLAYLARI) e.delete(ad);
        for (const ad of ['horoz', 'guvercin', 'karga', 'marti']) { const x = e.get(ad); if (x) e.set(ad, [x[0] * 3, x[1] * 3]); }
        if (!islak && !kis) { ekle('circir', 0.9, 1.8); if (o.set === 'gol') ekle('kurbaga', 1.2, 3.4); }
        ekle('baykus', 15, 32);
        k.ugultu *= 0.35;
      } else if (aksam && !islak) {
        if (!kis) ekle('circir', 2.5, 6);
        const x = e.get('kus'); if (x) e.set('kus', [x[0] * 2.2, x[1] * 2.2]);
      } else if (o.part === 'safak' && !islak && e.has('kus')) e.set('kus', [1, 2.6]);
      if (kis) { e.delete('ari'); e.delete('circir'); e.delete('kurbaga'); const x = e.get('kus'); if (x) e.set('kus', [x[0] * 4, x[1] * 4]); k.ruzgar = Math.max(k.ruzgar * 1.35, 0.12); }
      if (o.season === 'yaz' && o.part === 'gun' && !islak && ['antik', 'orman', 'koy', 'bahce', 'kapadokya', 'plaj'].includes(o.set)) k.agustos = 0.012;
      if (o.wx === 'firtina') k.ruzgar = Math.max(k.ruzgar, 0.3);
    } else {
      k.ruzgar = Math.min(k.ruzgar, 0.04);
      if (o.wx === 'yagmur' || o.wx === 'firtina') k.yagmur = 0.014; // camdaki yağmur
    }
    return { k, e };
  }

  // ---------------------------------------------------------------- motor
  function kur() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    ana = ctx.createGain(); ana.gain.value = 0;
    olcer = ctx.createAnalyser(); olcer.fftSize = 2048;
    ana.connect(olcer); olcer.connect(ctx.destination);
    kahve = gurultu(5, true); beyaz = gurultu(2, false);
    const agustos = dongu(beyaz, 'bandpass', 5200, 14);
    const am = ctx.createOscillator(), amG = ctx.createGain(), titresim = ctx.createGain();
    am.frequency.value = 36; amG.gain.value = 0.6; titresim.gain.value = 0.5;
    am.connect(amG); amG.connect(titresim.gain);
    agustos.g.disconnect(); agustos.g.connect(titresim); titresim.connect(ana); am.start();
    katmanlar = {
      ruzgar: dongu(kahve, 'lowpass', 420), dalga: dongu(kahve, 'lowpass', 700), su: dongu(beyaz, 'bandpass', 1400, 1.4),
      ugultu: dongu(beyaz, 'bandpass', 520, 1.1), oda: dongu(kahve, 'lowpass', 150), motor: dongu(kahve, 'lowpass', 95),
      cizirti: dongu(beyaz, 'highpass', 4200), ates: dongu(kahve, 'bandpass', 380, 0.7), yagmur: dongu(beyaz, 'highpass', 2200),
      agustos,
    };
    return true;
  }
  /* sürekli katmanlar dalgalanır: rüzgâr eser, dalga kabarıp çekilir, uğultu konuşur gibi inip çıkar */
  let sira = { ruzgar: 0, dalga: 0, su: 0, ugultu: 0, cizirti: 0 };
  let hedef = null;
  function ayarKatman(ad, deger, hiz) { katmanlar[ad].g.gain.setTargetAtTime(deger, ctx.currentTime, hiz); }
  function tik() {
    if (!acik || !hedef) return;
    const t = ctx.currentTime, k = hedef.k;
    if (t >= sira.ruzgar) { ayarKatman('ruzgar', k.ruzgar * rast(0.6, 1.45), 1.3); katmanlar.ruzgar.s.frequency.setTargetAtTime(rast(260, ortam.season === 'kis' ? 780 : 560), t, 1.6); sira.ruzgar = t + rast(2.2, 4.8); }
    if (t >= sira.dalga) {
      const sure = rast(5.5, 9);
      if (k.dalga) { ayarKatman('dalga', k.dalga * rast(1.1, 1.5), 1.1); katmanlar.dalga.g.gain.setTargetAtTime(k.dalga * 0.28, t + sure * 0.45, 1.5); katmanlar.dalga.s.frequency.setTargetAtTime(rast(900, 1500), t, 0.9); katmanlar.dalga.s.frequency.setTargetAtTime(420, t + sure * 0.45, 1.3); }
      else ayarKatman('dalga', 0, 0.8);
      sira.dalga = t + sure;
    }
    if (t >= sira.su) { ayarKatman('su', k.su * rast(0.4, 1.6), 0.18); katmanlar.su.s.frequency.setTargetAtTime(rast(900, 2300), t, 0.2); sira.su = t + rast(0.25, 0.7); }
    if (t >= sira.ugultu) { ayarKatman('ugultu', k.ugultu * rast(0.45, 1.5), 0.14); katmanlar.ugultu.s.frequency.setTargetAtTime(rast(330, 900), t, 0.12); sira.ugultu = t + rast(0.18, 0.5); }
    if (t >= sira.cizirti) { ayarKatman('cizirti', k.cizirti * rast(0.35, 1.4), 0.08); sira.cizirti = t + rast(0.1, 0.35); }
    for (const o of olaylar) {
      if (t < o[3]) continue;
      OLAY[o[0]](t + 0.06);
      o[3] = t + rast(o[1], o[2]);
    }
  }
  function uygula() {
    if (!ctx) return;
    hedef = profil(ortam);
    for (const ad of ['oda', 'motor', 'ates', 'yagmur', 'agustos']) ayarKatman(ad, hedef.k[ad], 0.6);
    sira = { ruzgar: 0, dalga: 0, su: 0, ugultu: 0, cizirti: 0 };
    const t = ctx.currentTime;
    olaylar = [...hedef.e].map(([ad, [a, b]]) => [ad, a, b, t + (a === b ? 0.3 : rast(0.4, Math.min(b, a + 4)))]);
  }
  function ayarla(o) {
    if (o) ortam = { ...ortam, hayvanlar: [], esyalar: [], ...o };
    uygula();
  }
  function seviyeAyarla(hiz) { if (ctx && acik) ana.gain.setTargetAtTime(taban * kisma, ctx.currentTime, hiz); }
  /* anlatıcı konuşurken ortam sesi geri çekilir */
  function kis(deger) { kisma = deger; seviyeAyarla(0.25); }
  /* sahnedeki gencin her adımında (sahne.js) */
  function adim() {
    if (!acik || !ctx) return;
    const t = ctx.currentTime;
    const [tur, frekans, sure, siddet] = ortam.season === 'kis' && !ortam.indoor ? ['bandpass', 1300, 0.13, 0.17] : ortam.wx === 'yagmur' || ortam.wx === 'firtina' ? ['bandpass', 900, 0.12, 0.2] : ortam.season === 'sonbahar' && !ortam.indoor ? ['bandpass', 2400, 0.1, 0.12] : ['lowpass', 700, 0.07, 0.3];
    const k = ctx.createBufferSource(); k.buffer = beyaz;
    const s = ctx.createBiquadFilter(); s.type = tur; s.frequency.value = frekans * rast(0.85, 1.15); s.Q.value = 0.9;
    const g = ctx.createGain();
    g.gain.setValueAtTime(siddet * rast(0.8, 1.1), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + sure);
    k.connect(s); s.connect(g); g.connect(ana);
    k.start(t, rast(0, 1.5), sure + 0.02);
  }
  /* dokunuşla aynı anda çağrılmalı (tarayıcılar sesi ancak böyle başlatır). o.taban: genel düzey */
  function ac(o) {
    if (!ctx && !kur()) return false;
    if (ctx.state !== 'running') ctx.resume();
    acik = true;
    taban = o && o.taban ? o.taban : 0.9;
    kisma = 1;
    ayarla(o);
    seviyeAyarla(0.35);
    clearInterval(saat);
    saat = setInterval(tik, 120);
    tik();
    return true;
  }
  function kapat() {
    if (!acik) return;
    acik = false;
    clearInterval(saat);
    ana.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    setTimeout(() => { if (!acik && ctx) ctx.suspend(); }, 700);
  }
  /* deneme için: o anki ses düzeyi (RMS) ve etkin ortam */
  function seviye() {
    if (!olcer) return 0;
    const d = new Float32Array(olcer.fftSize);
    olcer.getFloatTimeDomainData(d);
    return Math.sqrt(d.reduce((t, x) => t + x * x, 0) / d.length);
  }
  const dene = (ad) => { if (ctx && OLAY[ad]) OLAY[ad](ctx.currentTime + 0.05); };
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !acik) return;
    if (document.visibilityState === 'hidden') ctx.suspend(); else ctx.resume();
  });
  return Object.freeze({ ac, kapat, ayarla, kis, adim, seviye, acikMi: () => acik, profil: (o) => { const p = profil({ ...ortam, hayvanlar: [], esyalar: [], ...o }); return { katman: p.k, olay: [...p.e.keys()] }; }, olaylar: Object.keys(OLAY), dene });
})();
