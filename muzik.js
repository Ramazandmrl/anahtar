/*
 * Anahtar · Müzik
 * Yalnızca Hikâyeler bölümünde çalar. İki kaynak var: kamu malı klasik eserlerin kısa, sadeleştirilmiş pasajları
 * ve besteci.js'in bölümlere özgü ürettiği ezgiler. Bütün sesler tarayıcıda (Web Audio) üretilir:
 * piyano, yaylı, flüt, müzik kutusu, ney, santur, saz, bakır üflemeli, yumuşak tını ve darbuka; kayıt dosyası yok.
 */
'use strict';
window.AnahtarMuzik = (() => {
  let ctx = null, out = null, bus = null, nodes = [], timer = null, current = null, on = false;
  let level_ = 1; // genel ses düzeyi (anlatım konuşurken kısılır)

  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function freq(n) {
    const m = /^([A-G])([#b]?)(\d)$/.exec(n);
    if (!m) throw new Error('Geçersiz nota: ' + n);
    const midi = 12 * (Number(m[3]) + 1) + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  /* Yumuşak salon yankısı için üretilen darbe yanıtı */
  function impulse(seconds, decay) {
    const len = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }
  function buildChain() {
    out = ctx.createGain(); out.gain.value = 0.62 * level_;
    const comp = ctx.createDynamicsCompressor(), verb = ctx.createConvolver(), wet = ctx.createGain();
    verb.buffer = impulse(2.4, 2.8); wet.gain.value = 0.3;
    out.connect(comp); out.connect(verb); verb.connect(wet); wet.connect(comp); comp.connect(ctx.destination);
    hiss = null; strings_.clear();
  }
  function ensure() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    buildChain();
    return true;
  }

  /* Gürültü (nefes ve vurmalı) ile tel sesi (Karplus-Strong) tamponları */
  let hiss = null;
  const strings_ = new Map();
  function noise() {
    if (hiss) return hiss;
    hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return hiss;
  }
  function stringTone(f, seconds, damp, bright) {
    const sr = ctx.sampleRate, N = Math.max(2, Math.floor(sr / f - 0.5)), key = `${N}|${seconds}|${damp}|${bright}`;
    let buf = strings_.get(key);
    if (!buf) {
      const len = Math.ceil(sr * seconds);
      buf = ctx.createBuffer(1, len, sr);
      const d = buf.getChannelData(0);
      let seed = 7 + N, last = 0;
      for (let i = 0; i < N && i < len; i++) { seed = (seed * 1103515245 + 12345) % 2147483648; last = bright * (seed / 1073741824 - 1) + (1 - bright) * last; d[i] = last; }
      for (let i = N; i < len; i++) d[i] = damp * 0.5 * (d[i - N] + d[i - N + 1]);
      const fade = Math.floor(sr * 0.06);
      for (let i = 0; i < fade && i < len; i++) d[len - 1 - i] *= i / fade;
      if (strings_.size > 180) strings_.clear();
      strings_.set(key, buf);
    }
    /* ortalama süzgecinin periyodu N+0,5 örnektir; akort bununla düzeltilir */
    return { buf, rate: (f * (N + 0.5)) / sr };
  }
  function source(buf, t, stopAt, dest, rate = 1) {
    const s = ctx.createBufferSource();
    s.buffer = buf; s.playbackRate.value = rate; s.connect(dest);
    s.start(t); s.stop(stopAt); nodes.push(s);
    return s;
  }
  const level = (value, dest) => { const g = ctx.createGain(); g.gain.value = value; g.connect(dest); return g; };
  function burst(t, peak, length, type, f, q) {
    const g = ctx.createGain(), bp = ctx.createBiquadFilter();
    bp.type = type; bp.frequency.value = f; bp.Q.value = q;
    g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    bp.connect(g); g.connect(bus);
    const s = source(noise(), t, t + length + 0.02, bp);
    s.loop = true;
  }

  function voice(type, f, t, stopAt, dest) {
    const o = ctx.createOscillator();
    o.type = type; o.frequency.value = f; o.connect(dest);
    o.start(t); o.stop(stopAt); nodes.push(o);
    return o;
  }
  function pluck(f, t, peak, length, dest, type = 'sine') {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.007);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    g.connect(dest);
    voice(type, f, t, t + length + 0.05, g);
  }

  const INST = {
    piano(f, t, d, v) {
      const len = Math.max(0.5, d) + 1.1, lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = Math.min(6500, 1100 + f * 4); lp.connect(bus);
      for (const [mul, amp, part] of [[1, 1, 1], [2, 0.36, 0.62], [3, 0.14, 0.44], [4, 0.06, 0.3], [5, 0.03, 0.2]]) pluck(f * mul * (1 + 0.00025 * mul * mul), t, 0.24 * v * amp, len * part, lp);
    },
    box(f, t, d, v) {
      pluck(f, t, 0.2 * v, 1.7, bus);
      pluck(f * 3.01, t, 0.04 * v, 0.55, bus);
      pluck(f * 5.93, t, 0.014 * v, 0.2, bus);
    },
    strings(f, t, d, v) {
      const g = ctx.createGain(), lp = ctx.createBiquadFilter(), end = t + Math.max(0.2, d);
      lp.type = 'lowpass'; lp.frequency.value = Math.min(5200, 1000 + f * 3);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.06 * v, t + Math.min(0.14, d * 0.5));
      g.gain.setValueAtTime(0.06 * v, end);
      g.gain.exponentialRampToValueAtTime(0.0001, end + 0.45);
      g.connect(lp); lp.connect(bus);
      for (const cents of [-6, 6]) voice('sawtooth', f * Math.pow(2, cents / 1200), t, end + 0.5, g);
    },
    /* ney: nefesli, perdeye hafifçe kayarak girer, titreşimi sonradan açılır */
    ney(f, t, d, v) {
      const g = ctx.createGain(), end = t + Math.max(0.2, d - 0.03), lfo = ctx.createOscillator(), depth = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.17 * v, t + Math.min(0.13, d * 0.4));
      g.gain.setValueAtTime(0.15 * v, end); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.4);
      g.connect(bus);
      const a = voice('sine', f, t, end + 0.45, g), b = voice('triangle', f * 2, t, end + 0.45, level(0.1, g));
      a.frequency.setValueAtTime(f * 0.975, t); a.frequency.exponentialRampToValueAtTime(f, t + 0.1);
      lfo.frequency.value = 5.3; depth.gain.setValueAtTime(0.0001, t); depth.gain.linearRampToValueAtTime(f * 0.009, t + Math.min(0.6, d));
      lfo.connect(depth); depth.connect(a.frequency); depth.connect(b.frequency); lfo.start(t); lfo.stop(end + 0.45); nodes.push(lfo);
      const breath = ctx.createBiquadFilter(), bg = ctx.createGain();
      breath.type = 'bandpass'; breath.frequency.value = Math.min(6000, f * 2.02); breath.Q.value = 9;
      bg.gain.setValueAtTime(0.0001, t); bg.gain.linearRampToValueAtTime(0.09 * v, t + 0.05); bg.gain.exponentialRampToValueAtTime(0.0001, end + 0.2);
      breath.connect(bg); bg.connect(bus);
      source(noise(), t, end + 0.25, breath).loop = true;
    },
    /* santur: her perdede iki tel, biri azıcık ince */
    santur(f, t, d, v) {
      for (const [cents, amp] of [[-3, 0.2], [4, 0.15]]) { const s = stringTone(f * Math.pow(2, cents / 1200), 1.7, 0.9965, 0.82); source(s.buf, t, t + 1.72, level(amp * v, bus), s.rate); }
    },
    saz(f, t, d, v) {
      const s = stringTone(f, 1.2, 0.9935, 0.96), lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = Math.min(7000, 1600 + f * 5); lp.connect(level(0.27 * v, bus));
      source(s.buf, t, t + 1.22, lp, s.rate);
      burst(t, 0.035 * v, 0.025, 'bandpass', 2600, 1.2);
    },
    pad(f, t, d, v) {
      const g = ctx.createGain(), lp = ctx.createBiquadFilter(), rise = Math.min(0.9, d * 0.35), end = t + Math.max(rise, d);
      lp.type = 'lowpass'; lp.frequency.value = Math.min(1800, 500 + f * 2);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.075 * v, t + rise);
      g.gain.setValueAtTime(0.075 * v, end); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.9);
      g.connect(lp); lp.connect(bus);
      for (const cents of [-5, 5]) voice('triangle', f * Math.pow(2, cents / 1200), t, end + 0.95, g);
    },
    brass(f, t, d, v) {
      const g = ctx.createGain(), lp = ctx.createBiquadFilter(), end = t + Math.max(0.12, d - 0.05);
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(Math.min(4200, f * 6), t + 0.07); lp.frequency.linearRampToValueAtTime(Math.min(3000, f * 4), end);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.075 * v, t + 0.035);
      g.gain.setValueAtTime(0.062 * v, end); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.16);
      g.connect(lp); lp.connect(bus);
      for (const cents of [-4, 4]) voice('sawtooth', f * Math.pow(2, cents / 1200), t, end + 0.2, g);
    },
    bass(f, t, d, v) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(bus);
      pluck(f, t, 0.24 * v, Math.max(0.35, d * 1.15), lp, 'triangle');
      pluck(f * 2, t, 0.05 * v, Math.max(0.2, d * 0.6), lp);
    },
    /* darbuka: D = düm, T = tek, K = ka */
    perc(kind, t, d, v) {
      if (kind === 'D') {
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.34 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26); g.connect(bus);
        const o = voice('sine', 150, t, t + 0.3, g);
        o.frequency.setValueAtTime(165, t); o.frequency.exponentialRampToValueAtTime(62, t + 0.17);
      } else if (kind === 'T') burst(t, 0.2 * v, 0.07, 'highpass', 2400, 0.8);
      else burst(t, 0.13 * v, 0.05, 'bandpass', 1300, 2.4);
    },
    flute(f, t, d, v) {
      const g = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain(), end = t + Math.max(0.12, d - 0.04);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2 * v, t + 0.06);
      g.gain.setValueAtTime(0.2 * v, end); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.3);
      g.connect(bus);
      const o = voice('sine', f, t, end + 0.35, g);
      lfo.frequency.value = 5.1; depth.gain.value = f * 0.006; lfo.connect(depth); depth.connect(o.frequency);
      lfo.start(t); lfo.stop(end + 0.35); nodes.push(lfo);
    },
  };

  /* [nota | [akor] | null (es), birim, (vurgu)] — birimin süresi parçaya göre */
  const arp = (ch, times) => Array.from({ length: times }, () => ch.map((n) => [n, 1])).flat();
  const rep = (list, times) => Array.from({ length: times }, () => list).flat();
  const prelude = [['C4', 'E4', 'G4', 'C5', 'E5'], ['C4', 'D4', 'A4', 'D5', 'F5'], ['B3', 'D4', 'G4', 'D5', 'F5'], ['C4', 'E4', 'G4', 'C5', 'E5'], ['C4', 'E4', 'A4', 'E5', 'A5'], ['C4', 'D4', 'F#4', 'A4', 'D5'],
    ['B3', 'D4', 'G4', 'D5', 'G5'], ['B3', 'C4', 'E4', 'G4', 'C5'], ['A3', 'C4', 'E4', 'G4', 'C5'], ['D3', 'A3', 'D4', 'F#4', 'C5'], ['G3', 'B3', 'D4', 'G4', 'B4']];
  const waltz = (low, chord) => [[low, 1], [chord, 1], [chord, 1]];
  const D_ = waltz('D3', ['F#3', 'A3']), A7 = waltz('A2', ['G3', 'C#4']);
  const alberti = (low, chord) => [[low, 2], [chord, 2], [low, 2], [chord, 2]];

  const PIECES = {
    moonlight: { title: 'Beethoven · Ay Işığı Sonatı', inst: 'piano', unit: 0.38, gap: 3,
      mel: [...arp(['G#3', 'C#4', 'E4'], 8), ...arp(['A3', 'C#4', 'E4'], 2), ...arp(['A3', 'D4', 'F#4'], 2), ...arp(['G#3', 'C4', 'F#4'], 1), ...arp(['G#3', 'C#4', 'E4'], 1), ...arp(['G#3', 'C#4', 'D#4'], 1), ...arp(['F#3', 'C4', 'D#4'], 1), [['E3', 'G#3', 'C#4'], 12]],
      bass: [[['C#2', 'C#3'], 12], [['B1', 'B2'], 12], [['A1', 'A2'], 6], [['F#1', 'F#2'], 6], [['G#1', 'G#2'], 12], [['C#2', 'C#3'], 12]] },
    elise: { title: 'Beethoven · Für Elise', inst: 'piano', unit: 0.19, gap: 2,
      mel: [['E5', 1], ['D#5', 1], ['E5', 1], ['D#5', 1], ['E5', 1], ['B4', 1], ['D5', 1], ['C5', 1], ['A4', 3], ['C4', 1], ['E4', 1], ['A4', 1], ['B4', 3], ['E4', 1], ['G#4', 1], ['B4', 1], ['C5', 3],
        ['E4', 1], ['E5', 1], ['D#5', 1], ['E5', 1], ['D#5', 1], ['E5', 1], ['B4', 1], ['D5', 1], ['C5', 1], ['A4', 3], ['C4', 1], ['E4', 1], ['A4', 1], ['B4', 3], ['E4', 1], ['C5', 1], ['B4', 1], ['A4', 6]],
      bass: [[null, 8], ['A2', 1], ['E3', 1], ['A3', 4], ['E2', 1], ['E3', 1], ['G#3', 4], ['A2', 1], ['E3', 1], ['A3', 4], [null, 6], ['A2', 1], ['E3', 1], ['A3', 4], ['E2', 1], ['E3', 1], ['G#3', 4], ['A2', 1], ['E3', 1], ['A3', 4]] },
    brahms: { title: 'Brahms · Ninni', inst: 'box', bassInst: 'piano', unit: 0.34, gap: 3,
      mel: [['E4', 1], ['E4', 1], ['G4', 4], ['E4', 1], ['E4', 1], ['G4', 4], ['E4', 1], ['G4', 1], ['C5', 2], ['B4', 3], ['A4', 1], ['A4', 2], ['G4', 4],
        ['D4', 1], ['E4', 1], ['F4', 2], ['D4', 2], ['D4', 1], ['E4', 1], ['F4', 4], ['D4', 1], ['F4', 1], ['B4', 1], ['A4', 1], ['G4', 2], ['B4', 2], ['C5', 8]],
      bass: [['C3', 12], ['C3', 14], ['G2', 12], ['C3', 16]] },
    gymnopedie: { title: 'Satie · Gymnopédie No. 1', inst: 'piano', unit: 0.62, gap: 3,
      mel: [[null, 7], ['F#5', 1], ['A5', 1], ['G5', 1], ['F#5', 1], ['C#5', 1], ['B4', 1], ['C#5', 1], ['D5', 1], ['A4', 3], ['F#4', 12]],
      bass: rep([['G2', 1], [['B3', 'D4', 'F#4'], 2], ['D2', 1], [['A3', 'C#4', 'F#4'], 2]], 5) },
    morning: { title: 'Grieg · Sabah (Peer Gynt)', inst: 'flute', bassInst: 'strings', unit: 0.31, gap: 3,
      mel: [['G5', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['D5', 1], ['E5', 1], ['G5', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['D5', 1], ['E5', 1],
        ['D5', 1], ['E5', 1], ['G5', 1], ['E5', 1], ['G5', 1], ['A5', 1], ['E5', 1], ['A5', 1], ['G5', 1], ['E5', 1], ['D5', 1], ['C5', 5]],
      bass: [[['C3', 'G3'], 6], [['C3', 'G3'], 6], [['F3', 'A3'], 6], [['C3', 'E3'], 10]] },
    prelude: { title: 'Bach · Do majör Prelüd', inst: 'piano', unit: 0.21, gap: 3,
      mel: [...prelude.flatMap((m) => rep([0, 1, 2, 3, 4, 2, 3, 4].map((i) => [m[i], 1]), 2)), [['C3', 'E4', 'G4', 'C5'], 16]],
      bass: [...prelude.flatMap((m) => [[m[0], 8], [m[0], 8]]), [['C2', 'C3'], 16]] },
    minuet: { title: 'Petzold · Sol majör Minuet', inst: 'piano', unit: 0.27, gap: 2,
      mel: [['D5', 2], ['G4', 1], ['A4', 1], ['B4', 1], ['C5', 1], ['D5', 2], ['G4', 2], ['G4', 2], ['E5', 2], ['C5', 1], ['D5', 1], ['E5', 1], ['F#5', 1], ['G5', 2], ['G4', 2], ['G4', 2],
        ['C5', 2], ['D5', 1], ['C5', 1], ['B4', 1], ['A4', 1], ['B4', 2], ['C5', 1], ['B4', 1], ['A4', 1], ['G4', 1], ['F#4', 2], ['G4', 1], ['A4', 1], ['B4', 1], ['G4', 1], ['A4', 6]],
      bass: [['G3', 6], ['B3', 6], ['C4', 6], ['B3', 6], ['A3', 6], ['G3', 6], ['D4', 6], ['D3', 6]] },
    spring: { title: 'Vivaldi · İlkbahar (Dört Mevsim)', inst: 'strings', bassInst: 'piano', unit: 0.2, gap: 2,
      mel: [['E5', 4], ['G#5', 2], ['G#5', 2], ['G#5', 2], ['F#5', 1], ['E5', 1], ['B5', 6], ['B5', 1], ['A5', 1], ['G#5', 2], ['G#5', 2], ['G#5', 2], ['F#5', 1], ['E5', 1], ['B5', 6], ['B5', 1], ['A5', 1],
        ['G#5', 2], ['A5', 2], ['B5', 2], ['A5', 4], ['G#5', 2], ['F#5', 4], ['E5', 8]],
      bass: [[null, 4], [['E3', 'B3'], 8], [['E3', 'B3'], 8], [['E3', 'B3'], 8], [['E3', 'B3'], 8], [['B2', 'F#3'], 12], [['E3', 'G#3'], 12]] },
    nachtmusik: { title: 'Mozart · Eine kleine Nachtmusik', inst: 'strings', bassInst: 'piano', unit: 0.23, gap: 2,
      mel: [['G4', 2], [null, 1], ['D4', 1], ['G4', 2], [null, 1], ['D4', 1], ['G4', 1], ['D4', 1], ['G4', 1], ['B4', 1], ['D5', 4],
        ['C5', 2], [null, 1], ['A4', 1], ['C5', 2], [null, 1], ['A4', 1], ['C5', 1], ['A4', 1], ['F#4', 1], ['A4', 1], ['D4', 4]],
      bass: [...rep([[['G2', 'G3'], 4]], 4), ...rep([[['D3', 'D4'], 4]], 4)] },
    ode: { title: 'Beethoven · Neşeye Övgü', inst: 'strings', bassInst: 'piano', unit: 0.44, gap: 2,
      mel: [['E5', 1], ['E5', 1], ['F5', 1], ['G5', 1], ['G5', 1], ['F5', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['C5', 1], ['D5', 1], ['E5', 1], ['E5', 1.5], ['D5', 0.5], ['D5', 2],
        ['E5', 1], ['E5', 1], ['F5', 1], ['G5', 1], ['G5', 1], ['F5', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['C5', 1], ['D5', 1], ['E5', 1], ['D5', 1.5], ['C5', 0.5], ['C5', 2]],
      bass: [['C3', 2], ['G3', 2], ['C3', 2], ['G2', 2], ['C3', 2], ['F3', 2], ['G2', 4], ['C3', 2], ['G3', 2], ['C3', 2], ['G2', 2], ['C3', 2], ['F3', 2], ['G2', 2], ['C3', 2]] },
    canon: { title: 'Pachelbel · Re majör Kanon', inst: 'strings', bassInst: 'piano', unit: 0.44, gap: 2,
      mel: [['F#5', 2], ['E5', 2], ['D5', 2], ['C#5', 2], ['B4', 2], ['A4', 2], ['B4', 2], ['C#5', 2],
        ['D5', 1], ['C#5', 1], ['B4', 1], ['A4', 1], ['G4', 1], ['F#4', 1], ['G4', 1], ['E4', 1], ['D4', 1], ['F#4', 1], ['A4', 1], ['G4', 1], ['F#4', 1], ['D4', 1], ['F#4', 1], ['E4', 1]],
      bass: rep([['D3', 2], ['A2', 2], ['B2', 2], ['F#2', 2], ['G2', 2], ['D2', 2], ['G2', 2], ['A2', 2]], 2) },
    danube: { title: 'J. Strauss · Mavi Tuna', inst: 'strings', bassInst: 'piano', unit: 0.31, gap: 2,
      mel: [['D4', 1], ['D4', 1], ['F#4', 1], ['A4', 1], ['A4', 2], ['A5', 1], ['A5', 1], [null, 1], ['F#5', 1], ['F#5', 1], [null, 1], ['D4', 1],
        ['D4', 1], ['F#4', 1], ['A4', 1], ['A4', 2], ['A5', 1], ['A5', 1], [null, 1], ['G5', 1], ['G5', 1], [null, 1], ['C#4', 1],
        ['C#4', 1], ['E4', 1], ['B4', 1], ['B4', 2], ['B5', 1], ['B5', 1], [null, 1], ['G5', 1], ['G5', 1], [null, 1], ['C#4', 1],
        ['C#4', 1], ['E4', 1], ['B4', 1], ['B4', 2], ['B5', 1], ['B5', 1], [null, 1], ['F#5', 1], ['F#5', 1], [null, 1], ['D4', 1],
        ['D4', 1], ['F#4', 1], ['A4', 1], [['D5', 'F#5'], 3]],
      bass: [[null, 1], ...rep(D_, 7), ...rep(A7, 8), ...rep(D_, 2), [['D2', 'D3'], 3]] },
    turca: { title: 'Mozart · Türk Marşı', inst: 'piano', unit: 0.125, gap: 2,
      mel: [['B4', 1], ['A4', 1], ['G#4', 1], ['A4', 1], ['C5', 2], [null, 2], ['D5', 1], ['C5', 1], ['B4', 1], ['C5', 1], ['E5', 2], [null, 2], ['F5', 1], ['E5', 1], ['D#5', 1], ['E5', 1],
        ['B5', 1], ['A5', 1], ['G#5', 1], ['A5', 1], ['B5', 1], ['A5', 1], ['G#5', 1], ['A5', 1], ['C6', 4], ['A5', 2], ['C6', 2],
        ['B5', 2], ['A5', 2], ['G5', 2], ['A5', 2], ['B5', 2], ['A5', 2], ['G5', 2], ['A5', 2], ['B5', 2], ['A5', 2], ['G5', 2], ['F#5', 2], ['E5', 8]],
      bass: [[null, 4], ...rep([['A3', 2], [['C4', 'E4'], 2], [['C4', 'E4'], 2], [['C4', 'E4'], 2]], 3), ...alberti('A3', ['C4', 'E4']),
        ...alberti('E3', ['B3', 'E4']), ...alberti('E3', ['B3', 'E4']), ...alberti('B2', ['B3', 'D#4']), ['E3', 4], [['G#3', 'B3'], 4]] },
    variations: { title: 'Mozart · “Ah, vous dirai-je, maman”', inst: 'box', bassInst: 'piano', unit: 0.36, gap: 2,
      mel: (() => {
        const a = [['C5', 1], ['C5', 1], ['G5', 1], ['G5', 1], ['A5', 1], ['A5', 1], ['G5', 2], ['F5', 1], ['F5', 1], ['E5', 1], ['E5', 1], ['D5', 1], ['D5', 1], ['C5', 2]];
        const b = [['G5', 1], ['G5', 1], ['F5', 1], ['F5', 1], ['E5', 1], ['E5', 1], ['D5', 2]];
        return [...a, ...b, ...b, ...a];
      })(),
      bass: (() => {
        const a = [['C3', 2], ['E3', 2], ['F3', 2], ['E3', 2], ['D3', 2], ['C3', 2], ['G2', 2], ['C3', 2]];
        const b = [['E3', 2], ['D3', 2], ['C3', 2], ['G2', 2]];
        return [...a, ...b, ...b, ...a];
      })() },
  };

  /* nota: 'C#4' gibi ad, MIDI numarası (kesirli olabilir: komalar) ya da darbuka vuruşu */
  const pitch = (x) => (typeof x === 'number' ? 440 * Math.pow(2, (x - 69) / 12) : x === 'D' || x === 'T' || x === 'K' ? x : freq(x));
  const resolve = (x) => (typeof x === 'string' ? PIECES[x] : x);
  function schedule(p) {
    const t0 = ctx.currentTime + 0.12;
    const run = (seq, inst, vel) => {
      let t = t0;
      for (const [n, units, v] of seq) {
        const d = units * p.unit;
        if (n !== null && n !== undefined) for (const x of Array.isArray(n) ? n : [n]) inst(pitch(x), t, d, (v || 1) * vel);
        t += d;
      }
      return t - t0;
    };
    if (p.tracks) return Math.max(...p.tracks.map((tr) => run(tr.seq, INST[tr.inst], tr.vel || 1)));
    const len = run(p.mel, INST[p.inst], 1);
    if (p.bass) run(p.bass, INST[p.bassInst || p.inst], 0.5);
    return len;
  }
  function loop() {
    if (!on || !current) return;
    nodes = nodes.slice(-1500);
    const p = resolve(current), len = schedule(p);
    timer = setTimeout(loop, (len + (p.gap || 2.5)) * 1000);
  }
  /* Çalan parçayı yumuşakça susturur */
  function silence() {
    clearTimeout(timer); timer = null;
    if (!ctx || !bus) return;
    const old = bus, playing = nodes;
    nodes = []; bus = null;
    old.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    for (const n of playing) { try { n.stop(ctx.currentTime + 0.6); } catch { /* zaten durmuş */ } }
    setTimeout(() => old.disconnect(), 900);
  }
  function start(id) {
    silence();
    bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, ctx.currentTime);
    bus.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.5);
    bus.connect(out);
    current = id; on = true;
    loop();
  }
  /** Bir dokunuş içinde çağrılmalıdır (tarayıcılar sesi yalnızca kullanıcı hareketiyle başlatır). */
  function play(id) {
    if (!resolve(id) || !ensure()) return false;
    if (ctx.state === 'suspended') ctx.resume();
    start(id);
    return true;
  }
  function stop() { on = false; silence(); }
  /** Anlatım konuşurken müziği kısar (1: normal). */
  function duck(value) {
    level_ = Math.max(0, Math.min(1, value));
    if (ctx && out) out.gain.setTargetAtTime(0.62 * level_, ctx.currentTime, 0.35);
  }

  document.addEventListener('visibilitychange', () => {
    if (!on || !ctx) return;
    if (document.visibilityState === 'hidden') { silence(); ctx.suspend(); } else { ctx.resume(); start(current); }
  });

  /* Deneme: bir parçayı sessizce (çevrimdışı) üretip ses düzeyini ölçer */
  async function measure(id, seconds = 6) {
    const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const saved = { ctx, out, bus, nodes, hiss };
    ctx = new OC(2, Math.ceil(44100 * seconds), 44100);
    nodes = []; buildChain(); bus = ctx.createGain(); bus.connect(out);
    schedule(resolve(id));
    const rendering = ctx.startRendering();
    ({ ctx, out, bus, nodes, hiss } = saved); strings_.clear();
    const buf = await rendering, d = buf.getChannelData(0);
    let peak = 0, sum = 0;
    for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > peak) peak = a; sum += a * a; }
    return { peak: Math.round(peak * 1000) / 1000, rms: Math.round(Math.sqrt(sum / d.length) * 1000) / 1000 };
  }

  /* Kısa Hikâyeler videoları için: parçanın bir turu (yankı kuyruğuyla) ses tamponu olarak üretilir; çalan müziğe dokunmaz */
  async function tampon(id) {
    const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, p = resolve(id);
    if (!OC || !p) return null;
    const uzunluk = (seq) => (seq ? seq.reduce((t, [, units]) => t + units * p.unit, 0) : 0);
    const sure = Math.max(...(p.tracks ? p.tracks.map((t) => uzunluk(t.seq)) : [uzunluk(p.mel), uzunluk(p.bass)])) + (p.gap || 2.5);
    const saved = { ctx, out, bus, nodes, hiss, level_ };
    let bitti;
    try {
      ctx = new OC(2, Math.ceil(44100 * sure), 44100);
      level_ = 1; nodes = []; buildChain(); bus = ctx.createGain(); bus.connect(out);
      schedule(p);
      bitti = ctx.startRendering();
    } finally {
      ({ ctx, out, bus, nodes, hiss, level_ } = saved); strings_.clear();
    }
    return bitti;
  }

  return { play, stop, duck, level: () => level_, isOn: () => on, current: () => current, PIECES, freq, measure, tampon };
})();
