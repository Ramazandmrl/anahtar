/*
 * Anahtar · Açılış ekranı yardımcıları
 * - Başlık: "hafta · çeyrek" yerine güne, mevsime ve sahnedeki hikâyenin akışına göre benzetmeli tarih.
 * - Hikâye takvimi: genç ayın günlerinde yürür ("ayın yolu"); takvim yaprağında bugün için o anın hikâyesi,
 *   diğer günler için o günün ay evresi görünür. Resmî tatiller ve önemli günler işaretlidir.
 * - Sahneyi (sahne.js) açılışta büyük, girişten sonra üst şeritte gösterir.
 * Not: Sayfanın güvenlik kuralı (CSP) satır içi kod ve stil kabul etmez; olaylar addEventListener ile bağlanır.
 */
'use strict';
window.AnahtarJournal = (() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const dayOnly = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const cap = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
  const monthName = (y, m) => cap(new Date(y, m, 1).toLocaleDateString('tr-TR', { month: 'long' }));
  const longDate = (d) => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' });
  const H = () => window.AnahtarHikaye;
  const SC = () => window.AnahtarSahne;

  /* Resmî tatiller ve önemli günler (Türkiye). Dini bayramlar Diyanet takvimine göre. */
  const FIXED_DAYS = [
    [1, 1, 'Yılbaşı', 'resmi'], [4, 23, 'Ulusal Egemenlik ve Çocuk Bayramı', 'resmi'], [5, 1, 'Emek ve Dayanışma Günü', 'resmi'],
    [5, 19, 'Atatürk’ü Anma, Gençlik ve Spor Bayramı', 'resmi'], [7, 15, 'Demokrasi ve Milli Birlik Günü', 'resmi'], [8, 30, 'Zafer Bayramı', 'resmi'],
    [10, 28, 'Cumhuriyet Bayramı arifesi', 'arife'], [10, 29, 'Cumhuriyet Bayramı', 'resmi'],
    [3, 8, 'Dünya Kadınlar Günü', 'onemli'], [3, 18, 'Çanakkale Zaferi ve Şehitleri Anma Günü', 'onemli'],
    [11, 10, 'Atatürk’ü Anma Günü', 'onemli'], [11, 24, 'Öğretmenler Günü', 'onemli']
  ];
  const BAYRAM = { 2025: { r: [3, 30, 3], k: [6, 6, 4] }, 2026: { r: [3, 20, 3], k: [5, 27, 4] }, 2027: { r: [3, 9, 3], k: [5, 16, 4] } };
  const HOL = {};
  function holidaysOf(y) {
    if (HOL[y]) return HOL[y];
    const map = {}, list = [];
    const put = (d, name, type) => { const k = keyOf(d); (map[k] = map[k] || []).push({ name, type }); };
    FIXED_DAYS.forEach(([m, dd, n, t]) => { const d = new Date(y, m - 1, dd); put(d, n, t); list.push({ from: d, to: d, name: n, type: t }); });
    const nthSunday = (m, n) => { const d = new Date(y, m, 1); while (d.getDay() !== 0) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + 7 * (n - 1)); return d; };
    [[nthSunday(4, 2), 'Anneler Günü'], [nthSunday(5, 3), 'Babalar Günü']].forEach(([d, n]) => { put(d, n, 'onemli'); list.push({ from: d, to: d, name: n, type: 'onemli' }); });
    const b = BAYRAM[y];
    if (b) [['r', 'Ramazan Bayramı'], ['k', 'Kurban Bayramı']].forEach(([k, n]) => {
      const [m, dd, cnt] = b[k], ar = new Date(y, m - 1, dd - 1);
      put(ar, n + ' arifesi', 'arife'); list.push({ from: ar, to: ar, name: n + ' arifesi', type: 'arife' });
      const s = new Date(y, m - 1, dd), e = new Date(y, m - 1, dd + cnt - 1);
      for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) put(new Date(d), n, 'resmi');
      list.push({ from: s, to: e, name: `${n} (${cnt} gün)`, type: 'resmi' });
    });
    list.sort((a, c) => a.from - c.from);
    return (HOL[y] = { map, list });
  }
  const holOn = (d) => holidaysOf(d.getFullYear()).map[keyOf(d)] || [];

  /* ---------------------------------------------------------------- ay evresi (bilinen yeni ay: 6 Ocak 2000, 18.14 UTC) */
  const SYNODIC = 29.530588853, NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
  const moonPhase = (d) => ((((d.getTime() - NEW_MOON) / 86400000) % SYNODIC) + SYNODIC) % SYNODIC / SYNODIC;
  const moonName = (p) => (p < 0.03 || p > 0.97 ? 'yeni ay' : p < 0.22 || p > 0.78 ? 'hilal' : p < 0.28 ? 'ilk dördün' : p > 0.72 ? 'son dördün' : p > 0.47 && p < 0.53 ? 'dolunay' : 'şişkin ay');
  function moon(cx, cy, r, p) {
    const waning = p > 0.5, c = Math.cos(2 * Math.PI * (waning ? 1 - p : p)), rx = Math.max(0.01, Math.abs(c) * r).toFixed(2);
    const lit = `M${cx} ${cy - r}A${r} ${r} 0 0 1 ${cx} ${cy + r}A${rx} ${r} 0 0 ${c > 0 ? 0 : 1} ${cx} ${cy - r}Z`;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#4a517c"/><path d="${lit}"${waning ? ` transform="translate(${2 * cx} 0) scale(-1 1)"` : ''} fill="#fbf1c8"/>`;
  }

  /* Gün işaretleri mevsime göre: yaprak, kar tanesi, çiçek, güneş */
  const GLYPH = {
    sonbahar: '<path d="M1 9C1 3.8 4.2 1.2 9.2 1C9 6.2 6.2 9 1 9Z"/>',
    kis: '<path d="M5 .8v8.4M1.4 2.9l7.2 4.2M1.4 7.1l7.2-4.2" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
    ilkbahar: '<circle cx="5" cy="2.4" r="2.1"/><circle cx="7.6" cy="4.4" r="2.1"/><circle cx="6.6" cy="7.5" r="2.1"/><circle cx="3.4" cy="7.5" r="2.1"/><circle cx="2.4" cy="4.4" r="2.1"/>',
    yaz: '<circle cx="5" cy="5" r="2.7"/><path d="M5 .3v1.5M5 8.2v1.5M.3 5h1.5M8.2 5h1.5M1.7 1.7l1 1M7.3 7.3l1 1M8.3 1.7l-1 1M2.7 7.3l-1 1" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>',
  };
  const seasonOf = (d) => H().seasonOf(d);

  /* ---------------------------------------------------------------- ayın yolu */
  const ROAD_W = 360;
  /** Yolda yürüyen minik genç; ayakları (x, 43) noktasındadır. */
  function walker(x, pal, still) {
    return `<g transform="translate(${x.toFixed(1)} 43)"><g class="cw${still ? ' still' : ''}"><ellipse cx="0" cy=".6" rx="5" ry="1.4" fill="#000" opacity=".25"/>
      <path class="cw-leg" d="M-.4-8L-2.4 0" stroke="#222b44" stroke-width="2.4" stroke-linecap="round" fill="none"/><path class="cw-leg b" d="M.6-8L2.8 0" stroke="#33405e" stroke-width="2.4" stroke-linecap="round" fill="none"/>
      <path d="M-3.6-6.6C-3.4-13-1.8-15.8.4-15.8C2.8-15.8 4.2-13 4-6.6Z" fill="${pal.coat}" stroke="#2a1c12" stroke-width=".5"/>
      <path class="cw-scarf" d="M1.2-14.8C-2-15.8-4.4-12.8-8.6-14C-6.4-11.6-3.4-11.6.6-13.2Z" fill="${pal.scarf}"/>
      <circle cx=".8" cy="-18.6" r="3.2" fill="#e6b48e"/><path d="M-2.4-18.4C-3.2-22.8 3.4-23.8 4.3-19.9C2.6-21 .6-20.4-.6-17.4Z" fill="#3a281c"/></g></g>`;
  }
  function particles(season, night, pal) {
    let o = '';
    for (let k = 0; k < 7; k++) {
      const x = 28 + k * 50 + ((k * 37) % 21);
      if (season === 'sonbahar') o += `<ellipse class="cal-fall" cx="${x}" cy="-4" rx="2.6" ry="1.4" fill="${pal.leaves[k % pal.leaves.length]}"/>`;
      else if (season === 'kis') o += `<circle class="cal-fall" cx="${x}" cy="-4" r="${1 + (k % 3) * 0.4}" fill="#fff"/>`;
      else if (season === 'ilkbahar') o += `<ellipse class="cal-fall" cx="${x}" cy="-4" rx="2" ry="1.3" fill="${k % 2 ? '#f6c5d2' : '#fff2f5'}"/>`;
      else o += `<circle class="cal-fly" cx="${x}" cy="${22 + ((k * 13) % 18)}" r="${night ? 1.3 : 0.9}" fill="${night ? '#f1ff9c' : '#fffbe6'}"/>`;
    }
    return o;
  }

  const CAL = { cursor: null, sel: null, day: null };
  let akis = { name: 'walk', phase: 'walk' };
  let isaret = null;     // takvim penceresinde: o günün işaretleri { hat, top, ogle, dg } (takvim.js verir)
  let secimDinle = null; // takvim penceresi seçili günü izler

  function renderRoad() {
    const y = CAL.cursor.getFullYear(), m = CAL.cursor.getMonth(), t = dayOnly(new Date());
    const n = new Date(y, m + 1, 0).getDate(), season = seasonOf(new Date(y, m, 15)), part = SC().partOf(new Date());
    const pal = SC().palette(season, part), night = part === 'gece' || part === 'aksam';
    const thisMonth = y === t.getFullYear() && m === t.getMonth(), past = new Date(y, m, n) < t;
    const walked = thisMonth ? t.getDate() : past ? n : 0;
    const at = (day) => 13 + ((day - 1) * (ROAD_W - 26)) / (n - 1);
    const city = night ? '#161d46' : '#6f819f';
    let marks = '', stones = '', taps = '';
    for (let day = 1; day <= n; day++) {
      const d = new Date(y, m, day), x = at(day), hs = holOn(d), today = thisMonth && day === t.getDate();
      if (d.getDay() === 0 || d.getDay() === 6) {
        const lit = night || day <= walked;
        marks += `${lit ? `<circle cx="${x.toFixed(1)}" cy="30.5" r="4.6" fill="#ffd97a" opacity=".3"/>` : ''}<path d="M${x.toFixed(1)} 42V32" stroke="#2b2a24" stroke-width="1.1"/><circle cx="${x.toFixed(1)}" cy="30.5" r="1.9" fill="${lit ? '#ffe9a6' : '#ecebe4'}" stroke="#2b2a24" stroke-width=".7"/>`;
      }
      if (hs.length) marks += `<path d="M${x.toFixed(1)} 42V25.5" stroke="#3a2616" stroke-width="1"/><path d="M${x.toFixed(1)} 25.5l8 2.7-8 2.7Z" fill="${hs.some((v) => v.type === 'resmi') ? '#c0392b' : '#7a5cc4'}"/>`;
      stones += today ? `<circle cx="${x.toFixed(1)}" cy="46.2" r="4" fill="#fff" stroke="#F2AF44" stroke-width="1.8"/>`
        : `<circle cx="${x.toFixed(1)}" cy="46.2" r="2.5" fill="${day <= walked ? '#F2AF44' : '#fffaf0'}" stroke="#3a2c1c" stroke-width=".5" opacity="${day <= walked ? 1 : 0.85}"/>`;
      if (CAL.sel && !today && keyOf(CAL.sel) === keyOf(d)) stones += `<path d="M${x.toFixed(1)} 34l3.4 3.4-3.4 3.4-3.4-3.4Z" fill="#fff3c4" stroke="#b8741a" stroke-width="1.1"/>`;
      taps += `<rect class="cal-tap" data-k="${keyOf(d)}" x="${(x - (ROAD_W - 26) / (n - 1) / 2).toFixed(1)}" y="18" width="${((ROAD_W - 26) / (n - 1)).toFixed(1)}" height="38" fill="#000" opacity="0"><title>${esc(longDate(d))}${hs.map((v) => ' · ' + esc(v.name)).join('')}</title></rect>`;
    }
    const sky = night ? moon(334, 20, 7.5, moonPhase(new Date())) : `<circle cx="334" cy="20" r="13" fill="#fff0bd" opacity=".4"/><circle cx="334" cy="20" r="7" fill="${part === 'gun' ? '#fff4bf' : '#ffcf86'}"/>`;
    const stars = night ? [[24, 14], [88, 20], [132, 12], [178, 22], [226, 14], [276, 24], [306, 12]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r=".9" fill="#fff" opacity=".85"/>`).join('') : '';
    $('calRoad').innerHTML = `<svg viewBox="0 0 ${ROAD_W} 56" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${monthName(y, m)} ayının yolu">
      <defs><linearGradient id="roadSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal.sky[0]}"/><stop offset=".6" stop-color="${pal.sky[1]}"/><stop offset="1" stop-color="${pal.sky[2]}"/></linearGradient></defs>
      <rect width="${ROAD_W}" height="56" fill="url(#roadSky)"/>${stars}${sky}
      <path d="M40 38v-6h7c0-4.4 3-6.6 6.6-7v-3h.9v3c3.6.4 6.6 2.600 6.600 7h7v6ZM36 38V20l1-3.600 1 3.600v18ZM71 38V22l1-3.600 1 3.600v16ZM232 38V24h-1v-2h2v-3h6v3h2v2h-1v14ZM233 19l3-6 3 6ZM96 38v-7l5-3.400 5 3.400v7ZM262 38v-9l6-3.600 6 3.600v9Z" fill="${city}" opacity="${night ? 0.95 : 0.6}"/>
      <path d="M0 36C40 29 70 33 112 36S192 28 236 33S312 39 360 31V56H0Z" fill="${pal.far}"/>
      <path d="M0 42C52 36 102 41 160 39S258 35 300 39S340 41 360 38V56H0Z" fill="${pal.near}"/>
      ${night ? `<rect y="28" width="${ROAD_W}" height="28" fill="#0a0f2e" opacity=".3"/>` : ''}
      <rect y="41.600" width="${ROAD_W}" height="9.400" fill="${pal.path}"/><rect y="41.200" width="${ROAD_W}" height=".9" fill="#6a5338" opacity=".6"/><rect y="51" width="${ROAD_W}" height="5" fill="${pal.ground}"/>
      ${particles(season, night, pal)}${marks}${stones}${walker(at(thisMonth ? t.getDate() : past ? n : 1), pal, !thisMonth)}${taps}</svg>`;
    $('calRoad').querySelectorAll('.cal-fall, .cal-fly').forEach((p, i) => { p.style.animationDelay = `-${(i * 0.87).toFixed(2)}s`; });
  }

  /* ---------------------------------------------------------------- takvim yaprağı */
  function leafArt(d, today) {
    if (!today) {
      const p = moonPhase(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 21));
      return { html: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23.500" fill="#1b2150"/><circle cx="10" cy="14" r="1" fill="#fff"/><circle cx="39" cy="12" r="1.200" fill="#fff"/><circle cx="37" cy="37" r=".9" fill="#fff"/>${moon(24, 24, 13, p)}</svg>`, tip: `O gece ay: ${moonName(p)}` };
    }
    const acting = akis.phase === 'act' && H().icon(akis.name);
    if (acting) return { html: acting, tip: `Şu an sahnede: ${H().LIST.find((s) => s.id === akis.name).title}` };
    const part = SC().partOf(new Date()), pal = SC().palette(seasonOf(new Date()), part);
    return { html: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23.500" fill="${pal.sky[0]}"/><path d="M3.500 33C12 29 20 32 28 30S40 28 44.500 31v6H3.500Z" fill="${pal.near}"/><path d="M5 37h38" stroke="${pal.path}" stroke-width="4" stroke-linecap="round"/><g transform="translate(24 36) scale(1.350) translate(-24 -43)">${walker(24, pal, false)}</g></svg>`, tip: 'Genç yolda' };
  }
  function renderLeaf(flip) {
    const d = CAL.sel || dayOnly(new Date()), today = keyOf(d) === keyOf(new Date()), art = leafArt(d, today), leaf = $('calLeaf');
    leaf.innerHTML = `<span class="leaf-rings" aria-hidden="true"><i></i><i></i></span>
      <span class="leaf-month">${monthName(d.getFullYear(), d.getMonth()).toLocaleUpperCase('tr')}</span>
      <strong class="leaf-day">${d.getDate()}</strong>
      <span class="leaf-wd">${cap(d.toLocaleDateString('tr-TR', { weekday: 'long' }))}</span>
      <span class="leaf-art">${art.html}</span>
      <span class="leaf-verse">${esc(H().gunTarihi(d))}</span>
      <button type="button" class="leaf-oynat" data-hikaye="${keyOf(d)}" aria-label="${esc(longDate(d))} hikâyesini tam ekran aç"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>Hikâye</button>`;
    leaf.title = `${longDate(d)} · ${art.tip}`;
    if (flip) { leaf.classList.remove('flip'); void leaf.offsetWidth; leaf.classList.add('flip'); }
  }

  /* ---------------------------------------------------------------- ay görünümü */
  function renderGrid() {
    const c = CAL.cursor, y = c.getFullYear(), m = c.getMonth(), t = dayOnly(new Date());
    $('calTitle').textContent = `${monthName(y, m)} ${y}`;
    const off = (new Date(y, m, 1).getDay() + 6) % 7, start = new Date(y, m, 1 - off);
    let h = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map((w) => `<div class="cal-wd">${w}</div>`).join('');
    const cells = Math.ceil((off + new Date(y, m + 1, 0).getDate()) / 7) * 7;
    for (let i = 0; i < cells; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const hs = holOn(d), resmi = hs.some((x) => x.type === 'resmi'), season = seasonOf(d);
      /* işaretler: kırmızı nokta bekleyen hatırlatma (geçmişse sarı, uyarısı silindiyse gri), mavi nokta toplantı notu,
         alttaki küçük turuncu nokta öğle yemeği, pasta doğum günü */
      const im = (isaret && isaret(keyOf(d))) || {}, adet = im.hat || 0, top = im.top || 0, ogle = !!im.ogle, dogum = !!im.dg;
      const eski = adet ? '' : im.eski ? 'cal-gec' : im.sessiz ? 'cal-gec sessiz' : '';
      const cls = ['cal-d', d.getMonth() !== m ? 'out' : '', (d.getDay() === 0 || d.getDay() === 6) ? 'we' : '', resmi ? 'hol' : '', d < t ? 'past' : '',
        keyOf(d) === keyOf(t) ? 'today' : '', CAL.sel && keyOf(d) === keyOf(CAL.sel) ? 'sel' : '', adet || top || dogum ? 'var' : ''].filter(Boolean).join(' ');
      const tip = longDate(d) + hs.map((x) => ' · ' + x.name).join('') + (adet ? ` · ${adet} hatırlatma` : '') + (im.eski || im.sessiz ? ' · geçmiş hatırlatma' : '') + (top ? ` · ${top} toplantı notu` : '') + (ogle ? ' · öğle yemeği yazılı' : '') + (dogum ? ' · doğum günü' : '');
      h += `<button type="button" class="${cls}" data-k="${keyOf(d)}" title="${esc(tip)}">${d.getDate()}${hs.length && !resmi ? `<svg viewBox="0 0 10 10" class="cal-mark ${season}" aria-hidden="true">${GLYPH[season]}</svg>` : ''}${adet ? '<i class="cal-hat" aria-hidden="true"></i>' : ''}${eski ? `<i class="${eski}" aria-hidden="true"></i>` : ''}${top ? '<i class="cal-top" aria-hidden="true"></i>' : ''}${ogle ? '<i class="cal-ye" aria-hidden="true"></i>' : ''}${dogum ? '<i class="cal-dg" aria-hidden="true">🎂</i>' : ''}</button>`;
    }
    $('calBody').innerHTML = h;
    const short = (d) => `${d.getDate()} ${d.toLocaleDateString('tr-TR', { month: 'short' })}`;
    const picked = CAL.sel && CAL.sel.getMonth() === m && CAL.sel.getFullYear() === y ? holOn(CAL.sel) : [];
    const rows = picked.length ? picked.map((x) => ({ type: x.type, name: x.name, dt: short(CAL.sel) }))
      : holidaysOf(y).list.filter((x) => x.from.getMonth() === m || x.to.getMonth() === m)
        .map((x) => ({ type: x.type, name: x.name, dt: x.from.getTime() === x.to.getTime() ? short(x.from) : `${x.from.getDate()}–${short(x.to)}` }));
    $('calHol').innerHTML = rows.map((x) => `<div class="hol-row ${x.type}"><span class="hd">${x.dt}</span><span class="hn">${esc(x.name)}</span></div>`).join('');
  }
  function renderCal(flip) {
    CAL.day = keyOf(new Date());
    renderRoad(); renderGrid(); renderLeaf(flip);
  }
  function select(d, flip) {
    CAL.sel = d; CAL.cursor = new Date(d.getFullYear(), d.getMonth(), 1);
    renderCal(flip);
    if (secimDinle) secimDinle(d);
  }
  const pick = (e) => {
    const b = e.target.closest('[data-k]');
    if (!b) return;
    const [y, m, d] = b.dataset.k.split('-').map(Number);
    select(new Date(y, m - 1, d), true);
  };

  /* ---------------------------------------------------------------- başlık */
  function renderHeader() {
    const now = new Date();
    $('jrDate').textContent = H().tarih(now);
    $('jrDate').parentNode.title = longDate(now);
    $('jrWeek').textContent = H().benzetme(akis.phase === 'act' ? akis.name : 'walk', seasonOf(now), SC().partOf(now));
  }

  let bound = false;
  function bindOnce() {
    if (bound) return; bound = true;
    $('calBody').addEventListener('click', pick);
    $('calRoad').addEventListener('click', pick);
    $('calLeaf').addEventListener('click', (e) => { const b = e.target.closest('[data-hikaye]'); if (b) hikayeyiAc(b.dataset.hikaye); });
    const month = (step) => { CAL.cursor = new Date(CAL.cursor.getFullYear(), CAL.cursor.getMonth() + step, 1); renderRoad(); renderGrid(); };
    $('calPrev').addEventListener('click', () => month(-1));
    $('calNext').addEventListener('click', () => month(1));
    $('calToday').addEventListener('click', () => select(dayOnly(new Date()), true));
  }
  /* ---------------------------------------------------------------- sahneyi ayrıca izlemek
     Açılış ekranından ya da üst şeritten tam ekran açılır; doğa sesi (doga.js) ayrı açılıp kapanır. */
  const SES_KEY = 'anahtar.doga';
  const sesIstenen = () => { try { return localStorage.getItem(SES_KEY) === '1'; } catch { return false; } };
  let izliyor = false;
  function izlemeYazisi() {
    const now = new Date();
    $('sv-tarih').textContent = H().tarih(now);
    $('sv-benzetme').textContent = H().benzetme(akis.phase === 'act' ? akis.name : 'walk', seasonOf(now), SC().partOf(now));
  }
  function sesDugmesi() {
    const calisiyor = !!(window.AnahtarDoga && window.AnahtarDoga.acikMi());
    $('sv-ses').setAttribute('aria-pressed', String(calisiyor));
    $('sv-ses').querySelector('span').textContent = calisiyor ? 'Sesi kapat' : 'Sesi aç';
  }
  function sesDegistir() {
    const d = window.AnahtarDoga;
    if (!d) return;
    const acilacak = !d.acikMi();
    if (acilacak) { sesOturumu(true); d.ac(SC().ortam()); } else { d.kapat(); sesOturumu(false); }
    try { localStorage.setItem(SES_KEY, acilacak ? '1' : '0'); } catch { /* yok say */ }
    sesDugmesi();
  }
  function izle() {
    if (izliyor) return;
    izliyor = true;
    const v = $('scene-view');
    v.hidden = false;
    document.body.classList.add('story-open');
    SC().mount($('sceneSlotView'), { stage: $('svStage'), host: v });
    if (sesIstenen() && window.AnahtarDoga) { sesOturumu(true); window.AnahtarDoga.ac(SC().ortam()); } // dokunuşla aynı anda
    sesDugmesi();
    izlemeYazisi();
    try { history.pushState({ izle: true }, ''); } catch { /* yok say */ }
    $('sv-kapat').focus();
  }
  function izlemeyiKapat() {
    if (!izliyor) return;
    izliyor = false;
    $('scene-view').hidden = true;
    document.body.classList.remove('story-open');
    if (window.AnahtarDoga) window.AnahtarDoga.kapat();
    sesOturumu(false);
    if (!$('screen-auth').hidden) girisSahnesi();
    else SC().pause();
  }
  /* telefonun geri tuşu da kapatır */
  const izlemedenCik = () => { if (history.state && history.state.izle) history.back(); else izlemeyiKapat(); };
  /* iPhone sessiz moddayken de ses duyulsun (destekleyen tarayıcıda) */
  function sesOturumu(calar) { try { if (navigator.audioSession) navigator.audioSession.type = calar ? 'playback' : 'auto'; } catch { /* desteklenmiyor */ } }
  /* bir günün hikâyesi her yerden tam ekran açılabilir (izleme penceresi ve takvim yaprağı) */
  function hikayeyiAc(anahtar) {
    if (!H() || !H().open) return;
    if (izliyor) { izlemeyiKapat(); try { history.replaceState(null, ''); } catch { /* yok say */ } }
    const takvim = document.getElementById('dlg-takvim');
    if (takvim && takvim.open) takvim.close();
    H().open(anahtar, { tam: true });
  }

  /* Sahnede hikâye ilerledikçe başlıktaki benzetme ve takvim yaprağı da değişir */
  window.addEventListener('sahne:akis', (e) => {
    if (e.detail.story) return;
    akis = e.detail;
    if (izliyor) izlemeYazisi();
    if (window.AnahtarDoga && (izliyor || window.AnahtarDoga.acikMi())) window.AnahtarDoga.ayarla(SC().ortam()); // ana ekranda ses açıksa o da sahneye uyar
    if ($('screen-auth').hidden || !CAL.cursor) return;
    renderHeader();
    if (CAL.day !== keyOf(new Date())) select(dayOnly(new Date()), true);
    else if (!CAL.sel || keyOf(CAL.sel) === CAL.day) renderLeaf(false);
  });

  function bindIzle() {
    $('jr-izle').addEventListener('click', izle);
    $('sv-kapat').addEventListener('click', izlemedenCik);
    $('sv-ses').addEventListener('click', sesDegistir);
    $('sv-ileri').addEventListener('click', () => SC().ileri());
    $('sv-hikaye').addEventListener('click', () => hikayeyiAc(keyOf(new Date())));
    window.addEventListener('popstate', izlemeyiKapat);
    document.addEventListener('keydown', (e) => { if (izliyor && e.key === 'Escape') izlemedenCik(); });
  }
  bindIzle();

  /* Giriş (şifre) ekranının arkası (v56): “Sonbaharda Bir Akşam”ın sahneleri geçer, dokununca hikâye açılır (sesli.js › afis).
     sesli.js yoksa samuray hikâyesi (v40), o da yoksa gencin sahnesi kurulur. */
  function girisSahnesi() {
    const sm = window.AnahtarSamuray, ekran = $('screen-auth'), yuva = $('sceneSlotAuth'), yer = $('jrStage'), sh = window.AnahtarSesli;
    const koyu = () => {
      SC().pause();
      ekran.classList.add('samuray');
      ekran.dataset.part = 'gece'; // koyu sahnenin üstünde başlık açık renk yazılır
      $('jr-izle').hidden = true;
    };
    if (sh && sh.afis && sh.afis({ yuva, izle: [yer], alan: () => yer.getBoundingClientRect() })) {
      koyu();
      if (!girisSahnesi.bagli) { girisSahnesi.bagli = true; $('jr-damga').addEventListener('click', (e) => sh.menu(e.currentTarget)); } // damga: izleme seçenekleri
      return;
    }
    if (!sm || !sm.girisBasla) { SC().mount(yuva, { stage: $('jrStage'), host: ekran }); return; }
    koyu();
    sm.girisBasla({ yuva, alt: () => yuva.getBoundingClientRect().bottom - $('jrStage').getBoundingClientRect().bottom });
  }
  /** Açılış ekranı görünür olduğunda: sahne tüm ekrana yayılır, samuray hikâyesi oynar. */
  function start() {
    bindOnce();
    if (izliyor) { izliyor = false; $('scene-view').hidden = true; document.body.classList.remove('story-open'); } // kilitlenince izleme kapanır
    if (window.AnahtarDoga && window.AnahtarDoga.acikMi()) { window.AnahtarDoga.kapat(); sesOturumu(false); sesDugmesi(); } // ana ekranda açılan ses de susar
    const t = dayOnly(new Date());
    CAL.sel = t; CAL.cursor = new Date(t.getFullYear(), t.getMonth(), 1);
    renderHeader(); renderCal(false);
    girisSahnesi();
  }
  /** Girişten sonra gencin sahnesi durur: ana ekranda samuray hikâyesi oynar (v37, samuray.js). */
  function stop() {
    SC().pause();
  }
  /* Girişten sonra aynı takvim, takvim penceresine taşınır; pencere kapanınca giriş ekranındaki yerine döner */
  let yer = null;
  function tak(yuva, ayar) {
    const c = $('cal');
    if (!yer) yer = { ana: c.parentNode, sonra: c.nextSibling };
    yuva.appendChild(c);
    bindOnce();
    isaret = ayar.isaret; secimDinle = ayar.secim;
    select(dayOnly(new Date()), false);
  }
  function birak() {
    isaret = null; secimDinle = null;
    const c = $('cal');
    if (yer && c.parentNode !== yer.ana) yer.ana.insertBefore(c, yer.sonra);
  }
  return {
    start, stop, tak, birak,
    gunSec: (d) => select(d, true),
    seciliGun: () => CAL.sel,
    isaretleriYenile: () => { if (CAL.cursor && isaret) renderGrid(); },
    tatiller: (d) => holOn(d),
    setCity: (n) => SC().setCity(n),
    clearCity: () => SC().clearCity(),
    getCity: () => SC().getCity(),
    hava: () => SC().hava(),
  };
})();
