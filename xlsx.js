/* Excel (.xlsx) ve CSV okuyucu. Dış kütüphane yok: .xlsx dosyası, içinde XML dosyaları olan bir ZIP'tir.
   Dosya yalnızca bu cihazda okunur, hiçbir yere gönderilmez.
   Hücre değerleri: yazı (string), sayı (number), tarih ({ d: 'gg.aa.yyyy' }), yüzde ({ p: 0.18 }). */
(() => {
  'use strict';
  const MAX_DOSYA = 10 * 1024 * 1024;   // 10 MB
  const MAX_ACIK = 80 * 1024 * 1024;    // açılınca en çok (aşırı sıkıştırılmış dosyalara karşı)
  const MAX_SATIR = 20000, MAX_SUTUN = 200;

  // ---------------------------------------------------------------- ZIP
  const u16 = (v, p) => v.getUint16(p, true);
  const u32 = (v, p) => v.getUint32(p, true);
  function zipListe(buf) {
    const v = new DataView(buf);
    let son = -1;
    for (let p = buf.byteLength - 22; p >= 0 && p >= buf.byteLength - 22 - 65536; p--) if (u32(v, p) === 0x06054b50) { son = p; break; }
    if (son < 0) throw new Error('Dosya bozuk ya da Excel dosyası değil.');
    const adet = u16(v, son + 10);
    let p = u32(v, son + 16);
    const out = new Map(), dec = new TextDecoder();
    for (let i = 0; i < adet; i++) {
      if (u32(v, p) !== 0x02014b50) throw new Error('Dosya bozuk.');
      const yontem = u16(v, p + 10), boyut = u32(v, p + 20), adUz = u16(v, p + 28), ekUz = u16(v, p + 30), notUz = u16(v, p + 32), konum = u32(v, p + 42);
      out.set(dec.decode(new Uint8Array(buf, p + 46, adUz)), { yontem, boyut, konum });
      p += 46 + adUz + ekUz + notUz;
    }
    return out;
  }
  async function ac(buf, g, butce) {
    const v = new DataView(buf);
    if (u32(v, g.konum) !== 0x04034b50) throw new Error('Dosya bozuk.');
    const bas = g.konum + 30 + u16(v, g.konum + 26) + u16(v, g.konum + 28);
    const sikisik = new Uint8Array(buf, bas, g.boyut);
    if (g.yontem === 0) return sikisik;
    if (g.yontem !== 8 || typeof DecompressionStream !== 'function') throw new Error('Bu Excel dosyası bu cihazda açılamıyor. Cihazı güncelle ya da CSV olarak kaydet.');
    const okur = new Blob([sikisik]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
    const parcalar = [];
    let n = 0;
    for (;;) {
      const { done, value } = await okur.read();
      if (done) break;
      n += value.length;
      butce.kalan -= value.length;
      if (butce.kalan < 0) throw new Error('Dosya açılınca çok büyüyor.');
      parcalar.push(value);
    }
    const hepsi = new Uint8Array(n);
    let k = 0;
    for (const x of parcalar) { hepsi.set(x, k); k += x.length; }
    return hepsi;
  }
  async function xml(buf, liste, ad, butce) {
    const g = liste.get(ad);
    if (!g) return null;
    const doc = new DOMParser().parseFromString(new TextDecoder().decode(await ac(buf, g, butce)), 'application/xml');
    if (doc.getElementsByTagName('parsererror').length) throw new Error('Excel dosyası okunamadı.');
    return doc;
  }
  const hepsi = (n, ad) => (n ? Array.from(n.getElementsByTagNameNS('*', ad)) : []);
  const ilk = (n, ad) => hepsi(n, ad)[0] || null;

  // ---------------------------------------------------------------- biçimler ve tarih
  function bicimTuru(id, kod) {
    if ((id >= 14 && id <= 22) || (id >= 45 && id <= 47)) return 'tarih';
    if (id === 9 || id === 10) return 'yuzde';
    if (!kod) return '';
    const sade = kod.replace(/"[^"]*"/g, '').replace(/\[[^\]]*\]/g, '').replace(/\\./g, '');
    if (sade.includes('%')) return 'yuzde';
    return /[dy]/i.test(sade) || (/m/i.test(sade) && !/[#0]/.test(sade)) ? 'tarih' : '';
  }
  const iki = (n) => String(n).padStart(2, '0');
  function seriTarih(seri, y1904) {
    const t = new Date(Math.round((seri - 25569 + (y1904 ? 1462 : 0)) * 86400000));
    if (seri < 1) return `${iki(t.getUTCHours())}:${iki(t.getUTCMinutes())}`;
    return `${iki(t.getUTCDate())}.${iki(t.getUTCMonth() + 1)}.${t.getUTCFullYear()}`;
  }
  const sutunNo = (ref) => {
    let n = 0;
    for (const c of ref) { const k = c.charCodeAt(0) - 64; if (k < 1 || k > 26) break; n = n * 26 + k; }
    return n - 1;
  };

  // ---------------------------------------------------------------- .xlsx
  async function xlsxOku(buf) {
    const liste = zipListe(buf), butce = { kalan: MAX_ACIK };
    const kitap = await xml(buf, liste, 'xl/workbook.xml', butce);
    if (!kitap) throw new Error('Bu dosya bir Excel çalışma kitabı değil.');
    const y1904 = /^(1|true)$/.test((ilk(kitap, 'workbookPr') || { getAttribute: () => '' }).getAttribute('date1904') || '');
    const baglar = new Map(hepsi(await xml(buf, liste, 'xl/_rels/workbook.xml.rels', butce), 'Relationship').map((r) => [r.getAttribute('Id'), r.getAttribute('Target')]));
    const ortak = hepsi(await xml(buf, liste, 'xl/sharedStrings.xml', butce), 'si')
      .map((si) => hepsi(si, 't').filter((t) => t.parentNode.localName !== 'rPh').map((t) => t.textContent).join(''));
    const stil = await xml(buf, liste, 'xl/styles.xml', butce);
    const ozel = new Map(hepsi(stil, 'numFmt').map((f) => [Number(f.getAttribute('numFmtId')), f.getAttribute('formatCode')]));
    const xfs = stil && ilk(stil, 'cellXfs') ? hepsi(ilk(stil, 'cellXfs'), 'xf').map((x) => { const id = Number(x.getAttribute('numFmtId') || 0); return bicimTuru(id, ozel.get(id)); }) : [];

    const sayfalar = [];
    for (const s of hepsi(kitap, 'sheet')) {
      if (/hidden/i.test(s.getAttribute('state') || '')) continue;
      const rid = s.getAttribute('r:id') || s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
      let yol = baglar.get(rid) || '';
      yol = yol.startsWith('/') ? yol.slice(1) : 'xl/' + yol;
      const doc = await xml(buf, liste, yol, butce);
      if (!doc) continue;
      const satirlar = [];
      for (const row of hepsi(doc, 'row')) {
        const hucreler = [];
        let sira = 0;
        for (const c of Array.from(row.children).filter((x) => x.localName === 'c')) {
          const ref = c.getAttribute('r');
          const kol = ref ? sutunNo(ref) : sira;
          sira = kol + 1;
          if (kol < 0 || kol >= MAX_SUTUN) continue;
          const tur = c.getAttribute('t') || 'n';
          let deger = '';
          if (tur === 'inlineStr') deger = hepsi(c, 't').map((t) => t.textContent).join('');
          else {
            const v = Array.from(c.children).find((x) => x.localName === 'v');
            if (!v) continue;
            const ham = v.textContent;
            if (tur === 's') deger = ortak[Number(ham)] || '';
            else if (tur === 'str') deger = ham;
            else if (tur === 'b') deger = ham === '1' ? 'DOĞRU' : 'YANLIŞ';
            else if (tur === 'e') deger = '';
            else if (tur === 'd') deger = { d: ham.slice(0, 10).split('-').reverse().join('.') };
            else {
              const n = Number(ham);
              const bicim = xfs[Number(c.getAttribute('s') || 0)];
              deger = !Number.isFinite(n) ? ham : bicim === 'tarih' && n >= 0 ? { d: seriTarih(n, y1904) } : bicim === 'yuzde' ? { p: n } : n;
            }
          }
          if (typeof deger === 'string') deger = deger.trim();
          while (hucreler.length < kol) hucreler.push('');
          hucreler[kol] = deger;
        }
        if (hucreler.some((x) => x !== '')) satirlar.push(hucreler);
        if (satirlar.length > MAX_SATIR) throw new Error(`Bir sayfada ${MAX_SATIR} satırdan fazlası var. Dosyayı bölüp yükle.`);
      }
      if (satirlar.length) sayfalar.push({ ad: s.getAttribute('name') || `Sayfa ${sayfalar.length + 1}`, satirlar });
    }
    return sayfalar;
  }

  // ---------------------------------------------------------------- CSV (Türkçe Excel ';' ve Windows-1254 de olur)
  function metinCoz(bytes) {
    try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { return new TextDecoder('windows-1254').decode(bytes); }
  }
  function csvHucre(s, ayrac) {
    const t = s.trim();
    if (!t) return '';
    const tarih = t.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/);
    if (tarih) return { d: `${iki(tarih[1])}.${iki(tarih[2])}.${tarih[3]}` };
    // baştaki sıfırlı kodlar ve uzun numaralar (TC, VKN, hesap no) yazı olarak kalır
    if (/^-?0\d/.test(t) || /^\d{10,}$/.test(t)) return t;
    if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t) || /^-?\d+(,\d+)?$/.test(t)) {
      return ayrac === ',' && t.includes(',') ? t : Number(t.replace(/\./g, '').replace(',', '.'));
    }
    if (/^-?\d+\.\d+$/.test(t)) return Number(t);
    return t;
  }
  function csvOku(metin) {
    const temiz = metin.charCodeAt(0) === 0xfeff ? metin.slice(1) : metin;
    const ornek = temiz.split(/\r?\n/).find((l) => l.trim()) || '';
    const ayrac = [';', '\t', ','].map((a) => [a, ornek.split(a).length]).sort((a, b) => b[1] - a[1])[0][0];
    const satirlar = [];
    let satir = [], hucre = '', tirnak = false;
    const bitir = () => { satir.push(csvHucre(hucre, ayrac)); hucre = ''; };
    for (let i = 0; i < temiz.length; i++) {
      const c = temiz[i];
      if (tirnak) {
        if (c === '"') { if (temiz[i + 1] === '"') { hucre += '"'; i++; } else tirnak = false; } else hucre += c;
      } else if (c === '"' && hucre === '') tirnak = true;
      else if (c === ayrac) bitir();
      else if (c === '\n') { bitir(); if (satir.some((x) => x !== '')) satirlar.push(satir.slice(0, MAX_SUTUN)); satir = []; if (satirlar.length > MAX_SATIR) throw new Error(`${MAX_SATIR} satırdan büyük dosya. Bölüp yükle.`); }
      else if (c !== '\r') hucre += c;
    }
    bitir();
    if (satir.some((x) => x !== '')) satirlar.push(satir.slice(0, MAX_SUTUN));
    return satirlar.length ? [{ ad: 'Sayfa 1', satirlar }] : [];
  }

  /** Dosyayı okur: { sayfalar: [{ ad, satirlar }] } */
  async function oku(dosya) {
    if (dosya.size > MAX_DOSYA) throw new Error('Dosya 10 MB’tan büyük. Gereken sayfaları ayrı bir dosyaya kaydet.');
    const buf = await dosya.arrayBuffer();
    const bas = new Uint8Array(buf.slice(0, 4));
    let sayfalar;
    if (bas[0] === 0x50 && bas[1] === 0x4b) sayfalar = await xlsxOku(buf);
    else if (bas[0] === 0xd0 && bas[1] === 0xcf) throw new Error('Eski .xls biçimi okunamıyor. Excel’de “Farklı kaydet → .xlsx” yapıp tekrar yükle.');
    else if (/\.(csv|tsv|txt)$/i.test(dosya.name)) sayfalar = csvOku(metinCoz(new Uint8Array(buf)));
    else throw new Error('Yalnızca .xlsx ya da .csv dosyası yüklenebilir.');
    if (!sayfalar.length) throw new Error('Dosyada veri bulunamadı.');
    return { sayfalar };
  }

  window.AnahtarXlsx = Object.freeze({ oku });
})();
