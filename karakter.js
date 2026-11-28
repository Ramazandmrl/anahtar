/*
 * Anahtar · Karakterler
 * Eklemli iki iskelet: insan (genç, savaşçı, satıcılar) ve dört ayaklı (kurt, köpek).
 * Her karede eklem açıları hesaplanır; ayaklar yere basar, palto, atkı ve pelerin rüzgârda dalgalanır.
 * Güvenlik kuralı (CSP) için satır içi stil kullanılmaz; yalnızca SVG öznitelikleri değişir.
 */
'use strict';
window.AnahtarKarakter = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const R = Math.PI / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const f = (n) => Math.round(n * 100) / 100;
  let uid = 0;

  function mk(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const group = (parent, html, cls) => {
    const g = mk('g', cls ? { class: cls } : {}, parent);
    if (html) g.innerHTML = html;
    return g;
  };
  const tf = (el, v) => el.setAttribute('transform', v);
  const dAttr = (el, v) => el.setAttribute('d', v);
  const grad = (id, a, b, c, horizontal = true) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  /** Bir rengi açar (+) ya da koyultur (-). */
  function shade(hex, p) {
    const n = parseInt(hex.slice(1), 16);
    const ch = [n >> 16, (n >> 8) & 255, n & 255].map((c) => Math.round(p < 0 ? c * (1 + p) : c + (255 - c) * p));
    return '#' + ch.map((c) => clamp(c, 0, 255).toString(16).padStart(2, '0')).join('');
  }

  /* Döngüsel yumuşak eğri (Catmull-Rom): yürüyüşün gerçek eklem açıları için */
  function cyc(k, p) {
    const n = k.length;
    p = ((p % 1) + 1) % 1;
    let i = n - 1;
    for (let j = 0; j < n; j++) if (k[j][0] > p) { i = j - 1; break; }
    if (i < 0) i = n - 1;
    const at = (m) => { const x = ((m % n) + n) % n; return [k[x][0] + Math.floor(m / n), k[x][1]]; };
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    let x = p; if (x < b[0]) x += 1;
    const w = c[0] - b[0], u = (x - b[0]) / w, u2 = u * u, u3 = u2 * u;
    const m1 = ((c[1] - a[1]) / (c[0] - a[0])) * w, m2 = ((d[1] - b[1]) / (d[0] - b[0])) * w;
    return (2 * u3 - 3 * u2 + 1) * b[1] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * c[1] + (u3 - u2) * m2;
  }

  /* p=0: topuk yere değer */
  const HIP = [[0, 25], [0.1, 21], [0.3, 2], [0.5, -15], [0.62, -5], [0.74, 18], [0.87, 29]];
  const KNEE = [[0, 4], [0.12, 17], [0.3, 5], [0.48, 9], [0.62, 39], [0.73, 63], [0.86, 30], [0.95, 3]];
  const ANKLE = [[0, 3], [0.08, -5], [0.42, 9], [0.6, -17], [0.73, -3], [0.88, 2]];

  function walkPose(p) {
    const c = Math.cos(2 * Math.PI * p);
    return {
      hN: cyc(HIP, p), kN: cyc(KNEE, p), aN: cyc(ANKLE, p),
      hF: cyc(HIP, p + 0.5), kF: cyc(KNEE, p + 0.5), aF: cyc(ANKLE, p + 0.5),
      sN: -23 * c + 3, eN: 17 + 17 * Math.max(0, -c),
      sF: 23 * c + 3, eF: 17 + 17 * Math.max(0, c),
      lean: 4.5 + 1.1 * Math.sin(4 * Math.PI * p), head: -3 + 1.4 * Math.sin(4 * Math.PI * p + 1), sit: 0,
    };
  }

  /* Gencin yürüyüşü: dik omuzlar, hafif kalkık çene, uzun ve ölçülü adım, sakin kol salınımı */
  function heroWalk(p) {
    const c = Math.cos(2 * Math.PI * p);
    return {
      hN: cyc(HIP, p) * 1.08, kN: cyc(KNEE, p) * 0.95, aN: cyc(ANKLE, p),
      hF: cyc(HIP, p + 0.5) * 1.08, kF: cyc(KNEE, p + 0.5) * 0.95, aF: cyc(ANKLE, p + 0.5),
      sN: -17 * c + 1, eN: 19 + 11 * Math.max(0, -c),
      sF: 20 * c + 1, eF: 17 + 13 * Math.max(0, c),
      lean: 1.4 + 0.7 * Math.sin(4 * Math.PI * p), head: -6.5 + 0.9 * Math.sin(4 * Math.PI * p + 1), sit: 0,
    };
  }

  const STAND = { hN: 4, kN: 3, aN: 0, hF: -5, kF: 2, aF: 0, sN: 4, eN: 13, sF: -3, eF: 11, lean: 1, head: 0, sit: 0 };
  const SIT = { ...STAND, hN: 85, kN: 87, hF: 77, kF: 78, lean: -3, sit: 1 };
  const THROW_S = [[0, -12], [0.1, -52], [0.2, 128], [0.3, 92], [0.48, 18], [0.8, -4]];
  const THROW_E = [[0, 20], [0.1, 72], [0.2, 42], [0.3, 8], [0.48, 22], [0.8, 20]];
  const KICK_H = [[0, -14], [0.3, 46], [0.5, 22], [0.72, -4]];
  const KICK_K = [[0, 36], [0.3, 12], [0.5, 26], [0.72, 10]];

  /** Durağan pozlar; t ile hafif canlılık (nefes, el hareketi) eklenir. */
  const POSES = {
    stand: () => STAND,
    watch: () => ({ ...STAND, head: -7, sN: -14, eN: -4, sF: -16, eF: -2, lean: 3 }),
    talk: (t) => ({ ...STAND, sN: 26 + 18 * Math.sin(t * 2.3), eN: 60 + 24 * Math.sin(t * 2.3 + 1), head: 3 * Math.sin(t * 2.9) }),
    wave: (t) => ({ ...STAND, sN: 148, eN: 28 + 26 * Math.sin(t * 9), head: -4 }),
    offer: (t) => ({ ...STAND, sN: 50 + 3 * Math.sin(t * 2), eN: 32, lean: 4 }),
    eat: (t) => { const u = Math.max(0, Math.sin(t * 1.7)); return { ...STAND, sN: 20 + 24 * u, eN: 70 + 62 * u, head: 5 * u }; },
    sit: () => SIT,
    read: (t) => ({ ...SIT, sN: 26, eN: 82, sF: 20, eF: 80, head: 15 + 2 * Math.sin(t * 0.8) }),
    stars: (t) => ({ ...SIT, lean: -10, sN: 16, eN: 54, sF: 12, eF: 52, head: -24 + 3 * Math.sin(t * 0.6) }),
    sleepy: (t) => ({ ...SIT, lean: -7, sN: 20, eN: 58, sF: 15, eF: 55, head: 18 + 7 * Math.sin(t * 0.9) }),
    tea: (t) => { const u = Math.max(0, Math.sin(t * 1.25)) ** 2; return { ...SIT, sN: 26 + 26 * u, eN: 80 + 54 * u, sF: 16, eF: 54, head: -6 * u + 4 }; },
    feed: (t) => { const u = (Math.sin(t * 2.6) + 1) / 2; return { ...SIT, lean: 8, sN: 24 + 46 * u, eN: 62 - 40 * u, sF: 22, eF: 70, head: 12 }; },
    crouch: (t) => ({ ...STAND, hN: 78, kN: 104, aN: 22, hF: -6, kF: 96, aF: -34, lean: 27, sN: 56 + 9 * Math.sin(t * 4), eN: 14 + 6 * Math.sin(t * 4 + 1), sF: 18, eF: 36, head: 9 }),
    throw: (t) => { const p = t / 3.2; return { ...STAND, hN: 18, kN: 10, hF: -16, kF: 6, sN: cyc(THROW_S, p), eN: cyc(THROW_E, p), sF: -20, eF: 30, lean: 4 + 5 * Math.sin(2 * Math.PI * p), head: -4 }; },
    kick: (t) => { const p = t / 1.15; return { ...STAND, hN: cyc(KICK_H, p), kN: cyc(KICK_K, p), hF: -2, kF: 6, sN: -26, eN: 24, sF: 30, eF: 30, lean: -3, head: 9 }; },
    kite: (t) => ({ ...STAND, hN: 12, hF: -12, sN: 118 + 8 * Math.sin(t * 2.1), eN: 22 + 8 * Math.sin(t * 3), sF: 70, eF: 62, lean: -6, head: -24 }),
    warm: (t) => ({ ...STAND, sN: 54 + 4 * Math.sin(t * 5), eN: 28 + 7 * Math.sin(t * 6), sF: 47 + 4 * Math.sin(t * 5 + 2), eF: 32, lean: 9, head: 7 }),
    drink: (t) => ({ ...STAND, hN: 20, kN: 30, aN: 8, hF: -10, kF: 18, aF: 6, lean: 36 + 2 * Math.sin(t * 2), sN: 62, eN: 52, sF: 40, eF: 62, head: 10 }),
    admire: (t) => ({ ...STAND, sN: 6, eN: 14, head: -20 + 6 * Math.sin(t * 0.9), lean: -2 }),
    catch: (t) => ({ ...STAND, sN: 94 + 34 * Math.sin(t * 1.9), eN: 24 + 14 * Math.sin(t * 2.7), head: -14 + 9 * Math.sin(t * 1.9), lean: 3 }),
    /* günlük hayat: masa başı, ev işleri, tören, gezi */
    type: (t) => ({ ...SIT, lean: 7, sN: 36 + 2 * Math.sin(t * 5), eN: 64 + 6 * Math.sin(t * 13), sF: 32, eF: 66 + 6 * Math.sin(t * 13 + 2), head: 9 + 2 * Math.sin(t * 0.7) }),
    sitTalk: (t) => ({ ...SIT, lean: 2, sN: 30 + 18 * Math.sin(t * 2.2), eN: 70 + 22 * Math.sin(t * 2.2 + 1), sF: 20, eF: 60, head: 4 * Math.sin(t * 2) }),
    sitEat: (t) => { const u = Math.max(0, Math.sin(t * 1.6)); return { ...SIT, lean: 4, sN: 24 + 30 * u, eN: 66 + 64 * u, sF: 22, eF: 66, head: 6 * u }; },
    write: (t) => ({ ...SIT, lean: 11, sN: 36 + 3 * Math.sin(t * 6), eN: 66 + 5 * Math.sin(t * 9), sF: 30, eF: 70, head: 17 }),
    cook: (t) => ({ ...STAND, lean: 7, sN: 42 + 8 * Math.sin(t * 4), eN: 54 + 11 * Math.cos(t * 4), sF: 20, eF: 40, head: 11 }),
    sweep: (t) => ({ ...STAND, hN: 14, hF: -14, kN: 9, lean: 17 + 3 * Math.sin(t * 3), sN: 40 + 18 * Math.sin(t * 3), eN: 20 + 6 * Math.sin(t * 3), sF: 54 + 14 * Math.sin(t * 3), eF: 30, head: 12 }),
    water: (t) => ({ ...STAND, lean: 13, sN: 52 + 4 * Math.sin(t * 2), eN: 20, sF: 4, eF: 14, head: 15 }),
    laundry: (t) => { const u = (Math.sin(t * 1.4) + 1) / 2; return { ...STAND, sN: 128 + 22 * u, eN: 16 + 10 * u, sF: 108 + 20 * (1 - u), eF: 20, head: -14, lean: -2 }; },
    present: (t) => ({ ...STAND, sN: 108 + 10 * Math.sin(t * 1.3), eN: 12 + 8 * Math.sin(t * 2), sF: 20 + 14 * Math.sin(t * 2.4), eF: 60, head: -4 }),
    respect: () => ({ ...STAND, hN: 1, hF: -1, kN: 0, kF: 0, sN: 0, eN: 4, sF: 0, eF: 4, lean: 0, head: 10 }),
    flag: (t) => ({ ...STAND, sN: 92 + 7 * Math.sin(t * 4.4), eN: 42 + 9 * Math.sin(t * 4.4), head: -8 }),
    fish: (t) => ({ ...SIT, lean: 4, sN: 50 + 3 * Math.sin(t), eN: 34, sF: 44, eF: 46, head: 5 }),
    photo: () => ({ ...STAND, sN: 72, eN: 108, sF: 60, eF: 114, head: -2 }),
    phone: (t) => ({ ...STAND, sN: 32, eN: 146, head: 5 + 2 * Math.sin(t), lean: 2 }),
    knead: (t) => ({ ...STAND, lean: 17, sN: 44 + 12 * Math.sin(t * 3.4), eN: 24 + 10 * Math.sin(t * 3.4), sF: 40 + 12 * Math.sin(t * 3.4 + 3.14), eF: 26, head: 14 }),
    paint: (t) => { const u = Math.sin(t * 2); return { ...STAND, sN: 98 + 32 * u, eN: 22 + 10 * u, sF: 12, eF: 30, head: -12 - 8 * u }; },
    wipe: (t) => ({ ...STAND, sN: 90 + 22 * Math.sin(t * 3.2), eN: 40 + 28 * Math.cos(t * 3.2), sF: 8, eF: 20, head: -6 }),
    iron: (t) => ({ ...STAND, lean: 14, sN: 46 + 16 * Math.sin(t * 2.2), eN: 30 - 8 * Math.sin(t * 2.2), sF: 30, eF: 44, head: 14 }),
    dig: (t) => ({ ...STAND, hN: 28, kN: 36, hF: -14, kF: 18, lean: 24 + 11 * Math.sin(t * 2.6), sN: 38 + 20 * Math.sin(t * 2.6), eN: 18, sF: 52 + 16 * Math.sin(t * 2.6), eF: 30, head: 14 }),
    hammer: (t) => { const u = Math.max(0, Math.sin(t * 6)); return { ...STAND, hN: 78, kN: 104, aN: 22, hF: -6, kF: 96, aF: -34, lean: 22, sN: 40 + 46 * u, eN: 30 + 36 * u, sF: 40, eF: 30, head: 14 }; },
    bow: () => ({ ...STAND, hN: 11, hF: -9, lean: 38, sN: 58, eN: 40, sF: 48, eF: 40, head: 16 }),
    rail: (t) => ({ ...STAND, lean: 11, sN: 54, eN: 40, sF: 50, eF: 46, head: -7 + 3 * Math.sin(t * 0.7) }),
    arrange: (t) => { const u = (Math.sin(t * 1.8) + 1) / 2; return { ...STAND, sN: 70 + 60 * u, eN: 40 - 20 * u, sF: 40, eF: 60, head: -6 - 10 * u }; },
    think: (t) => ({ ...STAND, sN: 28, eN: 136, sF: 10, eF: 30, head: 6 + 3 * Math.sin(t) }),
    point: () => ({ ...STAND, sN: 96, eN: 6, head: -7 }),
    sitGround: (t) => ({ ...STAND, hN: 92, kN: 18, aN: -4, hF: 100, kF: 46, aF: 0, lean: -10 + Math.sin(t), sN: 24, eN: 64, sF: -26, eF: 8, head: -6 }),
    ney: (t) => ({ ...SIT, sN: 52, eN: 100, sF: 40, eF: 112, head: 8 + 3 * Math.sin(t * 1.4) }),
    violin: (t) => ({ ...STAND, sN: 64 + 14 * Math.sin(t * 3.3), eN: 108, sF: 72, eF: 86 + 22 * Math.sin(t * 3.3), head: 13 }),
    hold: (t) => ({ ...STAND, sN: 38 + 2 * Math.sin(t * 1.6), eN: 70, sF: 30, eF: 74 }),
  };
  const KEYS = Object.keys(STAND);
  const mix = (a, b, u) => { const o = {}; for (const k of KEYS) o[k] = lerp(a[k], b[k], u); return o; };

  const LIMB = {
    thigh: 'M-6.3-4C-7.8 8-5.2 20-4.2 28C-2.4 31.8 2.8 31.8 4.4 28C5.8 18 7.8 7 6.2-4C3-8-3-8-6.3-4Z',
    shin: 'M-4.2 0C-5.8 7-4.8 14-2.8 28L2.8 28C3.4 19 4.8 9 4.2 0C2-4-2-4-4.2 0Z',
    shoe: 'M-3.6-3.2L3-3.2C5-.4 9 .6 12.4 2.2C14 3.2 13.4 5.4 11.6 5.4L-3.6 5.4C-5.4 3-5-.6-3.6-3.2Z',
    upper: 'M-4.8-2C-5.6 7-3.9 15-3.1 21C-1 23.8 2.2 23.8 3.3 21C4.1 14 5.6 6 4.7-2C2.4-6.4-2.6-6.4-4.8-2Z',
    fore: 'M-3.3-.6C-3.9 7-3 13-2.3 18L2.3 18C3.1 12 3.6 6 3.3-.6C1.2-3.2-1.2-3.2-3.3-.6Z',
    hand: 'M-2.1 17.6C-3 21.4-2.2 25.6 .4 25.8C2.4 25.9 2.8 24 2.7 22.6C4.2 22.8 4.4 20.4 2.2 17.6Z',
  };

  /**
   * İnsan iskeleti. look: { coat, pants, shoe, skin, hair, skirt, scarf, beanie, beard, longHair, kaftan, bork, cape, apron, cap, moustache }
   */
  function Human(parent, look) {
    const id = 'h' + (++uid);
    const coat = look.coat, pants = look.pants, skin = look.skin || '#dca881', hair = look.hair || '#33231a';
    const shoeC = look.shoe || '#3d2a1d';
    const root = group(parent, '', 'insan');
    root.innerHTML = `<defs>${grad(id + 'c', shade(coat, -0.3), coat, shade(coat, 0.18))}${grad(id + 's', shade(skin, -0.2), skin, shade(skin, 0.1))}${grad(id + 'p', shade(pants, -0.25), pants, shade(pants, 0.14))}</defs>`;
    const shadow = mk('ellipse', { rx: 22, ry: 3.6, fill: '#000', opacity: '.24' }, root);
    const body = group(root);

    const legSvg = (parentG, far) => {
      const fill = far ? shade(pants, -0.28) : `url(#${id}p)`;
      const sc = far ? shade(shoeC, -0.3) : shoeC;
      const thigh = group(parentG, `<path d="${LIMB.thigh}" fill="${fill}"/>`);
      const shin = group(thigh, `<path d="${LIMB.shin}" fill="${fill}"/>${look.boots ? `<path d="M-4.9 8C-1.6 10 2 10 4.9 8L3.4 29L-3.4 29Z" fill="${sc}"/><path d="M-4.9 8C-1.6 10 2 10 4.9 8" stroke="${shade(sc, 0.35)}" stroke-width="1.3" fill="none"/>` : ''}`);
      const foot = group(shin, `<path d="${LIMB.shoe}" fill="${sc}"/><path d="M-3.8 5.4H12" stroke="#17100b" stroke-width="1.3"/><path d="M1-1.6C4 .8 7 1.6 10 2.6" stroke="${shade(sc, 0.3)}" stroke-width=".8" fill="none"/>`);
      return { thigh, shin, foot };
    };
    const armSvg = (parentG, far) => {
      const fill = far ? shade(coat, -0.34) : `url(#${id}c)`;
      const sk = far ? shade(skin, -0.22) : `url(#${id}s)`;
      const upper = group(parentG, `<path d="${LIMB.upper}" fill="${fill}"/>`);
      const fore = group(upper, `<path d="${LIMB.fore}" fill="${fill}"/><path d="${LIMB.hand}" fill="${sk}"/><path d="M-2.9 15.2L2.9 15.2L2.6 18.4L-2.6 18.4Z" fill="${look.cuff || shade(coat, far ? -0.5 : -0.38)}"/>`);
      return { upper, fore };
    };

    const capeG = group(body);
    const capeP = look.cape ? mk('path', { fill: look.cape }, capeG) : null;
    const capeL = look.cape ? mk('path', { fill: 'none', stroke: shade(look.cape, 0.22), 'stroke-width': '1.4', opacity: '.8' }, capeG) : null;
    const back = group(body);
    const armF = armSvg(back, true);
    const legF = legSvg(body, true);
    const legN = legSvg(body, false);
    const skirtG = group(body);
    const skirtP = mk('path', { fill: `url(#${id}c)` }, skirtG);
    const skirtEdge = mk('path', { fill: 'none', stroke: look.trim || shade(coat, -0.36), 'stroke-width': look.trim ? '2' : '1.2', 'stroke-linecap': 'round' }, skirtG);
    const skirtFold = mk('path', { fill: 'none', stroke: shade(coat, -0.34), 'stroke-width': '1.1', opacity: '.75', 'stroke-linecap': 'round' }, skirtG);

    const front = group(body);
    const torsoHtml = [`<path d="M-9.8 3C-10.4-10-12-24-10.4-34C-9.2-41.6-4.4-44 1.8-43.8C8.4-43.4 11.2-37.6 11.4-30C11.6-21 9.2-10 9.4 3Z" fill="url(#${id}c)"/>`,
      `<path d="M-9.6-33C-6-26-6-12-7.6 1" stroke="${shade(coat, -0.28)}" stroke-width="1.2" fill="none" opacity=".7"/>`];
    if (look.kaftan) {
      torsoHtml.push(`<path d="M4.5-42C9-30 9.6-14 9 2" stroke="${look.trim}" stroke-width="2.4" fill="none"/>`,
        [-34, -27, -20, -13].map((y) => `<path d="M3.4 ${y}h5.4" stroke="${look.trim}" stroke-width="1.1"/><circle cx="8.6" cy="${y}" r="1.1" fill="#f3d58a"/>`).join(''),
        `<path d="M-10-8C-3-5 4-5 9.6-8.6L10-.6C4 3-4 3-10.2 .4Z" fill="${look.sash}"/><path d="M-10-4.6C-3-1.6 4-1.6 9.8-5" stroke="${shade(look.sash, 0.3)}" stroke-width=".9" fill="none"/><circle cx="7.4" cy="-3.4" r="2.8" fill="#c79b45"/><circle cx="7.4" cy="-3.4" r="1.2" fill="#6e4f1c"/>`,
        `<path d="M-9-37C-4-44 6-45 11-37C7-33 2-35-1-37C-4-34-7-34-9-37Z" fill="#5a4130"/><path d="M-8-38l2 3M-4-41l1.6 3.6M0-42l.8 3.8M4-42l.4 3.8M8-40l-.8 3.6" stroke="#8a6a4c" stroke-width=".9"/>`);
    } else if (look.shirt) {
      torsoHtml.push('<path d="M4.4-43C8-32 8-14 7.4 2" stroke="#bfb59c" stroke-width="1" fill="none"/>', [-32, -23, -14, -5].map((y) => `<circle cx="7.4" cy="${y}" r=".9" fill="#8f866f"/>`).join(''));
    } else {
      if (look.hero) torsoHtml.push(`<path d="M-7-41L-10-52.5L-1.5-47.5L1-43Z" fill="${shade(coat, -0.16)}" stroke="${shade(coat, -0.4)}" stroke-width=".7"/><path d="M1-43.6L8.4-52L10.8-42.4L6.4-34Z" fill="${shade(coat, 0.14)}" stroke="${shade(coat, -0.4)}" stroke-width=".7"/>`);
      torsoHtml.push(`<path d="M1-43.6L6.4-30L10.6-38" fill="${shade(coat, 0.16)}"/><path d="M1-43.6L6.4-30L5 1" stroke="${shade(coat, -0.42)}" stroke-width="1.1" fill="none"/>`,
        [-22, -12].map((y) => `<circle cx="8" cy="${y}" r="1.4" fill="${shade(coat, -0.5)}"/>`).join(''),
        `<path d="M-10.2-6.4C-3-4.2 4-4.2 9.4-6.8L9.4-2.6C4 .2-4 .2-10.2-2.2Z" fill="${shade(coat, -0.24)}"/><path d="M-3-17l8.6 1" stroke="${shade(coat, -0.38)}" stroke-width="1.2" stroke-linecap="round"/>`);
    }
    if (look.apron) torsoHtml.push(`<path d="M-1-25C4-26 9-24 10-20L10 14L-3 14Z" fill="${look.apron}"/>`);
    group(front, torsoHtml.join(''));
    const rim = mk('path', { d: 'M-9.8 2C-10.4-10-12-24-10.4-34C-9.6-39-7-42-4-43', fill: 'none', stroke: look.rim || '#ffe2ae', 'stroke-width': '1.3', opacity: '.28', 'stroke-linecap': 'round' }, front);

    const scarfG = group(front);
    const scarfB = look.scarf ? mk('path', { fill: shade(look.scarf, -0.28) }, scarfG) : null;
    const scarfA = look.scarf ? mk('path', { fill: look.scarf }, scarfG) : null;

    const head = group(front);
    let h = `<path d="M-3.4-8C-3-2-3.6 1-4.4 4L5 4C4.2 1 4.4-2 5.4-5Z" fill="${shade(skin, -0.14)}"/>`;
    if (look.longHair) h += `<path d="M-6-17C-13-10-9 2-14 12C-8 13-3 8-3 0L0-12Z" fill="${hair}"/>`;
    h += `<path d="M-7.2-10C-8.4-18.6-2.4-23 4-22.2C9.6-21.6 11.8-17 11.2-12.8C11.6-11 13-9.6 14.2-8.2C14.7-7.2 13.4-6.6 11.7-6.5C11.9-5.6 11.3-5.1 11.4-4.4C12.2-3.8 11.5-3 10.6-2.8C11.2-1.4 10.4 .8 7.6 1.2C4.4 1.6 .4 .2-2.6-2.4C-5.4-4.6-6.8-7-7.2-10Z" fill="url(#${id}s)"/>`;
    h += `<ellipse cx="-.6" cy="-9.4" rx="2.7" ry="3.5" fill="${shade(skin, -0.12)}"/><path d="M-1.2-11.4C1-10.8 1.2-8.4-.2-7.4" stroke="${shade(skin, -0.34)}" stroke-width=".8" fill="none"/>`;
    h += `<ellipse cx="6.8" cy="-6.6" rx="2.8" ry="1.9" fill="#c9705a" opacity=".2"/><path d="M10.9-6.9c.7.3 1.5.2 2-.2" stroke="${shade(skin, -0.34)}" stroke-width=".7" fill="none"/>`;
    h += `<path d="M5.4-14.8C7-16 9.4-16 10.9-14.9" stroke="${hair}" stroke-width="${look.beard ? 2 : 1.3}" fill="none" stroke-linecap="round"/>`;
    head.innerHTML = h;
    const eye = group(head, '<path d="M6.2-12.2Q8.4-13.9 10.4-12.2Q8.4-11 6.2-12.2Z" fill="#fbf3e6"/><circle cx="8.9" cy="-12.3" r="1.05" fill="#2b1c11"/><path d="M6-12.4Q8.4-14.2 10.6-12.4" stroke="#3a281a" stroke-width=".75" fill="none"/>');
    const lid = mk('path', { d: 'M6-12.3Q8.4-10.8 10.6-12.3', stroke: '#3a281a', 'stroke-width': '.9', fill: 'none', opacity: '0' }, head);
    const mouth = mk('path', { fill: '#7c3a2c' }, head);
    let h2 = '';
    if (look.beard) {
      h2 += `<path d="M-1.8-9C1-5.4 5.4-5.2 8-5.8C10-6.6 12.2-5.4 12.4-3.6C12.8 2.6 9.4 9.4 3.4 11C-1 9.6-3.8 3-3.4-3Z" fill="${look.beard}"/>`;
      h2 += `<path d="M0 1q2 4 4 8M3.6-1q2 4 2.4 9M7.6 0q.8 3-.4 7" stroke="${shade(look.beard, 0.22)}" stroke-width=".7" fill="none"/>`;
      h2 += `<path d="M6.6-4.8C9.6-6.6 12.4-5.6 14.2-2.6C11.6-3.4 9.4-3 7.4-2.2Z" fill="${shade(look.beard, -0.2)}"/>`;
    } else if (look.moustache) h2 += `<path d="M7.4-4.8C9.8-6 11.8-5.4 13-3.8C11-4.2 9.4-4 8-3.4Z" fill="${hair}"/>`;
    if (!look.bork) {
      h2 += `<path d="M-7.8-7.6C-11-19.6-2.6-25.4 5-24C11.4-22.8 13.8-18.4 11.4-15.4C8.6-18 4.4-17.2 1.8-15.2C-.6-13.4-1-11-1.6-8.2C-2.6-9.8-4.4-8.8-3.8-5.4C-6-5-7.2-6-7.8-7.6Z" fill="${hair}"/>`;
      h2 += `<path d="M-5.4-18C-1-23 5-23 9.4-20M-6-13C-4-18 0-20 4-20" stroke="${shade(hair, 0.28)}" stroke-width=".8" fill="none"/>`;
    }
    if (look.beanie) h2 += `<path d="M-8.6-14.6C-9.2-29 12.4-29.6 11.8-15Z" fill="${look.beanie}"/><path d="M-9.4-17.4L12.4-17.4L12-12.8L-9-12.8Z" fill="${shade(look.beanie, -0.25)}"/><path d="M-6-17v4M-2-17v4M2-17v4M6-17v4M10-17v4" stroke="${shade(look.beanie, 0.18)}" stroke-width=".7"/><circle cx="1" cy="-27" r="3.8" fill="#f4eee0"/>`;
    if (look.cap) h2 += `<path d="M-8.4-16C-7.4-25 9-26 11-17.4L16.4-15.6L-7.8-14.4Z" fill="${look.cap}"/>`;
    if (look.glasses) h2 += '<circle cx="8.7" cy="-12.2" r="2.8" fill="#dfeef5" fill-opacity=".18" stroke="#2b2622" stroke-width=".75"/><path d="M5.9-12.6L-1-11.2M11.5-12.4h1.4" stroke="#2b2622" stroke-width=".65"/>';
    if (look.bun) h2 += `<circle cx="-8.4" cy="-15.4" r="5.2" fill="${hair}"/><path d="M-11.6-17.6q3-2.4 6.2 0" stroke="${shade(hair, 0.25)}" stroke-width=".8" fill="none"/>`;
    if (look.yazma) h2 += `<path d="M-9.6-7C-11.6-22-3-27.4 5-25.4C12-23.8 14.4-18 12.2-13.8C8-19 2-19.4-1.4-15C-3.2-11.6-3-6-1.8-1.6C-5 .4-8.6-1.6-9.6-7Z" fill="${look.yazma}"/><path d="M-9.4-9C-13.6-3-14 4-11 9L-6.6 1Z" fill="${shade(look.yazma, -0.18)}"/><path d="M-7-18l1 1M-3-22l1 1M2-23l1 1M7-22l1 1M-8-12l1 1M-5-6l1 1" stroke="#a8322d" stroke-width="1.4" stroke-linecap="round"/>`;
    if (look.beret) h2 += `<path d="M-9.4-17.4C-10-27.6 12-30 14.4-19.4C8-21.6-2-21.4-9.4-17.4Z" fill="${look.beret}"/><circle cx="3" cy="-27.4" r="1.4" fill="${look.beret}"/>`;
    if (look.captain) h2 += '<path d="M-8.6-16.2C-8.2-24.6 9.4-25.4 11.2-18L11.2-16Z" fill="#f4f2ea"/><path d="M-8.8-16.8H11.6V-13.8H-8.8Z" fill="#1c2440"/><path d="M8.4-15.4L17.2-14.2L10.8-13Z" fill="#10172a"/><circle cx="2.4" cy="-19.4" r="1.7" fill="#d9b04a"/>';
    group(head, h2);
    const tuft = look.bork || look.beanie || look.cap || look.captain || look.beret || look.yazma ? null : mk('path', { fill: hair }, head);
    let borkCloth = null;
    if (look.bork) {
      borkCloth = mk('path', { fill: '#ddd3bb' }, head);
      group(head, `<defs>${grad(id + 'b', '#c9bea3', '#f4eedc', '#fffaf0')}</defs>
        <path d="M-7.6-18C-9.4-30-9.6-41-6.6-46C-1-50.4 9-49 10.8-44C12-36 11.8-27 11.4-18Z" fill="url(#${id}b)"/>
        <path d="M-3-46C-4-36-3.6-27-3-19M3.4-48C3-38 3.4-28 3.8-19" stroke="#c5b999" stroke-width=".8" fill="none"/>
        <path d="M-9-20C-1-22 6-22 12.6-19.6L12.4-13.4C6-15.6-1-15.6-8.8-13.8Z" fill="#b8903f"/><path d="M-8.8-17C-1-19 6-19 12.5-16.6" stroke="#f1d58c" stroke-width="1" fill="none"/>
        <path d="M5.6-21L8.4-36L11.4-21Z" fill="#8a6f3a"/><circle cx="8.4" cy="-19" r="2" fill="#a8322d"/>`);
    }
    /* Gencin yürürken arada bize dönüp hafifçe gülümsediği üç çeyrek yüz */
    let profile = null, glance = null;
    if (look.hero) {
      profile = mk('g', {});
      while (head.firstChild) profile.appendChild(head.firstChild);
      head.appendChild(profile);
      glance = group(head, `<path d="M-3.6-7C-3.2-1-3.8 2-4.6 4.4L5 4.4C4.4 1.4 4.6-1.6 5.6-4.6Z" fill="${shade(skin, -0.16)}"/>
        <ellipse cx="-6.4" cy="-10.4" rx="2.2" ry="3.4" fill="${shade(skin, -0.1)}"/>
        <path d="M-6.6-13C-6.8-20.2-1.4-23.2 3.8-22.8C9.6-22.4 12-17.6 11.8-12C11.6-5.8 8.8 .6 3.6 1.4C-1.6 1-6.4-5.4-6.6-13Z" fill="url(#${id}s)"/>
        <path d="M-3.4-15.2Q-.8-16.8 2-15.4M4.8-15.6Q7.6-17 10.2-15.2" stroke="${hair}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
        <path d="M-2.8-12.6Q-.6-14.2 1.8-12.6Q-.6-11.4-2.8-12.6ZM5-12.8Q7.4-14.4 9.8-12.8Q7.4-11.6 5-12.8Z" fill="#fbf3e6"/>
        <circle cx="-.3" cy="-12.7" r="1.05" fill="#2b1c11"/><circle cx="7.6" cy="-12.9" r="1.05" fill="#2b1c11"/><circle cx="0" cy="-13" r=".32" fill="#fff"/><circle cx="7.9" cy="-13.2" r=".32" fill="#fff"/>
        <path d="M4-12L5-7.2L3-6.6" stroke="${shade(skin, -0.34)}" stroke-width=".7" fill="none"/>
        <path d="M-.2-3.6Q3.6-1.2 7.8-4.2" stroke="#8a4434" stroke-width="1.1" fill="none" stroke-linecap="round"/>
        <path d="M-8-12C-10.4-22.4-2.6-27.4 5-26C12.4-24.8 14.8-19.6 12.4-14.6C10.4-19 6.2-20.2 2-18.4C-2-17-4.8-14.6-5.6-10C-7-9.2-7.8-10.4-8-12Z" fill="${hair}"/>
        <path d="M-1-24.4C3-29.8 10.6-28.4 11.6-21.6C8.4-24 3.6-24.8-1-24.4Z" fill="${shade(hair, 0.14)}"/>`);
      glance.setAttribute('opacity', '0');
    }
    const armN = armSvg(front, false);

    const held = group(root, '', 'elde');
    const cur = { ...STAND };
    let blink = 2 + Math.random() * 3, heldName = null, gaze = 6 + Math.random() * 6, gazing = 0;
    const api = {
      g: root, x: 300, y: 264, dir: 1, scale: look.scale || 1, phase: Math.random(), walkW: 0,
      pose: 'stand', armHold: null, talking: 0, hand: { x: 300, y: 200 },
      hold(name, svg) { if (heldName === name) return; heldName = name; held.innerHTML = svg || ''; },
      snap(poseName, walking) { api.walkW = walking ? 1 : 0; api.pose = poseName; Object.assign(cur, (POSES[poseName] || POSES.stand)(0)); },
      /** dt: saniye, t: sahne saati, walking: 0/1, wind: 0..1. Topuk yere değdiğinde true döner. */
      update(dt, t, walking, wind, period = 1.12) {
        const was = api.phase;
        api.walkW += (walking - api.walkW) * (1 - Math.exp(-dt * 4.2));
        if (api.walkW > 0.04) api.phase = (api.phase + (dt / period) * Math.min(1, api.walkW * 1.25)) % 1;
        const target = (POSES[api.pose] || POSES.stand)(t), k = 1 - Math.exp(-dt * 7);
        for (const key of KEYS) cur[key] += (target[key] - cur[key]) * k;
        const P = mix(cur, (look.hero ? heroWalk : walkPose)(api.phase), api.walkW);
        if (glance) {
          gaze -= dt;
          if (gaze <= 0 && api.walkW > 0.8) { gazing = 2.1; gaze = 9 + Math.random() * 7; }
          if (gazing > 0) gazing -= dt;
          const look3 = gazing > 0 && api.walkW > 0.5;
          glance.setAttribute('opacity', look3 ? '1' : '0'); profile.setAttribute('opacity', look3 ? '0' : '1');
          if (look3) { P.head = -2; }
        }
        P.lean += Math.sin(t * 1.9) * 0.5 * (1 - api.walkW);
        if (api.armHold) { P.sN = api.armHold.s; P.eN = api.armHold.e; }

        /* Ayakların en alçak noktası yere gelecek şekilde leğen yüksekliği */
        let low = 0;
        for (const [hip, knee, ank] of [[P.hN, P.kN, P.aN], [P.hF, P.kF, P.aF]]) {
          const ky = 28 * Math.cos(hip * R), ay = ky + 28 * Math.cos((hip - knee) * R), b = (-hip + knee - ank) * R;
          low = Math.max(low, ky + 4.5, ay - 3.5 * Math.sin(b) + 5.4 * Math.cos(b), ay + 12.4 * Math.sin(b) + 5.4 * Math.cos(b));
        }
        const pelvis = lerp(-low, -36.5, P.sit);

        for (const [leg, hip, knee, ank, dx] of [[legF, P.hF, P.kF, P.aF, 1.6], [legN, P.hN, P.kN, P.aN, -1.2]]) {
          tf(leg.thigh, `translate(${dx} 0) rotate(${f(-hip)})`);
          tf(leg.shin, `translate(0 28) rotate(${f(knee)})`);
          tf(leg.foot, `translate(0 28) rotate(${f(-ank)})`);
        }
        const twist = Math.sin(api.phase * 2 * Math.PI) * 1.2 * api.walkW;
        const torso = `rotate(${f(P.lean)})`;
        tf(back, torso); tf(front, torso);
        for (const [arm, s, e, dx] of [[armF, P.sF, P.eF, 2 - twist], [armN, P.sN, P.eN, -1 + twist]]) {
          tf(arm.upper, `translate(${f(dx)} -35.5) rotate(${f(-s)})`);
          tf(arm.fore, `translate(0 21) rotate(${f(-e)})`);
        }
        tf(head, `translate(1.4 -44.6) rotate(${f(P.head - P.lean * 0.55)})`);

        const flow = clamp(0.2 + 0.55 * api.walkW + wind * 0.45 * (0.75 + 0.25 * Math.sin(t * 0.9)), 0, 1.1);
        const wave = (s, off) => Math.sin(t * s + off);

        /* Palto / kaftan eteği: uyluklarla birlikte savrulur */
        const L = look.skirt || 0;
        if (L) {
          const hi = Math.max(P.hN, P.hF), lo = Math.min(P.hN, P.hF);
          const fx = Math.sin(hi * R) * L * 0.96 + 7.5 + wave(8.6, 1) * flow, fy = Math.cos(hi * R) * L * 0.96 + (P.sit > 0.5 ? -2 : 0);
          const bx = Math.sin(lo * R) * L - 8 - flow * 8 - wave(8.6, 0) * flow * 3.2 * (1 - P.sit), by = Math.cos(lo * R) * L - flow * 3 + wave(10, 2) * flow * 1.6;
          const mx = (fx + bx) / 2, my = (fy + by) / 2 + 2.4 + wave(9.4, 3) * flow * 2.2;
          const hem = `Q${f(mx)} ${f(my)} ${f(bx)} ${f(by)}`;
          dAttr(skirtP, `M-10-6L9.4-6Q${f(fx * 0.5 + 7)} ${f(fy * 0.42)} ${f(fx)} ${f(fy)}${hem}Q${f(bx * 0.3 - 9)} ${f(by * 0.45)}-10-6Z`);
          dAttr(skirtEdge, look.trim ? `M9.2-4Q${f(fx * 0.5 + 6)} ${f(fy * 0.42)} ${f(fx - 0.8)} ${f(fy - 0.8)}${hem}` : `M${f(fx)} ${f(fy)}${hem}`);
          dAttr(skirtFold, `M-3-3Q${f(mx * 0.35 - 3)} ${f(my * 0.5)} ${f(lerp(bx, fx, 0.32))} ${f(my - 2)}M4-3Q${f(mx * 0.5 + 3)} ${f(my * 0.55)} ${f(lerp(bx, fx, 0.68))} ${f(lerp(my, fy, 0.5) - 1.6)}`);
        }
        /* Atkı: iki uçlu, dalga dalga */
        if (scarfA) {
          const ribbon = (len, dy, off, w) => {
            const top = [], bot = [];
            for (let i = 0; i <= 8; i++) {
              const u = i / 8, x = -3 - u * len * (0.42 + 0.58 * Math.min(1, flow)), y = -41 + dy + u * u * len * 0.85 * (1 - Math.min(1, flow)) + Math.sin(t * 10.5 - u * 6.2 + off) * u * 4.6 * (0.3 + flow);
              const hw = (w / 2) * (1 - u * 0.25) * (0.82 + 0.18 * Math.cos(t * 8 - u * 5 + off));
              top.push(`${f(x)} ${f(y - hw)}`); bot.unshift(`${f(x)} ${f(y + hw)}`);
            }
            return `M${top.join('L')}L${bot.join('L')}Z`;
          };
          dAttr(scarfB, ribbon(30, 4.5, 2.1, 6.4));
          dAttr(scarfA, ribbon(38, 0, 0, 7.4) + 'M-7-45C-2-47.4 5-47 8-43.6C5-38.4-3-37.6-7-40.4Z');
        }
        if (capeP) {
          const lx = -20 - flow * 26 + wave(5.4, 0) * 5 * flow, ly = 36 - flow * 15 + wave(6.3, 1) * 4 * flow;
          const ix = -3 - flow * 9 + wave(6.8, 2) * 3, iy = 38 + wave(7.6, 3) * 2;
          const sx = Math.sin(P.lean * R) * 40, sy = -Math.cos(P.lean * R) * 40;
          dAttr(capeP, `M${f(sx + 3)} ${f(sy)}C${f(sx - 14)} ${f(sy + 4)} ${f(lx - 2 + wave(7, 4) * 3)} ${f(ly - 40)} ${f(lx)} ${f(ly)}Q${f((lx + ix) / 2)} ${f(Math.max(ly, iy) + 6 + wave(8.2, 0) * 3)} ${f(ix)} ${f(iy)}C${f(-6)} 14 ${f(sx - 2)} ${f(sy + 22)} ${f(sx + 3)} ${f(sy)}Z`);
          dAttr(capeL, `M${f(sx - 5)} ${f(sy + 6)}C${f(sx - 13)} ${f(sy + 24)} ${f(lx * 0.62)} ${f(ly - 22)} ${f(lx * 0.72)} ${f(ly - 1)}`);
        }
        if (borkCloth) {
          const w1 = wave(7.2, 0) * (1 + 3 * flow), w2 = wave(8.4, 1.6) * (1 + 3 * flow), ex = -13 - flow * 17, ey = -8 - flow * 15;
          dAttr(borkCloth, `M-4-47C-15-47 ${f(ex - 5)} ${f(-34 + w1)} ${f(ex)} ${f(ey + w2)}L${f(ex + 7)} ${f(ey + 3 + w2)}C${f(ex + 8)} ${f(-30 + w1)} -11-36-6-19Z`);
        }
        if (tuft) {
          const a = wave(9.2, 0.4) * flow * 2.2;
          dAttr(tuft, `M-4-21C${f(-8 - flow)} ${f(-22.6 + a * 0.4)} ${f(-10 - flow * 2)} ${f(-19 + a * 0.6)} ${f(-10.6 - flow * 2.4)} ${f(-14.6 + a * 0.8)}C-9-17-8-16-6-15.4ZM6-23.2C9.4-24.4 12.2-22.4 ${f(13 + a * 0.25)} -18.6C11-20.4 9-20.6 6.4-20.4Z`);
        }
        blink -= dt;
        const shut = blink < 0.13 || api.pose === 'sleepy';
        eye.setAttribute('opacity', shut ? '0' : '1'); lid.setAttribute('opacity', shut ? '1' : '0');
        if (blink < 0) blink = 2.2 + Math.random() * 3.4;
        if (api.talking > 0) api.talking -= dt;
        const open = api.talking > 0 ? Math.abs(Math.sin(t * 11)) * 1.9 : 0;
        dAttr(mouth, `M7.8-3.2Q9.6 ${f(-2.9 - open * 0.2)} 11.3-3.7Q9.6 ${f(-2.2 + open)} 7.8-3.2Z`);

        const Y = api.y + pelvis * api.scale;
        tf(body, `translate(0 ${f(pelvis)})`);
        tf(root, `translate(${f(api.x)} ${f(api.y)}) scale(${api.dir * api.scale} ${api.scale})`);
        shadow.setAttribute('cx', f(P.sit * 10)); shadow.setAttribute('rx', f(20 + Math.abs(P.hN - P.hF) * 0.22 + P.sit * 8)); shadow.setAttribute('cy', '1');

        /* Yakın elin konumu (elde tutulan nesne, uçurtma ipi, top) */
        const la = P.lean * R, a1 = (P.lean - P.sN) * R, a2 = (P.lean - P.sN - P.eN) * R;
        const hx = 35.5 * Math.sin(la) - Math.cos(la) - 21 * Math.sin(a1) - 22 * Math.sin(a2);
        const hy = -35.5 * Math.cos(la) - Math.sin(la) + 21 * Math.cos(a1) + 22 * Math.cos(a2);
        tf(held, `translate(${f(hx)} ${f(pelvis + hy)})`);
        api.hand = { x: api.x + api.dir * api.scale * hx, y: Y + hy * api.scale };
        const strike = (v) => (was < v && api.phase >= v) || (api.phase < was && (v >= was || v <= api.phase));
        return api.walkW > 0.6 && (strike(0.02) || strike(0.52));
      },
    };
    api.rim = rim;
    return api;
  }

  /* ------------------------------------------------------------------ kurt / köpek */
  const LOOKS = {
    wolf: { dark: '#34322e', mid: '#6c675c', light: '#c4bba6', leg: '#7d766a', eye: '#e8a62c', scale: 1.08 },
    dog: { dark: '#8a4f24', mid: '#bd7d3d', light: '#efd3a4', leg: '#b0743a', eye: '#3a2212', scale: 0.72 },
    fox: { dark: '#9a3f12', mid: '#d8691f', light: '#f6e6d0', leg: '#6e3010', eye: '#f0b83a', scale: 0.68, tip: '#f8efe2' },
    kangal: { dark: '#2f2417', mid: '#c7a26e', light: '#ecdab6', leg: '#bd9865', eye: '#4a2c12', scale: 0.98 },
    kopekSiyah: { dark: '#17140f', mid: '#33302a', light: '#d9cdb4', leg: '#2a2721', eye: '#7a4a1c', scale: 0.8 },
  };

  /** Tüy dokusu: kısa fırça darbeleri */
  function fur(list, color, width, opacity) {
    return `<path d="${list.map(([x, y, dx, dy]) => `M${f(x)} ${f(y)}q${f(dx * 0.4)} ${f(dy * 0.9)} ${f(dx)} ${f(dy)}`).join('')}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round" opacity="${opacity}"/>`;
  }
  function strokes(n, seed, x0, x1, yAt, spread, dx, dy) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const r1 = ((i * 73 + seed * 31) % 101) / 101, r2 = ((i * 47 + seed * 17) % 89) / 89, u = i / n;
      const x = lerp(x0, x1, u) + (r1 - 0.5) * 4;
      out.push([x, yAt(x) + r2 * spread, dx * (0.7 + r1 * 0.6), dy * (0.7 + r2 * 0.6)]);
    }
    return out;
  }

  function Beast(parent, kind) {
    const C = LOOKS[kind], wolf = kind === 'wolf' || kind === 'fox', id = 'b' + (++uid);
    const root = group(parent, '', 'hayvan');
    root.innerHTML = `<defs>${grad(id + 'v', C.dark, C.mid, C.light, false)}${grad(id + 'l', shade(C.leg, -0.34), C.leg, shade(C.leg, 0.2))}</defs>`;
    const shadow = mk('ellipse', { cx: 0, cy: 1, rx: 40, ry: 4, fill: '#000', opacity: '.24' }, root);
    const body = group(root);

    function leg(parentG, front, far) {
      const fill = far ? shade(C.leg, -0.4) : `url(#${id}l)`;
      const paw = far ? shade(C.light, -0.45) : shade(C.light, -0.08);
      const d1 = front ? 'M-7-5C-8 4-5 12-3.4 19C-1 22 2.6 22 3.8 19C5 11 8 3 6.6-5C3-10-3.6-10-7-5Z'
        : 'M-10-6C-12 4-7 12-4 19C-1.6 22.4 3 22 4.2 19C6 12 11 4 9-6C4-12-5-12-10-6Z';
      const d2 = front ? 'M-3.6-1C-4 6-2.8 13-2.3 19L2.3 19C2.6 12 3.6 5 3.6-1C1.4-3.6-1.4-3.6-3.6-1Z'
        : 'M-4.2-1C-5 5-3 12-2.3 19L2.3 19C2.4 12 4 5 4.2-1C1.6-4-1.6-4-4.2-1Z';
      const a = group(parentG, `<path d="${d1}" fill="${fill}"/>`);
      const b = group(a, `<path d="${d2}" fill="${fill}"/>`);
      const len3 = front ? 6 : 14;
      const c = group(b, `${front ? '' : `<path d="M-2.4-1C-2.8 5-2.2 9-2 13L2.2 13C2.2 8 2.8 4 2.4-1C1-3-1-3-2.4-1Z" fill="${fill}"/>`}<path d="M-2.8 ${len3 - 3}C-3.4 ${len3 + 1}-2.4 ${len3 + 3.4} .6 ${len3 + 3.4}L6 ${len3 + 3.4}C7.4 ${len3 + 2} 6 ${len3 - 1} 2.6 ${len3 - 2.4}Z" fill="${paw}"/><path d="M2 ${len3 + 3.2}v-2M4.2 ${len3 + 3.2}v-1.8" stroke="${C.dark}" stroke-width=".6"/>`);
      return { a, b, c };
    }
    const farLegs = group(body);
    const FF = leg(farLegs, true, true), FH = leg(farLegs, false, true);
    const tail = group(body);
    if (wolf) {
      tail.innerHTML = `<path d="M3-4C-9-5-19 4-23 17C-27 29-26 38-20 43C-19 38-15 39-13 33C-11 36-9 31-9 27C-6 29-5 23-5 19C-2 18 2 10 7 5Z" fill="url(#${id}v)"/><path d="M-23 25C-26 33-25 40-20 43C-19 38-15 39-14 34C-17 33-20 30-23 25Z" fill="${C.tip || '#1d1c19'}"/>`
        + fur(strokes(24, 3, 1, -20, (x) => -1 - x * 0.9, 8, -4, 6), C.dark, 0.9, 0.8) + fur(strokes(16, 8, -2, -16, (x) => 8 - x * 0.9, 6, -3, 6), C.light, 0.7, 0.6);
    } else {
      tail.innerHTML = `<path d="M3-3C-8-2-16-10-15-24C-14-28-10-28-10-24C-10-14-4-8 6-4Z" fill="url(#${id}v)"/><path d="M-15-24C-14-28-10-28-10-24C-10-21-11-19-12-18C-14-20-15-22-15-24Z" fill="${C.light}"/>`;
    }
    const BODY = 'M-33-50C-29-61-14-59-2-57C9-57 17-64 27-62C37-59 42-49 38-40C34-30 24-26 15-28C5-30-5-34-14-36C-21-33-31-33-35-40C-37-44-36-47-33-50Z';
    const top = (x) => (x < -2 ? -57.5 + Math.abs(x + 18) * 0.12 : x < 12 ? -56.5 : -61 + Math.abs(x - 26) * 0.28);
    group(body, `<path d="${BODY}" fill="url(#${id}v)"/>`
      + (wolf ? `<path d="M-30-52C-14-60 4-52 16-58C26-63 34-58 36-52C24-52 16-46 2-47C-10-48-22-44-30-52Z" fill="${C.dark}" opacity=".85"/>` : '')
      + `<path d="M36-44C33-32 24-27 15-29C22-32 24-40 26-47C31-49 35-48 36-44Z" fill="${C.light}" opacity=".9"/>`
      + fur(strokes(46, 1, -30, 32, top, 6, -6.5, 3.4), shade(C.dark, -0.2), 0.85, 0.85)
      + fur(strokes(40, 5, -28, 30, (x) => top(x) + 5, 9, -6, 4.2), shade(C.mid, 0.24), 0.65, 0.75)
      + fur(strokes(30, 9, 12, 36, (x) => -48 + (x - 12) * 0.14, 15, -3.6, 5.4), C.light, 0.75, 0.9)
      + fur(strokes(26, 4, -26, 12, (x) => -43 + (x > -12 ? 3 : 0), 7, -3.6, 4), shade(C.light, -0.1), 0.65, 0.65));
    const nearLegs = group(body);
    const NH = leg(nearLegs, false, false), NF = leg(nearLegs, true, false);
    group(body, '<path d="M0 0"/>');

    const neck = group(body);
    let n = `<path d="M-12-2C-2-14 8-23 17-23L27-10C21-2 15 9 6 15C-3 13-12 7-12-2Z" fill="url(#${id}v)"/>`;
    if (wolf) {
      n += `<path d="M20-9C16 1 10 10 3 15L3 10L-1 13L0 6L-5 8C2 2 8-6 12-13Z" fill="${C.light}"/>`;
      n += fur(strokes(30, 2, -9, 17, (x) => -4 - (x + 9) * 0.62, 8, -5.4, 4), shade(C.dark, -0.15), 0.85, 0.85) + fur(strokes(26, 6, -3, 18, (x) => 9 - (x + 3) * 0.75, 6, -3.4, 5), shade(C.light, 0.1), 0.7, 0.85);
    }
    neck.innerHTML = n;
    const head = group(neck);
    const ears = wolf
      ? `<path d="M17-27L20.4-40L27-28Z" fill="${C.dark}"/>`
      : `<path d="M18-26C16-30 22-32 24-28Z" fill="${C.dark}"/>`;
    head.innerHTML = ears;
    const jaw = group(head, `<path d="M22-14C28-13 34-13.4 39.6-13.4C38.6-10.6 34-9.4 30-9C26-8 22-9 20-11Z" fill="${shade(C.light, -0.12)}"/>`);
    group(head, `<path d="M7-20C9-30 19-33 26-29C29.6-26.4 31-23.6 35-22L43-19.4C45.4-18.4 45-15.4 42.6-15L34-14C31-12.4 27-11 22-11C14-11 8-14 7-20Z" fill="${C.mid}"/>
      <path d="M8-22C11-31 20-33 26-29C29-27 30.6-24.6 33.6-23C28-23.4 25-21.6 21-22C16-22.6 12-20.6 8-22Z" fill="${C.dark}"/>
      <path d="M43-17.2C37-18 32-18.6 28-17.4C24-18.6 21-18 19-15.6C20-12 25-11 30-12.6C34-14.4 38-14 43-15.2Z" fill="${C.light}"/>
      <path d="M25.6-25.6C27.4-27 30-26.4 31.4-24.6" stroke="${C.light}" stroke-width="1.5" fill="none" opacity=".85" stroke-linecap="round"/>
      <ellipse cx="43.4" cy="-17.8" rx="2.9" ry="2.4" fill="#121110"/><ellipse cx="42.6" cy="-18.7" rx="1" ry=".6" fill="#8d877c"/>
      <path d="M42.4-15.4C38-14 33-14 28.6-13.2" stroke="#171512" stroke-width="1" fill="none" stroke-linecap="round"/>
      <path d="M24.4-22.6C26.4-25 29.6-24.8 31-22.4C28.6-21.2 26.4-21.2 24.4-22.6Z" fill="${C.eye}"/><ellipse cx="28.2" cy="-22.8" rx=".85" ry="1.35" fill="#100c06"/>
      <path d="M23.6-23C26-25.8 30-25.6 31.8-22.6L34-21.4" stroke="#15130f" stroke-width="1.1" fill="none" stroke-linecap="round"/><circle cx="28.9" cy="-23.4" r=".4" fill="#fff"/>
      ${wolf ? `<path d="M9-21L4.6-13L9.4-14L6.4-6L12.4-10L11.4-3L18-9.4L22-11.6C16-12 11-16 9-21Z" fill="${C.light}"/>${fur(strokes(14, 7, 9, 23, (x) => -27 + Math.abs(x - 17) * 0.2, 5, -4, 3), shade(C.dark, -0.2), 0.7, 0.9)}${fur(strokes(10, 11, 9, 21, () => -16, 6, -4, 4), shade(C.light, 0.15), 0.65, 0.9)}` : ''}`);
    const ear = group(head, wolf
      ? `<path d="M9.6-26C9-34 11-40 13.4-43C17.4-39 21-34 21.6-28Z" fill="${C.dark}"/><path d="M12-28C12-33 13-37 14-39C16-36 18.4-33 19-29.6Z" fill="#9c7a66"/><path d="M13-30l1.4-6M15.6-29.6l.8-4.4" stroke="${C.light}" stroke-width=".6"/>`
      : `<path d="M12-28C7-27 6-18 9-11C13-9 17-15 18-22C18-27 15-29 12-28Z" fill="${C.dark}"/>`);
    const tongue = mk('path', { d: 'M33-12.6C36-9 38-8 39.4-9.6C39.6-11.6 37-13 35-13Z', fill: '#d2685f', opacity: '0' }, head);

    let headA = 0, tongueOn = !wolf;
    const api = {
      g: root, x: 300, y: 264, dir: 1, scale: C.scale, phase: Math.random(), walkW: 0, pose: 'stand',
      /** walking: 0/1, gait: 'walk' (sırayla adım) | 'run' (hızlı, çapraz) */
      update(dt, t, walking, gait = 'walk') {
        api.walkW += (walking - api.walkW) * (1 - Math.exp(-dt * 5));
        const run = gait === 'run';
        if (api.walkW > 0.04) api.phase = (api.phase + dt / (run ? 0.46 : 1.06)) % 1;
        const W = api.walkW;
        const offs = run ? { nf: 0, fh: 0.06, ff: 0.5, nh: 0.56 } : { nh: 0, nf: 0.25, fh: 0.5, ff: 0.75 };
        const step = (o) => {
          const q = (api.phase + o) % 1, st = 0.62;
          if (q < st) return { r: 1 - (2 * q) / st, lift: 0 };
          const u = (q - st) / (1 - st);
          return { r: -Math.cos(Math.PI * u), lift: Math.sin(Math.PI * u) };
        };
        const amp = run ? 1.55 : 1;
        let low = -99;
        const angles = [];
        for (const [L, o, isF, px, py] of [[NF, offs.nf, true, 23, -41], [FF, offs.ff, true, 27, -42], [NH, offs.nh, false, -23, -43], [FH, offs.fh, false, -19, -44]]) {
          const s = step(o), r = s.r * W * amp, l = s.lift * W * amp;
          const a1 = isF ? 9 - r * 19 - l * 9 : -33 - r * 17 - l * 13;
          const a2 = isF ? -11 + l * 20 : 69 + l * 25;
          const a3 = isF ? 2 + l * 62 : -38 - l * 17;
          const y = py + 19 * Math.cos(a1 * R) + 19 * Math.cos((a1 + a2) * R) + (isF ? 8.4 * Math.cos((a1 + a2 + a3) * R) : 16 * Math.cos((a1 + a2 + a3) * R));
          low = Math.max(low, y);
          angles.push([L, px, py, a1, a2, a3, isF]);
        }
        for (const [L, px, py, a1, a2, a3] of angles) {
          tf(L.a, `translate(${px} ${py}) rotate(${f(a1)})`);
          tf(L.b, `translate(0 19) rotate(${f(a2)})`);
          tf(L.c, `translate(0 19) rotate(${f(a3)})`);
        }
        const lift = -low - 1 - (run ? Math.abs(Math.sin(api.phase * 2 * Math.PI)) * 5 * W : 0);
        tf(body, `translate(0 ${f(lift)})`);
        const targetHead = api.pose === 'howl' ? -46 : api.pose === 'sniff' ? 52 : api.pose === 'look' ? -8 + Math.sin(t * 0.7) * 7 : 6 * W + Math.sin(api.phase * 4 * Math.PI) * 2.4 * W + Math.sin(t * 1.3) * 2;
        headA += (targetHead - headA) * (1 - Math.exp(-dt * 4));
        tf(neck, `translate(27 -50) rotate(${f(headA)})`);
        tf(jaw, `rotate(${f(api.pose === 'howl' ? 13 + Math.sin(t * 7) * 2 : api.pose === 'bark' ? Math.max(0, Math.sin(t * 12)) * 15 : 0)} 21 -13)`);
        tongue.setAttribute('opacity', tongueOn ? '1' : '0');
        tf(ear, `rotate(${f(Math.sin(t * 0.83) > 0.96 ? -9 : 0)} 15 -28)`);
        const wag = wolf ? Math.sin(t * 2.2) * 5 + W * 14 : Math.sin(t * 13) * 16;
        tf(tail, `translate(-31 -49) rotate(${f(wag + (api.pose === 'howl' ? -12 : 0))})`);
        shadow.setAttribute('rx', '40');
        tf(root, `translate(${f(api.x)} ${f(api.y)}) scale(${f(api.dir * api.scale)} ${api.scale})`);
      },
    };
    return api;
  }

  return { Human, Beast, shade, mk, group, cyc, LOOKS };
})();
