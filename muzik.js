/*
 * Anahtar · Klasik müzik
 * Yalnızca Hikâyeler bölümünde çalar. Besteler kamu malıdır; buradaki notalar kısa, sadeleştirilmiş pasajlardır ve
 * tarayıcıda (Web Audio) piyano, yaylı, flüt ve müzik kutusu sesleriyle üretilir; kayıt dosyası kullanılmaz.
 */
'use strict';
window.AnahtarMuzik = (() => {
  let ctx = null, out = null, bus = null, nodes = [], timer = null, current = null, on = false;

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
  function ensure() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    out = ctx.createGain(); out.gain.value = 0.62;
    const comp = ctx.createDynamicsCompressor(), verb = ctx.createConvolver(), wet = ctx.createGain();
    verb.buffer = impulse(2.4, 2.8); wet.gain.value = 0.3;
    out.connect(comp); out.connect(verb); verb.connect(wet); wet.connect(comp); comp.connect(ctx.destination);
    return true;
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

  function schedule(p) {
    const t0 = ctx.currentTime + 0.12;
    const run = (seq, inst, vel) => {
      let t = t0;
      for (const [n, units, v] of seq) {
        const d = units * p.unit;
        if (n) for (const x of Array.isArray(n) ? n : [n]) inst(freq(x), t, d, (v || 1) * vel);
        t += d;
      }
      return t - t0;
    };
    const len = run(p.mel, INST[p.inst], 1);
    if (p.bass) run(p.bass, INST[p.bassInst || p.inst], 0.5);
    return len;
  }
  function loop() {
    if (!on || !current) return;
    nodes = nodes.slice(-1500);
    const p = PIECES[current], len = schedule(p);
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
    if (!PIECES[id] || !ensure()) return false;
    if (ctx.state === 'suspended') ctx.resume();
    start(id);
    return true;
  }
  function stop() { on = false; silence(); }

  document.addEventListener('visibilitychange', () => {
    if (!on || !ctx) return;
    if (document.visibilityState === 'hidden') { silence(); ctx.suspend(); } else { ctx.resume(); start(current); }
  });

  return { play, stop, isOn: () => on, current: () => current, PIECES, freq };
})();
