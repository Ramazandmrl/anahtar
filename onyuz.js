/*
 * Anahtar · Önden ve arkadan yürüyüş
 * Genç (ve yol arkadaşları) bize doğru yürürken ya da uzaklaşırken kullanılan eklemli iskelet.
 * Güvenlik kuralı (CSP) için satır içi stil kullanılmaz; yalnızca SVG öznitelikleri değişir.
 */
'use strict';
window.AnahtarOnyuz = (() => {
  const K = window.AnahtarKarakter;
  const { mk, group, shade } = K;
  const f = (n) => Math.round(n * 100) / 100;
  let uid = 0;

  function Walker(parent, look, back) {
    const id = 'o' + (++uid);
    const coat = look.coat, pants = look.pants || '#2c374c', skin = look.skin || '#e0ad85', hair = look.hair || '#3a281c';
    const boot = look.shoe || '#35241a', hero = !!look.hero;
    const root = group(parent, '', 'insan onden');
    root.innerHTML = `<defs><linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(coat, -0.28)}"/><stop offset=".55" stop-color="${coat}"/><stop offset="1" stop-color="${shade(coat, 0.2)}"/></linearGradient></defs>`;
    const shadow = mk('ellipse', { cx: 0, cy: 1.5, rx: 21, ry: 4.2, fill: '#000', opacity: '.26' }, root);
    const legs = group(root);
    const mkLeg = () => {
      const p = mk('path', { fill: pants }, legs);
      const b = group(legs, back
        ? `<path d="M-4.6-5L4.6-5C5.2-1 5.6 2 5.2 4.6C2 6-2 6-5.2 4.6C-5.6 2-5.2-1-4.6-5Z" fill="${boot}"/><path d="M-4.4 2.6h8.8" stroke="${shade(boot, -0.4)}" stroke-width="1.2"/>`
        : `<path d="M-4.4-5L4.4-5C5-1 7 1.6 6.6 4.8C3 6.8-3 6.8-6.6 4.8C-7 1.6-5-1-4.4-5Z" fill="${boot}"/><path d="M-4 1.4C-1.4 2.8 1.4 2.8 4 1.4" stroke="${shade(boot, 0.35)}" stroke-width=".9" fill="none"/><path d="M-6 5.2h12" stroke="#140d08" stroke-width="1"/>`);
      return { p, b };
    };
    const legL = mkLeg(), legR = mkLeg();
    const body = group(root);
    const coatP = mk('path', { fill: `url(#${id}c)` }, body);
    const seam = mk('path', { fill: 'none', stroke: shade(coat, -0.4), 'stroke-width': '.9' }, body);
    const trimG = group(body);
    let trim = '';
    if (back) {
      trim += `<path d="M-8-101.5C-4-98 4-98 8-101.5L8.6-97C4-94-4-94-8.600-97Z" fill="${shade(coat, -0.18)}"/><path d="M-11-69H11v4H-11Z" fill="${shade(coat, -0.28)}"/><circle cx="-6" cy="-67" r="1.1" fill="${shade(coat, -0.5)}"/><circle cx="6" cy="-67" r="1.1" fill="${shade(coat, -0.5)}"/>`;
    } else {
      trim += `<path d="M-5.6-101.5L5.6-101.5L0-84Z" fill="${look.sweater || '#2c2f40'}"/><path d="M-5.6-101.5L0-84L-9.4-89.5Z" fill="${shade(coat, 0.12)}"/><path d="M5.6-101.5L0-84L9.4-89.5Z" fill="${shade(coat, 0.22)}"/>`
        + `<path d="M-11-70H11v4.6H-11Z" fill="${shade(coat, -0.34)}"/><rect x="-3.4" y="-70.4" width="6.8" height="5.4" rx="1" fill="none" stroke="#d6a94e" stroke-width="1.2"/>`
        + [-80, -75].map((y) => `<circle cx="3.6" cy="${y}" r="1.25" fill="${shade(coat, -0.52)}"/>`).join('')
        + `<path d="M-10-60l5.5 1M10-60l-5.500 1" stroke="${shade(coat, -0.4)}" stroke-width="1.1" stroke-linecap="round"/>`;
    }
    if (hero) trim += `<path d="M-6-101L-11-110L-2.6-105.600Z" fill="${shade(coat, -0.1)}" stroke="${shade(coat, -0.4)}" stroke-width=".6"/><path d="M6-101L11-110L2.600-105.600Z" fill="${shade(coat, 0.14)}" stroke="${shade(coat, -0.4)}" stroke-width=".6"/>`;
    if (look.apron && !back) trim += `<path d="M-8-72L8-72L10-44L-10-44Z" fill="${look.apron}"/>`;
    trimG.innerHTML = trim;
    const rim = mk('path', { fill: 'none', stroke: look.rim || '#ffe2ae', 'stroke-width': '1.4', opacity: '.45', 'stroke-linecap': 'round' }, body);

    const arms = group(body);
    const mkArm = (light) => ({
      u: mk('path', { fill: 'none', stroke: shade(coat, light ? 0.06 : -0.2), 'stroke-width': '7.6', 'stroke-linecap': 'round' }, arms),
      l: mk('path', { fill: 'none', stroke: shade(coat, light ? 0.12 : -0.14), 'stroke-width': '6.2', 'stroke-linecap': 'round' }, arms),
      h: mk('circle', { r: '3.2', fill: light ? skin : shade(skin, -0.12) }, arms),
    });
    const armL = mkArm(false), armR = mkArm(true);

    const scarfG = group(body);
    const sEnd2 = look.scarf ? mk('path', { fill: shade(look.scarf, -0.25) }, scarfG) : null;
    const sEnd1 = look.scarf ? mk('path', { fill: look.scarf }, scarfG) : null;
    if (look.scarf) mk('path', { d: 'M-7.400-104.500C-4-99.500 4-99.500 7.400-104.500L7-99C3-95-3-95-7-99Z', fill: look.scarf }, scarfG);

    const head = group(body);
    const mouth = mk('path', { fill: '#8a3f30' });
    let hd = `<path d="M-3.400-106h6.800v7.600h-6.800Z" fill="${shade(skin, -0.18)}"/>`;
    if (look.longHair) hd += `<path d="M-11-118C-15-106-12-95-14-88C-9-87-6-92-6.500-100H6.500C6-92 9-87 14-88C12-95 15-106 11-118Z" fill="${hair}"/>`;
    hd += `<circle cx="-9.700" cy="-114" r="2.300" fill="${shade(skin, -0.1)}"/><circle cx="9.700" cy="-114" r="2.300" fill="${skin}"/>`;
    hd += `<path d="M-9.500-116C-9.500-126-4.600-129.600 0-129.600C4.600-129.600 9.500-126 9.500-116C9.500-108 5.400-101.800 0-101.800C-5.400-101.800-9.500-108-9.500-116Z" fill="${back ? shade(hair, -0.05) : skin}"/>`;
    if (!back) {
      hd += `<path d="M-6.600-118q3-1.800 5.200-.3M1.4-118.300q2.200-1.5 5.200.3" stroke="${hair}" stroke-width="1.300" fill="none" stroke-linecap="round"/>`
        + '<ellipse cx="-3.700" cy="-115.200" rx="1.700" ry="1.100" fill="#fbf3e6"/><ellipse cx="3.700" cy="-115.200" rx="1.700" ry="1.100" fill="#fbf3e6"/><circle cx="-3.600" cy="-115.2" r=".85" fill="#2b1a0e"/><circle cx="3.800" cy="-115.2" r=".85" fill="#2b1a0e"/>'
        + `<path d="M.4-114.500q1.100 3-.5 4.300" stroke="${shade(skin, -0.3)}" stroke-width=".9" fill="none"/><ellipse cx="-5.600" cy="-110" rx="2" ry="1.200" fill="#d9745c" opacity=".2"/><ellipse cx="5.600" cy="-110" rx="2" ry="1.200" fill="#d9745c" opacity=".2"/>`;
      if (look.beard) hd += `<path d="M-8.800-112C-8-104-4-99 0-99C4-99 8-104 8.800-112C6-108 3-109 0-108.600C-3-109-6-108-8.800-112Z" fill="${look.beard}"/>`;
      else if (look.moustache) hd += `<path d="M-4.600-107.400Q-2-109.600 0-108.400Q2-109.600 4.600-107.400Q2-108 0-107.600Q-2-108-4.600-107.400Z" fill="${hair}"/>`;
      if (look.glasses) hd += '<g fill="#dfeef5" fill-opacity=".18" stroke="#2b2622" stroke-width=".8"><circle cx="-3.800" cy="-115.200" r="2.900"/><circle cx="3.800" cy="-115.200" r="2.900"/></g><path d="M-.9-115.400h1.800" stroke="#2b2622" stroke-width=".8"/>';
    }
    if (look.yazma) hd += `<path d="M-11.600-108C-14-128-5-133.500 0-133.500C5-133.500 14-128 11.600-108C10-118 8-124 0-124.500C-8-124-10-118-11.600-108Z" fill="${look.yazma}"/>${back ? `<path d="M-11-114C-9-100-3-96 0-90C3-96 9-100 11-114Z" fill="${shade(look.yazma, -0.12)}"/>` : ''}`;
    else if (back) hd += `<path d="M-10.200-115C-12-131.500 12-131.500 10.200-115C10-109 7-105 0-104.600C-7-105-10-109-10.200-115Z" fill="${hair}"/><path d="M-6-124C-2-128 4-128 7-123M-7-117C-3-122 3-122 7-116" stroke="${shade(hair, 0.28)}" stroke-width=".9" fill="none"/>`;
    else hd += `<path d="M-10.300-115.500C-12.400-128-5.400-133.800 2-132.800C9.400-133.600 12.800-127.600 10.500-117C9.400-122.600 6.600-125 3-123.600C-1-121.400-5.200-122-7.600-124.400C-8.800-121.4-9.8-118.600-10.300-115.500Z" fill="${hair}"/><path d="M-6.4-127.6C-1-133.800 8-132.6 9.8-126.4C5.4-129.6 0-129.8-6.4-127.6Z" fill="${shade(hair, 0.16)}"/>`;
    if (look.bun) hd += `<circle cx="${back ? 0 : 6.500}" cy="${back ? -127 : -131}" r="5" fill="${hair}"/>`;
    if (look.cap) hd += `<path d="M-10.400-122C-10-134 10-134 10.400-122Z" fill="${look.cap}"/>${back ? '' : `<path d="M-11-122.600C-4-119.600 4-119.600 11-122.600L10-120C4-117-4-117-10-120Z" fill="${shade(look.cap, -0.25)}"/>`}`;
    if (look.captain) hd += '<path d="M-10.500-123C-11-135 11-135 10.500-123Z" fill="#f4f2ea"/><path d="M-10.700-124.500h21.400v3.600h-21.400Z" fill="#1c2440"/><circle cx="0" cy="-126.500" r="1.700" fill="#d9b04a"/>';
    if (look.beanie) hd += `<path d="M-10.600-119C-11.600-137 11.600-137 10.600-119Z" fill="${look.beanie}"/><path d="M-11-123h22v4.400h-22Z" fill="${shade(look.beanie, -0.25)}"/><circle cx="0" cy="-134" r="3.400" fill="#f4eee0"/>`;
    if (look.beret) hd += `<path d="M-11.600-123.600C-11-135 13-136 14-125.600C8-127.600-3-127.600-11.600-123.600Z" fill="${look.beret}"/>`;
    if (look.bork) hd += '<path d="M-9-124C-11-138-11-150-6-154C-1-157 7-156 9-152C11-144 11-134 10-124Z" fill="#f4eedc"/><path d="M-10-128h20v5h-20Z" fill="#b8903f"/><circle cx="0" cy="-125.500" r="2" fill="#a8322d"/>';
    head.innerHTML = hd;
    if (!back) head.appendChild(mouth);
    if (!back && hero) group(head, '<path d="M5-122C10-120 10.6-110 6-104" fill="none" stroke="#ffd9a0" stroke-width=".9" opacity=".6" stroke-linecap="round"/>');

    const held = group(root, '', 'elde');
    let heldName = null, wave = 0;
    const api = {
      g: root, x: 300, y: 264, scale: look.scale || 1, dir: 1, phase: Math.random(), walkW: 1, talking: 0, pose: 'walk', hand: { x: 300, y: 200 },
      hold(name, svg) { if (heldName === name) return; heldName = name; held.innerHTML = svg || ''; },
      update(dt, t, walking, wind, period = 1.2) {
        api.walkW += (walking - api.walkW) * (1 - Math.exp(-dt * 4));
        const W = api.walkW;
        if (W > 0.04) api.phase = (api.phase + (dt / period) * Math.min(1, W * 1.25)) % 1;
        const a = api.phase * Math.PI * 2, s = Math.sin(a) * W, c = Math.cos(a);
        const bob = -2.4 * Math.abs(c) * W - Math.sin(t * 1.8) * 0.5 * (1 - W), sway = 1.4 * s;
        let lowL = 0, lowR = 0;
        for (const [leg, side, fwd, lift] of [[legL, -1, s, Math.max(0, c) * 7.5 * W], [legR, 1, -s, Math.max(0, -c) * 7.5 * W]]) {
          const depth = back ? -fwd : fwd;
          const hx = side * 5.6 + sway * 0.4, kx = side * (6.2 - lift * 0.16), ky = -31 - lift * 0.5, ax = side * 6.8, ay = -5 - lift + depth * 2.2;
          leg.p.setAttribute('d', `M${f(hx - 4.8)} ${f(-63 + bob)}L${f(hx + 4.8)} ${f(-63 + bob)}Q${f(kx + 4.4)} ${f(ky)} ${f(ax + 3.4)} ${f(ay)}L${f(ax - 3.4)} ${f(ay)}Q${f(kx - 4.4)} ${f(ky)} ${f(hx - 4.8)} ${f(-63 + bob)}Z`);
          const fs = 1 + 0.14 * depth;
          leg.b.setAttribute('transform', `translate(${f(ax)} ${f(ay)}) scale(${f(fs)})`);
          if (side < 0) lowL = depth; else lowR = depth;
        }
        /* öndeki bacak üstte çizilsin */
        if ((lowL > lowR) !== (legs.lastChild === legL.b)) { const front = lowL > lowR ? legL : legR; legs.append(front.p, front.b); }

        const L = look.skirt === undefined ? 26 : look.skirt, hemY = -66 + Math.max(6, L) * 0.82, hs = 2.4 * s + Math.sin(t * 5.2) * wind * 1.1;
        const flare = 15 + Math.abs(s) * 1.6 + wind * 1.4;
        coatP.setAttribute('d', `M-15.5-97C-13-103 13-103 15.5-97C15-86 11.6-76 11-68C11.6-58 ${f(flare - 1 + hs)} ${f(hemY - 12)} ${f(flare + hs)} ${f(hemY)}Q${f(hs)} ${f(hemY + 3.4)} ${f(-flare + hs)} ${f(hemY)}C${f(-flare + 1 + hs)} ${f(hemY - 12)} -11.6-58-11-68C-11.6-76-15-86-15.5-97Z`);
        seam.setAttribute('d', back ? `M0-96C${f(hs * 0.4)}-76 ${f(hs * 0.6)}-56 ${f(hs)} ${f(hemY + 1.6)}` : `M0-84C${f(hs * 0.3)}-66 ${f(hs * 0.7)}-52 ${f(hs * 1.1)} ${f(hemY + 1.4)}`);
        rim.setAttribute('d', `M13-99C15.6-97 15.2-86 11.8-76C11-68 12-58 ${f(flare + hs - 0.4)} ${f(hemY - 1)}`);

        if (api.pose === 'wave') wave = Math.min(1, wave + dt * 3); else wave = Math.max(0, wave - dt * 3);
        for (const [arm, side, fwd] of [[armL, -1, -s], [armR, 1, s]]) {
          const d = back ? -fwd : fwd;
          let sx = side * 14, sy = -95.5, ex = side * (18.6 - Math.max(0, d) * 1.2), ey = -78 - Math.max(0, d) * 2, hx = side * (19 - Math.max(0, d) * 4.4 + Math.max(0, -d) * 0.6), hy = -60.5 - Math.max(0, d) * 4.4 + Math.max(0, -d) * 2;
          if (side > 0 && wave > 0) { ex = ex + (23 - ex) * wave; ey = ey + (-92 - ey) * wave; hx = hx + (24 + Math.sin(t * 9) * 4 - hx) * wave; hy = hy + (-114 - hy) * wave; }
          if (api.pose === 'hold' && side > 0) { ex = 17; ey = -78; hx = 9; hy = -74; }
          arm.u.setAttribute('d', `M${f(sx)} ${f(sy)}L${f(ex)} ${f(ey)}`);
          arm.l.setAttribute('d', `M${f(ex)} ${f(ey)}L${f(hx)} ${f(hy)}`);
          arm.h.setAttribute('cx', f(hx)); arm.h.setAttribute('cy', f(hy + 2.4));
          if (side > 0) { held.setAttribute('transform', `translate(${f(hx + sway)} ${f(hy + bob + 2.4)})`); api.hand = { x: api.x + (hx + sway) * api.scale, y: api.y + (hy + bob) * api.scale }; }
        }
        if (sEnd1) {
          const flow = 0.3 + wind * 0.8 + W * 0.2;
          if (back) {
            const ex = 22 + flow * 9 + Math.sin(t * 7.4) * 3 * flow, ey = -92 + Math.sin(t * 5.6) * 4 * flow;
            sEnd1.setAttribute('d', `M5-102C13-101 ${f(ex - 8)} ${f(ey - 8)} ${f(ex)} ${f(ey - 3)}L${f(ex - 1)} ${f(ey + 4)}C${f(ex - 9)} ${f(ey)} 12-95 4-97Z`);
            sEnd2.setAttribute('d', `M5-100C12-97 ${f(ex - 9)} ${f(ey + 4)} ${f(ex - 4)} ${f(ey + 9)}L${f(ex - 7)} ${f(ey + 13)}C${f(ex - 14)} ${f(ey + 8)} 9-93 3-96Z`);
          } else {
            const w1 = Math.sin(t * 6.2) * 2.6 * flow + sway * 1.2, w2 = Math.sin(t * 5.4 + 1.7) * 2 * flow + sway;
            sEnd1.setAttribute('d', `M1.5-99C6-90 ${f(5 + w1 * 0.5)}-80 ${f(4 + w1)}-68L${f(10 + w1)}-70C${f(11 + w1 * 0.6)}-82 10-92 6.5-101Z`);
            sEnd2.setAttribute('d', `M-3-99C-6-90 ${f(-6 + w2 * 0.5)}-84 ${f(-5 + w2)}-76L${f(w2)}-77C${f(-1 + w2 * 0.4)}-86-1-93 1-99Z`);
          }
        }
        if (api.talking > 0) api.talking -= dt;
        const open = api.talking > 0 ? Math.abs(Math.sin(t * 11)) * 2.2 : 0;
        mouth.setAttribute('d', `M-3.4-106.8Q0 ${f(-104.6 + open)} 3.4-107Q0 ${f(-106 + open * 0.2)}-3.4-106.8Z`);
        const tilt = api.pose === 'respect' ? 2.6 : 0;
        head.setAttribute('transform', `translate(${f(sway * 0.35)} ${f(tilt)}) rotate(${f(Math.sin(a * 2) * 0.8 * W)} 0 -104)`);
        body.setAttribute('transform', `translate(${f(sway)} ${f(bob)})`);
        shadow.setAttribute('rx', f(21 - Math.abs(bob)));
        root.setAttribute('transform', `translate(${f(api.x)} ${f(api.y)}) scale(${f(api.scale)})`);
      },
    };
    return api;
  }
  return { Walker };
})();
