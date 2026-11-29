/* Anahtar · Kopyalanabilir kartvizit (PDF). Görünen sayfa, paylaşılan renkli görselin aynısıdır; üstündeki görünmez
   yazı katmanı sayesinde karşı taraf istediği bilgiyi seçip kopyalayabilir. Dış kütüphane yoktur; dosya yalnızca
   bu cihazda üretilir. Bu dosyada gerçek bilgi yoktur. */
(() => {
  'use strict';
  const OLCEK = 0.5; // 1080 piksellik görsel → 540 punto genişliğinde sayfa
  /* Helvetica harf genişlikleri (binde birim): görünmez yazının seçim kutusu görseldeki harflerin üstüne otursun */
  const ASCII = [
    278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278,
    556, 556, 556, 556, 556, 556, 556, 556, 556, 556,
    278, 278, 584, 584, 584, 556, 1015,
    667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611,
    278, 278, 278, 469, 556, 333,
    556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500,
    334, 260, 334, 584,
  ];
  const EK = { Ç: 722, ç: 500, Ğ: 778, ğ: 556, İ: 278, ı: 278, Ö: 778, ö: 556, Ş: 667, ş: 500, Ü: 722, ü: 556, Â: 667, â: 556, Î: 278, î: 278, Û: 722, û: 556, '–': 556, '—': 1000, '…': 1000, '’': 222, '‘': 222, '“': 333, '”': 333, '•': 350, '·': 278, '×': 584, '°': 400 };
  const genislik = (h) => { const k = h.codePointAt(0); return k >= 32 && k <= 126 ? ASCII[k - 32] : EK[h] || 556; };

  const hex = (n, w) => n.toString(16).toUpperCase().padStart(w, '0');
  /* Unicode metni UTF-16BE onaltılık yazar (ToUnicode ve başlık için) */
  const utf16 = (s) => Array.from({ length: s.length }, (_, i) => hex(s.charCodeAt(i), 4)).join('');
  const sayi = (n) => String(Math.round(n * 100) / 100);

  function jpegBaytlari(tuval) {
    const veri = atob(tuval.toDataURL('image/jpeg', 0.92).split(',')[1]);
    const b = new Uint8Array(veri.length);
    for (let i = 0; i < veri.length; i++) b[i] = veri.charCodeAt(i);
    return b;
  }

  /* Her farklı harfe bir kod verilir; kopyalamada asıl harf ToUnicode tablosundan okunur */
  function harfTablosu() {
    const kodlar = new Map([[' ', 32]]), harfler = [' '];
    return {
      kod(h) {
        let k = kodlar.get(h);
        if (k === undefined) {
          if (harfler.length >= 224) return 32; // tek baytlık tabloya sığmayan çok seyrek harfler boşluk olur
          k = 32 + harfler.length;
          kodlar.set(h, k);
          harfler.push(h);
        }
        return k;
      },
      harfler,
    };
  }

  /** tuvaller: post.js görselleri (her biri bir sayfa). Dosyayı hemen üretir (paylaşım dokunuşla aynı anda açılır). */
  function pdfBaytlari(tuvaller, baslik) {
    const tablo = harfTablosu();
    const sayfalar = tuvaller.map((t) => {
      const W = t.width * OLCEK, H = t.height * OLCEK;
      const satirlar = [`q ${sayi(W)} 0 0 ${sayi(H)} 0 0 cm /Gorsel Do Q`, 'BT 3 Tr']; // 3 Tr: yazı görünmez ama seçilir
      for (const y of t.yazilar || []) {
        const harfler = Array.from(y.metin.replace(/\s+/g, ' '));
        if (!harfler.length) continue;
        const boy = y.boy * OLCEK;
        const dogal = harfler.reduce((a, h) => a + genislik(h), 0) * boy / 1000;
        const esneme = dogal > 0 ? Math.max(20, Math.min(300, (y.w * OLCEK / dogal) * 100)) : 100;
        satirlar.push(`/F1 ${sayi(boy)} Tf ${sayi(esneme)} Tz 1 0 0 1 ${sayi(y.x * OLCEK)} ${sayi(H - y.y * OLCEK)} Tm <${harfler.map((h) => hex(tablo.kod(h), 2)).join('')}> Tj`);
      }
      satirlar.push('ET');
      return { W, H, pw: t.width, ph: t.height, jpeg: jpegBaytlari(t), icerik: satirlar.join('\n') };
    });

    const harfler = tablo.harfler, son = 31 + harfler.length;
    const eslemeler = harfler.map((h, i) => `<${hex(32 + i, 2)}> <${utf16(h)}>`);
    const bloklar = [];
    for (let i = 0; i < eslemeler.length; i += 100) { const b = eslemeler.slice(i, i + 100); bloklar.push(`${b.length} beginbfchar\n${b.join('\n')}\nendbfchar`); }
    const cmap = `/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<00> <FF>\nendcodespacerange\n${bloklar.join('\n')}\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`;

    /* 1 katalog, 2 sayfa listesi, 3 yazı tipi, 4 harf tablosu, 5 bilgi; sonra her sayfa için sayfa + görsel + içerik */
    const nesneler = [];
    const sayfaNo = (i) => 6 + i * 3;
    nesneler[1] = ['<< /Type /Catalog /Pages 2 0 R >>'];
    nesneler[2] = [`<< /Type /Pages /Count ${sayfalar.length} /Kids [${sayfalar.map((_, i) => `${sayfaNo(i)} 0 R`).join(' ')}] >>`];
    nesneler[3] = [`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /FirstChar 32 /LastChar ${son} /Widths [${harfler.map(genislik).join(' ')}] /Encoding << /Type /Encoding /BaseEncoding /WinAnsiEncoding /Differences [32 ${harfler.map((h) => `/uni${hex(h.codePointAt(0), 4)}`).join(' ')}] >> /ToUnicode 4 0 R >>`];
    const enc = new TextEncoder();
    const akis = (sozluk, veri) => [`<< ${sozluk} /Length ${veri.length} >>\nstream\n`, veri, '\nendstream'];
    nesneler[4] = akis('', enc.encode(cmap));
    nesneler[5] = [`<< /Title <FEFF${utf16(String(baslik || 'Kartvizit'))}> /Producer (Anahtar) >>`];
    sayfalar.forEach((s, i) => {
      const n = sayfaNo(i);
      nesneler[n] = [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${sayi(s.W)} ${sayi(s.H)}] /Resources << /XObject << /Gorsel ${n + 1} 0 R >> /Font << /F1 3 0 R >> >> /Contents ${n + 2} 0 R >>`];
      nesneler[n + 1] = akis(`/Type /XObject /Subtype /Image /Width ${s.pw} /Height ${s.ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, s.jpeg);
      nesneler[n + 2] = akis('', enc.encode(s.icerik));
    });

    const parcalar = [], konumlar = [];
    let uzunluk = 0;
    const ekle = (p) => { const b = typeof p === 'string' ? enc.encode(p) : p; parcalar.push(b); uzunluk += b.length; };
    ekle('%PDF-1.6\n');
    ekle(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a])); // ikili veri olduğunu belirten yorum satırı
    for (let n = 1; n < nesneler.length; n++) {
      konumlar[n] = uzunluk;
      ekle(`${n} 0 obj\n`);
      for (const p of nesneler[n]) ekle(p);
      ekle('\nendobj\n');
    }
    const xref = uzunluk;
    ekle(`xref\n0 ${nesneler.length}\n0000000000 65535 f \n${konumlar.slice(1).map((k) => `${String(k).padStart(10, '0')} 00000 n \n`).join('')}`);
    ekle(`trailer\n<< /Size ${nesneler.length} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${xref}\n%%EOF\n`);

    const bayt = new Uint8Array(uzunluk);
    let k = 0;
    for (const p of parcalar) { bayt.set(p, k); k += p.length; }
    return bayt;
  }

  /* dosya adı karşı tarafta görünür: Türkçe harfler kalır, dosya adında olmayan işaretler çıkar */
  const dosyaAdi = (s) => String(s || '').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Kartvizit';
  const dosya = (tuvaller, ad, baslik) => new File([pdfBaytlari(tuvaller, baslik || ad)], `${dosyaAdi(ad)}.pdf`, { type: 'application/pdf' });

  window.AnahtarPdf = Object.freeze({ dosya });
})();
