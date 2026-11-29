/* Anahtar · Kurumsal künye görselleri (PNG) ve e-postaya yapışan yazı hâli. Çizilen yazıların yerleri de saklanır;
   pdf.js bunlarla yazısı kopyalanabilen PDF üretir. Her şey yalnızca bu cihazda hazırlanır; sen paylaşmadıkça
   hiçbir yere gönderilmez. Bu dosyada gerçek bilgi yoktur. */
(() => {
  'use strict';
  const W = 1080;
  const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  const SERIF = '"Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif';
  const MONO = 'ui-monospace, "SF Mono", Menlo, "Cascadia Mono", Consolas, monospace';
  /* kurumsal renkler: lacivert, altın, beyaz */
  const K = {
    zemin: '#ffffff', beyaz: '#ffffff', lacivert: '#142443', lacivert2: '#223759', altin: '#c4a05a', altinAcik: '#ead9ae',
    altinKoyu: '#8a6a2c', yazi: '#1a2236', soluk: '#69738a', cizgi: '#e3e6ee',
  };
  const KENAR = 72;                          // sol ve sağ boşluk
  const ETIKET_GEN = 290;                    // soldaki etiket sütunu
  const DEGER_X = KENAR + ETIKET_GEN + 28;   // sağdaki değer sütunu
  const DEGER_GEN = W - KENAR - DEGER_X;
  const ETIKET_FONT = `700 20px ${SANS}`;
  /* index.html'deki çizgi simgeleriyle aynı (24x24) */
  const SIMGE = {
    phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',
    mail: 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 7l9 6 9-6',
  };
  const buyuk = (s) => String(s || '').toLocaleUpperCase('tr');
  const basHarfler = (ad) => String(ad || '').trim().split(/\s+/).filter(Boolean).map((s) => s[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join('').toLocaleUpperCase('tr');
  /* şirket kutusundaki iki harf (listedeki kutuyla aynı) */
  const kisaltma = (s) => { const k = String(s || '').trim().split(/\s+/); return buyuk(k.length > 1 ? k[0][0] + k[1][0] : (k[0] || '?').slice(0, 2)); };

  // ---------------------------------------------------------------- görselde, PDF'te ve e-postada aynı satırlar
  const dolu = (satirlar) => satirlar.filter((s) => s && s.deger);
  const bankaSatirlari = (ibanlar) => ibanlar.map((x) => ({ etiket: [x.banka, x.doviz].filter(Boolean).join(' · ') || 'IBAN', deger: x.iban, mono: true }));
  const kisiSatirlari = (a, ek, ibanlar) => [
    { etiket: 'Cep Telefonu', deger: a.tel }, { etiket: 'E-posta', deger: a.eposta }, { etiket: 'Adres', deger: a.adres }, { etiket: 'Web', deger: a.web },
    ...ibanlar.map((x) => ({ etiket: `IBAN${x.banka ? ' · ' + x.banka : ''}${x.doviz ? ' (' + x.doviz + ')' : ''}`, deger: x.iban, mono: true })),
    ...ek.map(([k, v]) => ({ etiket: k, deger: v })),
  ];
  /* bölümler [başlık ya da '', satırlar]; boş olan çizilmez. 'kisa' dışarıya giden künye, 'tam' bütün bilgiler */
  function sirketBolumleri(a, ek, ibanlar, bicim) {
    if (bicim === 'kisa') {
      return [['', [
        { etiket: 'Vergi Dairesi', deger: a.vd }, { etiket: 'Vergi No', deger: a.vno, mono: true, buyuk: true },
        { etiket: 'Adres', deger: a.adres }, { etiket: 'Telefon', deger: a.tel }, { etiket: 'Web', deger: a.web },
      ]], ['Banka Hesapları', bankaSatirlari(ibanlar)]];
    }
    const fAdres = a.f_adres && a.f_adres !== a.adres;
    return [
      ['Fatura Bilgileri', [
        a.f_unvan && a.f_unvan !== a.ad ? { etiket: 'Fatura Unvanı', deger: a.f_unvan } : null,
        { etiket: 'Vergi Dairesi', deger: a.vd }, { etiket: 'Vergi Dairesi Kodu', deger: a.vkod, mono: true },
        { etiket: 'Vergi No', deger: a.vno, mono: true, buyuk: true },
        { etiket: fAdres ? 'Fatura Adresi' : 'Adres', deger: fAdres ? a.f_adres : a.adres },
        { etiket: 'e-Fatura / e-Arşiv E-postası', deger: a.f_eposta }, { etiket: 'Fatura Notu', deger: a.f_not },
      ]],
      ['Sicil Bilgileri', [
        { etiket: 'MERSİS No', deger: a.mersis, mono: true, buyuk: true },
        { etiket: 'Ticaret Odası', deger: a.oda }, { etiket: 'Ticaret Sicil No', deger: a.sicil, mono: true },
        { etiket: 'Kuruluş Tarihi', deger: a.kurulus }, { etiket: 'NACE Kodu', deger: a.nace, mono: true },
      ]],
      ['İletişim', [
        { etiket: 'Telefon', deger: a.tel }, { etiket: 'E-posta', deger: a.eposta }, { etiket: 'KEP Adresi', deger: a.kep },
        { etiket: 'Web', deger: a.web }, fAdres ? { etiket: 'Merkez Adresi', deger: a.adres } : null,
      ]],
      ['Banka Hesapları', bankaSatirlari(ibanlar)],
      ['Ek Bilgiler', ek.map(([k, v]) => ({ etiket: k, deger: v }))],
    ];
  }

  /* RaDe imzası yalnızca şahsi künyede kullanılır; önceden yüklenir ki kopyalama dokunuşla aynı anda yapılabilsin */
  const imza = new Image();
  imza.src = 'img/rade-koyu.svg';
  const imzaCiz = (c, x, y, w) => { if (imza.complete && imza.naturalWidth) c.drawImage(imza, x, y, w, w * 84 / 196); };

  // ---------------------------------------------------------------- temel çizim
  function kutu(c, x, y, w, h, r, dolgu, cizgi, kalinlik = 2) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
    if (dolgu) { c.fillStyle = dolgu; c.fill(); }
    if (cizgi) { c.strokeStyle = cizgi; c.lineWidth = kalinlik; c.stroke(); }
  }
  const serit = (c, x, y, w, h, renk) => { c.fillStyle = renk; c.fillRect(x, y, w, h); };
  function simge(c, ad, x, y, boy, renk, kalin = 2) {
    c.save();
    c.translate(x, y);
    c.scale(boy / 24, boy / 24);
    c.strokeStyle = renk; c.lineWidth = kalin; c.lineCap = 'round'; c.lineJoin = 'round';
    c.stroke(new Path2D(SIMGE[ad]));
    c.restore();
  }
  function yaz(c, metin, x, y, font, renk, hizala = 'left') {
    c.font = font; c.fillStyle = renk; c.textAlign = hizala; c.textBaseline = 'alphabetic';
    c.fillText(metin, x, y);
    if (c.yazilar) { // PDF'teki kopyalanabilir yazı katmanı için yeri ve boyu saklanır (pdf.js)
      const w = c.measureText(metin).width;
      c.yazilar.push({ metin: String(metin), x: hizala === 'center' ? x - w / 2 : hizala === 'right' ? x - w : x, y, boy: parseFloat((font.match(/([\d.]+)px/) || [])[1]) || 24, w });
    }
  }
  /* satırlara böler; boşluksuz uzun parçalar (e-posta, numara) harflerden kırılır */
  function sar(c, metin, font, genislik) {
    c.font = font;
    const satirlar = [];
    for (const paragraf of String(metin).split('\n')) {
      let satir = '';
      for (let kelime of paragraf.split(/\s+/).filter(Boolean)) {
        const dene = satir ? `${satir} ${kelime}` : kelime;
        if (c.measureText(dene).width <= genislik) { satir = dene; continue; }
        if (satir) satirlar.push(satir);
        while (c.measureText(kelime).width > genislik) {
          let n = kelime.length - 1;
          while (n > 1 && c.measureText(kelime.slice(0, n)).width > genislik) n--;
          satirlar.push(kelime.slice(0, n));
          kelime = kelime.slice(n);
        }
        satir = kelime;
      }
      if (satir) satirlar.push(satir);
    }
    return satirlar.length ? satirlar : [''];
  }
  const cizSatirlar = (c, satirlar, x, y, font, renk, aralik) => satirlar.forEach((s, i) => yaz(c, s, x, y + i * aralik, font, renk));
  /* bölünmeden sığmayan parça (e-posta, numara) küçülür ki kopyalanınca parçalanmasın */
  function sigdir(c, deger, kalin, aile, px, enAz, genislik) {
    const enUzun = () => { c.font = `${kalin} ${px}px ${aile}`; return Math.max(0, ...String(deger).split(/\s+/).map((p) => c.measureText(p).width)); };
    while (px > enAz && enUzun() > genislik) px--;
    return `${kalin} ${px}px ${aile}`;
  }

  /* iki geçişte çizer: ilkinde yükseklik ölçülür, ikincisinde gerçek tuvale basılır */
  function tuvale(ciz) {
    const olcu = document.createElement('canvas');
    olcu.width = W; olcu.height = 10;
    const boy = Math.ceil(ciz(olcu.getContext('2d'), 0));
    const t = document.createElement('canvas');
    t.width = W; t.height = boy;
    const c = t.getContext('2d');
    c.fillStyle = K.zemin; c.fillRect(0, 0, W, boy);
    c.yazilar = [];
    ciz(c, boy);
    t.yazilar = c.yazilar;
    return t;
  }

  // ---------------------------------------------------------------- kurumsal parçalar
  /* üst bant: lacivert zemin, altında altın çizgi; solda küçük üst başlık, ad ve alt satır, sağda baş harfler */
  function ustBant(c, { ustBaslik, ad, alt = '', rozet = '', yuvarlak = false }) {
    const gen = W - 2 * KENAR - (rozet ? 160 : 0);
    const adFont = `700 50px ${SERIF}`, altFont = `600 27px ${SANS}`;
    const adSatir = sar(c, ad, adFont, gen);
    const altSatir = alt ? sar(c, alt, altFont, gen) : [];
    const adTaban = 152, adSonu = adTaban + (adSatir.length - 1) * 62;
    const sonTaban = altSatir.length ? adSonu + 50 + (altSatir.length - 1) * 38 : adSonu;
    const h = Math.max(sonTaban + 46, 232);
    serit(c, 0, 0, W, h, K.lacivert);
    serit(c, 0, h, W, 7, K.altin);
    yaz(c, ustBaslik, KENAR, 82, `800 23px ${SANS}`, K.altin);
    cizSatirlar(c, adSatir, KENAR, adTaban, adFont, K.beyaz, 62);
    cizSatirlar(c, altSatir, KENAR, adSonu + 50, altFont, K.altinAcik, 38);
    if (rozet) { // baş harfler süstür: PDF'in yazı katmanına girmez
      const b = 118, x = W - KENAR - b, y = 56;
      kutu(c, x, y, b, b, yuvarlak ? b / 2 : 22, K.lacivert2, K.altin, 3);
      c.font = `700 44px ${SERIF}`; c.fillStyle = K.altinAcik; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      c.fillText(rozet, x + b / 2, y + b / 2 + 16);
    }
    return h + 7;
  }
  function bolumBasligi(c, y, metin) {
    yaz(c, buyuk(metin), KENAR, y + 36, `800 24px ${SANS}`, K.lacivert);
    serit(c, KENAR, y + 55, W - 2 * KENAR, 2, K.cizgi);
    serit(c, KENAR, y + 52, 72, 5, K.altin);
    return y + 58;
  }
  /* etiket solda, değer sağda; satırlar ince çizgiyle ayrılır */
  function tablo(c, y, satirlar) {
    dolu(satirlar).forEach((s, i) => {
      const font = sigdir(c, s.deger, s.buyuk ? 700 : 600, s.mono ? MONO : SANS, s.buyuk ? 36 : 30, 22, DEGER_GEN);
      const deger = sar(c, s.deger, font, DEGER_GEN);
      const etiket = sar(c, buyuk(s.etiket), ETIKET_FONT, ETIKET_GEN);
      if (i) serit(c, KENAR, y, W - 2 * KENAR, 2, K.cizgi);
      cizSatirlar(c, etiket, KENAR, y + 46, ETIKET_FONT, K.soluk, 28);
      cizSatirlar(c, deger, DEGER_X, y + 47, font, K.yazi, 44);
      y += Math.max(etiket.length * 28, deger.length * 44) + 30;
    });
    return y;
  }
  function bolumCiz(c, y, [baslik, satirlar]) {
    if (!dolu(satirlar).length) return y;
    if (baslik) y = bolumBasligi(c, y + 18, baslik);
    return tablo(c, y, satirlar) + 6;
  }
  /* paylaşan kişi: “İletişim / Temsilci · Muhasebe Müdürü” */
  function iletisimKutusu(c, y, k) {
    const x = 48, w = W - 96, ic = x + 40;
    const adSatir = sar(c, k.ad, `700 42px ${SERIF}`, w - 80);
    const yollar = [['phone', k.tel], ['mail', k.eposta]].filter(([, v]) => v);
    const h = 74 + adSatir.length * 52 + yollar.length * 46 + 26;
    kutu(c, x, y, w, h, 20, K.lacivert);
    serit(c, x, y + 28, 7, h - 56, K.altin);
    yaz(c, buyuk(`${k.etiket} · ${k.unvan}`), ic, y + 52, `800 22px ${SANS}`, K.altin);
    cizSatirlar(c, adSatir, ic, y + 106, `700 42px ${SERIF}`, K.beyaz, 52);
    let yy = y + 118 + (adSatir.length - 1) * 52;
    for (const [ikon, deger] of yollar) {
      yy += 46;
      simge(c, ikon, ic, yy - 28, 28, K.altin, 2.2);
      yaz(c, deger, ic + 44, yy - 5, `600 30px ${SANS}`, K.beyaz);
    }
    return h;
  }
  /* alt kenar: altın ve lacivert ince bant; dönüş görselin yüksekliği */
  function altBant(c, y, boy) {
    if (boy) { serit(c, 0, boy - 18, W, 5, K.altin); serit(c, 0, boy - 13, W, 13, K.lacivert); }
    return y + 18;
  }

  // ---------------------------------------------------------------- şahsi künye
  function kisiPostu({ alan: a, ek = [], ibanlar = [] }) {
    return tuvale((c, boy) => {
      let y = ustBant(c, { ustBaslik: 'İLETİŞİM BİLGİLERİ', ad: a.ad, alt: [a.unvan, a.sirket].filter(Boolean).join(' · '), rozet: basHarfler(a.ad), yuvarlak: true });
      y = tablo(c, y + 18, kisiSatirlari(a, ek, ibanlar));
      serit(c, KENAR, y + 8, W - 2 * KENAR, 2, K.cizgi);
      imzaCiz(c, W - KENAR - 190, y + 30, 190);
      return altBant(c, y + 30 + 82 + 30, boy);
    });
  }

  // ---------------------------------------------------------------- şirket künyesi: kısa ya da tüm bilgiler
  function sirketGorseli({ alan: a, ek = [], ibanlar = [], iletisim = null }, bicim) {
    return tuvale((c, boy) => {
      const kisaAd = a.kisa && buyuk(a.kisa) !== buyuk(a.ad) ? buyuk(a.kisa) : '';
      let y = ustBant(c, {
        ustBaslik: bicim === 'kisa' ? 'ŞİRKET BİLGİLERİ' : 'ŞİRKET KÜNYESİ', ad: a.ad,
        alt: [kisaAd, bicim === 'tam' && a.sap ? `SAP ${a.sap}` : ''].filter(Boolean).join('  ·  '),
        rozet: kisaltma(a.kisa || a.ad),
      }) + 16;
      for (const b of sirketBolumleri(a, ek, ibanlar, bicim)) y = bolumCiz(c, y, b);
      y += 26;
      if (iletisim) y += iletisimKutusu(c, y, iletisim) + 26;
      return altBant(c, y, boy);
    });
  }
  const kisaPostu = (veri) => sirketGorseli(veri, 'kisa');
  const sirketPostu = (veri) => sirketGorseli(veri, 'tam');

  // ---------------------------------------------------------------- toplu liste (birden fazla şirket, tek görsel)
  function listePostu({ sirketler, iletisim = null, kisa = false }) {
    return tuvale((c, boy) => {
      let y = ustBant(c, { ustBaslik: `${sirketler.length} ŞİRKET`, ad: 'Şirket Bilgileri' }) + 30;
      const iki = sirketler.length > 2, ara = 22;
      const kw = iki ? (W - 96 - ara) / 2 : W - 96, ic = kw - 52;
      const kart = ({ alan: a, ibanlar = [] }) => {
        const unvan = sar(c, a.ad, `700 27px ${SERIF}`, ic);
        const bankalar = ibanlar.map((x) => [`IBAN${x.doviz ? ' ' + x.doviz : ''}`, x.iban]);
        const alanlar = (kisa ? [['VD', a.vd], ['VKN', a.vno], ['Adres', a.adres], ['Tel', a.tel], ['Web', a.web], ...bankalar] : [
          ['VD', [a.vd, a.vkod ? `(${a.vkod})` : ''].filter(Boolean).join(' ')], ['VKN', a.vno], ['MERSİS', a.mersis],
          ['Sicil', [a.oda, a.sicil].filter(Boolean).join(' · ')], ['Kuruluş', a.kurulus], ['NACE', a.nace], ['Adres', a.adres],
          ['KEP', a.kep], ['Tel', a.tel], ['Web', a.web], ['e-Fatura', a.f_eposta], ...bankalar,
        ]).filter(([, v]) => v).map(([k, v]) => {
          c.font = `700 19px ${SANS}`;
          const lw = c.measureText(k).width + 12;
          /* yan yana sığmayan parça (e-posta, KEP, IBAN) etiketin altına iner, gerekirse harfleri küçülür */
          c.font = `600 22px ${SANS}`;
          const enUzun = Math.max(...String(v).split(/\s+/).map((p) => c.measureText(p).width));
          const alta = enUzun > ic - lw || (k.startsWith('IBAN') && c.measureText(String(v)).width > ic - lw);
          const font = sigdir(c, v, 600, SANS, 22, 15, alta ? ic : ic - lw);
          return { k, lw, alta, font, satirlar: sar(c, v, font, alta ? ic : ic - lw) };
        });
        const satirBoyu = (s) => (s.alta ? 28 : 0) + s.satirlar.length * 30 + 6;
        const boyu = 92 + unvan.length * 34 + 10 + alanlar.reduce((t, s) => t + satirBoyu(s), 0) + 16;
        return {
          boyu,
          ciz(x, yy) {
            kutu(c, x, yy, kw, boyu, 16, K.beyaz, K.cizgi);
            c.save(); kutu(c, x, yy, kw, boyu, 16); c.clip(); serit(c, x, yy, kw, 9, K.lacivert); c.restore();
            c.font = `800 21px ${SANS}`;
            let etiket = buyuk(a.kisa || a.ad);
            while (etiket.length > 4 && c.measureText(etiket).width > ic - (a.sap && !kisa ? 130 : 0)) etiket = etiket.slice(0, -2) + '…';
            yaz(c, etiket, x + 26, yy + 50, `800 21px ${SANS}`, K.altinKoyu);
            if (a.sap && !kisa) yaz(c, `SAP ${a.sap}`, x + kw - 26, yy + 50, `700 19px ${SANS}`, K.soluk, 'right');
            serit(c, x + 26, yy + 66, 52, 4, K.altin);
            cizSatirlar(c, unvan, x + 26, yy + 108, `700 27px ${SERIF}`, K.lacivert, 34);
            let sy = yy + 92 + unvan.length * 34 + 28;
            for (const s of alanlar) {
              yaz(c, s.k, x + 26, sy, `700 19px ${SANS}`, K.soluk);
              cizSatirlar(c, s.satirlar, x + 26 + (s.alta ? 0 : s.lw), sy + (s.alta ? 28 : 0), s.font, K.yazi, 30);
              sy += satirBoyu(s);
            }
          },
        };
      };
      for (let i = 0; i < sirketler.length; i += iki ? 2 : 1) {
        const satir = sirketler.slice(i, i + (iki ? 2 : 1)).map(kart);
        satir.forEach((k, j) => k.ciz(48 + j * (kw + ara), y));
        y += Math.max(...satir.map((k) => k.boyu)) + ara;
      }
      y += 8;
      if (iletisim) y += iletisimKutusu(c, y, iletisim) + 26;
      return altBant(c, y, boy);
    });
  }

  // ---------------------------------------------------------------- panoya, dosyaya
  /* Panoya yazma dokunuşla aynı anda yapılmalı (iPhone kuralı). Görsel de o anda hazırlanır: tuvalin arka planda
     kodlaması (toBlob), dokunuş Şirketsel çerçevesinin içindeyken sonuçlanmayabiliyor. */
  function blobHemen(tuval) {
    const veri = atob(tuval.toDataURL('image/png').split(',')[1]);
    const bayt = new Uint8Array(veri.length);
    for (let i = 0; i < veri.length; i++) bayt[i] = veri.charCodeAt(i);
    return new Blob([bayt], { type: 'image/png' });
  }
  async function panoya(tuval) {
    if (!navigator.clipboard || !navigator.clipboard.write || typeof ClipboardItem !== 'function') throw new Error('desteklenmiyor');
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blobHemen(tuval) })]);
  }
  function paylasilabilir() {
    try { return typeof navigator.share === 'function' && !!navigator.canShare && navigator.canShare({ files: [new File(['x'], 'a.pdf', { type: 'application/pdf' })] }); } catch { return false; }
  }
  function indir(dosya) {
    const url = URL.createObjectURL(dosya), a = document.createElement('a');
    a.href = url; a.download = dosya.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  // ---------------------------------------------------------------- e-postaya yapışan künye (gerçek yazı)
  /* Aynı kurumsal künyenin e-posta hâli: Outlook ve Gmail'in de gösterdiği tablo ve satır içi renkler. Karşı taraf
     her yazıyı seçip kopyalayabilir. Yalnızca panoya yazılır, sayfaya eklenmez. */
  const kacis = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/\r?\n/g, '<br>');
  const H_YAZI = "font-family:'Segoe UI',Arial,sans-serif";
  const H_BASLIK = "font-family:'Palatino Linotype',Palatino,Georgia,serif";
  const H_SAYI = "font-family:Consolas,'Courier New',monospace";
  const hHucre = (ic, zemin, stil, ek = '') => `<td valign="top"${ek} bgcolor="${zemin}" style="background:${zemin};${stil}">${ic}</td>`;
  const hYazi = (metin, stil) => `<span style="${stil}">${kacis(metin)}</span>`;
  const hBant = ({ ustBaslik, ad, alt }) => `<tr>${hHucre(`${hYazi(ustBaslik, `${H_YAZI};font-size:11px;font-weight:bold;color:${K.altin}`)}<br>${hYazi(ad, `${H_BASLIK};font-size:21px;font-weight:bold;color:${K.beyaz}`)}${alt ? `<br>${hYazi(alt, `${H_YAZI};font-size:13px;color:${K.altinAcik}`)}` : ''}`, K.lacivert, `padding:16px 18px 14px;border-bottom:4px solid ${K.altin}`, ' colspan="2"')}</tr>`;
  const hBaslik = (metin) => `<tr>${hHucre(kacis(buyuk(metin)), K.beyaz, `padding:16px 18px 5px;border-bottom:2px solid ${K.altin};${H_YAZI};font-size:12px;font-weight:bold;color:${K.lacivert}`, ' colspan="2"')}</tr>`;
  const hSatir = (s) => `<tr>${hHucre(kacis(buyuk(s.etiket)), K.beyaz, `padding:9px 8px 7px 18px;border-bottom:1px solid ${K.cizgi};${H_YAZI};font-size:11px;font-weight:bold;color:${K.soluk}`, ' width="150"')}${hHucre(kacis(s.deger), K.beyaz, `padding:7px 18px 7px 0;border-bottom:1px solid ${K.cizgi};${s.mono ? H_SAYI : H_YAZI};font-size:${s.buyuk ? 17 : 15}px;font-weight:bold;color:${K.yazi}`)}</tr>`;
  const hBolum = ([baslik, satirlar]) => { const d = dolu(satirlar); return d.length ? (baslik ? hBaslik(baslik) : '') + d.map(hSatir).join('') : ''; };
  /* lacivert kutuda bağlantılar da beyaz kalsın (posta programı maviye boyamasın) */
  const hBag = (adres, metin) => `<a href="${kacis(adres)}" style="color:${K.beyaz};text-decoration:none">${kacis(metin)}</a>`;
  const hIletisim = (k) => `<tr>${hHucre(`${hYazi(buyuk(`${k.etiket} · ${k.unvan}`), `${H_YAZI};font-size:11px;font-weight:bold;color:${K.altin}`)}<br>${hYazi(k.ad, `${H_BASLIK};font-size:18px;font-weight:bold;color:${K.beyaz}`)}${k.tel ? `<br><span style="${H_YAZI};font-size:14px;color:${K.beyaz}">Cep: <b>${hBag(`tel:${k.tel.replace(/[^\d+]/g, '')}`, k.tel)}</b></span>` : ''}${k.eposta ? `<br><span style="${H_YAZI};font-size:14px;color:${K.beyaz}">E-posta: <b>${hBag(`mailto:${k.eposta}`, k.eposta)}</b></span>` : ''}`, K.lacivert, `padding:13px 18px 15px;border-left:5px solid ${K.altin}`, ' colspan="2"')}</tr>`;
  const hAlt = `<tr><td colspan="2" height="5" bgcolor="${K.altin}" style="background:${K.altin};font-size:0;line-height:5px">&nbsp;</td></tr>`;
  /* borders "separate": çizgiler dış çerçevenin içinde kalır */
  const hTablo = (govde) => `<table cellpadding="0" cellspacing="0" border="0" width="560" bgcolor="${K.beyaz}" style="width:560px;max-width:100%;border-collapse:separate;border-spacing:0;background:${K.beyaz};border:1px solid ${K.cizgi}">${govde}</table>`;
  function hKunye({ tur, alan: a, ek = [], ibanlar = [], bicim = 'kisa' }) {
    if (tur === 'kisi') return hBant({ ustBaslik: 'İLETİŞİM BİLGİLERİ', ad: a.ad, alt: [a.unvan, a.sirket].filter(Boolean).join(' · ') }) + hBolum(['', kisiSatirlari(a, ek, ibanlar)]);
    const kisaAd = a.kisa && buyuk(a.kisa) !== buyuk(a.ad) ? buyuk(a.kisa) : '';
    return hBant({ ustBaslik: bicim === 'kisa' ? 'ŞİRKET BİLGİLERİ' : 'ŞİRKET KÜNYESİ', ad: a.ad, alt: [kisaAd, bicim === 'tam' && a.sap ? `SAP ${a.sap}` : ''].filter(Boolean).join(' · ') })
      + sirketBolumleri(a, ek, ibanlar, bicim).map(hBolum).join('');
  }
  /** Tek künye: { tur, alan, ek, ibanlar, bicim, iletisim } */
  const htmlKunye = ({ iletisim = null, ...kayit }) => `<meta charset="utf-8">${hTablo(hKunye(kayit) + (iletisim ? hIletisim(iletisim) : '') + hAlt)}<br>`;
  /** Birden çok künye alt alta; iletişim kişisi en altta bir kez */
  const htmlKunyeler = ({ kayitlar, iletisim = null }) => `<meta charset="utf-8">${kayitlar.map((k) => hTablo(hKunye(k) + hAlt)).join('<br>')}${iletisim ? `<br>${hTablo(hIletisim(iletisim) + hAlt)}` : ''}<br>`;

  window.AnahtarPost = Object.freeze({ kisiPostu, kisaPostu, sirketPostu, listePostu, htmlKunye, htmlKunyeler, panoya, paylasilabilir, indir });
})();
