/* Excel listesi: şirket bilgileri ve IBAN'lar şirket şirket, Excel görünümünde önizlenir. Hücreye dokununca o bilgi,
   satır numarasına dokununca satır, şirket başlığındaki düğmeyle o şirket kopyalanır. Liste tablo olarak kopyalanır
   (Excel'e ve e-postaya yapışır), .xlsx dosyası olarak indirilir ya da paylaşılır, WhatsApp ve e-postaya düzenli
   yazı olarak gider. Veriler Hızlı Bilgi'den yalnızca pencere açıkken alınır; hiçbir yere kaydedilmez.
   Dış kütüphane yoktur: .xlsx sayfaları sıkıştırılmadan bir ZIP içine yazılır. */
(() => {
  'use strict';
  let k = null; // Hızlı Bilgi'nin verdiği kaynak ve işlemler
  const durum = { gorunum: 'ozet', secili: new Set(), iban: true, iletisim: true, hesaplar: null };
  const $ = (id) => document.getElementById(id);
  const el = (etiket, sinif, yazi) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; };
  const simge = (ad) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', '#i-' + ad); s.appendChild(u); return s;
  };
  const dugme = (sinif, ad, fn) => { const b = el('button', sinif); b.type = 'button'; if (ad) b.setAttribute('aria-label', ad); b.addEventListener('click', fn); return b; };
  const tekSatir = (v) => String(v == null ? '' : v).replace(/[\t\r\n]+/g, ' ').trim();
  const bankaYazi = (x) => [x.banka, x.sube].filter(Boolean).join(' / ') + (x.sahip ? ` (${x.sahip})` : '');
  const bosluksuz = (s) => String(s || '').replace(/\s+/g, '');
  const iletisimYazi = (i) => [`${i.ad} · ${i.unvan}`, i.tel, i.eposta].filter(Boolean).join(' · ');

  // ---------------------------------------------------------------- görünüm tercihi (kişisel bilgi içermez)
  const TERCIH = 'anahtar.liste';
  function tercih() {
    let t = {};
    try { t = JSON.parse(localStorage.getItem(TERCIH) || '{}') || {}; } catch { /* yok say */ }
    return { gorunum: ['ozet', 'tum', 'iban'].includes(t.gorunum) ? t.gorunum : 'ozet', iban: t.iban !== false, iletisim: t.iletisim !== false };
  }
  function tercihYaz() {
    try { localStorage.setItem(TERCIH, JSON.stringify({ gorunum: durum.gorunum, iban: durum.iban, iletisim: durum.iletisim })); } catch { /* yok say */ }
  }

  // ---------------------------------------------------------------- ne gösterilecek
  const bilgiSatirlari = (s) => (durum.gorunum === 'ozet' ? s.ozet
    : [...s.satirlar, ...s.fatura.filter(([a, v]) => !s.satirlar.some(([b, w]) => a === b && v === w))]);
  const hesaplar = (s) => (durum.hesaplar ? s.ibanlar.filter((x) => durum.hesaplar.has(x.id)) : s.ibanlar);
  function model() {
    const tumu = k.veri();
    for (const id of [...durum.secili]) if (!tumu.some((s) => s.id === id)) durum.secili.delete(id);
    const secilen = durum.secili.size ? tumu.filter((s) => durum.secili.has(s.id)) : tumu;
    if (durum.gorunum === 'iban') return { tumu, iletisim: null, bloklar: secilen.map((s) => ({ s, bilgi: [], ibanlar: hesaplar(s) })).filter((b) => b.ibanlar.length) };
    return {
      tumu, iletisim: durum.iletisim ? k.iletisim() : null,
      bloklar: secilen.map((s) => ({ s, bilgi: bilgiSatirlari(s), ibanlar: durum.iban ? hesaplar(s) : [] })).filter((b) => b.bilgi.length || b.ibanlar.length),
    };
  }
  function konu(m) {
    const tek = m.bloklar.length === 1 ? m.bloklar[0].s.kisa : '';
    if (durum.gorunum === 'iban') return tek ? `${tek} - IBAN` : 'IBAN Listesi';
    return tek ? `${tek} - ${durum.gorunum === 'tum' ? 'Şirket Bilgileri' : 'Fatura Bilgileri'}` : 'Şirket Listesi';
  }

  // ---------------------------------------------------------------- tablo satırları (kopyalama için)
  function blokSatirlari(b) {
    const l = [{ tur: 'unvan', h: [b.s.kisa] }];
    if (b.s.ad && b.s.ad !== b.s.kisa) l.push({ tur: 'alt', h: [b.s.ad] });
    for (const [a, v] of b.bilgi) l.push({ tur: 'bilgi', h: [a, v] });
    if (b.ibanlar.length) l.push({ tur: 'ibanbas', h: ['Banka', 'Döviz', 'IBAN'] }, ...b.ibanlar.map((x) => ({ tur: 'iban', h: [bankaYazi(x), x.doviz, x.iban] })));
    return l;
  }
  const iletisimSatiri = (i) => ({ tur: 'iletisim', h: ['İletişim', iletisimYazi(i)] });
  const ibanTabloSatiri = (b, x) => ({ tur: 'iban4', h: [b.s.kisa, bankaYazi(x), x.doviz, x.iban] });
  function satirlar(m) {
    if (durum.gorunum === 'iban') return [{ tur: 'bas4', h: ['Şirket', 'Banka', 'Döviz', 'IBAN'] }, ...m.bloklar.flatMap((b) => b.ibanlar.map((x) => ibanTabloSatiri(b, x)))];
    const l = [];
    m.bloklar.forEach((b, i) => { if (i) l.push({ tur: 'bos', h: [] }); l.push(...blokSatirlari(b)); });
    if (m.iletisim) l.push({ tur: 'bos', h: [] }, iletisimSatiri(m.iletisim));
    return l;
  }
  const duzTablo = (l) => l.map((r) => r.h.map(tekSatir).join('\t')).join('\n');
  const kacis = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/\r?\n/g, '<br>');
  /* Excel'e yapışınca numaralar bozulmasın diye bütün hücreler yazı biçiminde */
  const hHucre = (v, zemin, stil = '', ek = '') => `<td${ek}${zemin ? ` bgcolor="${zemin}"` : ''} style="border:1px solid #d9cce6;padding:5px 9px;vertical-align:top;mso-number-format:'\\@';${zemin ? `background-color:${zemin};` : ''}${stil}">${kacis(v)}</td>`;
  function htmlTablo(l) {
    const govde = l.map((r) => {
      const [a, b, c, d] = r.h;
      if (r.tur === 'unvan') return `<tr>${hHucre(a, '#4a2d5e', 'color:#ffffff;font-weight:bold;font-size:14pt;', ' colspan="3"')}</tr>`;
      if (r.tur === 'alt') return `<tr>${hHucre(a, '#66427e', 'color:#f1e6fb;', ' colspan="3"')}</tr>`;
      if (r.tur === 'bilgi') return `<tr>${hHucre(a, '#f5eefa', 'color:#4a2d5e;font-weight:bold;')}${hHucre(b, '', '', ' colspan="2"')}</tr>`;
      if (r.tur === 'iletisim') return `<tr>${hHucre(a, '#f5eefa', 'color:#4a2d5e;font-weight:bold;')}${hHucre(b, '', 'color:#66427e;font-style:italic;', ' colspan="2"')}</tr>`;
      if (r.tur === 'ibanbas') return `<tr>${r.h.map((v) => hHucre(v, '#4f8fa3', 'color:#ffffff;font-weight:bold;')).join('')}</tr>`;
      if (r.tur === 'iban') return `<tr>${hHucre(a)}${hHucre(b, '', 'text-align:center;')}${hHucre(c, '', 'font-family:Consolas,monospace;font-weight:bold;')}</tr>`;
      if (r.tur === 'bas4') return `<tr>${r.h.map((v) => hHucre(v, '#4a2d5e', 'color:#ffffff;font-weight:bold;')).join('')}</tr>`;
      if (r.tur === 'iban4') return `<tr>${hHucre(a, '#f5eefa', 'color:#4a2d5e;font-weight:bold;')}${hHucre(b)}${hHucre(c, '', 'text-align:center;')}${hHucre(d, '', 'font-family:Consolas,monospace;font-weight:bold;')}</tr>`;
      return '<tr><td colspan="3" style="border:0;height:12px">&nbsp;</td></tr>';
    }).join('');
    return `<meta charset="utf-8"><table cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-family:Calibri,Arial,sans-serif;font-size:11pt;color:#24221d">${govde}</table><br>`;
  }
  /* biçimli (HTML) ve sekmeyle ayrılmış yazı birlikte; olmazsa yalnız yazı */
  function tabloKopyala(l, ad) {
    const html = htmlTablo(l), yazi = duzTablo(l);
    Promise.resolve(k.zenginKopyala(html, yazi)).then((tamam) => {
      if (tamam) k.bildir(`${ad} kopyalandı: Excel’e ya da e-postaya yapıştır`);
      else k.kopyala(yazi, ad);
    });
  }

  // ---------------------------------------------------------------- ekrandaki Excel görünümü
  function secili(hedef) {
    $('xl-sayfa').querySelectorAll('.xl-secili').forEach((x) => x.classList.remove('xl-secili'));
    hedef.classList.add('xl-secili');
  }
  function hucreDugmesi(yazi, deger, ad, sinif) {
    const td = el('td', sinif || '');
    const b = dugme('xl-h', `${ad} kopyala`, () => { secili(td); k.kopyala(deger, ad); });
    b.textContent = yazi;
    td.appendChild(b);
    return td;
  }
  let sira = 0;
  function satirNo(tr, kopyalanan) {
    const th = el('th', 'xl-no');
    const n = ++sira;
    if (!kopyalanan) th.textContent = n;
    else { const b = dugme('xl-no-b', `${n}. satırı kopyala`, () => { secili(tr); k.kopyala(duzTablo([kopyalanan]), 'Satır'); }); b.textContent = n; th.appendChild(b); }
    tr.appendChild(th);
  }
  function satirEkle(govde, sinif, hucreler, kopyalanan) {
    const tr = el('tr', sinif || '');
    satirNo(tr, kopyalanan);
    tr.append(...hucreler);
    govde.appendChild(tr);
    return tr;
  }
  const sabitHucre = (yazi, sinif, genislik) => { const td = el('td', sinif || '', yazi); if (genislik) td.colSpan = genislik; return td; };
  function tabloKur(sutunlar, sinif) {
    const t = el('table', 'xl-tablo ' + sinif);
    const cg = el('colgroup');
    cg.appendChild(el('col', 'xl-c-no'));
    for (const c of sutunlar) cg.appendChild(el('col', c));
    const bas = el('thead'), tr = el('tr');
    tr.appendChild(el('th', 'xl-kose'));
    sutunlar.forEach((_, i) => tr.appendChild(el('th', '', 'ABCD'[i])));
    bas.appendChild(tr);
    const govde = el('tbody');
    t.append(cg, bas, govde);
    return [t, govde];
  }
  function baslikSatiri(govde, b) {
    const tr = el('tr', 'xl-unvan');
    satirNo(tr, null);
    const td = el('td'); td.colSpan = 3;
    const kap = el('div', 'xl-bas');
    const mono = el('span', 'xl-mono', b.s.kisaltma); mono.dataset.renk = String(b.s.renk);
    const ad = el('span', 'xl-ad');
    ad.appendChild(el('b', '', b.s.kisa));
    if (b.s.ad && b.s.ad !== b.s.kisa) ad.appendChild(el('small', '', b.s.ad));
    const kopya = dugme('xl-bas-d', `${b.s.kisa} tablosunu kopyala`, () => tabloKopyala([...blokSatirlari(b), ...(durum.iletisim && k.iletisim() ? [iletisimSatiri(k.iletisim())] : [])], b.s.kisa));
    kopya.appendChild(simge('copy'));
    const wa = dugme('xl-bas-d wa', `${b.s.kisa} bilgilerini WhatsApp ile gönder`, () => k.whatsapp(k.yazi(secenek([b.s.id]))));
    wa.appendChild(simge('chat'));
    kap.append(mono, ad, kopya, wa);
    td.appendChild(kap);
    tr.appendChild(td);
    govde.appendChild(tr);
  }
  function blokTablosu(m) {
    const [t, govde] = tabloKur(['xl-c-a', 'xl-c-b', 'xl-c-c'], 'bloklu');
    for (const b of m.bloklar) {
      baslikSatiri(govde, b);
      for (const [a, v] of b.bilgi) {
        const deger = hucreDugmesi(v, v, a); deger.colSpan = 2;
        satirEkle(govde, 'xl-bilgi', [hucreDugmesi(a, v, a, 'xl-etiket'), deger], { tur: 'bilgi', h: [a, v] });
      }
      if (b.ibanlar.length) {
        satirEkle(govde, 'xl-iban-bas', ['Banka', 'Döviz', 'IBAN'].map((y) => sabitHucre(y, y === 'Döviz' ? 'xl-orta' : '')));
        for (const x of b.ibanlar) {
          satirEkle(govde, 'xl-iban', [
            hucreDugmesi(bankaYazi(x) || '—', bankaYazi(x), 'Banka'),
            hucreDugmesi(x.doviz || '—', x.doviz, 'Para birimi', 'xl-orta'),
            hucreDugmesi(x.iban, bosluksuz(x.iban), 'IBAN', 'xl-iban-no'),
          ], { tur: 'iban', h: [bankaYazi(x), x.doviz, x.iban] });
        }
      }
      satirEkle(govde, 'xl-bos', [sabitHucre('', '', 3)]);
    }
    if (m.iletisim) {
      const yazi = iletisimYazi(m.iletisim);
      const deger = hucreDugmesi(yazi, yazi, 'İletişim'); deger.colSpan = 2;
      satirEkle(govde, 'xl-iletisim', [hucreDugmesi(`İletişim`, yazi, 'İletişim', 'xl-etiket'), deger], iletisimSatiri(m.iletisim));
    }
    return t;
  }
  function ibanTablosu(m) {
    const [t, govde] = tabloKur(['xl-c-s', 'xl-c-bn', 'xl-c-d', 'xl-c-i'], 'ibanli');
    satirEkle(govde, 'xl-tablo-bas', ['Şirket', 'Banka', 'Döviz', 'IBAN'].map((y) => sabitHucre(y, y === 'Döviz' ? 'xl-orta' : '')));
    for (const b of m.bloklar) {
      b.ibanlar.forEach((x, i) => {
        const hucreler = [];
        if (!i) {
          const s = el('td', 'xl-sirket'); s.rowSpan = b.ibanlar.length; s.dataset.renk = String(b.s.renk);
          const d = dugme('xl-sirket-b', `${b.s.kisa} IBAN’larını kopyala`, () => tabloKopyala([{ tur: 'bas4', h: ['Şirket', 'Banka', 'Döviz', 'IBAN'] }, ...b.ibanlar.map((y) => ibanTabloSatiri(b, y))], `${b.s.kisa} IBAN’ları`));
          const mono = el('span', 'xl-mono', b.s.kisaltma); mono.dataset.renk = String(b.s.renk);
          d.append(mono, el('b', '', b.s.kisa), simge('copy'));
          s.appendChild(d);
          hucreler.push(s);
        }
        hucreler.push(
          hucreDugmesi(bankaYazi(x) || '—', bankaYazi(x), 'Banka'),
          hucreDugmesi(x.doviz || '—', x.doviz, 'Para birimi', 'xl-orta'),
          hucreDugmesi(x.iban, bosluksuz(x.iban), 'IBAN', 'xl-iban-no'));
        satirEkle(govde, 'xl-iban', hucreler, ibanTabloSatiri(b, x));
      });
    }
    return t;
  }
  function cip(yazi, acik, fn, renk) {
    const b = dugme('xl-cip' + (acik ? ' on' : ''), null, fn);
    b.setAttribute('aria-pressed', String(acik));
    if (renk != null) { const n = el('span', 'xl-nokta'); n.dataset.renk = String(renk); b.appendChild(n); }
    b.appendChild(el('span', '', yazi));
    return b;
  }
  function ciz() {
    if (!k || !k.acik()) return;
    const m = model();
    $('xl-gorunum').querySelectorAll('button[data-v]').forEach((b) => { const v = b.dataset.v === durum.gorunum; b.classList.toggle('on', v); b.setAttribute('aria-selected', String(v)); });
    const cipler = $('xl-cipler'), kayma = cipler.scrollLeft;
    cipler.hidden = m.tumu.length < 2;
    cipler.replaceChildren(
      cip('Tümü', !durum.secili.size, () => { durum.secili.clear(); ciz(); }),
      ...m.tumu.map((s) => cip(s.kisa, durum.secili.has(s.id), () => { if (durum.secili.has(s.id)) durum.secili.delete(s.id); else durum.secili.add(s.id); ciz(); }, s.renk)));
    cipler.scrollLeft = kayma;
    $('xl-ekler').hidden = durum.gorunum === 'iban';
    $('xl-iban').checked = durum.iban;
    $('xl-iletisim').checked = durum.iletisim;
    $('xl-iletisim-wrap').hidden = !k.iletisim();
    sira = 0;
    const sayfa = $('xl-sayfa');
    if (m.bloklar.length) sayfa.replaceChildren(durum.gorunum === 'iban' ? ibanTablosu(m) : blokTablosu(m));
    else sayfa.replaceChildren(el('p', 'xl-bos-yazi', durum.gorunum === 'iban' ? 'Seçili şirketlerde IBAN yok.' : 'Gösterilecek bilgi yok.'));
    const n = m.bloklar.reduce((t, b) => t + b.ibanlar.length, 0);
    const say = $('xl-say');
    say.replaceChildren(el('span', '', m.bloklar.length ? `${m.bloklar.length} şirket · ${n} IBAN${durum.hesaplar ? ' (yalnız işaretlediklerin)' : ''}` : ''));
    if (durum.hesaplar) { const b = dugme('xl-hepsi', null, () => { durum.hesaplar = null; ciz(); }); b.textContent = 'Bütün hesaplar'; say.appendChild(b); }
    for (const id of ['xl-kopyala', 'xl-indir', 'xl-paylas', 'xl-wa', 'xl-eposta']) $(id).disabled = !m.bloklar.length;
  }
  const secenek = (idler) => ({ idler, gorunum: durum.gorunum, iban: durum.iban, iletisim: durum.iletisim, hesaplar: durum.hesaplar });
  const secenekler = (m) => secenek(m.bloklar.map((b) => b.s.id));

  // ---------------------------------------------------------------- .xlsx dosyası
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let i = 0; i < 8; i++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zip(parcalar) { // [[ad, metin]]
    const enc = new TextEncoder(), d = new Date();
    const saat = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const tarih = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    const govde = [], merkez = [];
    let konum = 0;
    for (const [ad, metin] of parcalar) {
      const n = enc.encode(ad), b = enc.encode(metin), c = crc32(b);
      const y = new DataView(new ArrayBuffer(30));
      y.setUint32(0, 0x04034b50, true); y.setUint16(4, 20, true); y.setUint16(6, 0x0800, true);
      y.setUint16(10, saat, true); y.setUint16(12, tarih, true); y.setUint32(14, c, true);
      y.setUint32(18, b.length, true); y.setUint32(22, b.length, true); y.setUint16(26, n.length, true);
      const m = new DataView(new ArrayBuffer(46));
      m.setUint32(0, 0x02014b50, true); m.setUint16(4, 20, true); m.setUint16(6, 20, true); m.setUint16(8, 0x0800, true);
      m.setUint16(12, saat, true); m.setUint16(14, tarih, true); m.setUint32(16, c, true);
      m.setUint32(20, b.length, true); m.setUint32(24, b.length, true); m.setUint16(28, n.length, true); m.setUint32(42, konum, true);
      govde.push(new Uint8Array(y.buffer), n, b);
      merkez.push(new Uint8Array(m.buffer), n);
      konum += 30 + n.length + b.length;
    }
    const merkezBoy = merkez.reduce((t, x) => t + x.length, 0), s = new DataView(new ArrayBuffer(22));
    s.setUint32(0, 0x06054b50, true); s.setUint16(8, parcalar.length, true); s.setUint16(10, parcalar.length, true); s.setUint32(12, merkezBoy, true); s.setUint32(16, konum, true);
    const hepsi = [...govde, ...merkez, new Uint8Array(s.buffer)];
    const out = new Uint8Array(hepsi.reduce((t, x) => t + x.length, 0));
    let p = 0;
    for (const x of hepsi) { out.set(x, p); p += x.length; }
    return out;
  }
  const xk = (v) => String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const NSR = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const XLSX_TUR = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  /* biçimler: [yazı tipi, dolgu, kenarlık, hizalama] ; 49 = yazı biçimi (numaralar bozulmaz) */
  function bicimler() {
    const yazi = (sz, renk, ek = '', ad = 'Calibri') => `<font>${ek}<sz val="${sz}"/><color rgb="FF${renk}"/><name val="${ad}"/></font>`;
    const yazilar = [yazi(11, '24221D'), yazi(14, 'FFFFFF', '<b/>'), yazi(10, 'F1E6FB'), yazi(10, '4A2D5E', '<b/>'), yazi(11, '24221D'), yazi(11, 'FFFFFF', '<b/>'),
      yazi(11, '24221D', '<b/>', 'Consolas'), yazi(10, '66427E', '<i/>'), yazi(17, '4A2D5E', '<b/>'), yazi(9, '86769A'), yazi(11, '4A2D5E', '<b/>')];
    const dolu = (r) => `<fill><patternFill patternType="solid"><fgColor rgb="FF${r}"/><bgColor indexed="64"/></patternFill></fill>`;
    const dolgular = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>', ...['4A2D5E', '66427E', 'F5EEFA', '4F8FA3', '72AEC0', 'FFCC00', 'F07E00'].map(dolu)];
    const ince = (t) => `<${t} style="thin"><color rgb="FFD9CCE6"/></${t}>`;
    const kenarlar = ['<border><left/><right/><top/><bottom/><diagonal/></border>', `<border>${ince('left')}${ince('right')}${ince('top')}${ince('bottom')}<diagonal/></border>`];
    const xf = (f, d, b, hiza, num = 0) => `<xf numFmtId="${num}" fontId="${f}" fillId="${d}" borderId="${b}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment ${hiza}/></xf>`;
    const UST = 'vertical="top" wrapText="1"', ORTA = 'horizontal="left" vertical="center" indent="1"';
    /* sıra no: 0 olağan, 1 şirket adı, 2 unvan, 3 etiket, 4 değer, 5 IBAN başlığı, 6–8 renk şeridi, 9 döviz,
       10 IBAN, 11 iletişim, 12 liste adı, 13 tarih, 14 liste başlığı, 15 listede şirket */
    const xfler = [
      xf(0, 0, 0, 'vertical="bottom"'), xf(1, 2, 0, ORTA), xf(2, 3, 0, 'horizontal="left" vertical="center" wrapText="1" indent="1"'), xf(3, 4, 1, UST, 49), xf(4, 0, 1, UST, 49), xf(5, 5, 1, 'vertical="center"'),
      xf(0, 6, 0, ORTA), xf(0, 7, 0, ORTA), xf(0, 8, 0, ORTA), xf(4, 0, 1, 'horizontal="center" vertical="top"', 49), xf(6, 0, 1, 'vertical="top"', 49), xf(7, 0, 1, UST, 49),
      xf(8, 0, 0, 'vertical="center"'), xf(9, 0, 0, 'vertical="top"'), xf(5, 2, 1, 'vertical="center"'), xf(10, 4, 1, UST, 49),
    ];
    const liste = (ad, l) => `<${ad} count="${l.length}">${l.join('')}</${ad}>`;
    return `${XML}<styleSheet xmlns="${NS}">${liste('fonts', yazilar)}${liste('fills', dolgular)}${liste('borders', kenarlar)}<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>${liste('cellXfs', xfler)}<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  }
  function sayfaKur() {
    const l = [], birlesik = [];
    let n = 0;
    return {
      /* hücreler: [[sütun, değer, biçim]] */
      ekle(hucreler, boy) {
        n++;
        l.push(`<row r="${n}"${boy ? ` ht="${boy}" customHeight="1"` : ''}>${hucreler.map(([s, v, b]) => (v === '' || v == null ? `<c r="${s}${n}" s="${b}"/>` : `<c r="${s}${n}" s="${b}" t="inlineStr"><is><t xml:space="preserve">${xk(v)}</t></is></c>`)).join('')}</row>`);
        return n;
      },
      birlestir(ilk, son) { birlesik.push(`${ilk}${n}:${son}${n}`); },
      son: () => n,
      xml(genislik, { izgara = true, dondur = false, filtre = '' } = {}) {
        return `${XML}<worksheet xmlns="${NS}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"${izgara ? '' : ' showGridLines="0"'}>${dondur ? '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' : ''}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${genislik.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${l.join('')}</sheetData>${filtre ? `<autoFilter ref="${filtre}"/>` : ''}${birlesik.length ? `<mergeCells count="${birlesik.length}">${birlesik.map((r) => `<mergeCell ref="${r}"/>`).join('')}</mergeCells>` : ''}<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="portrait" fitToHeight="0"/></worksheet>`;
      },
    };
  }
  /* birleştirilmiş hücre kendiliğinden yükselmez: satır boyu yazının uzunluğundan hesaplanır (0 = olağan) */
  const boy = (v, genislik) => {
    const n = String(v || '').split('\n').reduce((t, p) => t + Math.max(1, Math.ceil(p.length / genislik)), 0);
    return n > 1 ? n * 15 + 4 : 0;
  };
  function blokSayfasi(bloklar, iletisim, baslik) {
    const s = sayfaKur();
    const genis = (v, b, h) => { s.ekle([['A', v, b], ['B', '', b], ['C', '', b]], h); s.birlestir('A', 'C'); };
    if (baslik) {
      genis(baslik, 12, 30);
      genis(`RaDe · ${new Date().toLocaleDateString('tr-TR')}`, 13, 0);
      s.ekle([], 8);
    }
    for (const b of bloklar) {
      genis(b.s.kisa, 1, 26);
      if (b.s.ad && b.s.ad !== b.s.kisa) genis(b.s.ad, 2, boy(b.s.ad, 80) || 18);
      s.ekle([['A', '', 6], ['B', '', 7], ['C', '', 8]], 4);
      for (const [a, v] of b.bilgi) { s.ekle([['A', a, 3], ['B', v, 4], ['C', '', 4]], boy(v, 52)); s.birlestir('B', 'C'); }
      if (b.ibanlar.length) {
        s.ekle([['A', 'Banka', 5], ['B', 'Döviz', 5], ['C', 'IBAN', 5]], 18);
        for (const x of b.ibanlar) s.ekle([['A', bankaYazi(x), 4], ['B', x.doviz, 9], ['C', x.iban, 10]], boy(bankaYazi(x), 24));
      }
      s.ekle([], 12);
    }
    if (iletisim) { const v = iletisimYazi(iletisim); s.ekle([['A', 'İletişim', 3], ['B', v, 11], ['C', '', 11]], boy(v, 56)); s.birlestir('B', 'C'); }
    return s.xml([24, 11, 42], { izgara: false });
  }
  function ibanSayfasi(bloklar) {
    const s = sayfaKur();
    s.ekle(['Şirket', 'Ticari Unvan', 'Banka', 'Şube', 'Para Birimi', 'IBAN'].map((v, i) => ['ABCDEF'[i], v, 14]), 22);
    for (const b of bloklar) {
      for (const x of b.ibanlar) s.ekle([['A', b.s.kisa, 15], ['B', b.s.ad, 4], ['C', x.banka + (x.sahip ? ` (${x.sahip})` : ''), 4], ['D', x.sube, 4], ['E', x.doviz, 9], ['F', x.iban, 10]]);
    }
    return s.xml([20, 44, 24, 18, 12, 36], { dondur: true, filtre: `A1:F${s.son()}` });
  }
  function sayfaAdi(ad, kullanilan) {
    const t = String(ad).replace(/[\\/?*[\]:]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^'+|'+$/g, '').slice(0, 31) || 'Sayfa';
    let aday = t, i = 2;
    while (kullanilan.has(aday.toLocaleLowerCase('tr'))) { const ek = ` (${i++})`; aday = t.slice(0, 31 - ek.length) + ek; }
    kullanilan.add(aday.toLocaleLowerCase('tr'));
    return aday;
  }
  function kitap(sayfalar) { // [[ad, sayfaXml]]
    const tur = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
    const iliski = (id, tip, hedef) => `<Relationship Id="rId${id}" Type="${NSR}/${tip}" Target="${hedef}"/>`;
    const iliskiler = (g) => `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${g}</Relationships>`;
    return zip([
      ['[Content_Types].xml', `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${tur}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${tur}.styles+xml"/>${sayfalar.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${tur}.worksheet+xml"/>`).join('')}</Types>`],
      ['_rels/.rels', iliskiler(iliski(1, 'officeDocument', 'xl/workbook.xml'))],
      ['xl/workbook.xml', `${XML}<workbook xmlns="${NS}" xmlns:r="${NSR}"><sheets>${sayfalar.map(([ad], i) => `<sheet name="${xk(ad)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
      ['xl/_rels/workbook.xml.rels', iliskiler(sayfalar.map((_, i) => iliski(i + 1, 'worksheet', `worksheets/sheet${i + 1}.xml`)).join('') + iliski(sayfalar.length + 1, 'styles', 'styles.xml'))],
      ['xl/styles.xml', bicimler()],
      ...sayfalar.map(([, x], i) => [`xl/worksheets/sheet${i + 1}.xml`, x]),
    ]);
  }
  /* kitapta: bütün şirketler alt alta, süzülebilen IBAN listesi ve (birden çoksa) her şirkete ayrı sayfa */
  function excelDosyasi(m) {
    const kullanilan = new Set(), sayfalar = [];
    if (durum.gorunum === 'iban') sayfalar.push([sayfaAdi('IBAN Listesi', kullanilan), ibanSayfasi(m.bloklar)]);
    else {
      const tek = m.bloklar.length === 1;
      sayfalar.push([sayfaAdi(tek ? m.bloklar[0].s.kisa : 'Tüm Şirketler', kullanilan), blokSayfasi(m.bloklar, m.iletisim, tek ? '' : 'Şirket Listesi')]);
      if (m.bloklar.some((b) => b.ibanlar.length)) sayfalar.push([sayfaAdi('IBAN Listesi', kullanilan), ibanSayfasi(m.bloklar)]);
      if (!tek) for (const b of m.bloklar) sayfalar.push([sayfaAdi(b.s.kisa, kullanilan), blokSayfasi([b], m.iletisim, '')]);
    }
    const g = new Date(), iki = (n) => String(n).padStart(2, '0');
    const ad = `${konu(m)} ${g.getFullYear()}-${iki(g.getMonth() + 1)}-${iki(g.getDate())}`.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90);
    return new File([kitap(sayfalar)], `${ad}.xlsx`, { type: XLSX_TUR });
  }

  // ---------------------------------------------------------------- alt düğmeler
  const dolu = () => { if (!k || !k.acik()) return null; const m = model(); return m.bloklar.length ? m : null; };
  function kopyala() { const m = dolu(); if (m) tabloKopyala(satirlar(m), konu(m)); }
  function indir() {
    const m = dolu();
    if (!m) return;
    const f = excelDosyasi(m);
    window.AnahtarPost.indir(f);
    k.bildir(`Excel indirildi: ${f.name}`, 5000);
  }
  function paylas() {
    const m = dolu();
    if (!m) return;
    const f = excelDosyasi(m);
    let olur = false;
    try { olur = typeof navigator.share === 'function' && !!navigator.canShare && navigator.canShare({ files: [f] }); } catch { /* yok say */ }
    if (!olur) { window.AnahtarPost.indir(f); k.bildir('Bu cihaz Excel dosyasını doğrudan paylaşamıyor: indirildi. Sohbete ya da e-postaya ekle.', 7000); return; }
    navigator.share({ files: [f], title: konu(m) }).catch((e) => { if (!e || e.name !== 'AbortError') k.bildir('Paylaşım açılamadı. “Excel indir” ile kaydedip ekle.'); });
  }
  function whatsapp() { const m = dolu(); if (m) k.whatsapp(k.yazi(secenekler(m))); }
  /* bilgisayarda renkli tablo kopyalanıp posta açılır; telefonda posta uygulaması yazıyla açılır */
  function eposta() {
    const m = dolu();
    if (!m) return;
    if (k.dokunmatik()) { k.eposta(konu(m), k.yazi(secenekler(m))); return; }
    const l = satirlar(m), baslik = konu(m);
    Promise.resolve(k.zenginKopyala(htmlTablo(l), duzTablo(l))).then((tamam) => {
      k.postaAc(baslik);
      k.bildir(tamam ? 'Tablo kopyalandı: e-postanın içine tıklayıp Ctrl+V' : 'Kopyalanamadı: “Excel indir” ile dosyayı ekle.', 7000);
    });
  }

  // ---------------------------------------------------------------- pencere
  function ac({ idler = null, gorunum = null, hesap = null } = {}) {
    if (!k || !k.acik()) return;
    const t = tercih();
    durum.gorunum = gorunum || t.gorunum;
    durum.iban = t.iban; durum.iletisim = t.iletisim;
    durum.secili = new Set(idler || []);
    durum.hesaplar = hesap && hesap.size ? new Set(hesap) : null;
    ciz();
    if (!$('dlg-liste').open) $('dlg-liste').showModal();
    $('xl-sayfa').scrollTop = 0;
  }
  function bosalt() {
    durum.secili.clear(); durum.hesaplar = null;
    for (const id of ['xl-sayfa', 'xl-cipler', 'xl-say']) if ($(id)) $(id).replaceChildren();
  }
  const yenile = () => { if (k && $('dlg-liste').open) ciz(); };
  function temizle() { if ($('dlg-liste') && $('dlg-liste').open) $('dlg-liste').close(); bosalt(); }
  function baslat(verilen) {
    if (k) return;
    k = verilen;
    $('xl-gorunum').addEventListener('click', (e) => { const b = e.target.closest('button[data-v]'); if (!b) return; durum.gorunum = b.dataset.v; tercihYaz(); ciz(); $('xl-sayfa').scrollTop = 0; });
    $('xl-iban').addEventListener('change', () => { durum.iban = $('xl-iban').checked; tercihYaz(); ciz(); });
    $('xl-iletisim').addEventListener('change', () => { durum.iletisim = $('xl-iletisim').checked; tercihYaz(); ciz(); });
    $('xl-kopyala').addEventListener('click', kopyala);
    $('xl-indir').addEventListener('click', indir);
    $('xl-paylas').addEventListener('click', paylas);
    $('xl-wa').addEventListener('click', whatsapp);
    $('xl-eposta').addEventListener('click', eposta);
    $('dlg-liste').addEventListener('close', bosalt);
  }
  window.AnahtarListe = Object.freeze({ baslat, ac, yenile, temizle });
})();
