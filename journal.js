/*
 * Anahtar · Açılış ekranı yardımcıları
 * - Tarih/hafta başlığı ve giriş kartının altındaki sade, her zaman görünen takvim (resmî tatiller ve önemli günler).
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

  const CAL = { cursor: null, sel: null };
  function renderCal() {
    const c = CAL.cursor, y = c.getFullYear(), m = c.getMonth(), t = dayOnly(new Date());
    $('calTitle').textContent = `${monthName(y, m)} ${y}`;
    const first = new Date(y, m, 1), off = (first.getDay() + 6) % 7, start = new Date(y, m, 1 - off);
    let h = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map((w) => `<div class="cal-wd">${w}</div>`).join('');
    const cells = Math.ceil((off + new Date(y, m + 1, 0).getDate()) / 7) * 7;
    for (let i = 0; i < cells; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const hs = holOn(d), resmi = hs.some((x) => x.type === 'resmi');
      const cls = ['cal-d', d.getMonth() !== m ? 'out' : '', (d.getDay() === 0 || d.getDay() === 6) ? 'we' : '', resmi ? 'hol' : '',
        keyOf(d) === keyOf(t) ? 'today' : '', CAL.sel && keyOf(d) === keyOf(CAL.sel) ? 'sel' : ''].join(' ');
      const tip = d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' }) + hs.map((x) => ' · ' + x.name).join('');
      h += `<button type="button" class="${cls}" data-k="${keyOf(d)}" title="${esc(tip)}">${d.getDate()}${hs.length && !resmi ? '<span class="dots"><i class="dot imp"></i></span>' : ''}</button>`;
    }
    $('calBody').innerHTML = h;
    const hl = holidaysOf(y).list.filter((x) => x.from.getMonth() === m || x.to.getMonth() === m);
    $('calHol').innerHTML = hl.map((x) => {
      const same = x.from.getTime() === x.to.getTime();
      const dt = same ? `${x.from.getDate()} ${x.from.toLocaleDateString('tr-TR', { month: 'short' })}` : `${x.from.getDate()}–${x.to.getDate()} ${x.to.toLocaleDateString('tr-TR', { month: 'short' })}`;
      return `<div class="hol-row ${x.type}"><span class="hd">${dt}</span><span class="hn">${esc(x.name)}</span></div>`;
    }).join('');
  }

  function renderHeader() {
    const now = new Date();
    $('jrDate').textContent = now.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + now.toLocaleDateString('tr-TR', { weekday: 'long' });
    const th = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    th.setUTCDate(th.getUTCDate() + 4 - (th.getUTCDay() || 7));
    const wk = Math.ceil(((th - Date.UTC(th.getUTCFullYear(), 0, 1)) / 86400000 + 1) / 7);
    $('jrWeek').textContent = `${wk}. hafta · ${Math.floor(now.getMonth() / 3) + 1}. çeyrek`;
  }

  let bound = false;
  function bindOnce() {
    if (bound) return; bound = true;
    $('calBody').addEventListener('click', (e) => {
      const b = e.target.closest('[data-k]');
      if (!b) return;
      const [y, m, d] = b.dataset.k.split('-').map(Number);
      CAL.sel = new Date(y, m - 1, d); CAL.cursor = new Date(y, m - 1, 1); renderCal();
    });
    $('calPrev').addEventListener('click', () => { CAL.cursor = new Date(CAL.cursor.getFullYear(), CAL.cursor.getMonth() - 1, 1); renderCal(); });
    $('calNext').addEventListener('click', () => { CAL.cursor = new Date(CAL.cursor.getFullYear(), CAL.cursor.getMonth() + 1, 1); renderCal(); });
    $('calToday').addEventListener('click', () => { const t = dayOnly(new Date()); CAL.sel = t; CAL.cursor = new Date(t.getFullYear(), t.getMonth(), 1); renderCal(); });
  }

  /** Açılış ekranı görünür olduğunda: sahne tüm ekrana yayılır, genç orta alanda yürür. */
  function start() {
    bindOnce();
    const t = dayOnly(new Date());
    CAL.sel = t; CAL.cursor = new Date(t.getFullYear(), t.getMonth(), 1);
    renderHeader(); renderCal();
    if (window.AnahtarSahne) window.AnahtarSahne.mount($('sceneSlotAuth'), { stage: $('jrStage'), host: $('screen-auth') });
  }
  /** Girişten sonra: aynı sahne üst şeride taşınır. */
  function stop() {
    if (window.AnahtarSahne) window.AnahtarSahne.mount($('sceneSlotMain'), { compact: true, host: $('banner') });
  }  const S = () => window.AnahtarSahne;
  return {
    start, stop,
    setCity: (n) => S().setCity(n),
    clearCity: () => S().clearCity(),
    getCity: () => S().getCity(),
  };
})();
