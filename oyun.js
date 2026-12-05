/*
 * RaDe · Çöp Adam’ın Günü
 * Parmakla (ya da fareyle) oynanan küçük bir oyun: karanlıkta lamba ipini çek, sabah yorganı kaldır,
 * zor engellerde yol göster, akşam ailenin sohbetini dinle ve kızlarla oyun oyna.
 * Her şey tuvale çizilir; konuşma cızırtısı, gülüşler ve efektler cihazda üretilir.
 */
'use strict';
window.AnahtarOyun = (() => {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const dugme = (cls, text, f) => { const b = el('button', cls, text); b.type = 'button'; if (f) b.addEventListener('click', f); return b; };
  const sinirla = (v, a, b) => Math.max(a, Math.min(b, v));
  const ara_ = (a, b, k) => a + (b - a) * k;
  const rastgele = (a, b) => a + Math.random() * (b - a);
  const birini = (l) => l[Math.floor(Math.random() * l.length)];
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const renk = (d) => `rgb(${d.map(Math.round).join(',')})`;

  /* ====================================================================== KAYIT */
  const KAYIT = 'anahtar.oyun.kayit', SES = 'anahtar.oyun.ses';
  const kayitOku = () => { try { const k = JSON.parse(localStorage.getItem(KAYIT)); return k && k.gun > 0 ? k : { gun: 1, yildiz: 0 }; } catch { return { gun: 1, yildiz: 0 }; } };
  const kayitYaz = (k) => { try { localStorage.setItem(KAYIT, JSON.stringify(k)); } catch { /* yok say */ } };
  const sesAcikMi = () => { try { return localStorage.getItem(SES) !== '0'; } catch { return true; } };
  const sesOturumu = (calar) => { try { if (navigator.audioSession) navigator.audioSession.type = calar ? 'playback' : 'auto'; } catch { /* desteklenmiyor */ } };

  /* ====================================================================== SES: cızırtı, gülüş, efekt */
  let AC = null, anaSes = null, gurultu = null;
  function sesHazirla() {
    if (!sesAcikMi()) return;
    try {
      if (!AC) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return;
        AC = new C();
        anaSes = AC.createGain();
        anaSes.gain.value = 0.8;
        anaSes.connect(AC.destination);
        gurultu = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
        const d = gurultu.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (AC.state === 'suspended') AC.resume().catch(() => {});
    } catch { AC = null; }
  }
  const calabilir = () => AC && AC.state !== 'closed' && sesAcikMi();
  function ton(f, { son = f, sure = 0.1, tur = 'sine', guc = 0.18, gec = 0, suz = 0 } = {}) {
    if (!calabilir()) return;
    const t = AC.currentTime + gec, o = AC.createOscillator(), g = AC.createGain();
    o.type = tur;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(30, son), t + sure);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(guc, t + Math.min(0.02, sure / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    if (suz) {
      const b = AC.createBiquadFilter();
      b.type = 'bandpass'; b.frequency.value = suz; b.Q.value = 2.2;
      o.connect(b).connect(g);
    } else o.connect(g);
    g.connect(anaSes);
    o.start(t);
    o.stop(t + sure + 0.03);
  }
  function hisirti(f, { son = f, sure = 0.2, guc = 0.15, tip = 'bandpass', q = 1, gec = 0 } = {}) {
    if (!calabilir()) return;
    const t = AC.currentTime + gec, k = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain();
    k.buffer = gurultu;
    b.type = tip; b.Q.value = q;
    b.frequency.setValueAtTime(f, t);
    b.frequency.exponentialRampToValueAtTime(Math.max(30, son), t + sure);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(guc, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    k.connect(b).connect(g).connect(anaSes);
    k.start(t, Math.random() * 0.4);
    k.stop(t + sure + 0.03);
  }
  /* resim balonu harf harf yazılırken birleşik simgeler (aile gibi) parçalanmasın */
  const parcala = (m) => (window.Intl && Intl.Segmenter ? Array.from(new Intl.Segmenter('tr', { granularity: 'grapheme' }).segment(m), (p) => p.segment) : Array.from(m));
  const PERDE = { baba: 150, anne: 290, buyuk: 380, kucuk: 470 };
  /* konuşma cızırtısı: her hecede kısa, hışırtılı bir “bıdı” */
  function cizirti(kim, harf = 'a', gec = 0) {
    const p = PERDE[kim] || 200;
    const f = p * (0.86 + ((harf.codePointAt(0) || 97) % 11) * 0.045);
    ton(f, { son: f * rastgele(0.8, 1.25), sure: 0.065, tur: 'sawtooth', guc: 0.12, suz: f * rastgele(3.4, 5.2), gec });
    hisirti(rastgele(1800, 3600), { sure: 0.035, guc: 0.04, q: 4, gec });
  }
  function gulus(kim, gec = 0) {
    for (let i = 0; i < 5; i++) {
      const f = (PERDE[kim] || 250) * (1.75 - i * 0.1);
      ton(f, { son: f * 0.7, sure: 0.09, tur: 'sawtooth', guc: 0.11, suz: f * 3.4, gec: gec + i * 0.13 });
      hisirti(2400, { sure: 0.05, guc: 0.03, q: 3, gec: gec + i * 0.13 });
    }
  }
  const EFEKT = {
    tik: () => { ton(1500, { son: 700, sure: 0.05, tur: 'square', guc: 0.09 }); hisirti(3000, { sure: 0.04, guc: 0.1 }); },
    zip: () => ton(260, { son: 760, sure: 0.2, guc: 0.15 }),
    fis: () => hisirti(450, { son: 2600, sure: 0.5, guc: 0.13 }),
    sap: () => { hisirti(1500, { son: 220, sure: 0.55, guc: 0.3, tip: 'lowpass' }); ton(180, { son: 70, sure: 0.3, guc: 0.14 }); },
    basari: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, { sure: 0.19, tur: 'triangle', guc: 0.17, gec: i * 0.1 })),
    olmadi: () => { ton(330, { son: 150, sure: 0.4, tur: 'sawtooth', guc: 0.13, suz: 700 }); ton(250, { son: 95, sure: 0.4, tur: 'sawtooth', guc: 0.11, suz: 500, gec: 0.24 }); },
    alarm: () => { for (let i = 0; i < 8; i++) ton(i % 2 ? 1320 : 1760, { sure: 0.1, tur: 'square', guc: 0.06, gec: i * 0.13 }); },
    horla: () => { hisirti(240, { son: 110, sure: 0.9, guc: 0.14, tip: 'lowpass' }); ton(92, { son: 58, sure: 0.85, tur: 'sawtooth', guc: 0.05 }); },
    pat: () => { hisirti(2600, { son: 500, sure: 0.12, guc: 0.32 }); ton(430, { son: 120, sure: 0.09, guc: 0.12 }); },
    al: () => ton(620, { son: 1150, sure: 0.13, tur: 'triangle', guc: 0.18 }),
    damga: () => { hisirti(320, { sure: 0.12, guc: 0.32, tip: 'lowpass' }); ton(130, { son: 70, sure: 0.12, guc: 0.2 }); },
    hav: () => { for (const g of [0, 0.24]) { ton(430, { son: 200, sure: 0.14, tur: 'sawtooth', guc: 0.18, suz: 900, gec: g }); hisirti(900, { sure: 0.1, guc: 0.1, gec: g }); } },
    viz: () => { for (let i = 0; i < 10; i++) ton(215 + (i % 2) * 30, { son: 190, sure: 0.11, tur: 'sawtooth', guc: 0.05, gec: i * 0.09 }); },
    gok: () => hisirti(700, { son: 50, sure: 1.4, guc: 0.5, tip: 'lowpass' }),
    zil: () => { ton(880, { sure: 0.35, guc: 0.15 }); ton(660, { sure: 0.5, guc: 0.15, gec: 0.28 }); },
    adim: () => hisirti(rastgele(450, 750), { sure: 0.05, guc: 0.035 }),
  };

  /* ====================================================================== KİŞİLER */
  const TURLER = { baba: { boy: 1, ad: '' }, anne: { boy: 0.95, ad: 'Eşi' }, buyuk: { boy: 0.76, ad: 'Büyük kız' }, kucuk: { boy: 0.62, ad: 'Küçük kız' } };
  const KOYU = '#1e1b3a', TEN = '#ffd7b0';
  const KIYAFET = {
    pijama: { ust: '#8aa8ff', alt: '#8aa8ff', ayakkabi: '#ffc4d4', cizgi: true },
    ev: { ust: '#3f7fd9', alt: '#36406b', ayakkabi: '#8a5a3c' },
    ilkbahar: { ust: '#1fb59a', alt: '#3b5bb5', ayakkabi: '#e8543f' },
    yaz: { ust: '#ff7a45', alt: '#2f9e6b', ayakkabi: '#ffffff', kasket: '#e2364f' },
    guz: { ust: '#e8a317', alt: '#6b4a36', ayakkabi: '#6e321a', uzun: true, atki: '#b3402e' },
    kis: { ust: '#c8392f', alt: '#2c3e66', ayakkabi: '#20274a', uzun: true, atki: '#ffd23e', bere: '#2c6fbf', eldiven: '#ffd23e' },
  };
  const ELBISE = { anne: { elbise: '#e2557f', ayakkabi: '#7b2d58' }, buyuk: { elbise: '#8f5bd8', ayakkabi: '#4b2b7a' }, kucuk: { elbise: '#ffb81f', ayakkabi: '#e2554d' } };
  const aileKiyafeti = (tur, mevsim) => ({ ...ELBISE[tur], ...(mevsim === 'kis' ? { atki: '#43c6d8', bere: '#f05a7e' } : mevsim === 'guz' ? { atki: '#2f9e6b' } : {}) });

  /* eklem açıları: 0 = aşağı sarkık, artı = baktığı yöne doğru */
  function pozAl(k, t) {
    const f = k.faz || 0, s = Math.sin(f), c = Math.cos(f);
    const nefes = Math.sin(t * 2.2 + (k.tur.length || 0)) * 0.035;
    let b = [[0.17, 0.07], [-0.17, -0.07]], kl = [[0.3 + nefes, 0.12 + nefes], [-0.3 - nefes, -0.12 - nefes]], egim = 0, cok = 0;
    switch (k.poz) {
      case 'yuru': b = [[s * 0.55, s * 0.55 - Math.max(0, c) * 0.85], [-s * 0.55, -s * 0.55 - Math.max(0, -c) * 0.85]]; kl = [[-s * 0.55, -s * 0.55 + 0.5], [s * 0.55, s * 0.55 + 0.5]]; cok = -Math.abs(c) * 2.4; egim = 0.07; break;
      case 'kos': b = [[s * 0.95, s * 0.95 - Math.max(0, c) * 1.4], [-s * 0.95, -s * 0.95 - Math.max(0, -c) * 1.4]]; kl = [[-s * 1.1, -s * 1.1 + 1.3], [s * 1.1, s * 1.1 + 1.3]]; cok = -Math.abs(c) * 4; egim = 0.24; break;
      case 'zipla': b = [[0.9, -0.5], [0.25, -1]]; kl = [[2.35, 2.8], [-2.2, -2.7]]; break;
      case 'el': kl = [[2.25, 2.85 + Math.sin(t * 11) * 0.45], [-0.3, -0.1]]; break;
      case 'sevin': kl = [[2.45, 2.9 + Math.sin(t * 12) * 0.2], [-2.45, -2.9 - Math.sin(t * 12) * 0.2]]; cok = -Math.abs(Math.sin(t * 7)) * 9; break;
      case 'dusun': kl = [[1.05, 3.0], [0.45, 1.65]]; egim = -0.04; break;
      case 'korku': kl = [[1.1, 2.7], [0.75, 2.35]]; b = [[0.06, -0.16], [-0.06, 0.16]]; cok = Math.sin(t * 34) * 0.7; break;
      case 'yatakta': b = [[1.56, 1.58], [1.48, 1.52]]; kl = [[0.75, 1.5], [0.4, 1.25]]; cok = 20; break;
      case 'otur': b = [[1.45, 0.45], [1.25, 0.25]]; kl = [[1.3, 1.6], [1.0, 1.3]]; cok = 14; break;
      case 'tirman': kl = [[2.55 + s * 0.45, 2.9 + s * 0.3], [2.55 - s * 0.45, 2.9 - s * 0.3]]; b = [[0.9 + s * 0.35, -0.35], [0.25 - s * 0.35, -0.85]]; egim = 0.3; break;
      case 'yuz': kl = [[(f * 1.3) % 6.28, (f * 1.3 + 0.4) % 6.28], [(f * 1.3 + 3.14) % 6.28, (f * 1.3 + 3.54) % 6.28]]; egim = 0.45; break;
      case 'it': kl = [[1.5, 1.62], [1.32, 1.45]]; b = [[0.55, 0.12], [-0.75, -0.45]]; egim = 0.38; break;
      case 'uzan': kl = [[1.45, 1.6], [-0.3, -0.1]]; break;
      case 'tut': kl = [[2.95, 3.12], [-2.95, -3.12]]; break;
      case 'kazma': { const a = Math.abs(s); kl = [[0.5 + a * 1.35, 0.85 + a * 1.3], [0.35 + a * 1.2, 0.75 + a * 1.1]]; b = [[0.65, -0.15], [-0.45, -0.2]]; egim = 0.36; cok = 5; break; }
      case 'surun': b = [[s * 0.5, s * 0.5 - 0.7], [-s * 0.5, -s * 0.5 - 0.7]]; kl = [[2.4 + s * 0.4, 2.7], [2.4 - s * 0.4, 2.7]]; break;
      default: break;
    }
    return { b, kl, egim, cok };
  }

  function elips(c, x, y, rx, ry, dolgu, cizgi, kalin = 2) {
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832);
    if (dolgu) { c.fillStyle = dolgu; c.fill(); }
    if (cizgi) { c.strokeStyle = cizgi; c.lineWidth = kalin; c.stroke(); }
  }
  function kutu(c, x, y, w, h, r, dolgu, cizgi, kalin = 2) {
    c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
    c.closePath();
    if (dolgu) { c.fillStyle = dolgu; c.fill(); }
    if (cizgi) { c.strokeStyle = cizgi; c.lineWidth = kalin; c.stroke(); }
  }
  function cokgen(c, noktalar, dolgu, cizgi, kalin = 2) {
    c.beginPath();
    noktalar.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.closePath();
    if (dolgu) { c.fillStyle = dolgu; c.fill(); }
    if (cizgi) { c.strokeStyle = cizgi; c.lineWidth = kalin; c.lineJoin = 'round'; c.stroke(); }
  }
  function hat(c, noktalar, renk_, kalin) {
    c.strokeStyle = renk_; c.lineWidth = kalin; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath();
    noktalar.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.stroke();
  }

  function yuzCiz(c, k, x, y, r, t) {
    const kapali = k.ruh === 'uyku' || (t + k.tur.length * 1.3) % 3.7 < 0.12;
    const saskin = k.ruh === 'korku' || k.ruh === 'saskin';
    for (const dx of [2.6, 8.8]) {
      if (kapali) hat(c, [[x + dx - 2, y - 2], [x + dx + 2, y - 2]], KOYU, 1.6);
      else { elips(c, x + dx, y - 2, saskin ? 2.7 : 2, saskin ? 3 : 2.3, KOYU); elips(c, x + dx + 0.7, y - 2.8, 0.7, 0.7, '#fff'); }
    }
    if (k.ruh === 'korku') { hat(c, [[x - 0.5, y - 8.5], [x + 4.5, y - 7]], KOYU, 1.5); hat(c, [[x + 11.5, y - 8.5], [x + 7, y - 7]], KOYU, 1.5); }
    const mx = x + 5.8, my = y + 5.8;
    if (k.agiz > 0.06) elips(c, mx, my, 3.4, 1.1 + k.agiz * 3.4, '#8e2438', KOYU, 1.2);
    else if (saskin) elips(c, mx, my + 0.5, 2.3, 2.8, '#8e2438');
    else {
      c.strokeStyle = KOYU; c.lineWidth = 1.7; c.beginPath();
      if (k.ruh === 'uzgun') c.arc(mx, my + 3.5, 3.8, 3.75, 5.67);
      else c.arc(mx, my - 2.2, 4.2, 0.55, 2.6);
      c.stroke();
    }
    elips(c, x - 2.6, y + 4, 2.8, 2.1, 'rgba(255,110,140,.55)');
    if (k.burun) { elips(c, x + r - 1.5, y + 1.5, 4.2, 4, '#ff3d55', KOYU, 1); }
  }

  function sacArkada(c, tur, x, y, r) {
    if (tur === 'anne') elips(c, x - 3.5, y + 5, r + 4.5, r + 8, '#5b3420', KOYU, 1.6);
    if (tur === 'buyuk') { elips(c, x - r - 5, y + 6, 5.5, 12, '#7a4420', KOYU, 1.4); elips(c, x - r + 0.5, y - 5, 4, 4, '#ff6f91'); }
    if (tur === 'kucuk') { for (const [dx, dy] of [[-r - 2, -r + 7], [r + 1, -r + 6]]) { elips(c, x + dx, y + dy, 7, 8, '#9a5524', KOYU, 1.4); elips(c, x + dx * 0.76, y + dy - 2, 3.2, 3.2, '#ff4f7b'); } }
  }
  function sacOnde(c, k, x, y, r) {
    const g = k.kiyafet || {};
    const sac = k.tur === 'baba' ? '#3a2a20' : k.tur === 'anne' ? '#5b3420' : k.tur === 'buyuk' ? '#7a4420' : '#9a5524';
    c.beginPath();
    if (k.tur === 'baba') { c.arc(x, y, r - 0.3, 3.2, 5.45); c.quadraticCurveTo(x + 1, y - r * 0.48, x - r * 0.86, y - r * 0.12); }
    else { c.arc(x, y, r + 0.2, 3.05, 5.9); c.quadraticCurveTo(x + 2, y - r * 0.38, x - r, y + 1); }
    c.closePath(); c.fillStyle = sac; c.fill();
    if (g.bere) {
      c.beginPath(); c.arc(x, y - 4, r + 1.2, 3.1416, 6.2832); c.closePath(); c.fillStyle = g.bere; c.fill(); c.strokeStyle = KOYU; c.lineWidth = 1.8; c.stroke();
      kutu(c, x - r - 2, y - 7, r * 2 + 4, 5.5, 2.5, '#fff', KOYU, 1.4);
      elips(c, x, y - r - 7, 4.8, 4.8, '#fff', KOYU, 1.4);
    } else if (g.kasket) {
      c.beginPath(); c.arc(x, y - 6, r - 1, 3.1416, 6.2832); c.closePath(); c.fillStyle = g.kasket; c.fill(); c.strokeStyle = KOYU; c.lineWidth = 1.8; c.stroke();
      kutu(c, x + r - 8, y - 9, 16, 4.5, 2, g.kasket, KOYU, 1.4);
    }
  }

  /** Bir kişiyi çizer; başın yerini k.kx/k.ky/k.kr içine yazar (konuşma balonu için) */
  function cizKisi(c, k, t) {
    if (k.gizli) return;
    const T = TURLER[k.tur], P = pozAl(k, t), g = k.kiyafet || {};
    const oc = (k.olcek || 1) * T.boy, yon = k.yon || 1, kiz = !!g.elbise;
    c.save();
    c.translate(k.x, k.y + (k.dy || 0));
    c.scale(oc * yon, oc);
    if (k.don) { c.translate(0, -46); c.rotate(k.don); c.translate(0, 46); }
    c.translate(0, P.cok);
    const kalca = [0, -46], boyun = [Math.sin(P.egim) * 32, -46 - Math.cos(P.egim) * 32];
    const ux = (boyun[0] - kalca[0]) / 32, uy = (boyun[1] - kalca[1]) / 32;
    const G = (m, y = 0) => [kalca[0] + ux * m - uy * y, kalca[1] + uy * m + ux * y];
    const nok = (p, a, u) => [p[0] + Math.sin(a) * u, p[1] + Math.cos(a) * u];
    const uzuv = (kok, [a, b], u1, u2) => { const d = nok(kok, a, u1); return [kok, d, nok(d, b, u2)]; };
    const orta = (a, b, q) => [ara_(a[0], b[0], q), ara_(a[1], b[1], q)];
    const bacak = P.b.map((a) => uzuv(kalca, a, 23, 23));
    const kol = P.kl.map((a) => uzuv(G(27), a, 18, 17));
    for (const n of [bacak[1], kol[1], [kalca, boyun], bacak[0], kol[0]]) hat(c, n, 'rgba(255,255,255,.92)', 10);
    const bacakCiz = (n) => {
      hat(c, n, KOYU, 5.2);
      if (!kiz && g.alt) hat(c, [n[0], n[1], orta(n[1], n[2], 0.82)], g.alt, 6);
      elips(c, n[2][0] + 3, n[2][1], 6.5, 3.8, g.ayakkabi || KOYU, KOYU, 1.5);
    };
    const kolCiz = (n) => {
      hat(c, n, KOYU, 4.6);
      if (kiz) hat(c, [n[0], orta(n[0], n[1], 0.6)], g.elbise, 6.4);
      else if (g.ust) hat(c, g.uzun ? [n[0], n[1], orta(n[1], n[2], 0.76)] : [n[0], orta(n[0], n[1], 0.78)], g.ust, 6.6);
      elips(c, n[2][0], n[2][1], 3.6, 3.6, g.eldiven || TEN, KOYU, 1.5);
    };
    bacakCiz(bacak[1]);
    kolCiz(kol[1]);
    bacakCiz(bacak[0]);
    if (kiz) {
      cokgen(c, [G(30, -6), G(30, 6), G(-16, 15), G(-16, -15)], g.elbise, KOYU);
      for (const [m, y] of [[16, -2], [4, 6], [-5, -7], [-9, 4]]) { const p = G(m, y); elips(c, p[0], p[1], 1.8, 1.8, 'rgba(255,255,255,.85)'); }
    } else {
      const alt = g.uzun ? -13 : -3, en = g.uzun ? 12.5 : 8;
      cokgen(c, [G(31, -9), G(31, 9), G(alt, en), G(alt, -en)], g.ust || '#4a90e2', KOYU);
      if (g.uzun) for (const m of [20, 10, 0]) { const p = G(m, 4); elips(c, p[0], p[1], 1.9, 1.9, '#fff'); }
      if (g.cizgi) for (const m of [23, 14, 5]) hat(c, [G(m, -7.4), G(m, 7.4)], 'rgba(255,255,255,.75)', 2.2);
    }
    if (g.atki) {
      const u = G(29, -6);
      hat(c, [u, [u[0] - 11 - Math.sin(t * 6) * 2, u[1] + 9 + Math.cos(t * 6) * 1.5]], g.atki, 5.6);
      hat(c, [G(31, -7.5), G(31, 7.5)], g.atki, 7);
    }
    const kr = T.boy > 0.9 ? 14.5 : 17;
    const kafa = [boyun[0] + ux * (kr - 0.5), boyun[1] + uy * (kr - 0.5)];
    sacArkada(c, k.tur, kafa[0], kafa[1], kr);
    elips(c, kafa[0], kafa[1], kr + 2.6, kr + 2.6, 'rgba(255,255,255,.92)');
    elips(c, kafa[0], kafa[1], kr, kr, TEN, KOYU, 2.4);
    sacOnde(c, k, kafa[0], kafa[1], kr);
    yuzCiz(c, k, kafa[0], kafa[1], kr, t);
    kolCiz(kol[0]);
    const el1 = kol[0][2], el2 = kol[1][2];
    if (k.semsiye) {
      const ust = [el1[0] + 3, el1[1] - 52];
      hat(c, [[el1[0], el1[1] + 4], ust], KOYU, 2.6);
      for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(ust[0] - 4, ust[1] + 6); c.arc(ust[0] - 4, ust[1] + 6, 38, 3.1416 + i * 0.7854, 3.1416 + (i + 1) * 0.7854); c.closePath(); c.fillStyle = i % 2 ? '#ffd23e' : '#e8335a'; c.fill(); c.strokeStyle = KOYU; c.lineWidth = 1.6; c.stroke(); }
    }
    if (k.kurek) { const uc = [el1[0] + 20, Math.min(-2, el1[1] + 24)]; hat(c, [[el2[0], el2[1]], el1, uc], '#8a5a34', 4); elips(c, uc[0] + 5, uc[1] + 3, 10, 7, '#9fb0c8', KOYU, 1.6); }
    if (k.sepet) cokgen(c, [[kafa[0] - 23, kafa[1] - kr - 20], [kafa[0] + 23, kafa[1] - kr - 20], [kafa[0] + 15, kafa[1] - kr - 3], [kafa[0] - 15, kafa[1] - kr - 3]], '#c98a4b', KOYU);
    if (k.canta) { kutu(c, el2[0] - 11, el2[1] + 2, 22, 16, 3, '#8a4b2a', KOYU, 1.8); hat(c, [[el2[0] - 5, el2[1] + 2], [el2[0], el2[1] - 3], [el2[0] + 5, el2[1] + 2]], KOYU, 1.8); }
    c.restore();
    k.kx = k.x + kafa[0] * oc * yon;
    k.ky = k.y + (k.dy || 0) + (kafa[1] + P.cok) * oc;
    k.kr = kr * oc;
  }
  /* yastıktaki baş (yatarken) */
  function yatanBas(c, k, x, y, t) {
    c.save(); c.translate(x, y); c.rotate(-0.3);
    elips(c, 0, 0, 17, 17, 'rgba(255,255,255,.92)');
    elips(c, 0, 0, 14.5, 14.5, TEN, KOYU, 2.4);
    sacOnde(c, { tur: k.tur, kiyafet: {} }, 0, 0, 14.5);
    yuzCiz(c, k, 0, 0, 14.5, t);
    c.restore();
    k.kx = x; k.ky = y; k.kr = 15;
  }

  /* ====================================================================== MEVSİM, GÖK, YAZILAR */
  const MEVSIMLER = ['ilkbahar', 'yaz', 'guz', 'kis'];
  const MEVSIM_AD = { ilkbahar: 'İlkbahar', yaz: 'Yaz', guz: 'Güz', kis: 'Kış' };
  const simdikiMevsim = () => { const a = new Date().getMonth(); return a === 11 || a < 2 ? 'kis' : a < 5 ? 'ilkbahar' : a < 8 ? 'yaz' : 'guz'; };
  const gununMevsimi = (gun) => MEVSIMLER[(MEVSIMLER.indexOf(simdikiMevsim()) + gun - 1) % 4];
  const GOK = { gece: ['#0d0f2e', '#38307a'], safak: ['#6a6bd4', '#ffc79c'], gunduz: ['#3d9ff0', '#d4f1ff'], aksam: ['#47307f', '#ff9a62'] };
  const PAL = {
    ilkbahar: { dag: '#8f9fd8', tepe: '#93d491', zemin: '#55ad4a', on: '#469a3e', yol: '#eed59a', yaprak: ['#4caf50', '#6cc46e', '#f7a1c4'] },
    yaz: { dag: '#7d93d6', tepe: '#b3d85c', zemin: '#5eac37', on: '#4f9a2c', yol: '#f3d896', yaprak: ['#2e8b3e', '#46a64e', '#57b94a'] },
    guz: { dag: '#9d86b6', tepe: '#e2a458', zemin: '#b08a38', on: '#98732b', yol: '#dcb87a', yaprak: ['#ec742c', '#cc452e', '#f4b233'] },
    kis: { dag: '#a9b8e2', tepe: '#dde8fc', zemin: '#eef4ff', on: '#dae5fa', yol: '#c9d4ea', yaprak: ['#6f8fb5', '#87a4c8', '#5f7ea6'] },
  };
  const HEDEF = { is: { ik: '🏢', yol: 'İş yolu', git: 'İşe' }, pazar: { ik: '🧺', yol: 'Pazar yolu', git: 'Pazara' }, park: { ik: '🌳', yol: 'Park yolu', git: 'Parka' } };
  const gununHedefi = (gun) => ['is', 'pazar', 'is', 'park'][(gun - 1) % 4];
  const SABAH = { ilkbahar: 'Ayy, üstüm açıldı! Kuşlar çoktan uyanmış. Tamam, kalkıyorum.', yaz: 'Offf, güneş tam gözüme geldi! Tamam tamam, kalkıyorum.', guz: 'Brr, serin bir güz sabahı… Kalktım, kalktım!', kis: 'Brrrr, buz gibi! Kış sabahında yorgan çekilir mi? Neyse, kalktım.' };
  const GIYIN = { ilkbahar: 'Hava ılık, bugün tişörtüm yeter.', yaz: 'Yaz günü: ince tişört ve kasket!', guz: 'Güz geldi: uzun yağmurluğumu ve atkımı giydim.', kis: 'Kış bu: mont, bere, atkı, eldiven… hazırım!' };
  /* konuşmalar: [kim, söylenen, balonda görünen resim, gülüş] */
  const VEDA = [
    [['anne', 'Kahvaltı hazır! Taze simit de aldım.', '🥯☕😊'], ['kucuk', 'Akşam oyun oynayacağız, söz mü?', '🎲🤞❓'], ['baba', 'Söz! Akşama görüşürüz.', '👋💚', true]],
    [['buyuk', 'Baba, atkını ters takmışsın!', '🧣🔄😆', true], ['baba', 'Moda bu, moda!', '😎✨'], ['anne', 'Yolda dikkatli ol.', '🚶⚠️❤️']],
    [['kucuk', 'Yoldan bana güzel bir taş getir!', '🪨🎁🙏'], ['baba', 'En parlağını bulacağım.', '💎👍'], ['anne', 'Akşama sıcak çorba var, geç kalma.', '🍲🕖', true]],
  ];
  const AKSAM = [
    [['kucuk', 'Babaaa! Hoş geldin!', '👨‍👧❤️🎉'], ['anne', 'Hoş geldin. Yolda çok yoruldun galiba?', '🏠😊❓'], ['baba', 'Bir de bana sor! Karşıma neler çıktı neler…', '🌊⛰️😅', true], ['buyuk', 'Anlat anlat! En zoru hangisiydi?', '🤔⭐❓'], ['baba', 'Neyse ki bir dostum bana yol gösterdi.', '🤝📱😊'], ['anne', 'O dostuna bizden bir tabak çorba!', '🍲🎁😄', true]],
    [['anne', 'Kızlar bugün sana sürpriz hazırladı.', '🎁🤫✨'], ['kucuk', 'Senin resmini yaptım! Kulakların biraz büyük oldu.', '🎨👂😆', true], ['baba', 'Harika olmuş! Hemen buzdolabına asalım.', '🖼️🧲👍'], ['buyuk', 'Ben de matematikten yüz aldım.', '📘💯🏅'], ['baba', 'Aferin benim zeki kızıma!', '👏🌟🥰', true]],
    [['buyuk', 'Baba, hafta sonu pikniğe gidelim mi?', '🧺🌳❓'], ['baba', 'Olur! Ama sandviçleri ben yapacağım.', '🥪👨‍🍳💪'], ['anne', 'Geçen sefer ekmeği yakmıştın.', '🔥🍞😂', true], ['kucuk', 'Ben en çok uçurtma uçurmak istiyorum!', '🪁💨😍'], ['baba', 'Anlaştık. Hep beraber!', '🤗👨‍👩‍👧‍👧', true]],
    [['kucuk', 'Dişim sallanıyor!', '🦷😮😬'], ['anne', 'Merak etme, yenisi gelecek.', '😊🦷✨'], ['baba', 'Benimki bir elmayı ısırınca çıkmıştı!', '🍎🦷😆', true], ['buyuk', 'Baba, yine abartıyorsun.', '🙄😄', true]],
  ];
  const OYUNLAR = ['saklambac', 'balon', 'top'];
  const OYUN_SORU = { saklambac: 'Küçük kızım saklambaç oynamak istiyor. Onu bulmama yardım eder misin?', balon: 'Kızlar bir sürü balon şişirmiş! Patlatalım mı?', top: 'Kızlar top atacak, ben yakalayacağım. Bana yardım eder misin?' };
  const NAPIYOR = {
    karanlik: { resim: '🌙😨💡', metin: 'Karanlıkta oturuyorum ve biraz korkuyorum. Lambanın ipini aşağı çeker misin?', poz: 'korku' },
    aydinlik: { resim: '💡😌🤝', metin: 'Aydınlıkta rahatladım; seninle tanışıyorum!', poz: 'el' },
    uyku: { resim: '😴💤🪁', metin: 'Uyuyorum… Rüyamda uçurtmayla uçuyorum.' },
    sabah: { resim: '🥱⏰🛏️', metin: 'Beş dakika daha uyumaya çalışıyorum. Yorganı çekersen kalkarım.' },
    giyin: { resim: '👕🧦🚪', metin: 'Giyindim, evden çıkmaya hazırlanıyorum.', poz: 'el' },
    veda: { resim: '👋👨‍👩‍👧‍👧🚪', metin: 'Evden çıkmadan önce ailemle vedalaşıyorum.', poz: 'el' },
    is: { resim: '📄🖋️😅', metin: 'İşteyim; masama uçuşan evrakları damgalıyorum.', poz: 'dusun' },
    pazar: { resim: '🍎🧺😋', metin: 'Pazardayım; kızlar için elma topluyorum.', poz: 'sevin' },
    park: { resim: '🌳🎈👧', metin: 'Parkta kızlarla balon oyunu oynuyoruz.', poz: 'sevin' },
    ev: { resim: '🏠👨‍👩‍👧‍👧❤️', metin: 'Ailemle sohbet ediyorum. Günün en güzel saati.', poz: 'sevin' },
    oyun: { resim: '🎉😄🙌', metin: 'Oyun oynuyoruz! Sen de yardım et.', poz: 'sevin' },
    gece: { resim: '🌙🛏️💡', metin: 'Yatmaya hazırlanıyorum. Işığı kapatmak için ipi çekmen yeter.', poz: 'el' },
  };
  const yolda = (hedef) => (hedef === 'ev'
    ? { resim: '🚶🏠❤️', metin: 'Eve dönüyorum. Kızlar beni bekliyor.', poz: 'el' }
    : { resim: `🚶${HEDEF[hedef].ik}⏱️`, metin: `${HEDEF[hedef].git} yürüyorum. Yolda karşıma ne çıkacak merak ediyorum.`, poz: 'el' });

  /* ====================================================================== OYUN MOTORU */
  const IPTAL = Symbol('iptal');
  let O = null, R = null;
  /** Her karede f(dt) çağrılır; true dönünce söz yerine gelir. Duraklatılınca bekler. */
  function gorev(f, { durmaz = false } = {}) {
    return new Promise((tamam, iptal) => { if (!O) iptal(IPTAL); else O.isler.push({ f, tamam, iptal, durmaz }); });
  }
  const bekle = (sn) => { let k = 0; return gorev((dt) => (k += dt) >= sn); };
  const akit = (sn, f) => { let k = 0; return gorev((dt) => { k = Math.min(1, k + dt / sn); f(k); return k >= 1; }); };
  function git(x, hiz = 74, poz = 'yuru', k = O.adam) {
    if (Math.abs(x - k.x) > 1) k.yon = Math.sign(x - k.x);
    return gorev((dt) => {
      const d = x - k.x, adim = hiz * dt, once = Math.floor(k.faz / Math.PI);
      k.faz += dt * (4 + hiz / 14);
      if (k === O.adam && Math.floor(k.faz / Math.PI) !== once) EFEKT.adim();
      if (Math.abs(d) <= adim) { k.x = x; k.poz = 'dur'; return true; }
      k.x += Math.sign(d) * adim;
      k.poz = poz;
      return false;
    });
  }
  function sicra(x, yuk, sn, sonDy = 0) {
    const a = O.adam, x0 = a.x, y0 = a.dy;
    a.poz = 'zipla';
    EFEKT.zip();
    return akit(sn, (k) => { a.x = ara_(x0, x, k); a.dy = ara_(y0, sonDy, k) - Math.sin(Math.PI * k) * yuk; if (k >= 1) a.poz = 'dur'; });
  }
  function serp(x, y, renk_, n = 12, { hiz = 120, g = 260, tip = 'nokta' } = {}) {
    for (let i = 0; i < n; i++) { const a = rastgele(0, 6.28), v = rastgele(hiz * 0.3, hiz); O.parca.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - hiz * 0.4, g, tip, renk: Array.isArray(renk_) ? birini(renk_) : renk_, don: a, omur: rastgele(0.5, 1.1) }); }
  }

  const kisi = (kim) => (kim === 'baba' ? O.adam : O.aile.find((k) => k.tur === kim));
  function balonEkle(anahtar, kim, resim) {
    balonSil(anahtar);
    const kutu_ = el('div', `oy-balon k-${kim}${resim ? ' resim' : ''}${anahtar === 'nap' ? ' nap' : ''}`);
    if (TURLER[kim].ad) kutu_.appendChild(el('small', '', TURLER[kim].ad));
    const p = el('p');
    kutu_.appendChild(p);
    R.katman.appendChild(kutu_);
    const b = { kutu: kutu_, p, kim };
    O.balonlar.set(anahtar, b);
    return b;
  }
  function balonSil(anahtar, b) {
    const x = O.balonlar.get(anahtar);
    if (x && (!b || x === b)) { x.kutu.remove(); O.balonlar.delete(anahtar); }
  }
  const balonlariSil = () => { for (const a of [...O.balonlar.keys()]) balonSil(a); };
  /** Balonda yazarak (ya da resimlerle) ve cızırdayarak konuşur */
  async function soyle(kim, metin, { resim, sure, kes } = {}) {
    if (kes && kes()) return;
    const b = balonEkle(kim, kim, !!resim);
    const k = kisi(kim);
    const harfler = parcala(resim || metin);
    const hiz = resim ? 6 : 34;
    let t = 0, n = 0;
    O.atla = false;
    await gorev((dt) => {
      if (kes && kes()) return true;
      t += dt;
      const h = O.atla ? harfler.length : Math.min(harfler.length, Math.floor(t * hiz) + 1);
      if (h > n) {
        if (resim) for (let i = 0; i < 3; i++) cizirti(kim, harfler[h - 1], i * 0.075);
        else if (Math.floor(h / 3) > Math.floor(n / 3)) cizirti(kim, harfler[h - 1]);
        n = h;
        b.p.textContent = harfler.slice(0, n).join('');
      }
      const bitti = n >= harfler.length && (!resim || O.atla || t > harfler.length / hiz + 0.25);
      k.agiz = bitti ? 0 : Math.abs(Math.sin(O.t * 19));
      return bitti;
    });
    k.agiz = 0;
    O.atla = false;
    let gecen = 0;
    const kalsin = sure ?? sinirla(1.2 + metin.length * 0.045, 1.8, 6);
    await gorev((dt) => (gecen += dt) >= kalsin || O.atla || !!(kes && kes()));
    k.agiz = 0;
    O.atla = false;
    balonSil(kim, b);
  }
  /** Seçenekli soru penceresi (soru cızırtıyla yazılır) */
  function secim(soru, secenekler) {
    return new Promise((tamam, iptal) => {
      if (!O) { iptal(IPTAL); return; }
      const p = R.secim;
      p.textContent = '';
      const q = el('p', 'oy-soru');
      const liste = el('div', 'oy-secenekler');
      secenekler.forEach((s, i) => {
        const b = dugme(`oy-sec r${i}`, undefined, () => {
          if (!O || O.bekleyen !== bekleyen) return;
          if (O.nap) napBitir();
          p.hidden = true;
          O.bekleyen = null;
          O.adam.agiz = 0;
          sesHazirla();
          EFEKT.tik();
          tamam(i);
        });
        b.append(el('span', 'oy-ikon', s.ik), el('span', 'oy-sec-ad', s.ad));
        b.disabled = !!s.kapali;
        liste.appendChild(b);
      });
      p.append(q, liste);
      p.hidden = false;
      const bekleyen = { iptal, sec: (i) => { const b = liste.children[i]; if (b) b.click(); } };
      O.bekleyen = bekleyen;
      const harf = Array.from(soru);
      let t = 0, n = 0;
      gorev((dt) => {
        if (O.bekleyen !== bekleyen) return true;
        t += dt;
        const h = Math.min(harf.length, Math.floor(t * 42) + 1);
        if (h > n) { if (Math.floor(h / 3) > Math.floor(n / 3)) cizirti('baba', harf[h - 1]); n = h; q.textContent = harf.slice(0, n).join(''); }
        O.adam.agiz = n < harf.length ? Math.abs(Math.sin(O.t * 19)) : 0;
        return n >= harf.length;
      }).catch(() => {});
    });
  }

  /* ---------------------------------------------------------------- pencere, “Napıyorsun?”, sohbet */
  function pencereAc(baslik, icerik) {
    pencereKapat(true);
    O.durdu++;
    O.pencereAcik = true;
    const k = el('div', 'oy-kutu');
    const tamam = dugme('oy-tamam', 'Tamam', () => pencereKapat());
    k.append(el('h3', '', baslik), icerik, tamam);
    R.pencere.textContent = '';
    R.pencere.appendChild(k);
    R.pencere.hidden = false;
    tamam.focus({ preventScroll: true });
  }
  function pencereKapat(yalniz) {
    if (!O || !O.pencereAcik) return;
    O.pencereAcik = false;
    O.durdu = Math.max(0, O.durdu - 1);
    R.pencere.hidden = true;
    R.pencere.textContent = '';
    R.sahne.focus({ preventScroll: true });
    if (!yalniz && O.nap) napBitir();
  }
  function napiyorsun() {
    if (!O || O.pencereAcik) return;
    sesHazirla();
    if (O.nap) { anlamadim(); return; }
    const n = (O.napiyor && O.napiyor()) || { resim: '🤔💭', metin: 'Düşünüyorum.', poz: 'dusun' };
    const a = O.adam;
    O.nap = { n, poz: a.poz, ruh: a.ruh, agiz: a.agiz };
    O.durdu++;
    if (n.poz && !['yat', 'yatakta', 'tirman', 'yuz', 'surun', 'zipla'].includes(a.poz)) a.poz = n.poz;
    R.katman.classList.add('nap');
    R.anlamadim.hidden = false;
    const b = balonEkle('nap', 'baba', true);
    const harf = parcala(n.resim), nap = O.nap;
    let t = 0, i = 0;
    gorev((dt) => {
      if (O.nap !== nap) return true;
      t += dt;
      const h = Math.min(harf.length, Math.floor(t * 5) + 1);
      if (h > i) { i = h; b.p.textContent = harf.slice(0, i).join(''); for (let q = 0; q < 3; q++) cizirti('baba', harf[i - 1], q * 0.075); }
      a.agiz = t < harf.length / 5 + 0.4 ? Math.abs(Math.sin(O.t * 19)) : 0;
      if (t > 9 && !O.pencereAcik) { napBitir(); return true; }
      return false;
    }, { durmaz: true }).catch(() => {});
  }
  function anlamadim() {
    if (!O || !O.nap) return;
    O.nap.sabit = true;
    pencereAc('Çöp Adam diyor ki:', el('p', 'oy-metin', O.nap.n.metin));
  }
  function napBitir() {
    if (!O || !O.nap) return;
    const a = O.adam, n = O.nap;
    O.nap = null;
    a.poz = n.poz; a.ruh = n.ruh; a.agiz = 0;
    O.durdu = Math.max(0, O.durdu - 1);
    balonSil('nap');
    R.katman.classList.remove('nap');
    R.anlamadim.hidden = true;
    pencereKapat(true);
  }
  async function sohbet(satirlar) {
    R.sohbet.hidden = false;
    R.sohbet.classList.add('yeni');
    for (const [kim, metin, resim, gul] of satirlar) {
      O.sohbetler.push([kim, metin]);
      const k = kisi(kim);
      if (kim !== 'baba') k.poz = birini(['el', 'dur', 'dur']);
      else k.poz = 'el';
      await soyle(kim, metin, { resim, sure: 1.7 });
      k.poz = 'dur';
      if (gul) {
        const herkes = [O.adam, ...O.aile].filter((x) => !x.gizli);
        herkes.forEach((x, i) => { x.poz = 'sevin'; x.agiz = 0.8; gulus(x.tur, i * 0.16); });
        serp(O.W / 2, O.yer - 170, ['#ffd23e', '#ff6f91', '#7ee0ff'], 16, { hiz: 90, g: 90 });
        await bekle(1.15);
        herkes.forEach((x) => { x.poz = 'dur'; x.agiz = 0; });
      }
    }
  }
  function sohbetPenceresi() {
    if (!O || !O.sohbetler.length) return;
    if (O.nap) napBitir();
    const l = el('ol', 'oy-sohbet-l');
    for (const [kim, metin] of O.sohbetler) {
      const li = el('li', `k-${kim}`);
      li.append(el('b', '', TURLER[kim].ad || 'Çöp Adam'), el('span', '', metin));
      l.appendChild(li);
    }
    pencereAc('Ne konuşuyorlar?', l);
    l.scrollTop = l.scrollHeight;
    R.sohbet.classList.remove('yeni');
  }

  /* ---------------------------------------------------------------- lamba ipi ve yorgan: tut, çek */
  function ipucuGoster(yazi, ok, konum) {
    O.ipucu = konum;
    R.ipucu.textContent = '';
    R.ipucu.append(el('span', 'oy-ok', ok), el('b', '', yazi));
    R.ipucu.hidden = false;
  }
  function ipucuGizle() { O.ipucu = null; R.ipucu.hidden = true; }
  function ipucuSalla() { R.ipucu.classList.remove('salla'); void R.ipucu.offsetWidth; R.ipucu.classList.add('salla'); }
  async function ipiCek(yazi, cekildi) {
    let bitti = false, y0 = 0;
    O.tutma = {
      bas: (x, y) => {
        const [bx, by] = boncuk();
        if (Math.abs(x - bx) < 48 && y > by - 120 && y < by + 55) { y0 = y - O.kordon; return true; }
        ipucuSalla();
        return false;
      },
      surukle: (x, y) => { O.kordon = sinirla(y - y0, 0, 60); if (O.kordon >= 44) bitti = true; },
      birak: () => { if (O.kordon >= 24) bitti = true; else if (!bitti) ipucuSalla(); },
      tus: (k) => { if (k !== 'ArrowUp') { O.kordon = 50; bitti = true; } },
    };
    ipucuGoster(yazi, '⬇', () => { const [bx, by] = boncuk(); return [bx, by + 16]; });
    await gorev(() => bitti);
    O.tutma = null;
    O.suruyor = false;
    ipucuGizle();
    EFEKT.tik();
    if (cekildi) cekildi();
  }
  async function yorganiCek(cekildi) {
    let bitti = false, p0 = [0, 0];
    O.tutma = {
      bas: (x, y) => {
        const bx = yatakX();
        if (x > bx + 20 && x < bx + 215 && y > O.yer - 125 && y < O.yer + 12) { p0 = [x - O.yorgan, y - O.yorgan]; return true; }
        ipucuSalla();
        return false;
      },
      surukle: (x, y) => { O.yorgan = sinirla(Math.max(x - p0[0], y - p0[1]), 0, 120); if (O.yorgan > 80) bitti = true; },
      birak: () => { if (O.yorgan >= 45) bitti = true; else if (!bitti) ipucuSalla(); },
      tus: () => { O.yorgan = 80; bitti = true; },
    };
    ipucuGoster('Yorganı tut, aşağı çek', '↘', () => [yatakX() + 126, O.yer + 18]);
    await gorev(() => bitti);
    O.tutma = null;
    O.suruyor = false;
    O.yorganUctu = true;
    ipucuGizle();
    EFEKT.fis();
    if (cekildi) cekildi();
    await akit(0.5, (k) => { O.ucus = k; });
  }

  /* ====================================================================== İÇ MEKÂNLAR */
  const ox = () => (O.W - O.Z) / 2;
  const yatakX = () => ox() + O.Z / 2 - 112;
  const lambaX = () => Math.min(ox() + O.Z - 34, yatakX() + 232);
  const boncuk = () => [lambaX(), O.yer - 168 + O.kordon];
  function pencere(c, x, y, w, h) {
    kutu(c, x - 7, y - 7, w + 14, h + 14, 9, '#fff3dc', KOYU, 2);
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, renk(O.gok[0])); g.addColorStop(1, renk(O.gok[1]));
    c.fillStyle = g; c.fillRect(x, y, w, h);
    if (O.saat === 'gece') {
      elips(c, x + w * 0.68, y + h * 0.3, 14, 14, '#fff2b8');
      elips(c, x + w * 0.6, y + h * 0.26, 12, 12, renk(O.gok[0]));
      for (let i = 0; i < 9; i++) elips(c, x + 7 + ((i * 37) % (w - 14)), y + 8 + ((i * 29) % (h - 24)), 1.2, 1.2, `rgba(255,255,255,${0.5 + 0.5 * Math.sin(O.t * 2 + i)})`);
    } else {
      elips(c, x + w * 0.7, y + h * (O.saat === 'aksam' ? 0.72 : 0.34), 13, 13, '#ffd94f');
      if (O.mevsim === 'kis') for (let i = 0; i < 14; i++) elips(c, x + 4 + ((i * 31) % (w - 8)), y + ((i * 23 + O.t * 22) % (h - 4)) + 2, 1.8, 1.8, '#fff');
      c.fillStyle = PAL[O.mevsim].zemin; c.beginPath(); c.moveTo(x, y + h); c.quadraticCurveTo(x + w * 0.35, y + h * 0.68, x + w, y + h * 0.86); c.lineTo(x + w, y + h); c.closePath(); c.fill();
    }
    hat(c, [[x + w / 2, y], [x + w / 2, y + h]], '#fff3dc', 5);
    hat(c, [[x, y + h / 2], [x + w, y + h / 2]], '#fff3dc', 5);
    cokgen(c, [[x - 13, y - 12], [x + 17, y - 12], [x + 4, y + h * 0.55], [x - 13, y + h + 8]], '#ff6f91', KOYU, 1.5);
    cokgen(c, [[x + w + 13, y - 12], [x + w - 17, y - 12], [x + w - 4, y + h * 0.55], [x + w + 13, y + h + 8]], '#ff6f91', KOYU, 1.5);
    hat(c, [[x - 18, y - 12], [x + w + 18, y - 12]], '#8a5a34', 5);
  }
  function oda_duvar(c, ust, alt, desen) {
    const g = c.createLinearGradient(0, 0, 0, O.yer);
    g.addColorStop(0, ust); g.addColorStop(1, alt);
    c.fillStyle = g; c.fillRect(0, 0, O.W, O.yer);
    c.fillStyle = desen;
    for (let j = 0, y = O.yer - 34; y > -10; y -= 48, j++) for (let x = 10 + (j % 2) * 22; x < O.W; x += 44) { c.beginPath(); c.arc(x, y, 3.2, 0, 6.2832); c.fill(); }
  }
  function tahtaZemin(c, taban, cizgi) {
    c.fillStyle = taban; c.fillRect(0, O.yer, O.W, O.H - O.yer);
    for (let j = 0, y = O.yer + 4; y < O.H; y += 22, j++) { hat(c, [[0, y + 18], [O.W, y + 18]], cizgi, 1.4); for (let x = (j % 2) * 60 + 20; x < O.W; x += 130) hat(c, [[x, y], [x, y + 18]], cizgi, 1.4); }
    hat(c, [[0, O.yer], [O.W, O.yer]], KOYU, 2.5);
  }
  function yorganCiz(c, bx) {
    const yatiyor = O.adam.poz === 'yat';
    const ust = O.yer - (yatiyor ? 77 : 66), sol = bx + (yatiyor ? 44 : 66), u = O.ucus;
    c.save();
    c.translate(O.yorgan * 0.9 + u * 40, O.yorgan * 0.22 + u * 40);
    if (u) { c.translate(bx + 150, O.yer - 30); c.rotate(u * 0.12); c.scale(1 - u * 0.42, 1 - u * 0.5); c.translate(-(bx + 150), -(O.yer - 30)); }
    const yol = new Path2D(); // çizgiler çizilirken yorganın kenarı kaybolmasın
    yol.moveTo(sol - 2, O.yer - 36);
    yol.quadraticCurveTo(sol - 6, ust, sol + 20, ust + 1);
    yol.bezierCurveTo(sol + 56, ust - 11, bx + 150, ust + 12, bx + 190, ust + 17);
    yol.quadraticCurveTo(bx + 204, O.yer - 40, bx + 196, O.yer - 14);
    yol.quadraticCurveTo((sol + bx + 196) / 2, O.yer - 5, sol - 3, O.yer - 17);
    yol.closePath();
    c.fillStyle = '#ff6b8b'; c.fill(yol);
    c.save(); c.clip(yol); for (let x = sol; x < bx + 236; x += 28) hat(c, [[x, ust - 22], [x - 24, O.yer]], '#ffd166', 8); c.restore();
    c.strokeStyle = KOYU; c.lineWidth = 2.4; c.stroke(yol);
    hat(c, [[sol + 1, O.yer - 38], [sol + 3, ust + 9], [sol + 20, ust + 3]], '#fff', 7);
    c.restore();
  }
  function lambaCiz(c) {
    const x = lambaX(), ust = O.yer - 300;
    hat(c, [[x, 0], [x, ust]], KOYU, 2);
    if (O.isik) {
      const g = c.createRadialGradient(x, ust + 42, 4, x, ust + 42, 250);
      g.addColorStop(0, 'rgba(255,236,150,.62)'); g.addColorStop(1, 'rgba(255,236,150,0)');
      c.fillStyle = g; c.fillRect(0, 0, O.W, O.H);
    }
    const [bx, by] = boncuk();
    hat(c, [[x + 9, ust + 36], [bx, by]], '#5a3b8c', 2.2);
    elips(c, x, ust + 38, 11, 10, O.isik ? '#fffbe0' : '#9a93b8', KOYU, 1.6);
    cokgen(c, [[x - 13, ust], [x + 13, ust], [x + 31, ust + 33], [x - 31, ust + 33]], '#ffb83e', KOYU, 2.4);
    elips(c, bx, by + 7, 7.5, 9, '#e8365c', KOYU, 2);
  }
  function karanlik(c) {
    if (O.saat !== 'gece') { c.fillStyle = 'rgba(30,20,80,.16)'; c.fillRect(0, 0, O.W, O.H); return; }
    c.fillStyle = 'rgba(6,5,28,.9)'; c.fillRect(0, 0, O.W, O.H);
    const px = ox() + 20, py = O.yer - 288;
    c.save(); c.globalAlpha = 0.6; pencere(c, px, py, 90, 104); c.restore();
    const g = c.createLinearGradient(px + 45, py + 40, lambaX(), O.yer);
    g.addColorStop(0, 'rgba(150,175,255,.24)'); g.addColorStop(1, 'rgba(150,175,255,.02)');
    cokgen(c, [[px, py + 104], [px + 90, py], [lambaX() + 46, O.yer - 70], [lambaX() - 70, O.yer + 20]], g);
    const [bx, by] = boncuk(), x = lambaX(), ust = O.yer - 300;
    hat(c, [[x, 0], [x, ust]], 'rgba(190,205,255,.28)', 1.6);
    cokgen(c, [[x - 13, ust], [x + 13, ust], [x + 31, ust + 33], [x - 31, ust + 33]], 'rgba(120,135,200,.28)', 'rgba(190,205,255,.45)', 1.4);
    hat(c, [[x + 9, ust + 36], [bx, by]], 'rgba(205,218,255,.62)', 1.8);
    const p = 0.55 + 0.45 * Math.sin(O.t * 3.2);
    elips(c, bx, by + 7, 13 + p * 3, 15 + p * 3, `rgba(170,195,255,${0.1 + p * 0.14})`);
    elips(c, bx, by + 7, 7, 8.5, 'rgba(214,226,255,.75)');
    elips(c, bx - 2.4, by + 4, 2, 2.4, '#fff');
    const a = O.adam;
    if (a.poz !== 'yat' && (O.t % 3.1) > 0.16) {
      const kay = Math.sin(O.t * 1.3) * 2;
      for (const d of [1, 11]) { elips(c, a.kx + d + kay, a.ky - 2, 3.6, 4.2, '#fff'); elips(c, a.kx + d + kay * 1.8, a.ky - 1.4, 1.7, 2, KOYU); }
    }
  }
  function cizOda(c) {
    const { yer } = O, bx = yatakX(), a = O.adam;
    oda_duvar(c, '#6754b4', '#9a83dc', 'rgba(255,255,255,.1)');
    tahtaZemin(c, '#a96b44', 'rgba(70,35,12,.4)');
    pencere(c, ox() + 20, yer - 288, 90, 104);
    /* komodin ve saat */
    kutu(c, bx + 204, yer - 38, 40, 38, 5, '#8e5a36', KOYU, 2);
    elips(c, bx + 224, yer - 50, 12, 12, '#ff5b6e', KOYU, 2); elips(c, bx + 224, yer - 50, 8, 8, '#fff');
    hat(c, [[bx + 224, yer - 55], [bx + 224, yer - 50], [bx + 228, yer - 48]], KOYU, 1.5);
    /* yatak */
    kutu(c, bx - 12, yer - 100, 18, 100, 7, '#7c4a2a', KOYU, 2);
    kutu(c, bx, yer - 40, 192, 26, 6, '#945d38', KOYU, 2);
    kutu(c, bx + 3, yer - 55, 188, 19, 9, '#fdf4ff', KOYU, 2);
    kutu(c, bx + 188, yer - 66, 14, 66, 6, '#7c4a2a', KOYU, 2);
    elips(c, bx + 30, yer - 63, 27, 12, '#fff', KOYU, 2);
    const yatakta = a.poz === 'yat' || a.poz === 'yatakta';
    if (a.poz === 'yat') yatanBas(c, a, bx + 31, yer - 73, O.t);
    else if (yatakta) cizKisi(c, a, O.t);
    yorganCiz(c, bx);
    if (!yatakta) cizKisi(c, a, O.t);
    lambaCiz(c);
    if (!O.isik) karanlik(c);
    if (a.ruh === 'uyku' && O.saat !== 'gunduz') {
      c.fillStyle = '#e8f0ff'; c.textAlign = 'center';
      for (let i = 0; i < 3; i++) { const k = (O.t * 0.45 + i / 3) % 1; c.globalAlpha = 1 - k; c.font = `800 ${12 + k * 16}px system-ui, sans-serif`; c.fillText('z', a.kx + 22 + k * 34 + Math.sin(k * 9) * 5, a.ky - 20 - k * 70); }
      c.globalAlpha = 1;
    }
  }
  const SAKLANMA = () => [
    { ad: 'dolap', x: ox() + O.Z * 0.185, w: 62, h: 142 },
    { ad: 'perde', x: ox() + O.Z * 0.41, w: 56, h: 158 },
    { ad: 'koltuk', x: ox() + O.Z * 0.66, w: 96, h: 66 },
    { ad: 'kutu', x: ox() + O.Z * 0.9, w: 54, h: 56 },
  ];
  function saklanmaEsyasi(c, e, acik) {
    const { yer } = O, x = e.x - e.w / 2, y = yer - e.h;
    c.save();
    if (acik) c.globalAlpha = 0.45;
    if (e.ad === 'dolap') { kutu(c, x, y, e.w, e.h, 6, '#a5693c', KOYU, 2.4); hat(c, [[e.x, y + 6], [e.x, yer - 6]], KOYU, 2); elips(c, e.x - 6, y + 76, 3, 3, '#ffd23e'); elips(c, e.x + 6, y + 76, 3, 3, '#ffd23e'); }
    else if (e.ad === 'perde') { hat(c, [[x - 6, y], [x + e.w + 6, y]], '#8a5a34', 6); cokgen(c, [[x, y], [x + e.w, y], [x + e.w + 5, yer - 4], [x - 5, yer - 4]], '#e8467a', KOYU, 2.4); for (let i = 1; i < 4; i++) hat(c, [[x + i * e.w / 4, y + 6], [x + i * e.w / 4 + (i - 2) * 3, yer - 8]], 'rgba(90,10,45,.35)', 3); }
    else if (e.ad === 'koltuk') { kutu(c, x, y, e.w, e.h - 20, 12, '#3fa7a0', KOYU, 2.4); kutu(c, x - 6, yer - 38, e.w + 12, 32, 9, '#4fc3b8', KOYU, 2.4); hat(c, [[x + 6, yer - 6], [x + 6, yer + 2]], KOYU, 4); hat(c, [[x + e.w - 6, yer - 6], [x + e.w - 6, yer + 2]], KOYU, 4); }
    else { kutu(c, x, y, e.w, e.h, 5, '#d9a45a', KOYU, 2.4); kutu(c, x - 5, y - 8, e.w + 10, 13, 4, '#e8bb74', KOYU, 2); hat(c, [[e.x, y + 8], [e.x, yer - 4]], '#b2753a', 7); }
    c.restore();
  }
  function cizSalon(c) {
    const { yer } = O, o = ox(), Z = O.Z, m = O.mini;
    oda_duvar(c, '#ff9f7a', '#ffd4a8', 'rgba(255,255,255,.22)');
    tahtaZemin(c, '#b27447', 'rgba(80,40,14,.38)');
    pencere(c, o + Z * 0.62, yer - 290, 88, 96);
    /* çocuk resmi */
    kutu(c, o + Z * 0.22, yer - 272, 70, 56, 5, '#fffdf2', '#a5693c', 5);
    elips(c, o + Z * 0.22 + 35, yer - 244, 12, 12, '#ffcc00', '#f07e00', 2);
    for (let i = 0; i < 8; i++) hat(c, [[o + Z * 0.22 + 35 + Math.cos(i * 0.785) * 16, yer - 244 + Math.sin(i * 0.785) * 16], [o + Z * 0.22 + 35 + Math.cos(i * 0.785) * 22, yer - 244 + Math.sin(i * 0.785) * 22]], '#f07e00', 2.4);
    /* tavan lambası */
    const lx = o + Z * 0.46;
    hat(c, [[lx, 0], [lx, yer - 318]], KOYU, 2);
    const g = c.createRadialGradient(lx, yer - 290, 4, lx, yer - 290, 230);
    g.addColorStop(0, 'rgba(255,240,170,.55)'); g.addColorStop(1, 'rgba(255,240,170,0)');
    c.fillStyle = g; c.fillRect(0, 0, O.W, O.H);
    cokgen(c, [[lx - 11, yer - 318], [lx + 11, yer - 318], [lx + 26, yer - 292], [lx - 26, yer - 292]], '#ffb83e', KOYU, 2.2);
    /* kapı */
    kutu(c, o - 8, yer - 150, 46, 150, 6, '#8e5a36', KOYU, 2.4); elips(c, o + 28, yer - 74, 3.6, 3.6, '#ffd23e', KOYU, 1);
    elips(c, o + Z * 0.55, yer + 34, Z * 0.44, 24, '#c0568e', KOYU, 2); elips(c, o + Z * 0.55, yer + 34, Z * 0.34, 16, '#f08cb4');
    if (m && m.tur === 'saklambac') {
      m.yerler.forEach((e, i) => {
        if (i === m.hedef && m.ipucu > 0 && kisi('kucuk').gizli) {
          const y = yer - e.h - 6 - Math.min(1, m.ipucu * 3) * 8, x = e.x + e.w * 0.24;
          elips(c, x, y, 11, 12, '#9a5524', KOYU, 1.6); elips(c, x - 3, y - 11, 4.5, 4.5, '#ff4f7b', KOYU, 1);
        }
        saklanmaEsyasi(c, e, m.acilan.has(i));
      });
      if (kisi('kucuk').onde) cizKisi(c, kisi('kucuk'), O.t);
      cizKisi(c, O.adam, O.t);
    } else {
      saklanmaEsyasi(c, { ad: 'koltuk', x: o + Z * 0.73, w: Z * 0.4, h: 78 }, false);
      for (const k of O.aile) cizKisi(c, k, O.t);
      cizKisi(c, O.adam, O.t);
    }
    if (O.saat === 'gece') { c.fillStyle = 'rgba(30,18,70,.2)'; c.fillRect(0, 0, O.W, O.H); }
  }
  function cizBuro(c) {
    const { yer } = O, o = ox(), Z = O.Z;
    oda_duvar(c, '#b9d6ff', '#e6f1ff', 'rgba(70,110,190,.1)');
    c.fillStyle = '#93a1c4'; c.fillRect(0, yer, O.W, O.H - yer); hat(c, [[0, yer], [O.W, yer]], KOYU, 2.5);
    const wx = o + 20, wy = yer - 290;
    pencere(c, wx, wy, 100, 104);
    for (const [dx, h, r] of [[6, 46, '#7d8bd0'], [30, 66, '#5f6cb8'], [58, 38, '#8f9bd8'], [78, 56, '#6b78c4']]) { c.fillStyle = r; c.fillRect(wx + dx, wy + 104 - h, 19, h); c.fillStyle = '#ffe58a'; for (let y = wy + 108 - h; y < wy + 98; y += 11) { c.fillRect(wx + dx + 4, y, 4, 4); c.fillRect(wx + dx + 11, y, 4, 4); } }
    const sx = o + Z * 0.74, sy = yer - 244;
    elips(c, sx, sy, 24, 24, '#fff', KOYU, 3);
    hat(c, [[sx, sy], [sx + Math.sin(O.t * 0.5) * 17, sy - Math.cos(O.t * 0.5) * 17]], KOYU, 2.4); hat(c, [[sx, sy], [sx + 9, sy + 5]], KOYU, 3);
    kutu(c, o + Z * 0.82, yer - 44, 30, 44, 5, '#e2703a', KOYU, 2);
    for (const [dx, dy] of [[-8, -62], [14, -72], [26, -56], [4, -88]]) elips(c, o + Z * 0.82 + 8 + dx, yer + dy + 10, 13, 17, '#3da85a', KOYU, 1.6);
    cizKisi(c, O.adam, O.t);
    const mx = o + Z * 0.2, mw = Z * 0.58;
    kutu(c, mx, yer - 46, mw, 12, 4, '#b57a48', KOYU, 2.4);
    kutu(c, mx + 8, yer - 34, mw - 16, 44, 4, '#9a6238', KOYU, 2.4);
    kutu(c, mx + mw - 70, yer - 92, 54, 38, 5, '#2f3566', KOYU, 2.4); kutu(c, mx + mw - 65, yer - 87, 44, 28, 3, '#7ee0ff'); hat(c, [[mx + mw - 43, yer - 54], [mx + mw - 43, yer - 46]], KOYU, 6);
    for (let i = 0; i < 4; i++) kutu(c, mx + 12 + (i % 2) * 3, yer - 52 - i * 6, 34, 6, 2, '#fff', KOYU, 1.2);
  }

  /* ====================================================================== DIŞ DÜNYA */
  function gokCiz(c, W, H, gok) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, renk(gok[0])); g.addColorStop(1, renk(gok[1]));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  function gokCisimleri(c, W, yer, saat, t) {
    if (saat === 'gece') {
      for (let i = 0; i < 60; i++) elips(c, (i * 131) % W, (i * 71) % (yer - 90), i % 7 ? 1.1 : 2, i % 7 ? 1.1 : 2, `rgba(255,255,255,${0.45 + 0.5 * Math.sin(t * 2 + i * 1.7)})`);
      elips(c, W * 0.78, yer * 0.2, 24, 24, '#fff2b8'); elips(c, W * 0.78 - 10, yer * 0.2 - 6, 21, 21, GOK.gece[0]);
      return;
    }
    const x = saat === 'safak' ? W * 0.18 : saat === 'aksam' ? W * 0.8 : W * 0.74, y = saat === 'gunduz' ? yer * 0.17 : yer * 0.56;
    const g = c.createRadialGradient(x, y, 6, x, y, 92);
    g.addColorStop(0, 'rgba(255,230,120,.85)'); g.addColorStop(1, 'rgba(255,230,120,0)');
    c.fillStyle = g; c.fillRect(x - 92, y - 92, 184, 184);
    elips(c, x, y, 25, 25, saat === 'aksam' ? '#ffb03a' : '#ffe054');
  }
  const kiriksayi = (i) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
  function bulutlar(c, W, yer, kay, t, koyu) {
    for (let i = Math.floor((kay + t * 7) / 170) - 1; i * 170 - kay - t * 7 < W + 90; i++) {
      const x = i * 170 - kay - t * 7 + kiriksayi(i) * 60, y = 44 + kiriksayi(i + 3) * Math.max(40, yer * 0.34), s = 0.7 + kiriksayi(i + 9) * 0.6;
      c.fillStyle = koyu || 'rgba(255,255,255,.86)';
      c.beginPath(); c.ellipse(x, y, 36 * s, 13 * s, 0, 0, 6.2832); c.ellipse(x - 12 * s, y - 8 * s, 15 * s, 13 * s, 0, 0, 6.2832); c.ellipse(x + 11 * s, y - 11 * s, 19 * s, 17 * s, 0, 0, 6.2832); c.fill();
    }
  }
  function daglar(c, W, yer, kay, dolgu, kar) {
    for (let i = Math.floor(kay / 190) - 1; i * 190 - kay < W + 190; i++) {
      const x = i * 190 - kay, h = 90 + kiriksayi(i) * 85;
      cokgen(c, [[x - 130, yer], [x, yer - h], [x + 135, yer]], dolgu);
      cokgen(c, [[x - 27, yer - h + 26 * h / 130], [x, yer - h], [x + 28, yer - h + 26 * h / 130], [x + 12, yer - h + 18], [x, yer - h + 30], [x - 13, yer - h + 17]], kar ? '#fff' : 'rgba(255,255,255,.75)');
    }
  }
  function tepeler(c, W, yer, kay, dolgu) {
    c.fillStyle = dolgu; c.beginPath(); c.moveTo(0, yer + 40);
    for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, yer - 38 - Math.sin((x + kay) / 83) * 17 - Math.sin((x + kay) / 37) * 7);
    c.lineTo(W + 12, yer + 40); c.closePath(); c.fill();
  }
  function agac(c, x, y, s, M, i, mevsim) {
    hat(c, [[x, y], [x, y - 30 * s]], '#7e5232', 7 * s);
    if (mevsim === 'kis') { for (let k = 0; k < 3; k++) cokgen(c, [[x - (24 - k * 5) * s, y - (20 + k * 17) * s], [x, y - (50 + k * 17) * s], [x + (24 - k * 5) * s, y - (20 + k * 17) * s]], M.yaprak[(i + 3000) % 3], null); cokgen(c, [[x - 8 * s, y - 72 * s], [x, y - 84 * s], [x + 8 * s, y - 72 * s]], '#fff'); return; }
    const r = M.yaprak[(i + 3000) % 3];
    elips(c, x, y - 46 * s, 22 * s, 21 * s, r); elips(c, x - 15 * s, y - 35 * s, 14 * s, 13 * s, r); elips(c, x + 16 * s, y - 36 * s, 13 * s, 12 * s, r);
  }
  function agaclar(c, W, yer, kay, M, mevsim) {
    for (let i = Math.floor(kay / 118) - 1; i * 118 - kay < W + 60; i++) agac(c, i * 118 - kay + kiriksayi(i) * 50, yer + 2, 0.7 + kiriksayi(i + 5) * 0.45, M, i, mevsim);
  }
  function zeminCiz(c, W, H, yer, kam, M) {
    c.fillStyle = M.zemin; c.fillRect(0, yer, W, H - yer);
    c.fillStyle = M.yol; c.fillRect(0, yer + 4, W, 17);
    c.fillStyle = M.on; c.fillRect(0, yer + 40, W, H - yer - 40);
    for (let i = Math.floor(kam / 41) - 1; i * 41 - kam < W + 41; i++) {
      const x = i * 41 - kam + kiriksayi(i) * 24, y = yer + 34 + kiriksayi(i + 7) * Math.max(14, H - yer - 44);
      if (O && O.mevsim === 'kis') elips(c, x, y, 7, 2.6, '#fff');
      else if (kiriksayi(i + 2) > 0.5) { elips(c, x, y, 3.4, 3.4, ['#fff', '#ff8fa8', '#ffd23e', '#b69cff'][(i + 400) % 4]); elips(c, x, y, 1.3, 1.3, '#f2a11d'); }
      else hat(c, [[x - 4, y - 5], [x, y + 2], [x + 4, y - 6]], 'rgba(30,90,20,.4)', 1.8);
    }
    hat(c, [[0, yer], [W, yer]], 'rgba(30,27,58,.45)', 2);
  }
  function evCiz(c, x, yer, mevsim, isikli) {
    kutu(c, x - 52, yer - 96, 104, 100, 4, '#ffe3b8', KOYU, 2.4);
    kutu(c, x + 20, yer - 138, 15, 32, 2, '#a4503a', KOYU, 2);
    for (let i = 0; i < 3; i++) elips(c, x + 29 + i * 8, yer - 150 - i * 15, 7 + i * 2, 6 + i * 2, `rgba(255,255,255,${0.75 - i * 0.2})`);
    cokgen(c, [[x - 66, yer - 94], [x, yer - 144], [x + 66, yer - 94]], mevsim === 'kis' ? '#f4f8ff' : '#e2474f', KOYU, 2.4);
    kutu(c, x - 13, yer - 52, 28, 56, 12, '#8e5a36', KOYU, 2.2); elips(c, x + 8, yer - 24, 2.6, 2.6, '#ffd23e');
    for (const dx of [-42, 24]) { kutu(c, x + dx, yer - 74, 20, 20, 4, isikli ? '#ffe27a' : '#bfe6ff', KOYU, 2); hat(c, [[x + dx + 10, yer - 74], [x + dx + 10, yer - 54]], KOYU, 1.4); hat(c, [[x + dx, yer - 64], [x + dx + 20, yer - 64]], KOYU, 1.4); }
  }
  function tabela(c, x, y, yazi, dolgu) {
    c.font = '800 13px system-ui, "Segoe UI", sans-serif';
    const w = c.measureText(yazi).width + 20;
    kutu(c, x - w / 2, y - 12, w, 22, 6, dolgu, KOYU, 2);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(yazi, x, y);
    c.textBaseline = 'alphabetic';
  }
  function binaCiz(c, tur, x, yer, mevsim, isikli) {
    if (tur === 'ev') { evCiz(c, x, yer, mevsim, isikli); tabela(c, x, yer - 162, 'EVİMİZ', '#e2474f'); return; }
    if (tur === 'is') {
      kutu(c, x - 55, yer - 190, 112, 194, 5, '#5f7fd6', KOYU, 2.4);
      for (let y = yer - 174; y < yer - 62; y += 32) for (let dx = -42; dx < 40; dx += 32) kutu(c, x + dx, y, 22, 20, 3, isikli ? '#ffe27a' : '#cdeeff', KOYU, 1.6);
      kutu(c, x - 18, yer - 46, 38, 50, 5, '#2f3a78', KOYU, 2.2);
      tabela(c, x, yer - 204, 'İŞ YERİ', '#2f3a78');
      return;
    }
    if (tur === 'pazar') {
      [[-70, '#e8365c'], [14, '#1fb59a']].forEach(([dx, r]) => {
        hat(c, [[x + dx, yer + 4], [x + dx, yer - 82]], '#7e5232', 5); hat(c, [[x + dx + 66, yer + 4], [x + dx + 66, yer - 82]], '#7e5232', 5);
        for (let i = 0; i < 6; i++) cokgen(c, [[x + dx - 6 + i * 13, yer - 100], [x + dx - 6 + (i + 1) * 13, yer - 100], [x + dx - 6 + (i + 1) * 13, yer - 76], [x + dx + i * 13, yer - 69], [x + dx - 6 + i * 13, yer - 76]], i % 2 ? '#fff' : r, KOYU, 1.4);
        kutu(c, x + dx - 4, yer - 36, 74, 40, 4, '#d9a45a', KOYU, 2.2);
        for (let i = 0; i < 6; i++) elips(c, x + dx + 6 + i * 11, yer - 41 - (i % 2) * 4, 6.5, 6.5, ['#e8365c', '#ff9f1c', '#6cc46e'][(i + (dx > 0 ? 1 : 0)) % 3], KOYU, 1.2);
      });
      tabela(c, x, yer - 122, 'PAZAR', '#e2703a');
      return;
    }
    hat(c, [[x - 70, yer + 4], [x - 46, yer - 96], [x - 22, yer + 4]], '#e8365c', 6); hat(c, [[x + 22, yer + 4], [x + 46, yer - 96], [x + 70, yer + 4]], '#e8365c', 6); hat(c, [[x - 46, yer - 96], [x + 46, yer - 96]], '#e8365c', 6);
    const s = Math.sin((O ? O.t : 0) * 2) * 14;
    hat(c, [[x - 14, yer - 96], [x - 14 + s, yer - 32]], KOYU, 2); hat(c, [[x + 14, yer - 96], [x + 14 + s, yer - 32]], KOYU, 2); kutu(c, x - 19 + s, yer - 34, 38, 8, 3, '#ffd23e', KOYU, 1.8);
    tabela(c, x, yer - 116, 'PARK', '#2f9e6b');
  }

  /* ====================================================================== ENGELLER
     gel: yanına varınca olan; oyna(e, dur, ileri, iyi): seçilen yolun canlandırması */
  const donus = async (dur) => { const a = O.adam; a.don = 0; await git(dur, 120, 'kos'); a.yon = 1; };
  const ENGEL = {
    dere: {
      w: 132, resim: '🌊🤔❓', napiyor: 'Önümde kocaman bir dere var; nasıl geçeceğimi düşünüyorum.', soru: 'Önümde kocaman bir dere var! Nasıl geçeyim?',
      secenekler: [
        { ik: '🪨', ad: 'Taşlara basarak geç', iyi: true, yanit: 'Hop, hop, hop! Kupkuru geçtim.', oyna: async (e, s, ileri) => { e.d.tas = true; await bekle(0.5); for (const x of [e.x + 24, e.x + 66, e.x + 108]) { await sicra(x, 28, 0.46, -6); await bekle(0.12); } await sicra(ileri, 30, 0.5); } },
        { ik: '🪵', ad: 'Kütükten köprü kur', iyi: true, yanit: 'Mühendis oldum bugün!', oyna: async (e, s, ileri) => { O.adam.poz = 'it'; EFEKT.fis(); await akit(0.9, (k) => { e.d.kopru = k; }); EFEKT.damga(); await sicra(e.x + 4, 20, 0.35, -12); await git(e.x + e.w - 4, 48); await sicra(ileri, 18, 0.35); } },
        { ik: '🏊', ad: 'Yüzerek geç', iyi: (m) => m === 'yaz', yanit: 'Ohh, yaz gününde ne iyi geldi! Serinledim.', kotu: 'Brrr, su buz gibi! Dişlerim takırdıyor, geri döndüm.', oyna: async (e, s, ileri, iyi) => { const a = O.adam; await sicra(e.x + 20, 30, 0.45, 40); EFEKT.sap(); serp(e.x + 20, O.yer, ['#bfeaff', '#fff'], 18); a.poz = 'yuz'; e.d.yuzuyor = true; const son = iyi ? e.x + e.w - 14 : e.x + e.w * 0.42; await akit(iyi ? 2.2 : 1.1, (k) => { a.x = ara_(e.x + 20, son, k); a.faz += 0.12; }); if (iyi) { e.d.yuzuyor = false; await sicra(ileri, 52, 0.55); } else { a.ruh = 'korku'; a.poz = 'korku'; await bekle(0.9); a.yon = -1; e.d.yuzuyor = false; await sicra(s, 56, 0.6); a.yon = 1; } } },
      ],
    },
    ucurum: {
      w: 116, resim: '🕳️😨❓', napiyor: 'Yol burada kesilmiş. Bu uçurumu nasıl aşacağımı düşünüyorum.', soru: 'Eyvah, yol yarılmış! Bu uçurumu nasıl aşayım?',
      secenekler: [
        { ik: '🪜', ad: 'Üstüne kalas uzat', iyi: true, yanit: 'Yavaş yavaş, aşağı bakmadan… geçtim!', oyna: async (e, s, ileri) => { O.adam.poz = 'it'; EFEKT.fis(); await akit(0.8, (k) => { e.d.kalas = k; }); EFEKT.damga(); await git(e.x - 4, 40); await git(ileri, 40); } },
        { ik: '🏃', ad: 'Koşup atla', iyi: false, yanit: '', kotu: 'Ay! Samanların üstüne düştüm. Bu mesafe atlanmazmış.', oyna: async (e, s) => { const a = O.adam; await git(s - 60, 120, 'kos'); await git(e.x - 4, 170, 'kos'); await sicra(e.x + e.w * 0.56, 36, 0.55, 104); EFEKT.damga(); serp(a.x, O.yer + 100, ['#ffd86b', '#e8b23e'], 18); a.ruh = 'uzgun'; a.poz = 'otur'; await bekle(1.1); a.poz = 'tirman'; a.yon = -1; await akit(1.4, (k) => { a.x = ara_(e.x + e.w * 0.56, e.x - 6, k); a.dy = ara_(104, 0, k); a.faz += 0.2; }); await donus(s); } },
        { ik: '🪢', ad: 'İple sallanarak geç', iyi: true, yanit: 'Yuppiii! Sirkte bile böylesi yok.', oyna: async (e, s, ileri) => { const a = O.adam; await git(e.x - 8, 60); e.d.ip = true; a.poz = 'tut'; await bekle(0.4); EFEKT.fis(); await akit(1.25, (k) => { a.x = ara_(e.x - 8, e.x + e.w + 12, k); a.dy = -Math.sin(Math.PI * k) * 14 - 10 * Math.sin(Math.PI * Math.min(1, k * 4)) ; }); e.d.ip = false; a.dy = 0; await git(ileri, 60); } },
      ],
    },
    dag: {
      w: 230, resim: '⛰️🥵❓', napiyor: 'Karşımda koca bir dağ var; nereden gideceğimi düşünüyorum.', soru: 'Yolun ortasında koca bir dağ! Ne yapayım?',
      secenekler: [
        { ik: '🧗', ad: 'Tırmanıp aş', iyi: true, yanit: 'Zirveden ev bile görünüyordu!', oyna: async (e, s, ileri) => { const a = O.adam, tepe = e.x + e.w / 2, yuk = (x) => -Math.max(0, 1 - Math.abs(x - tepe) / (e.w / 2)) * 132; await git(e.x, 70); a.poz = 'tirman'; await akit(2.4, (k) => { a.x = ara_(e.x, tepe, k); a.dy = yuk(a.x); a.faz += 0.13; }); a.poz = 'sevin'; EFEKT.basari(); await soyle('baba', 'Zirvedeyim!', { sure: 0.9 }); a.poz = 'otur'; EFEKT.fis(); await akit(1.1, (k) => { a.x = ara_(tepe, e.x + e.w, k * k); a.dy = yuk(a.x); }); a.dy = 0; await git(ileri, 74); } },
        { ik: '🥄', ad: 'Kaşıkla tünel kaz', iyi: false, yanit: '', kotu: 'Bu kaşıkla kazarsam eve üç yıl sonra varırım!', oyna: async (e, s) => { const a = O.adam; await git(e.x + 10, 70); a.poz = 'kazma'; let v = 0; await akit(2.2, (k) => { a.faz += 0.28; if (k * 9 > v) { v++; EFEKT.damga(); serp(e.x + 34, O.yer - 6, ['#9a6a44', '#c99a6a'], 7, { hiz: 90 }); } }); a.ruh = 'uzgun'; a.poz = 'dur'; await bekle(0.5); a.yon = -1; await donus(s); } },
        { ik: '🔄', ad: 'Etrafından dolaş', iyi: true, yanit: 'Uzun oldu ama hiç yorulmadan geçtim.', oyna: async (e, s, ileri) => { const a = O.adam; await git(e.x + 6, 70); e.d.arkada = true; await akit(0.5, (k) => { a.olcek = ara_(1, 0.7, k); a.dy = -k * 14; }); await git(e.x + e.w - 14, 80); await akit(0.5, (k) => { a.olcek = ara_(0.7, 1, k); a.dy = -14 + k * 14; }); e.d.arkada = false; await git(ileri, 74); } },
      ],
    },
    agac: {
      w: 96, resim: '🌳🪵❓', napiyor: 'Koca bir ağaç yola devrilmiş; nasıl geçeceğimi düşünüyorum.', soru: 'Koca bir ağaç yola devrilmiş! Nasıl geçeyim?',
      secenekler: [
        { ik: '💪', ad: 'İtip yuvarla', iyi: false, yanit: '', kotu: 'Ah belim! Bu ağaç yerinden kıpırdamıyor.', oyna: async (e, s) => { const a = O.adam; await git(e.x - 20, 60); a.poz = 'it'; a.ruh = 'saskin'; await akit(1.6, (k) => { e.d.salla = Math.sin(k * 60) * 1.6; }); e.d.salla = 0; EFEKT.damga(); a.ruh = 'uzgun'; a.poz = 'dur'; await bekle(0.6); await git(s, 60); a.yon = 1; } },
        { ik: '🐛', ad: 'Altından sürünerek geç', iyi: true, yanit: 'Asker gibi süründüm, geçtim!', oyna: async (e, s, ileri) => { const a = O.adam; await git(e.x - 40, 50); e.d.on = true; a.poz = 'surun'; a.don = 1.4; a.dy = 36; await akit(2.4, (k) => { a.x = ara_(e.x - 40, e.x + e.w + 36, k); a.faz += 0.14; }); a.don = 0; a.dy = 0; a.poz = 'dur'; e.d.on = false; await git(ileri, 70); } },
        { ik: '🤸', ad: 'Üstünden tırman', iyi: true, yanit: 'Jimnastikçi gibiyim!', oyna: async (e, s, ileri) => { await git(e.x - 22, 60); await sicra(e.x + 20, 40, 0.55, -58); await git(e.x + e.w - 20, 46); await sicra(ileri, 28, 0.55); } },
      ],
    },
    kopek: {
      w: 100, resim: '🐕😰❓', napiyor: 'Yolun ortasında havlayan bir köpek var; ne yapsam diye düşünüyorum.', soru: 'Hav hav! Köpek yolumu kesti. Ne yapayım?', gel: (e) => { EFEKT.hav(); e.d.kizgin = true; },
      secenekler: [
        { ik: '🗣️', ad: 'Bağırarak koş', iyi: false, yanit: '', kotu: 'Bağırınca daha çok kızdı! Tamam tamam, geri geldim.', oyna: async (e, s) => { const a = O.adam; a.ruh = 'korku'; await git(s + 24, 130, 'kos'); EFEKT.hav(); e.d.kovala = true; a.yon = -1; await git(s - 90, 190, 'kos'); EFEKT.hav(); await bekle(0.6); e.d.kovala = false; await bekle(0.5); await git(s, 60); a.yon = 1; } },
        { ik: '🥯', ad: 'Cebindeki simidi ver', iyi: true, yanit: 'Artık arkadaşız: kuyruk sallıyor!', oyna: async (e, s, ileri) => { const a = O.adam; await git(e.x - 4, 40); a.poz = 'uzan'; await bekle(0.5); e.d.simit = true; e.d.kizgin = false; EFEKT.al(); await bekle(1); await git(ileri, 70); } },
        { ik: '🤫', ad: 'Sakince, yavaşça yürü', iyi: true, yanit: 'Ben sakin olunca o da sakinleşti.', oyna: async (e, s, ileri) => { await bekle(0.5); e.d.kizgin = false; await git(ileri, 34); } },
      ],
    },
    yagmur: {
      w: 170, mevsim: ['guz', 'ilkbahar'], resim: '🌧️⛈️❓', napiyor: 'Sağanak başladı; ıslanmadan nasıl gideceğimi düşünüyorum.', soru: 'Sağanak başladı! Ne yapayım?', gel: (e) => { e.d.yagiyor = true; EFEKT.gok(); },
      secenekler: [
        { ik: '☂️', ad: 'Şemsiyeni aç', iyi: true, yanit: 'Şemsiye varken yağmur bile güzel.', oyna: async (e, s, ileri) => { const a = O.adam; a.semsiye = true; EFEKT.fis(); await bekle(0.5); await git(ileri, 56); a.semsiye = false; e.d.yagiyor = false; } },
        { ik: '🌳', ad: 'Ağacın altında bekle', iyi: false, yanit: '', kotu: 'Şimşek! Gök gürlerken ağaç altı çok tehlikeliymiş.', oyna: async (e, s) => { const a = O.adam; e.d.agacAlti = true; await git(s + 34, 90, 'kos'); await bekle(0.5); e.d.simsek = 1; EFEKT.gok(); a.ruh = 'korku'; a.poz = 'korku'; await bekle(1); a.yon = -1; await git(s, 150, 'kos'); a.yon = 1; e.d.agacAlti = false; } },
        { ik: '🏠', ad: 'Sundurmanın altında bekle', iyi: true, yanit: 'Bak, yağmur dindi ve gökkuşağı çıktı!', oyna: async (e, s, ileri) => { e.d.sundurma = true; await bekle(1.8); e.d.yagiyor = false; e.d.gokkusagi = true; EFEKT.al(); await bekle(0.8); await git(ileri, 74); } },
      ],
    },
    kar: {
      w: 128, mevsim: ['kis'], resim: '❄️🥶❓', napiyor: 'Yol kar yığınıyla kapanmış; nasıl geçeceğimi düşünüyorum.', soru: 'Yolu koca bir kar yığını kapatmış! Nasıl geçeyim?',
      secenekler: [
        { ik: '🚶', ad: 'Göğsünle yarıp geç', iyi: false, yanit: '', kotu: 'Kardan adam oldum! Neyse ki kendimi kurtardım.', oyna: async (e, s) => { const a = O.adam; await git(e.x + 40, 44); e.d.saplandi = true; a.ruh = 'saskin'; EFEKT.sap(); serp(a.x, O.yer - 40, ['#fff', '#dbe9ff'], 22); await bekle(1.4); e.d.saplandi = false; serp(a.x, O.yer - 40, '#fff', 20); a.yon = -1; await donus(s); } },
        { ik: '🧹', ad: 'Kürekle yol aç', iyi: true, yanit: 'Yol açıldı! Arkadan gelenler de rahat geçer.', oyna: async (e, s, ileri) => { const a = O.adam; await git(e.x - 12, 60); a.kurek = true; a.poz = 'kazma'; let v = 0; await akit(2.2, (k) => { e.d.kazim = k; a.faz += 0.22; if (k * 8 > v) { v++; EFEKT.fis(); serp(e.x + e.w * 0.3, O.yer - 30, ['#fff', '#dbe9ff'], 9); } }); a.kurek = false; a.poz = 'dur'; await git(ileri, 70); } },
        { ik: '🛷', ad: 'Kızakla üstünden kay', iyi: true, yanit: 'Vuuuu! En eğlenceli yol buydu.', oyna: async (e, s, ileri) => { const a = O.adam; await git(e.x - 14, 60); await sicra(e.x + e.w * 0.46, 46, 0.6, -58); e.d.kizak = true; a.poz = 'otur'; await bekle(0.35); EFEKT.fis(); await akit(0.85, (k) => { a.x = ara_(e.x + e.w * 0.46, ileri, k * k); a.dy = -58 * Math.max(0, 1 - k * 1.6); }); a.dy = 0; e.d.kizak = false; a.poz = 'dur'; } },
      ],
    },
    kapi: {
      w: 64, resim: '🚪🔒❓', napiyor: 'Bahçe kapısı kapalı; nasıl açacağımı düşünüyorum.', soru: 'Bahçe kapısı kapalı! Ne yapayım?',
      secenekler: [
        { ik: '🔑', ad: 'Paspasın altına bak', iyi: true, yanit: 'Anahtar paspasın altındaymış!', oyna: async (e, s, ileri) => { const a = O.adam; await git(e.x - 26, 50); a.poz = 'kazma'; await bekle(0.9); e.d.anahtar = true; EFEKT.al(); a.poz = 'sevin'; await bekle(0.9); EFEKT.fis(); await akit(0.7, (k) => { e.d.acik = k; }); e.d.anahtar = false; await git(ileri, 70); } },
        { ik: '🧗', ad: 'Üstünden atla', iyi: false, yanit: '', kotu: 'Paçam takıldı! Kapının üstünden atlamak iyi fikir değilmiş.', oyna: async (e, s) => { const a = O.adam; await git(e.x - 22, 90); await sicra(e.x + 18, 30, 0.5, -44); a.ruh = 'saskin'; a.poz = 'sevin'; EFEKT.damga(); await bekle(1.3); await sicra(s, 24, 0.55); } },
        { ik: '🔔', ad: 'Zili çal', iyi: true, yanit: 'Komşu açtı, sağ olsun!', oyna: async (e, s, ileri) => { const a = O.adam; await git(e.x - 20, 50); a.poz = 'uzan'; EFEKT.zil(); await bekle(1.1); EFEKT.fis(); await akit(0.7, (k) => { e.d.acik = k; }); await git(ileri, 70); } },
      ],
    },
    ari: {
      w: 104, mevsim: ['ilkbahar', 'yaz'], resim: '🐝😬❓', napiyor: 'Önümde vızır vızır arılar var; nasıl geçeceğimi düşünüyorum.', soru: 'Vız vız! Arılar yolda. Nasıl geçeyim?', gel: () => EFEKT.viz(),
      secenekler: [
        { ik: '🌸', ad: 'Arılara çiçek uzat', iyi: true, yanit: 'Çiçeği benden çok sevdiler!', oyna: async (e, s, ileri) => { const a = O.adam; a.poz = 'uzan'; e.d.cicek = true; EFEKT.al(); await bekle(1.4); await git(ileri, 56); } },
        { ik: '👋', ad: 'Elinle kovala', iyi: false, yanit: '', kotu: 'Ay burnum! Arıları kızdırmamak lazımmış.', oyna: async (e, s) => { const a = O.adam; await git(e.x - 6, 70); e.d.saldiri = true; a.poz = 'sevin'; a.ruh = 'korku'; EFEKT.viz(); await bekle(1.3); a.burun = true; EFEKT.viz(); a.yon = -1; await git(s - 30, 170, 'kos'); e.d.saldiri = false; await git(s, 60); a.yon = 1; } },
        { ik: '🤫', ad: 'Sakince, parmak ucunda geç', iyi: true, yanit: 'Hiç kıpırdamadan süzüldüm resmen.', oyna: async (e, s, ileri) => { await bekle(0.4); await git(ileri, 30); } },
      ],
    },
  };

  function kopekCiz(c, x, y, mutlu, kosar, t) {
    const z = kosar ? Math.sin(t * 22) * 4 : 0;
    hat(c, [[x - 14, y - 16], [x - 17 - z, y]], KOYU, 5); hat(c, [[x - 6, y - 16], [x - 4 + z, y]], KOYU, 5); hat(c, [[x + 12, y - 16], [x + 10 - z, y]], KOYU, 5); hat(c, [[x + 19, y - 16], [x + 22 + z, y]], KOYU, 5);
    const salla = Math.sin(t * (mutlu ? 18 : 6)) * (mutlu ? 9 : 3);
    hat(c, [[x + 21, y - 26], [x + 33, y - 36 + salla]], '#b5793e', 6);
    elips(c, x + 4, y - 22, 23, 13, '#d9984f', KOYU, 2.2);
    elips(c, x - 19, y - 36, 14, 13, '#d9984f', KOYU, 2.2);
    elips(c, x - 11, y - 44, 5, 11, '#7e4f2a', KOYU, 1.6);
    elips(c, x - 24, y - 39, 2.2, 2.4, KOYU); elips(c, x - 32, y - 33, 3.6, 3, KOYU);
    if (mutlu) { elips(c, x - 25, y - 26, 3.4, 5.6, '#ff6f91', KOYU, 1.2); }
    else { const a = Math.abs(Math.sin(t * 11)) * 5; cokgen(c, [[x - 32, y - 29], [x - 19, y - 28], [x - 30, y - 23 + a]], '#8e2438', KOYU, 1.4); hat(c, [[x - 30, y - 46], [x - 21, y - 42]], KOYU, 2.2); }
  }
  function arilar(c, x, y, t, yayil) {
    for (let i = 0; i < 6; i++) {
      const bx = x + Math.cos(t * (3 + i * 0.4) + i * 2) * (yayil + (i % 3) * 7), by = y + Math.sin(t * (4 + i * 0.3) + i) * (yayil * 0.7);
      elips(c, bx - 2, by - 5, 4, 3, 'rgba(255,255,255,.85)'); elips(c, bx, by, 5.4, 4, '#ffd23e', KOYU, 1.4); hat(c, [[bx, by - 3.6], [bx, by + 3.6]], KOYU, 1.8);
    }
  }
  function engelArka(c, e) {
    const { yer, H, t } = O, x = e.x, w = e.w, d = e.d, kis = O.mevsim === 'kis';
    if (e.id === 'tas') { cokgen(c, [[x, yer + 12], [x + 5, yer - 8], [x + 17, yer - 14], [x + 28, yer - 4], [x + 32, yer + 12]], '#9aa0b8', KOYU, 2.4); if (kis) elips(c, x + 16, yer - 12, 9, 3.5, '#fff'); }
    else if (e.id === 'su') { elips(c, x + 16, yer + 13, 23, 6, kis ? '#bfe4ff' : '#4cb4ee', KOYU, 1.6); elips(c, x + 9, yer + 11, 8, 1.8, '#fff'); }
    else if (e.id === 'kutuk') { kutu(c, x, yer - 8, 32, 20, 8, '#a5693c', KOYU, 2.4); elips(c, x + 28, yer + 2, 5.5, 9, '#e8bb74', KOYU, 1.6); }
    else if (e.id === 'dere') {
      c.fillStyle = kis ? '#7fc4ee' : '#2f9fe0'; c.fillRect(x, yer, w, H - yer);
      for (let j = 0; j < 4; j++) { const y = yer + 16 + j * 22; c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2.2; c.beginPath(); for (let q = 0; q <= w - 12; q += 6) { const yy = y + Math.sin((q + t * 46 + j * 33) / 11) * 3; if (q) c.lineTo(x + 6 + q, yy); else c.moveTo(x + 6 + q, yy); } c.stroke(); }
      hat(c, [[x, yer], [x, H]], '#8a5a34', 7); hat(c, [[x + w, yer], [x + w, H]], '#8a5a34', 7);
      if (kis) for (let i = 0; i < 3; i++) kutu(c, x + 14 + i * 40 + Math.sin(t + i) * 5, yer + 40 + i * 13, 18, 7, 3, '#eef8ff');
      if (d.tas) for (const sx of [24, 66, 108]) elips(c, x + sx, yer + 7, 17, 8, '#a9aec4', KOYU, 2.2);
      if (d.kopru) { const g = d.kopru; kutu(c, x - 12 - (1 - g) * w, yer - 6 - Math.sin(g * Math.PI) * 30, w + 24, 15, 7, '#a5693c', KOYU, 2.4); }
    } else if (e.id === 'ucurum') {
      const g = c.createLinearGradient(0, yer, 0, yer + 150); g.addColorStop(0, '#6a4630'); g.addColorStop(1, '#1d1030');
      cokgen(c, [[x - 3, yer - 1], [x + w + 3, yer - 1], [x + w - 8, yer + 13], [x + w + 2, yer + 27], [x + w - 11, yer + 47], [x + w - 7, H], [x + 8, H], [x + 15, yer + 42], [x + 2, yer + 25], [x + 11, yer + 11]], g, KOYU, 2.6);
      for (let i = 0; i < 26; i++) hat(c, [[x + 18 + ((i * 29) % (w - 36)), yer + 118 - (i % 4) * 4], [x + 12 + ((i * 41) % (w - 26)), yer + 104 + (i % 3) * 5]], i % 2 ? '#ffd86b' : '#e8b23e', 3);
      if (d.kalas) kutu(c, x - 14 - (1 - d.kalas) * 60, yer - 3 - Math.sin(d.kalas * Math.PI) * 40, (w + 28) * Math.max(0.35, d.kalas), 10, 3, '#c98a4b', KOYU, 2.2);
      /* ağaç dalı ve ip */
      hat(c, [[x - 26, yer + 2], [x - 30, yer - 175], [x + w / 2 + 6, yer - 188]], '#7e5232', 11);
      for (const [dx, dy] of [[-40, -192], [-6, -200], [-60, -170]]) elips(c, x + dx, yer + dy, 26, 20, PAL[O.mevsim].yaprak[0]);
      const a = O.adam;
      hat(c, [[x + w / 2, yer - 186], d.ip ? [a.x + 2, a.y + a.dy - 108] : [x + w / 2 + Math.sin(t * 1.6) * 4, yer - 96]], '#e8bb74', 3.4);
    } else if (e.id === 'dag' && !d.arkada) dagEngeli(c, e);
    else if (e.id === 'agac' && !d.on) devrik(c, e);
    else if (e.id === 'kopek') {
      const a = O.adam, kx = d.kovala ? Math.max(a.x + 54, O.kam - 20) : x + 62;
      d.kx = d.kx === undefined ? kx : d.kx + (kx - d.kx) * 0.12;
      kopekCiz(c, d.kx, yer + 12, !d.kizgin, d.kovala, t);
      if (d.simit) { elips(c, d.kx - 40, yer + 7, 8, 6, null, '#c9772a', 6); }
      if (d.kizgin) tabela(c, d.kx - 6, yer - 70 + Math.sin(t * 8) * 2, 'HAV!', '#e8365c');
    } else if (e.id === 'yagmur') {
      if (d.sundurma) { const sx = x - 42; hat(c, [[sx - 30, yer + 12], [sx - 30, yer - 118]], '#7e5232', 6); hat(c, [[sx + 30, yer + 12], [sx + 30, yer - 118]], '#7e5232', 6); cokgen(c, [[sx - 46, yer - 116], [sx, yer - 142], [sx + 46, yer - 116]], '#e2703a', KOYU, 2.4); }
      if (d.agacAlti) agac(c, x - 8, yer + 8, 1.6, PAL[O.mevsim], 0, O.mevsim);
      if (d.gokkusagi) ['#ff5a5f', '#ff9f43', '#ffd93d', '#6bcb77', '#4d96ff', '#8e6bd8'].forEach((r, i) => { c.strokeStyle = r; c.lineWidth = 8; c.globalAlpha = 0.8; c.beginPath(); c.arc(x + w / 2 + 20, yer - 20, 150 - i * 8, 3.1416, 6.2832); c.stroke(); c.globalAlpha = 1; });
      for (const px of [30, 96, 150]) elips(c, x + px, yer + 16, 17, 4, '#4cb4ee');
    } else if (e.id === 'kar') {
      if (!d.saplandi) karYigini(c, e);
    } else if (e.id === 'kapi') {
      for (let i = 1; i <= 3; i++) { hat(c, [[x - 2 - i * 17, yer + 10], [x - 2 - i * 17, yer - 34]], '#c98a4b', 6); hat(c, [[x + w + 2 + i * 17, yer + 10], [x + w + 2 + i * 17, yer - 34]], '#c98a4b', 6); }
      hat(c, [[x - 54, yer - 18], [x - 2, yer - 18]], '#c98a4b', 5); hat(c, [[x + w + 2, yer - 18], [x + w + 56, yer - 18]], '#c98a4b', 5);
      const g = 1 - (d.acik || 0) * 0.86;
      for (let i = 0; i < 5; i++) hat(c, [[x + 5 + i * 13 * g, yer + 8], [x + 5 + i * 13 * g, yer - 52]], '#e8bb74', 7 * Math.max(0.4, g));
      hat(c, [[x + 4, yer - 40], [x + 6 + 52 * g, yer - 40]], '#8a5a34', 5); hat(c, [[x + 4, yer - 8], [x + 6 + 52 * g, yer - 8]], '#8a5a34', 5);
      hat(c, [[x, yer + 12], [x, yer - 62]], '#7e5232', 9); hat(c, [[x + w, yer + 12], [x + w, yer - 62]], '#7e5232', 9);
      elips(c, x - 9, yer - 52, 5.5, 5.5, '#ffd23e', KOYU, 1.6);
      kutu(c, x - 40, yer + 10, 30, 7, 3, '#b3402e', KOYU, 1.4);
      if (d.anahtar) { const ky = yer - 20 + Math.sin(t * 6) * 3; elips(c, x - 34, ky, 7, 7, null, '#ffcc00', 4); hat(c, [[x - 27, ky], [x - 10, ky], [x - 10, ky + 7]], '#ffcc00', 4); elips(c, x - 22, ky - 14, 2.4, 2.4, '#fff'); }
    } else if (e.id === 'ari') {
      hat(c, [[x + 66, yer + 8], [x + 66, yer - 150]], '#7e5232', 12); hat(c, [[x + 66, yer - 128], [x + 34, yer - 134]], '#7e5232', 6);
      for (const [dx, dy] of [[70, -176], [44, -166], [96, -158]]) elips(c, x + dx, yer + dy, 30, 24, PAL[O.mevsim].yaprak[1]);
      for (let i = 0; i < 4; i++) elips(c, x + 36, yer - 122 + i * 9, 15 - Math.abs(i - 1.5) * 4, 7, '#f2a11d', KOYU, 1.6);
      if (d.cicek) { hat(c, [[x - 46, yer - 44], [x - 40, yer + 4]], '#2f9e6b', 3); for (let i = 0; i < 5; i++) elips(c, x - 46 + Math.cos(i * 1.256) * 8, yer - 48 + Math.sin(i * 1.256) * 8, 6, 6, '#ff6f91', KOYU, 1); elips(c, x - 46, yer - 48, 4.5, 4.5, '#ffd23e'); }
    }
  }
  function dagEngeli(c, e) {
    const { yer } = O, x = e.x, w = e.w, kis = O.mevsim === 'kis';
    cokgen(c, [[x - 6, yer + 6], [x + w / 2, yer - 134], [x + w + 6, yer + 6]], '#8a6f9e', KOYU, 2.8);
    cokgen(c, [[x + w / 2 - 34, yer - 92], [x + w / 2, yer - 134], [x + w / 2 + 34, yer - 92], [x + w / 2 + 15, yer - 101], [x + w / 2, yer - 86], [x + w / 2 - 16, yer - 100]], '#fff', KOYU, 1.8);
    hat(c, [[x + w * 0.28, yer - 30], [x + w * 0.38, yer - 52], [x + w * 0.34, yer - 66]], 'rgba(30,27,58,.35)', 2.4);
    hat(c, [[x + w * 0.7, yer - 22], [x + w * 0.64, yer - 46]], 'rgba(30,27,58,.35)', 2.4);
    elips(c, x + 40, yer, 22, 10, kis ? '#fff' : PAL[O.mevsim].tepe); elips(c, x + w - 44, yer + 2, 26, 11, kis ? '#fff' : PAL[O.mevsim].tepe);
    hat(c, [[x + w / 2, yer - 134], [x + w / 2, yer - 160]], KOYU, 2.4); cokgen(c, [[x + w / 2, yer - 160], [x + w / 2 + 22, yer - 153 + Math.sin(O.t * 5) * 2], [x + w / 2, yer - 146]], '#e8365c', KOYU, 1.4);
  }
  function devrik(c, e) {
    const { yer } = O, x = e.x, w = e.w, s = e.d.salla || 0;
    c.save(); c.translate(s, 0);
    kutu(c, x - 8, yer - 14, 17, 26, 5, '#8a5a34', KOYU, 2); kutu(c, x + w - 8, yer - 14, 17, 26, 5, '#8a5a34', KOYU, 2);
    hat(c, [[x + 26, yer - 48], [x + 16, yer - 76]], '#8a5a34', 7); hat(c, [[x + w - 34, yer - 50], [x + w - 22, yer - 72]], '#8a5a34', 6);
    kutu(c, x - 14, yer - 54, w + 26, 30, 14, '#a5693c', KOYU, 2.8);
    elips(c, x + w + 6, yer - 39, 8, 14, '#e8bb74', KOYU, 2); elips(c, x + w + 6, yer - 39, 3.4, 6, null, '#b2753a', 1.6);
    for (const [dx, dy] of [[14, -80], [w - 20, -77]]) elips(c, x + dx, yer + dy, 15, 11, PAL[O.mevsim].yaprak[0], KOYU, 1.4);
    hat(c, [[x + 4, yer - 38], [x + w - 12, yer - 34]], 'rgba(60,30,10,.45)', 2);
    c.restore();
  }
  function karYigini(c, e) {
    const { yer } = O, x = e.x, w = e.w, h = 66 * (1 - (e.d.kazim || 0) * 0.92);
    c.fillStyle = '#fff'; c.strokeStyle = '#8fa8d8'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(x - 12, yer + 12); c.bezierCurveTo(x + 6, yer - h * 0.6, x + w * 0.24, yer - h * 1.15, x + w * 0.5, yer - h); c.bezierCurveTo(x + w * 0.76, yer - h * 1.18, x + w * 0.94, yer - h * 0.5, x + w + 14, yer + 12); c.closePath(); c.fill(); c.stroke();
    elips(c, x + w * 0.34, yer - h * 0.5, 13, h * 0.12, '#dbe8ff');
    if (e.d.kizak) { const a = O.adam; hat(c, [[a.x - 20, a.y + a.dy - 6], [a.x + 20, a.y + a.dy - 6], [a.x + 28, a.y + a.dy - 15]], '#e8365c', 5); }
  }
  function engelOn(c, e) {
    const { yer, H, t } = O, x = e.x, w = e.w, d = e.d;
    if (e.id === 'dere' && d.yuzuyor) { c.fillStyle = 'rgba(47,159,224,.88)'; c.fillRect(x + 3, yer + 6, w - 6, H - yer); hat(c, [[O.adam.x - 26, yer + 7], [O.adam.x - 10, yer + 3], [O.adam.x + 8, yer + 8], [O.adam.x + 28, yer + 4]], '#fff', 3); }
    else if (e.id === 'dag' && d.arkada) dagEngeli(c, e);
    else if (e.id === 'agac' && d.on) devrik(c, e);
    else if (e.id === 'kar' && d.saplandi) { karYigini(c, e); const a = O.adam; elips(c, a.x, yer - 30, 30, 30, '#fff', '#8fa8d8', 2.4); cizKisiBasi(c, a); }
    else if (e.id === 'ari') { const a = O.adam; if (d.saldiri) arilar(c, a.kx, a.ky, t, 26); else if (d.cicek) arilar(c, x - 46, yer - 50, t, 18); else arilar(c, x + 40, yer - 86, t, 38); }
    else if (e.id === 'yagmur') {
      if (d.yagiyor) {
        for (let i = 0; i < 4; i++) { const cx = x - 40 + i * 74 + Math.sin(t + i) * 6; elips(c, cx, yer - 235, 48, 22, '#6d7794'); elips(c, cx + 18, yer - 250, 28, 20, '#7d87a4'); }
        const sundurma = d.sundurma ? x - 42 : null;
        for (let i = 0; i < 80; i++) { const rx = x - 80 + ((i * 53) % (w + 170)), ry = yer - 222 + ((i * 37 + t * 420) % 232); if (sundurma !== null && Math.abs(rx - sundurma) < 46 && ry > yer - 130) continue; hat(c, [[rx, ry], [rx - 3, ry + 11]], 'rgba(205,236,255,.85)', 2); }
      }
      if (d.simsek > 0) { cokgen(c, [[x + 2, yer - 226], [x - 20, yer - 150], [x - 4, yer - 152], [x - 22, yer - 78], [x + 18, yer - 166], [x, yer - 164], [x + 22, yer - 226]], '#fff36b', '#f2a11d', 2.4); c.fillStyle = `rgba(255,255,255,${d.simsek * 0.55})`; c.fillRect(O.kam, 0, O.W, H); d.simsek = Math.max(0, d.simsek - 0.025); }
    }
  }
  /* kara saplanınca yalnız baş görünür */
  function cizKisiBasi(c, a) {
    const y = O.yer - 68;
    elips(c, a.x + 2, y, 17, 17, 'rgba(255,255,255,.92)'); elips(c, a.x + 2, y, 14.5, 14.5, TEN, KOYU, 2.4);
    sacOnde(c, a, a.x + 2, y, 14.5); yuzCiz(c, a, a.x + 2, y, 14.5, O.t);
    elips(c, a.x - 4, O.yer - 40, 2.6, 2.6, KOYU); elips(c, a.x - 4, O.yer - 27, 2.6, 2.6, KOYU);
    a.kx = a.x + 2; a.ky = y;
  }

  function cizDis(c) {
    const { W, H, yer, kam, mevsim, t, rota } = O, M = PAL[mevsim];
    gokCiz(c, W, yer, O.gok);
    gokCisimleri(c, W, yer, O.saat, t);
    bulutlar(c, W, yer, kam * 0.1, t, rota.engeller.some((e) => e.d.yagiyor) ? 'rgba(125,135,165,.92)' : O.saat === 'aksam' ? 'rgba(255,190,200,.8)' : null);
    daglar(c, W, yer - 22, kam * 0.18, M.dag, mevsim === 'kis');
    tepeler(c, W, yer, kam * 0.38, M.tepe);
    agaclar(c, W, yer, kam * 0.68, M, mevsim);
    zeminCiz(c, W, H, yer, kam, M);
    c.save();
    c.translate(-kam, 0);
    const isikli = O.saat === 'aksam' || O.saat === 'gece';
    binaCiz(c, rota.cikis, rota.basla - 62, yer, mevsim, isikli);
    binaCiz(c, rota.bina, rota.bitis + 96, yer, mevsim, isikli);
    const gorunen = rota.engeller.filter((e) => e.x + e.w > kam - 140 && e.x < kam + W + 140);
    for (const e of gorunen) engelArka(c, e);
    for (const k of O.aile) cizKisi(c, k, t);
    if (!gorunen.some((e) => e.id === 'kar' && e.d.saplandi)) cizKisi(c, O.adam, t);
    for (const e of gorunen) engelOn(c, e);
    c.restore();
    if (O.saat === 'aksam') { c.fillStyle = 'rgba(90,35,115,.13)'; c.fillRect(0, 0, W, H); }
  }

  /* ====================================================================== MİNİ OYUNLAR */
  const bolge = () => ({ sol: O.kam + ox(), sag: O.kam + ox() + O.Z });
  function cizMini(c) {
    const m = O.mini, { t } = O;
    c.save(); c.translate(-O.kam, 0);
    if (m.tur === 'balon') for (const b of m.nesneler) { hat(c, [[b.x, b.y + b.r], [b.x + Math.sin(t * 5 + b.faz) * 5, b.y + b.r + 14], [b.x, b.y + b.r + 28]], 'rgba(255,255,255,.9)', 1.6); elips(c, b.x, b.y, b.r, b.r * 1.16, b.renk, KOYU, 2); cokgen(c, [[b.x - 4, b.y + b.r * 1.28], [b.x, b.y + b.r], [b.x + 4, b.y + b.r * 1.28]], b.renk, KOYU, 1.2); elips(c, b.x - b.r * 0.34, b.y - b.r * 0.42, b.r * 0.18, b.r * 0.3, 'rgba(255,255,255,.75)'); }
    else if (m.tur === 'elma') for (const b of m.nesneler) { elips(c, b.x, b.y, 12, 12.5, '#e8365c', KOYU, 2); hat(c, [[b.x, b.y - 11], [b.x + 2, b.y - 18]], '#7e5232', 2.6); elips(c, b.x + 8, b.y - 16, 6, 3.4, '#4caf50', KOYU, 1); elips(c, b.x - 4, b.y - 4, 2.4, 3.4, 'rgba(255,255,255,.7)'); }
    else if (m.tur === 'top') for (const b of m.nesneler) { elips(c, b.x, b.y, 13, 13, b.renk, KOYU, 2); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y, 7.5, t * 4 + b.faz, t * 4 + b.faz + 2.4); c.stroke(); }
    else if (m.tur === 'damga') for (const b of m.nesneler) {
      c.save(); c.translate(b.x, b.y + Math.sin(t * 3 + b.don * 9) * 4); c.rotate(b.don); c.globalAlpha = b.damga ? 1 - Math.max(0, b.damga - 0.4) * 2 : 1;
      kutu(c, -23, -30, 46, 60, 4, '#fff', KOYU, 2);
      for (let i = 0; i < 5; i++) hat(c, [[-15, -18 + i * 9], [15 - (i % 2) * 8, -18 + i * 9]], '#9aa3c4', 2.4);
      if (b.damga) { elips(c, 4, 6, 16, 16, null, '#e8365c', 3.4); hat(c, [[-4, 6], [2, 12], [13, -1]], '#e8365c', 3.4); }
      c.restore(); c.globalAlpha = 1;
    }
    c.restore();
    if (m.tur !== 'saklambac') {
      const yazi = `⏱ ${Math.max(0, Math.ceil(m.kalan))} sn   ${m.tur === 'balon' ? '🎈' : m.tur === 'elma' ? '🍎' : m.tur === 'top' ? '⚽' : '✅'} ${m.skor}${m.hedefSayi ? ` / ${m.hedefSayi}` : ''}`;
      c.font = '800 16px system-ui, "Segoe UI", sans-serif';
      const w = c.measureText(yazi).width + 28;
      kutu(c, O.W / 2 - w / 2, 12, w, 32, 16, 'rgba(30,18,70,.82)', '#fff', 2);
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(yazi, O.W / 2, 29); c.textBaseline = 'alphabetic';
    }
  }
  async function balonOyunu(sure = 18) {
    const m = O.mini = { tur: 'balon', nesneler: [], skor: 0, kalan: sure, uret: 0 };
    O.tutma = {
      bas: (x, y) => {
        for (let i = m.nesneler.length - 1; i >= 0; i--) {
          const b = m.nesneler[i];
          if (Math.hypot(x - b.x, y - b.y) < b.r + 17) { m.nesneler.splice(i, 1); m.skor++; EFEKT.pat(); serp(b.x, b.y, b.renk, 14); if (m.skor % 5 === 0) gulus(birini(['buyuk', 'kucuk']), 0.15); break; }
        }
        return true;
      },
      surukle() {}, birak() {},
      tus: () => { const b = m.nesneler.find((n) => n.y < O.yer - 20); if (b) O.tutma.bas(b.x, b.y); },
    };
    await gorev((dt) => {
      m.kalan -= dt; m.uret -= dt;
      if (m.uret <= 0 && m.kalan > 1.4) { const { sol, sag } = bolge(); m.uret = rastgele(0.32, 0.56); m.nesneler.push({ x: rastgele(sol + 32, sag - 32), y: O.yer + 30, r: rastgele(17, 24), hiz: rastgele(72, 128), faz: rastgele(0, 6), renk: birini(['#ff4d6d', '#ffb703', '#2fd48e', '#3fb6f0', '#b455d9']) }); }
      for (const b of m.nesneler) { b.y -= b.hiz * dt; b.x += Math.sin(O.t * 2 + b.faz) * 15 * dt; }
      m.nesneler = m.nesneler.filter((b) => b.y > -50);
      return m.kalan <= 0;
    });
    O.tutma = null; O.mini = null;
    return m.skor;
  }
  async function yakalaOyunu(tur, sure = 18) {
    const a = O.adam;
    const m = O.mini = { tur, nesneler: [], skor: 0, kalan: sure, uret: 0.3, hedef: a.x };
    const surukle = (x) => { const { sol, sag } = bolge(); m.hedef = sinirla(x, sol + 26, sag - 26); };
    O.tutma = { bas: (x) => { surukle(x); return true; }, surukle, birak() {}, tus: (k) => { if (k === 'ArrowLeft') surukle(m.hedef - 46); if (k === 'ArrowRight') surukle(m.hedef + 46); } };
    a.sepet = true;
    await gorev((dt) => {
      m.kalan -= dt; m.uret -= dt;
      if (m.uret <= 0 && m.kalan > 1.6) { const { sol, sag } = bolge(); m.uret = rastgele(0.6, 0.9); m.nesneler.push({ x: rastgele(sol + 30, sag - 30), y: -14, hiz: rastgele(112, 168), faz: rastgele(0, 6), renk: birini(['#ff4d6d', '#ffb703', '#2fd48e', '#3fb6f0']) }); }
      const d = m.hedef - a.x;
      if (Math.abs(d) > 3) { a.yon = Math.sign(d); a.poz = 'kos'; a.faz += dt * 17; a.x += Math.sign(d) * Math.min(Math.abs(d), 280 * dt); } else a.poz = 'tut';
      const agiz = a.y - 122;
      for (const b of m.nesneler) {
        const once = b.y;
        b.y += b.hiz * dt;
        if (once <= agiz + 14 && b.y >= agiz - 6 && Math.abs(b.x - a.x) < 32) { b.alindi = true; m.skor++; EFEKT.al(); serp(b.x, agiz, ['#ffd23e', '#fff'], 8, { hiz: 70 }); }
      }
      m.nesneler = m.nesneler.filter((b) => !b.alindi && b.y < O.yer + 6);
      return m.kalan <= 0;
    });
    a.sepet = false; a.poz = 'dur'; a.yon = 1; O.tutma = null; O.mini = null;
    return m.skor;
  }
  async function damgaOyunu(adet = 8, sure = 22) {
    const m = O.mini = { tur: 'damga', nesneler: [], skor: 0, kalan: sure, uret: 0, hedefSayi: adet };
    O.tutma = {
      bas: (x, y) => { const b = [...m.nesneler].reverse().find((n) => !n.damga && Math.abs(x - n.x) < 34 && Math.abs(y - n.y) < 40); if (b) { b.damga = 0.01; m.skor++; EFEKT.damga(); } return true; },
      surukle() {}, birak() {},
      tus: () => { const b = m.nesneler.find((n) => !n.damga); if (b) O.tutma.bas(b.x, b.y); },
    };
    await gorev((dt) => {
      m.kalan -= dt; m.uret -= dt;
      const acik = m.nesneler.filter((n) => !n.damga).length;
      if (m.uret <= 0 && acik < 3 && m.skor + acik < adet) { m.uret = 0.45; const { sol, sag } = bolge(); m.nesneler.push({ x: rastgele(sol + 48, sag - 48), y: rastgele(O.yer - 262, O.yer - 150), don: rastgele(-0.28, 0.28) }); }
      for (const n of m.nesneler) if (n.damga) n.damga += dt;
      m.nesneler = m.nesneler.filter((n) => !n.damga || n.damga < 0.85);
      return m.kalan <= 0 || (m.skor >= adet && !m.nesneler.length);
    });
    O.tutma = null; O.mini = null;
    return m.skor;
  }
  async function saklambac(tur = 3) {
    const a = O.adam, kiz = kisi('kucuk'), digerleri = O.aile.filter((k) => k !== kiz);
    digerleri.forEach((k) => { k.gizli = true; });
    kiz.gizli = true;
    Object.assign(a, { x: ox() + O.Z * 0.5, y: O.yer + 46, yon: 1 });
    for (let r = 0; r < tur; r++) {
      const yerler = SAKLANMA();
      const m = O.mini = { tur: 'saklambac', yerler, hedef: Math.floor(Math.random() * yerler.length), acilan: new Set(), ipucu: 0, sira: 0 };
      kiz.gizli = true; kiz.onde = false;
      a.ruh = 'uyku'; a.poz = 'dusun';
      await soyle('baba', r ? 'Bir daha! 3… 2… 1… Geliyorum!' : 'Gözlerimi kapadım. 3… 2… 1… Sence nerede?', { sure: 0.9 });
      a.ruh = 'mutlu'; a.poz = 'dur';
      let secilen = -1;
      O.tutma = {
        bas: (x, y) => { const i = yerler.findIndex((e) => Math.abs(x - e.x) <= e.w / 2 + 8 && y >= O.yer - e.h - 26 && y <= O.yer + 8); if (i >= 0 && !m.acilan.has(i)) secilen = i; return true; },
        surukle() {}, birak() {},
        tus: (k) => { const i = Number(k) - 1; if (i >= 0 && i < yerler.length) secilen = i; },
      };
      for (;;) {
        secilen = -1;
        await gorev((dt) => { m.sira += dt; m.ipucu = (m.sira % 3.4) > 2.5 ? (m.sira % 3.4) - 2.5 : 0; return secilen >= 0; });
        a.yon = yerler[secilen].x < a.x ? -1 : 1; a.poz = 'uzan';
        await bekle(0.25);
        if (secilen === m.hedef) break;
        m.acilan.add(secilen); EFEKT.olmadi(); a.poz = 'dur';
        await soyle('baba', birini(['Burada yok!', 'Hmm, kimse yok…', 'Yanlış yere baktık.']), { sure: 0.7 });
      }
      O.tutma = null;
      Object.assign(kiz, { gizli: false, onde: true, x: yerler[m.hedef].x, y: O.yer + 26, poz: 'sevin', yon: a.x < yerler[m.hedef].x ? -1 : 1 });
      m.ipucu = 0;
      EFEKT.basari(); gulus('kucuk', 0.3); serp(kiz.x, kiz.y - 90, ['#ffd23e', '#ff6f91', '#7ee0ff'], 22);
      a.poz = 'sevin';
      await soyle('kucuk', 'Beni buldun!', { sure: 1.1 });
      kiz.gizli = true; a.poz = 'dur';
    }
    O.mini = null;
    kiz.onde = false;
    Object.assign(a, { x: ox() + O.Z * 0.27, y: O.yer + 14, yon: 1 });
    aileYerles();
    return tur;
  }

  /* ====================================================================== SAHNE KURUCULAR */
  function ustYazi() {
    R.gun.textContent = `${O.gun}. gün · ${MEVSIM_AD[O.mevsim]}`;
    R.yildiz.textContent = `⭐ ${O.yildiz}`;
  }
  const kisiSifirla = (k) => Object.assign(k, { dy: 0, don: 0, olcek: 1, agiz: 0, poz: 'dur', ruh: 'mutlu', semsiye: false, kurek: false, sepet: false, canta: false, onde: false });
  function sahneTemizle(sahne, saat) {
    balonlariSil(); ipucuGizle();
    R.secim.hidden = true; O.bekleyen = null; O.tutma = null; O.mini = null; O.parca = []; O.sohbetler = [];
    R.sohbet.hidden = true; R.sohbet.classList.remove('yeni');
    O.sahne = sahne; O.saat = saat; O.gok = GOK[saat].map(rgb); O.kordon = 0; O.yorgan = 0; O.ucus = 0; O.yorganUctu = false; O.kam = 0;
    kisiSifirla(O.adam);
    O.aile.forEach((k) => { kisiSifirla(k); k.gizli = true; });
  }
  function odaKur(saat, { isik, yatiyor }) {
    sahneTemizle('oda', saat);
    O.isik = isik;
    Object.assign(O.adam, { x: yatakX() + 52, y: O.yer - 31, poz: yatiyor ? 'yat' : 'yatakta', yon: 1, kiyafet: KIYAFET.pijama });
  }
  function aileYerles() {
    const yerler = { anne: 0.56, buyuk: 0.75, kucuk: 0.91 };
    for (const k of O.aile) Object.assign(k, { gizli: false, x: ox() + O.Z * yerler[k.tur], y: O.yer + 14, yon: -1, poz: 'dur', kiyafet: ELBISE[k.tur] });
  }
  function salonKur(saat, kiyafet) {
    sahneTemizle('ev', saat);
    Object.assign(O.adam, { x: ox() + O.Z * 0.27, y: O.yer + 14, yon: 1, kiyafet });
    aileYerles();
  }
  function buroKur() {
    sahneTemizle('buro', 'gunduz');
    Object.assign(O.adam, { x: ox() + O.Z * 0.42, y: O.yer + 4, yon: 1, kiyafet: { ...KIYAFET[O.mevsim], bere: null, atki: null, eldiven: null, kasket: null } }); // içeride şapka çıkar
  }
  function rotaKur(yon) {
    const hedef = gununHedefi(O.gun);
    const uygun = Object.keys(ENGEL).filter((id) => (!ENGEL[id].mevsim || ENGEL[id].mevsim.includes(O.mevsim)) && !O.bugunku.includes(id)).sort(() => Math.random() - 0.5);
    const mevsimlik = uygun.find((id) => ENGEL[id].mevsim);
    const zor = [];
    if (yon === 'gidis' && mevsimlik) zor.push(mevsimlik);
    for (const id of uygun) { if (zor.length >= (yon === 'gidis' ? 2 : 1)) break; if (!zor.includes(id)) zor.push(id); }
    O.bugunku.push(...zor);
    const engeller = [];
    let x = 330;
    for (const id of zor) {
      engeller.push({ id: birini(['tas', 'su', 'kutuk']), x, w: 32, d: {} });
      x += 250;
      engeller.push({ id, x, w: ENGEL[id].w, zor: true, d: {} });
      x += ENGEL[id].w + 240;
    }
    engeller.push({ id: birini(['tas', 'kutuk']), x, w: 32, d: {} });
    x += 220;
    return { yon, engeller, basla: 96, bitis: x + 40, cikis: yon === 'gidis' ? 'ev' : hedef, bina: yon === 'gidis' ? hedef : 'ev' };
  }
  function disKur(rota, saat) {
    sahneTemizle('yol', saat);
    O.rota = rota;
    Object.assign(O.adam, { x: rota.basla, y: O.yer + 12, yon: 1, kiyafet: KIYAFET[O.mevsim], canta: gununHedefi(O.gun) === 'is' });
    O.kam = O.adam.x - O.W * 0.34;
  }
  async function gecis(yazi, kur) {
    R.gecis.textContent = yazi;
    R.gecis.classList.add('acik');
    await bekle(0.65);
    kur();
    ustYazi();
    await bekle(yazi ? 0.95 : 0.2);
    R.gecis.classList.remove('acik');
    await bekle(0.4);
  }

  /* ====================================================================== GÜNÜN AKIŞI */
  async function karanlikAcilis() {
    odaKur('gece', { isik: false });
    ustYazi();
    const a = O.adam;
    a.ruh = 'korku';
    O.napiyor = () => NAPIYOR.karanlik;
    let cekildi = false;
    const ip = ipiCek('Lamba ipini aşağı çek', () => { cekildi = true; });
    ip.catch(() => {});
    const kes = () => cekildi;
    const ilk = O.gun === 1; // devam eden oyunda tanışma tekrarlanmaz
    await bekle(0.7);
    await soyle('baba', 'Hey! Orada kimse var mı? Karanlıktan çok korkuyorum…', { kes });
    await soyle('baba', 'Ay ışığında lambanın ipi parlıyor. Ne olur, aşağı çek de ışığı yak!', { kes, sure: 600 });
    await ip;
    O.isik = true; a.ruh = 'mutlu';
    EFEKT.basari();
    O.napiyor = () => NAPIYOR.aydinlik;
    await soyle('baba', ilk ? 'Ohhh, aydınlık ne güzel şey! Teşekkür ederim dostum.' : 'Yine sen! İyi ki geldin dostum, karanlıkta kalmıştım.');
    if (ilk) await soyle('baba', 'Ben Çöp Adam. Eşim ve iki kızımla bu evde yaşıyoruz.');
    await soyle('baba', 'Saat daha çok erken, biraz daha uyuyayım. Sabah beni kaldırır mısın?');
    a.poz = 'yat'; a.ruh = 'uyku';
    O.napiyor = () => NAPIYOR.uyku;
    EFEKT.horla();
    await soyle('baba', 'Zzz…', { resim: '😴💤', sure: 0.8 });
    O.isik = false;
    EFEKT.tik();
    await bekle(1);
  }
  async function sabah() {
    O.bugunku = []; O.bugunYildiz = 0; O.adam.burun = false;
    await gecis(`${O.gun}. gün · ${MEVSIM_AD[O.mevsim]} sabahı`, () => { odaKur('safak', { isik: false, yatiyor: true }); O.adam.ruh = 'uyku'; });
    const a = O.adam;
    O.napiyor = () => NAPIYOR.sabah;
    EFEKT.alarm();
    let cekildi = false;
    const cek = yorganiCek(() => { cekildi = true; });
    cek.catch(() => {});
    const kes = () => cekildi;
    await soyle('baba', 'Zırrr! Saat çaldı ama yorganın altı öyle sıcak ki…', { kes });
    EFEKT.horla();
    await soyle('baba', 'Beni kaldırmak istiyorsan yorganı üstümden çekmen lazım.', { kes, sure: 600 });
    await cek;
    a.ruh = 'saskin'; a.poz = 'yatakta';
    await soyle('baba', SABAH[O.mevsim]);
    a.ruh = 'mutlu';
    O.napiyor = () => NAPIYOR.giyin;
    await gecis('', () => { odaKur('gunduz', { isik: true }); O.yorganUctu = true; O.ucus = 1; Object.assign(O.adam, { x: yatakX() + 92, y: O.yer + 22, poz: 'sevin', kiyafet: KIYAFET[O.mevsim] }); });
    EFEKT.al();
    serp(O.adam.x, O.adam.y - 70, ['#ffd23e', '#fff', '#7ee0ff'], 18);
    await bekle(0.5);
    O.adam.poz = 'el';
    await soyle('baba', GIYIN[O.mevsim]);
  }
  async function yolaCik() {
    await gecis('', () => salonKur('safak', KIYAFET[O.mevsim]));
    O.napiyor = () => NAPIYOR.veda;
    await sohbet(VEDA[(O.gun - 1) % VEDA.length]);
    O.aile.forEach((k) => { k.poz = 'el'; });
    O.adam.poz = 'el';
    await bekle(0.9);
    await git(ox() - 20, 96);
  }
  async function zorEngel(e) {
    const tip = ENGEL[e.id], a = O.adam, dur = e.x - 46, ileri = e.x + e.w + 46;
    await git(dur, 78);
    if (tip.gel) tip.gel(e);
    a.poz = 'dusun'; a.ruh = 'saskin';
    O.napiyor = () => ({ resim: tip.resim, metin: tip.napiyor, poz: 'dusun' });
    const denenen = new Set();
    for (;;) {
      const i = await secim(denenen.size ? birini(['Olmadı… Başka bir yol söyle!', 'Hay aksi! Şimdi ne yapayım?']) : tip.soru, tip.secenekler.map((s, n) => ({ ik: s.ik, ad: s.ad, kapali: denenen.has(n) })));
      const s = tip.secenekler[i];
      const iyi = typeof s.iyi === 'function' ? s.iyi(O.mevsim) : s.iyi;
      a.ruh = 'mutlu'; a.poz = 'dur';
      await s.oyna(e, dur, ileri, iyi);
      a.dy = 0; a.don = 0; a.olcek = 1;
      if (iyi) {
        O.yildiz++; O.bugunYildiz++;
        ustYazi(); EFEKT.basari();
        serp(a.x, a.y - 100, ['#ffd23e', '#ff6f91', '#7ee0ff', '#8ef08a'], 24);
        a.poz = 'sevin'; a.ruh = 'mutlu';
        await soyle('baba', s.yanit, { sure: 1.7 });
        a.poz = 'dur';
        return;
      }
      EFEKT.olmadi(); denenen.add(i);
      a.ruh = 'uzgun'; a.poz = 'dur'; a.yon = 1;
      await soyle('baba', s.kotu, { sure: 2 });
      a.ruh = 'saskin'; a.poz = 'dusun';
    }
  }
  async function yolculuk(yon) {
    const rota = rotaKur(yon);
    const hedef = rota.bina;
    await gecis(yon === 'gidis' ? `${HEDEF[hedef].yol} · ${MEVSIM_AD[O.mevsim]}` : 'Akşam oldu · eve dönüş', () => disKur(rota, yon === 'gidis' ? 'safak' : 'aksam'));
    const a = O.adam;
    O.napiyor = () => yolda(hedef);
    a.poz = 'el';
    await soyle('baba', yon === 'gidis' ? `Haydi bakalım, ${HEDEF[hedef].git.toLocaleLowerCase('tr')} gidiyoruz!` : 'Evime dönüyorum. Kızlar beni bekliyor!', { sure: 1.2 });
    let i = 0;
    for (const e of rota.engeller) {
      if (yon === 'gidis' && i++ === 1) O.saat = 'gunduz';
      if (e.zor) { await zorEngel(e); O.napiyor = () => yolda(hedef); }
      else {
        await git(e.x - 24, 78);
        await sicra(e.x + e.w + 26, 38, 0.6);
        if (Math.random() < 0.6) await soyle('baba', birini(['Hop! Bu kolaydı.', 'Küçük iş, kendim hallettim.', 'Atladım bile!', 'Buna yardım gerekmez.']), { sure: 0.7 });
      }
    }
    await git(rota.bitis + 24, 78);
    a.poz = 'sevin';
    await bekle(0.6);
    a.poz = 'dur';
  }
  async function hedefte() {
    const hedef = gununHedefi(O.gun);
    if (hedef === 'is') {
      await gecis('İş yerinde', buroKur);
      O.napiyor = () => NAPIYOR.is;
      await soyle('baba', 'İşe vardım! Masamdaki evraklar rüzgârda uçuşuyor.');
      const cay = await secim('Evraklara dokunup damgalamama yardım eder misin?', [{ ik: '🖋️', ad: 'Hadi başlayalım' }, { ik: '☕', ad: 'Önce bir yudum çay' }]);
      if (cay === 1) await soyle('baba', 'Hüüp! Çay içildi, şimdi hazırım.', { sure: 0.9 });
      const n = await damgaOyunu();
      O.adam.poz = 'sevin';
      await soyle('baba', n >= 8 ? 'Hepsi damgalandı! Süper bir ekibiz.' : `${n} evrak damgalandı. Kalanı yarına!`, { sure: 1.8 });
      return;
    }
    O.napiyor = () => NAPIYOR[hedef];
    if (O.sahne !== 'yol') { // bu bölüm vitrinden açıldıysa yolun sonu kurulur
      const yol = rotaKur('gidis');
      await gecis(`${HEDEF[hedef].git} geldik`, () => { disKur(yol, 'gunduz'); Object.assign(O.adam, { x: yol.bitis + 24, canta: false }); O.kam = O.adam.x - O.W * 0.34; });
    }
    const { rota } = O, merkez = O.adam.x;
    if (hedef === 'park') O.aile.filter((k) => k.tur !== 'anne').forEach((k, i) => Object.assign(k, { gizli: false, x: merkez + 66 + i * 50, y: O.yer + 12, yon: -1, poz: 'sevin', kiyafet: aileKiyafeti(k.tur, O.mevsim) }));
    if (hedef === 'pazar') await soyle('baba', 'Pazara geldik! Kızlar elma istedi; düşenleri sepetle yakalayalım.', { sure: 1.8 });
    else { gulus('buyuk'); await soyle('kucuk', 'Baba geldi! Balonları patlatalım!', { resim: '🎈🤩👏', sure: 1.2 }); O.sohbetler.push(['kucuk', 'Baba geldi! Balonları patlatalım!']); R.sohbet.hidden = false; }
    await secim(hedef === 'pazar' ? 'Beni sağa sola sürükle, elmaları yakala!' : 'Balonlara dokunup patlat!', [{ ik: '🎉', ad: 'Başla' }]);
    O.kam = O.adam.x - O.W / 2;
    O.rota = rota;
    const n = hedef === 'pazar' ? await yakalaOyunu('elma') : await balonOyunu();
    O.adam.poz = 'sevin';
    gulus('baba');
    await soyle('baba', hedef === 'pazar' ? `${n} elma topladık! Kızlar bayılacak.` : `${n} balon patladı! Kızlar gülmekten yerlerde.`, { sure: 1.9 });
    O.aile.forEach((k) => { k.gizli = true; });
    R.sohbet.hidden = true;
  }
  async function aksamEvde() {
    await gecis('Akşam · evimiz', () => { salonKur('aksam', KIYAFET.ev); O.adam.x = ox() - 24; });
    O.napiyor = () => NAPIYOR.ev;
    EFEKT.zil();
    await git(ox() + O.Z * 0.27, 80);
    await sohbet(AKSAM[(O.gun - 1) % AKSAM.length]);
    const tur = OYUNLAR[(O.gun - 1) % OYUNLAR.length];
    const evet = await secim(OYUN_SORU[tur], [{ ik: '🎉', ad: 'Evet, oynayalım' }, { ik: '🛋️', ad: 'Bugün dinlenelim' }]);
    if (evet === 0) {
      O.napiyor = () => NAPIYOR.oyun;
      let n;
      if (tur === 'saklambac') { await saklambac(); n = null; }
      else if (tur === 'balon') { O.aile.forEach((k) => { if (k.tur === 'anne') k.gizli = true; else k.poz = 'sevin'; }); n = await balonOyunu(); }
      else {
        O.aile.forEach((k) => { if (k.tur === 'anne') k.gizli = true; else k.poz = 'tut'; });
        await secim('Beni sağa sola sürükle, topları yakala!', [{ ik: '⚽', ad: 'Başla' }]);
        n = await yakalaOyunu('top');
        O.adam.x = ox() + O.Z * 0.27;
      }
      aileYerles();
      O.napiyor = () => NAPIYOR.ev;
      O.yildiz++; O.bugunYildiz++; ustYazi(); EFEKT.basari();
      await sohbet([['kucuk', n === null ? 'Beni hep buldunuz! Bir dahakine daha iyi saklanacağım.' : `Tam ${n} tane! Yeni rekor!`, '🏆🥳✨', true], ['anne', 'Hadi bakalım, eller yıkansın, çorba hazır.', '🧼🍲😋']]);
    } else await sohbet([['buyuk', 'O zaman bana bir masal anlat baba.', '📖🥺❓'], ['baba', 'Bir varmış bir yokmuş… bir çöp adam varmış!', '🕴️✨😄', true]]);
  }
  async function yatis() {
    await gecis('Yatma vakti', () => odaKur('gece', { isik: true }));
    const a = O.adam;
    O.napiyor = () => NAPIYOR.gece;
    await soyle('baba', O.bugunYildiz ? `Bugün senin yardımınla ${O.bugunYildiz} yıldız topladık. Çok yoruldum…` : 'Ne gündü ama! Çok yoruldum…');
    let cekildi = false;
    const ip = ipiCek('İyi geceler: ipi çek', () => { cekildi = true; });
    ip.catch(() => {});
    await soyle('baba', 'Işığı kapatır mısın? Sen buradayken karanlıktan korkmuyorum.', { kes: () => cekildi, sure: 600 });
    await ip;
    O.isik = false;
    a.poz = 'yat'; a.ruh = 'uyku';
    O.napiyor = () => NAPIYOR.uyku;
    await soyle('baba', 'İyi geceler, dostum…', { sure: 1.4 });
    EFEKT.horla();
    await bekle(1.4);
  }
  /** Günleri sırayla oynatır; ilk: başlanacak bölümün sırası (0 = karanlık oda) */
  async function akis(ilk = 0) {
    if (ilk > 0) { odaKur('gece', { isik: false }); ustYazi(); } // bölümden başlanırken sahne hazır olsun
    let i = ilk;
    for (;;) {
      for (; i < SIRA.length; i++) await SIRA[i]();
      i = 1; // karanlık oda yalnız oyunun başında
      O.gun++;
      O.mevsim = gununMevsimi(O.gun);
      kayitYaz({ gun: O.gun, yildiz: O.yildiz });
    }
  }

  /* ====================================================================== BÖLÜMLER ve MİNİ OYUNLAR (vitrinden doğrudan açılır) */
  const SIRA = [karanlikAcilis, sabah, yolaCik, () => yolculuk('gidis'), hedefte, () => yolculuk('donus'), aksamEvde, yatis];
  const YERDE = { is: { ik: '🏢', ad: 'İşte' }, pazar: { ik: '🧺', ad: 'Pazarda' }, park: { ik: '🌳', ad: 'Parkta' } };
  /* SIRA ile aynı sırada; yol ve gidilen yer güne göre değişir (iş, pazar, park) */
  function bolumAdlari(gun) {
    const h = gununHedefi(gun);
    return [['💡', 'Karanlık oda'], ['⏰', 'Sabah'], ['👋', 'Evden çıkış'], ['🚶', HEDEF[h].yol], [YERDE[h].ik, YERDE[h].ad], ['🏠', 'Eve dönüş'], ['🎲', 'Akşam evde'], ['🌙', 'Yatma vakti']];
  }
  const salonOyunu = (kizPozu) => () => {
    salonKur('aksam', KIYAFET.ev);
    if (kizPozu) O.aile.forEach((k) => { if (k.tur === 'anne') k.gizli = true; else k.poz = kizPozu; });
  };
  const basla = (soru, ik) => secim(soru, [{ ik, ad: 'Başla' }]);
  /* mini oyunlar tek başına oynanır: kayıtlı gün ve yıldızlar değişmez */
  const MINILER = [
    { id: 'saklambac', ik: '🙈', ad: 'Saklambaç', kur: salonOyunu(''), async oyna() { await saklambac(); return 'Beni her seferinde buldun!'; } },
    { id: 'balon', ik: '🎈', ad: 'Balon patlatma', kur: salonOyunu('sevin'), async oyna() { await basla('Balonlara dokunup patlat!', '🎈'); return `${await balonOyunu()} balon patladı!`; } },
    { id: 'top', ik: '⚽', ad: 'Top yakalama', kur: salonOyunu('tut'), async oyna() { await basla('Beni sağa sola sürükle, topları yakala!', '⚽'); return `${await yakalaOyunu('top')} top yakaladım!`; } },
    {
      id: 'elma', ik: '🍎', ad: 'Elma toplama', nap: 'pazar',
      kur: () => { disKur({ yon: 'gidis', engeller: [], basla: -700, bitis: 96, cikis: 'ev', bina: 'pazar' }, 'gunduz'); Object.assign(O.adam, { x: 96, canta: false }); O.kam = O.adam.x - O.W * 0.34; },
      async oyna() { await basla('Beni sağa sola sürükle, elmaları yakala!', '🍎'); O.kam = O.adam.x - O.W / 2; return `${await yakalaOyunu('elma')} elma topladık!`; },
    },
    { id: 'damga', ik: '🖋️', ad: 'Evrak damgalama', nap: 'is', kur: buroKur, async oyna() { await basla('Uçuşan evraklara dokunup damgala!', '🖋️'); const n = await damgaOyunu(); return n >= 8 ? 'Hepsi damgalandı!' : `${n} evrak damgalandı.`; } },
  ];
  async function miniAkis(m) {
    odaKur('gece', { isik: false });
    O.napiyor = () => NAPIYOR[m.nap || 'oyun'];
    for (;;) {
      await gecis(m.ad, m.kur);
      R.gun.textContent = `Mini oyun · ${m.ad}`;
      const sonuc = await m.oyna();
      O.adam.poz = 'sevin'; EFEKT.basari();
      const tekrar = await secim(`${sonuc} Bir daha oynayalım mı?`, [{ ik: '🔁', ad: 'Bir daha oyna' }, { ik: '🏠', ad: 'Oyun bölümüne dön' }]);
      if (tekrar !== 0) break;
    }
    geriDon();
  }

  /* ====================================================================== DÖNGÜ ve GİRİŞ */
  function guncelle(dt) {
    const hedef = GOK[O.saat].map(rgb);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) O.gok[i][j] += (hedef[i][j] - O.gok[i][j]) * Math.min(1, dt * 0.9);
    if (O.sahne === 'yol') { if (!O.mini) O.kam += (O.adam.x - O.W * 0.34 - O.kam) * Math.min(1, dt * 6); }
    else O.kam = 0;
    if (!O.suruyor) {
      if (O.kordon > 0.6) O.kordon *= Math.pow(0.004, dt); else O.kordon = 0;
      if (O.yorgan > 0 && !O.yorganUctu) O.yorgan = Math.max(0, O.yorgan - 240 * dt);
    }
    if (O.sahne === 'yol' && !O.durdu) {
      const m = O.mevsim;
      if (m !== 'yaz' && Math.random() < dt * (m === 'kis' ? 24 : 4.5)) O.parca.push({ x: O.kam + rastgele(-20, O.W + 70), y: -8, vx: rastgele(-20, 5), vy: m === 'kis' ? rastgele(34, 66) : rastgele(30, 54), g: 0, tip: m === 'kis' ? 'kar' : 'yaprak', renk: m === 'guz' ? birini(['#ec742c', '#cc452e', '#f4b233']) : '#ffb3d1', don: rastgele(0, 6), omur: 30, yere: O.yer + rastgele(6, 60) });
    }
    if (!O.durdu) {
      for (const p of O.parca) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; p.don += dt * 2.4; p.omur -= dt; if (p.yere && p.y > p.yere) p.omur = 0; }
      O.parca = O.parca.filter((p) => p.omur > 0 && p.y < O.H + 20);
    }
  }
  function parcaCiz(c) {
    c.save(); c.translate(-O.kam, 0);
    for (const p of O.parca) {
      if (p.tip === 'kar') elips(c, p.x + Math.sin(p.don) * 4, p.y, 2.6, 2.6, '#fff');
      else if (p.tip === 'yaprak') { c.save(); c.translate(p.x + Math.sin(p.don) * 9, p.y); c.rotate(p.don); elips(c, 0, 0, 5, 2.8, p.renk); c.restore(); }
      else elips(c, p.x, p.y, 3, 3, p.renk);
    }
    c.restore();
  }
  function ciz() {
    const c = R.c;
    c.setTransform(O.dpr * O.s, 0, 0, O.dpr * O.s, 0, 0);
    c.clearRect(0, 0, O.W, O.H);
    if (O.sahne === 'oda') cizOda(c);
    else if (O.sahne === 'ev') cizSalon(c);
    else if (O.sahne === 'buro') cizBuro(c);
    else cizDis(c);
    parcaCiz(c);
    if (O.mini) cizMini(c);
  }
  function yerlestir() {
    for (const b of O.balonlar.values()) {
      const k = kisi(b.kim);
      b.kutu.hidden = !!k.gizli;
      if (k.gizli) continue;
      const px = ((k.kx ?? k.x) - O.kam) * O.s, tepe = ((k.ky ?? k.y - 100) - (k.kr || 15) - (k.sepet || k.semsiye ? 40 : 10)) * O.s;
      const w = b.kutu.offsetWidth, h = b.kutu.offsetHeight;
      let sol = sinirla(px - w / 2, 8, Math.max(8, O.cssW - w - 8));
      if (O.ipucu && O.sahne === 'oda' && !O.yorganUctu && O.saat === 'gece') sol = Math.max(8, Math.min(sol, (boncuk()[0] - 18) * O.s - w)); // lamba ipi balonun arkasında kalmasın
      const ust = sinirla(tepe - h - 6, 8, Math.max(8, O.cssH - h - 8));
      b.kutu.style.transform = `translate(${Math.round(sol)}px, ${Math.round(ust)}px)`;
      b.kutu.style.setProperty('--kuyruk', `${Math.round(sinirla(px - sol, 20, Math.max(20, w - 20)))}px`);
    }
    if (O.ipucu) {
      const [x, y] = O.ipucu();
      const w = R.ipucu.offsetWidth, h = R.ipucu.offsetHeight, px = (x - O.kam) * O.s;
      const sol = sinirla(px - w / 2, 8, Math.max(8, O.cssW - w - 8)), yari = Math.max(0, w / 2 - 14);
      R.ipucu.style.left = `${Math.round(sol)}px`;
      R.ipucu.style.top = `${Math.round(sinirla(y * O.s, 8, Math.max(8, O.cssH - h - 8)))}px`;
      R.ipucu.style.setProperty('--ok-x', `${Math.round(sinirla(px - sol - w / 2, -yari, yari))}px`); // ok tam tutulacak yeri göstersin
    }
  }
  function dongu(ts) {
    if (!O) return;
    O.raf = requestAnimationFrame(dongu);
    const dt = sinirla((ts - (O.sonKare || ts)) / 1000, 0, 0.05);
    O.sonKare = ts;
    O.t += dt;
    const liste = O.isler;
    O.isler = [];
    for (const i of liste) {
      if (O.durdu && !i.durmaz) O.isler.push(i);
      else if (i.f(dt)) i.tamam();
      else O.isler.push(i);
    }
    guncelle(dt);
    ciz();
    yerlestir();
  }
  function olcule() {
    if (!O) return;
    const r = R.sahne.getBoundingClientRect();
    const w = Math.max(40, r.width), h = Math.max(40, r.height), dpr = Math.min(2, window.devicePixelRatio || 1);
    R.tuval.width = Math.round(w * dpr);
    R.tuval.height = Math.round(h * dpr);
    const eskiYer = O.olculdu ? O.yer : null, eskiOx = O.olculdu ? ox() : 0;
    O.s = Math.min(w / 360, h / 420);
    O.cssW = w; O.cssH = h; O.dpr = dpr;
    O.W = w / O.s; O.H = h / O.s;
    O.yer = O.H - sinirla((O.H - 420) * 0.3 + 78, 78, 172);
    O.Z = Math.min(O.W, 470);
    O.olculdu = true;
    if (eskiYer === null) return;
    const dy = O.yer - eskiYer, dx = O.sahne === 'yol' ? 0 : ox() - eskiOx;
    for (const k of [O.adam, ...O.aile]) { k.y += dy; k.x += dx; }
    if (O.mini && O.mini.yerler) O.mini.yerler = SAKLANMA();
  }

  /* ====================================================================== ARAYÜZ */
  function sesYazi() {
    const acik = sesAcikMi();
    R.ses.textContent = acik ? '🔊 Ses açık' : '🔇 Ses kapalı';
    R.ses.setAttribute('aria-pressed', String(acik));
  }
  function sesDegistir() {
    try { localStorage.setItem(SES, sesAcikMi() ? '0' : '1'); } catch { /* yok say */ }
    const acik = sesAcikMi();
    sesOturumu(acik);
    if (acik) { sesHazirla(); cizirti('baba', 'a'); cizirti('baba', 'e', 0.1); cizirti('baba', 'i', 0.2); }
    else if (AC) AC.suspend().catch(() => {});
    sesYazi();
  }
  function kur() {
    const v = el('section', 'oy');
    v.id = 'oy-view';
    v.hidden = true;
    v.dataset.uzun = 'yok';
    v.setAttribute('role', 'dialog');
    v.setAttribute('aria-modal', 'true');
    v.setAttribute('aria-label', 'Çöp Adam oyunu');
    const ust = el('header', 'oy-ust');
    const ad = el('div', 'oy-ad');
    const gun = el('small');
    ad.append(el('b', '', 'Çöp Adam'), gun);
    const ses = dugme('oy-ust-d oy-ses', '', sesDegistir);
    ust.append(dugme('oy-ust-d', '‹ Geri', geriDon), ad, ses);
    const sahne = el('div', 'oy-sahne');
    sahne.tabIndex = 0;
    const tuval = el('canvas');
    tuval.setAttribute('role', 'img');
    tuval.setAttribute('aria-label', 'Çöp Adam oyun sahnesi');
    const katman = el('div', 'oy-katman');
    katman.setAttribute('aria-live', 'polite');
    const yildiz = el('div', 'oy-yildiz');
    const ipucu = el('div', 'oy-ipucu');
    ipucu.hidden = true;
    const secimEl = el('div', 'oy-secim');
    secimEl.hidden = true;
    const gecisEl = el('div', 'oy-gecis');
    const pencereEl = el('div', 'oy-pencere');
    pencereEl.hidden = true;
    sahne.append(tuval, katman, yildiz, ipucu, secimEl, gecisEl, pencereEl);
    const alt = el('div', 'oy-alt');
    const nap = dugme('oy-d oy-nap', '🙋 Napıyorsun?', napiyorsun);
    const anla = dugme('oy-d oy-anlamadim', '🤷 Anlamadım', anlamadim);
    const soh = dugme('oy-d oy-sohbet', '💬 Ne konuşuyorlar?', sohbetPenceresi);
    anla.hidden = true; soh.hidden = true;
    alt.append(nap, anla, soh);
    v.append(ust, sahne, alt);
    document.body.appendChild(v);
    R = { v, sahne, tuval, c: tuval.getContext('2d'), katman, yildiz, ipucu, secim: secimEl, gecis: gecisEl, pencere: pencereEl, anlamadim: anla, sohbet: soh, gun, ses };
    const konum = (e) => { const r = sahne.getBoundingClientRect(); return [(e.clientX - r.left) / O.s + O.kam, (e.clientY - r.top) / O.s]; };
    sahne.addEventListener('pointerdown', (e) => {
      if (!O || e.target.closest('button, .oy-secim, .oy-pencere')) return;
      e.preventDefault();
      sesHazirla();
      if (O.nap) { napBitir(); return; }
      const [x, y] = konum(e);
      if (O.tutma && O.tutma.bas(x, y)) {
        O.suruyor = true;
        try { sahne.setPointerCapture(e.pointerId); } catch { /* yok say */ }
        return;
      }
      O.atla = true;
    });
    sahne.addEventListener('pointermove', (e) => { if (O && O.suruyor && O.tutma && !O.durdu) O.tutma.surukle(...konum(e)); });
    const birak = () => { if (!O || !O.suruyor) return; O.suruyor = false; if (O.tutma) O.tutma.birak(); };
    sahne.addEventListener('pointerup', birak);
    sahne.addEventListener('pointercancel', birak);
  }

  /* ====================================================================== VİTRİN, AÇ, KAPAT */
  function kapakCiz(tuval) {
    const c = tuval.getContext('2d'), W = 360, H = 262, yer = 214, mevsim = simdikiMevsim(), M = PAL[mevsim];
    c.setTransform(tuval.width / W, 0, 0, tuval.height / H, 0, 0);
    gokCiz(c, W, yer, GOK.aksam.map(rgb));
    gokCisimleri(c, 150, yer, 'aksam', 0);
    daglar(c, W, yer - 10, 40, M.dag, mevsim === 'kis');
    tepeler(c, W, yer + 8, 90, M.tepe);
    c.fillStyle = M.zemin; c.fillRect(0, yer, W, H - yer);
    c.fillStyle = M.yol; c.fillRect(0, yer + 8, W, 15);
    evCiz(c, 296, yer, mevsim, true);
    const yap = (tur, x, ek) => cizKisi(c, { tur, x, y: yer + 16, faz: 1.1, yon: 1, ruh: 'mutlu', agiz: 0, ...ek }, 0.4);
    yap('baba', 74, { poz: 'el', kiyafet: KIYAFET[mevsim] });
    yap('anne', 150, { poz: 'dur', yon: -1, kiyafet: aileKiyafeti('anne', mevsim) });
    yap('buyuk', 192, { poz: 'sevin', yon: -1, kiyafet: aileKiyafeti('buyuk', mevsim) });
    yap('kucuk', 228, { poz: 'el', yon: -1, kiyafet: aileKiyafeti('kucuk', mevsim) });
  }
  function vitrin() {
    const k = kayitOku();
    const kok = el('section', 'oy-vitrin');
    const kapak = dugme('oy-kapak', undefined, () => ac(false));
    const tuval = el('canvas');
    tuval.width = 720; tuval.height = 524;
    tuval.setAttribute('aria-hidden', 'true');
    kapakCiz(tuval);
    const yazi = el('span', 'oy-kapak-y');
    yazi.append(el('small', '', 'Dokunarak oynanır · sesli'), el('b', '', 'Çöp Adam’ın Günü'), el('i', '', 'Işığı yak, yorganı çek, yol göster, birlikte oyna.'));
    kapak.append(tuval, yazi);
    const alt = el('div', 'oy-vitrin-d');
    alt.appendChild(dugme('oy-basla', k.gun > 1 ? `▶ Devam et · ${k.gun}. gün` : '▶ Oyna', () => ac(false)));
    if (k.gun > 1) alt.appendChild(dugme('oy-bastan', 'Baştan başla', () => ac(true)));
    const baslik = (ad, not) => { const d = el('div', 'hk-alt-bas'); d.append(el('h4', '', ad), el('small', '', not)); return d; };
    const bolumler = el('ol', 'oy-bolumler');
    bolumAdlari(k.gun).forEach(([ik, ad], i) => {
      const d = dugme('oy-bolum', undefined, () => ac(false, { bolum: i }));
      d.setAttribute('aria-label', `${i + 1}. bölüm: ${ad}`);
      d.append(el('span', 'oy-bolum-no', String(i + 1)), el('span', 'oy-bolum-ik', ik), el('b', '', ad));
      const li = el('li');
      li.appendChild(d);
      bolumler.appendChild(li);
    });
    const miniler = el('div', 'oy-miniler');
    for (const m of MINILER) {
      const d = dugme('oy-mini', undefined, () => ac(false, { mini: m.id }));
      d.append(el('span', '', m.ik), el('b', '', m.ad));
      miniler.appendChild(d);
    }
    const nasil = el('ul', 'oy-nasil');
    for (const [ik, m] of [['💡', 'Karanlıkta lamba ipini aşağı çek'], ['🛏️', 'Sabah yorganı üstünden çek'], ['🤔', 'Zor yerlerde Çöp Adam’a yol göster'], ['🙋', '“Napıyorsun?” diye sor; anlamazsan yazıyla söyletir'], ['🎈', 'Evde ve işte küçük oyunları oyna']]) {
      const li = el('li');
      li.append(el('span', '', ik), el('b', '', m));
      nasil.appendChild(li);
    }
    const yardim = el('details', 'oy-nasil-d');
    yardim.append(el('summary', '', 'Nasıl oynanır?'), nasil);
    const yan = el('div', 'oy-yan');
    yan.append(alt, baslik(`${k.gun}. günün ${SIRA.length} bölümü`, 'dokun, oradan sürsün'), bolumler, baslik(`${MINILER.length} mini oyun`, 'günün değişmez'), miniler, yardim);
    kok.append(kapak, yan);
    return kok;
  }
  const ozet = () => ({ gun: kayitOku().gun, bolum: SIRA.length, mini: MINILER.length });
  /** oyunu açar; nereden: { bolum: sıra } o bölümden, { mini: kimlik } mini oyundan başlatır */
  function ac(bastan, nereden = {}) {
    if (O) return;
    if (window.AnahtarHikaye) window.AnahtarHikaye.close();
    if (!R) kur();
    if (bastan) kayitYaz({ gun: 1, yildiz: 0 });
    const k = kayitOku();
    R.v.hidden = false;
    document.body.classList.add('oy-acik');
    const kisiYap = (tur) => ({ tur, x: 0, y: 0, dy: 0, don: 0, olcek: 1, faz: 0, yon: 1, poz: 'dur', ruh: 'mutlu', agiz: 0, kiyafet: tur === 'baba' ? KIYAFET.pijama : ELBISE[tur], gizli: tur !== 'baba' });
    O = { gun: k.gun, yildiz: k.yildiz || 0, mevsim: gununMevsimi(k.gun), adam: kisiYap('baba'), aile: ['anne', 'buyuk', 'kucuk'].map(kisiYap), isler: [], balonlar: new Map(), parca: [], sohbetler: [], bugunku: [], bugunYildiz: 0, durdu: 0, t: 0, kam: 0, sahne: 'oda', saat: 'gece', gok: GOK.gece.map(rgb), isik: false, kordon: 0, yorgan: 0, ucus: 0, rota: null, mini: null, tutma: null, bekleyen: null, nap: null };
    R.katman.classList.remove('nap');
    R.anlamadim.hidden = true; R.sohbet.hidden = true; R.secim.hidden = true; R.pencere.hidden = true; R.ipucu.hidden = true;
    R.gecis.classList.remove('acik');
    olcule();
    sesOturumu(sesAcikMi());
    sesHazirla();
    sesYazi();
    try { history.pushState({ oyun: true }, ''); } catch { /* yok say */ }
    O.raf = requestAnimationFrame(dongu);
    R.sahne.focus({ preventScroll: true });
    const mini = MINILER.find((m) => m.id === nereden.mini);
    (mini ? miniAkis(mini) : akis(nereden.bolum || 0)).catch((e) => { if (e !== IPTAL) console.error(e); });
  }
  function kapat() {
    if (!O) return;
    const o = O;
    O = null;
    cancelAnimationFrame(o.raf);
    for (const i of o.isler) i.iptal(IPTAL);
    if (o.bekleyen) o.bekleyen.iptal(IPTAL);
    R.katman.textContent = '';
    R.secim.textContent = '';
    R.pencere.textContent = '';
    R.v.hidden = true;
    document.body.classList.remove('oy-acik');
    if (AC) { const x = AC; AC = null; x.close().catch(() => {}); }
    sesOturumu(false);
    const eski = document.querySelector('#story-grid .oy-vitrin');
    if (eski) eski.replaceWith(vitrin());
    if (window.AnahtarHikaye) window.AnahtarHikaye.sayilar();
  }
  function geriDon() { if (history.state && history.state.oyun) history.back(); else kapat(); }

  window.addEventListener('popstate', () => kapat());
  window.addEventListener('resize', () => olcule());
  document.addEventListener('visibilitychange', () => {
    if (!O || !AC) return;
    if (document.visibilityState === 'hidden') AC.suspend().catch(() => {});
    else if (sesAcikMi()) AC.resume().catch(() => {});
  });
  document.addEventListener('keydown', (e) => {
    if (!O) return;
    if (e.key === 'Escape') { e.preventDefault(); if (O.pencereAcik) pencereKapat(); else if (O.nap) napBitir(); else geriDon(); return; }
    if (O.pencereAcik || e.ctrlKey || e.metaKey || e.altKey) return;
    if (O.bekleyen && /^[1-3]$/.test(e.key)) { O.bekleyen.sec(Number(e.key) - 1); return; }
    if (e.key === 'n' || e.key === 'N') { napiyorsun(); return; }
    const dugmede = e.target.closest && e.target.closest('button');
    if (dugmede && (e.key === ' ' || e.key === 'Enter')) return;
    if (O.tutma && O.tutma.tus && (e.key === ' ' || e.key === 'Enter' || e.key.startsWith('Arrow') || /^[1-4]$/.test(e.key))) { e.preventDefault(); if (!O.durdu) O.tutma.tus(e.key); }
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (O.nap) napBitir(); else O.atla = true; }
  });

  return Object.freeze({ vitrin, ac, kapat, ozet });
})();
