/*
 * Anahtar · Açılış defteri
 * RaDe YM Programı'nın açılış ekranındaki bilgiler (tarih, selam, günün deyişi, rakamlarla bugün,
 * ajanda ve takvim) + ortada mevsime, günün saatine ve (isteğe bağlı) hava durumuna göre
 * şekillenen, ileri doğru yürüyen genç sahnesi.
 * Not: Sayfanın güvenlik kuralı (CSP) satır içi kod ve stil kabul etmez; olaylar addEventListener ile,
 * değişken stiller CSSOM ile verilir.
 */
'use strict';
window.AnahtarJournal = (() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SVGNS = 'http://www.w3.org/2000/svg';

  /* ===================== Günün deyişi ve terimi ===================== */
  const DEYISLER = [
    'Hesap hesaptır, kardeşlik kardeşlik.', 'Damlaya damlaya göl olur.', 'Bugünün işini yarına bırakma.', 'Sakla samanı, gelir zamanı.',
    'Ak akçe kara gün içindir.', 'Ayağını yorganına göre uzat.', 'Bir elin nesi var, iki elin sesi var.', 'İşleyen demir ışıldar.',
    'Sabır acıdır, meyvesi tatlıdır.', 'Yedi kere ölç, bir kere biç.', 'Az olsun, öz olsun.', 'Erken kalkan yol alır.',
    'Emek olmadan yemek olmaz.', 'Birlikten kuvvet doğar.', 'Tatlı dil yılanı deliğinden çıkarır.', 'Yavaş yavaş giden yol alır.',
    'Söz gümüşse sükût altındır.', 'Dost kara günde belli olur.', 'Taşıma su ile değirmen dönmez.', 'Ne ekersen onu biçersin.',
    'Akıl akıldan üstündür.', 'Bin işit, bir söyle.', 'Borç yiğidin kamçısıdır.', 'Alet işler, el övünür.',
    'Çok bilen çok yanılır.', 'Gülü seven dikenine katlanır.', 'Her işte bir hayır vardır.', 'Mum dibine ışık vermez.',
    'Rüzgâr eken fırtına biçer.', 'Bir mum ile ev aydınlanmaz.', 'Haydan gelen huya gider.'
  ];
  const TERIMLER = [
    ['Tahakkuk', 'Gelir ve gideri, para el değiştirmeden ait olduğu döneme kaydetmek.'],
    ['Amortisman', 'Duran varlığın maliyetini faydalı ömrü boyunca gidere dağıtmak.'],
    ['Mizan', 'Hesapların borç, alacak ve bakiyelerini gösteren kontrol tablosu.'],
    ['Yevmiye', 'İşlemlerin tarih sırasıyla kaydedildiği defter.'],
    ['Reeskont', 'Vadeli alacak ve borçları bugünkü değerine indirgemek.'],
    ['Karşılık', 'Gerçekleşmesi muhtemel bir kayıp için önceden ayrılan tutar.'],
    ['Dönemsellik', 'Her dönemin gelir ve giderini kendi dönemine yükleme ilkesi.'],
    ['İhtiyatlılık', 'Belirsizlikte geliri yüksek, gideri düşük göstermeme ilkesi.'],
    ['Matrah', 'Verginin üzerinden hesaplandığı tutar.'],
    ['Tevkifat', 'Vergiyi ödemeyi yapanın kesip beyan etmesi.'],
    ['Kur farkı', 'Döviz kalemlerinin farklı kurlarla değerlenmesinden doğan fark.'],
    ['Özkaynak', 'Varlıklardan borçlar düşüldükten sonra ortaklara kalan pay.'],
    ['Likidite', 'Bir varlığın nakde hızlı ve kayıpsız dönüşebilmesi.'],
    ['Brüt kâr', 'Net satışlardan satışların maliyeti düşülünce kalan tutar.'],
    ['Defter-i kebir', 'Yevmiye kayıtlarının hesap hesap toplandığı büyük defter.']
  ];

  /* ===================== Tarih yardımcıları ===================== */
  const pad = (n) => String(n).padStart(2, '0');
  const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const dayOnly = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const cap = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
  const monthName = (y, m) => cap(new Date(y, m, 1).toLocaleDateString('tr-TR', { month: 'long' }));
  const diffDays = (d) => Math.round((dayOnly(d) - dayOnly(new Date())) / 86400000);
  const relText = (n) => (n === 0 ? 'bugün' : n === 1 ? 'yarın' : n === -1 ? 'dün' : n > 1 ? `${n} gün sonra` : `${-n} gün önce`);

  /* Resmî tatiller ve önemli günler (Türkiye). Dini bayramlar Diyanet takvimine göre. */
  const FIXED_DAYS = [
    [1, 1, 'Yılbaşı', 'resmi'], [4, 23, 'Ulusal Egemenlik ve Çocuk Bayramı', 'resmi'], [5, 1, 'Emek ve Dayanışma Günü', 'resmi'],
    [5, 19, 'Atatürk’ü Anma, Gençlik ve Spor Bayramı', 'resmi'], [7, 15, 'Demokrasi ve Milli Birlik Günü', 'resmi'], [8, 30, 'Zafer Bayramı', 'resmi'],
    [10, 28, 'Cumhuriyet Bayramı arifesi', 'arife'], [10, 29, 'Cumhuriyet Bayramı', 'resmi'],
    [3, 8, 'Dünya Kadınlar Günü', 'onemli'], [3, 18, 'Çanakkale Zaferi ve Şehitleri Anma Günü', 'onemli'], [7, 1, 'Mali tatil başlıyor (1–20 Temmuz)', 'onemli'],
    [7, 20, 'Mali tatil sona eriyor', 'onemli'], [11, 10, 'Atatürk’ü Anma Günü', 'onemli'], [11, 24, 'Öğretmenler Günü', 'onemli']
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
  const isHoliday = (d) => holOn(d).some((h) => h.type === 'resmi');
  const isWd = (d) => d.getDay() !== 0 && d.getDay() !== 6 && !isHoliday(d);
  const shiftWd = (d) => { while (d.getDay() === 0 || d.getDay() === 6 || isHoliday(d)) d.setDate(d.getDate() + 1); return d; };

  /* Yasal süreler ve genel hatırlatmalar — her ay kurallardan üretilir */
  const AJ = { sel: null, cursor: null, cache: {} };
  function monthEvents(y, m) {
    const k = y + '-' + m;
    if (AJ.cache[k]) return AJ.cache[k];
    const prev = monthName(y, m - 1), ev = [];
    const add = (d, t, s, type) => ev.push({ key: keyOf(d), t, s, type });
    add(shiftWd(new Date(y, m, 26)), 'Muhtasar ve Prim Hizmet beyannamesi', `${prev} dönemi`, 'tax');
    add(shiftWd(new Date(y, m, 28)), 'KDV beyannamesi', `${prev} dönemi`, 'tax');
    add(shiftWd(new Date(y, m + 1, 0)), 'Form Ba · Bs bildirimleri', `${prev} dönemi alım-satımları`, 'tax');
    if (m === 4 || m === 7 || m === 10) add(shiftWd(new Date(y, m, 17)), 'Geçici vergi beyannamesi', `${m === 4 ? 1 : m === 7 ? 2 : 3}. dönem`, 'tax');
    if (m === 3) add(shiftWd(new Date(y, 3, 30)), 'Kurumlar vergisi beyannamesi', `${y - 1} hesap dönemi`, 'tax');
    add(shiftWd(new Date(y, m + 1, 0)), 'SGK prim ödemesi', `${prev} dönemi primleri`, 'tax');
    const bd1 = shiftWd(new Date(y, m, 1));
    add(new Date(bd1), 'Yeni dönem başladı', `${prev} belgelerinin toplanması`, 'int');
    const bd2 = new Date(bd1); bd2.setDate(bd2.getDate() + 2); shiftWd(bd2);
    add(bd2, 'Ay kapanışı ve mizan kontrolü', `${prev} dönemi hesapları`, 'int');
    const lbd = new Date(y, m + 1, 0); while (lbd.getDay() === 0 || lbd.getDay() === 6) lbd.setDate(lbd.getDate() - 1);
    add(lbd, 'Ay sonu kur değerlemesi', 'Döviz hesapları ve tahakkuklar', 'int');
    for (let d = new Date(y, m, 1); d.getMonth() === m; d.setDate(d.getDate() + 1)) if (d.getDay() === 5) add(new Date(d), 'Haftalık banka mutabakatı', 'Banka ve nakit kontrolü', 'int');
    if (m === 11) add(new Date(y, 11, 31), 'Yıl sonu envanter ve sayım', 'Stok, kasa ve duran varlık', 'int');
    return (AJ.cache[k] = ev);
  }
  function eventsOn(d) {
    const y = d.getFullYear(), m = d.getMonth(), k = keyOf(d);
    const sys = [...monthEvents(y, m - 1), ...monthEvents(y, m)].filter((e) => e.key === k);
    return [...sys.filter((e) => e.type === 'tax'), ...sys.filter((e) => e.type === 'int')];
  }
  const TG = { tax: 'Yasal süre', int: 'Genel' };

  /* ===================== Metinler: tarih, selam, deyiş, rakamlarla bugün ===================== */
  function renderTexts() {
    const now = new Date();
    const doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    const today = dayOnly(now);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    let wd = 0;
    for (let d = new Date(today); d <= monthEnd; d.setDate(d.getDate() + 1)) if (isWd(d)) wd++;
    const qNo = Math.floor(now.getMonth() / 3) + 1, qEnd = new Date(now.getFullYear(), qNo * 3, 0);
    const dQ = Math.round((qEnd - today) / 86400000), dY = Math.round((new Date(now.getFullYear(), 11, 31) - today) / 86400000);
    const ayAdi = now.toLocaleDateString('tr-TR', { month: 'long' });
    const term = TERIMLER[doy % TERIMLER.length];
    $('jrNotes').innerHTML = `
      <div class="note"><div class="lbl">Ay sonu kapanışına</div><div class="v">${wd} <small>iş günü</small></div><div class="h">ayın son günü ${monthEnd.getDate()} ${ayAdi}</div></div>
      <div class="note"><div class="lbl">Çeyrek</div><div class="v">${qNo}. <small>çeyrek</small></div><div class="h">çeyrek sonuna ${dQ} gün</div></div>
      <div class="note"><div class="lbl">Yıl sonu kapanışına</div><div class="v">${dY} <small>gün</small></div><div class="h">31 Aralık ${now.getFullYear()}</div></div>
      <div class="note"><div class="lbl">Günün terimi</div><div class="v term">${esc(term[0])}</div><div class="h def">${esc(term[1])}</div></div>`;
    $('jrQuote').textContent = '“' + DEYISLER[doy % DEYISLER.length] + '”';
    $('jrQuoteMeta').textContent = `Atasözü · yılın ${doy}. günü`;
    $('jrDate').textContent = now.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + now.toLocaleDateString('tr-TR', { weekday: 'long' });
    const h = now.getHours();
    $('jrHello').textContent = h < 5 ? 'İyi geceler' : h < 11 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar';
    const th = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    th.setUTCDate(th.getUTCDate() + 4 - (th.getUTCDay() || 7));
    const wk = Math.ceil(((th - Date.UTC(th.getUTCFullYear(), 0, 1)) / 86400000 + 1) / 7);
    $('jrWeek').textContent = `${wk}. hafta · ${qNo}. çeyrek`;
  }

  /* ===================== Ajanda: seçili günün 3 iş günü öncesi + sonrası ===================== */
  function renderAgenda() {
    const c = dayOnly(AJ.sel), isToday = diffDays(c) === 0;
    const days = [];
    for (let d = new Date(c), n = 0; n < 3;) { d.setDate(d.getDate() - 1); if (isWd(d)) { days.unshift(new Date(d)); n++; } }
    days.push(new Date(c));
    for (let d = new Date(c), n = 0; n < 3;) { d.setDate(d.getDate() + 1); if (isWd(d)) { days.push(new Date(d)); n++; } }
    const status = (e, n) => (n < 0 ? '<span class="when past"><i></i>Geçti</span>'
      : n === 0 ? (e.type === 'tax' ? '<span class="when today"><i></i>Bugün son gün</span>' : '<span class="when"><i></i>Bugün</span>')
        : `<span class="when"><i></i>${n === 1 ? 'Yarın' : n + ' gün kaldı'}</span>`);
    let h = days.map((d) => {
      const n = diffDays(d), ev = eventsOn(d), cls = n < 0 ? 'past' : n === 0 ? 'today' : '';
      const wd = d.toLocaleDateString('tr-TR', { weekday: 'long' });
      const sel = keyOf(d) === keyOf(c) && !isToday ? 'today' : '';
      const body = ev.length
        ? ev.map((e) => `<div class="fl-it"><span class="tg ${e.type}">${TG[e.type]}</span><span class="tt">${esc(e.t)}</span><small>${esc(e.s)}</small>${status(e, n)}</div>`).join('')
        : `<div class="fl-none">${isHoliday(d) ? esc(holOn(d).find((x) => x.type === 'resmi').name) + ' · resmî tatil' : isWd(d) ? 'Planlı iş yok.' : 'Hafta sonu ☕'}</div>`;
      return `<div class="fl-day ${cls} ${sel}"><div class="fl-date"><b>${d.getDate()}</b><span>${d.toLocaleDateString('tr-TR', { month: 'short' })}</span></div>
        <div><div class="fl-wd">${cap(wd)}<em>${relText(n)}</em></div>${body}</div></div>`;
    }).join('');
    const last = days[days.length - 1], monthEnd = new Date(c.getFullYear(), c.getMonth() + 1, 0), rest = [];
    for (let d = new Date(last); ;) { d.setDate(d.getDate() + 1); if (d > monthEnd) break; eventsOn(d).forEach((e) => rest.push([new Date(d), e])); }
    if (rest.length) {
      h += `<div class="fl-month"><h4>${monthName(c.getFullYear(), c.getMonth())} sonuna kadar</h4>${rest.map(([d, e]) =>
        `<div class="fl-it"><span class="md">${d.getDate()} ${d.toLocaleDateString('tr-TR', { month: 'short' })}</span><span class="tg ${e.type}">${TG[e.type]}</span><span class="tt">${esc(e.t)}</span></div>`).join('')}</div>`;
    }
    $('agFlow').innerHTML = h;
    $('agHead').innerHTML = isToday ? '<b>Bugün</b> çevresi · 3 iş günü önce ve sonra'
      : `<b>${c.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}</b> çevresi · ${relText(diffDays(c))}`;
    $('agBack').hidden = isToday;
    const t = document.querySelector('#agFlow .fl-day.today');
    if (t) $('agFlow').scrollTop = Math.max(0, t.offsetTop - 60);
  }

  /* ===================== Takvim (ay görünümü) ===================== */
  function renderCal() {
    const c = AJ.cursor, y = c.getFullYear(), m = c.getMonth(), t = dayOnly(new Date());
    $('calTitle').textContent = `${monthName(y, m)} ${y}`;
    const first = new Date(y, m, 1), off = (first.getDay() + 6) % 7, start = new Date(y, m, 1 - off);
    let h = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map((w) => `<div class="cal-wd">${w}</div>`).join('');
    for (let i = 0; i < 42; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const hs = holOn(d), types = [...new Set(eventsOn(d).map((e) => e.type))];
      if (hs.some((x) => x.type === 'resmi')) types.unshift('hol'); else if (hs.length) types.unshift('imp');
      const cls = ['cal-d', d.getMonth() !== m ? 'out' : '', (d.getDay() === 0 || d.getDay() === 6) ? 'we' : '', isHoliday(d) ? 'hol' : '',
        keyOf(d) === keyOf(t) ? 'today' : '', keyOf(d) === keyOf(AJ.sel) ? 'sel' : ''].join(' ');
      const tip = d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' }) + hs.map((x) => ' · ' + x.name).join('');
      h += `<button type="button" class="${cls}" data-k="${keyOf(d)}" title="${esc(tip)}">${d.getDate()}${types.length ? `<span class="dots">${types.slice(0, 3).map((x) => `<i class="dot ${x}"></i>`).join('')}</span>` : ''}</button>`;
    }
    $('calBody').innerHTML = h;
    const hl = holidaysOf(y).list.filter((x) => x.from.getMonth() === m || x.to.getMonth() === m);
    $('calHol').innerHTML = hl.length
      ? `<h5>${monthName(y, m)} · tatiller ve önemli günler</h5>` + hl.map((x) => {
        const same = x.from.getTime() === x.to.getTime();
        const dt = same ? `${x.from.getDate()} ${x.from.toLocaleDateString('tr-TR', { month: 'short' })}` : `${x.from.getDate()}–${x.to.getDate()} ${x.to.toLocaleDateString('tr-TR', { month: 'short' })}`;
        return `<div class="hol-row ${x.type}"><span class="hd">${dt}</span><span class="hn">${esc(x.name)}</span><span class="hl">${x.type === 'resmi' ? 'Resmî tatil' : x.type === 'arife' ? 'Yarım gün' : 'Önemli gün'}</span></div>`;
      }).join('')
      : '';
  }
  function selectDay(k) {
    const [y, m, dd] = k.split('-').map(Number);
    AJ.sel = new Date(y, m - 1, dd); AJ.cursor = new Date(y, m - 1, 1);
    renderAgenda(); renderCal();
  }

  /* ===================== Sahne: ileri doğru yürüyen genç ===================== */
  const SEASON_TR = { kis: 'Kış', ilkbahar: 'İlkbahar', yaz: 'Yaz', sonbahar: 'Sonbahar' };
  const PART_TR = { safak: 'Şafak', gun: 'Gündüz', aksam: 'Akşam', gece: 'Gece' };
  const seasonOf = (d) => { const m = d.getMonth(); return m === 11 || m <= 1 ? 'kis' : m <= 4 ? 'ilkbahar' : m <= 7 ? 'yaz' : 'sonbahar'; };
  const partOf = (d) => { const h = d.getHours(); return h >= 5 && h < 8 ? 'safak' : h >= 8 && h < 17 ? 'gun' : h >= 17 && h < 20 ? 'aksam' : 'gece'; };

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

  function walkerSvg(D) {
    const tail = D.tail;
    const leg = (cls, fill, shoe) => `<g class="leg ${cls}"><path d="M295.5 207 h9 l-.8 29 h-7.4 Z" fill="${fill}"/><g class="shin ${cls.replace('leg', 'shin')}"><path d="M296.2 235 h7.6 l-.6 25 h-6.4 Z" fill="${fill}"/><path d="M295.2 258.6 h10.5 q6.5 0 7.5 4.6 h-18 Z" fill="${shoe}"/></g></g>`;
    const arm = (cls, fill, skin) => `<g class="arm ${cls}"><path d="M295.5 168 h9 l-1 24 h-7 Z" fill="${fill}"/><g class="fore ${cls.replace('arm', 'fore')}"><path d="M296.8 190 h6.4 l-.6 20 h-5.2 Z" fill="${fill}"/><circle cx="300" cy="212" r="3.4" fill="${skin}"/></g></g>`;
    return `<g class="walker">
      <ellipse class="wshadow" cx="300" cy="264.5" rx="24" ry="3.2" fill="#000" opacity=".18"/>
      <g class="bob">
        ${arm('arm-b', D.coatD, '#c99673')}
        ${leg('leg-b', D.pantsD, '#3a2a1e')}
        ${leg('leg-f', D.pants, '#4a3424')}
        <path class="tail" d="M287 204 L314 204 L316 ${204 + tail} L285 ${206 + tail} Z" fill="${D.coat}"/>
        <path d="M288 167 Q300 161 312 167 L314.5 208 L285.5 208 Z" fill="${D.coat}"/>
        <path d="M300.5 168 V207" stroke="${D.coatD}" stroke-width="1.1" opacity=".6"/>
        <path d="M286 199 H314.6" stroke="${D.coatD}" stroke-width="2.2" opacity=".55"/>
        <rect x="297" y="155" width="6" height="9" fill="#d7a982"/>
        ${D.scarfOn ? `<g class="scarf"><path d="M292.5 160.5 h15 v7.5 h-15 Z" fill="${D.scarf}"/><path class="scarf-tail" d="M294 162.5 C286 160 279 166 268 161 L269.5 168.5 C279 172.5 287 169.5 294 168.5 Z" fill="${D.scarf}"/></g>` : ''}
        <circle cx="300" cy="146" r="11.2" fill="#e2b48d"/>
        <path d="M310.6 144.6 L314.4 148.6 L310.6 149.6 Z" fill="#e2b48d"/>
        <circle cx="297" cy="147.5" r="2.4" fill="#cf9c76"/>
        <circle cx="306.2" cy="144.2" r="1.25" fill="#2a2018"/>
        <path d="M304 140.6 h4.6" stroke="#3b2a1e" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M306 151.6 q2.2 1.1 4.2 0" stroke="#8a5038" stroke-width="1" fill="none" stroke-linecap="round"/>
        <path class="hair" d="M288.4 147 C286.8 136 295 131 302.4 132 C310.4 133 313.6 138 312.4 143.4 C307.6 139.6 301.4 140.2 297.4 142.2 C294 144 292 147 291.6 151.6 Z" fill="#3b2a1e"/>
        ${D.beanie ? `<path d="M287.6 143.5 C287.6 131 312.6 130 312.6 142.6 Z" fill="${D.scarf}"/><rect x="286.6" y="140.4" width="27" height="4.6" rx="2.2" fill="#8e2a26"/><circle cx="300" cy="130.5" r="3.6" fill="#f6f1e3"/>` : ''}
        ${arm('arm-f', D.coat, '#e2b48d')}
      </g>
    </g>`;
  }

  /* WMO hava kodu → sahne havası */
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

  function buildScene() {
    const box = $('scene');
    if (!box) return;
    const now = new Date(), season = seasonOf(now), part = partOf(now);
    const wx = wxKind(state.weather ? state.weather.code : null);
    const L = LAND[season], D = DRESS[season];
    const sky = part === 'gun' ? SKY.gun[season] : SKY[part];
    const night = part === 'gece';
    const sunY = part === 'safak' || part === 'aksam' ? 150 : 74;
    const hidden = ['yagmur', 'firtina', 'kar', 'sis'].includes(wx); // kapalı havada güneş/ay görünmez
    const sun = hidden ? '' : night
      ? `<circle cx="470" cy="70" r="20" fill="#f3efd8"/><circle cx="478" cy="64" r="18" fill="${sky[0]}"/>`
      : `<circle cx="470" cy="${sunY}" r="46" fill="#fff6d0" opacity=".35"/><circle cx="470" cy="${sunY}" r="26" fill="${part === 'gun' ? '#fff4c2' : '#ffd08a'}"/>`;
    let stars = '';
    if (night) for (let i = 0; i < 26; i++) stars += `<circle class="star s${i % 4}" cx="${(i * 97) % 600}" cy="${12 + ((i * 53) % 120)}" r="${i % 3 ? 1 : 1.6}" fill="#fff"/>`;
    const cloudN = wx === 'bulut' || wx === 'yagmur' || wx === 'firtina' || wx === 'kar' ? 5 : 2;
    const cloudFill = wx === 'yagmur' || wx === 'firtina' ? '#9aa3b2' : night ? '#4a5378' : '#ffffff';
    let clouds = '';
    for (let i = 0; i < cloudN; i++) {
      const x = 40 + i * 130, y = 40 + ((i * 37) % 60), s = 0.8 + (i % 3) * 0.25;
      clouds += `<g class="cloud c${i % 3}"><ellipse cx="${x}" cy="${y}" rx="${34 * s}" ry="${12 * s}" fill="${cloudFill}" opacity=".9"/><ellipse cx="${x + 18 * s}" cy="${y - 8 * s}" rx="${20 * s}" ry="${12 * s}" fill="${cloudFill}" opacity=".9"/></g>`;
    }
    const hill = (y0, fill) => `<path d="M0 ${y0} Q75 ${y0 - 38} 150 ${y0 - 12} T300 ${y0 - 18} T450 ${y0 - 22} T600 ${y0} V300 H0 Z" fill="${fill}"/>`;
    let dashes = '', groundBits = '';
    for (let x = 0; x < 1200; x += 40) dashes += `<rect x="${x}" y="263" width="20" height="2.2" rx="1" fill="#ffffff" opacity=".55"/>`;
    if (season === 'sonbahar') for (let x = 10; x < 1200; x += 23) groundBits += `<ellipse cx="${x}" cy="${272 + ((x * 7) % 22)}" rx="3" ry="1.6" fill="${L.leaves[(x / 23 | 0) % L.leaves.length]}"/>`;
    if (season === 'ilkbahar' || season === 'yaz') for (let x = 6; x < 1200; x += 19) groundBits += `<path d="M${x} ${284 + ((x * 3) % 12)} l2 -6 l2 6" stroke="${L.near}" stroke-width="1.2" fill="none"/>`;
    const tint = { bulut: ['#8d93a0', 0.16], sis: ['#f3f1ea', 0.45], yagmur: ['#46505e', 0.26], kar: ['#eef3f8', 0.12], firtina: ['#2c3340', 0.36] }[wx];

    box.className = `scene-box s-${season} p-${part} w-${wx}`;
    box.innerHTML = `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${SEASON_TR[season]} manzarasında yürüyen genç">
      <defs><linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
      <rect width="600" height="300" fill="url(#skyG)"/>
      ${stars}${sun}
      <g class="clouds">${clouds}</g>
      <g class="lyr far">${hill(212, L.far)}<g transform="translate(600 0)">${hill(212, L.far)}</g></g>
      <g class="lyr mid">${trees(season, L)}</g>
      <g class="lyr near">${hill(242, L.near)}<g transform="translate(600 0)">${hill(242, L.near)}</g></g>
      <rect y="252" width="600" height="48" fill="${L.ground}"/>
      <rect y="256" width="600" height="13" fill="${L.path}"/>
      <g class="lyr fast">${dashes}${groundBits}</g>
      ${night ? '<rect width="600" height="300" fill="#0b1030" opacity=".28"/>' : ''}
      ${walkerSvg(D)}
      ${tint ? `<rect class="wx-tint" width="600" height="300" fill="${tint[0]}" opacity="${tint[1]}"/>` : ''}
      <g class="ptcl"></g>
    </svg>`;

    // Uçuşan parçacıklar (yapraklar, kar, çiçek yaprakları, yağmur)
    const g = box.querySelector('.ptcl');
    const kind = wx === 'yagmur' || wx === 'firtina' ? 'rain' : wx === 'kar' || season === 'kis' ? 'snow' : season === 'sonbahar' ? 'leaf' : season === 'ilkbahar' ? 'petal' : 'seed';
    const count = kind === 'rain' ? 46 : kind === 'seed' ? 8 : 20;
    for (let i = 0; i < count; i++) {
      const wrap = document.createElementNS(SVGNS, 'g');
      wrap.setAttribute('transform', `translate(${(i * 71) % 680 + 40} ${-20 - (i * 29) % 60})`);
      let el;
      if (kind === 'rain') { el = document.createElementNS(SVGNS, 'path'); el.setAttribute('d', 'M0 0 l-3 12'); el.setAttribute('stroke', '#dfe8f2'); el.setAttribute('stroke-width', '1.2'); el.setAttribute('opacity', '.7'); }
      else if (kind === 'snow') { el = document.createElementNS(SVGNS, 'circle'); el.setAttribute('r', String(1.4 + (i % 3) * 0.7)); el.setAttribute('fill', '#ffffff'); }
      else if (kind === 'seed') { el = document.createElementNS(SVGNS, 'circle'); el.setAttribute('r', '1.6'); el.setAttribute('fill', '#fffbe6'); el.setAttribute('opacity', '.85'); }
      else {
        el = document.createElementNS(SVGNS, 'path');
        el.setAttribute('d', kind === 'leaf' ? 'M0 0C3-4 9-4.4 12 0 9 3.4 3 3.6 0 0Z' : 'M0 0C2-3 6-3.4 8 0 6 2.6 2 2.8 0 0Z');
        el.setAttribute('fill', kind === 'leaf' ? L.leaves[i % L.leaves.length] : (i % 2 ? '#f6c5d2' : '#ffffff'));
      }
      el.setAttribute('class', 'p ' + kind);
      el.style.animationDuration = (kind === 'rain' ? 0.55 + (i % 5) * 0.08 : 6 + (i % 7) * 0.9) + 's';
      el.style.animationDelay = -((i * 0.37) % 9) + 's';
      wrap.appendChild(el);
      g.appendChild(wrap);
    }

    const t = state.weather;
    $('jrSeason').textContent = `${SEASON_TR[season]} · ${PART_TR[part]}` + (t ? ` · ${t.city} ${Math.round(t.temp)}° ${WX_TR[wx]}` : '');
    state.scenePart = part;
  }

  /* ===================== Hava durumu (isteğe bağlı, Ayarlar'dan şehir seçilir) ===================== */
  const LS_CITY = 'anahtar.hava';
  const LS_WX = 'anahtar.hava.son';
  const state = { weather: null, timer: null, scenePart: null, bound: false };
  const getCity = () => { try { return JSON.parse(localStorage.getItem(LS_CITY)); } catch { return null; } };
  async function loadWeather() {
    const city = getCity();
    if (!city) { state.weather = null; return; }
    try {
      const cached = JSON.parse(localStorage.getItem(LS_WX) || 'null');
      if (cached && cached.city === city.name && Date.now() - cached.t < 30 * 60000) { state.weather = cached; return; }
    } catch { /* yok say */ }
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,weather_code&timezone=auto`;
      const r = await fetch(url, { cache: 'no-store' });
      if (!r.ok) return;
      const j = await r.json();
      state.weather = { city: city.name, temp: j.current.temperature_2m, code: j.current.weather_code, t: Date.now() };
      localStorage.setItem(LS_WX, JSON.stringify(state.weather));
    } catch { /* çevrimdışı: hava gösterilmez */ }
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
  function clearCity() { localStorage.removeItem(LS_CITY); localStorage.removeItem(LS_WX); state.weather = null; }

  /* ===================== Başlat / durdur ===================== */
  function bindOnce() {
    if (state.bound) return;
    state.bound = true;
    $('calBody').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) selectDay(b.dataset.k); });
    $('calPrev').addEventListener('click', () => { AJ.cursor = new Date(AJ.cursor.getFullYear(), AJ.cursor.getMonth() - 1, 1); renderCal(); });
    $('calNext').addEventListener('click', () => { AJ.cursor = new Date(AJ.cursor.getFullYear(), AJ.cursor.getMonth() + 1, 1); renderCal(); });
    $('calToday').addEventListener('click', () => selectDay(keyOf(new Date())));
    $('agBack').addEventListener('click', () => selectDay(keyOf(new Date())));
  }
  function start() {
    bindOnce();
    const today = dayOnly(new Date());
    AJ.sel = today; AJ.cursor = new Date(today.getFullYear(), today.getMonth(), 1);
    renderTexts(); renderAgenda(); renderCal(); buildScene();
    loadWeather().then(() => { if (state.weather) buildScene(); });
    clearInterval(state.timer);
    // Günün saati değişince (şafak → gündüz → akşam → gece) sahne ve selam yenilenir
    state.timer = setInterval(() => { if (partOf(new Date()) !== state.scenePart) { renderTexts(); buildScene(); } }, 60000);
  }
  function stop() {
    clearInterval(state.timer);
    const box = $('scene');
    if (box) box.innerHTML = '';
  }
  return { start, stop, setCity, clearCity, getCity };
})();
