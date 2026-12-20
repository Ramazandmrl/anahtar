/*
 * Anahtar · Sahne
 * Açılışta tüm ekrana yayılan, girişten sonra üst şeritte süren canlı sahne:
 *  - Mevsime (tarih), günün saatine ve isteğe bağlı havaya göre manzara.
 *  - Her mevsimde her saatin kendi üç senaryosu: yürüyüş → durak → etkinlik → yürüyüş (yaklaşık 1 dakika).
 *  - Karakterler karakter.js içindeki eklemli iskeletlerle canlandırılır.
 * Güvenlik kuralı (CSP) satır içi kod/stil kabul etmez: olaylar addEventListener, değişken stiller CSSOM.
 */
'use strict';
window.AnahtarSahne = (() => {
  const K = window.AnahtarKarakter;
  const { mk, group, shade } = K;
  const GY = 264, MX = 300, SPEED = 66, CYCLE = 62, ACT_SECONDS = 34;
  const f = (n) => Math.round(n * 100) / 100;
  const rand = (i, m) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (x - Math.floor(x)) * m; };

  /* ======================================================================
     24 SAAT × 4 MEVSİM SENARYOSU (her saatte sırayla üç etkinlik)
     ====================================================================== */
  const table = (rows) => rows.map((r) => r.split(' '));
  const SCEN = {
    sonbahar: table([
      'stars window companions', 'read stars kus', 'window ates stars', 'sleepy ates window', 'stars cat walk', 'walk cat semsiye',
      'simit dog yaprak', 'cat talk simit', 'talk yaprak dog', 'semsiye read kus', 'cay cat yaprak', 'dog ucurtma kus',
      'simit read talk', 'yaprak ball cat', 'cay window talk', 'ucurtma dog yaprak', 'kestane talk ball', 'warrior read semsiye',
      'kestane window cat', 'cay dog warrior', 'companions warrior kestane', 'read stars companions', 'window stars cay', 'semsiye warrior ates',
    ]),
    kis: table([
      'ates companions stars', 'stars window ates', 'window ates sleepy', 'ates sleepy window', 'ates walk stars', 'walk cat ates',
      'simit snowman cat', 'talk simit dog', 'snowman talk cay', 'kus snowman semsiye', 'cay cat snowman', 'dog snowman kus',
      'kestane talk cay', 'snowman dog window', 'cay window kus', 'snowman cat talk', 'kestane dog snowman', 'warrior kestane window',
      'kestane ates cat', 'window cay warrior', 'companions ates kestane', 'ates read warrior', 'window stars ates', 'companions warrior stars',
    ]),
    ilkbahar: table([
      'stars companions window', 'read stars cay', 'window stars sleepy', 'sleepy stars walk', 'stars walk cat', 'cicek walk kus',
      'cicek dog simit', 'simit cat talk', 'kus cicek talk', 'ucurtma cicek read', 'cicek read cat', 'ucurtma dog ball',
      'cesme simit talk', 'ball cicek cat', 'ucurtma window cesme', 'semsiye cicek dog', 'ucurtma ball talk', 'warrior cicek read',
      'cay cicek window', 'kus dog read', 'companions warrior cay', 'read cay companions', 'window cicek stars', 'warrior stars ates',
    ]),
    yaz: table([
      'atesbocegi stars companions', 'stars atesbocegi read', 'window atesbocegi sleepy', 'sleepy atesbocegi stars', 'atesbocegi walk cat', 'cesme walk kus',
      'simit dog cesme', 'cicek talk cat', 'kus simit talk', 'cesme read ball', 'dondurma cat read', 'ball dog cesme',
      'dondurma cesme talk', 'cesme ucurtma cat', 'dondurma window ball', 'ucurtma dog dondurma', 'ball dondurma talk', 'warrior cesme read',
      'dondurma cicek cat', 'cay dog dondurma', 'atesbocegi warrior companions', 'companions atesbocegi cay', 'atesbocegi stars window', 'warrior atesbocegi stars',
    ]),
  };

  /* ======================================================================
     MANZARA VERİLERİ
     ====================================================================== */
  const seasonOf = (d) => { const m = d.getMonth(); return m === 11 || m <= 1 ? 'kis' : m <= 4 ? 'ilkbahar' : m <= 7 ? 'yaz' : 'sonbahar'; };
  const partOf = (d) => { const h = d.getHours(); return h >= 5 && h < 8 ? 'safak' : h >= 8 && h < 17 ? 'gun' : h >= 17 && h < 20 ? 'aksam' : 'gece'; };
  const SKY = {
    safak: ['#7f94c4', '#c9b3c4', '#f8c9a0'], aksam: ['#4a4474', '#a96476', '#f09a62'], gece: ['#0b1130', '#18214a', '#343c68'],
    gun: { kis: ['#aec2d6', '#d3dfea', '#f1f3f5'], ilkbahar: ['#7fb9ea', '#bcdcf6', '#eef7fc'], yaz: ['#559fe4', '#9acdf5', '#e2f2fd'], sonbahar: ['#8fabc9', '#c9d4dc', '#f4e1bd'] },
  };
  const LAND = {
    sonbahar: { far: '#c3a173', near: '#9f6f3f', ground: '#80603f', deep: '#4a3626', path: '#c4b296', leaves: ['#d9822b', '#c4552a', '#e8b23a', '#a8432a'] },
    kis: { far: '#cdd8e2', near: '#b1c0cf', ground: '#e4ebf1', deep: '#a9b8c8', path: '#c3ccd6', leaves: ['#e9eef3', '#ffffff'] },
    ilkbahar: { far: '#9cc487', near: '#6ea356', ground: '#6f9c4e', deep: '#3f6232', path: '#cfc5a8', leaves: ['#7fb35a', '#9bc96f', '#e9a9bb', '#5f9a43'] },
    yaz: { far: '#8cb767', near: '#588c3b', ground: '#66923f', deep: '#385a24', path: '#d6c9a6', leaves: ['#4f8a34', '#3f7a2a', '#6aa547', '#5c9a3c'] },
  };
  const DRESS = {
    sonbahar: { coat: '#9a6844', pants: '#2c374c', scarf: '#a8322d', skirt: 34 },
    kis: { coat: '#3a3866', pants: '#2a2721', scarf: '#d09020', skirt: 31, beanie: '#a8322d' },
    ilkbahar: { coat: '#5d6b4a', pants: '#3a5674', scarf: '#e0a23a', skirt: 24 },
    yaz: { coat: '#ece5d2', pants: '#46688a', skirt: 8, shirt: true, shoe: '#6a4a30' },
  };
  const NIGHT_DIM = { safak: 0.06, gun: 0, aksam: 0.13, gece: 0.34 };
  const RIM = { safak: '#ffd9a8', gun: '#fff2cf', aksam: '#ffb46a', gece: '#9fb4ff' };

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

  /* ======================================================================
     DURUM
     ====================================================================== */
  const S = {
    box: null, svg: null, L: null, slot: null, stage: null, host: null, compact: false,
    view: { x: 0, y: 0, w: 600, h: 300, k: 1 }, season: null, part: null, wx: 'yok', weather: null,
    time: 0, scroll: 0, queue: [], nextCycle: 0, loopIdx: 0, hour: -1, activity: 'walk',
    hero: null, walking: 1, actors: [], props: [], parts: [], fx: [], layers: [], clouds: [], stars: [],
    raf: 0, last: 0, running: false, ro: null, extraRain: 0,
    set: 'park', shot: 'right', mirror: false, indoor: false, wantSet: 'park', wantShot: 'right', ticks: [], cover: { x: 0, w: 600 }, sunX: 380, viewIdx: 0, forced: null,
  };
  const later = (sec, fn) => S.queue.push({ at: S.time + sec, fn });

  /* ======================================================================
     MANZARA ÇİZİMİ
     ====================================================================== */
  function tree(season, L, x, base, s, i) {
    const top = base - 58 * s;
    let o = `<path d="M${f(x - 3.4 * s)} ${base}C${f(x - 2 * s)} ${f(base - 18 * s)} ${f(x - 2.6 * s)} ${f(top + 26 * s)} ${f(x - 1.2 * s)} ${f(top + 8 * s)}L${f(x + 1.2 * s)} ${f(top + 8 * s)}C${f(x + 2.4 * s)} ${f(top + 28 * s)} ${f(x + 2 * s)} ${f(base - 16 * s)} ${f(x + 3.6 * s)} ${base}Z" fill="#4f392a"/>`;
    o += `<path d="M${x} ${f(top + 30 * s)}q${f(-6 * s)} ${f(-6 * s)} ${f(-13 * s)} ${f(-17 * s)}M${x} ${f(top + 36 * s)}q${f(7 * s)} ${f(-7 * s)} ${f(14 * s)} ${f(-18 * s)}M${x} ${f(top + 20 * s)}q${f(1 * s)} ${f(-9 * s)} ${f(6 * s)} ${f(-17 * s)}M${f(x - 7 * s)} ${f(top + 21 * s)}l${f(-8 * s)} ${f(-2 * s)}M${f(x + 8 * s)} ${f(top + 25 * s)}l${f(9 * s)} ${f(-3 * s)}" stroke="#4f392a" stroke-width="${f(1.7 * s)}" fill="none" stroke-linecap="round"/>`;
    if (season === 'kis') {
      for (const [dx, dy, w] of [[-13, 13, 8], [14, 17, 8], [6, 3, 6], [-14, 19, 5], [15, 22, 5], [0, 7, 5]]) o += `<ellipse cx="${f(x + dx * s)}" cy="${f(top + dy * s - 1.5)}" rx="${f(w * s * 0.8)}" ry="${f(2.1 * s)}" fill="#fbfdff"/>`;
      return o;
    }
    const c = L.leaves, spots = [[-13, 17, 11], [13, 15, 11], [0, 1, 13], [-7, 7, 11], [9, 5, 10], [0, 17, 12], [-17, 25, 7], [17, 24, 8], [-4, -7, 8], [7, -3, 7]];
    spots.forEach(([dx, dy, r], j) => { o += `<circle cx="${f(x + dx * s)}" cy="${f(top + dy * s)}" r="${f(r * s)}" fill="${c[(i + (j % 3)) % c.length]}"/>`; });
    for (let j = 0; j < 22; j++) {
      const dx = rand(i * 31 + j, 40) - 20, dy = rand(i * 17 + j * 5, 34) - 8;
      o += `<circle cx="${f(x + dx * s)}" cy="${f(top + dy * s)}" r="${f((1.4 + (j % 3)) * s)}" fill="${shade(c[(i + j) % c.length], j % 2 ? 0.2 : -0.18)}" opacity=".85"/>`;
    }
    return o;
  }

  /** Uzakta İstanbul silueti: kubbeler, minareler, kule */
  function skyline(color, night) {
    const mosque = (x, s) => `<path d="M${x - 34 * s} 214v-${14 * s}h${12 * s}c0-${9 * s} ${6 * s}-${13 * s} ${10 * s}-${13 * s}c${1 * s}-${12 * s} ${9 * s}-${17 * s} ${12 * s}-${18 * s}v-${4 * s}h${1.4 * s}v${4 * s}c${3 * s} ${1 * s} ${11 * s} ${6 * s} ${12 * s} ${18 * s}c${4 * s} 0 ${10 * s} ${4 * s} ${10 * s} ${13 * s}h${12 * s}v${14 * s}Z"/>`
      + [-42, 42, -31, 31].map((d, i) => { const h = (i < 2 ? 56 : 44) * s, mx = x + d * s; return `<path d="M${mx - 1.7 * s} 214v-${h}h-${1 * s}v-${1.6 * s}h${1.2 * s}v-${6 * s}l${1.5 * s}-${10 * s}l${1.5 * s} ${10 * s}v${6 * s}h${1.2 * s}v${1.6 * s}h-${1 * s}v${h}Z"/>`; }).join('');
    const tower = (x) => `<path d="M${x - 8} 214v-40h-1.6v-4h2.6v-7h14v7h2.6v4h-1.6v40Z"/><path d="M${x - 8} 163L${x} 146L${x + 8} 163Z"/>`;
    const houses = [0, 42, 64, 150, 178, 330, 352, 440, 466, 560].map((x, i) => `<path d="M${x} 214v-${10 + (i % 4) * 5}l9-6l9 6v${10 + (i % 4) * 5}Z"/>`).join('');
    let o = `<g fill="${color}">${mosque(112, 0.86)}${tower(262)}${mosque(416, 0.62)}${houses}<rect y="210" width="600" height="20"/></g>`;
    if (night) {
      for (let i = 0; i < 40; i++) o += `<rect x="${f(rand(i * 7, 590))}" y="${f(199 + rand(i * 13, 13))}" width="1.6" height="2.2" fill="#ffd37a" opacity="${f(0.45 + rand(i, 0.5))}"/>`;
    }
    return o;
  }

  /** 600 birimlik bir şeridi görünen genişliği kaplayacak kadar tekrarlar ve kaydırılabilir yapar. */
  function strip(parent, factor, html) {
    const g = group(parent);
    const first = Math.floor(S.cover.x / 600) - 1, last = Math.ceil((S.cover.x + S.cover.w) / 600) + 1;
    let o = '';
    for (let i = first; i <= last; i++) o += `<g transform="translate(${i * 600} 0)">${html}</g>`;
    g.innerHTML = o;
    S.layers.push({ g, factor });
  }

  /* Gökyüzü: gradyan, yıldızlar, güneş/ay ve bulutlar (açık havadaki bütün mekânlarda ortak) */
  function drawSky(back, sky, sunX) {
    const { y: vy, h: vh } = S.view, { x: cx, w: cw } = S.cover;
    const season = S.season, part = S.part, wx = S.wx, night = part === 'gece';
    group(back, `<rect x="${f(cx - 2)}" y="${f(vy - 2)}" width="${f(cw + 4)}" height="${f(vh + 4)}" fill="url(#skyG)"/>`);
    const stageTop = Math.max(vy, S.view.stageTop);
    const sunY = part === 'safak' || part === 'aksam' ? 150 : Math.max(stageTop + 34, 40);
    const hidden = ['yagmur', 'firtina', 'kar', 'sis'].includes(wx);
    if (night) {
      let stars = '';
      const count = Math.min(170, Math.round((cw * Math.max(80, 175 - vy)) / 1600));
      for (let i = 0; i < count; i++) stars += `<circle cx="${f(cx + rand(i * 11 + 3, cw))}" cy="${f(vy + rand(i * 29 + 7, 172 - vy))}" r="${i % 9 === 0 ? 1.5 : i % 3 ? 0.65 : 1}" fill="#fff"/>`;
      const g = group(back, stars);
      S.stars = Array.from(g.children).filter((_, i) => i % 4 === 0);
      if (!hidden) group(back, `<circle cx="${f(sunX)}" cy="${f(sunY)}" r="46" fill="#cdd6ff" opacity=".09"/><circle cx="${f(sunX)}" cy="${f(sunY)}" r="27" fill="#cdd6ff" opacity=".12"/><circle cx="${f(sunX)}" cy="${f(sunY)}" r="15" fill="#f4f0dc"/><circle cx="${f(sunX - 4)}" cy="${f(sunY - 3)}" r="3.2" fill="#ddd8c2"/><circle cx="${f(sunX + 5)}" cy="${f(sunY + 4)}" r="2.2" fill="#ddd8c2"/><circle cx="${f(sunX + 3)}" cy="${f(sunY - 7)}" r="1.5" fill="#ddd8c2"/>`);
    } else if (!hidden) group(back, `<circle cx="${f(sunX)}" cy="${f(sunY)}" r="92" fill="url(#sunG)"/><circle cx="${f(sunX)}" cy="${f(sunY)}" r="17" fill="${part === 'gun' ? '#fff6cc' : '#ffcf86'}"/>`);

    const cloudN = Math.round((['bulut', 'yagmur', 'firtina', 'kar'].includes(wx) ? 9 : 4) * Math.max(1, cw / 520));
    const cloudFill = wx === 'yagmur' || wx === 'firtina' ? '#8b93a6' : night ? '#4b5483' : part === 'aksam' ? '#f3b49a' : '#ffffff';
    for (let i = 0; i < cloudN; i++) {
      const s = 0.65 + rand(i * 5, 0.75), cy = Math.max(vy + 18, stageTop - 30) + rand(i * 23, season === 'kis' ? 80 : 100);
      const g = group(back, [[0, 0, 36, 10], [-20, 3, 24, 7], [22, 2, 26, 8], [-4, -7, 21, 10], [14, -6, 17, 9]].map(([dx, dy, rx, ry]) => `<ellipse cx="${f(dx * s)}" cy="${f(dy * s)}" rx="${f(rx * s)}" ry="${f(ry * s)}" fill="${cloudFill}" opacity="${night ? 0.34 : 0.46}"/>`).join(''));
      S.clouds.push({ g, x: cx + (i / cloudN) * (cw + 160) + rand(i * 41, 50), y: Math.min(cy, 150), v: 2 + rand(i * 13, 4) });
      g.setAttribute('transform', `translate(${f(S.clouds[S.clouds.length - 1].x)} ${f(S.clouds[S.clouds.length - 1].y)})`);
    }
  }

  let uidN = 0;
  /* Dekorlara verilen çizim araçları */
  function dekorApi(sky, sunX) {
    return {
      back: S.L.back, fg: S.L.fg, over: S.L.over, view: S.view, cover: S.cover, season: S.season, part: S.part, wx: S.wx, L: LAND[S.season], sky, hour: S.hour, sunX,
      yarim: !!(S.forced && S.forced.yarim),
      g: (parent, html, cls) => group(parent, html, cls),
      strip: (parent, factor, html) => strip(parent, factor, html),
      skyBase: () => drawSky(S.L.back, sky, sunX),
      uid: (p) => `${p}${++uidN}`,
      tick: (fn) => { S.ticks.push(fn); fn(S.time, 0, 0); },
    };
  }

  function buildScenery() {
    const { y: vy, h: vh } = S.view;
    const half = Math.max(MX - S.view.x, S.view.x + S.view.w - MX) + 6;
    S.cover = { x: MX - half, y: S.view.y, w: half * 2, h: S.view.h };
    const { x: cx, w: cw } = S.cover;
    const season = S.season, part = S.part, wx = S.wx, L = LAND[season], night = part === 'gece';
    const sky = part === 'gun' ? SKY.gun[season] : SKY[part];
    const back = S.L.back, fg = S.L.fg, over = S.L.over;
    back.innerHTML = ''; fg.innerHTML = ''; over.innerHTML = '';
    S.layers = []; S.clouds = []; S.stars = []; S.ticks = []; S.indoor = false;
    const bottom = vy + vh;

    S.L.defs.innerHTML = `<linearGradient id="skyG" gradientUnits="userSpaceOnUse" x1="0" y1="${f(Math.max(vy, -150))}" x2="0" y2="228"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".58" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient>
      <linearGradient id="camG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient>
      <linearGradient id="deepG" gradientUnits="userSpaceOnUse" x1="0" y1="276" x2="0" y2="${f(Math.max(330, Math.min(bottom, 470)))}"><stop offset="0" stop-color="${L.ground}"/><stop offset="1" stop-color="${L.deep}"/></linearGradient>
      <radialGradient id="lampG"><stop offset="0" stop-color="#ffe3a0" stop-opacity=".8"/><stop offset=".5" stop-color="#ffd27a" stop-opacity=".22"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
      <radialGradient id="sunG"><stop offset="0" stop-color="#fff4cf" stop-opacity=".9"/><stop offset=".35" stop-color="#ffdf9a" stop-opacity=".35"/><stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/></radialGradient>
      <linearGradient id="hazeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[2]}" stop-opacity="0"/><stop offset="1" stop-color="${sky[2]}" stop-opacity=".75"/></linearGradient>`;

    /* güneş / ay görünen sahne alanının sağ üstünde (aynalı görünümde de ekranda sağda kalır) */
    const sunOffset = Math.min(118, S.view.stageHalf * 0.64);
    const sunX = S.mirror ? MX - sunOffset : MX + sunOffset;
    S.sunX = sunX;
    const dekor = window.AnahtarDekor;
    let special = null;
    if (S.shot === 'front' || S.shot === 'back') special = dekor.persp(dekorApi(sky, sunX), dekor.PERSP.includes(S.set) ? S.set : 'park', S.shot === 'front' ? 1 : -1);
    else if (S.set !== 'park') special = dekor.build(S.set, dekorApi(sky, sunX));
    if (special) {
      S.indoor = !!special.indoor;
      finishScenery(sky, L, bottom);
      return;
    }
    drawSky(back, sky, sunX);

    const cityColor = night ? '#141a3c' : part === 'aksam' ? '#5d4766' : part === 'safak' ? '#7d7396' : shade(sky[1], -0.24);
    strip(back, 0.05, skyline(cityColor, night || part === 'aksam'));
    group(back, `<rect x="${f(cx - 2)}" y="170" width="${f(cw + 4)}" height="56" fill="url(#hazeG)" opacity=".5"/>`);
    const hill = (y0, a, fill) => `<path d="M0 ${y0}C50 ${y0 - a} 100 ${y0 - a} 150 ${y0 - a * 0.4}S250 ${y0 + a * 0.1} 300 ${y0 - a * 0.5}S400 ${y0 - a * 1.1} 450 ${y0 - a * 0.6}S550 ${y0 + a * 0.2} 600 ${y0}V268H0Z" fill="${fill}"/>`;
    strip(back, 0.11, hill(222, 22, L.far));
    strip(back, 0.3, [26, 104, 168, 246, 338, 404, 486, 552].map((x, i) => tree(season, L, x, 236, 0.68 + ((i * 37) % 5) / 14, i)).join(''));
    let tufts = '';
    for (let x = 6; x < 600; x += 13) tufts += `M${x} ${f(243 + rand(x, 6))}l2.4-${f(4 + rand(x * 3, 4))}l2 ${f(4 + rand(x * 3, 4))}`;
    strip(back, 0.52, hill(244, 12, L.near) + `<path d="${tufts}" stroke="${shade(L.near, season === 'kis' ? 0.5 : -0.22)}" stroke-width="1.4" fill="none"/>`);

    group(back, `<rect x="${f(cx - 2)}" y="251" width="${f(cw + 4)}" height="26" fill="${L.ground}"/><rect x="${f(cx - 2)}" y="276" width="${f(cw + 4)}" height="${f(Math.max(0, bottom - 274))}" fill="url(#deepG)"/>
      <rect x="${f(cx - 2)}" y="254.5" width="${f(cw + 4)}" height="19" fill="${L.path}"/><rect x="${f(cx - 2)}" y="253.5" width="${f(cw + 4)}" height="1.6" fill="${shade(L.path, -0.3)}"/><rect x="${f(cx - 2)}" y="273.5" width="${f(cw + 4)}" height="2.2" fill="${shade(L.path, -0.38)}"/>`);
    /* Arnavut kaldırımı */
    let stones = '';
    for (let row = 0; row < 3; row++) for (let x = 0; x < 600; x += 20) {
      const sx = x + (row % 2) * 10, w = 17 - rand(x + row * 7, 3);
      stones += `<rect x="${f(sx)}" y="${f(256 + row * 5.9)}" width="${f(w)}" height="4.6" rx="2" fill="${shade(L.path, (rand(x * 3 + row, 20) - 11) / 100)}"/>`;
    }
    /* yola düşen yapraklar / çiçekler */
    if (season !== 'kis') for (let x = 9; x < 600; x += season === 'sonbahar' ? 14 : 47) {
      const c = L.leaves[(x >> 2) % L.leaves.length];
      stones += `<path d="M${x} ${f(258 + rand(x, 36))}q4-3.6 8-1.2q-3.6 4-8 1.2Z" fill="${c}" opacity=".92"/>`;
    }
    strip(back, 1, stones);
    /* sokak lambaları */
    const lit = night || part === 'aksam' || part === 'safak';
    strip(back, 0.72, [88, 408].map((x) => `${lit ? `<circle cx="${x}" cy="150" r="46" fill="url(#lampG)"/><ellipse cx="${x}" cy="253" rx="34" ry="5" fill="#ffd98a" opacity=".16"/>` : ''}
      <path d="M${x - 1.7} 254L${x - 1.1} 162h2.2L${x + 1.7} 254Z" fill="#25241f"/><path d="M${x - 5} 254h10l-2-8h-6Z" fill="#25241f"/>
      <path d="M${x - 7} 144L${x + 7} 144L${x + 4.4} 161h-8.8Z" fill="${lit ? '#ffe7a6' : '#c9d6d8'}" stroke="#25241f" stroke-width="1.6"/><path d="M${x - 9} 144L${x} 135L${x + 9} 144Z" fill="#25241f"/><circle cx="${x}" cy="134" r="1.8" fill="#25241f"/>`).join(''));

    /* ön plan: yakın çalılar ve otlar */
    let near = '';
    for (const [x, s] of [[46, 0.6], [236, 0.4], [381, 0.66], [534, 0.46]]) {
      const base = 304;
      let blades = '';
      for (let i = -7; i <= 7; i++) blades += `M${f(x + i * 3.2 * s)} ${base + 6}q${f(i * 0.9 * s)} ${f(-12 * s)} ${f(i * 2.6 * s)} ${f(-(21 - Math.abs(i) * 1.7) * s)}`;
      near += `<path d="${blades}" stroke="${shade(L.deep, season === 'kis' ? 0.35 : -0.12)}" stroke-width="${f(2.2 * s)}" fill="none" stroke-linecap="round"/><ellipse cx="${x}" cy="${base + 5}" rx="${f(30 * s)}" ry="${f(7 * s)}" fill="${shade(L.deep, season === 'kis' ? 0.3 : -0.2)}"/>`;
    }
    strip(fg, 1.35, `<g opacity=".8">${near}</g>`);

    finishScenery(sky, L, bottom);
  }
  function finishScenery(sky, L, bottom) {
    const { y: vy, h: vh } = S.view, { x: cx, w: cw } = S.cover, part = S.part, night = part === 'gece', over = S.L.over;
    const tint = !S.indoor && { bulut: ['#7f8799', 0.15], sis: ['#eef0ec', 0.4], yagmur: ['#3c4658', 0.26], kar: ['#eef3f8', 0.1], firtina: ['#232a38', 0.36] }[S.wx];
    if (tint) group(over, `<rect x="${f(cx - 2)}" y="${f(vy - 2)}" width="${f(cw + 4)}" height="${f(vh + 4)}" fill="${tint[0]}" opacity="${tint[1]}"/>`);
    if (night) group(over, `<rect x="${f(cx - 2)}" y="${f(vy - 2)}" width="${f(cw + 4)}" height="${f(vh + 4)}" fill="#0a1034" opacity="${S.indoor ? 0.14 : 0.1}"/>`);
    S.L.dim.innerHTML = !S.indoor && NIGHT_DIM[part] ? `<rect x="${f(cx - 2)}" y="224" width="${f(cw + 4)}" height="${f(Math.max(0, bottom - 222))}" fill="#0a0f2e" opacity="${NIGHT_DIM[part] * 0.62}"/>` : '';
    if (S.mirror) { unmirrorText(S.L.back); unmirrorText(S.L.fg); }
    scrollLayers();
    resetParticles();
    paintHost(sky, L);
  }

  /** Sayfanın geri kalanı sahnenin renklerine uyar (açılışta ve üst şeritte). */
  function paintHost(sky, L) {
    const host = S.host;
    if (!host) return;
    host.dataset.part = S.part;
    host.dataset.season = S.season;
    host.style.setProperty('--sky-top', sky[0]);
    host.style.setProperty('--ground-deep', L.deep);
  }

  function scrollLayers() {
    for (const l of S.layers) l.g.setAttribute('transform', `translate(${f(-((S.scroll * l.factor) % 600))} 0)`);
  }

  /* ======================================================================
     UÇUŞANLAR: yaprak, kar, yağmur, taç yaprak, polen, ateş böceği
     ====================================================================== */
  function particleKinds() {
    if (S.indoor) return [];
    const wet = S.wx === 'yagmur' || S.wx === 'firtina';
    if (wet) return [['rain', 90]];
    if (S.forced) {
      if (S.wx === 'kar') return [['snow', 60]];
      if (S.season === 'sonbahar') return [['leaf', 14]];
      if (S.season === 'ilkbahar') return [['petal', 12]];
      if (S.season === 'yaz') return S.part === 'gece' ? [['firefly', 14]] : [['seed', 8]];
      return [];
    }
    if (S.wx === 'kar' || S.season === 'kis') return [['snow', 60]];
    if (S.season === 'sonbahar') return [['leaf', 24]];
    if (S.season === 'ilkbahar') return [['petal', 22]];
    return S.part === 'gece' || S.part === 'aksam' ? [['firefly', 16]] : [['seed', 10]];
  }
  function makeParticle(kind, i) {
    const L = LAND[S.season];
    let el;
    if (kind === 'rain') el = mk('path', { d: 'M0 0l-3.4 13', stroke: '#e2ecf8', 'stroke-width': '1', opacity: '.65' }, S.L.ptcl);
    else if (kind === 'snow') el = mk('circle', { r: String(0.9 + (i % 4) * 0.55), fill: '#fff', opacity: '.92' }, S.L.ptcl);
    else if (kind === 'seed') el = mk('circle', { r: '1.2', fill: '#fffbe6', opacity: '.85' }, S.L.ptcl);
    else if (kind === 'firefly') { el = mk('g', {}, S.L.ptcl); el.innerHTML = '<circle r="5" fill="#e9ff8a" opacity=".18"/><circle r="1.5" fill="#f6ffbd"/>'; }
    else el = mk('path', { d: kind === 'leaf' ? 'M-6 0C-3-4.6 3-5 7 0C3 4 -3 4.2-6 0ZM-6 0h-2.6' : 'M-4 0C-2-3 2-3.4 4 0C2 2.8-2 3-4 0Z', fill: kind === 'leaf' ? L.leaves[i % L.leaves.length] : (i % 2 ? '#f6c5d2' : '#fff2f5'), stroke: kind === 'leaf' ? '#7a4020' : 'none', 'stroke-width': '.5' }, S.L.ptcl);
    const p = { el, kind, x: 0, y: 0, rot: rand(i * 7, 360), vr: rand(i * 13, 200) - 100, ph: rand(i * 5, 6.3), sc: 0.55 + rand(i * 19, 0.75) };
    placeParticle(p, true);
    return p;
  }
  function placeParticle(p, anywhere) {
    const v = S.view;
    p.x = S.cover.x + Math.random() * (S.cover.w + 90);
    p.y = anywhere ? v.y + Math.random() * (GY - v.y) : v.y - 14 - Math.random() * 30;
    if (p.kind === 'firefly') p.y = 150 + Math.random() * 105;
  }
  function resetParticles() {
    S.L.ptcl.innerHTML = ''; S.parts = [];
    const spread = Math.min(2.4, Math.max(0.7, (S.view.w * (GY - S.view.y)) / (520 * 270)));
    for (const [kind, n] of particleKinds()) {
      const count = kind === 'firefly' ? n : Math.round(n * spread);
      for (let i = 0; i < count; i++) S.parts.push(makeParticle(kind, i));
    }
    S.extraRain = 0;
  }
  function addRain(on) {
    if (on && !S.extraRain && S.wx !== 'yagmur' && S.wx !== 'firtina') {
      S.extraRain = 1;
      for (let i = 0; i < 80; i++) { const p = makeParticle('rain', i); p.extra = true; S.parts.push(p); }
    } else if (!on && S.extraRain) {
      S.extraRain = 0;
      S.parts = S.parts.filter((p) => { if (p.extra) p.el.remove(); return !p.extra; });
    }
  }
  function updateParticles(dt, drift) {
    const t = S.time, v = S.view;
    for (const p of S.parts) {
      if (p.kind === 'rain') { p.x -= (95 * dt) + drift * 0.3; p.y += 360 * dt; }
      else if (p.kind === 'snow') { p.x += (Math.sin(t * 1.4 + p.ph) * 12 - 14) * dt - drift * 0.22; p.y += (20 + p.sc * 20) * dt; }
      else if (p.kind === 'leaf' || p.kind === 'petal') { p.x += (Math.sin(t * 1.8 + p.ph) * 30 - 32) * dt - drift * 0.28; p.y += (20 + p.sc * 20 + Math.cos(t * 2.3 + p.ph) * 12) * dt; p.rot += p.vr * dt * 1.5; }
      else if (p.kind === 'seed') { p.x += -13 * dt - drift * 0.18; p.y += (Math.sin(t + p.ph) * 9 + 5) * dt; }
      else { p.x += Math.sin(t * 0.9 + p.ph * 3) * 17 * dt - drift * 0.5; p.y += Math.cos(t * 1.3 + p.ph) * 13 * dt; }
      if (p.x < S.cover.x - 24) p.x += S.cover.w + 48;
      if (p.y > (p.kind === 'rain' || p.kind === 'snow' ? 262 + p.sc * 18 : 260 + p.sc * 24)) placeParticle(p, false);
      if (p.kind === 'firefly') {
        p.el.setAttribute('transform', `translate(${f(p.x)} ${f(p.y)})`);
        p.el.setAttribute('opacity', f(Math.max(0, Math.sin(t * 2.1 + p.ph * 4))));
      } else if (p.kind === 'leaf' || p.kind === 'petal') p.el.setAttribute('transform', `translate(${f(p.x)} ${f(p.y)}) rotate(${f(p.rot)}) scale(${f(p.sc)} ${f(p.sc * Math.cos(t * 3 + p.ph))})`);
      else p.el.setAttribute('transform', `translate(${f(p.x)} ${f(p.y)})`);
    }
  }

  /* Adım izleri ve savrulanlar */
  function addFx(html, x, y, o) {
    const g = group(S.L.fx, html);
    S.fx.push({ g, x, y, vx: 0, vy: 0, g2: 0, rot: 0, vr: 0, life: 1, age: 0, ground: false, ...o });
  }
  function footfall() {
    if (window.AnahtarDoga) window.AnahtarDoga.adim(); // izleme penceresinde ses açıksa adım sesi
    const x = MX + 13;
    if (S.season === 'kis') { addFx('<ellipse rx="6" ry="1.5" fill="#8fa3b8" opacity=".75"/>', x - 5, 265.4, { life: 4.5, ground: true }); for (let i = 0; i < 3; i++) addFx('<circle r="1.3" fill="#fff"/>', x, 262, { vx: -18 + i * 15, vy: -22 - i * 8, g2: 90, life: 0.55 }); }
    else if (S.wx === 'yagmur' || S.wx === 'firtina' || S.extraRain) { addFx('<ellipse rx="7" ry="1.6" fill="none" stroke="#dbe8f6" stroke-width=".8"/>', x, 265, { life: 0.5, ground: true, grow: 2.4 }); }
    else if (S.season === 'sonbahar') { const c = LAND.sonbahar.leaves; for (let i = 0; i < 3; i++) addFx(`<path d="M-4 0q4-4 8 0q-4 4-8 0Z" fill="${c[(i + (S.time | 0)) % c.length]}"/>`, x - 4 + i * 5, 262, { vx: -52 + i * 22, vy: -38 - i * 16, g2: 130, vr: 280 - i * 150, life: 0.75 }); }
    else for (let i = 0; i < 3; i++) addFx(`<circle r="${2 + i}" fill="${shade(LAND[S.season].path, 0.2)}" opacity=".55"/>`, x - 6 + i * 4, 262.5, { vx: -34 + i * 10, vy: -8 - i * 3, life: 0.6, grow: 1.2 });
  }
  function burst(x, y, colors, n, power = 1) {
    for (let i = 0; i < n; i++) addFx(`<path d="M-5 0q5-5 10 0q-5 5-10 0Z" fill="${colors[i % colors.length]}"/>`, x + rand(i * 3, 20) - 10, y, { vx: (rand(i * 7 + 1, 110) - 30) * power, vy: -(40 + rand(i * 11, 90)) * power, g2: 120, vr: rand(i * 5, 500) - 250, life: 1.1 + rand(i, 0.6) });
  }
  function updateFx(dt, drift) {
    S.fx = S.fx.filter((p) => {
      p.age += dt;
      if (p.age >= p.life) { p.g.remove(); return false; }
      p.vy += p.g2 * dt; p.x += p.vx * dt - drift; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (!p.ground && p.y > 266) { p.y = 266; p.vx *= 0.9; p.vy = 0; p.vr = 0; }
      const u = p.age / p.life, sc = p.grow ? 1 + u * p.grow : 1;
      p.g.setAttribute('transform', `translate(${f(p.x)} ${f(p.y)}) rotate(${f(p.rot)}) scale(${f(sc)})`);
      p.g.setAttribute('opacity', f(u > 0.65 ? (1 - u) / 0.35 : 1));
      return true;
    });
  }

  /* ======================================================================
     KONUŞMA BALONLARI (sahnenin içinde)
     ====================================================================== */
  function say(getX, y, text, actor, secs = 3.2) {
    if (!S.svg) return;
    S.L.bubbles.querySelectorAll('.bubble').forEach((b) => b.remove());
    let x = typeof getX === 'function' ? getX() : getX;
    if (S.mirror) x = 2 * MX - x;
    const lines = [text];
    if (text.length > 30) {
      const mid = text.length / 2, cut = [...text.matchAll(/ /g)].map((m) => m.index).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0];
      if (cut) lines.splice(0, 1, text.slice(0, cut), text.slice(cut + 1));
    }
    const w = Math.max(50, Math.max(...lines.map((l) => l.length)) * 5.6 + 20), bh = lines.length > 1 ? 34 : 22, v = S.view;
    const right = S.compact ? v.x + v.w - 5 : Math.min(v.x + v.w - 5, MX + v.stageHalf + 4);
    const left = Math.min(right - w, Math.max(v.x + 5, x - w / 2));
    const top = Math.max(S.compact ? v.stageTop + 4 : Math.max(v.y + 4, v.stageTop - 6), y + 0 - bh); // balon üstteki başlığa ve durum çubuğuna girmez
    const tip = Math.min(left + w - 10, Math.max(left + 10, x));
    const g = group(S.L.bubbles, `<g class="bubble-in"><path d="M${f(tip - 5)} ${f(top + bh - 1)}L${f(tip)} ${f(top + bh + 8)}L${f(tip + 5)} ${f(top + bh - 1)}Z" fill="#fffaf0"/><rect x="${f(left)}" y="${f(top)}" width="${f(w)}" height="${bh}" rx="11" fill="#fffaf0"/></g>`, 'bubble');
    lines.forEach((l, i) => {
      const label = mk('text', { x: f(left + w / 2), y: f(top + 14.8 + i * 12.4), 'text-anchor': 'middle', class: 'btext' }, g.firstChild);
      label.textContent = l;
    });
    if (actor) actor.talking = Math.min(secs, 1.4 + text.length * 0.04);
    later(secs, () => g.classList.add('out'));
    later(secs + 0.5, () => g.remove());
  }

  /* Elde tutulanlar, oturma yerleri, bölüm eşyaları ve insanlar esyalar.js dosyasında */
  const { HELD, ARM_HOLD, SEATS, SITTING, SEAT_FOR, CAST, PROPS, vendorLook, warriorLook } = window.AnahtarEsya;
  const sitting = (p) => SITTING.includes(p);
  function holdItem(h, name) {
    if (!name || !HELD[name]) { h.hold(null); return; }
    /* sola dönük taşınan bayrakta da ay-yıldız doğru yönde görünür */
    const flip = name === 'flag' && ((h.dir < 0) !== S.mirror);
    h.hold(name + (flip ? '~' : ''), flip ? `<g transform="scale(-1 1)">${HELD[name]}</g>` : HELD[name]);
  }
  /* ======================================================================
     SAHNE NESNELERİ
     ====================================================================== */
  const glow = (x, y, r) => (S.part === 'gece' || S.part === 'aksam' || S.part === 'safak' ? `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#lampG)"/>` : '');
  const bench = () => `${glow(256, 150, 48)}<g>
    <path d="M262 236L257 196M276 236L271 196" stroke="#6a4028" stroke-width="4" stroke-linecap="round"/>
    <path d="M254 198h22M255.5 208h22M257 218h22" stroke="#9a6440" stroke-width="6.4" stroke-linecap="round"/>
    <rect x="262" y="234" width="78" height="6.4" rx="2.4" fill="#9a6440"/><rect x="262" y="238.4" width="78" height="2.4" fill="#6a4028"/>
    <path d="M268 240L265 263M280 240v23M326 240v23M336 240L340 263" stroke="#26251f" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M334 235q10-3 9-14q-1-6-9-4" stroke="#26251f" stroke-width="2.6" fill="none"/></g>`;
  const cartWheel = (x) => `<circle cx="${x}" cy="252" r="11" fill="none" stroke="#3a2a1e" stroke-width="3"/><path d="M${x - 11} 252h22M${x} 241v22M${x - 8} 244l16 16M${x - 8} 260l16-16" stroke="#3a2a1e" stroke-width="1"/><circle cx="${x}" cy="252" r="2.6" fill="#c79b45"/>`;

  function cart(kind) {
    const night = S.part === 'gece' || S.part === 'aksam';
    if (kind === 'simit') {
      let rings = '';
      for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) rings += `<ellipse cx="${359 + i * 10 + r * 5}" cy="${208 - r * 5.6}" rx="5.2" ry="3.4" fill="none" stroke="#b0661f" stroke-width="2.8"/>`;
      return { look: vendorLook('#7b3f30', '#e8e0cc', '#2f3a4f'), html: `${night ? glow(384, 190, 60) : ''}<path d="M346 158h82l-6-16h-70Z" fill="#a8322d"/><path d="M356 142l-4 16M372 142l-2 16M388 142l1 16M404 142l3 16M418 142l6 16" stroke="#f4ead2" stroke-width="5"/>
        <path d="M352 158V214M422 158V214" stroke="#8a6a3a" stroke-width="2.4"/><rect x="350" y="170" width="74" height="42" fill="#dfeef2" opacity=".28" stroke="#c79b45" stroke-width="2"/>${rings}
        <rect x="346" y="212" width="82" height="30" rx="4" fill="#c0392b"/><rect x="346" y="212" width="82" height="6" fill="#e8c26a"/><text x="387" y="233" text-anchor="middle" class="tabela">SİMİT</text>${cartWheel(362)}${cartWheel(412)}` };
    }
    if (kind === 'kestane') {
      let nuts = '';
      for (let i = 0; i < 16; i++) nuts += `<circle cx="${357 + (i % 8) * 8 + (i > 7 ? 4 : 0)}" cy="${i > 7 ? 205 : 211}" r="3.8" fill="${i % 3 ? '#6e3a1c' : '#8a4a22'}"/><path d="M${355 + (i % 8) * 8 + (i > 7 ? 4 : 0)} ${i > 7 ? 204 : 210}h4" stroke="#e8b96a" stroke-width=".9"/>`;
      return { look: vendorLook('#4d5a3c', '#8a6a4c', '#33302a'), smoke: [392, 196], html: `${glow(386, 222, 58)}<rect x="348" y="214" width="78" height="28" rx="4" fill="#33312b"/><rect x="348" y="214" width="78" height="5" fill="#a97c38"/><path d="M360 232h18M386 232h28" stroke="#ff9a3c" stroke-width="3.4" stroke-linecap="round" class="kor"/>${nuts}
        <path d="M420 214V186h8v28" fill="#23221d"/><text x="386" y="228" text-anchor="middle" class="tabela">KESTANE</text>${cartWheel(364)}${cartWheel(410)}` };
    }
    return { look: vendorLook('#f1ead8', '#a8322d', '#a8322d'), html: `${night ? glow(386, 190, 60) : ''}<path d="M386 150V214" stroke="#8a6a3a" stroke-width="3"/><path d="M340 160C350 132 422 132 432 160Z" fill="#a8322d"/><path d="M363 160C368 142 378 136 386 135C394 136 404 142 409 160Z" fill="#f6efdd"/><path d="M340 160q7.6 7 15.2 0t15.4 0t15.4 0t15.4 0t15.4 0t15.2 0" fill="#c94b3f"/>
      <rect x="348" y="212" width="78" height="30" rx="5" fill="#f4ead2" stroke="#a8322d" stroke-width="2"/><path d="M356 212c0-9 14-9 14 0M376 212c0-9 14-9 14 0M396 212c0-9 14-9 14 0" fill="#e9c27a"/><text x="387" y="232" text-anchor="middle" class="tabela koyu">DONDURMA</text>${cartWheel(364)}${cartWheel(410)}` };
  }

  /* Aynalı (sola yürüyüş) görünümde tabela yazıları tersten görünmesin */
  function unmirrorText(g) {
    g.querySelectorAll('text').forEach((t) => { const x = Number(t.getAttribute('x')) || 0; t.setAttribute('transform', `translate(${2 * x} 0) scale(-1 1)`); });
  }

  /** Bir etkinliğin kurulumu. Dönen nesne: prop konumuyla birlikte kayan her şey. */
  function makeProp(dist) {
    const P = { off: dist, state: 'approach', back: group(S.L.propsBack), front: group(S.L.propsFront), actors: [], tickers: [], statics: [], animals: [], alpha: 0 };
    P.add = (html, front) => { const g = group(front ? P.front : P.back, html); if (S.mirror) unmirrorText(g); P.statics.push(g); return g; };
    P.animal = (kind, o = {}) => { const a = window.AnahtarHayvan.make(kind, o.front ? P.front : P.back, o); if (a) P.animals.push(a); return a; };
    /** Sahne nesnesiyle birlikte kayan karakter. rx: sahnedeki yeri; kendi yürüyüşü varsa rx değişir. */
    P.human = (look, rx, o = {}) => {
      const h = o.onden ? window.AnahtarOnyuz.Walker(o.front ? P.front : P.back, { ...look, rim: RIM[S.part] }, S.shot === 'back') : K.Human(o.front ? P.front : P.back, { ...look, rim: RIM[S.part] });
      const a = { h, rx, goal: null, speed: 40, dir: -1, ...o };
      h.dir = a.dir;
      P.actors.push(a);
      return a;
    };
    P.beast = (kind, rx, o = {}) => {
      const b = K.Beast(o.back ? P.back : P.front, kind);
      const a = { b, rx, goal: null, speed: 52, dir: -1, gait: 'walk', ...o };
      b.dir = a.dir; b.y = o.y || 266;
      P.actors.push(a);
      return a;
    };
    P.remove = () => { P.back.remove(); P.front.remove(); };
    return P;
  }

  const pick = (list) => list[(S.loopIdx + S.hour) % list.length];
  const heroX = () => S.hero.x + 8 * (S.hero.dir || 1);
  const frontShot = () => S.shot === 'front' || S.shot === 'back';
  /* balonun alt kenarı başın hemen üstünde: ayakta, otururken ve önden yürürken */
  const headY = (h, p, onden) => GY - (onden ? 146 : sitting(p) ? 112 : 136) * h.scale;
  const heroSay = (text, secs) => say(heroX, headY(S.hero, S.hero.pose, frontShot()), text, S.hero, secs);
  const greet = () => { const h = S.hour; return h < 5 ? 'İyi geceler!' : h < 11 ? 'Günaydın!' : h < 18 ? 'İyi günler!' : 'İyi akşamlar!'; };
  function pose(name, held) { S.hero.pose = name; holdItem(S.hero, held); }
  const sitBench = (P) => { P.add(bench()); };

  const benchScene = (poseName, held, lines) => (P) => {
    sitBench(P);
    return { start() { pose(poseName, held); lines.forEach(([at, text]) => later(at, () => heroSay(text))); } };
  };

  function cartScene(kind, item, vendorLine, heroLine, endLine) {
    return (P) => {
      const c = cart(kind);
      const v = P.human(c.look, 428);
      P.add(c.html);
      if (c.smoke) {
        let acc = 0;
        P.tickers.push((dt) => { acc += dt; if (acc > 0.42) { acc = 0; addFx('<circle r="4" fill="#f2efe8" opacity=".5"/>', c.smoke[0] + 32 + P.off, c.smoke[1] - 12, { vx: -9, vy: -24, life: 2.1, grow: 2.2, ground: true }); } });
      }
      return {
        start() {
          pose('offer'); v.h.pose = 'wave';
          later(0.4, () => say(() => 400, 124, vendorLine, v.h));
          later(3.8, () => { v.h.pose = 'offer'; heroSay(heroLine); });
          later(8.5, () => { pose('eat', item); v.h.pose = 'stand'; });
          later(15, () => heroSay(endLine));
          later(23, () => { v.h.pose = 'wave'; say(() => 400, 124, 'Yine bekleriz, yolun açık olsun!', v.h); });
          later(27, () => { v.h.pose = 'stand'; });
        },
        stop() { S.hero.hold(null); },
      };
    };
  }

  const ACTS = {
    read: benchScene('read', 'book', [[9, 'Her sayfa, açılmamış bir kapı gibi…'], [24, 'Bir satır daha; gece uzun.']]),
    stars: benchScene('stars', null, [[2, 'Gökyüzü, ışıktan harflerle yazılmış.'], [19, 'Bir yıldız kaydı… dileğim bende saklı.']]),
    sleepy: benchScene('sleepy', null, [[2, 'Yorgunluk, yumuşak bir yorgan gibi…']]),
    cay: benchScene('tea', 'tea', [[3, 'Tavşankanı çay; günün özeti bir bardakta.'], [20, 'Buharı bile bir türkü söylüyor.']]),
    kus: (P) => {
      sitBench(P);
      const birds = [];
      for (let i = 0; i < 6; i++) {
        const g = P.add('', true);
        g.innerHTML = `<ellipse cx="0" cy="-6" rx="7" ry="4.4" fill="${i % 3 ? '#8b93a3' : '#d8dbe0'}"/><path d="M5-5l7 3l-7 2Z" fill="#555c6b"/><path class="kanat" d="M-1-8Q4-12 8-5Q3-5-1-8Z" fill="#5e6575"/><g class="bas"><circle cx="-6" cy="-9" r="3.1" fill="#6c7486"/><path d="M-8.6-9l-3.4 1.2l3.2 1Z" fill="#d79a3c"/><circle cx="-6.8" cy="-9.8" r=".7" fill="#171310"/></g><path d="M-2-2v3M2-2v3" stroke="#c9705a" stroke-width="1"/>`;
        birds.push({ g, x: 362 + i * 17 + (i % 2) * 6, y: 263 + (i % 3) * 2.4, ph: i * 1.7, fly: 0 });
      }
      let flying = false;
      P.tickers.push((dt) => {
        for (const b of birds) {
          if (flying) b.fly += dt;
          const head = b.g.querySelector('.bas');
          head.setAttribute('transform', `translate(0 ${f(!flying && Math.sin(S.time * 5 + b.ph) > 0.45 ? 4.2 : 0)})`);
          const wing = b.g.querySelector('.kanat');
          wing.setAttribute('transform', flying ? `rotate(${f(Math.sin(S.time * 26 + b.ph) * 55)} -1 -8)` : '');
          b.g.setAttribute('transform', `translate(${f(b.x + P.off + b.fly * b.fly * 34 + b.fly * 20 + Math.sin(S.time * 0.8 + b.ph) * 4)} ${f(b.y - b.fly * (46 + b.ph * 12))}) scale(${flying ? -1 : 1} 1)`);
        }
      });
      return {
        start() { pose('feed', 'crumbs'); later(2, () => heroSay('Buyurun dostlar, sofra sizin.')); for (let i = 0; i < 20; i++) later(1 + i * 1.5, () => addFx('<circle r="1.1" fill="#e2c07e"/><circle cx="4" cy="2" r=".9" fill="#e2c07e"/>', S.hero.hand.x + 4, S.hero.hand.y, { vx: 52 + (i % 4) * 12, vy: -44, g2: 160, life: 1.4 })); },
        stop() { flying = true; S.hero.hold(null); },
      };
    },
    window: (P) => {
      const night = S.part === 'gece' || S.part === 'aksam';
      const shop = S.forced ? 'SAHAF' : pick(['KİTABEVİ', 'SAHAF', 'KIRTASİYE']);
      P.add(`${night ? glow(381, 186, 92) : ''}<path d="M330 258V122h124v136Z" fill="#b9a183"/><path d="M322 126L392 94L462 126Z" fill="#7d3f2c"/><path d="M330 126h124" stroke="#5e2f21" stroke-width="4"/>
        <rect x="344" y="130" width="96" height="15" rx="3" fill="#2f3a2c"/><text x="392" y="141.4" text-anchor="middle" class="tabela">${shop}</text>
        <rect x="342" y="156" width="62" height="66" rx="3" fill="#5a3c28"/><rect x="346" y="160" width="54" height="58" fill="${night ? '#ffd88c' : '#c6dcec'}"/>
        ${[0, 1].map((r) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${350 + i * 6}" y="${(r ? 206 : 188) - (i % 3) * 2}" width="4.4" height="${(i % 3) * 2 + 10}" fill="${['#a8322d', '#3a5674', '#5d6b4a', '#c88a1e'][(i + r) % 4]}"/>`).join('')).join('')}
        <path d="M346 198.6h54M346 216.6h54" stroke="#5a3c28" stroke-width="2"/><path d="M373 160v58" stroke="#5a3c28" stroke-width="2.4"/>${night ? '' : '<path d="M350 164h18l-14 40h-4Z" fill="#fff" opacity=".35"/>'}
        <path d="M338 150h72l6 10h-84Z" fill="#a8322d"/><path d="M416 258V176q14-14 28 0v82Z" fill="#6a4630"/><circle cx="421" cy="218" r="2" fill="#e6c06a"/><rect x="338" y="222" width="70" height="5" fill="#7d5c42"/>
        <g class="wincat"><ellipse cx="392" cy="212" rx="6.4" ry="6" fill="#26221d"/><circle cx="392" cy="204" r="4.4" fill="#26221d"/><path d="M388.6 201.6l.6-5l3 3.4ZM395.4 201.6l-.6-5l-3 3.4Z" fill="#26221d"/><circle cx="390.4" cy="203.8" r=".8" fill="#e8c04a"/></g>`);
      return { start() { pose('watch'); later(1.8, () => heroSay(night ? 'Camın ardı sıcak, dışarısı masal.' : 'Her kitap, bekleyen bir yolculuk.')); later(18, () => heroSay('Yarın uğrarım, raflar sabretsin.')); } };
    },
    cat: (P) => {
      const fur = pick(['#d98a34', '#8a8f99', '#3a342c']);
      P.add(`<g transform="translate(362 264)"><path class="kuyruk" d="M13-4C28-2 31-19 22-25C23-16 20-9 10-9Z" fill="${fur}"/>
        <path d="M-8 0C-11-14-4-23 5-22C15-21 18-8 15 0Z" fill="${fur}"/><path d="M-8 0C-10-9-7-17-1-19C-3-11-2-5 1 0Z" fill="#f3ead8" opacity=".8"/>
        <path d="M6-18q6 2 8 8M4-13q6 2 7 8" stroke="${shade(fur, -0.3)}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
        <g class="kedibas"><path d="M-15-27L-14-39L-8-33C-5-34-1-34 2-33L7-38L7-26C7-19 2-16-4-16C-11-16-15-20-15-27Z" fill="${fur}"/><path d="M-13.2-36l.4 6l3.4-2.6ZM5.4-35.6l-3.6 2.4l3.4 3.4Z" fill="#e8a8a0"/>
        <path d="M-11-27q2.4-2.6 4.8 0q-2.4 2-4.8 0ZM-1.6-27q2.4-2.6 4.8 0q-2.4 2-4.8 0Z" fill="#cfe06a"/><path d="M-8.6-28.4v2.8M.8-28.4v2.8" stroke="#141008" stroke-width="1.1"/><path d="M-5-23.6l1.2 1.4l1.2-1.4Z" fill="#d87a78"/><path d="M-3.8-22.2q-1 2-3 1.4M-3.8-22.2q1 2 3 1.4" stroke="#3a2a20" stroke-width=".6" fill="none"/>
        <path d="M-7-22l-12-1.6M-7-20.6l-11 2M-.6-22l11-1.6M-.6-20.6l11 2" stroke="#f4eede" stroke-width=".5"/></g>
        <path d="M-6 0v-5M-1 0v-5" stroke="#f3ead8" stroke-width="3.4" stroke-linecap="round"/></g>`, true);
      let petting = false;
      P.tickers.push(() => {
        const tail = P.front.querySelector('.kuyruk'), head = P.front.querySelector('.kedibas');
        tail.setAttribute('transform', `rotate(${f(Math.sin(S.time * (petting ? 4 : 1.6)) * 9)} 12 -5)`);
        head.setAttribute('transform', petting ? `rotate(${f(-8 + Math.sin(S.time * 4) * 5)} -4 -18)` : `rotate(${f(Math.sin(S.time * 0.7) * 4)} -4 -18)`);
      });
      return { start() { pose('crouch'); petting = true; later(0.8, () => heroSay('Merhaba küçük dostum, nasılsın?')); later(4.6, () => say(() => 356, 206, 'Miyav!')); for (let i = 0; i < 10; i++) later(3 + i * 2.9, () => addFx('<text class="kalp">♥</text>', 348 + P.off, 214, { vx: 4, vy: -17, life: 2.2, ground: true })); later(21, () => say(() => 356, 206, 'Mırrr…')); }, stop() { petting = false; } };
    },
    cicek: (P) => {
      let bed = '';
      for (let i = 0; i < 34; i++) {
        const x = 342 + rand(i * 7, 80), h = 8 + rand(i * 13, 20), c = ['#e9617f', '#f2c14e', '#a86fd0', '#f4f0f4', '#e2552f'][i % 5];
        bed += `<g class="dal"><path d="M${f(x)} 265q2-${f(h / 2)} 0-${f(h)}" stroke="#4d7a2e" stroke-width="1.2" fill="none"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${f(x + 2.6 * Math.cos(a / 57.3))}" cy="${f(265 - h + 2.6 * Math.sin(a / 57.3))}" r="2.2" fill="${c}"/>`).join('')}<circle cx="${f(x)}" cy="${f(265 - h)}" r="1.5" fill="#f7d548"/></g>`;
      }
      P.add(`<ellipse cx="384" cy="265" rx="48" ry="5" fill="#3f6a2c"/>${bed}`, true);
      const flies = [0, 1, 2].map((i) => P.add(`<path d="M0 0C-7-8-12-2-5 1C-10 4-5 8 0 2C5 8 10 4 5 1C12-2 7-8 0 0Z" fill="${['#f2a93a', '#7fa8e8', '#f6f0ff'][i]}"/><path d="M0-2v6" stroke="#2a2018" stroke-width="1.2"/>`, true));
      P.tickers.push(() => flies.forEach((g, i) => g.setAttribute('transform', `translate(${f(P.off + 365 + i * 24 + Math.sin(S.time * 1.2 + i * 2) * 24)} ${f(214 - i * 12 + Math.sin(S.time * 2.3 + i) * 13)}) scale(${f(0.35 + Math.abs(Math.sin(S.time * 13 + i)) * 0.65)} 1)`)));
      return { start() { pose('crouch'); later(2, () => heroSay('Toprak, bahara teşekkür ediyor.')); later(14, () => pose('admire', 'flower')); later(17, () => heroSay('Bir çiçek, bin kelimeden güzel.')); }, stop() { S.hero.hold(null); } };
    },
    dog: (P) => {
      const d = P.beast('dog', 374, { dir: -1, y: 266 });
      const ball = P.add('<circle r="3.8" fill="#d0452f"/><path d="M-3.4-1q3.4 2.4 6.8 0" stroke="#f4ead2" stroke-width="1" fill="none"/>', true);
      let on = false, t0 = 0;
      P.tickers.push(() => {
        let bx = 0, by = -999;
        if (on) {
          const u = ((S.time - t0) % 6.4) / 6.4;
          if (u < 0.17) { bx = S.hero.hand.x; by = S.hero.hand.y; d.goal = 368; d.b.pose = u < 0.1 ? 'bark' : 'look'; }
          else if (u < 0.31) { const w = (u - 0.17) / 0.14; bx = S.hero.hand.x + w * 150; by = S.hero.hand.y + (260 - S.hero.hand.y) * w * w - Math.sin(Math.PI * w) * 52; d.goal = 478; d.dir = 1; d.gait = 'run'; d.speed = 118; d.b.pose = 'stand'; }
          else if (u < 0.52) { bx = S.hero.hand.x + 150; by = 260; d.goal = 478; }
          else { d.goal = 368; d.dir = -1; bx = d.b.x - 31; by = 266 - 33; }
        }
        ball.setAttribute('transform', `translate(${f(bx)} ${f(by)})`);
      });
      return { start() { pose('throw'); on = true; t0 = S.time; later(0.4, () => heroSay('Hadi, rüzgârla yarış!', 2.4)); later(4.6, () => say(() => 366, 214, 'Hav hav!', null, 2)); later(17, () => heroSay('Aferin sana, vefalı dostum!')); }, stop() { on = false; d.goal = 520; d.dir = 1; d.gait = 'run'; d.speed = 90; d.b.pose = 'stand'; ball.setAttribute('opacity', '0'); } };
    },
    talk: (P) => {
      const woman = (S.loopIdx + S.hour) % 2 === 0;
      const winter = S.season === 'kis' || S.season === 'sonbahar';
      const look = woman ? { coat: '#6a4fb0', pants: '#2f3a4f', hair: '#4a2c18', longHair: true, skirt: winter ? 36 : 26, scarf: winter ? '#e8a83a' : null, skin: '#e6b693', boots: winter, scale: 0.95 }
        : { coat: '#2f5c5a', pants: '#3a342a', hair: '#8b8680', moustache: true, cap: '#4a3a2a', skirt: winter ? 28 : 12, scarf: winter ? '#a8322d' : null, scale: 1.01 };
      const a = P.human(look, 396 + 90, { goal: 396, speed: 34 });
      const small = { sonbahar: 'Yapraklar mektup gibi dökülüyor.', kis: 'Kar, şehri beyaz bir sayfa yaptı.', ilkbahar: 'Dallar yeni uyanmış, bak!', yaz: 'Güneş bugün süzme bal gibi.' }[S.season];
      const lines = [[0.5, 1, greet()], [4.2, 0, 'Merhaba! Yüzün güneş gibi.'], [8.2, 1, 'Sağ ol; yol insanı güzelleştiriyor.'], [12.4, 0, small], [17, 1, 'Günün tadı yürümekte, değil mi?'], [22, 0, 'Sevdiklerine selam söyle.'], [26.4, 1, 'Gönülden… yolun açık olsun!']];
      return {
        start() {
          pose('talk');
          lines.forEach(([at, mine, text]) => later(at, () => { S.hero.pose = mine ? 'talk' : 'stand'; a.h.pose = mine ? 'stand' : 'talk'; say(() => (mine ? 302 : 396), 124, text, mine ? S.hero : a.h, 3.4); }));
          later(28.6, () => { S.hero.pose = 'wave'; a.h.pose = 'wave'; });
        },
        stop() { a.goal = -200; a.speed = 52; a.h.pose = 'stand'; },
      };
    },
    snowman: (P) => {
      P.add(`<g><g transform="translate(-42 0)"><circle cx="478" cy="248" r="17" fill="#fbfdff"/><circle cx="478" cy="222" r="12.4" fill="#fbfdff"/><circle cx="478" cy="202" r="9.4" fill="#fbfdff"/><path d="M490 240a17 17 0 0 1-22 22q18 0 22-22Z" fill="#cfdbe8"/>
        <path d="M469 202l-10 2.4l10 1.8Z" fill="#e07b2f"/><circle cx="475" cy="199" r="1.4" fill="#1d1d22"/><circle cx="481" cy="199" r="1.4" fill="#1d1d22"/><path d="M473 207q4 2.6 8 0" stroke="#1d1d22" stroke-width="1" stroke-dasharray="1 1.4" fill="none"/>
        <path d="M467 212q11 5 22 0v5q-11 5-22 0Z" fill="#a8322d"/><path d="M482 216l3 13l5-2l-3-12Z" fill="#8e2a26"/><rect x="468" y="191" width="20" height="3.4" fill="#23222c"/><rect x="472" y="178" width="12" height="14" fill="#23222c"/><rect x="472" y="187" width="12" height="3" fill="#a8322d"/>
        <path d="M467 220l-18-12m6 4l-2-8M490 220l17-14m-6 5l8 1" stroke="#5b4330" stroke-width="2" stroke-linecap="round"/></g></g>`);
      const ball = P.add('<circle r="3.8" fill="#fff" stroke="#b9c8d8" stroke-width=".8"/>', true);
      let on = false, t0 = 0, hit = false;
      P.tickers.push(() => {
        if (!on) { ball.setAttribute('opacity', '0'); return; }
        const u = ((S.time - t0) % 3.2) / 3.2;
        let x = S.hero.hand.x, y = S.hero.hand.y;
        if (u >= 0.17 && u < 0.36) { const w = (u - 0.17) / 0.19; x += (428 - x) * w; y += (216 - y) * w - Math.sin(Math.PI * w) * 34; hit = false; }
        else if (u >= 0.36 && !hit) { hit = true; for (let i = 0; i < 9; i++) addFx('<circle r="1.8" fill="#fff"/>', 428, 214, { vx: (rand(i * 7, 80) - 52), vy: -rand(i * 3, 60), g2: 150, life: 0.7 }); }
        ball.setAttribute('opacity', u >= 0.36 || (u > 0.02 && u < 0.08) ? '0' : '1');
        ball.setAttribute('transform', `translate(${f(x)} ${f(y)})`);
      });
      return { start() { pose('throw'); on = true; t0 = S.time; later(0.6, () => heroSay('Hazır ol kar bekçisi, geliyorum!')); later(13, () => heroSay('Tam isabet! Kusura bakma dostum.')); }, stop() { on = false; } };
    },
    ball: (P) => {
      const ball = P.add('<circle r="7" fill="#fbfbf6" stroke="#23222c" stroke-width="1.1"/><path d="M0-3.4l3.2 2.4l-1.2 3.8h-4L-3.2-1Z" fill="#23222c"/><path d="M0-3.4V-7M3.2-1l3.4-1.2M2 2.8l2 3M-2 2.8l-2 3M-3.2-1l-3.4-1.2" stroke="#23222c" stroke-width=".8"/>', true);
      let on = false, t0 = 0;
      P.tickers.push(() => {
        let x = 326 + P.off, y = 257, r = 0;
        if (on) { const u = (((S.time - t0) / 1.15) - 0.3 + 1) % 1; x = 322 + Math.sin(u * Math.PI) * 5; y = 240 - Math.sin(u * Math.PI) * 56; r = (S.time - t0) * 220; }
        ball.setAttribute('transform', `translate(${f(x)} ${f(y)}) rotate(${f(r)})`);
      });
      return { start() { pose('kick'); on = true; t0 = S.time; later(0.9, () => heroSay('Bir… iki… üç… çocukluğum sayıyor.')); later(15, () => heroSay('Yirmi! İçimde hâlâ o çocuk.')); }, stop() { on = false; } };
    },
    ates: (P) => {
      P.add(`<circle cx="372" cy="238" r="86" fill="url(#lampG)" class="atesisik"/><path d="M354 262h36l-5-22h-26Z" fill="#2d2b26"/><path d="M356 240h32" stroke="#5a5448" stroke-width="3"/><path d="M361 252h4M370 252h4M379 252h4" stroke="#ff8a2a" stroke-width="3" stroke-linecap="round"/><path d="M358 262l-3 4M386 262l3 4" stroke="#2d2b26" stroke-width="3"/>`);
      const flames = P.add('', true);
      let acc = 0;
      P.tickers.push((dt) => {
        const t = S.time, tongue = (x, w, h, c, s) => `<path d="M${f(x - w)} 240C${f(x - w)} ${f(240 - h * 0.5)} ${f(x + Math.sin(t * s) * 5)} ${f(240 - h * 0.7)} ${f(x + Math.sin(t * s * 1.3) * 4)} ${f(240 - h - Math.sin(t * s * 1.7) * 4)}C${f(x + w * 0.5)} ${f(240 - h * 0.6)} ${f(x + w)} ${f(240 - h * 0.4)} ${f(x + w)} 240Z" fill="${c}"/>`;
        flames.innerHTML = tongue(372, 15, 34, '#e8571f', 7) + tongue(366, 8, 24, '#f98a22', 9) + tongue(379, 8, 27, '#f98a22', 8) + tongue(373, 7, 19, '#ffd451', 11);
        flames.setAttribute('transform', `translate(${f(P.off)} 0)`);
        acc += dt; if (acc > 0.2) { acc = 0; addFx('<circle r="1.1" fill="#ffc04a"/>', 366 + Math.random() * 14 + P.off, 224, { vx: Math.random() * 18 - 9, vy: -28 - Math.random() * 28, life: 1.5, ground: true }); }
      });
      return { start() { pose('warm'); later(2.4, () => heroSay('Ateşin dili eski masallar anlatıyor.')); later(19, () => heroSay('Isınan yalnız eller değil, gönül de.')); } };
    },
    cesme: (P) => {
      P.add(`<path d="M342 264V168q0-8 8-8h60q8 0 8 8v96Z" fill="#cfc3a6"/><path d="M336 168h88l-8-14h-72Z" fill="#9c8a68"/><path d="M356 154q24-26 48 0Z" fill="#7d8f8a"/><path d="M380 128v-9" stroke="#c79b45" stroke-width="2"/><circle cx="380" cy="118" r="2.6" fill="#c79b45"/>
        <path d="M354 236V198q0-22 26-26q26 4 26 26v38Z" fill="#b3a483"/><path d="M360 232V200q0-17 20-22q20 5 20 22v32Z" fill="#dcd2b8"/><path d="M370 192q10-12 20 0q-10 6-20 0ZM380 186v18" stroke="#9c8a68" stroke-width="1.4" fill="none"/>
        <path d="M376 214h-13v5" stroke="#b08d4a" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M336 238h64l-6 16h-52Z" fill="#bcae8d"/><ellipse cx="368" cy="238" rx="32" ry="3.6" fill="#7fb4c9"/><path d="M346 254v10M390 254v10" stroke="#9c8a68" stroke-width="7"/>`);
      const water = P.add('', true);
      P.tickers.push(() => {
        let o = '<path d="M362 219q-3 9-3 19" stroke="#cfeefa" stroke-width="2.4" fill="none" opacity=".9"/>';
        for (let i = 0; i < 5; i++) { const u = (S.time * 1.8 + i / 5) % 1; o += `<circle cx="${f(359 + (i - 2) * u * 7)}" cy="${f(238 - Math.sin(u * Math.PI) * 7)}" r="1.3" fill="#e6f7ff"/>`; }
        water.innerHTML = o; water.setAttribute('transform', `translate(${f(P.off)} 0)`);
      });
      return { start() { pose('drink'); later(3, () => heroSay('Buz gibi su… dağlardan selam getirmiş.')); later(15, () => pose('watch')); later(17, () => heroSay('Nice yolcu içti, hâlâ cömert.')); } };
    },
    ucurtma: (P) => {
      const line = P.add('', true), kite = P.add('<path d="M0-19L14 0L0 24L-14 0Z" fill="#a8322d"/><path d="M0-19L14 0L0 0Z" fill="#F2AF44"/><path d="M0 24L-14 0L0 0Z" fill="#F2AF44"/><path d="M0-19V24M-14 0H14" stroke="#4a2f1c" stroke-width="1"/>', true), tail = P.add('', true);
      let up = 0, flying = false;
      P.tickers.push((dt) => {
        up += ((flying ? 1 : 0) - up) * (1 - Math.exp(-dt * 0.9));
        const h = S.hero.hand;
        const topY = Math.max(S.view.y + 30, S.view.stageTop + 14);
        const kx = h.x + 20 + up * Math.min(104, S.view.stageHalf - 50) + Math.sin(S.time * 1.1) * 13 * up, ky = h.y - 16 - up * Math.max(40, h.y - topY - 20) + Math.sin(S.time * 1.9) * 7 * up;
        line.removeAttribute('transform'); tail.removeAttribute('transform');
        line.innerHTML = `<path d="M${f(h.x)} ${f(h.y)}Q${f((h.x + kx) / 2 + 12)} ${f((h.y + ky) / 2 + 22)} ${f(kx)} ${f(ky)}" stroke="#f4ecd8" stroke-width=".8" fill="none"/>`;
        kite.setAttribute('transform', `translate(${f(kx)} ${f(ky)}) rotate(${f(24 + Math.sin(S.time * 2.4) * 9)})`);
        let d = `M${f(kx - 8)} ${f(ky + 21)}`, bows = '';
        for (let i = 1; i <= 7; i++) { const x = kx - 8 - i * 9, y = ky + 21 + i * 4.4 + Math.sin(S.time * 6 - i) * 5; d += `L${f(x)} ${f(y)}`; if (i % 2 === 0) bows += `<path d="M${f(x - 4)} ${f(y - 3)}L${f(x + 4)} ${f(y + 3)}V${f(y - 3)}L${f(x - 4)} ${f(y + 3)}Z" fill="${i % 4 ? '#F2AF44' : '#a8322d'}"/>`; }
        tail.innerHTML = `<path d="${d}" stroke="#f4ecd8" stroke-width=".8" fill="none"/>${bows}`;
        const op = P.state === 'stay' || up > 0.05 ? '1' : '0';
        [line, kite, tail].forEach((g) => g.setAttribute('opacity', op));
      });
      return { start() { pose('kite'); flying = true; later(3, () => heroSay('Yüksel, göğe selamımı götür!')); later(20, () => heroSay('İp elimde, hayallerim yukarıda.')); }, stop() { flying = false; } };
    },
    yaprak: (P) => {
      const c = LAND.sonbahar.leaves;
      let pile = '';
      for (let i = 0; i < 90; i++) { const u = rand(i * 7, 1) * 2 - 1, x = 348 + u * 36, y = 264 - rand(i * 11, 1) * 18 * (1 - u * u); pile += `<path transform="rotate(${f(rand(i * 3, 360))} ${f(x)} ${f(y)})" d="M${f(x - 5)} ${f(y)}q5-5 10 0q-5 5-10 0Z" fill="${c[i % c.length]}"/>`; }
      P.add(pile, true);
      let on = false, acc = 0;
      P.tickers.push((dt) => { if (!on) return; acc += dt; if (acc >= 1.15) { acc = 0; burst(334, 252, c, 12); } });
      return { start() { pose('kick'); on = true; acc = 0.75; later(1.6, () => heroSay('Hışır hışır… güzün alkışı bu.')); later(15, () => heroSay('Çocukken de böyle gülerdim.')); }, stop() { on = false; } };
    },
    semsiye: () => ({ walking: true, start() { addRain(true); S.hero.armHold = { s: 34, e: 100 }; S.hero.hold('umbrella', HELD.umbrella); later(1.2, () => heroSay('İlk damlalar… şehir yıkanıyor.')); later(20, () => heroSay('Yağmurda yürümek, şiir ezberlemek gibi.')); }, stop() { addRain(false); S.hero.armHold = null; S.hero.hold(null); } }),
    atesbocegi: () => ({ start() { pose('catch'); const added = []; for (let i = 0; i < 18; i++) { const p = makeParticle('firefly', i); p.x = MX - 40 + rand(i * 7, 150); p.y = 150 + rand(i * 5, 90); S.parts.push(p); added.push(p); } this.added = added; later(2, () => heroSay('Yeryüzüne küçük yıldızlar inmiş!')); later(18, () => heroSay('Bu yaz gecesi bir masal.')); }, stop() { const a = this.added || []; a.forEach((p) => p.el.remove()); S.parts = S.parts.filter((p) => !a.includes(p)); } }),
    kestane: cartScene('kestane', 'kese', 'Kestane kebap, yemesi sevap!', 'Bir kese lütfen, kokusu çağırdı.', 'Elim de gönlüm de ısındı.'),
    simit: cartScene('simit', 'simit', 'Sıcacık, sabahın altın halkası!', 'Bir simit ver, sabah tamam olsun.', 'Çıtır çıtır… ömre bedel.'),
    dondurma: cartScene('dondurma', 'cone', 'Maraş dondurması, uzar da uzar!', 'Külahta olsun, yaz erimeden.', 'Buz gibi bir mutluluk bu.'),
    warrior: (P) => {
      const w = P.human(warriorLook(), 438 + 130, { goal: 438, speed: 40 });
      const wolf = P.beast('wolf', 390 + 190, { goal: 390, speed: 56 });
      return {
        start() {
          pose('stand');
          const night = S.part === 'gece';
          later(0.4, () => { w.h.pose = 'wave'; say(() => 432, 108, 'Selam olsun, genç yolcu!', w.h); wolf.b.pose = 'look'; });
          later(4.4, () => { w.h.pose = 'stand'; S.hero.pose = 'wave'; heroSay('Aleyküm selam, ata yadigârı!'); });
          later(8.4, () => { S.hero.pose = 'stand'; w.h.pose = 'talk'; say(() => 432, 108, 'Yolun uzun, yüreğin geniş mi?', w.h); });
          later(12.6, () => { w.h.pose = 'stand'; S.hero.pose = 'talk'; heroSay('Adım adım; ufuk beni bekliyor.'); });
          later(17, () => { S.hero.pose = 'stand'; wolf.b.pose = night ? 'howl' : 'sniff'; if (night) say(() => 372, 162, 'Auuuu…', null, 3.4); });
          later(22, () => { wolf.b.pose = 'look'; w.h.pose = 'talk'; say(() => 432, 108, 'Yıldızlar yoldaşın olsun.', w.h); });
          later(26.4, () => { w.h.pose = 'stand'; S.hero.pose = 'talk'; heroSay('Eyvallah, sizin de!'); });
          later(29.6, () => { S.hero.pose = 'wave'; w.h.pose = 'wave'; });
        },
        stop() { w.goal = -230; w.speed = 54; w.h.pose = 'stand'; wolf.goal = -190; wolf.speed = 66; wolf.b.pose = 'stand'; },
      };
    },
  };


  /** Savaşçı ve kurt: arkadan yetişip yanında yürür, sonra yollarına gider. */
  function startCompanions() {
    const P = makeProp(0);
    P.state = 'companions';
    const edge = Math.min(250, (S.mirror ? S.view.x + S.view.w - MX : MX - S.view.x) + 60);
    const w = P.human(warriorLook(), MX - edge - 50, { goal: MX - 62, speed: 52, dir: 1, walker: true });
    const wolf = P.beast('wolf', MX - edge, { goal: MX + 82, speed: 64, dir: 1, walker: true, y: 267.5, front: true });
    S.props.push(P);
    later(7.5, () => say(() => MX - 56, 112, 'Gel, bu yolu beraber yürüyelim.', w.h));
    later(11.6, () => heroSay('Yoldaşı olan yolda yorulmaz.'));
    later(24, () => say(() => MX - 56, 112, 'Rüzgâr ata yurdundan esiyor.', w.h));
    later(38, () => { wolf.goal = MX + S.view.w; wolf.speed = 74; w.goal = MX - S.view.w; w.speed = 34; });
    later(52, () => { P.dead = true; });
  }

  /* ======================================================================
     YÖNETMEN
     ====================================================================== */
  function startActivity(name) {
    S.activity = name;
    if (name === 'walk') return;
    if (name === 'companions') { startCompanions(); emit('act', name); return; }
    const make = ACTS[name];
    if (!make) return;
    const dist = Math.min(520, Math.max(200, (S.mirror ? 2 * MX - S.view.x : S.view.x + S.view.w) - 236));
    const P = makeProp(dist);
    const A = make(P);
    P.script = A;
    S.props.push(P);
    if (A.walking) { P.off = 0; P.state = 'walking-act'; A.start(); emit('act', name); later(ACT_SECONDS, () => { A.stop(); P.dead = true; S.activity = 'walk'; }); }
  }

  function arrive(P) {
    P.state = 'stay';
    S.walking = 0;
    P.script.start();
    emit('act', S.activity);
    later(ACT_SECONDS, () => leave(P));
  }
  function leave(P) {
    if (P.state !== 'stay') return;
    P.state = 'leave';
    emit('walk', 'walk');
    if (P.script.stop) P.script.stop();
    pose('stand');
    S.L.bubbles.querySelectorAll('.bubble').forEach((b) => b.remove());
    later(1.1, () => { S.walking = 1; S.activity = 'walk'; });
  }

  /* ======================================================================
     AÇILIŞ AKIŞI: yön ve manzara sırayla değişir; arada bize doğru ya da ufka karizmatik yürüyüş
     ====================================================================== */
  const PLAN = [['right', 'park'], ['left', 'out'], ['left', 'park'], ['front', 'persp'], ['right', 'out'], ['left', 'out'], ['right', 'park'], ['back', 'persp']];
  const OUTDOOR = {
    sonbahar: ['orman', 'koy', 'carsi', 'sahil', 'gol'],
    kis: ['dag', 'carsi', 'sahil', 'orman'],
    ilkbahar: ['koy', 'gol', 'sahil', 'antik', 'kapadokya'],
    yaz: ['plaj', 'sahil', 'koy', 'gol', 'antik', 'kapadokya'],
  };
  const NIGHT = { sonbahar: ['sahil', 'carsi'], kis: ['carsi', 'sahil', 'dag'], ilkbahar: ['sahil', 'carsi'], yaz: ['sahil', 'plaj', 'carsi'] };
  const MONO = {
    front: [
      ['Her adım, yarına yazılmış bir mektup.', 'Acelem yok; yolun da bir şiiri var.', 'Rüzgâr saçımda, umut cebimde.'],
      ['Bugün, dünden bir adım ileride olacağım.', 'Gözüm ufukta, gönlüm yerinde.', 'Yürüdükçe açılır insanın içi.'],
      ['Kapılar, yürüyene açılır.', 'Sabırla atılan adım yolu kısaltır.', 'Hadi, gün bizi bekliyor!'],
    ],
    back: [
      ['Ufka yürüyen, gölgesinden büyür.', 'Geride bir hatıra, önümde bir hayal.', 'Yol uzun olsun; ben hazırım.'],
      ['Güneşin izinden gidiyorum.', 'Her dönemeçte yeni bir kapı var.', 'Arkama değil, yarına bakıyorum.'],
    ],
    gece: [
      ['Yıldızlar pusulam, gece yoldaşım.', 'Karanlık bile yürüyene yol verir.', 'Bir lamba yeter, gerisi cesaret.'],
      ['Şehir uyurken düşler uyanık.', 'Ay peşimde, sessizce yürüyor.', 'Yarın, bu gecenin armağanı.'],
    ],
  };
  function plan(i, season, part, activity) {
    const [shot, kind] = PLAN[i % PLAN.length];
    const outdoor = part === 'gece' ? NIGHT[season] : OUTDOOR[season];
    if (kind === 'persp') {
      const list = ['park', ...outdoor.filter((s) => window.AnahtarDekor.PERSP.includes(s))];
      return { shot, set: list[Math.floor(i / 4) % list.length], mono: true };
    }
    return { shot, set: kind === 'park' || activity === 'window' ? 'park' : outdoor[Math.floor(i / 2) % outdoor.length], mono: false };
  }
  function monologue(shot, part) {
    const list = part === 'gece' ? MONO.gece : MONO[shot];
    const lines = list[(S.viewIdx >> 2) % list.length];
    lines.forEach((t, i) => later(2.4 + i * 8.6, () => heroSay(t, 5)));
    if (part === 'gece') return;
    const P = makeProp(0);
    P.state = 'companions'; P.alpha = 1;
    const bird = { ilkbahar: 'kirlangic', yaz: 'kirlangic', sonbahar: 'leylek', kis: 'marti' }[S.season];
    P.animal(bird, { x: MX - 118, y: 92, span: 84, mode: 'fly', scale: 0.8 });
    P.animal(bird, { x: MX + 124, y: 118, span: 56, ph: 2.2, mode: 'fly', scale: 0.62 });
    S.props.push(P);
  }

  function cycle() {
    if (S.forced) { playChapter(); return; }
    S.queue = [];
    const now = sceneDate(), h = now.getHours(), season = seasonOf(now), part = partOf(now);
    const acts = SCEN[season][h];
    const mono = PLAN[S.viewIdx % PLAN.length][1] === 'persp';
    const name = mono ? 'walk' : acts[S.loopIdx % acts.length];
    const next = plan(S.viewIdx, season, part, name);
    const rebuild = !S.svg || h !== S.hour || season !== S.season || part !== S.part || next.set !== S.set || next.shot !== S.shot;
    S.wantSet = next.set; S.wantShot = next.shot;
    S.nextCycle = S.time + (mono ? 32 : CYCLE);
    if (rebuild) { S.hour = h; buildWorld(); } else clearAct();
    emit('walk', 'walk');
    if (mono) monologue(next.shot, part);
    else { S.loopIdx++; later(5.5, () => startActivity(name)); }
    S.viewIdx++;
  }

  function clearAct() {
    S.props.forEach((p) => p.remove()); S.props = [];
    S.fx.forEach((p) => p.g.remove()); S.fx = [];
    S.L.bubbles.innerHTML = '';
    addRain(false);
    S.walking = 1; S.activity = 'walk';
    S.hero.armHold = null; pose('stand');
  }

  /* Hikâyede gencin kıyafeti geçtiği yere göre */
  const OUTFIT = {
    is: () => ({ coat: '#2f3a52', pants: '#232733', skirt: 13, shoe: '#2a1c12' }),
    ev: () => ({ coat: '#7d8f6a', pants: '#44566e', skirt: 4, shirt: true, shoe: '#6a4a30' }),
    ic: () => ({ coat: DRESS[S.season].coat, pants: DRESS[S.season].pants, skirt: 7, shoe: '#3d2a1d' }),
    toren: () => ({ coat: '#23252e', pants: '#1c1e25', skirt: 22, scarf: '#a8322d', shoe: '#141414' }),
    bayram: () => ({ coat: '#6e2a34', pants: '#22232b', skirt: 18, scarf: '#f2c14e', shoe: '#2a1c12' }),
    yazlik: () => ({ ...DRESS.yaz }),
  };
  function outfitFor(c) {
    if (!c) return DRESS[S.season];
    const key = c.outfit || (['ofis', 'toplanti'].includes(c.set) ? 'is' : ['ev', 'mutfak'].includes(c.set) ? 'ev' : ['kutuphane', 'tren'].includes(c.set) ? 'ic' : '');
    return OUTFIT[key] ? OUTFIT[key]() : DRESS[S.season];
  }

  function buildWorld() {
    const c = S.forced, now = sceneDate();
    S.season = c ? c.season : seasonOf(now); S.part = partOf(now);
    S.wx = c ? c.weather || 'yok' : wxKind(S.weather ? S.weather.code : null);
    const view = c ? c.view || 'right' : S.wantShot;
    S.set = (c ? c.set : S.wantSet) || 'park';
    S.shot = view === 'still' ? 'right' : view;
    if (S.set === 'meydan' && S.shot === 'left') S.shot = 'right';
    S.mirror = S.shot === 'left';
    S.box.innerHTML = '';
    const svg = mk('svg', { role: 'img', 'aria-label': 'Yolda yürüyen genç', preserveAspectRatio: 'xMidYMax slice', class: 'sahne-gecis' }, S.box);
    S.svg = svg;
    const defs = mk('defs', {}, svg);
    /* sola yürüyüş: dünya aynalanır; renk örtüsü ve balonlar düz kalır */
    const world = () => { const g = mk('g', { class: 'l-world' }, svg); if (S.mirror) g.setAttribute('transform', `translate(${2 * MX} 0) scale(-1 1)`); return g; };
    const layer = (cls, parent) => mk('g', { class: cls }, parent);
    const w1 = world();
    const L = { defs, back: layer('l-back', w1), dim: layer('l-dim', w1), propsBack: layer('l-props-back', w1), companions: layer('l-comp', w1), hero: layer('l-hero', w1), propsFront: layer('l-props-front', w1), fx: layer('l-fx', w1), fg: layer('l-fg', w1), over: layer('l-over', svg) };
    L.ptcl = layer('l-ptcl', world());
    L.bubbles = layer('l-bubbles', svg);
    S.L = L;
    S.props = []; S.fx = []; S.parts = []; S.extraRain = 0;
    const front = frontShot();
    const look = { hair: '#3a281c', skin: '#e0ad85', ...outfitFor(c), rim: RIM[S.part], hero: true };
    S.hero = front ? window.AnahtarOnyuz.Walker(S.L.hero, look, S.shot === 'back') : K.Human(S.L.hero, look);
    S.hero.x = MX; S.hero.y = GY; S.hero.scale = front ? 1.12 : 1.04;
    S.walking = 1; S.activity = 'walk';
    layout(true);
    if (S.hero.snap) S.hero.snap('stand', true); else { S.hero.pose = 'walk'; S.hero.walkW = 1; }
    update(0.016);
  }

  /* ======================================================================
     HİKÂYE BÖLÜMLERİ
     tarif: { season, hour, weather, set, view: 'right'|'left'|'front'|'back'|'still', walk, outfit,
              hero: { x, pose, held, dir, seat }, cast: [{ look, x, pose, held, dir, seat, enter }],
              animals: [{ k, x, y, mode, dir, s, color, span }], props: [ad | [ad, x, yazı]], lines: [[kim, söz, poz]] }
     kim: 'g' genç · sayı: cast sırası · 'a0': hayvan sırası.  x değerleri gencin ortasına (MX) göredir.
     ====================================================================== */
  /* Hikâye oynatılırken sahne o bölümün mevsim ve saatinde kurulur */
  function sceneDate() { const d = new Date(); if (S.forced) d.setHours(S.forced.hour, 10, 0, 0); return d; }
  function emit(phase, name) { window.dispatchEvent(new CustomEvent('sahne:akis', { detail: { phase, name, season: S.season, part: S.part, hour: S.hour, story: !!S.forced } })); }
  function story(spec) { S.forced = spec; if (S.running) playChapter(); }
  function endStory() { if (!S.forced) return; S.forced = null; if (S.running) { S.hour = -1; cycle(); } }

  const ANIMAL_Y = { marti: 108, kirlangic: 96, kelebek: 196, yunus: 236, balik: 240, ordek: 240, kugu: 240, baykus: 142 };
  const seatSvg = (kind, x, d, s) => `<g transform="translate(${f(x)} ${GY}) scale(${f(d * s)} ${f(s)}) translate(0 ${-GY})">${SEATS[kind]()}</g>`;
  const holdsUp = (held, p, walking) => (ARM_HOLD[held] && (walking || ['stand', 'watch', 'talk', 'admire'].includes(p)) ? ARM_HOLD[held] : null);
  const propTools = () => ({
    night: S.part === 'gece' || S.part === 'aksam', cart, hero: () => S.hero, cover: () => S.cover,
    puff: (x, y) => addFx('<circle r="4" fill="#f2efe8" opacity=".5"/>', x, y, { vx: -9, vy: -24, life: 2.1, grow: 2.2, ground: true }),
  });

  function playChapter() {
    const c = S.forced;
    S.queue = [];
    S.nextCycle = Infinity;
    S.hour = c.hour;
    buildWorld();
    const front = frontShot();
    const walking = c.view !== 'still' && c.walk !== false;
    S.walking = walking ? 1 : 0;
    S.activity = 'chapter';
    const P = makeProp(0);
    P.state = 'chapter'; P.alpha = 1;
    S.props.push(P);

    const tools = propTools();
    const built = (c.props || []).map((item) => (Array.isArray(item) ? item : [item, 0])).filter(([name]) => PROPS[name]).map(([name, x, arg]) => PROPS[name](MX + (x || 0), arg, tools));
    const place = (z) => built.filter((b) => b.z === z).forEach((b) => { const g = P.add(b.html, z === 'front'); if (b.tick) P.tickers.push(b.tick(g)); });
    place('under');

    const h = c.hero || {};
    const hp = front ? (h.pose === 'wave' || h.pose === 'respect' ? h.pose : walking ? 'walk' : 'stand') : h.pose || 'stand';
    S.hero.x = MX + (front ? 0 : h.x || 0);
    S.hero.dir = front ? 1 : h.dir || 1;
    const seatOf = (m, p) => (walking || front ? null : (m.seat || (sitting(p) ? SEAT_FOR[p] || 'chair' : null)));
    const faceOf = (m) => (walking ? 1 : m.dir || ((m.x || 0) > (h.x || 0) ? -1 : 1));
    /* önce bütün oturma yerleri, sonra insanlar: kimse başkasının sandalyesinin arkasında kalmaz */
    const heroSeat = seatOf(h, hp);
    if (SEATS[heroSeat]) P.add(seatSvg(heroSeat, S.hero.x, S.hero.dir, 1.04));
    for (const m of c.cast || []) {
      const seat = seatOf(m, m.pose || 'stand');
      if (SEATS[seat]) P.add(seatSvg(seat, MX + (m.x || 0), faceOf(m), (CAST[m.look] || CAST.mert).scale || 1));
    }
    const cast = (c.cast || []).map((m) => {
      const look = CAST[m.look] || CAST.mert, x = MX + (m.x || 0), mp = m.pose || 'stand';
      if (front) {
        const a = P.human(look, x, { onden: true });
        a.h.walkW = walking ? 1 : 0;
        a.h.pose = mp === 'wave' || mp === 'respect' ? mp : walking ? 'walk' : 'stand';
        holdItem(a.h, m.held);
        return { a, base: a.h.pose };
      }
      const enter = !walking && m.enter;
      const start = enter ? MX + (enter === 'left' ? -1 : 1) * (S.view.stageHalf + 70) : x;
      const a = P.human(look, start, { goal: enter ? x : null, speed: 38, dir: faceOf(m), walker: walking });
      a.h.snap(mp, walking);
      holdItem(a.h, m.held);
      a.h.armHold = holdsUp(m.held, mp, walking);
      return { a, base: mp };
    });
    place('over');

    const animals = (c.animals || []).map((m) => {
      if (K.LOOKS[m.k]) {
        if (front) return null;
        const mode = m.mode || (walking ? 'stand' : 'look');
        const a = P.beast(m.k, MX + (m.x || 0), { dir: faceOf(m), walker: walking, y: m.y || 266.5, back: !!m.back });
        if (m.s) a.b.scale *= m.s;
        a.b.pose = mode;
        return { beast: a, base: mode };
      }
      const flying = m.mode === 'fly';
      const y = m.y !== undefined ? m.y : m.k === 'marti' && m.mode === 'dur' ? 262.5 : m.k === 'leylek' && flying ? 104 : ANIMAL_Y[m.k] || 262.5;
      const an = P.animal(m.k, { x: MX + (m.x || 0), y, dir: m.dir || ((m.x || 0) > 0 ? -1 : 1), scale: m.s || 1, mode: m.mode, color: m.color, span: m.span, front: !!m.front });
      if (an) an.drift = walking && !front && m.drift !== false;
      return an ? { animal: an } : null;
    });
    place('front');

    if (S.hero.snap) { S.hero.snap(hp, walking); S.hero.armHold = holdsUp(h.held, hp, walking); }
    else { S.hero.walkW = walking ? 1 : 0; S.hero.pose = hp; }
    holdItem(S.hero, h.held);

    const stage = { cast, animals, heroBase: hp, walking };
    const lines = c.lines || [];
    const round = (delay) => {
      lines.forEach((ln, i) => later(delay + i * 4.4, () => speak(ln, stage)));
      if (lines.length) later(delay + lines.length * 4.4 + 7, () => round(0.5));
    };
    round(1.6);
    emit('chapter', 'chapter');
    update(0.016);
  }

  function speak([who, text, p], stage) {
    const SECS = 3.9;
    const act = (human, base) => {
      const tp = p || (!stage.walking && (base === 'stand' || base === 'watch' || base === 'admire') ? 'talk' : !stage.walking && base === 'sit' ? 'sitTalk' : null);
      if (!tp) return;
      human.pose = tp;
      later(SECS, () => { human.pose = base; });
    };
    if (who === 'g') {
      act(S.hero, stage.heroBase);
      say(heroX, headY(S.hero, stage.heroBase, frontShot()), text, S.hero, SECS);
      return;
    }
    if (typeof who === 'number') {
      const m = stage.cast[who];
      if (!m) return;
      act(m.a.h, m.base);
      say(() => m.a.h.x, headY(m.a.h, m.base, m.a.onden), text, m.a.h, SECS);
      return;
    }
    const z = stage.animals[Number(String(who).slice(1))];
    if (!z) return;
    if (z.beast) {
      const b = z.beast.b;
      b.pose = p || (/^A+u/i.test(text) ? 'howl' : 'bark');
      later(SECS, () => { b.pose = z.base; });
      say(() => b.x, GY - 84 * b.scale, text, null, SECS);
      return;
    }
    const an = z.animal;
    if (an.kind === 'oturankurt' && /^A+u/i.test(text)) { const was = an.mode; an.mode = 'howl'; later(SECS, () => { an.mode = was; }); }
    say(() => an.x + an.ox, an.y - (an.kind === 'oturankurt' ? 88 : 40) * an.scale, text, null, SECS);
  }
  /* iPhone'da durum çubuğu / çentik yüksekliği (yoksa 0) */
  let probe = null;
  function safeTop() {
    if (!probe) { probe = document.createElement('div'); probe.className = 'safe-probe'; document.body.appendChild(probe); }
    return probe.offsetHeight || 0;
  }
  /** Görünen alanı hesaplar: genç, sahne bölgesinin ortasında ve ayakları altta durur. */
  function layout(force) {
    if (!S.svg || !S.slot) return;
    /* tam ekranda yan çevrilen hikâye (hikaye.js): ekrandaki ölçüler 90° dönüktür, sahnenin kendi eksenine çevrilir */
    const yan = !!S.host && S.host.classList.contains('yan'), vw = window.innerWidth;
    const olc = (e) => { const b = e.getBoundingClientRect(); return yan ? { left: b.top, top: vw - b.right, right: b.bottom, bottom: vw - b.left, width: b.height, height: b.width } : b; };
    const box = olc(S.slot);
    const W = Math.round(box.width), H = Math.round(box.height);
    if (!W || !H) return;
    let view;
    if (S.compact || !S.stage) {
      /* üst şerit: sahne çentik / durum çubuğunun altından başlar, gencin başının üstünde de pay kalır */
      const pad = S.compact ? Math.min(safeTop(), H / 2) : 0, tall = S.compact ? 190 : 178;
      const k = (H - pad) / tall, w = W / k;
      view = { k, x: MX - w / 2, y: 278 - H / k, w, h: H / k, stageTop: 278 - tall, stageHalf: Math.min(w / 2, 220) };
    } else {
      const r = olc(S.stage);
      /* hikâye penceresi ekrana sabittir: arkadaki sayfa ne kadar kaydırılmış olursa olsun sahne yerinde durur */
      const kay = S.host && getComputedStyle(S.host).position === 'fixed' ? 0 : window.scrollY || 0;
      const top = r.top - box.top + kay, bottom = r.bottom - box.top + kay;
      const sh = Math.max(150, bottom - top), sw = r.width;
      const k = Math.max(0.8, Math.min(2.7, sh / 186, sw / (sw > 600 ? 378 : 304)));
      const feet = bottom - Math.max(14, 22 * k), cx = r.left - box.left + sw / 2;
      view = { k, x: MX - cx / k, y: GY - feet / k, w: W / k, h: H / k, stageTop: GY - feet / k + top / k, stageHalf: sw / k / 2 };
    }
    const old = S.view;
    const same = !force && Math.abs(old.x - view.x) < 1 && Math.abs(old.y - view.y) < 1 && Math.abs(old.w - view.w) < 1 && Math.abs(old.h - view.h) < 1;
    if (same) return;
    S.view = view;
    S.svg.setAttribute('viewBox', `${f(view.x)} ${f(view.y)} ${f(view.w)} ${f(view.h)}`);
    fitFrontHero();
    buildScenery();
  }
  /* Önden ve arkadan yürürken genç büyük görünür; kısa sahnede başı ile konuşma balonu üstteki yazılara taşmasın */
  function fitFrontHero() {
    if (S.hero && frontShot()) S.hero.scale = Math.max(0.78, Math.min(1.12, (GY - S.view.stageTop - 40) / 147));
  }

  function update(dt) {
    S.time += dt;
    const t = S.time;
    for (let i = 0; i < S.queue.length; i++) {
      if (S.queue[i].at <= t) { const [job] = S.queue.splice(i, 1); i--; job.fn(); }
    }
    const wind = S.wx === 'firtina' ? 1 : S.compact ? 0.45 : 0.5 + 0.3 * Math.sin(t * 0.37) * Math.sin(t * 0.13 + 1);
    const struck = S.hero.update(dt, t, S.walking, wind, 1.2);
    const side = S.shot === 'right' || S.shot === 'left';
    const drift = side && !S.indoor ? SPEED * S.hero.walkW * dt : 0;
    S.scroll += drift;
    if (struck && side && !S.indoor) footfall();
    scrollLayers();
    for (const fn of S.ticks) fn(t, dt, S.hero.walkW);

    for (const c of S.clouds) {
      c.x -= c.v * dt + drift * 0.03;
      if (c.x < S.cover.x - 80) c.x = S.cover.x + S.cover.w + 80;
      c.g.setAttribute('transform', `translate(${f(c.x)} ${f(c.y)})`);
    }
    S.stars.forEach((s, i) => s.setAttribute('opacity', f(0.35 + 0.65 * Math.abs(Math.sin(t * 0.9 + i)))));

    for (const P of S.props) {
      if (P.state === 'approach' || P.state === 'stay' || P.state === 'leave') P.off -= drift;
      if (P.state === 'approach' && P.off <= SPEED / 4.2) arrive(P);
      P.alpha = Math.min(1, P.alpha + dt * 1.6);
      P.back.setAttribute('opacity', f(P.alpha)); P.front.setAttribute('opacity', f(P.alpha));
      /* sabit çizimler (bank, ev, tezgâh…) prop.off kadar kayar; hareketli parçalar tickers içinde konumunu kendisi yazar */
      for (const g of P.statics) g.setAttribute('transform', `translate(${f(P.off)} 0)`);
      for (const a of P.actors) {
        let walking = 0;
        if (a.goal !== null && Math.abs(a.goal - a.rx) > 0.8) {
          const dir = Math.sign(a.goal - a.rx);
          a.rx += dir * Math.min(Math.abs(a.goal - a.rx), a.speed * dt);
          walking = 1;
          if (a.h) a.h.dir = dir; else a.b.dir = dir;
        } else if (a.h) a.h.dir = a.dir; else a.b.dir = a.dir;
        if (a.walker) { if (S.hero.walkW > 0.5) walking = 1; if (a.h) a.h.dir = 1; else a.b.dir = 1; }
        const x = a.rx + (a.walker ? 0 : P.off);
        if (a.onden) { a.h.x = a.rx; a.h.y = GY - 1; a.h.update(dt, t + a.rx * 0.01, S.walking, wind, 1.2); continue; }
        if (a.h) { a.h.x = x; a.h.y = GY - (a.walker ? 4 : 0.5); a.h.update(dt, t + a.rx * 0.01, walking, wind, a.walker ? 1.12 : 1.18); }
        else { a.b.x = x; a.b.update(dt, t, walking, a.gait === 'run' && walking ? 'run' : 'walk'); }
      }
      for (const fn of P.tickers) fn(dt, S.time);
      for (const an of P.animals) {
        if (an.drift) { an.ox -= drift; if (an.x + an.ox < S.cover.x - 60) an.ox += S.cover.w + 120; }
        else if (P.state !== 'companions') an.ox = P.off;
        an.update(t);
      }
      if (P.dead || (P.state === 'leave' && P.off < -(S.cover.w / 2 + 250))) P.gone = true;
    }
    S.props = S.props.filter((p) => { if (p.gone) p.remove(); return !p.gone; });

    updateParticles(dt, drift);
    updateFx(dt, drift);
  }

  function frame(ts) {
    if (!S.running) return;
    const dt = Math.min(0.05, Math.max(0, (ts - (S.last || ts)) / 1000));
    S.last = ts;
    if (S.time >= S.nextCycle) cycle();
    update(dt || 0.016);
    S.raf = requestAnimationFrame(frame);
  }

  const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ======================================================================
     HAVA DURUMU (isteğe bağlı; şehir Ayarlar'dan seçilir)
     ====================================================================== */
  const LS_CITY = 'anahtar.hava', LS_WX = 'anahtar.hava.son';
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
    loadWeather().then(() => { if (S.running && !S.forced) { buildWorld(); S.queue = []; S.nextCycle = S.time + 2; } });
    return city;
  }
  function clearCity() {
    localStorage.removeItem(LS_CITY); localStorage.removeItem(LS_WX); S.weather = null;
    if (S.running && !S.forced) { buildWorld(); S.queue = []; S.nextCycle = S.time + 2; }
  }
  /* üst şerit için: seçili şehrin son havası (30 dakikadan eskiyse yenilenir; internet yoksa eldeki) */
  async function hava() {
    const city = getCity();
    if (!city) return null;
    if (await loadWeather()) return S.weather;
    try { const c = JSON.parse(localStorage.getItem(LS_WX) || 'null'); return c && c.city === city.name ? c : null; } catch { return null; }
  }

  /* ======================================================================
     DIŞ ARAYÜZ
     ====================================================================== */
  /** Sahneyi verilen yuvaya taşır ve başlatır. o.stage: gencin ortalanacağı alan; o.compact: üst şerit. */
  function mount(slot, o = {}) {
    if (!slot) return;
    if (!S.box) { S.box = document.createElement('div'); S.box.id = 'scene'; S.box.className = 'scene-box'; S.box.setAttribute('aria-hidden', 'true'); }
    if (S.box.parentNode !== slot) slot.prepend(S.box);
    S.slot = slot;
    S.stage = o.stage || null;
    S.compact = !!o.compact;
    S.host = o.host || slot.parentNode;
    if (!S.ro && window.ResizeObserver) S.ro = new ResizeObserver(() => layout(false));
    if (S.ro) { S.ro.disconnect(); S.ro.observe(slot); if (S.stage) S.ro.observe(S.stage); }
    if (!S.running) {
      S.running = true; S.hour = -1; S.last = 0;
      S.nextCycle = 0;
      cycle();
      if (!reduced()) S.raf = requestAnimationFrame(frame);
      loadWeather().then((ok) => { if (ok && S.running && !S.forced) { buildWorld(); S.queue = []; later(4, () => startActivity(SCEN[S.season][S.hour][0])); } });
    }
    requestAnimationFrame(() => layout(true));
  }
  function pause() {
    cancelAnimationFrame(S.raf); S.running = false; S.queue = [];
    if (S.box) S.box.innerHTML = '';
    S.svg = null;
  }
  /* Deneme için: bir etkinliği hemen başlatır ve zamanı ileri sarar. */
  const debug = {
    run(name) { S.queue = []; S.nextCycle = S.time + 600; clearAct(); startActivity(name); },
    view(shot, set) { S.forced = null; S.queue = []; S.nextCycle = S.time + 600; S.wantShot = shot; S.wantSet = set; buildWorld(); if (shot === 'front' || shot === 'back') monologue(shot, S.part); },
    next() { cycle(); },
    advance(sec) { for (let i = 0; i < Math.round(sec * 30); i++) update(1 / 30); },
    state: () => ({ set: S.set, shot: S.shot, story: !!S.forced, bubble: S.L && S.L.bubbles ? S.L.bubbles.textContent : '', activity: S.activity, season: S.season, part: S.part, hour: S.hour, walking: S.walking, props: S.props.map((p) => p.state), view: S.view }),
  };
  /* Takvim gibi sahne dışı parçalar aynı renkleri kullansın */
  const palette = (season, part) => ({ ...LAND[season], sky: part === 'gun' ? SKY.gun[season] : SKY[part], coat: DRESS[season].coat, scarf: DRESS[season].scarf || '#a8322d' });
  const parcalar = { cast: Object.keys(CAST), props: Object.keys(PROPS), held: Object.keys(HELD), seats: Object.keys(SEATS), sitting: SITTING, animals: Object.keys(K.LOOKS).concat(window.AnahtarHayvan.KINDS) };
  /* doğa sesi için sahnenin ortamı; "ileri" ile sıradaki ana geçilir */
  const ortam = () => {
    const c = S.forced || {};
    return { season: S.season, part: S.part, wx: S.wx, indoor: !!S.indoor, set: S.set || 'park',
      hayvanlar: (c.animals || []).map((a) => a.k), esyalar: (c.props || []).map((p) => (Array.isArray(p) ? p[0] : p)) };
  };
  const ileri = () => { if (S.running && !S.forced) cycle(); };
  return { mount, story, endStory, palette, partOf, pause, setCity, clearCity, getCity, hava, ortam, ileri, SCEN, ACTS: Object.keys(ACTS).concat('companions', 'walk'), parcalar, debug };
})();
