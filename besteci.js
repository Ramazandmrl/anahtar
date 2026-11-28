/*
 * Anahtar · Besteci
 * Her hikâye bölümüne kendine özgü kısa bir ezgi besteler: 16 ölçü, A A' B A'' biçimi.
 * Aynı bölüm her açılışta aynı ezgiyle gelir (tohumlu rastgelelik). Sesler muzik.js içinde üretilir.
 */
'use strict';
window.AnahtarBesteci = (() => {
  const seeded = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* Diziler (yarım ses adımları). Uşşak ve hicaz Türk makamlarından; uşşağın ikinci perdesi komalıdır. */
  const SCALE = {
    major: [0, 2, 4, 5, 7, 9, 11], mixo: [0, 2, 4, 5, 7, 9, 10], dorian: [0, 2, 3, 5, 7, 9, 10], minor: [0, 2, 3, 5, 7, 8, 10],
    penta: [0, 2, 4, 7, 9], mpenta: [0, 3, 5, 7, 10], lydian: [0, 2, 4, 6, 7, 9, 11],
    hicaz: [0, 1, 4, 5, 7, 8, 10], usak: [0, 1.65, 3, 5, 7, 8, 10],
  };

  /* Ritim hücreleri (birim sayısı). 8'lik ölçü ve 6'lık (vals / 6-8) ölçü */
  const CELLS = {
    8: [[2, 2, 2, 2], [3, 1, 2, 2], [2, 1, 1, 2, 2], [4, 2, 2], [2, 2, 4], [1, 1, 2, 4], [3, 3, 2], [2, 2, 1, 1, 2]],
    8.5: [[4, 4], [6, 2], [8], [4, 2, 2], [2, 6], [3, 3, 2]], // ağır ezgiler
    6: [[2, 2, 2], [3, 3], [4, 2], [2, 1, 1, 2], [3, 1, 1, 1]],
    6.5: [[6], [4, 2], [3, 3], [2, 4]],
  };

  /* Her duygu: kök ses (MIDI), dizi, hız (birim saniyesi), ölçü, çalgılar, eşlik ve vurmalı */
  const MOODS = {
    sabah: { names: ['Sabah Işığı', 'İlk Çay', 'Gün Doğarken'], root: 62, scale: 'major', unit: 0.25, bar: 8, lead: 'flute', comp: 'arp', compInst: 'piano', bass: 'half', prog: 'major' },
    yol: { names: ['Yol Türküsü', 'Adım Ritmi', 'Kaldırım Havası'], root: 67, scale: 'mixo', unit: 0.215, bar: 8, lead: 'piano', comp: 'offbeat', compInst: 'saz', bass: 'walk', drum: 'light', prog: 'mixo' },
    is: { names: ['Çalışkan Saat', 'Defter Sesi', 'Masa Başı'], root: 69, scale: 'dorian', unit: 0.2, bar: 8, lead: 'strings', comp: 'ostinato', compInst: 'box', bass: 'half', prog: 'dorian' },
    ev: { names: ['Ev Hâli', 'Süpürge Polkası', 'Mutfak Neşesi'], root: 60, scale: 'major', unit: 0.19, bar: 8, lead: 'piano', comp: 'march', compInst: 'saz', bass: 'march', drum: 'light', prog: 'major' },
    mola: { names: ['Neyle Mola', 'Demlik Buğusu', 'Kısa Soluk'], root: 65, scale: 'penta', unit: 0.4, bar: 8, lead: 'ney', comp: 'harp', compInst: 'santur', bass: 'drone', slow: true, prog: 'drone' },
    toren: { names: ['Meydan Marşı', 'Bayrak Rüzgârı', 'Gurur Adımı'], root: 60, scale: 'major', unit: 0.25, bar: 8, lead: 'brass', comp: 'march', compInst: 'strings', bass: 'march', drum: 'march', prog: 'major' },
    saygi: { names: ['Saygı Ezgisi', 'Sessizlik', 'Anma'], root: 62, scale: 'minor', unit: 0.55, bar: 8, lead: 'strings', comp: 'none', bass: 'drone', slow: true, prog: 'minor' },
    gezi: { names: ['Kır Valsi', 'Gezi Valsi', 'Papatya Valsi'], root: 60, scale: 'major', unit: 0.2, bar: 6, lead: 'strings', comp: 'waltz', compInst: 'piano', bass: 'waltz', prog: 'major' },
    deniz: { names: ['Dalga Barkarolü', 'Mavi Salıncak', 'İskele Şarkısı'], root: 64, scale: 'major', unit: 0.21, bar: 6, lead: 'flute', comp: 'roll', compInst: 'piano', bass: 'two', prog: 'major' },
    aksam: { names: ['Santurla Gün Batımı', 'Hicaz Akşamı', 'Erguvan Saati'], root: 62, scale: 'hicaz', unit: 0.27, bar: 8, lead: 'santur', comp: 'harp', compInst: 'santur', bass: 'drone', prog: 'drone' },
    koy: { names: ['Uşşak Köy Havası', 'Sazlı Avlu', 'Bağ Yolu'], root: 57, scale: 'usak', unit: 0.2, bar: 8, lead: 'saz', comp: 'dem', compInst: 'saz', bass: 'drone', drum: 'maksum', soft: true, prog: 'drone' },
    gece: { names: ['Yıldız Ninnisi', 'Gece Kutusu', 'Ay Defteri'], root: 67, scale: 'penta', unit: 0.42, bar: 6, lead: 'box', comp: 'roll', compInst: 'box', bass: 'drone', slow: true, prog: 'drone' },
    yagmur: { names: ['Damla Prelüdü', 'Şemsiye Notaları', 'Camdaki Yağmur'], root: 64, scale: 'mpenta', unit: 0.24, bar: 8, lead: 'piano', comp: 'drops', compInst: 'box', bass: 'half', prog: 'drone' },
    kar: { names: ['Beyaz Sessizlik', 'Kar Kutusu', 'Ak Sayfa'], root: 65, scale: 'lydian', unit: 0.36, bar: 6, lead: 'box', comp: 'roll', compInst: 'santur', bass: 'drone', slow: true, prog: 'major' },
    bayram: { names: ['Bayram Neşesi', 'Şeker Oyun Havası', 'Kapı Zili'], root: 62, scale: 'major', unit: 0.17, bar: 8, lead: 'saz', comp: 'offbeat', compInst: 'santur', bass: 'march', drum: 'maksum', prog: 'major' },
    orman: { names: ['Orman Nefesi', 'Yaprak Fısıltısı', 'Yosunlu Yol'], root: 57, scale: 'minor', unit: 0.38, bar: 8, lead: 'ney', comp: 'drops', compInst: 'box', bass: 'drone', slow: true, prog: 'minor' },
  };

  /* Ölçü ölçü akor derecesi (0 = eksen). Makam ezgilerinde eşlik çoğunlukla eksende kalır. */
  const PROG = {
    major: { A: [0, 5, 3, 4], B: [3, 4, 2, 5], END: [0, 3, 4, 0] },
    mixo: { A: [0, 6, 3, 0], B: [4, 3, 6, 0], END: [0, 6, 3, 0] },
    dorian: { A: [0, 3, 0, 6], B: [2, 3, 4, 3], END: [0, 3, 6, 0] },
    minor: { A: [0, 5, 3, 4], B: [2, 6, 3, 4], END: [0, 3, 4, 0] },
    drone: { A: [0, 0, 3, 0], B: [3, 4, 3, 0], END: [0, 3, 0, 0] },
  };

  function compose(seed, moodName) {
    const m = MOODS[moodName] || MOODS.sabah;
    const rnd = seeded(seed * 2654435761 + moodName.length * 97 + moodName.charCodeAt(0));
    const pick = (list) => list[Math.floor(rnd() * list.length)];
    const scale = SCALE[m.scale], L = scale.length, U = m.bar;
    const midi = (deg, base = m.root) => base + 12 * Math.floor(deg / L) + scale[((deg % L) + L) % L];
    const triad = (d) => (L >= 7 ? [d, d + 2, d + 4] : [d, d + 1, d + 3]);
    const prog = PROG[m.prog] || PROG.major;
    const bars = [...prog.A, ...prog.A.slice(0, 3), 4 % L, ...prog.B, ...prog.END];

    /* ezgi: her bölümün kendi motifi (ritim + yürüyüş yönü); güçlü zamanlarda akor sesi */
    const cells = CELLS[m.slow ? U + 0.5 : U];
    const motif = () => Array.from({ length: 4 }, () => ({ rhythm: pick(cells), steps: Array.from({ length: 6 }, () => pick([1, -1, 1, -1, 2, -2, 0])) }));
    const A = motif(), Bm = motif();
    const shift = pick([0, 0, 2, 4]);
    let prev = shift;
    const nearest = (chord, from) => {
      let best = null;
      for (const t of chord) for (let o = -2; o <= 2; o++) { const d = t + o * L; if (d >= -2 && d <= L + 4 && (best === null || Math.abs(d - from) < Math.abs(best - from))) best = d; }
      return best === null ? 0 : best;
    };
    const mel = [];
    bars.forEach((deg, b) => {
      const part = Math.floor(b / 4), source = part === 2 ? Bm : A, shape = source[b % 4], chord = triad(deg);
      const vary = part === 1 && b % 4 === 3, last = b === bars.length - 1;
      if (last) { mel.push([midi(nearest([0], prev)), U, 1.1]); return; }
      let at = 0;
      const rhythm = vary ? pick(cells) : shape.rhythm;
      rhythm.forEach((len, i) => {
        const strong = at === 0 || at === U / 2;
        let d = strong ? nearest(chord, prev + shape.steps[i % 6] + (part === 2 && at === 0 ? 2 : 0)) : prev + shape.steps[i % 6];
        if (d > L + 4) d -= 2;
        if (d < -2) d += 2;
        prev = d;
        const rest = !strong && !m.slow && rnd() < 0.07;
        mel.push([rest ? null : midi(d), len, strong ? 1.05 : 0.88]);
        at += len;
      });
    });

    /* eşlik, bas ve vurmalı: her ölçü aynı uzunlukta */
    const low = m.root - 12, comp = [], bass = [], drum = [];
    bars.forEach((deg, b) => {
      const [r, t, f] = triad(deg).map((d) => midi(d, low));
      const end = b === bars.length - 1;
      const push = (list, items) => items.forEach((x) => list.push(x));
      if (m.comp === 'arp') push(comp, [[r, 1], [t, 1], [f, 1], [r + 12, 1], [f, 1], [t, 1], [f, 1], [t, 1]]);
      else if (m.comp === 'ostinato') push(comp, [[r + 12, 1], [f + 12, 1], [r + 24, 1], [f + 12, 1], [r + 12, 1], [f + 12, 1], [t + 24, 1], [f + 12, 1]]);
      else if (m.comp === 'offbeat') push(comp, [[null, 2], [[t, f], 2], [null, 2], [[t, f], 2]]);
      else if (m.comp === 'march') push(comp, [[null, 2], [[t, f], 2], [null, 2], [[t, f], 2]]);
      else if (m.comp === 'waltz') push(comp, [[null, 2], [[t, f], 2], [[t, f], 2]]);
      else if (m.comp === 'roll') push(comp, U === 6 ? [[r, 1], [f, 1], [r + 12, 1], [t + 12, 1], [r + 12, 1], [f, 1]] : [[r, 1], [t, 1], [f, 1], [r + 12, 1], [t + 12, 1], [r + 12, 1], [f, 1], [t, 1]]);
      else if (m.comp === 'harp') push(comp, [[r, 1], [f, 1], [r + 12, 1], [null, U - 3]]);
      else if (m.comp === 'dem') push(comp, [[r + 12, 2], [r, 2], [r + 12, 2], [r, 2]]);
      else if (m.comp === 'drops') push(comp, Array.from({ length: U / 2 }, () => [rnd() < 0.55 ? midi(pick(triad(deg)) + L, m.root) : null, 2, 0.6 + rnd() * 0.4]));
      if (m.bass === 'half') push(bass, [[r - 12, U / 2], [f - 12, U / 2]]);
      else if (m.bass === 'walk') push(bass, [[r - 12, 2], [t - 12, 2], [f - 12, 2], [midi(deg + 5, low) - 12, 2]]);
      else if (m.bass === 'march') push(bass, [[r - 12, 2], [null, 2], [f - 24, 2], [null, 2]]);
      else if (m.bass === 'waltz') push(bass, [[r - 12, 2], [null, 4]]);
      else if (m.bass === 'two') push(bass, [[r - 12, 3], [f - 12, 3]]);
      else push(bass, [[[midi(0, low) - 12, midi(4 % L, low) - 12], U, end ? 1 : 0.85]]);
      if (m.drum === 'maksum') push(drum, end ? [['D', 2], [null, U - 2]] : [['D', 1], ['T', 1], [null, 1], ['T', 1], ['D', 1], [null, 1], ['T', 1], ['K', 1]]);
      else if (m.drum === 'march') push(drum, end ? [['D', 2], [null, U - 2]] : [['D', 2], ['T', 2], ['D', 2], ['T', 1], ['K', 1]]);
      else if (m.drum === 'light') push(drum, [[null, 2], ['K', 2], [null, 2], ['K', 2]]);
    });

    const tracks = [{ inst: m.lead, vel: m.lead === 'brass' ? 0.8 : 1, seq: mel }];
    if (comp.length) tracks.push({ inst: m.compInst, vel: m.soft ? 0.34 : 0.4, seq: comp });
    tracks.push({ inst: m.bass === 'drone' ? 'pad' : 'bass', vel: m.bass === 'drone' ? 0.55 : 0.7, seq: bass });
    if (drum.length) tracks.push({ inst: 'perc', vel: m.soft ? 0.4 : 0.62, seq: drum });
    return { title: m.names[seed % m.names.length], mood: moodName, unit: m.unit, gap: m.slow ? 3.4 : 2.4, units: bars.length * U, tracks };
  }

  return { compose, MOODS: Object.keys(MOODS) };
})();
