/*
 * Anahtar · Sahne
 * Açılışta ve girişten sonra üst şeritte oynayan canlı sahne:
 *  - Mevsime (tarih), günün saatine ve isteğe bağlı havaya göre manzara.
 *  - Her saatin kendi ~1 dakikalık senaryosu: yürüyüş → durak → etkinlik → yürüyüş.
 *    (bankta kitap, kedi sevme, köpekle oyun, sohbet, vitrine bakma, kar topu / top sektirme,
 *     kulaklıkla yürüyüş, yıldızlara bakma, savaşçı ve kurtla karşılaşma…)
 *  - Her saate göre klasik müzik pasajı ya da santur (Web Audio ile tarayıcıda çalınır; kayıt yok).
 * Güvenlik kuralı (CSP) satır içi kod/stil kabul etmez: olaylar addEventListener, değişken stiller CSSOM.
 */
'use strict';
window.AnahtarSahne = (() => {
  const SVGNS = 'http://www.w3.org/2000/svg';
  const $ = (id) => document.getElementById(id);

  /* ======================================================================
     MÜZİK — tarayıcıda sentezlenen piyano, flüt ve santur
     ====================================================================== */
  const Music = (() => {
    let ctx = null, master = null, nodes = [], timer = null, current = null, on = false;
    const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    const freq = (n) => {
      const m = /^([A-G])([#b]?)(\d)$/.exec(n);
      const midi = 12 * (Number(m[3]) + 1) + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
      return 440 * Math.pow(2, (midi - 69) / 12);
    };
    function ensure() {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0;
      const comp = ctx.createDynamicsCompressor();
      master.connect(comp); comp.connect(ctx.destination);
      return true;
    }
    function track(n, stopAt) { nodes.push(n); try { n.stop(stopAt); } catch { /* yok say */ } }
    function piano(f, t, d, v) {
      const g = ctx.createGain(), lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 2600;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32 * v, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.6, d) + 1.1);
      g.connect(lp); lp.connect(master);
      [[1, 'triangle', 1], [2, 'sine', 0.35], [3, 'sine', 0.12]].forEach(([mul, type, amp]) => {
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.type = type; o.frequency.value = f * mul; og.gain.value = amp;
        o.connect(og); og.connect(g); o.start(t); track(o, t + Math.max(0.6, d) + 1.2);
      });
    }
    function flute(f, t, d, v) {
      const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      lfo.frequency.value = 5.2; lg.gain.value = f * 0.006; lfo.connect(lg); lg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22 * v, t + 0.06);
      g.gain.setValueAtTime(0.22 * v, t + Math.max(0.08, d - 0.05)); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.25);
      o.connect(g); g.connect(master);
      o.start(t); lfo.start(t); track(o, t + d + 0.3); track(lfo, t + d + 0.3);
    }
    // Santur: Karplus-Strong telli çalgı sentezi; çift tel (hafif akort farkı), uzun notalarda tremolo
    const ksCache = {};
    function ksBuffer(f) {
      const key = Math.round(f * 10);
      if (ksCache[key]) return ksCache[key];
      const sr = ctx.sampleRate, len = Math.floor(sr * 2.2), N = Math.max(2, Math.round(sr / f));
      const buf = ctx.createBuffer(1, len, sr), y = buf.getChannelData(0);
      for (let i = 0; i < N; i++) y[i] = (Math.random() * 2 - 1) * (1 - i / N * 0.5);
      for (let i = N; i < len; i++) y[i] = 0.4985 * (y[i - N] + (i - N - 1 >= 0 ? y[i - N - 1] : 0));
      return (ksCache[key] = buf);
    }
    function strike(f, t, v) {
      [[1, 1], [1.0017, 0.6]].forEach(([det, amp]) => {
        const s = ctx.createBufferSource(), g = ctx.createGain(), hp = ctx.createBiquadFilter();
        s.buffer = ksBuffer(f * det); hp.type = 'highpass'; hp.frequency.value = 120;
        g.gain.value = 0.42 * v * amp; s.connect(hp); hp.connect(g); g.connect(master);
        s.start(t); track(s, t + 2.2);
      });
    }
    function santur(f, t, d, v) {
      if (d < 0.5) { strike(f, t, v); return; }
      for (let k = 0, tt = t; tt < t + d; k++, tt += 0.095) strike(f, tt, v * (k === 0 ? 1 : 0.55 - Math.min(0.3, k * 0.02)));
    }
    const INST = { piano, flute, santur };
    function scheduleOnce(p) {
      const t0 = ctx.currentTime + 0.15, play = INST[p.inst] || piano;
      const run = (seq, inst, vel) => {
        let t = t0;
        for (const [n, u, vv] of seq) {
          const d = u * p.unit;
          if (n) (Array.isArray(n) ? n : [n]).forEach((x) => inst(freq(x), t, d, (vv || 1) * vel));
          t += d;
        }
        return t - t0;
      };
      const len = run(p.mel, play, 1);
      if (p.bass) run(p.bass, INST[p.bassInst || p.inst] || piano, 0.55);
      return len;
    }
    function loop() {
      if (!on || !current) return;
      nodes = nodes.slice(-600);
      const len = scheduleOnce(PIECES[current]);
      timer = setTimeout(loop, (len + (PIECES[current].gap || 2.5)) * 1000);
    }
    function play(id) {
      if (!on || !ensure()) return;
      if (ctx.state === 'suspended') ctx.resume();
      if (current === id && timer) return;
      clearTimeout(timer); timer = null;
      nodes.forEach((n) => { try { n.stop(ctx.currentTime + 0.4); } catch { /* yok say */ } });
      nodes = [];
      current = id;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0.5, ctx.currentTime + 0.2, 0.6);
      loop();
    }
    function setOn(v, id) {
      on = v;
      if (v) { play(id); return; }
      clearTimeout(timer); timer = null; current = null;
      if (ctx) {
        master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
        nodes.forEach((n) => { try { n.stop(ctx.currentTime + 1); } catch { /* yok say */ } });
        nodes = [];
      }
    }
    return { play, setOn, isOn: () => on };
  })();

  /* Klasik pasajlar (besteler kamu malıdır) ve santur için yazılmış kısa makam ezgileri.
     [nota | [akor] | null(es), birim, (vurgu)] — birim süresi parçaya göre. */
  const arp = (ch, times) => Array.from({ length: times }, () => ch.map((n) => [n, 1])).flat();
  const PIECES = {
    moonlight: { title: 'Beethoven · Ay Işığı Sonatı', inst: 'piano', unit: 0.4, gap: 3,
      mel: [...arp(['G#3', 'C#4', 'E4'], 8), ...arp(['A3', 'C#4', 'E4'], 4), ...arp(['A3', 'D4', 'F#4'], 4), ...arp(['G#3', 'C4', 'F#4'], 2), ...arp(['G#3', 'C#4', 'E4'], 2), ...arp(['G#3', 'C4', 'D#4'], 4)],
      bass: [[['C#2', 'C#3'], 24], [['A1', 'A2'], 12], [['F#1', 'F#2'], 12], [['G#1', 'G#2'], 24]] },
    brahms: { title: 'Brahms · Ninni', inst: 'piano', unit: 0.32, gap: 3,
      mel: [['E4', 1], ['E4', 1], ['G4', 4], ['E4', 1], ['E4', 1], ['G4', 4], ['E4', 1], ['G4', 1], ['C5', 2], ['B4', 3], ['A4', 1], ['A4', 2], ['G4', 4],
        ['D4', 1], ['E4', 1], ['F4', 2], ['D4', 2], ['D4', 1], ['E4', 1], ['F4', 4], ['D4', 1], ['F4', 1], ['B4', 1], ['A4', 1], ['G4', 2], ['B4', 2], ['C5', 8]],
      bass: [['C3', 12], ['C3', 14], ['G2', 12], ['C3', 16]] },
    gymnopedie: { title: 'Satie · Gymnopédie No. 1', inst: 'piano', unit: 0.45, gap: 3,
      mel: [[null, 6], ['F#5', 1], ['A5', 1], ['G5', 1], ['F#5', 1], ['C#5', 1], ['B4', 1], ['C#5', 1], ['D5', 1], ['A4', 1], ['F#4', 6], [null, 3]],
      bass: [['G2', 1], [['B3', 'D4', 'F#4'], 2], ['D2', 1], [['A3', 'C#4', 'F#4'], 2], ['G2', 1], [['B3', 'D4', 'F#4'], 2], ['D2', 1], [['A3', 'C#4', 'F#4'], 2],
        ['G2', 1], [['B3', 'D4', 'F#4'], 2], ['D2', 1], [['A3', 'C#4', 'F#4'], 2], ['G2', 1], [['B3', 'D4', 'F#4'], 2], ['D2', 1], [['A3', 'C#4', 'F#4'], 2]] },
    morning: { title: 'Grieg · Sabah (Peer Gynt)', inst: 'flute', unit: 0.3, gap: 3,
      mel: [['G5', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['D5', 1], ['E5', 1], ['G5', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['D5', 1], ['E5', 1],
        ['D5', 1], ['E5', 1], ['G5', 1], ['E5', 1], ['G5', 1], ['A5', 1], ['E5', 1], ['A5', 1], ['G5', 1], ['E5', 1], ['D5', 1], ['C5', 5]],
      bass: [['C3', 6], ['C3', 6], ['F2', 6], ['C3', 11]], bassInst: 'piano' },
    minuet: { title: 'Bach · Minuet (Sol majör)', inst: 'piano', unit: 0.27, gap: 2,
      mel: [['D5', 2], ['G4', 1], ['A4', 1], ['B4', 1], ['C5', 1], ['D5', 2], ['G4', 2], ['G4', 2], ['E5', 2], ['C5', 1], ['D5', 1], ['E5', 1], ['F#5', 1], ['G5', 2], ['G4', 2], ['G4', 2],
        ['C5', 2], ['D5', 1], ['C5', 1], ['B4', 1], ['A4', 1], ['B4', 2], ['C5', 1], ['B4', 1], ['A4', 1], ['G4', 1], ['F#4', 2], ['G4', 1], ['A4', 1], ['B4', 1], ['G4', 1], ['A4', 6]],
      bass: [['G3', 6], ['B3', 6], ['C4', 6], ['B3', 6], ['A3', 6], ['G3', 6], ['D4', 6], ['D3', 6]] },
    nachtmusik: { title: 'Mozart · Eine kleine Nachtmusik', inst: 'piano', unit: 0.24, gap: 2,
      mel: [['G4', 2], [null, 1], ['D4', 1], ['G4', 2], [null, 1], ['D4', 1], ['G4', 1], ['D4', 1], ['G4', 1], ['B4', 1], ['D5', 4],
        ['C5', 2], [null, 1], ['A4', 1], ['C5', 2], [null, 1], ['A4', 1], ['C5', 1], ['A4', 1], ['F#4', 1], ['A4', 1], ['D4', 4]],
      bass: [[['G2', 'G3'], 4], [['G2', 'G3'], 4], [['G2', 'G3'], 4], [['G2', 'G3'], 4], [['D3', 'D4'], 4], [['D3', 'D4'], 4], [['D3', 'D4'], 4], [['D3', 'D4'], 4]] },
    canon: { title: 'Pachelbel · Kanon (Re majör)', inst: 'piano', unit: 0.42, gap: 2,
      mel: [['F#5', 2], ['E5', 2], ['D5', 2], ['C#5', 2], ['B4', 2], ['A4', 2], ['B4', 2], ['C#5', 2],
        ['D5', 1], ['C#5', 1], ['B4', 1], ['A4', 1], ['G4', 1], ['F#4', 1], ['G4', 1], ['E4', 1], ['D4', 1], ['F#4', 1], ['A4', 1], ['G4', 1], ['F#4', 1], ['D4', 1], ['F#4', 1], ['E4', 1]],
      bass: [['D3', 2], ['A2', 2], ['B2', 2], ['F#2', 2], ['G2', 2], ['D2', 2], ['G2', 2], ['A2', 2], ['D3', 2], ['A2', 2], ['B2', 2], ['F#2', 2], ['G2', 2], ['D2', 2], ['G2', 2], ['A2', 2]] },
    elise: { title: 'Beethoven · Für Elise', inst: 'piano', unit: 0.18, gap: 2,
      mel: [['E5', 1], ['D#5', 1], ['E5', 1], ['D#5', 1], ['E5', 1], ['B4', 1], ['D5', 1], ['C5', 1], ['A4', 3], ['C4', 1], ['E4', 1], ['A4', 1], ['B4', 3], ['E4', 1], ['G#4', 1], ['B4', 1], ['C5', 3],
        ['E4', 1], ['E5', 1], ['D#5', 1], ['E5', 1], ['D#5', 1], ['E5', 1], ['B4', 1], ['D5', 1], ['C5', 1], ['A4', 3], ['C4', 1], ['E4', 1], ['A4', 1], ['B4', 3], ['E4', 1], ['C5', 1], ['B4', 1], ['A4', 6]],
      bass: [[null, 8], ['A2', 1], ['E3', 1], ['A3', 4], ['E2', 1], ['E3', 1], ['G#3', 4], ['A2', 1], ['E3', 1], ['A3', 4], [null, 9], ['A2', 1], ['E3', 1], ['A3', 4], ['E2', 1], ['E3', 1], ['G#3', 4], ['A2', 1], ['E3', 1], ['A3', 4]] },
    spring: { title: 'Vivaldi · Dört Mevsim, İlkbahar', inst: 'piano', unit: 0.2, gap: 2,
      mel: [['E5', 4], ['G#5', 2], ['G#5', 2], ['G#5', 2], ['F#5', 1], ['E5', 1], ['B5', 6], ['B5', 1], ['A5', 1], ['G#5', 2], ['G#5', 2], ['G#5', 2], ['F#5', 1], ['E5', 1], ['B5', 6], ['B5', 1], ['A5', 1],
        ['G#5', 2], ['A5', 2], ['B5', 2], ['A5', 4], ['G#5', 2], ['F#5', 4], ['E5', 8]],
      bass: [['E3', 8], ['E3', 8], ['E3', 8], ['E3', 8], ['B2', 8], ['E3', 12]] },
    hicaz: { title: 'Santur · Hicaz taksim', inst: 'santur', unit: 0.24, gap: 3,
      mel: [['A4', 2], ['G4', 1], ['F#4', 1], ['Eb4', 2], ['D4', 4], ['F#4', 1], ['G4', 1], ['A4', 2], ['Bb4', 2], ['A4', 4], ['G4', 1], ['A4', 1], ['Bb4', 1], ['C5', 1], ['D5', 4],
        ['C5', 1], ['Bb4', 1], ['A4', 2], ['G4', 1], ['F#4', 1], ['Eb4', 2], ['D4', 6]],
      bass: [['D3', 8], ['D3', 8], ['G2', 8], ['D3', 12]] },
    ussak: { title: 'Santur · Uşşak ezgisi', inst: 'santur', unit: 0.26, gap: 3,
      mel: [['E4', 1], ['D4', 1], ['C4', 1], ['Bb3', 1], ['A3', 4], ['C4', 1], ['D4', 1], ['E4', 2], ['F4', 2], ['E4', 4], ['D4', 1], ['E4', 1], ['F4', 1], ['G4', 1], ['A4', 4],
        ['G4', 1], ['F4', 1], ['E4', 2], ['D4', 1], ['C4', 1], ['Bb3', 2], ['A3', 6]],
      bass: [['A2', 8], ['A2', 8], ['D3', 8], ['A2', 12]] },
    rast: { title: 'Santur · Rast ezgisi', inst: 'santur', unit: 0.24, gap: 3,
      mel: [['G4', 2], ['A4', 1], ['B4', 1], ['C5', 2], ['D5', 4], ['E5', 1], ['D5', 1], ['C5', 1], ['B4', 1], ['A4', 2], ['G4', 2], ['B4', 1], ['C5', 1], ['D5', 2], ['E5', 1], ['F#5', 1], ['G5', 4],
        ['F#5', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['B4', 1], ['A4', 1], ['G4', 6]],
      bass: [['G2', 8], ['G2', 8], ['D3', 8], ['G2', 12]] },
  };

  /* ======================================================================
     24 SAATLİK SENARYO — her saatin etkinlikleri (döngüde sırayla) ve müziği
     ====================================================================== */
  const HOURS = [
    { act: ['stars', 'window'], music: 'moonlight' },          // 00
    { act: ['read', 'stars'], music: 'brahms' },               // 01
    { act: ['window', 'stars'], music: 'gymnopedie' },         // 02
    { act: ['sleepy', 'window'], music: 'ussak' },             // 03
    { act: ['walk', 'stars'], music: 'hicaz' },                // 04
    { act: ['walk', 'cat'], music: 'morning' },                // 05
    { act: ['dog', 'walk'], music: 'morning' },                // 06
    { act: ['cat', 'talk'], music: 'minuet' },                 // 07
    { act: ['talk', 'dog'], music: 'nachtmusik' },             // 08
    { act: ['music', 'read'], music: 'spring' },               // 09
    { act: ['read', 'cat'], music: 'minuet' },                 // 10
    { act: ['dog', 'ball'], music: 'nachtmusik' },             // 11
    { act: ['read', 'talk'], music: 'rast' },                  // 12
    { act: ['ball', 'cat'], music: 'canon' },                  // 13
    { act: ['talk', 'window'], music: 'nachtmusik' },          // 14
    { act: ['cat', 'dog'], music: 'elise' },                   // 15
    { act: ['ball', 'talk'], music: 'spring' },                // 16
    { act: ['warrior', 'read'], music: 'hicaz' },              // 17
    { act: ['window', 'cat'], music: 'gymnopedie' },           // 18
    { act: ['read', 'dog'], music: 'elise' },                  // 19
    { act: ['companions', 'warrior'], music: 'ussak' },        // 20
    { act: ['stars', 'read'], music: 'moonlight' },            // 21
    { act: ['window', 'stars'], music: 'brahms' },             // 22
    { act: ['music', 'warrior'], music: 'gymnopedie' },        // 23
  ];
  const ACT_TR = {
    walk: 'yürüyüşte', stars: 'bankta yıldızları izliyor', read: 'bankta kitap okuyor', window: 'vitrine bakıyor', sleepy: 'bankta dinleniyor',
    cat: 'bir kediyi seviyor', dog: 'köpekle top oynuyor', talk: 'bir tanıdıkla sohbet ediyor', music: 'müzik dinleyerek yürüyor',
    ball: 'top sektiriyor', snow: 'kar topu oynuyor', warrior: 'savaşçı ve kurtla karşılaştı', companions: 'savaşçı ve kurtla yürüyor',
  };

  /* ======================================================================
     MANZARA
     ====================================================================== */
  const seasonOf = (d) => { const m = d.getMonth(); return m === 11 || m <= 1 ? 'kis' : m <= 4 ? 'ilkbahar' : m <= 7 ? 'yaz' : 'sonbahar'; };
  const partOf = (d) => { const h = d.getHours(); return h >= 5 && h < 8 ? 'safak' : h >= 8 && h < 17 ? 'gun' : h >= 17 && h < 20 ? 'aksam' : 'gece'; };
  const SEASON_TR = { kis: 'Kış', ilkbahar: 'İlkbahar', yaz: 'Yaz', sonbahar: 'Sonbahar' };
  const PART_TR = { safak: 'Şafak', gun: 'Gündüz', aksam: 'Akşam', gece: 'Gece' };
  const SKY = {
    safak: ['#f6c39b', '#a9c1e6'], aksam: ['#e88a5b', '#584878'], gece: ['#10173a', '#2c3360'],
    gun: { kis: ['#c9d7e4', '#eef2f6'], ilkbahar: ['#9fcdf0', '#e9f5ff'], yaz: ['#78bdf0', '#dcefff'], sonbahar: ['#b9cde3', '#f3e2c2'] },
  };
  const LAND = {
    sonbahar: { far: '#c9a56f', near: '#a7743f', ground: '#8c6a47', path: '#cdbd9f', leaves: ['#d9822b', '#c4552a', '#e8b23a', '#a8432a'] },
    kis: { far: '#d6dee6', near: '#b8c5d2', ground: '#e7edf2', path: '#c9d2db', leaves: [] },
    ilkbahar: { far: '#a3cb8c', near: '#72a85a', ground: '#7aa657', path: '#d7cfb4', leaves: ['#7fb35a', '#9bc96f', '#f2b8c6', '#6aa547'] },
    yaz: { far: '#93bd6c', near: '#5f9140', ground: '#6f9d46', path: '#ddd2b3', leaves: ['#4f8a34', '#3f7a2a', '#6aa547', '#5c9a3c'] },
  };
  const DRESS = {
    sonbahar: { coat: '#b07a4f', coatD: '#8a5c38', pants: '#2f3a4f', pantsD: '#232c3c', scarf: '#a8322d', tail: 26, scarfOn: true, beanie: false },
    kis: { coat: '#3a3866', coatD: '#2a2850', pants: '#2a2721', pantsD: '#1c1a16', scarf: '#c88a1e', tail: 10, scarfOn: true, beanie: true },
    ilkbahar: { coat: '#5d6b4a', coatD: '#465237', pants: '#3f5a7a', pantsD: '#2f4560', scarf: '#F2AF44', tail: 12, scarfOn: false, beanie: false },
    yaz: { coat: '#e9e2cf', coatD: '#cfc6ad', pants: '#4a6a8c', pantsD: '#3a5672', scarf: '#a8322d', tail: 7, scarfOn: false, beanie: false },
  };
  function wxKind(code) {
    if (code == null) return 'yok';
    if (code === 0) return 'acik';
    if (code <= 3) return 'bulut';
    if (code === 45 || code === 48) return 'sis';
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'kar';
    if (code >= 95) return 'firtina';
    if (code >= 51) return 'yagmur';
    return 'bulut';
  }
  const WX_TR = { acik: 'Açık', bulut: 'Bulutlu', sis: 'Sisli', kar: 'Karlı', yagmur: 'Yağmurlu', firtina: 'Fırtınalı', yok: '' };

  function trees(season, L) {
    const xs = [24, 96, 158, 236, 318, 392, 468, 548];
    let out = '';
    for (const base of [0, 600]) {
      xs.forEach((x0, i) => {
        const x = x0 + base, s = 0.8 + ((i * 37) % 5) / 10, top = 226 - 46 * s;
        out += `<rect x="${x - 2.5 * s}" y="${top + 14 * s}" width="${5 * s}" height="${226 - top - 14 * s}" fill="#5b4330"/>`;
        if (season === 'kis') {
          out += `<path d="M${x} ${top + 22 * s} l-${12 * s} -${14 * s} M${x} ${top + 30 * s} l${13 * s} -${15 * s} M${x} ${top + 18 * s} l${4 * s} -${16 * s}" stroke="#5b4330" stroke-width="${2 * s}" stroke-linecap="round"/>`;
          out += `<ellipse cx="${x - 6 * s}" cy="${top + 9 * s}" rx="${7 * s}" ry="${2.5 * s}" fill="#fff"/><ellipse cx="${x + 8 * s}" cy="${top + 15 * s}" rx="${6 * s}" ry="${2.2 * s}" fill="#fff"/>`;
        } else {
          const c = L.leaves, a = c[i % c.length], b = c[(i + 1) % c.length], d = c[(i + 2) % c.length];
          out += `<circle cx="${x - 9 * s}" cy="${top + 12 * s}" r="${13 * s}" fill="${a}"/><circle cx="${x + 9 * s}" cy="${top + 10 * s}" r="${12 * s}" fill="${b}"/><circle cx="${x}" cy="${top}" r="${14 * s}" fill="${d}"/>`;
        }
      });
    }
    return out;
  }

  /* Genç (sağa bakıyor). Gruplar pozlara göre CSS ile döner: legs · upper(kol, gövde, baş) */
  function personSvg(D, opt = {}) {
    const skin = opt.skin || '#e2b48d', skinD = opt.skinD || '#cf9c76', hair = opt.hair || '#3b2a1e';
    const leg = (cls, fill, shoe) => `<g class="leg ${cls}"><path d="M295.5 207 h9 l-.8 29 h-7.4 Z" fill="${fill}"/><g class="shin ${cls.replace('leg', 'shin')}"><path d="M296.2 235 h7.6 l-.6 25 h-6.4 Z" fill="${fill}"/><path d="M295.2 258.6 h10.5 q6.5 0 7.5 4.6 h-18 Z" fill="${shoe}"/></g></g>`;
    const arm = (cls, fill, sk, extra = '') => `<g class="arm ${cls}"><path d="M295.5 168 h9 l-1 24 h-7 Z" fill="${fill}"/><g class="fore ${cls.replace('arm', 'fore')}"><path d="M296.8 190 h6.4 l-.6 20 h-5.2 Z" fill="${fill}"/><circle cx="300" cy="212" r="3.4" fill="${sk}"/>${extra}</g></g>`;
    const book = '<g class="book"><path d="M301 214 l14 -3 l1 13 l-14 3 Z" fill="#a8322d"/><path d="M303 214.5 l11 -2.4 l.8 11 l-11 2.4 Z" fill="#fffaf0"/><path class="page" d="M308.5 213.3 l5.5 -1.2 l.7 10.4 l-5.5 1.2 Z" fill="#f3ead4"/></g>';
    const longHair = opt.longHair ? `<path d="M289 146 C286 156 287 166 291 172 L296 170 C293 162 293 154 294 148 Z" fill="${hair}"/>` : '';
    return `<g class="legs">${leg('leg-b', D.pantsD, '#3a2a1e')}${leg('leg-f', D.pants, '#4a3424')}</g>
      <g class="upper">
        ${arm('arm-b', D.coatD, skinD)}
        <path class="tail" d="M287 204 L314 204 L316 ${204 + D.tail} L285 ${206 + D.tail} Z" fill="${D.coat}"/>
        <path d="M288 167 Q300 161 312 167 L314.5 208 L285.5 208 Z" fill="${D.coat}"/>
        <path d="M300.5 168 V207" stroke="${D.coatD}" stroke-width="1.1" opacity=".6"/>
        <path d="M286 199 H314.6" stroke="${D.coatD}" stroke-width="2.2" opacity=".55"/>
        <rect x="297" y="155" width="6" height="9" fill="${skinD}"/>
        ${D.scarfOn ? `<g class="scarf"><path d="M292.5 160.5 h15 v7.5 h-15 Z" fill="${D.scarf}"/><path class="scarf-tail" d="M294 162.5 C286 160 279 166 268 161 L269.5 168.5 C279 172.5 287 169.5 294 168.5 Z" fill="${D.scarf}"/></g>` : ''}
        <g class="head">
          ${longHair}
          <circle cx="300" cy="146" r="11.2" fill="${skin}"/>
          <path d="M310.6 144.6 L314.4 148.6 L310.6 149.6 Z" fill="${skin}"/>
          <circle cx="297" cy="147.5" r="2.4" fill="${skinD}"/>
          <circle class="eye" cx="306.2" cy="144.2" r="1.25" fill="#2a2018"/>
          <path d="M304 140.6 h4.6" stroke="${hair}" stroke-width="1.2" stroke-linecap="round"/>
          <path class="mouth" d="M306 151.6 q2.2 1.1 4.2 0" stroke="#8a5038" stroke-width="1" fill="none" stroke-linecap="round"/>
          <path class="hair" d="M288.4 147 C286.8 136 295 131 302.4 132 C310.4 133 313.6 138 312.4 143.4 C307.6 139.6 301.4 140.2 297.4 142.2 C294 144 292 147 291.6 151.6 Z" fill="${hair}"/>
          ${D.beanie ? `<path d="M287.6 143.5 C287.6 131 312.6 130 312.6 142.6 Z" fill="${D.scarf}"/><rect x="286.6" y="140.4" width="27" height="4.6" rx="2.2" fill="#8e2a26"/><circle cx="300" cy="130.5" r="3.6" fill="#f6f1e3"/>` : ''}
          ${opt.phones ? '<g class="phones"><path d="M289 145 C288 129 312 129 311 145" fill="none" stroke="#26253a" stroke-width="2.6"/><rect x="293.5" y="142" width="7" height="10" rx="3" fill="#26253a"/><rect x="295" y="143.5" width="4" height="7" rx="2" fill="#F2AF44"/></g>' : ''}
        </g>
        ${arm('arm-f', D.coat, skin, opt.book ? book : '')}
      </g>`;
  }

  /* Savaşçı (yeniçeri börkü, kaftan, kınında kılıç) ve kurt — yan görünüş, sağa bakar */
  function warriorSvg() {
    return `<g class="w-body">
      <path class="w-flap" d="M117 76C108 84 103 98 101 118C104 121 108 119 110 115C111 101 114 90 120 82Z" fill="#d9cfb4"/>
      <path d="M112 149C106 158 99 168 90 180L93 182C101 172 108 162 115 152Z" fill="#3a2a1e"/>
      <path class="w-boot1" d="M102 208L102 218C102 220 103 221 105 221H116C118 221 118 219 117 217L116 208Z" fill="#6e2b22"/>
      <path class="w-boot2" d="M136 206L137 217C137 220 138 221 141 221H152C155 221 157 219.5 156.5 216.5C155.5 218 154 218 152.5 217L148 206Z" fill="#6e2b22"/>
      <path class="w-robe" d="M111 121C107 124 106 130 107 138C108 150 106 165 103 182C101 194 98 204 96 211C110 213 126 213 140 211C146 210 151 208 154 205C148 192 143 176 140 160C138 150 138 140 137 130C136 124 134 120 129 118C124 117 116 117 111 121Z" fill="#26231e"/>
      <path d="M128 119C131 140 135 170 143 209L137 210.5C131 180 127 150 125 119.5Z" fill="#3f3a31"/>
      <path d="M108 145C118 147 130 147 139 144L140 152C130 155 118 155 107 153Z" fill="#a8322d"/>
      <path d="M133 152L132 171L137 170L138 152Z" fill="#8e2a26"/>
      <path class="w-arm" d="M133 123L139 138L144 150" fill="none" stroke="#26231e" stroke-width="8" stroke-linecap="round"/>
      <circle cx="144.5" cy="151.5" r="3.6" fill="#24211c"/>
      <ellipse cx="124" cy="104" rx="7.2" ry="7.8" fill="#24211c"/>
      <path d="M130.5 101L134.2 105.6L130.6 106.8Z" fill="#24211c"/>
      <path d="M119 108C121 116 128 118 132 110C129 112 125 112 122 110Z" fill="#1a1814"/>
      <path d="M116.5 101C115 92 114 82 115.5 72C120 68 127 69 131 72C131.5 82 131.5 92 131 101Z" fill="#efe7d2"/>
      <path d="M116.3 96H131.3V101.5H116.6Z" fill="#b08d4a"/>
      <path d="M127 78H130V92H127Z" fill="#8a6f3a"/>
    </g>`;
  }
  function wolfSvg() {
    return `<g class="f-body">
      <path d="M292 182C293.5 194 294.5 205 295 213C295.3 217 295.5 219 294 221H287C285 221 285 219 287 218C289 212 289.5 204 289 196C288.5 191 287.5 188 286 186Z" fill="#26231e"/>
      <path d="M326 178C330 186 331 193 329.5 200C328.5 206 328.5 211 328.5 216C328.5 219 327.5 221 325 221H318.5C316.5 221 316.5 219 318.5 218C320.5 212 321 205 320.5 199C319.5 193 317 186 316 180Z" fill="#26231e"/>
      <path class="f-tail" d="M346 155C354 158 361 166 364 179C366 190 364 199 359 207C357 210 354 209 354 205C354 197 353 189 350 181C348 174 346 168 344 164Z" fill="#4a463e"/>
      <path d="M226 158C230 154 238 151 245 150C248 148 250 146 253 144L264 141C268 143 272 145 276 147C282 149 288 150 294 150C306 150 320 153 332 151C340 150 346 152 349 156C351 160 350 165 347 168C349 176 351 186 349.5 196C348.5 203 348.5 210 348.5 216C348.5 219 347.5 221 345 221H338C336 221 336 219 338 218C340.5 212 341 204 340.5 197C339 190 335 184 330 180C324 177 318 176 312 177C302 179 292 181 287 184C287.5 194 286.5 204 285.5 212C285 216 285.5 219 284 221H276.5C274.5 221 274.5 219 276.5 218C278.5 213 279.5 206 280 198C280 192 278 186 274 182C271 179 268 178 266 177C262 175 258 174 255 172.5L252 174.5L250 170.5L246 171.5L244 168C240 166 235 164.5 231 163.5C228 162.5 226 160 226 158Z" fill="#4a463e"/>
      <path d="M253 144L258 126L264 141Z" fill="#3a3731"/><path d="M262 143L268 129L271 145Z" fill="#24211c"/>
      <path d="M236 160C242 159 250 160 256 164C262 168 266 173 268 178C262 175 256 171 249 168C243 166 238 164 233 163Z" fill="#8f897a" opacity=".55"/>
      <ellipse cx="227.5" cy="157.5" rx="2.3" ry="1.8" fill="#0d0c0a"/>
      <circle cx="247" cy="151.6" r="1.1" fill="#e0a83c"/>
    </g>`;
  }

  /* ======================================================================
     DURUM VE SAHNE KURULUMU
     ====================================================================== */
  const S = {
    box: null, svg: null, timers: [], loopTimer: null, hourTimer: null, loopIdx: 0, hour: -1,
    season: null, part: null, weather: null, running: false, compact: false, captionEl: null,
  };
  const later = (fn, ms) => { const t = setTimeout(fn, ms); S.timers.push(t); return t; };
  const clearTimers = () => { S.timers.forEach(clearTimeout); S.timers = []; };
  const el = (tag, attrs = {}, html = '') => {
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (html) e.innerHTML = html;
    return e;
  };

  function buildWorld() {
    const now = new Date(), season = seasonOf(now), part = partOf(now);
    const wx = wxKind(S.weather ? S.weather.code : null);
    const L = LAND[season], D = DRESS[season], night = part === 'gece';
    const sky = part === 'gun' ? SKY.gun[season] : SKY[part];
    const hiddenSun = ['yagmur', 'firtina', 'kar', 'sis'].includes(wx);
    const sunY = part === 'safak' || part === 'aksam' ? 150 : 74;
    const sun = hiddenSun ? '' : night
      ? `<circle cx="470" cy="70" r="20" fill="#f3efd8"/><circle cx="478" cy="64" r="18" fill="${sky[0]}"/>`
      : `<circle cx="470" cy="${sunY}" r="46" fill="#fff6d0" opacity=".35"/><circle cx="470" cy="${sunY}" r="26" fill="${part === 'gun' ? '#fff4c2' : '#ffd08a'}"/>`;
    let stars = '';
    if (night) for (let i = 0; i < 26; i++) stars += `<circle class="star s${i % 4}" cx="${(i * 97) % 600}" cy="${12 + ((i * 53) % 120)}" r="${i % 3 ? 1 : 1.6}" fill="#fff"/>`;
    const cloudN = ['bulut', 'yagmur', 'firtina', 'kar'].includes(wx) ? 5 : 2;
    const cloudFill = wx === 'yagmur' || wx === 'firtina' ? '#9aa3b2' : night ? '#4a5378' : '#ffffff';
    let clouds = '';
    for (let i = 0; i < cloudN; i++) {
      const x = 40 + i * 130, y = 40 + ((i * 37) % 60), s = 0.8 + (i % 3) * 0.25;
      clouds += `<g class="cloud c${i % 3}"><ellipse cx="${x}" cy="${y}" rx="${34 * s}" ry="${12 * s}" fill="${cloudFill}" opacity=".9"/><ellipse cx="${x + 18 * s}" cy="${y - 8 * s}" rx="${20 * s}" ry="${12 * s}" fill="${cloudFill}" opacity=".9"/></g>`;
    }
    const hill = (y0, fill) => `<path d="M0 ${y0} Q75 ${y0 - 38} 150 ${y0 - 12} T300 ${y0 - 18} T450 ${y0 - 22} T600 ${y0} V300 H0 Z" fill="${fill}"/>`;
    let dashes = '', bits = '';
    for (let x = 0; x < 1200; x += 40) dashes += `<rect x="${x}" y="263" width="20" height="2.2" rx="1" fill="#ffffff" opacity=".55"/>`;
    if (season === 'sonbahar') for (let x = 10; x < 1200; x += 23) bits += `<ellipse cx="${x}" cy="${272 + ((x * 7) % 22)}" rx="3" ry="1.6" fill="${L.leaves[(x / 23 | 0) % L.leaves.length]}"/>`;
    if (season === 'ilkbahar' || season === 'yaz') for (let x = 6; x < 1200; x += 19) bits += `<path d="M${x} ${284 + ((x * 3) % 12)} l2 -6 l2 6" stroke="${L.near}" stroke-width="1.2" fill="none"/>`;
    const tint = { bulut: ['#8d93a0', 0.16], sis: ['#f3f1ea', 0.45], yagmur: ['#46505e', 0.26], kar: ['#eef3f8', 0.12], firtina: ['#2c3340', 0.36] }[wx];

    S.season = season; S.part = part; S.wx = wx; S.D = D; S.L = L;
    S.box.className = `scene-box s-${season} p-${part} w-${wx}${S.compact ? ' compact' : ''}`;
    S.box.innerHTML = `<svg viewBox="${S.compact ? '0 84 600 190' : '0 0 600 300'}" preserveAspectRatio="${S.compact ? 'xMidYMax slice' : 'xMidYMid slice'}" role="img" aria-label="${SEASON_TR[season]} manzarasında genç">
      <defs><linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
        <radialGradient id="lampG"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient></defs>
      <rect width="600" height="300" fill="url(#skyG)"/>
      ${stars}${sun}
      <g class="clouds">${clouds}</g>
      <g class="lyr far">${hill(212, L.far)}<g transform="translate(600 0)">${hill(212, L.far)}</g></g>
      <g class="lyr mid">${trees(season, L)}</g>
      <g class="lyr near">${hill(242, L.near)}<g transform="translate(600 0)">${hill(242, L.near)}</g></g>
      <rect y="252" width="600" height="48" fill="${L.ground}"/>
      <rect y="256" width="600" height="13" fill="${L.path}"/>
      <g class="lyr fast">${dashes}${bits}</g>
      <g class="props-back"></g>
      <g class="companions"></g>
      <g class="walker pose-walk"><ellipse class="wshadow" cx="300" cy="264.5" rx="24" ry="3.2" fill="#000" opacity=".18"/><g class="bob">${personSvg(D, { book: true, phones: true })}</g></g>
      <g class="props-front"></g>
      ${night ? '<rect width="600" height="300" fill="#0b1030" opacity=".22" pointer-events="none"/>' : ''}
      ${tint ? `<rect class="wx-tint" width="600" height="300" fill="${tint[0]}" opacity="${tint[1]}"/>` : ''}
      <g class="ptcl"></g>
      <g class="bubbles"></g>
    </svg>`;
    S.svg = S.box.querySelector('svg');
    particles(season, wx, L);
  }

  function particles(season, wx, L) {
    const g = S.svg.querySelector('.ptcl');
    const kind = wx === 'yagmur' || wx === 'firtina' ? 'rain' : wx === 'kar' || season === 'kis' ? 'snow' : season === 'sonbahar' ? 'leaf' : season === 'ilkbahar' ? 'petal' : 'seed';
    const count = kind === 'rain' ? 46 : kind === 'seed' ? 8 : 18;
    for (let i = 0; i < count; i++) {
      const wrap = el('g', { transform: `translate(${(i * 71) % 680 + 40} ${-20 - (i * 29) % 60})` });
      let p;
      if (kind === 'rain') p = el('path', { d: 'M0 0 l-3 12', stroke: '#dfe8f2', 'stroke-width': '1.2', opacity: '.7' });
      else if (kind === 'snow' || kind === 'seed') p = el('circle', { r: String(kind === 'seed' ? 1.6 : 1.4 + (i % 3) * 0.7), fill: kind === 'seed' ? '#fffbe6' : '#ffffff' });
      else p = el('path', { d: kind === 'leaf' ? 'M0 0C3-4 9-4.4 12 0 9 3.4 3 3.6 0 0Z' : 'M0 0C2-3 6-3.4 8 0 6 2.6 2 2.8 0 0Z', fill: kind === 'leaf' ? L.leaves[i % L.leaves.length] : (i % 2 ? '#f6c5d2' : '#ffffff') });
      p.setAttribute('class', 'p ' + kind);
      p.style.animationDuration = (kind === 'rain' ? 0.55 + (i % 5) * 0.08 : 6 + (i % 7) * 0.9) + 's';
      p.style.animationDelay = -((i * 0.37) % 9) + 's';
      wrap.appendChild(p); g.appendChild(wrap);
    }
  }

  /* ======================================================================
     YÖNETMEN: pozlar, sahne nesneleri, konuşma balonları
     ====================================================================== */
  const walker = () => S.svg && S.svg.querySelector('.walker');
  function setPose(p, extra = []) {
    const w = walker(); if (!w) return;
    w.setAttribute('class', ['walker', 'pose-' + p, ...extra].join(' '));
  }
  function halt(v) { if (S.svg) S.svg.classList.toggle('halt', v); }
  function moveTo(g, x, secs) {
    g.style.transition = secs ? `transform ${secs}s linear` : 'none';
    g.style.transform = `translateX(${x}px)`;
  }
  function say(x, y, text, who = 'a', ms = 3200) {
    if (!S.svg) return;
    const layer = S.svg.querySelector('.bubbles');
    const w = Math.max(54, text.length * 6.4 + 22), left = Math.min(590 - w, Math.max(10, x - w / 2));
    const b = el('g', { class: 'bubble ' + who });
    b.innerHTML = `<rect x="${left}" y="${y - 24}" width="${w}" height="24" rx="11" fill="#fffdf7" stroke="#3a3866" stroke-width="1.2"/>
      <path d="M${x - 5} ${y - 1} L${x} ${y + 8} L${x + 4} ${y - 1} Z" fill="#fffdf7" stroke="#3a3866" stroke-width="1.2"/>
      <rect x="${x - 6}" y="${y - 3}" width="12" height="3" fill="#fffdf7"/>`;
    const t = el('text', { x: String(left + w / 2), y: String(y - 8), 'text-anchor': 'middle', class: 'btext' });
    t.textContent = text;
    b.appendChild(t);
    layer.appendChild(b);
    later(() => b.classList.add('out'), ms);
    later(() => b.remove(), ms + 500);
  }
  const greet = () => { const h = new Date().getHours(); return h < 5 ? 'İyi geceler!' : h < 11 ? 'Günaydın!' : h < 18 ? 'İyi günler!' : 'İyi akşamlar!'; };

  /* Sahne nesneleri: her biri {g, layer, pose, start(), stop()} döner. Konumlar "durulacak yer"e göre çizilir. */
  const PROPS = {
    bench(kind) {
      const night = S.part === 'gece' || S.part === 'aksam';
      const g = el('g', { class: 'prop bench' });
      g.innerHTML = `${night ? '<g class="lamp"><rect x="232" y="118" width="4" height="146" fill="#2f2d25"/><path d="M226 118 h16 l-3 -9 h-10 Z" fill="#2f2d25"/><circle cx="234" cy="122" r="44" fill="url(#lampG)"/><circle cx="234" cy="121" r="4" fill="#fff3c4"/></g>' : ''}
        <rect x="256" y="200" width="7" height="40" rx="2" fill="#7a4b30" transform="rotate(-6 259 220)"/>
        <rect x="264" y="236" width="80" height="6" rx="2" fill="#8a5a3c"/>
        <rect x="270" y="242" width="4" height="21" fill="#5b3c28"/><rect x="334" y="242" width="4" height="21" fill="#5b3c28"/>`;
      const pose = kind === 'read' ? 'read' : kind === 'stars' ? 'stars' : 'sleepy';
      return { g, layer: 'props-back', pose,
        start() {
          if (kind === 'stars') later(() => say(300, 112, 'Ne güzel yıldızlar…'), 1500);
          if (kind === 'sleepy') later(() => say(305, 112, 'Biraz dinleneyim…'), 1500);
          if (kind === 'read') later(() => say(305, 112, 'Ne güzel bir kitap!'), 9000);
        } };
    },
    cat() {
      const g = el('g', { class: 'prop cat' });
      const fur = S.part === 'gece' ? '#d58a3a' : '#e0913c';
      g.innerHTML = `<path class="cattail" d="M362 254 C374 250 378 238 372 230 C370 236 368 244 360 248 Z" fill="${fur}"/>
        <ellipse cx="353" cy="252" rx="13" ry="10" fill="${fur}"/>
        <circle cx="341" cy="240" r="8" fill="${fur}"/>
        <path d="M335 235 l1 -8 l5 5 Z M343 233 l3 -7 l2 8 Z" fill="${fur}"/>
        <circle cx="338" cy="239.5" r="1.1" fill="#2a2018"/><path d="M333 242 h-6 M333 243.5 l-6 1.5" stroke="#2a2018" stroke-width=".5"/>
        <path d="M348 247 q3 -4 6 0 M354 247 q3 -4 6 0" stroke="#b8702a" stroke-width="1" fill="none"/>
        <rect x="344" y="258" width="3" height="5" fill="${fur}"/><rect x="356" y="258" width="3" height="5" fill="${fur}"/>
        <text class="heart" x="326" y="222">♥</text>`;
      return { g, layer: 'props-front', pose: 'crouch', start() { later(() => say(300, 150, 'Merhaba pisi!'), 800); later(() => say(345, 214, 'Miyav!', 'b'), 4200); } };
    },
    dog() {
      const g = el('g', { class: 'prop dog' });
      g.innerHTML = `<g class="dogrun"><path class="dogtail" d="M392 236 C400 230 404 224 403 218 C399 224 394 228 389 232 Z" fill="#8a5a3c"/>
          <ellipse cx="378" cy="240" rx="16" ry="9" fill="#a8743f"/>
          <rect x="366" y="245" width="4" height="17" fill="#8a5a3c"/><rect x="386" y="245" width="4" height="17" fill="#8a5a3c"/>
          <circle cx="360" cy="230" r="9" fill="#a8743f"/><path d="M352 232 h-6 a3 3 0 0 0 0 6 h7 Z" fill="#a8743f"/>
          <path d="M361 222 C368 224 369 233 365 236 Z" fill="#6e4a2e"/><circle cx="355" cy="228" r="1.2" fill="#1d1a16"/><circle cx="345.5" cy="234" r="1.4" fill="#1d1a16"/>
          <circle class="dogball" cx="347" cy="239" r="3.6" fill="#c94b3f"/></g>
        <circle class="thrownball" cx="335" cy="200" r="3.6" fill="#c94b3f"/>`;
      return { g, layer: 'props-front', pose: 'throw', start() { later(() => say(300, 112, 'Hadi getir!'), 600); later(() => say(360, 206, 'Hav hav!', 'b'), 5200); } };
    },
    talk() {
      const g = el('g', { class: 'prop friend' });
      const D2 = { coat: '#6a4fb0', coatD: '#54408e', pants: '#2f3a4f', pantsD: '#232c3c', scarf: '#F2AF44', tail: 14, scarfOn: S.season === 'kis' || S.season === 'sonbahar', beanie: false };
      g.innerHTML = `<g transform="translate(700 0) scale(-1 1)">${personSvg(D2, { hair: '#5a3a24', longHair: true, skin: '#e8bf9a', skinD: '#d4a983' })}</g>`;
      const lines = [[greet(), 'a'], ['Nasılsın?', 'b'], ['İyiyim, sağ ol. Sen?', 'a'], ['Ben de iyiyim. Hava çok güzel!', 'b'], ['Görüşürüz!', 'a']];
      return { g, layer: 'props-front', pose: 'talk', start() { lines.forEach(([t, w], i) => later(() => say(w === 'a' ? 300 : 400, 112, t, w, 2800), 500 + i * 3600)); } };
    },
    window() {
      const night = S.part === 'gece' || S.part === 'aksam';
      const glass = night ? '#ffd98a' : '#cfe3f2';
      const g = el('g', { class: 'prop window' });
      g.innerHTML = `<rect x="322" y="112" width="150" height="152" fill="#c9b79a"/><path d="M316 112 h162 l-8 -12 h-146 Z" fill="#8a5a3c"/>
        <rect x="340" y="140" width="80" height="72" rx="4" fill="#6b4a32"/><rect x="345" y="145" width="70" height="62" fill="${glass}"/>
        ${night ? '<rect x="345" y="145" width="70" height="62" fill="#fff3c4" opacity=".35"/>' : '<path d="M350 150 l20 -0 l-14 40 l-6 0 Z" fill="#fff" opacity=".35"/>'}
        <path d="M380 145 V207 M345 176 H415" stroke="#6b4a32" stroke-width="3"/>
        <path d="M345 145 q10 24 0 62 Z M415 145 q-10 24 0 62 Z" fill="#a8322d" opacity=".85"/>
        <rect x="395" y="194" width="12" height="9" fill="#8a5a3c"/><circle cx="401" cy="190" r="6" fill="#5d8a3a"/>
        <g class="wincat"><ellipse cx="360" cy="200" rx="7" ry="6" fill="#2a2721"/><circle cx="360" cy="192" r="4.5" fill="#2a2721"/><path d="M356.5 189 l.8 -4 l2.6 3 Z M363.5 189 l-.8 -4 l-2.6 3 Z" fill="#2a2721"/></g>
        <rect x="336" y="212" width="88" height="5" fill="#8a5a3c"/>`;
      return { g, layer: 'props-back', pose: 'window', start() { later(() => say(300, 112, night ? 'İçerisi ne sıcacık…' : 'Ne güzel bir vitrin!'), 1600); } };
    },
    ball() {
      const winter = S.season === 'kis';
      const g = el('g', { class: 'prop ' + (winter ? 'snowman' : 'football') });
      g.innerHTML = winter
        ? `<g class="snowmanfig"><circle cx="480" cy="246" r="17" fill="#fff"/><circle cx="480" cy="218" r="12" fill="#fff"/><circle cx="480" cy="198" r="9" fill="#fff"/>
            <path d="M471 197 l-8 2 l8 2 Z" fill="#e07b2f"/><circle cx="477" cy="195" r="1.2" fill="#222"/><circle cx="483" cy="195" r="1.2" fill="#222"/>
            <rect x="472" y="184" width="16" height="4" fill="#26253a"/><rect x="475" y="174" width="10" height="11" fill="#26253a"/>
            <path d="M468 210 h24" stroke="#a8322d" stroke-width="4"/></g>
           <circle class="snowball" cx="335" cy="200" r="3.6" fill="#ffffff" stroke="#c9d2db"/>`
        : `<g class="kickball"><circle cx="326" cy="255" r="7.5" fill="#fff" stroke="#26253a" stroke-width="1.3"/><path d="M322.5 253 l3.5 -2.6 l3.5 2.6 l-1.3 4 h-4.4 Z" fill="#26253a"/></g>`;
      return { g, layer: 'props-front', pose: winter ? 'throw' : 'kick', start() { later(() => say(300, 112, winter ? 'Kardan adama atış!' : 'Bir… iki… üç…'), 900); } };
    },
    warrior() {
      const g = el('g', { class: 'prop warriormeet' });
      // savaşçı sola dönük (aynalanmış), kurt zaten sola bakar
      g.innerHTML = `<g transform="translate(620 43) scale(-1 1)">${warriorSvg()}</g>
        <g transform="translate(197 105) scale(.72)">${wolfSvg()}</g>`;
      const lines = [['Selam, yolcu!', 'b', 420], ['Aleyküm selam!', 'a', 300], ['Yolun açık olsun.', 'b', 420], ['Sizin de!', 'a', 300]];
      return { g, layer: 'props-front', pose: 'talk', start() { lines.forEach(([t, w, x], i) => later(() => say(x, w === 'a' ? 112 : 96, t, w, 3000), 600 + i * 3800)); } };
    },
  };

  /* Yürüyüş boyunca yan yana yürüyen savaşçı ve kurt (saat 20 ve ara sıra) */
  function companions(on) {
    const c = S.svg && S.svg.querySelector('.companions');
    if (!c) return;
    // savaşçı sağa bakar; kurt aynalanıp sağa döner, gencin hemen arkasında yürürler
    c.innerHTML = on ? `<g class="comp walking"><g class="cw" transform="translate(118 43)">${warriorSvg()}</g><g class="cf" transform="translate(383 105) scale(-.72 .72)">${wolfSvg()}</g></g>` : '';
  }
  /* Arka planda karşıdan geçen savaşçı ve kurt (ara sıra sürpriz) */
  function passBy() {
    const c = S.svg && S.svg.querySelector('.props-back');
    if (!c) return;
    const g = el('g', { class: 'passby' });
    // uzakta, tepelerin önündeki yoldan sola doğru geçerler (küçük ölçek)
    g.innerHTML = `<g class="comp walking"><g transform="translate(700 69) scale(-.8 .8)">${warriorSvg()}</g><g transform="translate(640 124.5) scale(.55)">${wolfSvg()}</g></g>`;
    c.appendChild(g);
    moveTo(g, 0, 0);
    requestAnimationFrame(() => moveTo(g, -980, 14));
    later(() => g.remove(), 14500);
  }

  function runActivity(kind) {
    const W = () => walker();
    S.now = kind; caption();
    if (kind === 'music') { setPose('walk', ['phones']); notes(true); later(() => { setPose('walk'); notes(false); S.now = 'walk'; caption(); }, 44000); return; }
    if (kind === 'companions') { companions(true); later(() => { companions(false); S.now = 'walk'; caption(); }, 52000); return; }
    const make = kind === 'read' || kind === 'stars' || kind === 'sleepy' ? () => PROPS.bench(kind) : PROPS[kind];
    if (!make || !W()) return;
    const P = make();
    S.svg.querySelector('.' + P.layer).appendChild(P.g);
    const ENTER = 2.9, ACT = 26, EXIT = 4.2;
    moveTo(P.g, 320, 0);
    requestAnimationFrame(() => requestAnimationFrame(() => moveTo(P.g, 0, ENTER)));
    later(() => { halt(true); setPose(P.pose); P.g.classList.add('active'); if (P.start) P.start(); }, ENTER * 1000 + 80);
    later(() => { P.g.classList.remove('active'); setPose('walk'); halt(false); moveTo(P.g, -470, EXIT); S.now = 'walk'; caption(); }, (ENTER + ACT) * 1000);
    later(() => P.g.remove(), (ENTER + ACT + EXIT) * 1000 + 200);
  }
  function notes(on) {
    const l = S.svg && S.svg.querySelector('.bubbles');
    if (!l) return;
    l.querySelectorAll('.mnote').forEach((n) => n.remove());
    if (!on) return;
    ['♪', '♫', '♪'].forEach((n, i) => {
      const t = el('text', { x: String(312 + i * 9), y: '132', class: 'mnote n' + i });
      t.textContent = n; l.appendChild(t);
    });
  }

  function caption(now) {
    if (!S.captionEl) return;
    const h = new Date().getHours(), H = HOURS[h], acts = H.act;
    const act = now || S.now || 'walk';
    const piece = PIECES[H.music];
    const w = S.weather;
    S.captionEl.textContent = `${String(h).padStart(2, '0')}:00 · ${SEASON_TR[S.season]}, ${PART_TR[S.part].toLocaleLowerCase('tr')}${w ? ` · ${w.city} ${Math.round(w.temp)}° ${WX_TR[S.wx]}` : ''} · Genç ${ACT_TR[act === 'ball' && S.season === 'kis' ? 'snow' : act]} · ♪ ${piece.title}`;
  }

  function cycle() {
    clearTimers(); halt(false); setPose('walk'); companions(false); notes(false);
    const h = new Date().getHours();
    if (h !== S.hour || seasonOf(new Date()) !== S.season || partOf(new Date()) !== S.part) {
      S.hour = h; buildWorld();
    }
    const acts = HOURS[h].act, act = acts[S.loopIdx % acts.length];
    Music.play(HOURS[h].music);
    S.now = 'walk'; caption();
    later(() => runActivity(act), 9000);
    if (act !== 'companions' && act !== 'warrior' && (S.loopIdx % 3 === 2)) later(passBy, 46000);
    S.loopIdx++;
  }

  /* ======================================================================
     HAVA DURUMU (isteğe bağlı; şehir Ayarlar'dan seçilir)
     ====================================================================== */
  const LS_CITY = 'anahtar.hava', LS_WX = 'anahtar.hava.son', LS_MUSIC = 'anahtar.muzik';
  const getCity = () => { try { return JSON.parse(localStorage.getItem(LS_CITY)); } catch { return null; } };
  async function loadWeather() {
    const city = getCity();
    if (!city) { S.weather = null; return false; }
    try {
      const cached = JSON.parse(localStorage.getItem(LS_WX) || 'null');
      if (cached && cached.city === city.name && Date.now() - cached.t < 30 * 60000) { S.weather = cached; return true; }
    } catch { /* yok say */ }
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,weather_code&timezone=auto`, { cache: 'no-store' });
      if (!r.ok) return false;
      const j = await r.json();
      S.weather = { city: city.name, temp: j.current.temperature_2m, code: j.current.weather_code, t: Date.now() };
      localStorage.setItem(LS_WX, JSON.stringify(S.weather));
      return true;
    } catch { return false; }
  }
  async function setCity(name) {
    const q = String(name || '').trim();
    if (!q) throw new Error('Şehir adı yaz.');
    const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=tr&format=json`, { cache: 'no-store' });
    if (!r.ok) throw new Error('Şehir aranamadı.');
    const j = await r.json();
    const c = j.results && j.results[0];
    if (!c) throw new Error('Bu isimde bir şehir bulunamadı.');
    const city = { name: c.name, lat: Math.round(c.latitude * 100) / 100, lon: Math.round(c.longitude * 100) / 100, country: c.country || '' };
    localStorage.setItem(LS_CITY, JSON.stringify(city));
    localStorage.removeItem(LS_WX);
    return city;
  }
  function clearCity() { localStorage.removeItem(LS_CITY); localStorage.removeItem(LS_WX); S.weather = null; }

  /* ======================================================================
     DIŞ ARAYÜZ
     ====================================================================== */
  function updateMusicButtons() {
    const on = Music.isOn();
    document.querySelectorAll('[data-music-toggle]').forEach((b) => {
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
      b.title = on ? 'Müziği kapat' : 'Müziği aç';
      const lab = b.querySelector('.ml');
      if (lab) lab.textContent = on ? 'Müzik açık' : 'Müzik';
    });
  }
  function toggleMusic() {
    const next = !Music.isOn();
    localStorage.setItem(LS_MUSIC, next ? '1' : '0');
    Music.setOn(next, HOURS[new Date().getHours()].music);
    updateMusicButtons();
  }
  // Tarayıcılar sesi ancak bir dokunuştan sonra başlatır: tercih açıksa ilk dokunuşta müzik başlar.
  function armAutoplay() {
    if (localStorage.getItem(LS_MUSIC) !== '1' || Music.isOn()) return;
    const go = () => {
      document.removeEventListener('pointerdown', go, true);
      document.removeEventListener('keydown', go, true);
      if (localStorage.getItem(LS_MUSIC) === '1' && !Music.isOn()) { Music.setOn(true, HOURS[new Date().getHours()].music); updateMusicButtons(); }
    };
    document.addEventListener('pointerdown', go, true);
    document.addEventListener('keydown', go, true);
  }
  let bound = false;
  function bindButtons() {
    if (bound) return; bound = true;
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-music-toggle]');
      if (b) { e.preventDefault(); e.stopPropagation(); toggleMusic(); }
    });
  }

  /** Sahneyi verilen yuvaya taşır ve başlatır. compact: girişten sonraki üst şerit. */
  function mount(slot, captionEl, compact) {
    if (!slot) return;
    bindButtons();
    if (!S.box) { S.box = document.createElement('div'); S.box.id = 'scene'; S.box.setAttribute('aria-hidden', 'true'); }
    if (S.box.parentNode !== slot) slot.prepend(S.box);
    S.captionEl = captionEl || null;
    const modeChanged = S.compact !== !!compact;
    S.compact = !!compact;
    if (!S.running) {
      S.running = true; S.hour = -1;
      cycle();
      clearInterval(S.loopTimer); S.loopTimer = setInterval(cycle, 60000);
      loadWeather().then((ok) => { if (ok) { buildWorld(); caption(); } });
    } else if (modeChanged && S.svg) {
      S.svg.setAttribute('preserveAspectRatio', S.compact ? 'xMidYMax slice' : 'xMidYMid slice');
      S.svg.setAttribute('viewBox', S.compact ? '0 84 600 190' : '0 0 600 300');
      S.box.classList.toggle('compact', S.compact);
      caption();
    }
    armAutoplay();
    updateMusicButtons();
  }
  function pause() {
    clearTimers(); clearInterval(S.loopTimer); S.running = false;
    if (S.box) S.box.innerHTML = '';
    Music.setOn(false); updateMusicButtons();
  }
  return { mount, pause, setCity, clearCity, getCity, toggleMusic, HOURS, PIECES };
})();
