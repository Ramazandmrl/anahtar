/*
 * Anahtar · Sesli Hikâyeler
 * Hikâyeler Ramazan'ın kendi sesiyle (ElevenLabs ses klonu, "yapay zekâ ile üretildi").
 * Her hikâye: sahne görselleri (yavaş kamera hareketiyle), anlatım, sese oturan altyazı, özgün şiir ve arka plan müziği.
 * Veri: sesli-veri.js (AnahtarSesliVeri). Dosyalar: sesli/ses, sesli/gorsel, sesli/kapak, sesli/muzik.
 * Müzik dosyası olmayan hikâyelerde müzik tarayıcıda (Web Audio) hikâyenin duygusuna göre üretilir.
 * Müzik Web Audio ile çalar; böylece iPhone'da da anlatım başlayınca kısılır.
 */
'use strict';
window.AnahtarSesli = (() => {
  const veri = () => window.AnahtarSesliVeri || [];
  const bul = (id) => veri().find((w) => w.id === id);
  const KOK = 'sesli/';
  const KAT_ACIK = {
    'Tarihî Şahsiyetler': 'Tarihe yön veren insanların iç dünyası',
    'Büyük Aşklar': 'Yüzyıllardır anlatılan sevdalar',
    'Roman Kahramanları': 'Unutulmaz karakterlerin hikâyeleri',
    'Şiirlerin Hikâyeleri': 'Şiirin arkasındaki duygu ve hikâye',
    'Şiirler': 'Sevilen şiirler, sakin bir sesle',
    'Özgün Kısa Hikâyeler': 'Bu kanal için yazılmış yeni hikâyeler',
    'Beyaz At’ın Yolu': 'Samuray Ren ile beyaz atı Haku’nun yolculukları',
    'Günlük Hikâyeler': 'Sıradan bir günün beş küçük anı',
    'Şambayat’ın Hikâyesi': 'Oğuz boylarından bugünkü beldeye',
  };
  const gorsel = (w, n) => `${KOK}gorsel/${w.id}-${n}.jpg`;
  const kapak = (w) => `${KOK}kapak/${w.id}.jpg`;
  const sure = (s) => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const dakika = (s) => Math.max(1, Math.round(s / 60));

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function dugme(cls, text, fn) {
    const b = el('button', cls, text);
    b.type = 'button';
    if (fn) b.addEventListener('click', fn);
    return b;
  }
  const svg = (yol, kutu = 24) => `<svg viewBox="0 0 ${kutu} ${kutu}" aria-hidden="true">${yol}</svg>`;
  const IK = {
    oynat: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>',
    dur: '<path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z" fill="currentColor"/>',
    geri: '<path d="M6 5v14M19 5 9 12l10 7z" fill="currentColor" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/>',
    ileri: '<path d="M18 5v14M5 5l10 7-10 7z" fill="currentColor" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/>',
    kapat: '<path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>',
    sonraki: '<path d="M4 6l7 6-7 6zM12 6l7 6-7 6z" fill="currentColor"/><path d="M21 6v12" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
    izgara: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" fill="currentColor"/>',
    liste: '<path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
    tam: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    muzik: '<path d="M9 18V6l10-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0ZM19 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0Z" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"/>',
    mikrofon: '<path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3ZM6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/>',
    kucuk: '<rect x="3" y="4" width="18" height="16" rx="2.500" fill="none" stroke="currentColor" stroke-width="2"/><rect x="11.500" y="11.500" width="7" height="5.500" rx="1.200" fill="currentColor"/>',
    carpi: '<path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/>',
    film: '<rect x="3" y="5" width="18" height="14" rx="2.500" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 9l5 3-5 3z" fill="currentColor"/>',
  };
  /* v64: küçük ekran tercihi; Tüm eserler sayfasındaki film penceresiyle ortaktır (izle.js), sekme kapanınca unutulur */
  const KUCUK = 'rade.kucuk';
  const kucukMu = () => { try { return sessionStorage.getItem(KUCUK) === '1'; } catch { return false; } };

  /* ---------------------------------------------------------------- yerel kayıt: kaldığın yer ve dinlenenler (yalnız bu cihazda) */
  const KALDI = 'anahtar.sesli.kaldi', DINLENDI = 'anahtar.sesli.dinlendi', MUZIK_ACIK = 'anahtar.sesli.muzik', GORUNUM = 'anahtar.sesli.gorunum';
  const oku = (k, v) => { try { const x = JSON.parse(localStorage.getItem(k)); return x === null ? v : x; } catch { return v; } };
  const yaz = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* yok say */ } };
  /* çalışmanın eklendiği gün (gg.aa.yyyy): tarihler izle-veri.js'te durur, izle.js okur; o dosyalar yoksa boş döner */
  const eklendi = (id) => (window.RadeIzle && window.RadeIzle.tarih ? window.RadeIzle.tarih(id) : '');
  const dinlendi = () => new Set(oku(DINLENDI, []));
  function dinlendiYaz(id) { const s = dinlendi(); s.add(id); yaz(DINLENDI, [...s]); }

  /* ---------------------------------------------------------------- müzik: kayıt (Wikimedia Commons) ya da tarayıcıda üretilen ezgi */
  const OLCEK = { hicaz: [0, 1, 4, 5, 7, 8, 10], ussak: [0, 1, 3, 5, 7, 8, 10], minor: [0, 2, 3, 5, 7, 8, 10], harmonik: [0, 2, 3, 5, 7, 8, 11], dorian: [0, 2, 3, 5, 7, 9, 10], major: [0, 2, 4, 5, 7, 9, 11] };
  const DUYGU = {
    hicaz: { olcek: 'hicaz', kok: 50, akor: [0, 3, 1, 0], vurus: 1.5, pad: 'triangle', parlak: 900, melodi: 'ney', yog: 0.5 },
    tasavvuf: { olcek: 'ussak', kok: 45, akor: [0, 6, 3, 0], vurus: 1.7, pad: 'triangle', parlak: 800, melodi: 'ney', yog: 0.45 },
    osmanliEpik: { olcek: 'hicaz', kok: 50, akor: [0, 3, 6, 0], vurus: 1.25, pad: 'sawtooth', parlak: 950, melodi: 'ney', yog: 0.4, nabiz: 'savas' },
    epik: { olcek: 'harmonik', kok: 45, akor: [0, 5, 3, 4], vurus: 1.2, pad: 'sawtooth', parlak: 1000, melodi: 'piyano', yog: 0.35, nabiz: 'savas' },
    huzun: { olcek: 'minor', kok: 45, akor: [0, 5, 2, 6], vurus: 1.45, pad: 'triangle', parlak: 850, melodi: 'piyano', yog: 0.55 },
    sicak: { olcek: 'major', kok: 48, akor: [0, 5, 3, 4], vurus: 1.5, pad: 'triangle', parlak: 900, melodi: 'piyano', yog: 0.5 },
    romantik: { olcek: 'minor', kok: 50, akor: [5, 3, 0, 4], vurus: 1.35, pad: 'sawtooth', parlak: 900, melodi: 'arp', yog: 0.55 },
    antik: { olcek: 'dorian', kok: 50, akor: [0, 6, 3, 0], vurus: 1.6, pad: 'triangle', parlak: 800, melodi: 'lir', yog: 0.45 },
    gerilim: { olcek: 'harmonik', kok: 40, akor: [0, 5, 0, 4], vurus: 1.3, pad: 'sawtooth', parlak: 600, melodi: 'piyano', yog: 0.25, nabiz: 'kalp' },
    dortnala: { olcek: 'harmonik', kok: 43, akor: [0, 5, 3, 4], vurus: 1.15, pad: 'sawtooth', parlak: 650, melodi: 'piyano', yog: 0.3, nabiz: 'dortnala', doku: 'ruzgar' },
    umut: { olcek: 'major', kok: 45, akor: [5, 3, 0, 4], vurus: 1.4, pad: 'triangle', parlak: 950, melodi: 'piyano', yog: 0.5 },
  };
  const HIKAYE_MUZIK = {
    'bulbul': { d: 'hicaz' }, 'sessiz-gemi': { d: 'hicaz', kok: 47, doku: 'deniz' }, 'su-kasidesi': { d: 'tasavvuf' }, 'yunus-emre': { d: 'tasavvuf', kok: 48 },
    'leyla-ile-mecnun': { d: 'hicaz', kok: 52, doku: 'ruzgar' }, 'sah-cihan-ve-mumtaz-mahal': { d: 'hicaz', kok: 52, melodi: 'arp' },
    'fatih-sultan-mehmet': { d: 'osmanliEpik' }, 'napolyon-bonapart': { d: 'epik' }, 'marcus-aurelius': { d: 'antik' }, 'sokrates': { d: 'antik', kok: 47 },
    'romeo-ve-juliet': { d: 'romantik' }, 'heloise-ve-abelard': { d: 'romantik', olcek: 'dorian', kok: 48, pad: 'triangle' }, 'tristan-ve-isolde': { d: 'romantik', kok: 45, doku: 'deniz' },
    'raif-efendi': { d: 'huzun', kok: 52 }, 'jean-valjean': { d: 'umut' }, 'anna-karenina': { d: 'huzun', kok: 47 }, 'heathcliff': { d: 'huzun', kok: 43, parlak: 650, doku: 'ruzgar' },
    'raskolnikov': { d: 'gerilim' }, 'anlatamiyorum': { d: 'huzun', kok: 50 }, 'erlkonig': { d: 'dortnala' }, 'son-mektup': { d: 'huzun', kok: 48 },
    'edmond-dantes': { d: 'epik', kok: 43, doku: 'deniz' }, 'don-kisot': { d: 'umut', kok: 47, melodi: 'arp' }, 'sydney-carton': { d: 'huzun', kok: 43 }, 'jane-eyre': { d: 'romantik', kok: 48, doku: 'ruzgar' }, 'muhsin-celebi': { d: 'osmanliEpik', kok: 48 },
    'siir-askin-aldi-benden-beni': { d: 'tasavvuf', kok: 47 }, 'siir-elif': { d: 'huzun', kok: 50, melodi: 'arp' }, 'siir-otme-bulbul': { d: 'hicaz', kok: 48 }, 'siir-avsar-elleri': { d: 'osmanliEpik', kok: 45 }, 'siir-beni-candan-usandirdi': { d: 'hicaz', kok: 52 },
    'siir-canakkale-sehitlerine': { d: 'epik', kok: 43 }, 'siir-merdiven': { d: 'huzun', kok: 47 }, 'siir-istanbulu-dinliyorum': { d: 'sicak', kok: 45, doku: 'deniz' }, 'siir-benden-selam-olsun': { d: 'dortnala', kok: 45 }, 'siir-gel-gor-beni': { d: 'tasavvuf', kok: 50, doku: 'ruzgar' }, 'siir-vara-vara-vardim': { d: 'huzun', kok: 48, doku: 'ruzgar' },
    'istasyondaki-adam': { d: 'huzun' }, 'bir-babanin-sessizligi': { d: 'sicak' }, 'eski-bir-fotograf': { d: 'huzun', kok: 50, melodi: 'kutu' }, 'sonbaharda-bir-aksam': { d: 'huzun', kok: 45 },
  };
  const MZ = (() => {
    let ctx = null, cikis, yank, gurultu, bus = null, P = null, zam = null, sonraki = 0, vn = 0, an = 0, adim = 4, neyBitis = 0, faz = 'giris', bas = false;
    let kayit = null, kayitKaynak = null, surekli = [], nesil = 0;
    let acik = oku(MUZIK_ACIK, true) !== false;
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    function kur() {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try { ctx = new AC(); } catch { return false; }
      cikis = ctx.createGain(); cikis.gain.value = 0.9;
      const k = ctx.createDynamicsCompressor(); k.threshold.value = -20; k.ratio.value = 3; cikis.connect(k); k.connect(ctx.destination);
      const L = ctx.sampleRate * 5, ir = ctx.createBuffer(2, L, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < L; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 2.4); }
      yank = ctx.createConvolver(); yank.buffer = ir;
      const yg = ctx.createGain(); yg.gain.value = 0.75; yank.connect(yg); yg.connect(cikis);
      gurultu = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
      const n = gurultu.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
      return true;
    }
    function yeniBus() { const g = ctx.createGain(); g.gain.value = 0; const k = ctx.createGain(); k.gain.value = 0.55; const y = ctx.createGain(); y.gain.value = 0.6; g.connect(k); k.connect(cikis); g.connect(y); y.connect(yank); return g; }
    /* düzeyler: üretilen ezgi ve kayıt (kayıtlar -24 LUFS'e, anlatım -18 LUFS'e eşitlendi) */
    const SEV = { giris: 0.6, anlatim: 0.36, siir: 0.55, son: 0.45 };
    const KAYIT_SEV = { giris: 1, anlatim: 0.42, siir: 0.55, son: 0.9 };
    function seviye() {
      if (!ctx) return;
      if (bus) { let v = acik && !kayit ? SEV[faz] || 0.36 : 0; if (bas && faz === 'anlatim') v *= 0.55; bus.gain.setTargetAtTime(v, ctx.currentTime, 1.2); }
      if (kayit) kayit.gain.setTargetAtTime(acik ? KAYIT_SEV[faz] || 0.42 : 0, ctx.currentTime, 0.9);
    }
    function osc(tip, f, t, bit, hedef) { const o = ctx.createOscillator(); o.type = tip; o.frequency.value = f; o.connect(hedef); o.start(t); o.stop(bit); return o; }
    function pad(notalar, t, sure_) {
      notalar.forEach((m, i) => {
        const g = ctx.createGain(), f = ctx.createBiquadFilter();
        f.type = 'lowpass'; f.frequency.value = P.parlak * (i === notalar.length - 1 ? 0.6 : 1); f.Q.value = 0.5; f.connect(g); g.connect(bus);
        [-7, 7].forEach((dt) => { const o = osc(P.pad, hz(m), t, t + sure_ + 6, f); o.detune.value = dt; });
        const tepe = (P.pad === 'sawtooth' ? 0.016 : 0.032) * (i === notalar.length - 1 ? 1.3 : 1);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(tepe, t + 2.8); g.gain.setValueAtTime(tepe, t + Math.max(2.8, sure_ - 0.5)); g.gain.linearRampToValueAtTime(0, t + sure_ + 5);
      });
    }
    function tel(m, t, v, tur) {
      const g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass';
      const parlak = tur === 'kutu' ? 5200 : tur === 'arp' ? 4200 : tur === 'lir' ? 3400 : 3000, uz = tur === 'kutu' ? 2 : tur === 'lir' ? 1.7 : tur === 'arp' ? 2.6 : 3.4;
      f.frequency.setValueAtTime(parlak, t); f.frequency.exponentialRampToValueAtTime(600, t + uz * 0.6); f.connect(g); g.connect(bus);
      const m2 = tur === 'kutu' ? m + 12 : m;
      osc(tur === 'kutu' ? 'sine' : 'triangle', hz(m2), t, t + uz + 0.1, f);
      const g2 = ctx.createGain(); g2.gain.value = tur === 'kutu' ? 0.5 : 0.28; g2.connect(f); osc('sine', hz(m2 + 12), t, t + uz + 0.1, g2);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(v * 0.3, t + 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + uz);
    }
    function ney(m, t, sure_, v) {
      const g = ctx.createGain(); g.connect(bus); const f0 = hz(m);
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f0 * 0.97, t); o.frequency.linearRampToValueAtTime(f0, t + 0.3); o.connect(g); o.start(t); o.stop(t + sure_ + 1.2);
      const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 4.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f0 * 0.007, t + Math.min(1, sure_ * 0.5)); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + sure_ + 1.2);
      const h = ctx.createGain(); h.gain.value = 0.1; h.connect(g); osc('triangle', f0 * 2, t, t + sure_ + 1.2, h);
      const n = ctx.createBufferSource(); n.buffer = gurultu; n.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f0 * 1.5; bp.Q.value = 1.5;
      const ng = ctx.createGain(); ng.gain.value = 0.22; n.connect(bp); bp.connect(ng); ng.connect(g); n.start(t, Math.random() * 2); n.stop(t + sure_ + 1.2);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.4); g.gain.setValueAtTime(v * 0.9, t + Math.max(0.4, sure_ - 0.2)); g.gain.linearRampToValueAtTime(0, t + sure_ + 1);
    }
    function vur(t, v, f = 70) {
      const g = ctx.createGain(), o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(f * 1.4, t); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.3); o.connect(g); g.connect(bus);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8); o.start(t); o.stop(t + 0.85);
    }
    function surekliKur() {
      const t = ctx.currentTime + 0.1, dr = ctx.createGain(); dr.gain.value = 0.03; dr.connect(bus);
      surekli.push(osc('sine', hz(P.kok - 12), t, t + 36000, dr), osc('sine', hz(P.kok - 5), t, t + 36000, dr));
      if (P.doku) {
        const n = ctx.createBufferSource(); n.buffer = gurultu; n.loop = true;
        const f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
        if (P.doku === 'deniz') { f.type = 'lowpass'; f.frequency.value = 520; g.gain.value = 0.05; l.frequency.value = 0.11; lg.gain.value = 0.045; lg.connect(g.gain); }
        else { f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 0.9; g.gain.value = 0.035; l.frequency.value = 0.07; lg.gain.value = 240; lg.connect(f.frequency); }
        l.connect(lg); n.connect(f); f.connect(g); g.connect(bus); n.start(t); l.start(t); surekli.push(n, l);
      }
    }
    const akorNota = (d) => { const o = OLCEK[P.olcek], n = o.length; return [d, d + 2, d + 4].map((x) => P.kok + o[x % n] + 12 * Math.floor(x / n)); };
    const nota = (a) => { const o = OLCEK[P.olcek], n = o.length; return P.kok + 12 + o[((a % n) + n) % n] + 12 * Math.floor(a / n); };
    function planla() {
      if (!ctx || !bus || !P || kayit || ctx.state !== 'running') return;
      const ufuk = ctx.currentTime + 1.8;
      if (sonraki < ctx.currentTime) sonraki = ctx.currentTime + 0.05;
      while (sonraki < ufuk) {
        const t = sonraki, b = vn, v = P.vurus, d = P.akor[an % P.akor.length];
        if (b % 8 === 0) { const n = akorNota(P.akor[an % P.akor.length]); an++; pad(n.concat([n[0] - 12]), t, v * 8); }
        const carpan = faz === 'siir' ? 1 : faz === 'anlatim' ? 0.6 : faz === 'son' ? 0.35 : 0.5, p = P.yog * carpan;
        if (P.melodi === 'ney') {
          if (t >= neyBitis && b % 2 === 0 && Math.random() < p * 0.9) {
            adim = Math.max(0, Math.min(9, adim + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
            const s = v * (2 + Math.floor(Math.random() * 2)); ney(nota(adim), t, s, 0.07); neyBitis = t + s + v;
          }
        } else if (Math.random() < p) {
          adim = Math.max(0, Math.min(10, adim + [-2, -1, -1, 0, 1, 1, 2, 3][Math.floor(Math.random() * 8)]));
          let a = adim;
          if (b % 4 === 0) { const c = [d, d + 2, d + 4, d + 7]; a = c.reduce((x, y) => (Math.abs(y - adim) < Math.abs(x - adim) ? y : x)); adim = a; }
          tel(nota(a), t, 0.075 + Math.random() * 0.03, P.melodi);
          if (Math.random() < 0.25 * carpan) tel(nota(a + (Math.random() < 0.5 ? 2 : -1)), t + v / 2, 0.05, P.melodi);
        }
        if (P.nabiz && faz !== 'son') {
          if (P.nabiz === 'kalp' && b % 4 === 0) { vur(t, 0.3, 55); vur(t + 0.28, 0.2, 55); }
          else if (P.nabiz === 'savas') { if (b % 4 === 0) vur(t, 0.34, 58); if (b % 8 === 6) vur(t, 0.2, 62); }
          else if (P.nabiz === 'dortnala' && Math.floor(b / 8) % 2 === 0) { vur(t, 0.2, 80); vur(t + v / 3, 0.12, 80); vur(t + (2 * v) / 3, 0.16, 80); }
        }
        sonraki += v; vn++;
      }
    }
    function bitir() {
      nesil++;
      clearInterval(zam); zam = null;
      if (!ctx) return;
      const simdi = ctx.currentTime, calis = ctx.state === 'running';
      for (const [g, dugum] of [[bus, null], [kayit, kayitKaynak]]) {
        if (!g) continue;
        g.gain.cancelScheduledValues(simdi); g.gain.setTargetAtTime(0, simdi, 0.5);
        const s = g === bus ? surekli : [dugum];
        setTimeout(() => { s.forEach((n) => { try { n.stop(); } catch { /* yok say */ } }); try { g.disconnect(); } catch { /* yok say */ } }, calis ? 3500 : 0);
      }
      bus = null; surekli = []; P = null; kayit = null; kayitKaynak = null;
    }
    const tampon = new Map(); // id → çözülmüş müzik (bir oturumda yeniden indirilmez)
    async function kayitYukle(w, benim) {
      try {
        let b = tampon.get(w.id);
        if (!b) {
          const r = await fetch(`${KOK}muzik/${w.id}.mp3`);
          if (!r.ok) throw new Error(String(r.status));
          const ham = await r.arrayBuffer();
          b = await new Promise((tamam, hata) => ctx.decodeAudioData(ham, tamam, hata));
          tampon.clear(); tampon.set(w.id, b);
        }
        if (benim !== nesil || !ctx) return;
        const g = ctx.createGain(); g.gain.value = 0; g.connect(cikis);
        const k = ctx.createBufferSource(); k.buffer = b; k.connect(g); k.start();
        kayit = g; kayitKaynak = k;
        seviye();
      } catch { /* kayıt gelmezse üretilen ezgi sürer */ }
    }
    return {
      /* oynatıcıdaki ilk dokunuşta çağrılır: tarayıcı sesi ancak kullanıcı dokununca açar */
      baslat(w) {
        if (!kur()) return;
        bitir();
        const benim = nesil;
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        const h = HIKAYE_MUZIK[w.id] || { d: 'huzun' };
        P = Object.assign({}, DUYGU[h.d] || DUYGU.huzun, h);
        faz = 'giris'; bas = false;
        if (w.muzik) kayitYukle(w, benim);
        else { bus = yeniBus(); sonraki = ctx.currentTime + 0.2; vn = 0; an = 0; adim = 4; neyBitis = 0; surekliKur(); zam = setInterval(planla, 200); planla(); }
        seviye();
      },
      faz(f) { if (f !== faz) { faz = f; seviye(); } },
      bastir(b) { if (b !== bas) { bas = b; seviye(); } },
      duraklat() { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); },
      devam() { if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); },
      bitir,
      ac(b) { acik = b; yaz(MUZIK_ACIK, b); seviye(); },
      get acik() { return acik; },
      durum() { return { ctx: ctx && ctx.state, kayit: !!kayit, ezgi: !!bus, faz, acik }; },
    };
  })();

  /* ---------------------------------------------------------------- oynatıcı */
  let O = null; // açık oynatıcının durumu
  const R = {}; // oynatıcının ögeleri

  /* bölümler: aynı sahnede süren anlatım ya da şiir (ilerleme çubuğundaki çentikler) */
  function bolumler(w) {
    const L = [];
    w.k.forEach((c, i) => {
      const faz = c[1] === 's' || c[1] === 'd' ? 'siir' : 'anlatim';
      const s = L[L.length - 1];
      // asıl şiirlerde (Şiirler bölümü) görsel şiir boyunca da değişir; hikâyelerin özgün şiiri tek bölümdür
      if (!s || s.faz !== faz || ((faz === 'anlatim' || w.asil) && s.sahne !== c[2])) L.push({ bas: c[0], i, sahne: c[2], faz });
    });
    return L;
  }
  const etiket = (w, b) => (b.faz === 'siir' ? `${w.asil ? 'Şiir' : 'Özgün şiir'}: ${w.siir}` : `Sahne ${b.sahne + 1}: ${w.sahne[b.sahne]}`);
  function ipucu(t) { // t anındaki altyazı satırının sırası
    const k = O.w.k;
    let a = 0, b = k.length - 1;
    if (t < k[0][0]) return 0;
    while (a < b) { const m = (a + b + 1) >> 1; if (k[m][0] <= t) a = m; else b = m - 1; }
    return a;
  }

  function oynaticiKur() {
    if (R.kok) return;
    const kok = el('div', 'sh-oyn');
    kok.hidden = true;
    kok.setAttribute('role', 'dialog');
    kok.setAttribute('aria-modal', 'true');
    kok.setAttribute('aria-label', 'Sesli hikâye');
    const perde = el('div', 'sh-perde');
    perde.append(el('img'), el('img'));
    perde.querySelectorAll('img').forEach((i) => { i.alt = ''; i.decoding = 'async'; });
    const arka = el('div', 'sh-arka'); // dik ekranda görselin çevresini dolduran bulanık zemin
    arka.append(el('img'), el('img'));
    arka.querySelectorAll('img').forEach((i) => { i.alt = ''; });
    const ust = el('div', 'sh-ust');
    const kapat = dugme('sh-d sh-kapat', '', () => geriDon());
    kapat.innerHTML = svg(IK.kapat); kapat.setAttribute('aria-label', 'Kapat');
    const baslik = el('div', 'sh-ust-t');
    baslik.append(el('small'), el('b'));
    const tam = dugme('sh-d sh-tam', '', tamEkran);
    tam.innerHTML = svg(IK.tam); tam.setAttribute('aria-label', 'Tam ekran');
    const kb = dugme('sh-d sh-kb', '', () => kucult(!R.kok.classList.contains('kucuk'))); // v64: küçük ekranda oynat / büyüt
    kb.innerHTML = svg(IK.kucuk); kb.setAttribute('aria-label', 'Küçük ekranda oynat');
    const sonr = dugme('sh-sonr', 'Sonraki', () => gecY(1)); // sıradaki hikâyeye (Tüm eserler sırasında filme de) geçer
    sonr.insertAdjacentHTML('beforeend', svg(IK.sonraki));
    const onc = dugme('sh-sonr sh-onc', '', () => gecY(-1)); // v63: önceki hikâyeye döner
    onc.innerHTML = svg(IK.sonraki);
    onc.appendChild(el('span', '', 'Önceki'));
    ust.append(kapat, baslik, onc, sonr, kb, tam);
    const kart = el('div', 'sh-kart');
    kart.setAttribute('aria-live', 'polite');
    const alt = el('p', 'sh-alt');
    alt.appendChild(el('span'));
    const kontrol = el('div', 'sh-kontrol');
    const cubuk = el('div', 'sh-cubuk');
    const cizgi = el('input', 'sh-ilerle');
    cizgi.type = 'range'; cizgi.min = '0'; cizgi.max = '1000'; cizgi.value = '0'; cizgi.step = '1';
    cizgi.setAttribute('aria-label', 'Hikâyede ilerle');
    cizgi.addEventListener('input', () => { if (!O || !O.au.duration) return; atla((cizgi.value / 1000) * O.au.duration); });
    const centik = el('div', 'sh-centik');
    cubuk.append(centik, cizgi);
    const sira = el('div', 'sh-sira');
    const zaman = el('span', 'sh-zaman', '0:00');
    const geri = dugme('sh-d sh-atla', '', () => bolumAtla(-1));
    geri.innerHTML = svg(IK.geri); geri.setAttribute('aria-label', 'Önceki sahne');
    const oyn = dugme('sh-d sh-oynat', '', () => oynat(O && O.au.paused));
    oyn.innerHTML = svg(IK.oynat); oyn.setAttribute('aria-label', 'Oynat');
    const ileri = dugme('sh-d sh-atla', '', () => bolumAtla(1));
    ileri.innerHTML = svg(IK.ileri); ileri.setAttribute('aria-label', 'Sonraki sahne');
    const hiz = dugme('sh-d sh-hiz', '1×', () => {
      const H = [1, 1.15, 1.3, 0.85], s = (H.indexOf(O.hiz) + 1) % H.length;
      O.hiz = R.hizDeger = H[s]; O.au.playbackRate = O.hiz; hiz.textContent = `${String(O.hiz).replace('.', ',')}×`;
    });
    hiz.setAttribute('aria-label', 'Anlatım hızı');
    const mz = dugme('sh-d sh-mz', '', () => { MZ.ac(!MZ.acik); mz.setAttribute('aria-pressed', String(MZ.acik)); });
    mz.innerHTML = svg(IK.muzik); mz.setAttribute('aria-label', 'Arka plan müziği');
    const toplam = el('span', 'sh-zaman sh-toplam', '0:00');
    sira.append(zaman, geri, oyn, ileri, toplam);
    const yan = el('div', 'sh-yan');
    yan.append(hiz, mz);
    const sahne = el('p', 'sh-sahne');
    kontrol.append(sahne, cubuk, sira, yan);
    kok.append(arka, perde, el('div', 'sh-golge'), ust, kart, alt, kontrol);
    document.body.appendChild(kok);
    const au = new Audio();
    au.preload = 'auto';
    /* olaylar yalnız açık hikâyeye işler (O, ögenin şu an çaldığı hikâyedir) */
    const benim = () => O && O.au === au && au.src.endsWith(`/${O.w.id}.mp3`);
    au.addEventListener('play', () => { if (!benim()) return; simge(); cancelAnimationFrame(O.raf); dongu(); });
    au.addEventListener('pause', () => { if (!benim()) return; simge(); kaldiKaydet(); });
    au.addEventListener('timeupdate', () => { if (!benim()) return; ciz(); if (Math.floor(au.currentTime) % 5 === 0) kaldiKaydet(); });
    au.addEventListener('loadedmetadata', () => { if (!benim()) return; R.toplam.textContent = sure(au.duration); if (O.baslaT > 0) { atla(O.baslaT); O.baslaT = 0; } });
    au.addEventListener('ended', () => { if (!benim()) return; simge(); dinlendiYaz(O.w.id); yaz(KALDI, null); kunye(); });
    au.addEventListener('error', () => { if (!benim()) return; altyazi('Anlatım yüklenemedi. İnternet bağlantısını kontrol edin.'); });
    Object.assign(R, { kok, perde, arka, ust, tam, kb, kapatB: kapat, sonr, onc, kontrol, baslik, kart, alt, cizgi, centik, zaman, toplam, oyn, mz, sahne, hiz, au });

    /* dokunulmadıkça düğmeler sönükleşir; ekrana dokununca geri gelir */
    const uyan = () => { kok.classList.remove('sakin'); clearTimeout(R.sakinT); R.sakinT = setTimeout(() => { if (O && !O.au.paused) kok.classList.add('sakin'); }, 3500); };
    R.uyan = uyan;
    kok.addEventListener('pointermove', uyan);
    kok.addEventListener('pointerdown', uyan);
    perde.addEventListener('click', () => { if (O && !O.son) oynat(O.au.paused); });
    kok.addEventListener('keydown', (e) => {
      if (!O) return;
      if (e.key === 'Escape') { e.preventDefault(); geriDon(); }
      else if (e.target.closest('button, input')) return;
      else if (e.key === ' ' || e.key === 'k') { e.preventDefault(); oynat(O.au.paused); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); atla(O.au.currentTime + 5); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); atla(O.au.currentTime - 5); }
      uyan();
    });
  }

  /* Dik ekran: sahnenin tamamı görünür (kesilmez); üstü ve altı aynı sahnenin bulanık haliyle dolar, altyazı görselin altına gelir.
     Görselin yeri burada hesaplanır; ekran dönünce ya da tam ekrana geçince yeniden çağrılır. */
  function yerlestir() {
    if (R.kok.classList.contains('kucuk')) { R.kok.classList.remove('dikey'); return; } // küçük ekranda sahne pencereyi doldurur
    const en = R.kok.clientWidth, boy = R.kok.clientHeight, g = (en * 9) / 16;
    const dik = en < boy && boy - g >= 300; // üstte başlık, altta altyazı ve düğmeler için yer
    R.kok.classList.toggle('dikey', dik);
    if (!dik) return;
    const kh = R.kontrol.offsetHeight, yazi = en > 520 ? 300 : 206; // altta altyazı, hikâye adı ve şiir için kalacak yer
    const ust = Math.round(Math.max(R.ust.offsetHeight + 4, Math.min(boy * 0.3, boy - g - kh - yazi)));
    R.kok.style.setProperty('--k-boy', `${kh}px`);
    R.kok.style.setProperty('--g-ust', `${ust}px`);
    R.kok.style.setProperty('--g-alt', `${Math.round(ust + g)}px`);
  }
  window.addEventListener('resize', () => { if (!O) return; if (window.innerWidth > window.innerHeight) yanCevir(false); else yerlestir(); });
  function perdeDegis(src, v, sn) {
    const L = R.perde.querySelectorAll('img'), A = R.arka.querySelectorAll('img'), ak = Number(R.perde.dataset.k || 0), yeni = L[ak ^ 1], eski = L[ak];
    yeni.onload = () => {
      yeni.classList.remove('kb0', 'kb1', 'kb2', 'kb3');
      yeni.style.setProperty('--sure', `${sn.toFixed(1)}s`);
      A[ak ^ 1].src = src;
      void yeni.offsetWidth;
      yeni.classList.add(`kb${v}`, 'gorun');
      eski.classList.remove('gorun');
      A[ak ^ 1].classList.add('gorun');
      A[ak].classList.remove('gorun');
      R.perde.dataset.k = String(ak ^ 1);
    };
    yeni.src = src;
  }
  /* m: düz altyazı metni ya da şiir şeridinin satırları [[metin, sınıf], …]. Şiir, görselin üstüne kart açmaz: altta dar bir şeritte en çok iki dize durur. */
  function altyazi(m, sinif = '') {
    const S = Array.isArray(m) ? m : m ? [[m, '']] : [], iz = `${sinif}|${S.map((x) => x[0]).join('\n')}`;
    if (R.alt.dataset.m === iz) return;
    R.alt.dataset.m = iz;
    const t = (R.altTok = (R.altTok || 0) + 1);
    const yaz = () => {
      if (t !== R.altTok) return;
      R.alt.className = `sh-alt${sinif ? ' ' + sinif : ''}${S.length ? ' gorun' : ''}`;
      R.alt.replaceChildren(...(S.length ? S : [['', '']]).map(([y, c]) => el('span', c, y)));
    };
    if (sinif && S.length && R.alt.classList.contains(sinif) && R.alt.classList.contains('gorun')) { yaz(); return; } // şiir şeridi açıkken dize sönmeden değişir
    R.alt.classList.remove('gorun');
    setTimeout(yaz, S.length ? 180 : 0);
  }
  function kartGoster(sinif, ...ic) {
    R.kart.className = `sh-kart ${sinif} gorun`;
    R.kart.replaceChildren(...ic);
  }
  /* zamanın gerektirdiği sahne, altyazı ve kart */
  function ciz(zorla) {
    if (!O) return;
    const w = O.w, t = O.au.currentTime, d = O.au.duration || w.sure;
    if (document.activeElement !== R.cizgi) R.cizgi.value = String(Math.round((t / d) * 1000));
    R.zaman.textContent = sure(t);
    if (O.son) return;
    const i = ipucu(t), c = w.k[i];
    if (i === O.i && !zorla) return;
    O.i = i;
    const tur = c[1];
    /* sahne görseli: sahne değişince yavaş geçiş */
    const b = O.B.findIndex((x, j) => i >= x.i && (j === O.B.length - 1 || i < O.B[j + 1].i));
    if (b !== O.b || zorla) {
      O.b = b;
      const bol = O.B[b], son = b + 1 < O.B.length ? O.B[b + 1].bas : d;
      if (bol.sahne !== O.sahne || zorla) {
        O.sahne = bol.sahne;
        perdeDegis(gorsel(w, bol.sahne + 1), (bol.sahne + b) % 4, Math.max(8, son - t + 4));
        if (bol.sahne + 1 < w.sahne.length) { const on = new Image(); on.src = gorsel(w, bol.sahne + 2); }
      }
      R.sahne.textContent = etiket(w, bol);
    }
    MZ.faz(tur === 'b' ? 'giris' : tur === 'c' ? 'anlatim' : 'siir');
    if (tur === 'b' && w.asil) { // şiirde açılış da alttaki şeritte: görselin üstü boş kalır
      R.kart.classList.remove('gorun');
      altyazi([[`Şiir · ${w.kim}`, 'kat'], [w.baslik, 'ad'], ['Ramazan Demirel okuyor', 'eski']], 'dize');
    } else if (tur === 'b') {
      altyazi('');
      const ic = [el('div', 'sh-k-kat', w.kat), el('h2', '', w.baslik), el('p', 'sh-k-alt', w.alt)];
      const sun = el('div', 'sh-k-sun');
      sun.innerHTML = svg(IK.mikrofon);
      sun.appendChild(el('span', '', 'Ramazan Demirel anlatıyor'));
      kartGoster('acilis', ...ic, sun);
    } else if (tur === 'c') {
      R.kart.classList.remove('gorun');
      altyazi(c[3]);
    } else if (tur === 's') {
      R.kart.classList.remove('gorun');
      altyazi([[w.asil ? `Şiir · ${w.kim}` : 'Özgün şiir · bu hikâye için yazıldı', 'kat'], [c[3], 'ad']], 'dize');
    } else if (tur === 'd') {
      R.kart.classList.remove('gorun');
      let n = 0; // dizenin kıtadaki sırası: çift sıradaki dize, bir önceki dizeyle birlikte görünür
      for (let j = i - 1; j >= 0 && w.k[j][1] === 'd' && w.k[j][4] === c[4]; j--) n++;
      altyazi(n % 2 ? [[w.k[i - 1][3], 'eski'], [c[3], 'yeni']] : [[c[3], 'yeni']], 'dize');
    }
  }
  function kunye() {
    const w = O.w;
    O.son = true;
    altyazi('');
    MZ.faz('son');
    R.sahne.textContent = 'Künye';
    const dl = el('dl');
    const satir = (dt, dd, cls) => { const d = el('div'); d.append(el('dt', '', dt), el('dd', cls || '', dd)); dl.appendChild(d); };
    if (w.kim) satir(w.kimTur, w.kim);
    if (w.asil) satir('Sunuş', 'Ramazan Demirel');
    else satir(w.ozgun ? 'Hikâye ve uyarlama' : 'Hikâye, araştırma ve uyarlama', 'Ramazan Demirel');
    if (w.siir && !w.asil) satir('Özgün şiir', w.siir);
    satir('Anlatım', 'Ramazan Demirel · kendi ses klonu (ElevenLabs), yapay zekâ ile üretildi', 'kucuk');
    if (w.muzik) satir('Müzik', `${w.muzik.eser}${w.muzik.icra ? ' · ' + w.muzik.icra : ''}`, 'kucuk');
    else satir('Müzik', 'Hikâyenin duygusuna göre tarayıcıda üretilen ezgi', 'kucuk');
    if (eklendi(w.id)) satir('Eklendi', eklendi(w.id), 'kucuk');
    const not = el('p', 'sh-k-not', `${w.asil ? 'Şiir, şairinin dizeleriyle değiştirilmeden okunur.' : w.ozgun ? 'Bu hikâye özgün bir kurgudur.' : 'Belgelenen bilgiler ile rivayetler araştırma dosyasında ayrı tutulur.'} Görseller yapay zekâ ile üretilmiştir ve temsilîdir.${w.muzik ? ` Müzik kaydı Wikimedia Commons'tan (${w.muzik.lisans})${w.muzik.atif ? ': ' + w.muzik.atif : ''}.` : ''}`);
    const dugmeler = el('div', 'sh-k-dugmeler');
    dugmeler.appendChild(dugme('sh-k-b', '↺ Yeniden dinle', () => { atla(0); oynat(true); }));
    const n = komsu(1), o = O;
    dugmeler.appendChild(dugme(`sh-k-b${n ? '' : ' sh-k-sonraki'}`, 'Diğer hikâyeler', () => { R.diger = true; geriDon(); })); // kilitliyken hikâye listesi, değilse Hikâyeler bölümü (app.js)
    if (n) {
      const gec = () => { if (O === o) gecY(1); };
      const b = dugme('sh-k-b sh-k-sonraki', '', gec);
      b.append(el('small', '', `${n.film ? 'Sıradaki film' : 'Sıradaki'} · birazdan başlar`), el('b', '', `${n.baslik} ▶`));
      dugmeler.appendChild(b);
      /* v79: her zaman kendiliğinden geçer (tek açılan hikâyede de); ekran kapalıysa beklemeden, telefon sayfayı uyutmadan */
      clearTimeout(o.sonrakiT);
      if (!document.hidden) o.sonrakiT = setTimeout(() => { if (O === o && o.son) gec(); }, 9000);
    }
    kartGoster('kunye', el('div', 'sh-k-kat', 'SESLİ HİKÂYELER · Ramazan Demirel'), el('h2', '', w.baslik), dl, not, dugmeler);
    if (n && document.hidden) gecY(1, true); // ses bitti olayının içinde: kulaklıkta ses kesilmeden sıradaki başlar
  }
  /* y: +1 sonraki, -1 önceki hikâye. Sıra: seçilen liste (bitince durur) ya da tüm hikâyeler (başa döner) */
  function komsu(y) {
    if (O.sira) return O.sira.komsu(y); // v78: Tüm eserler sırası (filmler dahil) dışarıdan yönetilir
    const L = O.liste || sirali().map((w) => w.id), n = L.length, i = L.indexOf(O.w.id), j = i + y;
    if (i < 0) return bul(L[0]);
    return j >= 0 && j < n ? bul(L[j]) : O.liste ? null : bul(L[(j + n) % n]);
  }
  /** önceki (-1) ya da sonraki (+1) esere geç: kendi listesi ya da Tüm eserler sırası */
  function gecY(y, arka = false) {
    if (!O) return;
    if (O.sira) { if (arka && O.sira.gitSesli) O.sira.gitSesli(y); else O.sira.git(y); return; } // ekran kapalıyken film oynamaz: sıradaki hikâye ya da şiir
    if (O.son) clearTimeout(O.sonrakiT);
    const n = komsu(y);
    if (n) ac(n.id, { liste: O.liste, acilis: O.acilis });
  }
  /* künyede "birazdan başlar" beklerken ekran kapanırsa telefon sayfayı uyutur: beklemeden sıradakine geçilir */
  document.addEventListener('visibilitychange', () => { if (document.hidden && O && O.son && O.au.paused && komsu(1)) { clearTimeout(O.sonrakiT); gecY(1, true); } });
  function atla(t) {
    if (!O) return;
    const d = O.au.duration || O.w.sure;
    t = Math.max(0, Math.min(d - 0.05, t));
    if (O.son && t < d - 0.5) { O.son = false; clearTimeout(O.sonrakiT); R.kart.classList.remove('gorun'); }
    O.au.currentTime = t;
    ciz(true);
  }
  function bolumAtla(y) {
    if (!O) return;
    const t = O.au.currentTime;
    let b = O.B.findIndex((x, j) => j === O.B.length - 1 || O.B[j + 1].bas > t + 0.01);
    if (y < 0 && t - O.B[b].bas > 2.5) y = 0; // bölümün ortasındaysa önce başına döner
    b = Math.max(0, Math.min(O.B.length - 1, b + y));
    atla(O.B[b].bas + 0.05);
  }
  function oynat(ac_) {
    if (!O) return;
    if (ac_) {
      if (O.son) atla(0);
      if (!O.muzikBasladi) { O.muzikBasladi = true; MZ.baslat(O.w); }
      MZ.devam();
      O.au.play().catch(() => { simge(); });
    } else { O.au.pause(); MZ.duraklat(); }
  }
  function simge() {
    if (!O) return;
    const calis = !O.au.paused;
    R.oyn.innerHTML = svg(calis ? IK.dur : IK.oynat);
    R.oyn.setAttribute('aria-label', calis ? 'Duraklat' : 'Oynat');
    R.kok.classList.toggle('duraklat', !calis);
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = calis ? 'playing' : 'paused';
    if (calis) R.uyan(); else R.kok.classList.remove('sakin');
  }
  function dongu() {
    if (!O) return;
    ciz();
    if (!O.au.paused) O.raf = requestAnimationFrame(dongu);
  }
  function oturumBilgisi(w) {
    if (!('mediaSession' in navigator)) return;
    try {
      const ms = navigator.mediaSession;
      ms.metadata = new MediaMetadata({ title: w.baslik, artist: 'Ramazan Demirel', album: 'Sesli Hikâyeler', artwork: [{ src: new URL(kapak(w), location.href).href, sizes: '720x405', type: 'image/jpeg' }] });
      ms.setActionHandler('play', () => oynat(true));
      ms.setActionHandler('pause', () => oynat(false));
      /* v79: kulaklıkta çift dokunuş (sonraki) sıradaki esere, üç dokunuş (önceki) önceki esere geçer; ilk saniyelerden sonra önce başa döner */
      ms.setActionHandler('nexttrack', () => { if (O && komsu(1)) gecY(1, document.hidden); });
      ms.setActionHandler('previoustrack', () => { if (!O) return; if (O.au.currentTime > 5 && !O.son) atla(0); else if (komsu(-1)) gecY(-1, document.hidden); else atla(0); });
      try { ms.setActionHandler('seekforward', () => bolumAtla(1)); ms.setActionHandler('seekbackward', () => bolumAtla(-1)); } catch { /* desteklemeyen tarayıcı */ }
      ms.setActionHandler('seekto', (e) => atla(e.seekTime));
    } catch { /* desteklemeyen tarayıcı */ }
  }

  /** Hikâyeyi tam ekran oynatıcıda açar; dokunuşla çağrıldığı için ses hemen başlar */
  function ac(id, { liste = null, t = 0, acilis = false, sira = null } = {}) {
    const w = bul(id);
    if (!w) return;
    oynaticiKur();
    birak();
    if (window.AnahtarMuzik && window.AnahtarMuzik.stop) window.AnahtarMuzik.stop();
    if (window.AnahtarSeslendir) window.AnahtarSeslendir.dur();
    /* tek ses ögesi: iPhone'da bir kez dokunuşla açılan öge sıradaki hikâyeyi de kendiliğinden çalabilir */
    const au = R.au;
    O = { w, au, B: bolumler(w), i: -1, b: -1, sahne: -1, son: false, liste, sira, acilis, hiz: R.hizDeger || 1, muzikBasladi: false, baslaT: t };
    au.src = `${KOK}ses/${w.id}.mp3`;
    au.playbackRate = O.hiz;
    R.baslik.firstChild.textContent = sira ? `${sira.konum()} · ${w.kat}` : liste ? `${liste.indexOf(w.id) + 1}/${liste.length} · ${w.kat}` : w.kat;
    const sn = komsu(1);
    R.sonr.hidden = !sn;
    if (sn) R.sonr.setAttribute('aria-label', `Sonraki hikâye: ${sn.baslik}`);
    const on = komsu(-1);
    R.onc.hidden = !on || on.id === w.id;
    if (on) R.onc.setAttribute('aria-label', `Önceki hikâye: ${on.baslik}`);
    R.baslik.lastChild.textContent = w.baslik;
    R.toplam.textContent = sure(w.sure);
    R.hiz.textContent = `${String(O.hiz).replace('.', ',')}×`;
    R.mz.setAttribute('aria-pressed', String(MZ.acik));
    R.centik.replaceChildren(...O.B.map((b) => { const i = el('i'); i.style.left = `${(b.bas / w.sure) * 100}%`; return i; }));
    R.kart.className = 'sh-kart';
    altyazi(''); // önceki hikâyenin altyazısı kalmasın
    if (R.kok.hidden) {
      R.kok.hidden = false;
      kucult(kucukMu(), true);
      try {
        const st = history.state || {};
        if (st.izVideo) history.replaceState({ ...st, izVideo: false, sesli: true }, ''); // sıradaki hikâye biten filmin yerine geçer
        else if (!st.sesli) history.pushState({ sesli: true }, '');
      } catch { /* yok say */ }
      R.kok.tabIndex = -1;
      R.kok.focus({ preventScroll: true });
    }
    window.dispatchEvent(new CustomEvent('sesli:acildi', { detail: { id: w.id } })); // Tüm eserler'de açık film varsa susar
    yerlestir();
    oturumBilgisi(w);
    ciz(true);
    oynat(true);
  }
  function kaldiKaydet() {
    if (!O || O.son) return;
    const t = O.au.currentTime;
    if (t > 8 && t < (O.au.duration || O.w.sure) - 10) yaz(KALDI, { id: O.w.id, t: Math.round(t) });
  }
  function birak() {
    if (!O) return;
    kaldiKaydet();
    clearTimeout(O.sonrakiT);
    cancelAnimationFrame(O.raf);
    O = null; // ses ögesinin olayları artık bu hikâyeye işlemez
    try { R.au.pause(); } catch { /* yok say */ }
    MZ.bitir();
  }
  function kapat() {
    if (!R.kok || R.kok.hidden) return;
    birak();
    R.kok.hidden = true;
    R.kok.classList.remove('kucuk');
    yanCevir(false);
    document.documentElement.classList.remove('sh-acik');
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch { /* yok say */ }
    if ('mediaSession' in navigator) { try { navigator.mediaSession.metadata = null; } catch { /* yok say */ } }
    yenile();
    afisYazisi();
    const diger = !!R.diger;
    R.diger = false;
    setTimeout(() => window.dispatchEvent(new CustomEvent('sesli:kapandi', { detail: { diger } })), 0);
  }
  function geriDon() { if (history.state && history.state.sesli) history.back(); else kapat(); }
  /** v64: küçük ekran: oynatıcı köşede küçük pencereye iner, arkadaki sayfa kullanılmaya devam eder.
      ilk: oynatıcı yeni açılıyor (tercih yazılmaz, yalnız uygulanır) */
  function kucult(k, ilk = false) {
    if (!R.kok) return;
    if (k) yanCevir(false);
    R.kok.classList.toggle('kucuk', k);
    R.kok.classList.remove('sakin');
    R.kok.setAttribute('aria-modal', String(!k));
    document.documentElement.classList.toggle('sh-acik', !k);
    R.kb.innerHTML = svg(k ? IK.tam : IK.kucuk);
    R.kb.setAttribute('aria-label', k ? 'Büyüt' : 'Küçük ekranda oynat');
    R.kapatB.innerHTML = svg(k ? IK.carpi : IK.kapat);
    if (!ilk) { try { if (k) sessionStorage.setItem(KUCUK, '1'); else sessionStorage.removeItem(KUCUK); } catch { /* yok say */ } }
    yerlestir();
  }
  /* iPhone'da sayfalar için tam ekran yoktur; dik tutulan telefonda düğme oynatıcıyı yan çevirir, yatay sahne ekranı doldurur */
  function yanCevir(ac) {
    R.kok.classList.toggle('yan', ac);
    R.tam.setAttribute('aria-label', ac ? 'Tam ekrandan çık' : 'Tam ekran');
    if (O) yerlestir();
  }
  function tamEkran() {
    const k = R.kok, yan = k.classList.contains('yan');
    if (yan || (window.innerWidth < window.innerHeight && window.matchMedia('(pointer: coarse)').matches)) { yanCevir(!yan); return; }
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else (k.requestFullscreen || k.webkitRequestFullscreen || (() => {})).call(k);
    } catch { /* yok say */ }
  }
  window.addEventListener('popstate', () => { if (R.kok && !R.kok.hidden) kapat(); else seciciKapat(); });

  /* ---------------------------------------------------------------- vitrin: bütün hikâyeler küçük kartlarla; sırayla ya da seçerek izlenir
     Hikâyeler bölümünde ve (kilitliyken) giriş ekranındaki listede aynı kutu kullanılır; her kutunun kendi süzgeci ve seçimi vardır. */
  const KAT_KISA = { 'Tarihî Şahsiyetler': 'Tarih', 'Büyük Aşklar': 'Aşk', 'Roman Kahramanları': 'Roman', 'Şiirlerin Hikâyeleri': 'Şiir hikâyesi', 'Şiirler': 'Şiir', 'Özgün Kısa Hikâyeler': 'Özgün', 'Beyaz At’ın Yolu': 'Samuray', 'Günlük Hikâyeler': 'Günlük', 'Şambayat’ın Hikâyesi': 'Şambayat' };
  function katlar() { // bölümler: bilinen sırayla, veride olan yeni bölümler sonda
    const V = veri(), K = Object.keys(KAT_ACIK);
    return K.filter((k) => V.some((w) => w.kat === k)).concat([...new Set(V.map((w) => w.kat))].filter((k) => !K.includes(k)));
  }
  function sirali() { const V = veri(); return katlar().flatMap((k) => V.filter((w) => w.kat === k)); }
  const toplamDk = (l) => dakika(l.reduce((t, w) => t + w.sure, 0));
  const ozet = () => { const V = veri(); return { hikaye: V.length, dakika: Math.round(V.reduce((t, w) => t + w.sure, 0) / 60) }; };
  const vitrinler = new Set();
  function kart(w, D) {
    const b = dugme('sh-kk', '', () => {
      if (!D.sec) { ac(w.id, { liste: (D.L || [w]).map((x) => x.id), acilis: D.acilis }); return; } // v78: bu karttan başlar, listenin sonuna kadar sürer
      const i = D.sec.indexOf(w.id);
      if (i >= 0) D.sec.splice(i, 1); else D.sec.push(w.id); // dokunma sırası izleme sırasıdır
      secimYaz(D);
    });
    b.dataset.id = w.id;
    const r = el('span', 'sh-kk-r'), img = el('img');
    img.loading = 'lazy'; img.decoding = 'async'; img.alt = ''; img.src = kapak(w);
    r.append(img, el('span', 'sh-sure', sure(w.sure)), el('i', 'sh-kk-sec'));
    if (dinlendi().has(w.id)) r.appendChild(el('span', 'sh-dinlendi', '✓'));
    const y = el('span', 'sh-kk-y');
    y.append(el('b', '', w.baslik), el('small', '', w.alt));
    if (eklendi(w.id)) y.appendChild(el('time', 'sh-kk-t', eklendi(w.id)));
    b.append(r, y);
    return b;
  }
  /* seçim: kartlardaki sıra numaraları ve alttaki "Bunları izle" çubuğu; kartlar yeniden çizilmez */
  function secimYaz(D) {
    const sec = D.sec;
    D.kok.classList.toggle('secim', !!sec);
    for (const b of D.kok.querySelectorAll('.sh-kk')) {
      const w = bul(b.dataset.id), i = sec ? sec.indexOf(w.id) : -1;
      b.classList.toggle('secili', i >= 0);
      b.querySelector('.sh-kk-sec').textContent = i >= 0 ? String(i + 1) : '';
      if (sec) b.setAttribute('aria-pressed', String(i >= 0)); else b.removeAttribute('aria-pressed');
      b.setAttribute('aria-label', `${w.baslik}: ${w.alt}. ${dakika(w.sure)} dakika${sec ? '' : ', dinle'}`);
    }
    D.secb.textContent = sec ? 'Vazgeç' : 'Seç';
    D.secb.setAttribute('aria-pressed', String(!!sec));
    D.cubuk.hidden = !sec;
    if (!sec) return;
    D.cubukYazi.textContent = sec.length ? `${sec.length} eser · ${toplamDk(sec.map(bul))} dakika` : 'Dinlemek istediklerine sırayla dokun';
    D.cubukOyn.disabled = !sec.length;
  }
  /** o.acilis: giriş ekranındaki liste (bitince "Diğer hikâyeler" yine bu listeye döner) */
  function vitrin(o = {}) {
    const kok = el('section', 'sh-vitrin');
    kok._d = { kok, kat: '', sec: null, acilis: !!o.acilis };
    vitrinler.add(kok);
    vitrinCiz(kok);
    return kok;
  }
  function vitrinCiz(kok) {
    const D = kok._d, V = veri();
    if (!V.length) { kok.replaceChildren(el('p', 'hk-say', 'Hikâyeler yükleniyor…')); return; }
    const K = katlar();
    if (!K.includes(D.kat)) D.kat = '';
    if (D.sec) D.sec = D.sec.filter(bul);
    const L = sirali().filter((w) => !D.kat || w.kat === D.kat);
    D.L = L;
    const cal = (l) => { if (l.length) ac(l[0].id, { liste: l.map((w) => w.id), acilis: D.acilis }); };
    const satirMi = oku(GORUNUM, 'izgara') === 'liste';
    kok.classList.toggle('liste', satirMi);
    /* üst sıra: sırayla izle · seçerek izle · görünüm */
    const bas = el('div', 'sh-bas');
    const hepsi = dugme('sh-hepsi', '', () => cal(L));
    hepsi.innerHTML = svg(IK.oynat);
    const hy = el('span');
    hy.append(el('b', '', D.kat ? 'Bu bölümü sırayla dinle' : 'Hepsini sırayla dinle'), el('small', '', `${L.length} hikâye ve şiir · ${toplamDk(L)} dakika`));
    hepsi.appendChild(hy);
    D.secb = dugme('sh-secb', 'Seç', () => { D.sec = D.sec ? null : []; secimYaz(D); });
    const gor = dugme('sh-gor', '', () => { yaz(GORUNUM, satirMi ? 'izgara' : 'liste'); yenile(); });
    gor.innerHTML = svg(satirMi ? IK.izgara : IK.liste);
    gor.setAttribute('aria-label', satirMi ? 'Küçük kartlarla göster' : 'Liste olarak göster');
    bas.append(hepsi, D.secb, gor);
    const cipler = el('div', 'sh-cipler');
    cipler.setAttribute('role', 'group');
    cipler.setAttribute('aria-label', 'Bölüm');
    for (const k of ['', ...K]) {
      const c = dugme('sh-cip' + (D.kat === k ? ' on' : ''), k ? KAT_KISA[k] || k : 'Tümü', () => { D.kat = k; vitrinCiz(kok); });
      c.setAttribute('aria-pressed', String(D.kat === k));
      cipler.appendChild(c);
    }
    const ogeler = [bas, cipler];
    /* v78: bu bölümde yalnız sesli hikâye ve şiirler var; filmlerle birlikte hepsi Tüm eserler'de (sayılar orada da aynı) */
    const tumN = !D.kat && window.RadeIzle && window.RadeIzle.sayi ? window.RadeIzle.sayi() : 0;
    if (tumN > L.length) {
      const t = dugme('sh-tum', '', () => window.RadeIzle.ac());
      t.innerHTML = svg(IK.oynat);
      const ty = el('span');
      const ns = L.filter((w) => w.kat === 'Şiirler').length;
      ty.append(el('b', '', 'Filmlerle birlikte tüm eserler'), el('small', '', `${tumN} eser · ${tumN - L.length} film, ${ns} şiir, ${L.length - ns} hikâye · sırayla izle ve dinle`));
      t.appendChild(ty);
      ogeler.push(t);
    }
    /* v64: en son yapılan film bölümün başında durur (izle-veri.js'teki en yeni film); dokununca film penceresinde açılır */
    const sf = !D.kat && window.RadeIzle && window.RadeIzle.sonFilm ? window.RadeIzle.sonFilm() : null;
    if (sf) {
      const s = dugme('sh-yeni' + (sf.dik ? ' dik' : ''), '', () => window.RadeIzle.film(sf.id));
      const img = el('img'), y = el('span', 'sh-yeni-y'), git = el('span', 'sh-yeni-git');
      img.alt = ''; img.decoding = 'async'; img.src = sf.kapak;
      y.append(el('small', '', `Son eser · film${sf.tarih ? ' · ' + sf.tarih : ''}`), el('b', '', sf.baslik), el('i', '', sf.alt));
      git.innerHTML = svg(IK.oynat);
      git.appendChild(el('span', '', `İzle · ${sure(sf.sure)}`));
      s.append(img, y, git);
      s.setAttribute('aria-label', `Son eser: ${sf.baslik}, film, ${sure(sf.sure)}. İzle`);
      ogeler.unshift(s);
    }
    const k = oku(KALDI, null), kw = k && bul(k.id);
    if (kw) { // yarıda kalan hikâye
      const s = dugme('sh-surdur', '', () => ac(kw.id, { t: k.t, acilis: D.acilis }));
      const img = el('img'), y = el('span', 'sh-surdur-y'), git = el('span', 'sh-surdur-git', 'Sürdür');
      img.alt = ''; img.decoding = 'async'; img.src = kapak(kw);
      y.append(el('small', '', `Kaldığın yerden · ${sure(k.t)} / ${sure(kw.sure)}`), el('b', '', kw.baslik));
      s.append(img, y, git);
      ogeler.push(s);
    }
    for (const kat of K) {
      const l = L.filter((w) => w.kat === kat);
      if (!l.length) continue;
      const s = el('section', 'sh-raf'), rb = el('div', 'sh-raf-bas'), y = el('span');
      y.append(el('h4', '', kat), el('small', '', KAT_ACIK[kat] || ''));
      rb.appendChild(y);
      if (!D.kat) {
        const ro = dugme('sh-raf-oyn', '', () => cal(l));
        ro.innerHTML = svg(IK.oynat);
        ro.appendChild(el('span', '', `Sırayla dinle · ${l.length}`));
        ro.setAttribute('aria-label', `${kat}: ${l.length} eseri sırayla dinle`);
        rb.appendChild(ro);
      }
      const iz = el('div', 'sh-izgara');
      l.forEach((w) => iz.appendChild(kart(w, D)));
      s.append(rb, iz);
      ogeler.push(s);
    }
    D.cubuk = el('div', 'sh-secim');
    D.cubukYazi = el('span');
    D.cubukOyn = dugme('sh-secim-oyn', '', () => { const l = D.sec.map(bul); D.sec = null; secimYaz(D); cal(l); });
    D.cubukOyn.innerHTML = svg(IK.oynat);
    D.cubukOyn.appendChild(el('span', '', 'Bunları izle'));
    D.cubuk.append(D.cubukYazi, D.cubukOyn);
    const not = el('p', 'sh-not', 'Anlatım: Ramazan Demirel’in kendi ses klonu (ElevenLabs), yapay zekâ ile üretildi. Görseller yapay zekâ ile üretildi. Müzikler Wikimedia Commons’tan (kamu malı, CC0, CC BY); her hikâyenin künyesinde yazar.');
    kok.replaceChildren(...ogeler, not, D.cubuk);
    secimYaz(D);
  }
  function yenile() {
    for (const k of [...vitrinler]) {
      if (k.isConnected) { k._d.goruldu = true; vitrinCiz(k); } else if (k._d.goruldu) vitrinler.delete(k);
    }
  }

  /* ---------------------------------------------------------------- giriş ekranı: şifre girmeden izleme
     Bayat damgasına dokununca küçük pencere açılır: bu hikâyeyi izle · hepsini sırayla izle · listeden seç.
     Liste tam ekran açılır; kasadan hiçbir şey okumaz. */
  let SEC = null, MENU = null;
  function secici() {
    menuKapat();
    if (SEC || !veri().length) return;
    const kok = el('div', 'sa-sec'), ust = el('div', 'sa-sec-ust'), t = el('span'), o = ozet();
    kok.setAttribute('role', 'dialog');
    kok.setAttribute('aria-modal', 'true');
    kok.setAttribute('aria-label', 'Sesli hikâyeler');
    const geri = dugme('sa-sec-geri', '', () => { if (history.state && history.state.sesliSec) history.back(); else seciciKapat(); });
    geri.innerHTML = svg(IK.kapat);
    geri.appendChild(el('span', '', 'Geri'));
    t.append(el('b', '', 'Sesli Hikâyeler'), el('small', '', `Ramazan anlatıyor · ${o.hikaye} hikâye · ${o.dakika} dakika`));
    ust.append(geri, t);
    kok.append(ust, vitrin({ acilis: true }));
    kok.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !O) { e.preventDefault(); geri.click(); } });
    document.body.appendChild(kok);
    SEC = kok;
    try { history.pushState({ sesliSec: true }, ''); } catch { /* yok say */ }
    geri.focus({ preventScroll: true });
  }
  function seciciKapat() {
    if (!SEC) return;
    vitrinler.delete(SEC.querySelector('.sh-vitrin'));
    SEC.remove();
    SEC = null;
  }
  function menuKapat() {
    if (!MENU) return;
    document.removeEventListener('pointerdown', MENU.dis, true);
    document.removeEventListener('keydown', MENU.tus, true);
    MENU.cap.setAttribute('aria-expanded', 'false');
    MENU.kok.remove();
    MENU = null;
  }
  /** cap: dokunulan düğme (giriş ekranındaki damga); pencere onun altında açılır, yeniden dokununca kapanır */
  function menu(cap) {
    if (MENU) { menuKapat(); return; }
    const w = bul(AFIS.id), V = sirali();
    if (!w || !cap) return;
    const kok = el('div', 'sa-menu'), o = ozet();
    kok.setAttribute('role', 'menu');
    kok.setAttribute('aria-label', 'Sesli hikâyeler');
    const satir = (ik, ad, alt, fn) => {
      const b = dugme('sa-menu-b', '', () => { menuKapat(); fn(); });
      b.setAttribute('role', 'menuitem');
      b.innerHTML = svg(ik);
      const y = el('span');
      y.append(el('b', '', ad), el('small', '', alt));
      b.appendChild(y);
      kok.appendChild(b);
    };
    satir(IK.oynat, 'Bu hikâyeyi izle', `${w.baslik} · ${dakika(w.sure)} dakika`, afisAc);
    satir(IK.sonraki, 'Hepsini sırayla dinle', `${o.hikaye} hikâye ve şiir · ${o.dakika} dakika`, () => { const L = [w.id, ...V.map((x) => x.id).filter((id) => id !== w.id)]; ac(w.id, { liste: L, acilis: true }); });
    satir(IK.liste, 'Hikâye seç', 'Listeden seç; istersen birkaçını art arda izle', secici);
    document.body.appendChild(kok);
    const r = cap.getBoundingClientRect();
    kok.style.top = `${Math.round(r.bottom + 8)}px`;
    kok.style.left = `${Math.round(Math.max(10, Math.min(r.left, window.innerWidth - kok.offsetWidth - 10)))}px`;
    cap.setAttribute('aria-expanded', 'true');
    MENU = {
      kok, cap,
      dis: (e) => { if (!kok.contains(e.target) && !cap.contains(e.target)) menuKapat(); },
      tus: (e) => { if (e.key === 'Escape') { menuKapat(); cap.focus(); } },
    };
    document.addEventListener('pointerdown', MENU.dis, true);
    document.addEventListener('keydown', MENU.tus, true);
    kok.querySelector('button').focus({ preventScroll: true });
  }

  /* ---------------------------------------------------------------- açılış: giriş ve ana ekranda duran hikâye
     Seçili hikâyenin sahneleri sessizce sırayla geçer; dokununca hikâye oynatıcıda açılır. Kilitliyken de görünür:
     kasadan hiçbir şey okumaz. Tek kutudur, giriş ekranı ile ana ekran arasında taşınır. */
  const AFIS = {
    id: 'sonbaharda-bir-aksam',
    yazi: [ // sahne sahne, hikâyenin kendi cümleleri
      'İstanbul, bir ekim akşamı. Yağmur yeni dinmiş, Moda sahilinde ıslak yapraklar.',
      'İki yabancı aynı bankta yalnızca kırk dakika oturdu.',
      '“Karşı kıyı hep oradadır. Sen göremesen bile.”',
      '“Bunu martılara değil, sana bıraktım,” der.',
      'Yıllar sonra Elif, aynı bankta, gözleri dolmuş genç bir yabancıya rastlar.',
    ],
  };
  const AFIS_SURE = 7000;
  let A = null;
  function afisKur(w) {
    const kok = el('div', 'sa'), arka = el('div', 'sa-arka'), cerceve = el('div', 'sa-resim'), yazi = el('div', 'sa-yazi');
    for (const k of [arka, cerceve]) { k.append(el('img'), el('img')); k.querySelectorAll('img').forEach((i) => { i.alt = ''; i.decoding = 'async'; }); }
    const alt = el('div', 'sa-alt'), noktalar = el('span', 'sa-nokta'), dinle = dugme('sa-dinle', '', () => {});
    noktalar.setAttribute('aria-hidden', 'true');
    noktalar.append(...w.sahne.map(() => el('i')));
    alt.append(noktalar, dinle);
    const cumle = el('p');
    yazi.append(el('b', '', w.baslik), cumle, alt);
    const ic = el('div', 'sa-ic');
    ic.append(cerceve, yazi);
    kok.append(arka, ic);
    kok.addEventListener('click', afisAc); // düğme de resim de açar
    A = { w, kok, arka, ic, cerceve, yazi, cumle, noktalar, dinle, n: 0, yuz: 0, alan: null, zaman: 0 };
    A.goz = new ResizeObserver(afisOlc);
    afisYazisi();
    afisGoster(0);
  }
  function afisAc() { const w = bul(AFIS.id), k = oku(KALDI, null); if (w) ac(w.id, { acilis: true, t: k && k.id === w.id ? k.t : 0 }); }
  function afisYazisi() {
    if (!A) return;
    const k = oku(KALDI, null), surer = !!k && k.id === A.w.id;
    A.dinle.innerHTML = svg(IK.oynat);
    A.dinle.appendChild(el('span', '', surer ? 'Sürdür' : 'Dinle'));
    A.dinle.setAttribute('aria-label', `${surer ? 'Kaldığın yerden sürdür' : 'Dinle'}: ${A.w.baslik}, sesli hikâye`);
  }
  function afisGoster(n) {
    const a = A, src = gorsel(a.w, n + 1), on = new Image();
    on.onload = () => {
      if (A !== a) return;
      a.n = n; a.yuz ^= 1;
      for (const k of [a.arka, a.cerceve]) { const L = k.children; L[a.yuz].src = src; L[a.yuz].classList.add('gorun'); L[a.yuz ^ 1].classList.remove('gorun'); }
      a.cumle.textContent = AFIS.yazi[n] || a.w.alt;
      [...a.noktalar.children].forEach((i, j) => i.classList.toggle('on', j === n));
      afisOlc();
    };
    on.src = src; // yüklenmezse (çevrimdışı) ekrandaki sahne kalır
  }
  /* görsel kesilmeden sığdırılır: telefonda ekran genişliğinde, yer daralınca (klavye, ilk kurulum) küçülür, yazı gizlenir */
  function afisOlc() {
    const y = A && A.kok.parentNode;
    if (!y) return;
    const K = y.getBoundingClientRect(), serit = K.height < 200; // bir bölüm açık: sahne üstte ince şerit
    A.kok.classList.toggle('serit', serit);
    if (serit || !K.width) return;
    const a = A.alan(), tel = K.width <= 760, gen = tel ? K.width : a.width, boy = Math.max(0, a.bottom - a.top);
    A.ic.style.left = `${tel ? 0 : a.left - K.left}px`;
    A.ic.style.top = `${a.top - K.top}px`;
    A.ic.style.width = `${gen}px`;
    A.ic.style.height = `${boy}px`;
    const yaziBoy = A.yazi.offsetHeight + 14, sigar = boy >= yaziBoy + 110;
    A.kok.classList.toggle('yazisiz', !sigar);
    const w = Math.floor(Math.min(gen, 960, ((sigar ? boy - yaziBoy : boy) * 16) / 9));
    A.cerceve.style.width = `${w}px`;
    A.cerceve.style.height = `${Math.round((w * 9) / 16)}px`;
    A.yazi.style.width = `${tel ? gen - 28 : Math.max(w, 420)}px`;
  }
  function afisIlerle() {
    if (document.hidden || O || A.kok.classList.contains('serit') || !A.kok.offsetParent) return;
    afisGoster((A.n + 1) % A.w.sahne.length);
  }
  /** o: { yuva, alan, izle } · yuva: içine çizilecek kutu, alan(): görsel ve yazının sığacağı yer (ekran dikdörtgeni), izle: boyu değişince yeniden ölçülecek ögeler */
  function afis(o) {
    const w = bul(AFIS.id);
    if (!w || !o || !o.yuva || !window.ResizeObserver) return false;
    if (!A) afisKur(w);
    A.alan = o.alan;
    if (A.kok.parentNode !== o.yuva) o.yuva.replaceChildren(A.kok);
    A.goz.disconnect();
    for (const x of [o.yuva, ...(o.izle || [])]) A.goz.observe(x);
    afisOlc();
    clearInterval(A.zaman);
    A.zaman = setInterval(afisIlerle, AFIS_SURE);
    return true;
  }

  return Object.freeze({ afis, vitrin, yenile, ozet, ac, kapat, menu, secici, dinlenenler: () => [...dinlendi()], kaldi: () => oku(KALDI, null), mesgul: () => !!O || !!SEC, durum: () => (O ? { id: O.w.id, t: O.au.currentTime, calis: !O.au.paused, i: O.i, son: O.son, muzik: MZ.durum() } : null) });
})();
