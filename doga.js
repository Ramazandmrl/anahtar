/* Anahtar · Doğa sesi: sahneyi ayrıca izlerken rüzgâr, gündüz kuşlar, gece cırcır böcekleri, yağmur ve adımlar.
   Ses dosyası yoktur; o an tarayıcıda üretilir. Yalnızca izleme penceresinde ve istenince çalar (müzik değildir). */
'use strict';
window.AnahtarDoga = (() => {
  let ctx = null, ana = null, olcer = null, ruzgar = null, ruzgarSuzgec = null, yagmur = null, kahve = null, beyaz = null;
  let acik = false, saat = null, sira = { esinti: 0, kus: 0, cir: 0, baykus: 0 };
  let ortam = { season: 'sonbahar', part: 'gun', wx: 'yok', indoor: false };
  const rast = (a, b) => a + Math.random() * (b - a);

  function gurultu(saniye, yumusak) {
    const n = Math.floor(ctx.sampleRate * saniye), t = ctx.createBuffer(1, n, ctx.sampleRate), d = t.getChannelData(0);
    let son = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (yumusak) { son = (son + 0.02 * w) / 1.02; d[i] = son * 3.4; } else d[i] = w; // yumuşak: rüzgârın uğultusu
    }
    return t;
  }
  function dongu(tampon, tur, frekans, kazanc) {
    const k = ctx.createBufferSource(); k.buffer = tampon; k.loop = true;
    const s = ctx.createBiquadFilter(); s.type = tur; s.frequency.value = frekans;
    const g = ctx.createGain(); g.gain.value = kazanc;
    k.connect(s); s.connect(g); g.connect(ana); k.start();
    return { g, s };
  }
  function kur() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    ana = ctx.createGain(); ana.gain.value = 0;
    olcer = ctx.createAnalyser(); olcer.fftSize = 2048;
    ana.connect(olcer); olcer.connect(ctx.destination);
    kahve = gurultu(5, true); beyaz = gurultu(2, false);
    const r = dongu(kahve, 'lowpass', 420, 0.2);
    ruzgar = r.g; ruzgarSuzgec = r.s;
    yagmur = dongu(beyaz, 'highpass', 2200, 0).g;
    return true;
  }
  /* tek ses: frekans kayar, ses yükselip söner */
  function nota(t, bas, bitis, sure, siddet, yon) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(bas, t);
    o.frequency.exponentialRampToValueAtTime(bitis, t + sure);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(siddet, t + Math.min(0.02, sure / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    o.connect(g);
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = yon; g.connect(p); p.connect(ana); } else g.connect(ana);
    o.start(t); o.stop(t + sure + 0.05);
  }
  function kus(t) {
    const yon = rast(-0.7, 0.7), ton = rast(2300, 3900), n = 2 + Math.floor(Math.random() * 4), serce = Math.random() < 0.5;
    for (let i = 0; i < n; i++) nota(t + i * rast(0.09, 0.15), ton * rast(0.95, 1.08), ton * (serce ? rast(1.25, 1.5) : rast(0.68, 0.82)), rast(0.05, 0.11), rast(0.025, 0.055), yon);
  }
  function cirCir(t) {
    const yon = rast(-0.8, 0.8), ton = rast(4300, 4900);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) nota(t + i * 0.16 + j * 0.022, ton, ton * 0.99, 0.018, 0.014, yon);
  }
  function baykus(t) {
    const yon = rast(-0.6, 0.6);
    nota(t, 430, 392, 0.32, 0.05, yon);
    nota(t + 0.52, 395, 372, 0.55, 0.055, yon);
  }
  function tik() {
    if (!acik) return;
    const t = ctx.currentTime, kapali = ortam.indoor, gece = ortam.part === 'gece', aksam = ortam.part === 'aksam';
    const islak = ortam.wx === 'yagmur' || ortam.wx === 'firtina';
    if (t >= sira.esinti) { // rüzgâr dalga dalga eser
      const taban = kapali ? 0.04 : ortam.wx === 'firtina' ? 0.34 : ortam.season === 'kis' ? 0.24 : 0.17;
      ruzgar.gain.setTargetAtTime(taban * rast(0.65, 1.4), t, 1.3);
      ruzgarSuzgec.frequency.setTargetAtTime(rast(280, ortam.season === 'kis' ? 760 : 560), t, 1.6);
      sira.esinti = t + rast(2.2, 4.8);
    }
    if (!kapali && !gece && !islak && ortam.season !== 'kis' && t >= sira.kus) { kus(t + 0.05); sira.kus = t + (ortam.part === 'safak' ? rast(1, 2.6) : aksam ? rast(5, 11) : rast(2.4, 6.5)); }
    if (!kapali && (gece || aksam) && !islak && ortam.season !== 'kis' && t >= sira.cir) { cirCir(t + 0.05); sira.cir = t + rast(0.9, 1.7); }
    if (!kapali && gece && t >= sira.baykus) { if (sira.baykus) baykus(t + 0.1); sira.baykus = t + rast(14, 30); }
  }
  function ayarla(o) {
    if (o) ortam = { ...ortam, ...o };
    if (!ctx) return;
    const islak = (ortam.wx === 'yagmur' || ortam.wx === 'firtina') && !ortam.indoor;
    yagmur.gain.setTargetAtTime(islak ? 0.07 : 0, ctx.currentTime, 0.6);
    sira.esinti = 0;
  }
  /* sahnedeki gencin her adımında (sahne.js) */
  function adim() {
    if (!acik || !ctx) return;
    const t = ctx.currentTime;
    const [tur, frekans, sure, siddet] = ortam.season === 'kis' ? ['bandpass', 1300, 0.13, 0.17] : ortam.wx === 'yagmur' || ortam.wx === 'firtina' ? ['bandpass', 900, 0.12, 0.2] : ortam.season === 'sonbahar' ? ['bandpass', 2400, 0.1, 0.12] : ['lowpass', 700, 0.07, 0.3];
    const k = ctx.createBufferSource(); k.buffer = beyaz;
    const s = ctx.createBiquadFilter(); s.type = tur; s.frequency.value = frekans * rast(0.85, 1.15); s.Q.value = 0.9;
    const g = ctx.createGain();
    g.gain.setValueAtTime(siddet * rast(0.8, 1.1), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + sure);
    k.connect(s); s.connect(g); g.connect(ana);
    k.start(t, rast(0, 1.5), sure + 0.02);
  }
  /* dokunuşla aynı anda çağrılmalı (tarayıcılar sesi ancak böyle başlatır) */
  function ac(o) {
    if (!ctx && !kur()) return false;
    if (ctx.state !== 'running') ctx.resume();
    acik = true;
    sira = { esinti: 0, kus: ctx.currentTime + 0.6, cir: ctx.currentTime + 0.3, baykus: 0 };
    ana.gain.setTargetAtTime(0.9, ctx.currentTime, 0.35);
    ayarla(o);
    clearInterval(saat);
    saat = setInterval(tik, 200);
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
  /* deneme için: o anki ses düzeyi (RMS) */
  function seviye() {
    if (!olcer) return 0;
    const d = new Float32Array(olcer.fftSize);
    olcer.getFloatTimeDomainData(d);
    return Math.sqrt(d.reduce((t, x) => t + x * x, 0) / d.length);
  }
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !acik) return;
    if (document.visibilityState === 'hidden') ctx.suspend(); else ctx.resume();
  });
  return Object.freeze({ ac, kapat, ayarla, adim, seviye, acikMi: () => acik });
})();
