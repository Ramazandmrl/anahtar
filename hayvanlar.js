/*
 * Anahtar · Hayvanlar
 * Sahnelerde dolaşan, uçan, yüzen küçük dostlar. Her biri kendi hareketiyle canlanır.
 * Çizimler yerde duranlar için ayak hizasından, uçanlar için gövde ortasından başlar ve sağa bakar.
 */
'use strict';
window.AnahtarHayvan = (() => {
  const K = window.AnahtarKarakter;
  const { group, shade } = K;
  const f = (n) => Math.round(n * 100) / 100;
  const set = (el, v) => { if (el) el.setAttribute('transform', v); };
  const eye = (x, y, r = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#151008"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="#fff"/>`;

  /* Her tür: html (çizim) ve anim(t, parça, api) */
  const KINDS = {
    marti: {
      html: (o) => (o.mode === 'dur'
        ? `<path d="M-2-6V0M3-6V0M-4 0h4M1 0h4" stroke="#e08a2a" stroke-width="1.4"/><path d="M-12-10C-8-17 4-17 8-12C6-7-4-5-12-10Z" fill="#fdfdfb"/><path d="M-13-11C-6-14 2-13 5-9C-3-8-9-9-13-11Z" fill="#9aa4b2"/><path d="M-15-11l5-1l-3 3Z" fill="#23262c"/><g class="bas"><circle cx="8" cy="-16" r="4.2" fill="#fdfdfb"/><path d="M11.4-16.4l6 1.2l-6 1.4Z" fill="#f0b133"/>${eye(9, -17)}</g>`
        : `<path class="uzak" fill="#8d97a6" d="M0 0Z"/><ellipse cx="0" cy="0" rx="10" ry="4.2" fill="#fdfdfb"/><path d="M-9-1l-8-2.5l3 4.5Z" fill="#e9ebee"/><circle cx="9" cy="-2" r="3.600" fill="#fdfdfb"/><path d="M12-2.400l5.400 1l-5.400 1.400Z" fill="#f0b133"/>${eye(10, -3, 0.9)}<path class="yakin" fill="#aab3c0" d="M0 0Z"/><path class="uc" fill="#23262c" d="M0 0Z"/>`),
      anim(t, q, a) {
        if (a.o.mode === 'dur') { set(q('.bas'), `translate(${f(Math.max(0, Math.sin(t * 1.7 + a.ph)) * 1.4)} ${f(Math.sin(t * 4 + a.ph) > 0.85 ? 3 : 0)})`); return; }
        const w = Math.sin(t * 7.5 + a.ph), y = -13 * w;
        q('.yakin').setAttribute('d', `M-3-1C-6 ${f(y * 0.6)} -12 ${f(y)} -20 ${f(y * 0.9)}C-12 ${f(y * 0.4)} -4 1 5 0Z`);
        q('.uzak').setAttribute('d', `M0-2C2 ${f(y * 0.55 - 2)} -2 ${f(y * 0.9 - 2)} -9 ${f(y * 0.82 - 3)}C-4 ${f(y * 0.4 - 3)} 0-3 6-2Z`);
        q('.uc').setAttribute('d', `M-20 ${f(y * 0.9)}l5 ${f(-y * 0.08)}l-2 2.4Z`);
      },
      fly: true,
    },
    guvercin: {
      html: (o) => `<path d="M-2-2v3M3-2v3" stroke="#c9705a" stroke-width="1.2"/><ellipse cx="0" cy="-6" rx="8" ry="4.8" fill="${o.color || '#8b93a3'}"/><path d="M-6-8l-8 4l7 2Z" fill="#59606e"/><path d="M-2-9Q4-12 7-5Q1-4-2-9Z" fill="#5e6575"/><path d="M-4-6.5h7M-3-5h6" stroke="#3f4552" stroke-width=".7"/><g class="bas"><path d="M4-8C6-12 8-13 9-12L8-6Z" fill="#6a7f86"/><circle cx="8.600" cy="-12" r="3.200" fill="#6c7486"/><path d="M11.400-12.400l3.600 1.200l-3.4 1.100Z" fill="#d79a3c"/>${eye(9.400, -12.800, 0.8)}</g>`,
      anim(t, q, a) { set(q('.bas'), `translate(${f(Math.sin(t * 5 + a.ph) > 0.5 ? 2.400 : 0)} ${f(Math.sin(t * 5 + a.ph) > 0.5 ? 5.400 : 0)})`); },
    },
    serce: {
      html: () => '<path d="M-1-2v2.400M2-2v2.400" stroke="#7a4a2a" stroke-width=".9"/><ellipse cx="0" cy="-5" rx="5" ry="3.600" fill="#9a6b43"/><path d="M-4-6l-6-1l4 3Z" fill="#5e3f26"/><path d="M-2-7q4-2 6 1q-3 2-6-1Z" fill="#6e4a2c"/><ellipse cx="1.500" cy="-3.600" rx="3.400" ry="2" fill="#e5d3b3"/><circle cx="4.600" cy="-8.400" r="2.800" fill="#7e5434"/><path d="M7-8.800l2.800.8l-2.800 1Z" fill="#3a2a18"/>' + eye(5.4, -9, 0.7),
      anim(t, q, a, g) { const h = Math.max(0, Math.sin(t * 3.3 + a.ph)) ** 6; a.dy = -h * 7; },
    },
    kedi: {
      html: (o) => { const fur = o.color || '#d98a34'; return `<g transform="translate(0 0)"><path class="kuyruk" d="M13-4C28-2 31-19 22-25C23-16 20-9 10-9Z" fill="${fur}"/><path d="M-8 0C-11-14-4-23 5-22C15-21 18-8 15 0Z" fill="${fur}"/><path d="M-8 0C-10-9-7-17-1-19C-3-11-2-5 1 0Z" fill="#f3ead8" opacity=".8"/><path d="M6-18q6 2 8 8M4-13q6 2 7 8" stroke="${shade(fur, -0.3)}" stroke-width="1.400" fill="none" stroke-linecap="round"/><g class="bas"><path d="M-15-27L-14-39L-8-33C-5-34-1-34 2-33L7-38L7-26C7-19 2-16-4-16C-11-16-15-20-15-27Z" fill="${fur}"/><path d="M-13.200-36l.4 6l3.4-2.600ZM5.400-35.600l-3.600 2.400l3.4 3.400Z" fill="#e8a8a0"/><path d="M-11-27q2.400-2.600 4.800 0q-2.400 2-4.800 0ZM-1.600-27q2.400-2.600 4.800 0q-2.400 2-4.800 0Z" fill="#cfe06a"/><path d="M-8.600-28.400v2.800M.8-28.400v2.800" stroke="#141008" stroke-width="1.100"/><path d="M-5-23.600l1.200 1.400l1.200-1.400Z" fill="#d87a78"/><path d="M-7-22l-12-1.600M-7-20.600l-11 2M-.6-22l11-1.600M-.6-20.600l11 2" stroke="#f4eede" stroke-width=".5"/></g><path d="M-6 0v-5M-1 0v-5" stroke="#f3ead8" stroke-width="3.400" stroke-linecap="round"/></g>`; },
      anim(t, q, a) { set(q('.kuyruk'), `rotate(${f(Math.sin(t * 1.7 + a.ph) * 10)} 12 -5)`); set(q('.bas'), `rotate(${f(Math.sin(t * 0.8 + a.ph) * 5)} -4 -18)`); },
    },
    oturankurt: {
      html: () => {
        const fur = (pts, color, w) => `<path d="${pts.map(([x, y, dx, dy]) => `M${x} ${y}q${f(dx * 0.4)} ${f(dy * 0.9)} ${dx} ${dy}`).join('')}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity=".85"/>`;
        const row = (n, x0, y0, x1, y1, dx, dy) => Array.from({ length: n }, (_, i) => [f(x0 + ((x1 - x0) * i) / n + ((i * 7) % 5) * 0.4), f(y0 + ((y1 - y0) * i) / n + ((i * 11) % 4) * 0.5), dx, dy]);
        return `<g class="kuyruk"><path d="M-20-6C-32-4-46-2-46-9C-46-13-40-12-38-9C-34-7-28-12-18-13Z" fill="#4f4a41"/><path d="M-46-9C-46-13-40-12-38-9C-40-7-45-6-46-9Z" fill="#1f1d19"/></g>
        <path d="M13-26L15 0H20.500L19.500-26Z" fill="#3f3b33"/><ellipse cx="18.500" cy="-1" rx="4.200" ry="2" fill="#8a8374"/>
        <path d="M-24 0C-34-12-28-32-12-31C0-30 4-16 0-4L-4 0Z" fill="#575248"/><path d="M-22-10C-22-24-12-29-4-24" stroke="#78726a" stroke-width="1.400" fill="none" opacity=".8"/>
        <path d="M-14-4L2-4C7-4 9-1 7 0L-14 0Z" fill="#8a8374"/>
        <path d="M-20-26C-16-42-4-54 8-57L20-55C27-44 25-28 18-18C10-10-6-8-18-12Z" fill="#6a655a"/>
        <path d="M-18-27C-12-42-2-51 8-54C4-44-4-34-10-20Z" fill="#403c34" opacity=".85"/>
        <path d="M13-53C23-46 26-32 19-18C13-26 10-39 13-53Z" fill="#cdc4ad"/>
        <path d="M19-27L22 0H28L27-27Z" fill="#7b7467"/><ellipse cx="26" cy="-1" rx="4.600" ry="2.200" fill="#b3ab98"/><path d="M24-1.600V.8M26.600-1.400V1M29-1.600V.8" stroke="#2a2721" stroke-width=".6"/>
        ${fur(row(14, -18, -26, 8, -52, -4.400, 4), '#2c2923', 0.9)}${fur(row(12, 12, -48, 20, -22, -2.600, 5.400), '#efe7d3', 0.8)}${fur(row(10, -22, -22, -2, -12, -3.600, 4), '#8f887a', 0.8)}
        <g class="boyun"><path d="M5-50C9-65 18-72 28-69L32-58C28-49 19-45 9-44Z" fill="#625d53"/><path d="M24-57C22-49 17-45 12-43L13-48L9-47L11-52Z" fill="#cdc4ad"/>
        ${fur(row(10, 10, -52, 24, -66, -3.800, 3.600), '#26231e', 0.8)}
        <g class="bas"><path d="M21-73L22-86L29-76Z" fill="#2e2b25"/><path d="M19-68C20-79 33-81 38-74L49-70C51.500-68 50.500-64.600 47.500-64.600L38-63C34-60 27-60 22-62C18.500-63.600 18.500-66 19-68Z" fill="#6f6a5e"/>
        <path d="M20-70C23-79 33-80 38-74C34-74.600 31-72 27-72.600C24-73 21.500-71.400 20-70Z" fill="#37332c"/>
        <path d="M48-68C43-68.600 38-68.600 34-67.400C31-68.600 28-67.600 26-65.600C28-62.600 33-62 37-63C41-64.400 45-64 48-65.800Z" fill="#cbc2ab"/>
        <path d="M26.500-74L30-87L35.600-75Z" fill="#4c473e"/><path d="M28.600-75.600L30.600-83.600L33.600-76Z" fill="#a1836f"/>
        <path d="M31-71.600C33-74 36.600-73.600 38-71C35.600-69.600 33-69.800 31-71.600Z" fill="#f2b335"/><ellipse cx="35" cy="-71.600" rx=".85" ry="1.300" fill="#120c06"/><path d="M30.400-72C33-75 37-74.600 39-71.400L41-70.600" stroke="#15130f" stroke-width="1" fill="none"/>
        <ellipse cx="49.200" cy="-68.200" rx="2.800" ry="2.300" fill="#121110"/><path class="agiz" d="M47.600-64.800C43-63.400 38-63.400 34-63" stroke="#171512" stroke-width="1" fill="none"/></g></g>`;
      },
      anim(t, q, a) {
        const howl = a.mode === 'howl', look = a.mode === 'look';
        a.tilt = (a.tilt || 0) + ((howl ? -38 : look ? 6 + Math.sin(t * 0.6) * 5 : Math.sin(t * 0.9 + a.ph) * 4) - (a.tilt || 0)) * 0.08;
        set(q('.boyun'), `rotate(${f(a.tilt)} 14 -50)`);
        set(q('.kuyruk'), `rotate(${f(Math.sin(t * 2.1 + a.ph) * 3)} -20 -8)`);
      },
    },
    at: {
      html: (o) => { const c = o.color || '#8a4a26', d = shade(c, -0.35), m = '#2a170c'; return `<g class="kuyruk"><path d="M-40-62C-54-58-58-40-54-22C-50-30-46-30-46-40C-44-50-42-54-36-58Z" fill="${m}"/></g>
        <path d="M-30-46L-34-22L-31 0H-25L-26-22L-20-44ZM20-46L22-22L19 0H25L28-22L28-46Z" fill="${d}"/>
        <path d="M-40-58C-42-44-32-36-18-38C-6-40 6-38 18-38C30-38 38-46 36-58C30-68 16-68 4-65C-10-62-20-70-30-68C-37-67-40-63-40-58Z" fill="${c}"/>
        <path d="M-38-48L-40-24L-36 0H-30L-32-24L-24-44ZM28-48L33-24L31 0H37L39-24L36-50Z" fill="${c}"/><path d="M-36 0h7v-4h-7ZM-31 0h7v-4h-7ZM19 0h7v-4h-7ZM31 0h7v-4h-7Z" fill="#241a12"/>
        <g class="bas"><path d="M20-62C26-76 34-88 44-92L52-84C46-76 40-64 36-52Z" fill="${c}"/><path d="M42-94C50-96 56-90 60-82L66-72C66-68 62-66 59-68L52-76C48-78 44-80 41-84C39-88 39-92 42-94Z" fill="${c}"/><path d="M61-74C65-72 66-68 63-67C61-67 59-69 58-71Z" fill="${shade(c, -0.2)}"/><path d="M43-93L42-103L48-95ZM49-94L52-102L54-92Z" fill="${d}"/>${eye(51, -87, 1.5)}<path d="M42-96C34-92 26-80 20-62C28-68 30-62 28-58C34-68 36-78 46-90C48-96 46-98 42-96Z" fill="${m}"/><path d="M46-94q6 4 6 10" stroke="${m}" stroke-width="3" fill="none"/></g>
        <path d="M-24-62C-10-66 6-62 20-64" stroke="${shade(c, 0.25)}" stroke-width="2" fill="none" opacity=".6"/>`; },
      anim(t, q, a) { const graze = a.mode === 'otla'; a.hd = (a.hd || 0) + ((graze ? 46 + Math.sin(t * 3) * 3 : Math.sin(t * 0.8 + a.ph) * 4) - (a.hd || 0)) * 0.06; set(q('.bas'), `rotate(${f(a.hd)} 26 -60)`); set(q('.kuyruk'), `rotate(${f(Math.sin(t * 1.6 + a.ph) * 9)} -38 -60)`); },
    },
    koyun: {
      html: () => `<path d="M-11-14V0M-5-13V0M7-13V0M12-14V0" stroke="#3a2f26" stroke-width="2.600" stroke-linecap="round"/>
        <g fill="#f3eee2"><circle cx="-12" cy="-20" r="8"/><circle cx="-4" cy="-24" r="9.500"/><circle cx="6" cy="-23" r="9"/><circle cx="13" cy="-18" r="7.500"/><circle cx="0" cy="-16" r="10"/><circle cx="-9" cy="-15" r="7"/></g><path d="M-14-24q3-4 6-2M-2-31q4-2 7 1M9-28q4 0 5 4" stroke="#d6cdb9" stroke-width="1.400" fill="none"/>
        <g class="bas"><path d="M14-26C20-30 26-26 27-20C28-15 24-13 20-14C16-16 13-20 14-26Z" fill="#43372d"/><path d="M15-26l-5 2l5 3Z" fill="#43372d"/>${eye(21.500, -23, 1)}<circle cx="16" cy="-27" r="4" fill="#f3eee2"/></g>`,
      anim(t, q, a) { const g = Math.sin(t * 0.6 + a.ph) > 0.2; a.hd = (a.hd || 0) + ((g ? 38 : 0) - (a.hd || 0)) * 0.05; set(q('.bas'), `rotate(${f(a.hd)} 14 -22)`); },
    },
    inek: {
      html: () => `<path d="M-24-22V0M-16-20V0M14-20V0M22-22V0" stroke="#e9e3d6" stroke-width="5"/><path d="M-26 0h6M-18 0h6M12 0h6M20 0h6" stroke="#2c241c" stroke-width="4"/>
        <path d="M-30-40C-32-22-22-18-8-19C6-20 22-18 28-26C32-36 26-46 12-46C0-46-12-48-22-47C-28-46-30-44-30-40Z" fill="#f4efe4"/><path d="M-24-44C-14-48-6-42-10-34C-18-30-26-36-24-44ZM6-44C16-46 24-38 18-30C10-28 2-36 6-44Z" fill="#2c261f"/><path d="M-6-19q2 7 8 5q3-1 2-5Z" fill="#e6a6a0"/>
        <path class="kuyruk" d="M-30-42C-36-34-37-22-35-14" stroke="#e9e3d6" stroke-width="2.400" fill="none"/>
        <g class="bas"><path d="M24-46C30-54 40-52 43-44L45-34C45-30 40-29 37-31L30-36C26-38 23-42 24-46Z" fill="#f4efe4"/><ellipse cx="42" cy="-33" rx="4.600" ry="3.600" fill="#e6b0a4"/><path d="M28-51l-4-7l7 4ZM38-52l5-6l-1 8Z" fill="#cbb78f"/><path d="M26-48l-7-1l5 6Z" fill="#2c261f"/>${eye(35, -45, 1.4)}</g>`,
      anim(t, q, a) { set(q('.bas'), `rotate(${f(Math.max(0, Math.sin(t * 0.5 + a.ph)) * 26 + Math.sin(t * 5) * 0.8)} 28 -42)`); set(q('.kuyruk'), `rotate(${f(Math.sin(t * 2.2 + a.ph) * 8)} -30 -42)`); },
    },
    ordek: {
      html: (o) => `<ellipse class="halka" cx="0" cy="1" rx="15" ry="2.400" fill="none" stroke="#e8f6fb" stroke-width=".9" opacity=".8"/><path d="M-12-6C-10 1 6 3 11-3C12-8 8-9 4-8C-2-6-6-9-12-6Z" fill="${o.color || '#8a6a48'}"/><path d="M-12-6l-5-4l3 6Z" fill="#4e3a26"/><path d="M-6-6q7-3 11 1q-6 3-11-1Z" fill="#6a5038"/><g class="bas"><path d="M5-7C6-12 7-15 10-16L13-8Z" fill="#2f5a3a"/><circle cx="11" cy="-16" r="4.200" fill="#2f5a3a"/><path d="M14.600-16.400l6 1.600l-6 1.600Z" fill="#f0a52e"/>${eye(12, -17, 0.9)}</g>`,
      anim(t, q, a) { a.dy = Math.sin(t * 2 + a.ph) * 1; set(q('.bas'), `rotate(${f(Math.sin(t * 0.9 + a.ph) > 0.7 ? 28 : 0)} 7 -9)`); set(q('.halka'), `scale(${f(1 + ((t * 0.5 + a.ph) % 1) * 0.35)} 1)`); },
    },
    kugu: {
      html: () => '<ellipse cx="0" cy="1" rx="20" ry="2.600" fill="none" stroke="#e8f6fb" stroke-width=".9" opacity=".8"/><path d="M-16-6C-14 1 8 3 15-3C17-9 10-11 5-10C0-16-12-15-16-6Z" fill="#fbfbf8"/><path d="M-14-9C-9-18 2-17 6-10C-1-11-8-10-14-9Z" fill="#e9ebee"/><path d="M-16-7l-7-6l4 9Z" fill="#f4f5f6"/><g class="bas"><path d="M8-6C18-8 18-18 12-23C8-27 9-33 15-32" stroke="#fbfbf8" stroke-width="4.600" fill="none" stroke-linecap="round"/><circle cx="16" cy="-31.600" r="3.300" fill="#fbfbf8"/><path d="M18-33l7 2.600l-6.600 1.600Z" fill="#ec8a22"/><path d="M17.600-33.400l2.600.6l-2.200 2Z" fill="#1c1a16"/>' + eye(16.600, -32.400, 0.8) + '</g>',
      anim(t, q, a) { a.dy = Math.sin(t * 1.5 + a.ph) * 0.9; set(q('.bas'), `rotate(${f(Math.sin(t * 0.7 + a.ph) * 5)} 8 -6)`); },
    },
    sincap: {
      html: () => '<g class="kuyruk"><path d="M-5-4C-18-2-24-16-17-26C-12-33-2-31-3-24C-8-27-13-22-11-16C-9-10-4-9-1-9Z" fill="#b45a24"/><path d="M-17-22C-16-28-9-31-5-27" stroke="#e08a4a" stroke-width="1.800" fill="none"/></g><path d="M-4 0C-8-8-3-16 3-16C9-15 9-6 6 0Z" fill="#a74f1e"/><path d="M2-13C7-12 7-4 4-1C1-4 0-9 2-13Z" fill="#f1dcc0"/><circle cx="6" cy="-18" r="4.800" fill="#a74f1e"/><path d="M3-21.600l.4-5.400l3 3.600ZM7-22l2.400-4.600l.8 5Z" fill="#8a3f16"/>' + eye(7.800, -19, 1) + '<circle cx="10.800" cy="-17.200" r=".9" fill="#2a1408"/><g class="findik"><ellipse cx="8.600" cy="-11" rx="2.600" ry="2.200" fill="#8a5a2a"/><path d="M6.400-12.400q2.200-2 4.400 0Z" fill="#5a3a18"/></g><path d="M5-11l4 1M4 0h5" stroke="#7a3a14" stroke-width="1.600" stroke-linecap="round"/>',
      anim(t, q, a) { const h = (t * 0.45 + a.ph) % 1; a.dy = h < 0.12 ? -Math.sin((h / 0.12) * Math.PI) * 11 : 0; set(q('.kuyruk'), `rotate(${f(Math.sin(t * 3 + a.ph) * 6)} -4 -5)`); set(q('.findik'), `translate(0 ${f(Math.sin(t * 9) * 0.7)})`); },
    },
    geyik: {
      html: () => `<path d="M-18-34L-20-17L-18 0M-11-33L-12-16L-9 0M11-33L13-16L11 0M17-34L21-17L20 0" stroke="#7a4a26" stroke-width="2.800" fill="none" stroke-linecap="round"/>
        <path d="M-24-42C-25-31-16-28-6-30C4-31 12-29 20-31C26-37 24-45 14-45C4-45-8-47-16-47C-21-47-24-45-24-42Z" fill="#a8693a"/><path d="M-24-42q-4 2-2 8q4-1 4-6Z" fill="#f4e6cf"/><path d="M-18-32C-4-28 10-30 18-33C12-35-4-36-18-32Z" fill="#e4c79e" opacity=".8"/>
        <g class="bas"><path d="M12-43C18-52 20-60 25-64L31-58C27-52 25-44 22-36Z" fill="#a8693a"/><path d="M23-66C29-69 36-64 40-58C41-55 38-54 35-55L28-57C24-58 21-62 23-66Z" fill="#a8693a"/><path d="M24-66l-7-4l4 7Z" fill="#8a5028"/><path d="M27-67C25-76 29-80 27-87M27-77l-6-5M28-72l6-6M31-67C33-74 39-75 40-83M36-76l6-1" stroke="#7a5a34" stroke-width="1.900" fill="none" stroke-linecap="round"/><circle cx="39.600" cy="-57.200" r="1.800" fill="#241408"/>${eye(30, -62, 1.2)}</g>
        <g fill="#f4e6cf" opacity=".85"><circle cx="-10" cy="-42" r="1.100"/><circle cx="-2" cy="-40" r="1"/><circle cx="-16" cy="-39" r=".9"/></g>`,
      anim(t, q, a) { const up = Math.sin(t * 0.45 + a.ph) > -0.3; a.hd = (a.hd || 0) + ((up ? 0 : 52) - (a.hd || 0)) * 0.05; set(q('.bas'), `rotate(${f(a.hd)} 17 -40)`); },
    },
    tavsan: {
      html: () => `<circle cx="-10" cy="-9" r="3.600" fill="#fbf8f2"/><path d="M-9-2C-13-11-5-17 2-15C9-13 9-4 4 0H-7Z" fill="#b8aa97"/><path d="M-6-3q4-7 9-3" stroke="#d9cdbb" stroke-width="1.600" fill="none"/><g class="bas"><g class="kulak"><path d="M3-19C0-30 2-35 4.600-34C7-32 7-26 6.400-19Z" fill="#b8aa97"/><path d="M4-22C3-28 4-32 5-31.400C6-30 6-26 5.600-21Z" fill="#e6b3ac"/><path d="M7.600-19C8-29 12-32 13-30C14-27 11-22 9.600-18Z" fill="#a89a87"/></g><circle cx="7.600" cy="-15" r="5.400" fill="#bfb19e"/>${eye(9.600, -16, 1.1)}<circle cx="12.800" cy="-14" r=".9" fill="#c9776e"/><path d="M12-13l5 0M12-12.400l4.600 1.600" stroke="#f4eee2" stroke-width=".45"/></g><path d="M3 0h6M-6 0h7" stroke="#a4967f" stroke-width="2.400" stroke-linecap="round"/>`,
      anim(t, q, a) { const h = (t * 0.55 + a.ph) % 1; a.dy = h < 0.16 ? -Math.sin((h / 0.16) * Math.PI) * 13 : 0; set(q('.kulak'), `rotate(${f(Math.sin(t * 1.3 + a.ph) * 6)} 6 -19)`); },
    },
    baykus: {
      html: () => '<path d="M-26 2C-8 0 10 3 28 0" stroke="#5a3e28" stroke-width="3.600" fill="none" stroke-linecap="round"/><path d="M-11-12C-12-26-5-30 0-30C5-30 12-26 11-12C10-3 5 0 0 0C-5 0-10-3-11-12Z" fill="#7a5638"/><path d="M-6-14C-6-4-3-1 0-1C3-1 6-4 6-14C3-11-3-11-6-14Z" fill="#d9c3a0"/><path d="M-4-10l2 2l2-2l2 2l2-2M-3-6l1.600 1.600l1.600-1.600l1.600 1.600l1.600-1.600" stroke="#8a6a48" stroke-width=".8" fill="none"/><path d="M-11-15C-15-8-13-3-8-2M11-15C15-8 13-3 8-2" fill="#5e4028"/><g class="bas"><path d="M-10-22L-11-34L-4-28C-1-29 1-29 4-28L11-34L10-22C10-16 5-14 0-14C-5-14-10-16-10-22Z" fill="#8a6443"/><g class="goz"><circle cx="-4.200" cy="-22" r="4.200" fill="#f2c94c"/><circle cx="4.200" cy="-22" r="4.200" fill="#f2c94c"/><circle cx="-4.200" cy="-22" r="2.100" fill="#17100a"/><circle cx="4.200" cy="-22" r="2.100" fill="#17100a"/><circle cx="-3.400" cy="-22.800" r=".7" fill="#fff"/><circle cx="5" cy="-22.800" r=".7" fill="#fff"/></g><path class="kapak" d="M-8.400-22h8.400M0-22h8.400" stroke="#6a4a2e" stroke-width="2.200" opacity="0"/><path d="M-1.600-18.600L0-15.400L1.600-18.600Z" fill="#d79a3c"/></g><path d="M-4-1v3M-1-.6v3M3-.6v3" stroke="#d79a3c" stroke-width="1.200"/>',
      anim(t, q, a) { const blink = Math.sin(t * 0.9 + a.ph) > 0.96; q('.goz').setAttribute('opacity', blink ? '0' : '1'); q('.kapak').setAttribute('opacity', blink ? '1' : '0'); set(q('.bas'), `rotate(${f(Math.sin(t * 0.35 + a.ph) * 14)} 0 -18)`); },
    },
    leylek: {
      html: (o) => (o.mode === 'fly'
        ? '<ellipse cx="0" cy="0" rx="14" ry="4.400" fill="#fbfbf8"/><path d="M12-1C20-4 26-5 31-4" stroke="#fbfbf8" stroke-width="3.400" fill="none"/><circle cx="31.500" cy="-4.400" r="3.200" fill="#fbfbf8"/><path d="M34-5l12 1.600L34-2.600Z" fill="#d5432f"/><path d="M-13 1L-32 5M-13 2L-31 8" stroke="#d5432f" stroke-width="1.400"/><path class="yakin" fill="#fbfbf8" d="M0 0Z"/><path class="uc" fill="#22232a" d="M0 0Z"/>' + eye(32.600, -5.200, 0.8)
        : '<path d="M-2-24L-1-10L-3 0M-3 0h7" stroke="#d5432f" stroke-width="1.800" fill="none"/><path d="M2-24L7-17L2-13" stroke="#c23a28" stroke-width="1.800" fill="none"/><path d="M-16-30C-12-20 4-20 10-28C12-35 4-39-2-37C-10-38-15-35-16-30Z" fill="#fbfbf8"/><path d="M-19-28C-12-34-4-33 1-28C-6-24-13-24-19-28Z" fill="#22232a"/><g class="bas"><path d="M7-33C14-38 11-46 15-52" stroke="#fbfbf8" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="16" cy="-53" r="3.600" fill="#fbfbf8"/><path d="M18.600-54L33-50.600L18.600-51.200Z" fill="#d5432f"/>' + eye(17.200, -54, 0.8) + '</g>'),
      anim(t, q, a) { if (a.o.mode === 'fly') { const w = Math.sin(t * 3.4 + a.ph), y = -20 * w; q('.yakin').setAttribute('d', `M-8-1C-10 ${f(y * 0.7)} -14 ${f(y)} -24 ${f(y)}C-12 ${f(y * 0.35)} -2 2 8 0Z`); q('.uc').setAttribute('d', `M-24 ${f(y)}l10 ${f(-y * 0.12)}l-5 4Z`); return; } set(q('.bas'), `rotate(${f(Math.max(0, Math.sin(t * 0.55 + a.ph)) * 26)} 8 -33)`); },
      fly: 'optional',
    },
    kirlangic: {
      html: () => '<path class="kanat" fill="#1f2c4a" d="M0 0Z"/><path d="M-9 0C-4-3 5-3 8-1C5 2-4 2-9 0Z" fill="#22314f"/><path d="M-2 1C2 2.600 6 1.600 7 0C4 .6 1 .6-2 1Z" fill="#f1e6d6"/><path d="M-8 0l-11-5l6 5l-6 5Z" fill="#1f2c4a"/><circle cx="7" cy="-1" r="2.300" fill="#22314f"/><circle cx="7.600" cy=".2" r="1.200" fill="#b8402c"/>',
      anim(t, q, a) { const y = -10 * Math.sin(t * 11 + a.ph); q('.kanat').setAttribute('d', `M2-1C0 ${f(y * 0.8)} -6 ${f(y)} -13 ${f(y)}C-7 ${f(y * 0.3)} -5 1 -3 1Z`); },
      fly: true, fast: true,
    },
    yunus: {
      html: () => '<g class="zipla"><path d="M-24 2C-16-12 4-16 17-8C20-6 22-5 27-4C28-2 24-1 20-1C14 4 0 5-12 4C-16 4-19 7-24 10C-22 6-23 4-24 2Z" fill="#56748c"/><path d="M-12 3C0 4 13 2 20-1C14 3 2 6-10 5Z" fill="#cfdfe8"/><path d="M-3-11C-2-19 4-21 8-20C4-17 5-13 6-11Z" fill="#46627a"/><path d="M0 3C2 9 7 10 9 9C6 7 6 5 6 2Z" fill="#46627a"/>' + eye(16, -4.600, 1) + '</g><g class="sicrama" fill="#e9f7fd"><circle cx="-4" cy="0" r="2"/><circle cx="3" cy="-4" r="1.400"/><circle cx="8" cy="-1" r="1.700"/><circle cx="-10" cy="-3" r="1.100"/></g>',
      anim(t, q, a) {
        const u = (t * 0.2 + a.ph) % 1, on = u < 0.3, w = u / 0.3, z = q('.zipla'), s = q('.sicrama');
        z.setAttribute('opacity', on ? '1' : '0');
        if (on) set(z, `translate(${f(-46 + 92 * w)} ${f(8 - Math.sin(Math.PI * w) * 44)}) rotate(${f(-48 + 96 * w)})`);
        const splash = on ? (w < 0.14 ? 1 : w > 0.86 ? 1 : 0) : 0;
        s.setAttribute('opacity', String(splash)); set(s, `translate(${w < 0.5 ? -44 : 44} 2)`);
      },
    },
    balik: {
      html: () => '<g class="zipla"><path d="M-9 0C-4-6 6-5 10 0C6 5-4 6-9 0Z" fill="#c9d6de"/><path d="M-8 0l-7-5v10Z" fill="#9fb2bf"/>' + eye(5.500, -1, 1) + '</g>',
      anim(t, q, a) { const u = (t * 0.33 + a.ph) % 1, on = u < 0.22, w = u / 0.22, z = q('.zipla'); z.setAttribute('opacity', on ? '1' : '0'); if (on) set(z, `translate(${f(-18 + 36 * w)} ${f(-Math.sin(Math.PI * w) * 22)}) rotate(${f(-55 + 110 * w)})`); },
    },
    kaplumbaga: {
      html: () => '<path d="M-14-3v4M-6-3v4M7-3v4M13-3v4" stroke="#6a8a4a" stroke-width="3.600" stroke-linecap="round"/><path d="M-17-4C-15-18 12-20 17-4Z" fill="#6e5a2c"/><path d="M-10-5l3-8h9l4 8ZM-7-13l-6 3l-2 5M2-13l7 3l5 5M-2.500-13v-3.600" stroke="#c9a856" stroke-width="1" fill="none"/><path d="M-17-4h34" stroke="#4e3e1c" stroke-width="1.800"/><g class="bas"><path d="M15-7C20-12 27-12 27-7C27-3 21-3 15-3Z" fill="#7a9a54"/>' + eye(23.500, -8, 1) + '</g><path d="M-17-4l-5 1.600l5 .8Z" fill="#6a8a4a"/>',
      anim(t, q, a) { set(q('.bas'), `translate(${f(Math.sin(t * 0.7 + a.ph) * 2)} 0)`); },
    },
    kirpi: {
      html: () => `<path d="M-14 0C-17-14-2-21 8-14L12-8L9 0Z" fill="#5a4632"/><path d="${Array.from({ length: 22 }, (_, i) => { const a = Math.PI * (0.95 - i * 0.037), x = -3 + Math.cos(a) * 12.500, y = -3 - Math.sin(a) * 13; return `M${f(x)} ${f(y)}l${f(Math.cos(a) * 5.500 - 2)} ${f(-Math.sin(a) * 5.500)}`; }).join('')}" stroke="#b89a72" stroke-width="1.100" fill="none" stroke-linecap="round"/><g class="bas"><path d="M7-11C13-11 17-6 20-4C18-1 12-1 8-2Z" fill="#d3b48e"/><circle cx="20.200" cy="-4" r="1.600" fill="#1e140c"/>${eye(12.600, -7, 1)}</g><path d="M-8 0h4M3 0h4" stroke="#8a6a4a" stroke-width="2.200" stroke-linecap="round"/>`,
      anim(t, q, a) { set(q('.bas'), `translate(${f(Math.max(0, Math.sin(t * 2.4 + a.ph)) * 1.600)} 0)`); },
    },
    horoz: {
      html: () => '<path d="M-2-6v6M4-6v6M-4 0h4M2 0h4" stroke="#d79a2c" stroke-width="1.500"/><path d="M-8-16C-18-30-8-34-6-28C-14-34-24-24-16-14C-24-20-24-8-12-9Z" fill="#1f4a3a"/><path d="M-10-12C-14-24-4-30-4-22C-8-24-12-18-8-12Z" fill="#a8322d"/><path d="M-10-12C-8-3 6-3 10-10C12-15 8-18 4-16C-2-18-9-17-10-12Z" fill="#b8641f"/><path d="M-5-13q7 3 10-1" stroke="#8a4412" stroke-width="1.400" fill="none"/><g class="bas"><path d="M3-15C5-22 6-26 10-27L12-16Z" fill="#e29a2c"/><circle cx="10.500" cy="-26.500" r="4" fill="#d9862a"/><path d="M7-29q0-6 3-3q1-5 3.400-1q3-3 2 3Z" fill="#c9302a"/><path d="M13.600-27.600l5.400 1l-5 1.800Z" fill="#f2c23a"/><path d="M12.600-23.600q3 4 .4 6q-2-2-1.600-5Z" fill="#c9302a"/>' + eye(11.600, -27.600, 0.9) + '</g>',
      anim(t, q, a) { const crow = (t * 0.16 + a.ph) % 1 < 0.14; set(q('.bas'), `rotate(${f(crow ? -30 : Math.sin(t * 4 + a.ph) > 0.8 ? 40 : 0)} 5 -15)`); },
    },
    karga: {
      html: () => '<path d="M-1-5v5M4-5v5M-3 0h4M2 0h4" stroke="#2a2a30" stroke-width="1.200"/><path d="M-8-10C-6-3 6-3 9-9C11-14 6-16 2-14C-3-16-8-14-8-10Z" fill="#23242b"/><path d="M-7-11l-10 3l9 2Z" fill="#17181d"/><path d="M-4-12q7-2 10 3q-6 2-10-3Z" fill="#383a45"/><g class="bas"><circle cx="8" cy="-16" r="4.200" fill="#23242b"/><path d="M11-17.500l8 1.600l-8 2.400Z" fill="#121318"/><circle cx="9.400" cy="-17" r="1" fill="#e8e3d2"/></g>',
      anim(t, q, a) { const h = (t * 0.5 + a.ph) % 1; a.dy = h < 0.1 ? -Math.sin((h / 0.1) * Math.PI) * 6 : 0; set(q('.bas'), `rotate(${f(Math.sin(t * 1.1 + a.ph) > 0.6 ? 24 : 0)} 5 -13)`); },
    },
    kelebek: {
      html: (o) => `<g class="kanat"><path d="M0 0C-7-9-12-2-5 1C-10 4-5 9 0 2C5 9 10 4 5 1C12-2 7-9 0 0Z" fill="${o.color || '#f2a93a'}"/><circle cx="-5" cy="-2" r="1.100" fill="#fff6dc"/><circle cx="5" cy="-2" r="1.100" fill="#fff6dc"/></g><path d="M0-3v7M0-3l-2-3M0-3l2-3" stroke="#2a2018" stroke-width=".9" fill="none"/>`,
      anim(t, q, a) { set(q('.kanat'), `scale(${f(0.3 + Math.abs(Math.sin(t * 13 + a.ph)) * 0.7)} 1)`); },
      fly: true,
    },
  };

  /**
   * kind: tür; o: { x, y, dir, scale, mode, color, span (uçuş genişliği), ph }
   * Dönen api.update(t) her karede çağrılır; api.ox sahne kaydırması içindir.
   */
  function make(kind, parent, o = {}) {
    const K_ = KINDS[kind];
    if (!K_) return null;
    const g = group(parent, K_.html(o), 'canli');
    const cache = {};
    const q = (sel) => (cache[sel] !== undefined ? cache[sel] : (cache[sel] = g.querySelector(sel)));
    const flying = K_.fly === true || (K_.fly === 'optional' && o.mode === 'fly');
    const api = {
      g, o, kind, x: o.x || 300, y: o.y === undefined ? 262 : o.y, dir: o.dir || 1, scale: o.scale || 1, mode: o.mode, ph: o.ph === undefined ? Math.random() * 6.28 : o.ph, dy: 0, ox: 0,
      update(t) {
        K_.anim(t, q, api, g);
        let x = api.x + api.ox, y = api.y + api.dy, d = api.dir;
        if (flying) {
          const span = o.span === undefined ? 70 : o.span, sp = K_.fast ? 1.5 : 0.42;
          x += Math.sin(t * sp + api.ph) * span;
          y += Math.sin(t * sp * 2.3 + api.ph * 2) * (K_.fast ? 18 : 8);
          if (span > 4) d = Math.cos(t * sp + api.ph) >= 0 ? 1 : -1;
        }
        g.setAttribute('transform', `translate(${f(x)} ${f(y)}) scale(${f(d * api.scale)} ${f(api.scale)})`);
      },
    };
    api.update(0);
    return api;
  }

  return { make, KINDS: Object.keys(KINDS) };
})();
