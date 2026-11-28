/*
 * Anahtar · Dekorlar
 * Hikâyelerin geçtiği yerler: sahil, vapur, ev, mutfak, ofis, toplantı odası, orman, köy, yayla, çarşı,
 * tören meydanı, tren, plaj, göl, antik kent, Kapadokya, kütüphane, bahçe ve bize doğru uzanan yol.
 * Zemin çizgisi y=264, genç x=300'dedir. Güvenlik kuralı (CSP): yalnızca SVG öznitelikleri kullanılır.
 */
'use strict';
window.AnahtarDekor = (() => {
  const K = window.AnahtarKarakter;
  const { shade } = K;
  const f = (n) => Math.round(n * 100) / 100;
  const rnd = (i, m) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (x - Math.floor(x)) * m; };
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const SPRING = { sonbahar: ['#d9822b', '#c4552a', '#e8b23a', '#a8432a'], kis: ['#e9eef3', '#ffffff'], ilkbahar: ['#7fb35a', '#9bc96f', '#e9a9bb'], yaz: ['#4f8a34', '#3f7a2a', '#6aa547'] };

  const rect = (x, y, w, h, fill, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(Math.max(0, h))}" fill="${fill}" ${extra}/>`;
  /** Görünen genişliği kaplayan düz şerit */
  const band = (api, y, h, fill, extra = '') => rect(api.cover.x - 2, y, api.cover.w + 4, h, fill, extra);
  const hills = (y0, a, fill) => `<path d="M0 ${y0}C50 ${y0 - a} 100 ${y0 - a} 150 ${y0 - a * 0.4}S250 ${y0 + a * 0.1} 300 ${y0 - a * 0.5}S400 ${y0 - a * 1.1} 450 ${y0 - a * 0.6}S550 ${y0 + a * 0.2} 600 ${y0}V268H0Z" fill="${fill}"/>`;

  function leafTree(x, base, s, season, i) {
    const c = SPRING[season];
    let o = `<path d="M${f(x - 3 * s)} ${base}L${f(x - 1.4 * s)} ${f(base - 40 * s)}h${f(2.8 * s)}L${f(x + 3 * s)} ${base}Z" fill="#5a4030"/><path d="M${x} ${f(base - 30 * s)}l${f(-11 * s)} ${f(-14 * s)}M${x} ${f(base - 34 * s)}l${f(12 * s)} ${f(-15 * s)}" stroke="#5a4030" stroke-width="${f(2 * s)}" fill="none"/>`;
    if (season === 'kis') return o + `<ellipse cx="${f(x - 9 * s)}" cy="${f(base - 45 * s)}" rx="${f(7 * s)}" ry="${f(2.4 * s)}" fill="#fff"/><ellipse cx="${f(x + 10 * s)}" cy="${f(base - 50 * s)}" rx="${f(7 * s)}" ry="${f(2.4 * s)}" fill="#fff"/>`;
    for (const [dx, dy, r] of [[-13, -46, 12], [13, -48, 12], [0, -60, 14], [-6, -52, 11], [8, -55, 11], [0, -42, 12]]) o += `<circle cx="${f(x + dx * s)}" cy="${f(base + dy * s)}" r="${f(r * s)}" fill="${c[(i + (dx > 0 ? 1 : 0) + (dy < -50 ? 2 : 0)) % c.length]}"/>`;
    for (let j = 0; j < 12; j++) o += `<circle cx="${f(x + (rnd(i * 13 + j, 38) - 19) * s)}" cy="${f(base - (40 + rnd(i * 7 + j, 28)) * s)}" r="${f((1.5 + (j % 3)) * s)}" fill="${shade(c[(i + j) % c.length], j % 2 ? 0.2 : -0.16)}"/>`;
    return o;
  }
  function pine(x, base, s, season, color = '#2f5a3a') {
    let o = rect(x - 2.4 * s, base - 14 * s, 4.8 * s, 14 * s, '#4e3524');
    for (const [dy, w, h] of [[-12, 22, 22], [-26, 18, 20], [-40, 13, 20]]) {
      o += `<path d="M${f(x - w * s)} ${f(base + dy * s)}L${x} ${f(base + (dy - h) * s)}L${f(x + w * s)} ${f(base + dy * s)}Q${x} ${f(base + (dy + 4) * s)} ${f(x - w * s)} ${f(base + dy * s)}Z" fill="${color}"/>`;
      if (season === 'kis') o += `<path d="M${f(x - w * 0.5 * s)} ${f(base + (dy - h * 0.5) * s)}L${x} ${f(base + (dy - h) * s)}L${f(x + w * 0.5 * s)} ${f(base + (dy - h * 0.5) * s)}Z" fill="#f4f8fc"/>`;
    }
    return o;
  }
  function cityLine(color, night, y = 214) {
    const mosque = (x, s) => `<path d="M${x - 34 * s} ${y}v-${14 * s}h${12 * s}c0-${9 * s} ${6 * s}-${13 * s} ${10 * s}-${13 * s}c${1 * s}-${12 * s} ${9 * s}-${17 * s} ${12 * s}-${18 * s}v-${4 * s}h${1.4 * s}v${4 * s}c${3 * s} ${1 * s} ${11 * s} ${6 * s} ${12 * s} ${18 * s}c${4 * s} 0 ${10 * s} ${4 * s} ${10 * s} ${13 * s}h${12 * s}v${14 * s}Z"/>`
      + [-42, 42].map((d) => { const h = 54 * s, mx = x + d * s; return `<path d="M${mx - 1.7 * s} ${y}v-${h}h-${1 * s}v-2h${1.2 * s}v-${6 * s}l${1.5 * s}-${10 * s}l${1.5 * s} ${10 * s}v${6 * s}h${1.2 * s}v2h-${1 * s}v${h}Z"/>`; }).join('');
    const tower = (x) => `<path d="M${x - 8} ${y}v-40h-1.6v-4h2.6v-7h14v7h2.6v4h-1.6v40Z"/><path d="M${x - 8} ${y - 51}L${x} ${y - 68}L${x + 8} ${y - 51}Z"/>`;
    let o = `<g fill="${color}">${mosque(122, 0.8)}${tower(276)}${mosque(430, 0.58)}${[0, 44, 62, 180, 196, 336, 352, 520, 556, 578].map((x, i) => `<path d="M${x} ${y}v-${8 + (i % 4) * 5}l8-5l8 5v${8 + (i % 4) * 5}Z"/>`).join('')}${rect(0, y - 4, 600, 6, color)}</g>`;
    if (night) o += range(30).map((i) => `<rect x="${f(rnd(i * 7, 590))}" y="${f(y - 14 + rnd(i * 13, 10))}" width="1.600" height="2.200" fill="#ffd37a"/>`).join('');
    return o;
  }
  /** Dalgalanan Türk bayrağı: resmî oranlar (G: yükseklik, boy 1,5G; ay-yıldız yerleşimi) */
  function flag(api, parent, x, y, G, ph = 0) {
    const g = api.g(parent, '<path class="b" fill="#e30a17"/><g class="ay"><circle cx="0" cy="0" r="1" fill="#fff"/><circle cx="0" cy="0" r="1" fill="#e30a17"/></g><path class="yildiz" fill="#fff"/>');
    const body = g.querySelector('.b'), [outer, inner] = g.querySelectorAll('.ay circle'), star = g.querySelector('.yildiz');
    api.tick((t) => {
      const wave = (u) => Math.sin(t * 3.2 + ph - u * 3.6) * G * 0.07 * u;
      const top = [], bot = [];
      for (let i = 0; i <= 12; i++) { const u = i / 12; top.push(`${f(x + u * 1.5 * G)} ${f(y + wave(u))}`); bot.unshift(`${f(x + u * 1.5 * G)} ${f(y + G + wave(u))}`); }
      body.setAttribute('d', `M${top.join('L')}L${bot.join('L')}Z`);
      const set = (el, cx, cy, r) => { el.setAttribute('cx', f(cx)); el.setAttribute('cy', f(cy)); el.setAttribute('r', f(r)); };
      set(outer, x + 0.5 * G, y + 0.5 * G + wave(0.33), 0.25 * G);
      set(inner, x + 0.5625 * G, y + 0.5 * G + wave(0.37), 0.2 * G);
      const sx = x + 0.821 * G, sy = y + 0.5 * G + wave(0.55), R = 0.125 * G;
      star.setAttribute('d', 'M' + range(10).map((i) => { const a = Math.PI + (i * Math.PI) / 5, r = i % 2 ? R * 0.382 : R; return `${f(sx + Math.cos(a) * r)} ${f(sy + Math.sin(a) * r)}`; }).join('L') + 'Z');
    });
    return g;
  }
  /** Küçük el bayrağı (kalabalık ve süslemeler için) */
  const miniFlag = (x, y, s) => `<path d="M${x} ${y}h${12 * s}v${8 * s}h-${12 * s}Z" fill="#e30a17"/><circle cx="${f(x + 4 * s)}" cy="${f(y + 4 * s)}" r="${f(2.2 * s)}" fill="#fff"/><circle cx="${f(x + 4.7 * s)}" cy="${f(y + 4 * s)}" r="${f(1.75 * s)}" fill="#e30a17"/><circle cx="${f(x + 7.4 * s)}" cy="${f(y + 4 * s)}" r="${f(0.9 * s)}" fill="#fff"/>`;

  /** İç mekân penceresi: dışarıda gökyüzü, mevsim dalı, şehir ve hava */
  function windowView(api, parent, x, y, w, h, opts = {}) {
    const id = api.uid('pen'), night = api.part === 'gece';
    let o = `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${opts.rx || 3}"/></clipPath><g clip-path="url(#${id})">${rect(x, y, w, h, 'url(#camG)')}`;
    if (night) o += range(18).map((i) => `<circle cx="${f(x + rnd(i * 9, w))}" cy="${f(y + rnd(i * 17, h * 0.7))}" r=".9" fill="#fff"/>`).join('') + `<circle cx="${x + w * 0.74}" cy="${y + h * 0.24}" r="9" fill="#f4f0dc"/><circle cx="${x + w * 0.74 + 4}" cy="${y + h * 0.24 - 2}" r="8" fill="${api.sky[1]}"/>`;
    else if (api.wx === 'yok' || api.wx === 'acik') o += `<circle cx="${x + w * 0.76}" cy="${y + h * 0.24}" r="9" fill="${api.part === 'gun' ? '#fff4bf' : '#ffcf86'}"/>`;
    if (opts.city !== false) o += `<g transform="translate(${x - 140} ${y + h - 214 * 0.62}) scale(.62)">${cityLine(night ? '#151c44' : '#7c8aa8', night)}</g>`;
    o += `<g transform="translate(${x + 8} ${y + h + 6})">${leafTree(10, 0, 0.8, api.season, 2)}</g>`;
    o += '<g class="hava"></g></g>';
    const g = api.g(parent, o);
    const wxLayer = g.querySelector('.hava');
    const wet = api.wx === 'yagmur' || api.wx === 'firtina', snowy = api.wx === 'kar';
    if (wet || snowy) {
      wxLayer.innerHTML = range(wet ? 26 : 22).map(() => (wet ? '<path d="M0 0l-2.400 8" stroke="#dbe8f6" stroke-width=".9"/>' : '<circle r="1.500" fill="#fff"/>')).join('');
      const drops = Array.from(wxLayer.children);
      api.tick((t) => drops.forEach((d, i) => { const u = (t * (wet ? 1.5 : 0.22) + rnd(i, 1)) % 1; d.setAttribute('transform', `translate(${f(x + rnd(i * 3 + 1, w) + (snowy ? Math.sin(t + i) * 4 : -u * 12))} ${f(y - 8 + u * (h + 12))})`); }));
    }
    api.g(parent, `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${opts.rx || 3}" fill="none" stroke="${opts.frame || '#7a5a40'}" stroke-width="4"/><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h * 0.46}h${w}" stroke="${opts.frame || '#7a5a40'}" stroke-width="2.600"/><rect x="${x - 5}" y="${y + h + 1}" width="${w + 10}" height="5" fill="${opts.frame || '#7a5a40'}"/>`);
    if (opts.curtain) api.g(parent, `<path d="M${x - 14} ${y - 6}h22C${x + 2} ${y + h * 0.5} ${x - 2} ${y + h * 0.7} ${x - 14} ${y + h + 10}ZM${x + w + 14} ${y - 6}h-22C${x + w - 2} ${y + h * 0.5} ${x + w + 2} ${y + h * 0.7} ${x + w + 14} ${y + h + 10}Z" fill="${opts.curtain}"/><path d="M${x - 18} ${y - 8}h${w + 36}" stroke="#5e3e28" stroke-width="3.600" stroke-linecap="round"/>`);
  }
  function room(api, wall, wainscot, floor) {
    api.g(api.back, band(api, api.cover.y - 4, 262 - api.cover.y + 4, wall)
      + range(Math.ceil(api.cover.w / 26) + 1).map((i) => rect(api.cover.x + i * 26, api.cover.y, 9, 206 - api.cover.y, shade(wall, 0.06))).join('')
      + (wainscot ? band(api, 204, 50, wainscot) + band(api, 202, 3.4, shade(wainscot, -0.22)) : '')
      + band(api, 250, 4, shade(floor, -0.35)) + band(api, 253, api.cover.y + api.cover.h - 250, floor)
      + range(5).map((i) => band(api, 261 + i * 9 + i * i, 1.2, shade(floor, -0.18))).join('')
      + range(Math.ceil(api.cover.w / 70) + 1).map((i) => `<path d="M${f(api.cover.x + i * 70)} 254L${f(api.cover.x + i * 70 + (api.cover.x + i * 70 - 300) * 0.5)} 340" stroke="${shade(floor, -0.18)}" stroke-width="1"/>`).join(''));
  }
  const lampGlow = (api, x, y, r) => (api.part !== 'gun' ? `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#lampG)"/>` : '');
  const ceilingLamp = (api, x, y, color = '#c2703a') => `<path d="M${x} ${api.cover.y - 4}V${y}" stroke="#3a2f26" stroke-width="1.600"/>${lampGlow(api, x, y + 14, 62)}<path d="M${x - 18} ${y + 14}Q${x} ${y - 10} ${x + 18} ${y + 14}Z" fill="${color}"/><ellipse cx="${x}" cy="${y + 15}" rx="8" ry="3" fill="#fff3c4"/>`;
  const steam = (api, parent, x, y) => {
    const g = api.g(parent, range(3).map(() => '<path d="M0 0q-4-5 0-10t0-10" stroke="#fff" stroke-width="1.600" fill="none" stroke-linecap="round"/>').join(''));
    const s = Array.from(g.children);
    api.tick((t) => s.forEach((p, i) => { const u = (t * 0.5 + i / 3) % 1; p.setAttribute('transform', `translate(${f(x + (i - 1) * 4 + Math.sin(t * 2 + i) * 2)} ${f(y - u * 18)})`); p.setAttribute('opacity', f(0.7 * Math.sin(Math.PI * u))); }));
  };
  const ground = (api, top, base, path) => api.g(api.back, band(api, 251, 26, top) + band(api, 276, Math.max(0, api.cover.y + api.cover.h - 274), 'url(#deepG)') + (path ? band(api, 254.5, 19, path) + band(api, 253.5, 1.600, shade(path, -0.3)) + band(api, 273.5, 2.200, shade(path, -0.38)) : '') + (base || ''));
  const stones = (color, n = 20) => range(3).map((row) => range(600 / n).map((i) => `<rect x="${i * n + (row % 2) * (n / 2)}" y="${f(256 + row * 5.9)}" width="${f(n - 3 - rnd(i + row * 7, 3))}" height="4.600" rx="2" fill="${shade(color, (rnd(i * 3 + row, 20) - 11) / 100)}"/>`).join('')).join('');
  const tufts = (color, y = 300) => [[46, 0.6], [236, 0.4], [381, 0.66], [534, 0.46]].map(([x, s]) => `<path d="${range(15).map((i) => `M${f(x + (i - 7) * 3.2 * s)} ${y + 8}q${f((i - 7) * 0.9 * s)} ${f(-12 * s)} ${f((i - 7) * 2.6 * s)} ${f(-(21 - Math.abs(i - 7) * 1.7) * s)}`).join('')}" stroke="${color}" stroke-width="${f(2.2 * s)}" fill="none" stroke-linecap="round" opacity=".8"/>`).join('');

  /* Deniz: katmanlı dalga çizgileri, güneşin sudaki yansıması */
  function sea(api, y0, y1, color, speed = 6) {
    const night = api.part === 'gece';
    const c = night ? shade(color, -0.55) : api.part === 'aksam' ? '#7a6a8c' : color;
    api.g(api.back, band(api, y0, y1 - y0, c) + band(api, y0, 3, shade(c, 0.22)));
    for (let k = 0; k < 4; k++) {
      const y = y0 + 7 + k * ((y1 - y0 - 8) / 4), w = 34 + k * 9;
      const g = api.g(api.back, range(Math.ceil(api.cover.w / w) + 3).map((i) => `<path d="M${f(api.cover.x + (i - 1) * w)} ${f(y)}q${w * 0.25} ${-2 - k * 0.5} ${w * 0.5} 0" stroke="${shade(c, 0.28 + k * 0.05)}" stroke-width="${f(1 + k * 0.25)}" fill="none" opacity=".7"/>`).join(''));
      api.tick((t) => g.setAttribute('transform', `translate(${f(((t * speed * (0.5 + k * 0.3) * (k % 2 ? -1 : 1)) % w))} ${f(Math.sin(t * 1.3 + k) * 0.8)})`));
    }
    const shine = api.g(api.back, range(9).map((i) => `<rect x="${f(api.sunX - 12 + rnd(i, 10))}" y="${f(y0 + 3 + i * ((y1 - y0 - 6) / 9))}" width="${f(8 + rnd(i * 5, 16))}" height="1.4" fill="${night ? '#dfe6ff' : '#fff3c8'}"/>`).join(''));
    api.tick((t) => Array.from(shine.children).forEach((r, i) => r.setAttribute('opacity', f(0.25 + 0.5 * Math.abs(Math.sin(t * 2.3 + i * 1.7))))));
  }
  function ferry(api, y, s, speed, parent = api.back) {
    const g = api.g(parent, `<path d="M-60-8H62L48 8H-48Z" fill="#f4f1e8"/><path d="M-52 3H54L48 8H-48Z" fill="#23283a"/><rect x="-40" y="-22" width="76" height="14" rx="2" fill="#fbf8ef"/><rect x="-26" y="-33" width="46" height="11" rx="2" fill="#f1ede0"/>${range(9).map((i) => rect(-36 + i * 8, -18, 4.4, 5.4, api.part === 'gece' ? '#ffd98a' : '#5d7896')).join('')}${range(5).map((i) => rect(-21 + i * 8, -30, 4.4, 5, api.part === 'gece' ? '#ffd98a' : '#5d7896')).join('')}<rect x="-6" y="-48" width="13" height="16" fill="#f0e9d8"/><rect x="-6" y="-48" width="13" height="5" fill="#a8322d"/><rect x="-6" y="-53" width="13" height="5" fill="#1e2028"/><g class="duman" fill="#e8e6e0">${range(4).map(() => '<circle r="4"/>').join('')}</g><path d="M-62 9q10 3 22 0t22 0t22 0t22 0t22 0t18 0" stroke="#eef8fb" stroke-width="2" fill="none"/>`);
    const smoke = Array.from(g.querySelectorAll('.duman circle'));
    api.tick((t) => {
      const span = api.cover.w + 260, x = api.cover.x - 130 + ((t * speed + span * 0.45) % span);
      g.setAttribute('transform', `translate(${f(x)} ${f(y + Math.sin(t * 1.4) * 0.8)}) scale(${s})`);
      smoke.forEach((c, i) => { const u = (t * 0.35 + i / 4) % 1; c.setAttribute('cx', f(-1 - u * 38)); c.setAttribute('cy', f(-56 - u * 16)); c.setAttribute('r', f(3 + u * 7)); c.setAttribute('opacity', f(0.7 * (1 - u))); });
    });
  }
  /* Kalabalık: arkada duran, küçük bayrak sallayan insanlar */
  function crowd(api, parent, y, flags) {
    const colors = ['#3a3f58', '#5a4a48', '#4a5a50', '#6a5a70', '#7a4a3a', '#394a60'];
    const first = Math.floor(api.cover.x / 24) - 1, last = Math.ceil((api.cover.x + api.cover.w) / 24) + 1;
    let o = '';
    for (let i = first; i <= last; i++) {
      const x = i * 24 + rnd(i, 9), h = rnd(i * 7, 9), c = colors[Math.abs(i) % colors.length];
      o += `<g class="kisi"><path d="M${f(x - 9)} ${y + 14}v-14q0-10 9-10t9 10v14Z" fill="${c}"/><circle cx="${f(x)}" cy="${f(y - 16 - h * 0.3)}" r="6" fill="${i % 3 ? '#c99a78' : '#a97a5a'}"/><path d="M${f(x - 6)} ${f(y - 17 - h * 0.3)}q1-8 6-7t6 7Z" fill="#2c2018"/>${flags && i % 2 === 0 ? `<g class="el"><path d="M${f(x + 7)} ${y - 4}v-26" stroke="#d9cfba" stroke-width="1.4"/>${miniFlag(x + 7.6, y - 30, 1)}</g>` : ''}</g>`;
    }
    const g = api.g(parent, o);
    const hands = Array.from(g.querySelectorAll('.el'));
    api.tick((t) => hands.forEach((e, i) => { const m = /M([\d.-]+) /.exec(e.firstChild.getAttribute('d')); e.setAttribute('transform', `rotate(${f(Math.sin(t * 3 + i) * 9)} ${m ? m[1] : 0} ${y - 4})`); }));
  }

  /* ====================================================================== SETLER */
  const SETS = {
    sahil(api) {
      api.skyBase();
      api.strip(api.back, 0.03, cityLine(api.part === 'gece' ? '#141a3c' : '#8c97b4', api.part !== 'gun', 212) + '<g stroke="#8a93ad" stroke-width="1.400" fill="none" opacity=".75"><path d="M486 212v-34M560 212v-34M470 205Q486 176 523 197Q548 176 580 205M470 206h110"/></g>');
      sea(api, 212, 252, '#4f8fb0');
      ferry(api, 229, 0.62, 9);
      ground(api, '#b3a894', '', '#cfc4ae');
      api.strip(api.back, 1, stones('#cfc4ae'));
      api.strip(api.back, 1, range(25).map((i) => rect(i * 24, 236, 3, 19, '#2f3b46')).join('') + rect(0, 235, 600, 3.200, '#394855') + rect(0, 245, 600, 1.800, '#394855'));
      api.strip(api.back, 0.8, [130, 450].map((x) => `${lampGlow(api, x, 150, 40)}<path d="M${x} 254V160" stroke="#25241f" stroke-width="3"/><path d="M${x - 6} 146h12l-3 14h-6Z" fill="${api.part !== 'gun' ? '#ffe7a6' : '#cfdbdc'}" stroke="#25241f" stroke-width="1.400"/>`).join(''));
      api.strip(api.fg, 1.35, [70, 372].map((x) => `<path d="M${x} 300v-16q8-6 16 0v16Z" fill="#33363c"/><ellipse cx="${x + 8}" cy="283" rx="11" ry="3.600" fill="#484c54"/>`).join(''));
    },
    vapur(api) {
      api.skyBase();
      const far = api.g(api.back, range(Math.ceil(api.cover.w / 600) + 3).map((i) => `<g transform="translate(${(Math.floor(api.cover.x / 600) + i - 1) * 600} 0)">${cityLine(api.part === 'gece' ? '#141a3c' : '#8794b2', api.part !== 'gun', 204)}</g>`).join(''));
      api.tick((t) => far.setAttribute('transform', `translate(${f(-((t * 7) % 600))} 0)`));
      sea(api, 204, 258, '#3f7fa2', 34);
      api.g(api.back, band(api, 256, api.cover.y + api.cover.h - 254, '#9a7048') + range(14).map((i) => band(api, 262 + i * 7 + i * i * 0.6, 1.100, '#6e4c30')).join('') + band(api, 255, 3, '#5a3c24'));
      api.g(api.back, range(Math.ceil(api.cover.w / 22) + 2).map((i) => rect(api.cover.x + i * 22, 224, 3, 33, '#f1ede2')).join('') + band(api, 221, 4.6, '#7a4a2c') + band(api, 238, 2.4, '#f1ede2'));
      api.g(api.back, '<circle cx="396" cy="236" r="13" fill="none" stroke="#e8602c" stroke-width="7"/><path d="M396 223v7M396 242v7M383 236h7M402 236h7" stroke="#fbf7ee" stroke-width="7"/>'
        + `<path d="M452 258V96Q452 84 466 84H760V258Z" fill="#f1ede2"/><path d="M452 100h308" stroke="#a8322d" stroke-width="6"/>${[484, 524, 564].map((x) => `<circle cx="${x}" cy="150" r="13" fill="${api.part === 'gece' ? '#ffd98a' : '#8fb4cc'}" stroke="#7d8890" stroke-width="3.600"/>`).join('')}<rect x="470" y="188" width="30" height="70" rx="3" fill="#c9c2b0"/>`);
    },
    ev(api) {
      const wall = { sonbahar: '#e7cfa8', kis: '#d6d3e3', ilkbahar: '#dfe9d2', yaz: '#f2e6cc' }[api.season];
      room(api, wall, '#c5a37c', '#8a5e3c');
      api.g(api.back, ceilingLamp(api, 262, 34));
      windowView(api, api.back, 336, 82, 104, 104, { curtain: api.season === 'kis' ? '#7a2f3a' : api.season === 'yaz' ? '#d98a54' : '#9c3b30' });
      const clk = api.g(api.back, '<circle cx="204" cy="100" r="19" fill="#fbf6ea" stroke="#6e4a2e" stroke-width="3.600"/><path d="M204 85v3M204 112v3M189 100h3M216 100h3" stroke="#3a2a1c" stroke-width="1.400"/><path class="a" d="M204 100v-9" stroke="#241a10" stroke-width="2.600" stroke-linecap="round"/><path class="d" d="M204 100v-14" stroke="#241a10" stroke-width="1.400" stroke-linecap="round"/>');
      api.tick((t) => { clk.querySelector('.a').setAttribute('transform', `rotate(${f((api.hour % 12) * 30 + 5 + t * 0.2)} 204 100)`); clk.querySelector('.d').setAttribute('transform', `rotate(${f(t * 6)} 204 100)`); });
      api.g(api.back, `<rect x="238" y="102" width="52" height="38" rx="2" fill="#f7efdc" stroke="#7a5230" stroke-width="3.600"/><path d="M241 134l14-16l9 9l8-11l15 18Z" fill="#7d9a6a"/><circle cx="277" cy="113" r="5" fill="#f2b84a"/>
        <rect x="140" y="132" width="62" height="122" fill="#6e4a2e"/>${[0, 1, 2, 3].map((r) => rect(143, 136 + r * 30, 56, 26, '#4e321e') + range(9).map((i) => rect(145 + i * 6, 140 + r * 30 + rnd(i + r * 11, 7), 4.800, 22 - rnd(i + r * 11, 7), ['#a8322d', '#3a5674', '#5d6b4a', '#c88a1e', '#e7dcc0', '#6a4fb0'][(i + r * 2) % 6])).join('')).join('')}
        <path d="M470 254V150" stroke="#3a2f26" stroke-width="3"/>${lampGlow(api, 470, 150, 58)}<path d="M454 152l8-26h16l8 26Z" fill="${api.part !== 'gun' ? '#ffdf9a' : '#e9d4a8'}"/><ellipse cx="470" cy="256" rx="15" ry="3.600" fill="#3a2f26"/>
        <path d="M112 254l-4-24h26l-4 24Z" fill="#b8653a"/><path d="M121 230C108 214 108 200 114 192C122 204 124 214 121 230ZM121 230C128 208 140 198 146 200C142 214 134 224 121 230ZM121 230C118 210 122 190 128 184C134 200 130 218 121 230Z" fill="#4f7a3a"/>
        <ellipse cx="300" cy="270" rx="132" ry="9" fill="#9c3b30" opacity=".85"/><ellipse cx="300" cy="270" rx="108" ry="6.600" fill="none" stroke="#e8c88a" stroke-width="1.800"/>
        <rect x="362" y="230" width="44" height="6" rx="2" fill="#7a4e30"/><path d="M368 236l-3 20M400 236l3 20" stroke="#5a3822" stroke-width="3.400"/><path d="M374 229c-1-10 3-13 9-13s10 3 9 13Z" fill="#c9d3d8"/><path d="M392 221q8-1 8-8" stroke="#c9d3d8" stroke-width="2.600" fill="none"/><circle cx="383" cy="214.500" r="2.400" fill="#8a949a"/><path d="M397 222h7q-2 4-.6 7h-6q1.400-3-.4-7Z" fill="#a8321c"/>`);
      steam(api, api.back, 383, 210);
      return { indoor: true };
    },
    mutfak(api) {
      const tile = { sonbahar: '#e9dcc0', kis: '#dbe4ec', ilkbahar: '#dcebdd', yaz: '#f4ead0' }[api.season];
      room(api, tile, null, '#a8805a');
      api.g(api.back, range(Math.ceil((252 - Math.max(api.cover.y, -120)) / 18)).map((i) => band(api, 234 - i * 18, 0.9, shade(tile, -0.12))).join('') + range(Math.ceil(api.cover.w / 18) + 1).map((i) => rect(api.cover.x + i * 18, Math.max(api.cover.y, -120), 0.9, 360, shade(tile, -0.12))).join(''));
      windowView(api, api.back, 200, 96, 86, 82, { curtain: '#6a8a5a' });
      api.g(api.back, `${ceilingLamp(api, 330, 24, '#5d6b4a')}<path d="M334 118h138" stroke="#7a4e30" stroke-width="5"/>${[342, 362, 384, 404, 428, 450].map((x, i) => `<rect x="${x}" y="${99 - (i % 2) * 5}" width="14" height="${17 + (i % 2) * 5}" rx="3" fill="${['#d9663a', '#e8c25a', '#8a9a4a', '#b8442c', '#e7dcc0', '#7a5a9a'][i]}" opacity=".95"/><rect x="${x + 2}" y="${96 - (i % 2) * 5}" width="10" height="4" fill="#5e3e28"/>`).join('')}
        <path d="M186 70h82" stroke="#4a4038" stroke-width="2"/>${[198, 226, 252].map((x, i) => `<path d="M${x} 70v${8 + i * 2}" stroke="#4a4038" stroke-width="1.400"/><circle cx="${x}" cy="${86 + i * 2}" r="${9 - i}" fill="#6a4a34" stroke="#c98a52" stroke-width="1.600"/>`).join('')}
        <rect x="334" y="214" width="190" height="7" fill="#7a5a40"/><rect x="338" y="221" width="182" height="34" fill="#d8c3a0"/>${[346, 392, 438, 484].map((x) => `<rect x="${x}" y="225" width="38" height="26" rx="2" fill="#c9b08a"/><circle cx="${x + 19}" cy="231" r="1.800" fill="#5e3e28"/>`).join('')}
        <rect x="346" y="209" width="44" height="6" fill="#2d2b26"/><ellipse cx="368" cy="209" rx="14" ry="2.400" fill="#ff8a2a" opacity=".85" class="kor"/>
        <path d="M356 208v-18h26v18Z" fill="#8e9aa2"/><path d="M354 190h30" stroke="#6d787f" stroke-width="3.600"/><path d="M382 195h9v4h-9" stroke="#6d787f" stroke-width="2.600" fill="none"/><circle cx="369" cy="186" r="2.600" fill="#4a5258"/>
        <path d="M428 214q-3-17 12-18q15 1 12 18Z" fill="#c96a3a"/><path d="M450 202q9-2 8-9" stroke="#c96a3a" stroke-width="3" fill="none"/><ellipse cx="480" cy="212" rx="16" ry="3" fill="#e8d8b8"/><circle cx="474" cy="208" r="4.600" fill="#c8302a"/><circle cx="483" cy="207" r="4.600" fill="#e8862a"/><circle cx="490" cy="209" r="3.600" fill="#7a9a3a"/>
        <rect x="128" y="140" width="52" height="115" rx="5" fill="#e9edf0"/><path d="M128 178h52M170 154v14M170 188v26" stroke="#aab4ba" stroke-width="2.600"/><circle cx="140" cy="160" r="3.600" fill="#e0513b"/><circle cx="150" cy="156" r="3" fill="#f2af44"/>`);
      steam(api, api.back, 369, 182);
      return { indoor: true };
    },
    ofis(api) {
      room(api, '#dfe2ea', '#b9bfcc', '#6a7286');
      const x = 156, y = 62, w = 300, h = 118;
      windowView(api, api.back, x, y, w, h, { city: false, frame: '#5a6272', rx: 2 });
      const night = api.part === 'gece';
      api.g(api.back, range(12).map((i) => { const bw = 18 + rnd(i * 3, 14), bh = 30 + rnd(i * 7, 62), bx = x + 3 + i * 25; return rect(bx, y + h - bh, Math.min(bw, x + w - bx - 3), bh - 2, night ? '#1b2248' : ['#8d9ab4', '#9aa6bd', '#7c89a6'][i % 3]) + range(Math.floor(bh / 11)).map((r) => range(3).map((c) => (bx + 3 + c * 6 < x + w - 5 ? rect(bx + 3 + c * 6, y + h - bh + 5 + r * 11, 3.2, 5, night || api.part === 'aksam' ? (rnd(i * 31 + r * 7 + c, 1) > 0.4 ? '#ffd98a' : '#2b335c') : '#d6e2f0') : '')).join('')).join(''); }).join('')
        + range(4).map((i) => rect(x + (i * w) / 4, y, 3, h, '#5a6272')).join('') + rect(x, y + h - 2, w, 4, '#5a6272'));
      api.g(api.back, `${range(5).map((i) => `<rect x="${70 + i * 130}" y="${Math.max(api.cover.y + 8, -40)}" width="70" height="9" rx="3" fill="#fdfdf6" opacity=".9"/>`).join('')}
        <path d="M118 254l-5-26h30l-5 26Z" fill="#7a5a46"/><path d="M128 228C112 212 110 196 118 186C128 198 132 212 128 228ZM128 228C134 206 150 196 156 200C150 216 140 224 128 228ZM128 228C124 206 130 188 138 180C144 198 138 216 128 228Z" fill="#3f7a4a"/>
        <circle cx="494" cy="96" r="16" fill="#fff" stroke="#5a6272" stroke-width="3"/><path d="M494 96V86M494 96l8 4" stroke="#222" stroke-width="1.800" stroke-linecap="round"/>
        <rect x="470" y="188" width="46" height="66" fill="#8c94a4"/>${[192, 213, 234].map((v) => `<rect x="474" y="${v}" width="38" height="17" rx="2" fill="#a4acbc"/><rect x="486" y="${v + 6}" width="14" height="3" rx="1.500" fill="#5a6272"/>`).join('')}
        <rect x="474" y="178" width="12" height="10" fill="#c88a1e"/><rect x="490" y="174" width="8" height="14" fill="#a8322d"/><rect x="500" y="176" width="9" height="12" fill="#3a5674"/>`);
      return { indoor: true };
    },
    toplanti(api) {
      room(api, '#e6e0d4', '#bfae94', '#6e5a48');
      windowView(api, api.back, 146, 84, 74, 96, { frame: '#6a5440', curtain: '#8a6a4a' });
      api.g(api.back, `${ceilingLamp(api, 300, 20, '#3a3866')}<rect x="334" y="76" width="128" height="94" rx="3" fill="#fbfbf8" stroke="#555" stroke-width="3"/><path d="M344 158h110M344 158V88" stroke="#7a7a7a" stroke-width="1.200"/><path d="M398 76V62M398 170v10" stroke="#555" stroke-width="2.600"/><text x="398" y="93" text-anchor="middle" class="tabela koyu">PLAN</text>`);
      const bars = api.g(api.back, range(6).map((i) => rect(350 + i * 17, 150, 11, 8, ['#3a3866', '#5d6b4a', '#c88a1e', '#a8322d', '#3f7a8c', '#6a4fb0'][i])).join('') + '<path class="egri" d="" stroke="#e0513b" stroke-width="2.200" fill="none"/>');
      api.tick((t) => { const grow = Math.min(1, ((t % 12) / 4)); Array.from(bars.querySelectorAll('rect')).forEach((r, i) => { const h = (14 + i * 7 + (i % 2) * 6) * grow; r.setAttribute('y', f(158 - h)); r.setAttribute('height', f(h)); }); bars.querySelector('.egri').setAttribute('d', 'M' + range(6).map((i) => `${355 + i * 17} ${f(158 - (22 + i * 8) * grow)}`).join('L')); });
      return { indoor: true };
    },
    orman(api) {
      api.skyBase();
      const dark = api.part === 'gece';
      api.strip(api.back, 0.06, range(24).map((i) => pine(i * 26 + rnd(i, 10), 234, 1.1 + rnd(i * 3, 0.9), api.season, dark ? '#101c30' : '#4a6a60')).join(''));
      /* orman zemini: ağaçların arkasında gök görünmez */
      api.g(api.back, band(api, 230, 23, dark ? '#0f1c18' : api.season === 'kis' ? '#c9d6de' : api.season === 'sonbahar' ? '#6a4c2c' : '#3f6430'));
      api.strip(api.back, 0.28, range(11).map((i) => (i % 3 === 1 ? leafTree(i * 55 + 20, 244, 1.5, api.season, i) : pine(i * 55 + 14, 244, 1.5 + rnd(i * 7, 0.7), api.season, dark ? '#12261f' : ['#2f5a3a', '#3b6a40', '#264c34'][i % 3]))).join(''));
      api.g(api.back, range(4).map((i) => `<path d="M${170 + i * 90} ${api.cover.y}L${200 + i * 90} ${api.cover.y}L${120 + i * 90} 262L${70 + i * 90} 262Z" fill="#fff4c4" opacity="${api.part === 'gun' || api.part === 'safak' ? 0.09 : 0.02}" class="isin"/>`).join(''));
      api.strip(api.back, 0.7, [64, 238, 455].map((x, i) => `<path d="M${x - 11} 258C${x - 6} 180 ${x - 9} 80 ${x - 5} -220H${x + 7}C${x + 10} 80 ${x + 6} 180 ${x + 13} 258Z" fill="${dark ? '#1c140f' : ['#5a3e2a', '#4e3626', '#634430'][i]}"/><path d="M${x - 3} 236V120M${x + 4} 190V60" stroke="#3a281a" stroke-width="1.600" opacity=".7"/>`).join(''));
      const earth = api.season === 'kis' ? '#dfe7ee' : api.season === 'sonbahar' ? '#7a5a34' : '#4e7a38';
      ground(api, earth, '', api.season === 'kis' ? '#c8d2dc' : '#a98c64');
      api.strip(api.back, 1, range(17).map((i) => { const x = i * 36 + rnd(i, 16); return i % 4 === 0 ? `<path d="M${x} 254v-8" stroke="#efe6d2" stroke-width="3"/><path d="M${x - 7} 247q7-11 14 0Z" fill="#c8402c"/><circle cx="${x - 2}" cy="243.500" r="1.100" fill="#fff"/><circle cx="${x + 3}" cy="245" r=".9" fill="#fff"/>` : `<path d="M${x} 255q-9-12-16-9M${x} 255q-3-15-9-17M${x} 255q4-14 11-16M${x} 255q10-10 16-6" stroke="${api.season === 'kis' ? '#aebccb' : '#3f7030'}" stroke-width="2.200" fill="none" stroke-linecap="round"/>`; }).join(''));
      api.strip(api.fg, 1.35, tufts(api.season === 'kis' ? '#9aaaba' : '#2c5222'));
    },
    koy(api) {
      api.skyBase();
      api.strip(api.back, 0.04, hills(206, 34, api.part === 'gece' ? '#27305a' : '#93a8c4'));
      const fields = api.season === 'kis' ? ['#e6edf3', '#d3dde7'] : api.season === 'sonbahar' ? ['#c99b52', '#a8793c'] : api.season === 'yaz' ? ['#d8bc4e', '#8cab4a'] : ['#8fc062', '#b4d274'];
      api.strip(api.back, 0.1, hills(228, 14, fields[0]) + range(7).map((i) => `<path d="M${i * 92} 236l44-14l30 6l-48 18Z" fill="${fields[i % 2]}" opacity=".95"/>`).join(''));
      const house = (x, y, s, wall) => `<rect x="${x}" y="${y - 24 * s}" width="${34 * s}" height="${24 * s}" fill="${wall}"/><path d="M${x - 4 * s} ${y - 23 * s}L${x + 17 * s} ${y - 40 * s}L${x + 38 * s} ${y - 23 * s}Z" fill="${api.season === 'kis' ? '#f4f8fb' : '#b0432c'}"/><rect x="${x + 6 * s}" y="${y - 18 * s}" width="${7 * s}" height="${8 * s}" fill="${api.part !== 'gun' ? '#ffd27a' : '#5a7894'}"/><rect x="${x + 21 * s}" y="${y - 15 * s}" width="${7 * s}" height="${15 * s}" fill="#6e4a30"/>`;
      api.strip(api.back, 0.24, house(40, 240, 1, '#ecdfc6') + house(84, 244, 0.82, '#d9c3a0') + house(300, 238, 1.1, '#f1e6d0') + house(352, 242, 0.9, '#e3cfae') + house(506, 241, 0.95, '#ead9bc')
        + '<path d="M146 242v-62h-2v-4h4v-8l3-13l3 13v8h4v4h-2v62Z" fill="#e8dec8"/><path d="M158 242v-20q16-24 32 0v20Z" fill="#e3d6bb"/><path d="M168 211q6-12 12 0Z" fill="#7d8f9a"/>'
        + [250, 266, 444, 568].map((x) => `<path d="M${x} 242q-9-18 0-52q9 34 0 52Z" fill="${api.season === 'kis' ? '#7a8a8a' : '#4a6a30'}"/>`).join(''));
      api.strip(api.back, 0.58, [118, 420].map((x) => `<path d="M${x - 24} 252q2-34 24-34t24 34Z" fill="${api.season === 'kis' ? '#e9edf0' : '#d8b04a'}"/><path d="M${x - 14} 232q14-9 28 0M${x - 20} 242q20-8 40 0" stroke="#a8842c" stroke-width="1.200" fill="none"/>`).join('')
        + range(25).map((i) => `<path d="M${i * 24 + 6} 255v-19" stroke="#8a6640" stroke-width="3.400"/>`).join('') + '<path d="M0 241h600M0 249h600" stroke="#9a744a" stroke-width="2.200"/>');
      ground(api, api.season === 'kis' ? '#e1e8ee' : '#8a7a44', '', api.season === 'kis' ? '#ced7df' : '#bf9d6c');
      if (api.season === 'yaz') api.strip(api.back, 0.9, range(9).map((i) => { const x = 12 + i * 66 + rnd(i, 30); return `<path d="M${x} 256v-26" stroke="#4d7a2e" stroke-width="2"/>${range(10).map((k) => `<ellipse cx="${f(x + Math.cos(k * 0.63) * 6)}" cy="${f(226 + Math.sin(k * 0.63) * 6)}" rx="3.600" ry="1.800" transform="rotate(${k * 36} ${f(x + Math.cos(k * 0.63) * 6)} ${f(226 + Math.sin(k * 0.63) * 6)})" fill="#f6c431"/>`).join('')}<circle cx="${x}" cy="226" r="4" fill="#5a3a18"/>`; }).join(''));
      api.strip(api.fg, 1.35, tufts(api.season === 'kis' ? '#a9b8c6' : '#5a6a24'));
    },
    dag(api) {
      api.skyBase();
      const peak = (x, y, w, c) => `<path d="M${x - w} 244L${x} ${y}L${x + w} 244Z" fill="${c}"/><path d="M${x - w * 0.3} ${y + (244 - y) * 0.3}L${x} ${y}L${x + w * 0.3} ${y + (244 - y) * 0.3}l-${w * 0.08} 9l-${w * 0.09}-7l-${w * 0.11} 10l-${w * 0.1}-8l-${w * 0.1} 7Z" fill="#f6f9fc"/>`;
      const night = api.part === 'gece';
      api.strip(api.back, 0.03, peak(110, 96, 150, night ? '#222c52' : '#8195b4') + peak(330, 66, 170, night ? '#1c254a' : '#6f84a6') + peak(520, 112, 130, night ? '#27315a' : '#93a5c2'));
      api.strip(api.back, 0.14, hills(228, 28, night ? '#14282a' : api.season === 'kis' ? '#c9d5e0' : '#4f7a54') + range(20).map((i) => pine(i * 31 + rnd(i, 12), 232 - rnd(i * 5, 14), 0.62, api.season, night ? '#0f2220' : '#2f5240')).join(''));
      const hut = (x) => `<rect x="${x}" y="222" width="46" height="26" fill="#8a5a34"/>${range(4).map((i) => rect(x, 227 + i * 6, 46, 1.2, '#5a3820')).join('')}<path d="M${x - 7} 224L${x + 23} 202L${x + 53} 224Z" fill="${api.season === 'kis' ? '#f2f6fa' : '#5e3c24'}"/><rect x="${x + 8}" y="230" width="9" height="9" fill="${api.part !== 'gun' ? '#ffd27a' : '#7a96aa'}"/><rect x="${x + 28}" y="231" width="9" height="17" fill="#4a2e1a"/><rect x="${x + 34}" y="198" width="5" height="14" fill="#6a4a30"/>`;
      api.strip(api.back, 0.4, hills(248, 10, api.season === 'kis' ? '#dbe4ed' : api.season === 'sonbahar' ? '#9a8a4a' : '#6e9c48') + hut(88) + hut(402) + [30, 200, 300, 500].map((x) => pine(x, 248, 1.1, api.season)).join(''));
      ground(api, api.season === 'kis' ? '#e4ecf2' : '#6c8a3c', '', api.season === 'kis' ? '#ccd6df' : '#b09a74');
      api.strip(api.back, 1, range(15).map((i) => { const x = i * 41 + rnd(i, 20); return i % 3 ? `<path d="M${x} 256q6-9 14 0Z" fill="#8e949c"/>` : api.season === 'kis' ? '' : `<path d="M${x} 256v-8" stroke="#4d7a2e" stroke-width="1.200"/><circle cx="${x}" cy="247" r="2.600" fill="${['#f4f0f4', '#a86fd0', '#f2c14e'][(i / 3) % 3]}"/>`; }).join(''));
      api.strip(api.fg, 1.35, tufts(api.season === 'kis' ? '#9fb0c0' : '#41601f'));
    },
    carsi(api) {
      api.skyBase();
      const walls = ['#d9b48c', '#c9a07a', '#e6caa0', '#b98d74', '#d2c0a0'];
      api.strip(api.back, 0.32, range(7).map((i) => { const x = i * 86, top = 92 + (i % 3) * 22; return `${rect(x, top, 86, 254 - top, walls[i % 5])}<path d="M${x - 2} ${top}h90l-6-9h-78Z" fill="#8a4a34"/>${range(2).map((r) => range(3).map((c) => `<path d="M${x + 11 + c * 24} ${top + 36 + r * 36}v-14q7-9 14 0v14Z" fill="${api.part !== 'gun' ? '#ffd27a' : '#6a8498'}" stroke="#7a5238" stroke-width="1.800"/>`).join('')).join('')}<path d="M${x + 18} 254v-40q25-24 50 0v40Z" fill="#6e4a34"/><path d="M${x + 24} 254v-37q19-17 38 0v37Z" fill="${api.part !== 'gun' ? '#f2c46a' : '#4a3426'}"/>`; }).join(''));
      const stripes = [['#a8322d', '#f6efdd'], ['#2f5c5a', '#f2e3bc'], ['#c88a1e', '#fbf3dc'], ['#3a3866', '#e8dcc2']];
      api.strip(api.back, 0.78, [24, 174, 324, 474].map((x, i) => `<path d="M${x + 6} 254V190M${x + 94} 254V190" stroke="#6a4a2e" stroke-width="3.400"/><path d="M${x - 4} 194L${x + 12} 176H${x + 88}L${x + 104} 194Z" fill="${stripes[i][0]}"/>${range(5).map((k) => `<path d="M${x + 6 + k * 20} 194L${x + 18 + k * 17} 176h9L${x + 16 + k * 20} 194Z" fill="${stripes[i][1]}"/>`).join('')}<path d="M${x - 4} 194q6 7 13.500 0t13.500 0t13.500 0t13.500 0t13.500 0t13.500 0t13.500 0t13.500 0" fill="${stripes[i][0]}"/><rect x="${x + 2}" y="226" width="96" height="10" fill="#8a5f3a"/>${range(18).map((k) => `<circle cx="${x + 10 + (k % 9) * 10 + (k > 8 ? 5 : 0)}" cy="${k > 8 ? 218 : 224}" r="4.600" fill="${[['#e8862a', '#c8302a', '#e8c23a'], ['#7a9a3a', '#5d8a2e', '#a8bf3a'], ['#8a2f6a', '#c8466a', '#7a1f3a'], ['#d9b27a', '#b88a4a', '#e8d0a0']][i][k % 3]}"/>`).join('')}<rect x="${x + 6}" y="236" width="88" height="18" fill="#b98d5c"/>`).join(''));
      api.strip(api.back, 0.78, '<path d="M0 132Q150 164 300 132T600 132" stroke="#4a3a2a" stroke-width="1" fill="none"/>' + range(20).map((i) => { const x = 15 + i * 30, y = 132 + Math.sin((i / 20) * Math.PI * 2) * 15 + 4; return `<circle cx="${x}" cy="${f(y)}" r="${api.part !== 'gun' ? 7 : 4}" fill="#ffd97a" opacity="${api.part !== 'gun' ? 0.28 : 0}"/><circle cx="${x}" cy="${f(y)}" r="3" fill="${['#ffcf6a', '#ff9a5a', '#ffe6a0'][i % 3]}"/>`; }).join(''));
      ground(api, '#8a7564', '', '#c3b09a');
      api.strip(api.back, 1, stones('#c3b09a', 18));
    },
    meydan(api) {
      api.skyBase();
      api.g(api.back, range(Math.ceil(api.cover.w / 120) + 2).map((i) => { const x = Math.floor(api.cover.x / 120) * 120 + i * 120 - 60, top = 150 + ((Math.abs(i) * 37) % 36); return `${rect(x, top, 108, 100, ['#c9bca6', '#bfae98', '#d3c8b2'][Math.abs(i) % 3])}${range(4).map((c) => range(Math.floor((236 - top) / 22)).map((r) => rect(x + 12 + c * 24, top + 10 + r * 22, 10, 13, api.part !== 'gun' ? '#ffd98a' : '#71879c')).join('')).join('')}<path d="M${x - 3} ${top}h114l-5-7H${x + 2}Z" fill="#8a7a66"/>`; }).join(''));
      api.g(api.back, [96, 204].map((x, i) => leafTree(x, 252, 1.05, api.season, i)).join('') + leafTree(520, 252, 1.05, api.season, 3));
      api.g(api.back, band(api, 250, api.cover.y + api.cover.h - 248, '#b9ad98') + range(9).map((i) => band(api, 254 + i * 5 + i * i, 1, '#9a8e7a')).join('') + range(Math.ceil(api.cover.w / 36) + 1).map((i) => `<path d="M${f(api.cover.x + i * 36)} 252L${f(api.cover.x + i * 36 + (api.cover.x + i * 36 - 300) * 0.8)} 340" stroke="#9a8e7a" stroke-width="1"/>`).join(''));
      /* anma gününde süs ve el bayrağı yok; direkteki bayrak yarıya iner */
      crowd(api, api.back, 240, !api.yarim);
      api.g(api.back, '<rect x="426" y="246" width="30" height="10" fill="#8c8576"/><rect x="431" y="240" width="20" height="6" fill="#a49c8a"/><path d="M441 242V52" stroke="#d8d4ca" stroke-width="3.600"/><circle cx="441" cy="49" r="4" fill="#d9b04a"/>');
      flag(api, api.back, 442.500, api.yarim ? 126 : 56, 40);
      if (api.yarim) return {};
      const strings = api.g(api.back, [0, 1].map((r) => { const y = 38 + r * 34; return `<path d="M${api.cover.x} ${y}${range(Math.ceil(api.cover.w / 160) + 1).map(() => 'q80 22 160 0').join('')}" stroke="#5a5048" stroke-width="1" fill="none"/>${range(Math.ceil(api.cover.w / 32)).map((i) => { const x = api.cover.x + i * 32 + r * 16, u = (((x - api.cover.x) % 160) + 160) % 160 / 160; return miniFlag(x, y + 44 * u * (1 - u), 0.85); }).join('')}`; }).join(''));
      api.tick((t) => strings.setAttribute('transform', `translate(0 ${f(Math.sin(t * 1.8) * 1.2)})`));
    },
    tren(api) {
      room(api, '#d9c7a6', '#a9835c', '#5a4a3e');
      const id = api.uid('tren'), X = 158, Y = 78, W = 286, H = 128, night = api.part === 'gece';
      const out = api.g(api.back, `<clipPath id="${id}"><rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="22"/></clipPath><g clip-path="url(#${id})">${rect(X, Y, W, H, 'url(#camG)')}<g class="uzak"></g><g class="orta"></g><g class="direk"></g></g>`);
      const farG = out.querySelector('.uzak'), midG = out.querySelector('.orta'), poleG = out.querySelector('.direk');
      farG.innerHTML = range(8).map((i) => `<path d="M${i * 150 - 40} ${Y + H}L${i * 150 + 44} ${Y + 52 + (i % 3) * 14}L${i * 150 + 128} ${Y + H}Z" fill="${night ? '#1d2650' : '#8aa0bc'}"/>`).join('');
      midG.innerHTML = range(2).map((k) => `<g transform="translate(${k * 600} 0)">${rect(0, Y + H - 30, 600, 30, { sonbahar: '#b98c4a', kis: '#e4ecf2', ilkbahar: '#7fb45a', yaz: '#c9b04a' }[api.season])}${range(12).map((i) => (i % 4 === 3 ? `<rect x="${i * 50}" y="${Y + H - 48}" width="22" height="18" fill="#ecdfc6"/><path d="M${i * 50 - 3} ${Y + H - 47}l14-11l14 11Z" fill="#b0432c"/>` : leafTree(i * 50 + 10, Y + H - 24, 0.5, api.season, i))).join('')}</g>`).join('');
      poleG.innerHTML = range(5).map((i) => `<path d="M${i * 180} ${Y + H}V${Y + 24}M${i * 180 - 10} ${Y + 32}h20" stroke="#4a3a2a" stroke-width="3"/>`).join('') + `<path d="M0 ${Y + 32}H900" stroke="#4a3a2a" stroke-width=".8"/>`;
      api.tick((t) => { farG.setAttribute('transform', `translate(${f(X - ((t * 14) % 450))} 0)`); midG.setAttribute('transform', `translate(${f(X - ((t * 84) % 600))} 0)`); poleG.setAttribute('transform', `translate(${f(X - ((t * 230) % 180))} 0)`); });
      api.g(api.back, `<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="22" fill="none" stroke="#7a5434" stroke-width="7"/><path d="M${X + W / 2} ${Y}v${H}" stroke="#7a5434" stroke-width="3.600"/>
        <path d="M${X - 8} ${Y - 8}h30c-8 40-6 88-20 ${H + 8}h-10ZM${X + W + 8} ${Y - 8}h-30c8 40 6 88 20 ${H + 8}h10Z" fill="#8e3b34"/>
        <path d="M130 52h340" stroke="#7a5434" stroke-width="4"/><rect x="170" y="30" width="52" height="22" rx="4" fill="#8a4a2a"/><path d="M186 30v-6h20v6M170 40h52" stroke="#c99a52" stroke-width="2" fill="none"/><rect x="384" y="34" width="40" height="18" rx="4" fill="#3a5674"/>
        <path d="M150 254V176q0-14 18-14h20q14 0 14 14v78ZM398 254V176q0-14 14-14h20q18 0 18 14v78Z" fill="#2f6a68"/><path d="M250 240q-6-52 6-60q14-4 14 10l4 50Z" fill="#2f6a68"/><rect x="254" y="233" width="96" height="13" rx="6" fill="#3a827e"/><rect x="262" y="246" width="82" height="9" fill="#1f4644"/>
        <rect x="352" y="222" width="40" height="4.600" rx="2" fill="#7a4e30"/><path d="M372 226v28" stroke="#5a3822" stroke-width="3"/>`);
      return { indoor: true };
    },
    plaj(api) {
      api.skyBase();
      api.strip(api.back, 0.03, hills(209, 16, '#7f9ab4'));
      sea(api, 208, 246, '#2fa3b8', 9);
      const boat = api.g(api.back, '<path d="M-18 0H18L11 7H-11Z" fill="#a8322d"/><path d="M0 0V-34" stroke="#4a2f1c" stroke-width="1.800"/><path d="M1.500-32L19-3H1.500Z" fill="#fbf7ee"/><path d="M-1.500-27L-14-3H-1.500Z" fill="#f2e3bc"/>');
      api.tick((t) => boat.setAttribute('transform', `translate(${f(412 + Math.sin(t * 0.08) * 80)} ${f(224 + Math.sin(t * 1.5) * 1.2)}) rotate(${f(Math.sin(t * 1.2) * 2.4)}) scale(.8)`));
      api.g(api.back, band(api, 244, api.cover.y + api.cover.h - 242, api.part === 'gece' ? '#8a7a5c' : '#e9d29c') + `<path d="M${api.cover.x} 245${range(Math.ceil(api.cover.w / 60) + 1).map(() => 'q15-6 30 0t30 0').join('')}" stroke="#fbfdff" stroke-width="3.600" fill="none"/>`);
      api.strip(api.back, 0.82, [[86, '#a8322d'], [452, '#3a5674']].map(([x, c]) => `<path d="M${x} 256V196" stroke="#8a6a3a" stroke-width="3"/><path d="M${x - 42} 204Q${x} 164 ${x + 42} 204Z" fill="${c}"/><path d="M${x - 18} 202Q${x - 6} 172 ${x} 180Q${x + 6} 172 ${x + 18} 202Z" fill="#fbf3dc"/><path d="M${x + 12} 253h38l7 7h-38Z" fill="#f2af44"/>`).join(''));
      api.strip(api.back, 1, range(22).map((i) => { const x = i * 28 + rnd(i, 14), y = 266 + rnd(i * 7, 20); return i % 4 === 0 ? `<path d="M${x - 4} ${y}q4-8 8 0Z" fill="#f4e4d4"/><path d="M${x} ${y}v-5M${x - 2} ${y}l-1-4M${x + 2} ${y}l1-4" stroke="#c9a890" stroke-width=".6"/>` : `<ellipse cx="${x}" cy="${y}" rx="${f(1 + rnd(i, 2))}" ry="1" fill="#c9ac72"/>`; }).join(''));
    },
    gol(api) {
      api.skyBase();
      api.strip(api.back, 0.05, hills(212, 30, api.part === 'gece' ? '#1d2c4c' : '#8aa89c'));
      api.strip(api.back, 0.13, range(16).map((i) => leafTree(i * 38 + rnd(i, 14), 224, 0.5 + rnd(i * 3, 0.2), api.season, i)).join(''));
      sea(api, 220, 250, '#5e93a4', 3);
      api.strip(api.back, 0.2, '<path d="M196 232Q244 196 292 232" stroke="#8a5a34" stroke-width="5.600" fill="none"/><path d="M196 222Q244 186 292 222" stroke="#6e4628" stroke-width="2.200" fill="none"/>' + range(9).map((i) => { const u = i / 8, x = 196 + 96 * u, y = 232 - 72 * u * (1 - u); return `<path d="M${f(x)} ${f(y)}v-10" stroke="#6e4628" stroke-width="1.600"/>`; }).join(''));
      api.strip(api.back, 0.46, [60, 442].map((x, i) => `<path d="M${x - 4} 252C${x} 214 ${x - 6} 196 ${x} 176h5C${x + 8} 204 ${x + 3} 226 ${x + 6} 252Z" fill="#5a4030"/><ellipse cx="${x + 2}" cy="170" rx="38" ry="22" fill="${api.season === 'sonbahar' ? '#b8963a' : api.season === 'kis' ? '#c9d3da' : '#6e9c48'}"/>${range(17).map((k) => `<path d="M${x - 32 + k * 4.300} ${f(170 + rnd(k + i * 20, 10))}q${f(rnd(k, 6) - 3)} 22 ${f(rnd(k * 3, 8) - 4)} ${f(34 + rnd(k * 7, 28))}" stroke="${api.season === 'sonbahar' ? '#c9a844' : api.season === 'kis' ? '#aab8c2' : '#7fae52'}" stroke-width="1.800" fill="none" stroke-linecap="round"/>`).join('')}`).join(''));
      ground(api, api.season === 'kis' ? '#dfe7ee' : '#6f9c4e', '', api.season === 'kis' ? '#cbd5de' : '#c3b190');
      api.strip(api.back, 0.9, [20, 156, 330, 520].map((x) => range(9).map((k) => `<path d="M${x + k * 4} 256q${k - 4} -14 ${(k - 4) * 2} ${-24 - (k % 3) * 8}" stroke="#4e6a2a" stroke-width="1.500" fill="none"/>${k % 3 === 0 ? `<ellipse cx="${x + k * 4 + (k - 4) * 2}" cy="${232 - (k % 3) * 8}" rx="2.200" ry="6" fill="#6e4a24"/>` : ''}`).join('')).join(''));
      api.strip(api.fg, 1.35, tufts('#3f6232'));
    },
    antik(api) {
      api.skyBase();
      api.strip(api.back, 0.05, hills(214, 28, api.part === 'gece' ? '#2a2c4c' : '#b9a58a'));
      api.strip(api.back, 0.14, [0, 1, 2].map((r) => `<path d="M${150 + r * 10} ${238 - r * 14}Q300 ${178 - r * 22} ${450 - r * 10} ${238 - r * 14}" stroke="${['#cdb894', '#bfa884', '#b09a78'][r]}" stroke-width="12" fill="none"/>`).join('') + range(13).map((i) => `<path d="M${166 + i * 22} ${f(236 - 44 * Math.sin((Math.PI * (i + 0.5)) / 13))}v9" stroke="#8a765a" stroke-width="1.600"/>`).join(''));
      const column = (x, h) => `<rect x="${x - 13}" y="248" width="26" height="8" fill="#d8cbb0"/><rect x="${x - 9}" y="${248 - h}" width="18" height="${h}" fill="#e9dfc8"/>${[-5, 0, 5].map((d) => `<path d="M${x + d} ${250 - h}V247" stroke="#c3b296" stroke-width="1.600"/>`).join('')}${h > 90 ? `<path d="M${x - 14} ${248 - h}h28l-4-9h-20Z" fill="#ddd0b4"/><circle cx="${x - 11}" cy="${244 - h}" r="4" fill="#d0c2a4"/><circle cx="${x + 11}" cy="${244 - h}" r="4" fill="#d0c2a4"/>` : `<path d="M${x - 9} ${248 - h}l5-5l5 4l4-6l4 7Z" fill="#e9dfc8"/>`}`;
      api.strip(api.back, 0.4, column(56, 124) + column(108, 124) + '<rect x="40" y="108" width="86" height="9" fill="#d8cbb0"/>' + column(238, 62) + column(392, 130) + column(530, 82) + '<g transform="rotate(8 320 250)"><rect x="296" y="240" width="52" height="14" rx="6" fill="#ddd0b4"/></g>');
      api.strip(api.back, 0.55, [180, 466].map((x) => `<path d="M${x} 254q-14-30 0-96q14 66 0 96Z" fill="#3f5a34"/>`).join(''));
      ground(api, '#a8985e', '', '#cdb68c');
      api.strip(api.back, 1, stones('#cdb68c', 30));
      api.strip(api.fg, 1.35, tufts('#6a6a30'));
    },
    kapadokya(api) {
      api.skyBase();
      const chimney = (x, base, s, c) => `<path d="M${x - 15 * s} ${base}C${x - 9 * s} ${base - 30 * s} ${x - 7 * s} ${base - 52 * s} ${x - 5 * s} ${base - 62 * s}h${10 * s}C${x + 7 * s} ${base - 52 * s} ${x + 9 * s} ${base - 30 * s} ${x + 15 * s} ${base}Z" fill="${c}"/><path d="M${x - 8 * s} ${base - 60 * s}Q${x} ${base - 82 * s} ${x + 8 * s} ${base - 60 * s}Z" fill="${shade(c, -0.32)}"/>`;
      api.strip(api.back, 0.05, hills(232, 18, '#c99a7c') + range(15).map((i) => chimney(i * 40 + rnd(i, 16), 232, 0.55 + rnd(i * 3, 0.4), '#c8977a')).join(''));
      const balloons = [[190, 78, 1, '#a8322d', '#f2af44'], [392, 52, 0.78, '#3a3866', '#f6efdd'], [300, 122, 0.46, '#2f7a6a', '#f2e3bc'], [112, 130, 0.62, '#c8466a', '#fbf3dc'], [488, 112, 0.54, '#d9762a', '#fff0c8']].map(([x, y, s, a, b], i) => {
        const g = api.g(api.back, `<path d="M0-34C-26-34-30-6-12 12C-8 17-6 20-5 22H5C6 20 8 17 12 12C30-6 26-34 0-34Z" fill="${a}"/><path d="M0-34C-11-30-14-6-6 22H-2C-4-6-4-26 0-34ZM0-34C11-30 14-6 6 22H2C4-6 4-26 0-34Z" fill="${b}"/><path d="M-22-14Q0-6 22-14" stroke="${b}" stroke-width="3" fill="none"/><path d="M-5 22L-4 30M5 22L4 30" stroke="#4a2f1c" stroke-width=".9"/><rect x="-5" y="30" width="10" height="8" rx="1.600" fill="#8a5a34"/><ellipse class="ates" cx="0" cy="25" rx="2.400" ry="3.600" fill="#ffd25a"/>`);
        api.tick((t) => { g.setAttribute('transform', `translate(${f(x + Math.sin(t * 0.17 + i * 2) * 16)} ${f(y + Math.sin(t * 0.31 + i) * 9)}) scale(${s})`); g.querySelector('.ates').setAttribute('opacity', Math.sin(t * 2.2 + i * 3) > 0.4 ? '1' : '.15'); });
        return g;
      });
      api.strip(api.back, 0.26, range(7).map((i) => { const x = i * 92 + rnd(i, 30), s = 1 + rnd(i * 5, 0.6); return chimney(x, 252, s, ['#d9b08c', '#c9997a', '#e3bd96'][i % 3]) + `<path d="M${x - 3} ${252 - 26 * s}v-7q3-4 6 0v7Z" fill="#6a4432"/>`; }).join(''));
      ground(api, '#b9885c', '', '#d8b888');
      api.strip(api.back, 1, stones('#d8b888', 24));
      api.strip(api.fg, 1.35, tufts('#8a7a3a'));
      return { balloons };
    },
    kutuphane(api) {
      room(api, '#6e4a30', null, '#4e3626');
      const books = ['#a8322d', '#3a5674', '#5d6b4a', '#c88a1e', '#e7dcc0', '#6a4fb0', '#8a3b2a', '#2f5c5a'];
      const first = Math.floor(api.cover.x / 96) - 1, last = Math.ceil((api.cover.x + api.cover.w) / 96) + 1, top = Math.max(api.cover.y, -70);
      let o = '';
      for (let s = first; s <= last; s++) {
        const x = s * 96;
        o += rect(x + 2, top, 92, 252 - top, '#4a2f1c');
        for (let y = 214; y > top - 6; y -= 38) { let bx = x + 7; let i = 0; while (bx < x + 86) { const w = 4 + rnd(s * 41 + y + i, 5), h = 22 + rnd(s * 13 + y * 3 + i, 12); o += rect(bx, y + 34 - h, w, h, books[Math.abs(Math.floor(rnd(s * 7 + y + i * 3, 80))) % books.length]) + (i % 3 === 0 ? rect(bx + 0.8, y + 40 - h, w - 1.6, 1.4, '#f1d58c') : ''); bx += w + 0.8; i++; } o += rect(x + 2, y + 34, 92, 4, '#8a5f3a'); }
      }
      api.g(api.back, o);
      windowView(api, api.back, 372, 70, 72, 136, { rx: 34, frame: '#8a5f3a' });
      api.g(api.back, `<path d="M214 256L236 40M244 256L266 40" stroke="#b98d5c" stroke-width="4"/>${range(8).map((i) => `<path d="M${f(217 + i * 2.800)} ${230 - i * 26}h30" stroke="#b98d5c" stroke-width="3"/>`).join('')}${ceilingLamp(api, 316, 20, '#2f5c5a')}`);
      return { indoor: true };
    },
    bahce(api) {
      api.skyBase();
      api.strip(api.back, 0.08, hills(226, 24, api.season === 'kis' ? '#cdd8e2' : '#8fb472'));
      const wallEnd = 214;
      api.g(api.back, `${rect(api.cover.x - 4, 92, wallEnd - api.cover.x + 4, 164, '#eadbc0')}<path d="M${api.cover.x - 4} 94H${wallEnd + 12}L${wallEnd - 6} 70H${api.cover.x - 4}Z" fill="${api.season === 'kis' ? '#f2f6fa' : '#a8442c'}"/><rect x="156" y="124" width="40" height="46" fill="${api.part !== 'gun' ? '#ffd27a' : '#8fb4cc'}" stroke="#6e4a30" stroke-width="3.600"/><path d="M176 124v46M156 147h40" stroke="#6e4a30" stroke-width="2"/><path d="M152 174h48" stroke="#8a5a3c" stroke-width="5"/><circle cx="164" cy="170" r="4" fill="#d9486a"/><circle cx="176" cy="169" r="4" fill="#e8c23a"/><circle cx="188" cy="170" r="4" fill="#d9486a"/>`);
      api.g(api.back, range(Math.ceil((api.cover.x + api.cover.w - wallEnd) / 15) + 1).map((i) => `<path d="M${wallEnd + i * 15} 256V218l5-6l5 6v38Z" fill="#b98d5c"/>`).join('') + rect(wallEnd, 226, api.cover.x + api.cover.w - wallEnd, 4, '#8a6640') + rect(wallEnd, 244, api.cover.x + api.cover.w - wallEnd, 4, '#8a6640') + leafTree(466, 256, 1.5, api.season, 1));
      api.g(api.back, '<path d="M232 256V138M420 256V142" stroke="#6e4a2e" stroke-width="4"/><path d="M232 144Q326 164 420 148" stroke="#efe9dc" stroke-width="1.200" fill="none"/>');
      const wash = api.g(api.back, [[252, 150, '#f6f1e6', 26, 36], [292, 155, '#3a5674', 22, 44], [326, 157, '#a8322d', 30, 28], [370, 154, '#e8c25a', 20, 32], [398, 151, '#f6f1e6', 15, 22]].map(([x, y, c, w, h]) => `<g data-x="${x}" data-y="${y}"><path d="M${x} ${y}h${w}l-2 ${h}h-${w - 4}Z" fill="${c}"/><path d="M${x + 3} ${y - 3}v6M${x + w - 3} ${y - 3}v6" stroke="#8a6640" stroke-width="2.200"/></g>`).join(''));
      api.tick((t) => Array.from(wash.children).forEach((c, i) => c.setAttribute('transform', `rotate(${f(Math.sin(t * 2.1 + i * 1.3) * 5)} ${c.dataset.x} ${c.dataset.y}) skewX(0)`)));
      ground(api, api.season === 'kis' ? '#e1e9ef' : '#6f9c4e', '', null);
      api.g(api.back, [[246, 262], [452, 260], [140, 262]].map(([x, y]) => `<path d="M${x - 10} ${y}l-3-14h26l-3 14Z" fill="#b8653a"/><circle cx="${x - 6}" cy="${y - 19}" r="5" fill="#e9617f"/><circle cx="${x + 4}" cy="${y - 21}" r="5" fill="#f2c14e"/><circle cx="${x + 9}" cy="${y - 16}" r="4" fill="#a86fd0"/>`).join(''));
      api.strip(api.fg, 1.35, tufts(api.season === 'kis' ? '#a9b8c6' : '#3f6a28'));
    },
  };

  /* ====================================================================== BİZE DOĞRU / UZAKLAŞARAK YÜRÜYÜŞ */
  const HZ = 206, UNIT = 58;
  const OBJECT = {
    agac: (s, i) => leafTree(0, 0, 1.55, s, i),
    cam: (s) => pine(0, 0, 1.9, s),
    kavak: (s) => `<path d="M0 0q-18-34 0-108q18 74 0 108Z" fill="${s === 'kis' ? '#8a9a9a' : s === 'sonbahar' ? '#c9a23a' : '#4a7a30'}"/>`,
    lamba: (s, i, night) => `${night ? '<circle cx="0" cy="-96" r="40" fill="url(#lampG)"/>' : ''}<path d="M-1.800 0V-88h3.600V0Z" fill="#26251f"/><path d="M-8-104H8L5-88H-5Z" fill="${night ? '#ffe7a6' : '#cfdbdc'}" stroke="#26251f" stroke-width="1.600"/><path d="M-10-104L0-114L10-104Z" fill="#26251f"/>`,
    ev: (s, i, night) => `<rect x="-34" y="-62" width="68" height="62" fill="${['#e6d3b0', '#d9b99a', '#cfd3c0'][i % 3]}"/><path d="M-42-60L0-92L42-60Z" fill="${s === 'kis' ? '#f2f6fa' : '#a8442c'}"/><rect x="-22" y="-48" width="16" height="18" fill="${night ? '#ffd27a' : '#6a8498'}"/><rect x="6" y="-48" width="16" height="18" fill="${night ? '#ffd27a' : '#6a8498'}"/><rect x="-9" y="-24" width="18" height="24" fill="#6e4a30"/>`,
    tezgah: (s, i) => `<path d="M-30 0V-62M30 0V-62" stroke="#6a4a2e" stroke-width="4"/><path d="M-40-58L-28-78H28L40-58Z" fill="${['#a8322d', '#2f5c5a', '#c88a1e'][i % 3]}"/><path d="M-22-58l6-20h10l-4 20ZM6-58l4-20h10l-2 20Z" fill="#f6efdd"/><rect x="-32" y="-30" width="64" height="30" fill="#a87a4a"/>${range(9).map((k) => `<circle cx="${-24 + k * 6}" cy="${-33 - (k % 2) * 4}" r="4.600" fill="${['#e8862a', '#c8302a', '#7a9a3a'][k % 3]}"/>`).join('')}`,
    direkBayrak: () => `<path d="M0 0V-110" stroke="#d8d4ca" stroke-width="3"/><circle cx="0" cy="-112" r="3" fill="#d9b04a"/>${miniFlag(1.5, -108, 2.6)}`,
    saman: (s) => `<path d="M-26 0q2-34 26-34t26 34Z" fill="${s === 'kis' ? '#e9edf0' : '#d8b04a'}"/><path d="M-16-18q16-9 32 0" stroke="#a8842c" stroke-width="1.600" fill="none"/>`,
    cit: () => '<path d="M-26 0V-24M0 0V-24M26 0V-24" stroke="#8a6640" stroke-width="4"/><path d="M-32-18H32M-32-8H32" stroke="#9a744a" stroke-width="3"/>',
    kaya: (s) => `<path d="M-24 0q4-26 22-24t26 24Z" fill="#8e949c"/>${s === 'kis' ? '<path d="M-14-17q12-10 24 0Z" fill="#fff"/>' : ''}`,
    cali: (s) => `<ellipse cx="0" cy="-9" rx="22" ry="12" fill="${s === 'kis' ? '#dfe7ee' : s === 'sonbahar' ? '#a8632a' : '#4e7a30'}"/><circle cx="-9" cy="-14" r="8" fill="${s === 'kis' ? '#eef3f7' : s === 'sonbahar' ? '#c47a30' : '#609040'}"/>`,
    babaBaba: () => '<path d="M-8 0v-18q8-7 16 0v18Z" fill="#33363c"/><ellipse cx="0" cy="-19" rx="11" ry="4" fill="#484c54"/>',
  };
  const PERSP = {
    park: { left: ['agac', 'lamba', 'agac', 'cali'], right: ['agac', 'cali', 'lamba', 'agac'], ground: null },
    sahil: { left: ['babaBaba', 'lamba', 'babaBaba'], right: ['agac', 'ev', 'lamba', 'agac'], ground: null, water: true },
    orman: { left: ['cam', 'agac', 'cam', 'cali'], right: ['agac', 'cam', 'cali', 'cam'], ground: null },
    koy: { left: ['kavak', 'cit', 'saman', 'cit'], right: ['cit', 'kavak', 'ev', 'cit'], ground: null },
    carsi: { left: ['tezgah', 'ev', 'tezgah', 'lamba'], right: ['ev', 'tezgah', 'lamba', 'tezgah'], ground: '#9a8672' },
    meydan: { left: ['direkBayrak', 'agac', 'direkBayrak', 'lamba'], right: ['agac', 'direkBayrak', 'lamba', 'direkBayrak'], ground: '#b9ad98' },
    dag: { left: ['cam', 'kaya', 'cam', 'cali'], right: ['kaya', 'cam', 'cali', 'cam'], ground: null },
  };
  /** dir: +1 genç bize doğru yürür (nesneler uzaklaşır), -1 genç uzaklaşır (nesneler yaklaşır) */
  function persp(api, variant, dir) {
    const P = PERSP[variant] || PERSP.park, L = api.L, night = api.part === 'gece';
    api.skyBase();
    api.g(api.back, range(Math.ceil(api.cover.w / 600) + 2).map((i) => `<g transform="translate(${(Math.floor(api.cover.x / 600) + i) * 600} -6)">${variant === 'koy' || variant === 'orman' || variant === 'dag' ? hills(214, 40, night ? '#1c2748' : variant === 'dag' ? '#7f93b0' : '#8aa6a0') : cityLine(night ? '#141a3c' : '#8c97b4', api.part !== 'gun', 214)}</g>`).join(''));
    const bottom = Math.max(360, api.cover.y + api.cover.h);
    const gnd = P.ground || L.ground;
    api.g(api.back, band(api, HZ, bottom - HZ, gnd));
    if (P.water) { api.g(api.back, `<path d="M${api.cover.x - 4} ${HZ}H297L${f(300 - (bottom - HZ) * 1.5)} ${bottom}H${api.cover.x - 4}Z" fill="${night ? '#1c3450' : '#4f8fb0'}"/>`); const ripple = api.g(api.back, range(14).map((i) => `<path d="M0 0h${f(8 + rnd(i, 16))}" stroke="#bfe0ee" stroke-width="1.400" stroke-linecap="round"/>`).join('')); api.tick((t) => Array.from(ripple.children).forEach((r, i) => { const y = HZ + 8 + rnd(i * 5, 110); r.setAttribute('transform', `translate(${f(300 - (y - HZ) * (1.55 + rnd(i * 3, 1.6)) + Math.sin(t + i) * 5)} ${f(y)})`); r.setAttribute('opacity', f(0.3 + 0.5 * Math.abs(Math.sin(t * 1.7 + i)))); })); }
    api.g(api.back, `<path d="M298 ${HZ}H302L${f(300 + (bottom - HZ) * 1.18)} ${bottom}H${f(300 - (bottom - HZ) * 1.18)}Z" fill="${L.path}"/><path d="M298 ${HZ}L${f(300 - (bottom - HZ) * 1.18)} ${bottom}M302 ${HZ}L${f(300 + (bottom - HZ) * 1.18)} ${bottom}" stroke="${shade(L.path, -0.32)}" stroke-width="2.400" fill="none"/>`);
    const lines = api.g(api.back, range(18).map(() => `<path stroke="${shade(L.path, -0.18)}" stroke-width="1" fill="none"/>`).join(''));
    const far = api.g(api.back, ''), near = api.g(api.fg, '');
    const items = [];
    for (let i = 0; i < 8; i++) for (const side of [-1, 1]) {
      const list = side < 0 ? P.left : P.right, kind = list[(i + (side > 0 ? 1 : 0)) % list.length];
      const lateral = (kind === 'lamba' || kind === 'direkBayrak' || kind === 'babaBaba' ? 88 : 128) + rnd(i * 17 + side * 5, 46) + (P.water && side < 0 && kind !== 'babaBaba' && kind !== 'lamba' ? 120 : 0);
      const el = api.g(far, OBJECT[kind](api.season, i, night));
      items.push({ el, side, lateral, z: 0.5 + i * 1.07 + (side > 0 ? 0.5 : 0) });
    }
    const flakes = Array.from(lines.children);
    let travel = 0, order = '';
    api.tick((t, dt, walking) => {
      const v = 0.62 * walking * dt;
      travel += v;
      for (const it of items) {
        it.z += dir * v;
        if (it.z > 9) it.z -= 8.56; if (it.z < 0.44) it.z += 8.56;
        const s = 1 / it.z, y = HZ + UNIT * s;
        it.el.setAttribute('transform', `translate(${f(300 + it.side * it.lateral * s)} ${f(y)}) scale(${f(s)})`);
        it.el.setAttribute('opacity', f(Math.max(0, Math.min(1, (9 - it.z) / 2.2))));
      }
      const sorted = items.slice().sort((a, b) => b.z - a.z), key = sorted.map((i) => items.indexOf(i) + (i.z < 0.96 ? 'n' : 'f')).join(',');
      if (key !== order) { order = key; for (const it of sorted) (it.z < 0.96 ? near : far).appendChild(it.el); }
      flakes.forEach((ln, i) => { const z = 0.44 + ((((i * 0.48 + dir * travel) % 8.64) + 8.64) % 8.64), y = HZ + UNIT / z, half = UNIT / z * 1.15; ln.setAttribute('d', `M${f(300 - half)} ${f(y)}H${f(300 + half)}`); ln.setAttribute('opacity', f(Math.max(0, Math.min(0.8, (8.6 - z) / 3)))); });
    });
    return { persp: true };
  }

  /** set: yer adı; api: sahne.js'in verdiği çizim araçları */
  function build(set, api) {
    const fn = SETS[set];
    return fn ? fn(api) || {} : null;
  }
  return { build, persp, flag, miniFlag, pine, leafTree, SETS: Object.keys(SETS), PERSP: Object.keys(PERSP) };
})();
