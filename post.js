/* Anahtar · Kurumsal, sevimli kartvizit görselleri (PNG) ve e-postaya yapışan yazı hâli. Çizilen yazıların yerleri de
   saklanır; pdf.js bunlarla yazısı kopyalanabilen PDF üretir. Her şey yalnızca bu cihazda hazırlanır; sen paylaşmadıkça
   hiçbir yere gönderilmez. Bu dosyada gerçek bilgi yoktur. */
(() => {
  'use strict';
  const W = 1080;
  const YUVARLAK = 'ui-rounded, "SF Pro Rounded", "Segoe UI Variable Display", "Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif';
  const MONO = 'ui-monospace, "SF Mono", Menlo, "Cascadia Mono", Consolas, monospace';
  /* kurumsal renkler: mor ve yanında mavi, lavanta, sarı, turuncu, zeytin */
  const M = {
    mor: '#66427e', morKoyu: '#4a2d5e', morUst: '#7f5a9b', lavanta: '#907ea2', mavi: '#72aec0', sari: '#ffcc00', turuncu: '#f07e00', zeytin: '#d2ba00',
    zemin: '#f4eff8', beyaz: '#ffffff', kenar: '#e7ddef', yazi: '#34233f', soluk: '#8a7a98', cizgi: '#f0eaf5', lila: '#f5eefa',
  };
  const BES = [M.mavi, M.lavanta, M.sari, M.turuncu, M.zeytin];
  /* satır simgelerinin renk çiftleri: [simge, zemin] sırayla döner */
  const TONLAR = [['#3d8aa0', '#e7f3f6'], ['#d86f00', '#fff0e0'], ['#66427e', '#f1eaf6'], ['#b88900', '#fff6d4'], ['#8f7f00', '#f7f3d3']];
  const KART_X = 30, KART_G = W - 60;                  // dıştaki beyaz kart
  const SIMGE_X = 78, SIMGE_B = 70;                    // satır simgesi
  const METIN_X = 176, METIN_G = KART_X + KART_G - 50 - METIN_X;
  /* 24x24 çizgi simgeleri */
  const SIMGE = {
    phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',
    mail: 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 7l9 6 9-6',
    pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM14.5 9.5a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0z',
    globe: 'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0zM3 12h18M12 3c2.5 2.8 3.8 5.8 3.8 9S14.5 18.2 12 21c-2.5-2.8-3.8-5.8-3.8-9S9.5 5.8 12 3z',
    daire: 'M3 9.5 12 4l9 5.5ZM5.5 12v6M10 12v6M14 12v6M18.5 12v6M3 21h18',
    sayi: 'M5 9.5h14M5 14.5h14M10.5 4l-2 16M15.5 4l-2 16',
    bina: 'M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2',
    belge: 'M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v5h5M8.5 13h7M8.5 17h5',
    takvim: 'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4',
    kart: 'M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM3 10h18M7 14.5h4',
    bilgi: 'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0zM12 11v6M12 7.500v.1',
    kisi: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M16 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0z',
  };
  /* e-postada simge yerine küçük resim yazıları */
  const RESIM = { phone: '📞', mail: '✉️', pin: '📍', globe: '🌐', daire: '🏛️', sayi: '🔢', bina: '🏢', belge: '📄', takvim: '📅', kart: '💳', bilgi: '▫️', kisi: '👤' };
  const simgeAdi = (etiket) => {
    const e = String(etiket);
    if (/^IBAN/.test(e)) return 'kart';
    if (/E-posta|KEP|Postası/.test(e)) return 'mail';
    if (/Telefon|Cep|Faks/.test(e)) return 'phone';
    if (/Adres/.test(e)) return 'pin';
    if (/Web/.test(e)) return 'globe';
    if (/Vergi Dairesi$|Vergi Dairesi Kodu/.test(e)) return 'daire';
    if (/Vergi No|MERSİS|NACE|SAP/.test(e)) return 'sayi';
    if (/Odası/.test(e)) return 'bina';
    if (/Kuruluş/.test(e)) return 'takvim';
    if (/Unvan|Sicil|Not/.test(e)) return 'belge';
    return 'bilgi';
  };
  const buyuk = (s) => String(s || '').toLocaleUpperCase('tr');
  const basHarfler = (ad) => String(ad || '').trim().split(/\s+/).filter(Boolean).map((s) => s[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join('').toLocaleUpperCase('tr');
  /* şirket kutusundaki iki harf (listedeki kutuyla aynı) */
  const kisaltma = (s) => { const k = String(s || '').trim().split(/\s+/); return buyuk(k.length > 1 ? k[0][0] + k[1][0] : (k[0] || '?').slice(0, 2)); };

  // ---------------------------------------------------------------- görselde, PDF'te ve e-postada aynı satırlar
  const dolu = (satirlar) => satirlar.filter((s) => s && s.deger);
  /* her hesapta banka ve şube adı da görünür */
  const bankaSube = (x) => [x.banka, x.sube].filter(Boolean).join(' · ');
  const bankaSatirlari = (ibanlar) => ibanlar.map((x) => ({ etiket: [bankaSube(x), x.doviz].filter(Boolean).join(' · ') || 'IBAN', deger: x.iban, mono: true, simge: 'kart' }));
  const kisiSatirlari = (a, ek, ibanlar) => [
    { etiket: 'Cep Telefonu', deger: a.tel }, { etiket: 'E-posta', deger: a.eposta }, { etiket: 'Adres', deger: a.adres }, { etiket: 'Web', deger: a.web },
    ...ibanlar.map((x) => ({ etiket: `IBAN${bankaSube(x) ? ' · ' + bankaSube(x) : ''}${x.doviz ? ' (' + x.doviz + ')' : ''}`, deger: x.iban, mono: true })),
    ...ek.map(([k, v]) => ({ etiket: k, deger: v })),
  ];
  /* bölümler [başlık ya da '', satırlar]; boş olan çizilmez. 'kisa' dışarıya giden fatura özeti (unvan üst bantta),
     'tam' bütün bilgiler */
  function sirketBolumleri(a, ek, ibanlar, bicim) {
    if (bicim === 'kisa') {
      return [['', [
        { etiket: 'Vergi Dairesi', deger: a.vd }, { etiket: 'Vergi No', deger: a.vno, mono: true, buyuk: true },
        { etiket: 'Fatura Adresi', deger: a.f_adres || a.adres }, { etiket: 'e-Fatura / e-Arşiv E-postası', deger: a.f_eposta }, { etiket: 'Fatura Notu', deger: a.f_not },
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
      ['Şirket İletişimi', [ // alttaki “İletişim” kişisiyle karışmasın
        { etiket: 'Telefon', deger: a.tel }, { etiket: 'E-posta', deger: a.eposta }, { etiket: 'KEP Adresi', deger: a.kep },
        { etiket: 'Web', deger: a.web }, fAdres ? { etiket: 'Merkez Adresi', deger: a.adres } : null,
      ]],
      ['Banka Hesapları', bankaSatirlari(ibanlar)],
      ['Ek Bilgiler', ek.map(([k, v]) => ({ etiket: k, deger: v }))],
    ];
  }

  /* RaDe simgesi yalnızca şahsi kartvizitte kullanılır; önceden yüklenir ki kopyalama dokunuşla aynı anda yapılabilsin */
  const imza = new Image();
  imza.src = 'icons/rade-mavi-512.png';
  const imzaCiz = (c, x, y, w) => { const k = w * 84 / 196; if (imza.complete && imza.naturalWidth) c.drawImage(imza, x + w - k, y, k, k); }; // kare simge, eski yazının sağ kenarına yaslı

  // ---------------------------------------------------------------- temel çizim
  function yol(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function kutu(c, x, y, w, h, r, dolgu, cizgi, kalinlik = 2) {
    yol(c, x, y, w, h, r);
    if (dolgu) { c.fillStyle = dolgu; c.fill(); }
    if (cizgi) { c.strokeStyle = cizgi; c.lineWidth = kalinlik; c.stroke(); }
  }
  const serit = (c, x, y, w, h, renk) => { c.fillStyle = renk; c.fillRect(x, y, w, h); };
  const daire = (c, x, y, r, renk) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = renk; c.fill(); };
  /* beş renkli şerit */
  const renkSeridi = (c, x, y, w, h) => BES.forEach((renk, i) => serit(c, x + (w / 5) * i, y, w / 5 + 1, h, renk));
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
  /* süs yazısı (baş harfler): PDF'in yazı katmanına girmez */
  function susYazi(c, metin, x, y, font, renk) {
    c.font = font; c.fillStyle = renk; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.fillText(metin, x, y);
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

  /* iki geçişte çizer: ilkinde yükseklik ölçülür, ikincisinde gerçek tuvale basılır. Önce yumuşak zemin ve beyaz kart. */
  function tuvale(ciz) {
    const olcu = document.createElement('canvas');
    olcu.width = W; olcu.height = 10;
    const boy = Math.ceil(ciz(olcu.getContext('2d'), 0));
    const t = document.createElement('canvas');
    t.width = W; t.height = boy;
    const c = t.getContext('2d');
    c.fillStyle = M.zemin; c.fillRect(0, 0, W, boy);
    c.save();
    c.shadowColor = 'rgba(74, 45, 94, .16)'; c.shadowBlur = 28; c.shadowOffsetY = 10;
    kutu(c, KART_X, KART_X, KART_G, boy - 2 * KART_X, 46, M.beyaz);
    c.restore();
    c.yazilar = [];
    ciz(c, boy);
    kutu(c, KART_X, KART_X, KART_G, boy - 2 * KART_X, 46, null, M.kenar, 3);
    t.yazilar = c.yazilar;
    return t;
  }
  const kartaKirp = (c, boy, fn) => { c.save(); yol(c, KART_X, KART_X, KART_G, Math.max(boy, 200) - 2 * KART_X, 46); c.clip(); fn(); c.restore(); };

  // ---------------------------------------------------------------- kartvizitin parçaları
  /* üst bant: mor zemin, sarı etiket, ad ve alt satır; sağda baş harf rozeti; altında beş renkli şerit */
  function ustBant(c, boy, { etiket, ad, alt = '', rozet = '' }) {
    const gen = KART_X + KART_G - 48 - 78 - (rozet ? 170 : 0);
    const adFont = `800 52px ${YUVARLAK}`, altFont = `600 28px ${YUVARLAK}`;
    const adSatir = sar(c, ad, adFont, gen);
    const altSatir = alt ? sar(c, alt, altFont, gen) : [];
    const adTaban = 196, adSonu = adTaban + (adSatir.length - 1) * 62;
    const sonTaban = altSatir.length ? adSonu + 50 + (altSatir.length - 1) * 38 : adSonu;
    const alti = Math.max(sonTaban + 44, 268);
    kartaKirp(c, boy, () => {
      const g = c.createLinearGradient(KART_X, KART_X, KART_X + KART_G, alti);
      g.addColorStop(0, M.morKoyu); g.addColorStop(.55, M.mor); g.addColorStop(1, M.morUst);
      serit(c, KART_X, KART_X, KART_G, alti - KART_X, g);
      daire(c, 900, 40, 150, 'rgba(255,255,255,.07)'); daire(c, 1030, 250, 96, 'rgba(255,255,255,.06)');
      renkSeridi(c, KART_X, alti, KART_G, 11);
    });
    c.font = `800 21px ${YUVARLAK}`;
    const eg = c.measureText(etiket).width + 44;
    kutu(c, 76, 70, eg, 48, 24, M.sari);
    yaz(c, etiket, 98, 102, `800 21px ${YUVARLAK}`, M.morKoyu);
    cizSatirlar(c, adSatir, 78, adTaban, adFont, M.beyaz, 62);
    cizSatirlar(c, altSatir, 78, adSonu + 50, altFont, '#efe3f8', 38);
    if (rozet) {
      const b = 130, x = KART_X + KART_G - 48 - b, y = 76;
      kutu(c, x, y, b, b, 42, M.beyaz);
      susYazi(c, rozet, x + b / 2, y + b / 2 + 18, `800 50px ${YUVARLAK}`, M.mor);
      daire(c, x + b - 6, y + 6, 17, M.sari);
      daire(c, x + 8, y + b - 6, 10, M.turuncu);
      daire(c, x - 18, y + 30, 7, M.mavi);
    }
    return alti + 11;
  }
  function bolumBasligi(c, y, metin, renk) {
    daire(c, SIMGE_X + 12, y + 37, 10, renk);
    yaz(c, buyuk(metin), SIMGE_X + 38, y + 46, `800 25px ${YUVARLAK}`, M.mor);
    return y + 66;
  }
  /* solda renkli yuvarlak simge; üstte küçük etiket, altında değer */
  function satirlarCiz(c, y, satirlar, sayac) {
    dolu(satirlar).forEach((s, i) => {
      const [renk, zemin] = TONLAR[(sayac.n++) % TONLAR.length];
      const font = s.mono ? sigdir(c, s.deger, s.buyuk ? 800 : 600, MONO, s.buyuk ? 38 : 31, 22, METIN_G) : sigdir(c, s.deger, 600, YUVARLAK, 32, 22, METIN_G);
      const deger = sar(c, s.deger, font, METIN_G);
      const h = 106 + (deger.length - 1) * 44;
      if (i) serit(c, METIN_X, y, KART_X + KART_G - 48 - METIN_X, 2, M.cizgi);
      kutu(c, SIMGE_X, y + 19, SIMGE_B, SIMGE_B, 24, zemin);
      simge(c, s.simge || simgeAdi(s.etiket), SIMGE_X + 18, y + 37, 34, renk, 2.1);
      yaz(c, buyuk(s.etiket), METIN_X, y + 42, `800 19px ${YUVARLAK}`, M.soluk);
      cizSatirlar(c, deger, METIN_X, y + 83, font, M.yazi, 44);
      y += h;
    });
    return y;
  }
  function bolumCiz(c, y, [baslik, satirlar], sayac, renk) {
    if (!dolu(satirlar).length) return y;
    if (baslik) y = bolumBasligi(c, y + 10, baslik, renk);
    return satirlarCiz(c, y, satirlar, sayac) + 4;
  }
  /* paylaşan kişi: “İletişim · Muhasebe Müdürü”. Asıl olan şirket olduğu için ayrı bir kutu yok: kartvizitin son
     satırıdır; ince bir çizgiyle ayrılır, küçük mor başlık, kalın ad, telefon ve e-posta (sığarsa yan yana) */
  function iletisimSatiri(c, y, k) {
    const gen = METIN_G;
    serit(c, SIMGE_X, y, KART_X + KART_G - 48 - SIMGE_X, 3, M.kenar);
    kutu(c, SIMGE_X, y + 23, SIMGE_B, SIMGE_B, 24, M.lila);
    simge(c, 'kisi', SIMGE_X + 18, y + 41, 34, M.mor, 2.2);
    const baslik = buyuk(`${k.etiket} · ${k.unvan}`);
    let px = 19;
    const baslikEni = () => { c.font = `800 ${px}px ${YUVARLAK}`; return c.measureText(baslik).width; };
    while (px > 13 && baslikEni() > gen) px--;
    yaz(c, baslik, METIN_X, y + 45, `800 ${px}px ${YUVARLAK}`, M.mor);
    const adFont = sigdir(c, k.ad, 800, YUVARLAK, 30, 22, gen);
    const adSatir = sar(c, k.ad, adFont, gen);
    cizSatirlar(c, adSatir, METIN_X, y + 83, adFont, M.yazi, 38);
    let taban = y + 83 + (adSatir.length - 1) * 38;
    const yollar = [['phone', k.tel], ['mail', k.eposta]].filter(([, v]) => v);
    const font = `600 27px ${YUVARLAK}`, ara = 34, ik = 36;
    c.font = font;
    const toplam = yollar.reduce((t, [, v]) => t + ik + c.measureText(v).width, 0) + ara * Math.max(0, yollar.length - 1);
    const yanYana = toplam <= gen;
    let x = METIN_X;
    yollar.forEach(([ikon, deger], i) => {
      if (!yanYana || !i) { taban += 42; x = METIN_X; }
      const f = yanYana ? font : sigdir(c, deger, 600, YUVARLAK, 27, 19, gen - ik);
      simge(c, ikon, x, taban - 22, 25, M.mor, 2.2);
      yaz(c, deger, x + ik, taban, f, M.yazi);
      c.font = f;
      x += ik + c.measureText(deger).width + ara;
    });
    return Math.max(taban + 26 - y, 116);
  }
  /* alt: beş küçük renkli nokta; dönüş görselin yüksekliği */
  function altSus(c, y, boy) {
    if (boy) BES.forEach((renk, i) => daire(c, W / 2 - 56 + i * 28, boy - KART_X - 32, 7, renk));
    return y + 66 + KART_X;
  }

  // ---------------------------------------------------------------- şahsi kartvizit
  function kisiPostu({ alan: a, ek = [], ibanlar = [] }) {
    return tuvale((c, boy) => {
      let y = ustBant(c, boy, { etiket: 'KARTVİZİT', ad: a.ad, alt: [a.unvan, a.sirket].filter(Boolean).join(' · '), rozet: basHarfler(a.ad) }) + 14;
      y = satirlarCiz(c, y, kisiSatirlari(a, ek, ibanlar), { n: 0 });
      imzaCiz(c, KART_X + KART_G - 236, y + 18, 188);
      return altSus(c, y + 18 + 80, boy);
    });
  }

  // ---------------------------------------------------------------- şirket görseli: fatura özeti ya da tüm bilgiler
  const bantAdi = (a, bicim) => (bicim === 'kisa' ? a.f_unvan || a.ad : a.ad); // faturada fatura unvanı
  function sirketGorseli({ alan: a, ek = [], ibanlar = [], iletisim = null }, bicim) {
    return tuvale((c, boy) => {
      const kisaAd = a.kisa && buyuk(a.kisa) !== buyuk(bantAdi(a, bicim)) ? buyuk(a.kisa) : '';
      let y = ustBant(c, boy, {
        etiket: bicim === 'kisa' ? 'FATURA BİLGİLERİ' : 'ŞİRKET BİLGİLERİ', ad: bantAdi(a, bicim),
        alt: [kisaAd, bicim === 'tam' && a.sap ? `SAP ${a.sap}` : ''].filter(Boolean).join('  ·  '),
        rozet: kisaltma(a.kisa || a.ad),
      }) + 14;
      const sayac = { n: 0 };
      sirketBolumleri(a, ek, ibanlar, bicim).forEach((b, i) => { y = bolumCiz(c, y, b, sayac, BES[i % BES.length]); });
      y += 14;
      if (iletisim) y += iletisimSatiri(c, y, iletisim);
      return altSus(c, y, boy);
    });
  }
  const kisaPostu = (veri) => sirketGorseli(veri, 'kisa');
  const sirketPostu = (veri) => sirketGorseli(veri, 'tam');

  // ---------------------------------------------------------------- toplu liste (birden fazla şirket, tek görsel)
  function listePostu({ sirketler, iletisim = null, kisa = false }) {
    return tuvale((c, boy) => {
      let y = ustBant(c, boy, { etiket: `${sirketler.length} ŞİRKET`, ad: kisa ? 'Fatura Bilgileri' : 'Şirket Kartvizitleri' }) + 36;
      const iki = sirketler.length > 2, ara = 22, x0 = 58;
      const kw = iki ? (W - 2 * x0 - ara) / 2 : W - 2 * x0, ic = kw - 52;
      const kart = ({ alan: a, ibanlar = [] }) => {
        const unvan = sar(c, bantAdi(a, kisa ? 'kisa' : 'tam'), `800 27px ${YUVARLAK}`, ic);
        const bankalar = ibanlar.flatMap((x) => [['Banka', bankaSube(x)], [`IBAN${x.doviz ? ' ' + x.doviz : ''}`, x.iban]]);
        const alanlar = (kisa ? [['VD', a.vd], ['VKN', a.vno], ['Adres', a.f_adres || a.adres], ['e-Fatura', a.f_eposta], ['Not', a.f_not], ...bankalar] : [
          ['VD', [a.vd, a.vkod ? `(${a.vkod})` : ''].filter(Boolean).join(' ')], ['VKN', a.vno], ['MERSİS', a.mersis],
          ['Sicil', [a.oda, a.sicil].filter(Boolean).join(' · ')], ['Kuruluş', a.kurulus], ['NACE', a.nace], ['Adres', a.adres],
          ['KEP', a.kep], ['Tel', a.tel], ['Web', a.web], ['e-Fatura', a.f_eposta], ...bankalar,
        ]).filter(([, v]) => v).map(([k, v]) => {
          c.font = `800 19px ${YUVARLAK}`;
          const lw = c.measureText(k).width + 12;
          /* yan yana sığmayan parça (e-posta, KEP, IBAN) etiketin altına iner, gerekirse harfleri küçülür */
          c.font = `600 22px ${YUVARLAK}`;
          const enUzun = Math.max(...String(v).split(/\s+/).map((p) => c.measureText(p).width));
          const alta = enUzun > ic - lw || (k.startsWith('IBAN') && c.measureText(String(v)).width > ic - lw);
          const font = sigdir(c, v, 600, YUVARLAK, 22, 15, alta ? ic : ic - lw);
          return { k, lw, alta, font, satirlar: sar(c, v, font, alta ? ic : ic - lw) };
        });
        const satirBoyu = (s) => (s.alta ? 28 : 0) + s.satirlar.length * 30 + 6;
        const boyu = 100 + unvan.length * 34 + 10 + alanlar.reduce((t, s) => t + satirBoyu(s), 0) + 16;
        return {
          boyu,
          ciz(x, yy, i) {
            const [renk, zemin] = TONLAR[i % TONLAR.length];
            kutu(c, x, yy, kw, boyu, 26, M.beyaz, M.kenar, 3);
            c.save(); yol(c, x, yy, kw, boyu, 26); c.clip(); serit(c, x, yy, kw, 10, BES[i % BES.length]); c.restore();
            c.font = `800 20px ${YUVARLAK}`;
            let etiket = buyuk(a.kisa || a.ad);
            while (etiket.length > 4 && c.measureText(etiket).width > ic - 40 - (a.sap && !kisa ? 130 : 0)) etiket = etiket.slice(0, -2) + '…';
            kutu(c, x + 24, yy + 28, c.measureText(etiket).width + 30, 40, 20, zemin);
            yaz(c, etiket, x + 39, yy + 55, `800 20px ${YUVARLAK}`, renk);
            if (a.sap && !kisa) yaz(c, `SAP ${a.sap}`, x + kw - 26, yy + 55, `700 19px ${YUVARLAK}`, M.soluk, 'right');
            cizSatirlar(c, unvan, x + 26, yy + 108, `800 27px ${YUVARLAK}`, M.mor, 34);
            let sy = yy + 100 + unvan.length * 34 + 28;
            for (const s of alanlar) {
              yaz(c, s.k, x + 26, sy, `800 19px ${YUVARLAK}`, M.soluk);
              cizSatirlar(c, s.satirlar, x + 26 + (s.alta ? 0 : s.lw), sy + (s.alta ? 28 : 0), s.font, M.yazi, 30);
              sy += satirBoyu(s);
            }
          },
        };
      };
      for (let i = 0; i < sirketler.length; i += iki ? 2 : 1) {
        const satir = sirketler.slice(i, i + (iki ? 2 : 1)).map(kart);
        satir.forEach((k, j) => k.ciz(x0 + j * (kw + ara), y, i + j));
        y += Math.max(...satir.map((k) => k.boyu)) + ara;
      }
      y += 6;
      if (iletisim) y += iletisimSatiri(c, y, iletisim);
      return altSus(c, y, boy);
    });
  }

  // ---------------------------------------------------------------- IBAN listesi: sade, kare bir kart
  /* gruplar: [{ ad: Ad Soyad ya da Ünvan, kisa, sirket, ibanlar: [{ banka, sube, doviz, iban, sahip }] }] */
  const DOVIZ_RENK = { TL: M.mor, USD: '#2f7d4f', EUR: '#1f6fb2', GBP: '#8f6f00' };
  const KUTU_X = 66, KUTU_G = W - 2 * KUTU_X, KUTU_IC = KUTU_G - 62;
  /* bir hesap: üstte para birimi rozeti ve banka · şube, altında tek satırda büyük IBAN */
  function hesapKutusu(c, y, x) {
    const renk = DOVIZ_RENK[x.doviz] || M.turuncu;
    const rozet = x.doviz || 'IBAN';
    c.font = `800 22px ${YUVARLAK}`;
    const rg = c.measureText(rozet).width + 34;
    const bankaFont = `800 28px ${YUVARLAK}`, sahipFont = `600 23px ${YUVARLAK}`;
    const bankaSatir = sar(c, [x.banka, x.sube].filter(Boolean).join(' · ') || 'Banka', bankaFont, KUTU_IC - rg - 16);
    const sahipSatir = x.sahip ? sar(c, x.sahip, sahipFont, KUTU_IC) : [];
    const ust = Math.max(bankaSatir.length * 36, 42), sahipBoyu = sahipSatir.length * 32;
    const h = ust + sahipBoyu + 108;
    kutu(c, KUTU_X, y, KUTU_G, h, 28, '#fbf8fd', M.kenar, 3);
    c.save(); yol(c, KUTU_X, y, KUTU_G, h, 28); c.clip(); serit(c, KUTU_X, y, 12, h, renk); c.restore();
    const ic = KUTU_X + 36;
    kutu(c, ic, y + 25, rg, 40, 20, renk);
    yaz(c, rozet, ic + rg / 2, y + 53, `800 22px ${YUVARLAK}`, M.beyaz, 'center');
    cizSatirlar(c, bankaSatir, ic + rg + 16, y + 55, bankaFont, M.yazi, 36);
    cizSatirlar(c, sahipSatir, ic, y + 26 + ust + 26, sahipFont, M.soluk, 32);
    let px = 40;
    const eni = () => { c.font = `800 ${px}px ${MONO}`; return c.measureText(x.iban).width; };
    while (px > 22 && eni() > KUTU_IC) px--;
    yaz(c, x.iban, ic, y + ust + sahipBoyu + 80, `800 ${px}px ${MONO}`, M.yazi);
    return y + h;
  }
  function ibanPostu(gruplar) {
    const tek = gruplar.length === 1, g0 = gruplar[0];
    const sayi = gruplar.reduce((t, g) => t + g.ibanlar.length, 0);
    let dogal = 0; // ölçme geçişindeki yükseklik
    return tuvale((c, boy) => {
      const bant = ustBant(c, boy, {
        etiket: tek ? 'IBAN BİLGİLERİ' : 'IBAN LİSTESİ', ad: tek ? g0.ad : 'Şirket Hesapları',
        alt: tek ? '' : `${gruplar.length} şirket · ${sayi} hesap`,
        rozet: tek ? (g0.sirket ? kisaltma(g0.kisa || g0.ad) : basHarfler(g0.ad)) : '',
      });
      let y = bant + 40 + (boy > dogal ? Math.round((boy - dogal) / 2) : 0); // az hesapta kare kartın ortasında durur
      gruplar.forEach((g, i) => {
        if (!tek) {
          const font = `800 31px ${YUVARLAK}`, satir = sar(c, g.ad, font, KUTU_G - 44);
          if (i) y += 14;
          daire(c, KUTU_X + 12, y + 24, 11, BES[i % BES.length]);
          cizSatirlar(c, satir, KUTU_X + 36, y + 35, font, M.mor, 40);
          y += 56 + (satir.length - 1) * 40;
        }
        for (const x of g.ibanlar) y = hesapKutusu(c, y, x) + 18;
      });
      const son = altSus(c, y + 6, boy);
      if (!boy) dogal = son;
      return Math.max(son, W);
    });
  }
  /* aynı listenin e-postaya yapışan yazı hâli */
  function htmlIban(gruplar) {
    const tek = gruplar.length === 1, sayac = { n: 0 };
    const satirlar = (g) => g.ibanlar.map((x) => ({ etiket: [x.doviz, x.banka, x.sube, x.sahip].filter(Boolean).join(' · ') || 'IBAN', deger: x.iban, mono: true, simge: 'kart' }));
    const govde = hBant({ etiket: tek ? 'IBAN BİLGİLERİ' : 'IBAN LİSTESİ', ad: tek ? gruplar[0].ad : 'Şirket Hesapları', alt: '' })
      + gruplar.map((g, i) => hBolum([tek ? '' : g.ad, satirlar(g)], sayac, BES[i % BES.length])).join('');
    return `<meta charset="utf-8">${hTablo(govde + hAlt)}<br>`;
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
  /* dosya adı karşı tarafta görünür: Türkçe harfler kalır, dosya adında olmayan işaretler çıkar */
  const dosyaAdi = (s) => String(s || '').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Kartvizit';
  const gorselDosyasi = (tuval, ad) => new File([blobHemen(tuval)], `${dosyaAdi(ad)}.png`, { type: 'image/png' });
  function paylasilabilir() {
    try { return typeof navigator.share === 'function' && !!navigator.canShare && navigator.canShare({ files: [new File(['x'], 'a.pdf', { type: 'application/pdf' })] }); } catch { return false; }
  }
  function indir(dosya) {
    const url = URL.createObjectURL(dosya), a = document.createElement('a');
    a.href = url; a.download = dosya.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  // ---------------------------------------------------------------- e-postaya yapışan kartvizit (gerçek yazı)
  /* Aynı kartvizitin e-posta hâli: Outlook ve Gmail'in de gösterdiği çerçeveli tablo ve satır içi renkler. Karşı taraf
     her yazıyı seçip kopyalayabilir. Yalnızca panoya yazılır, sayfaya eklenmez. */
  const kacis = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/\r?\n/g, '<br>');
  const H_YAZI = "font-family:'Segoe UI',Arial,sans-serif";
  const H_SAYI = "font-family:Consolas,'Courier New',monospace";
  const hHucre = (ic, zemin, stil, ek = '') => `<td${ek} bgcolor="${zemin}" style="background-color:${zemin};${stil}">${ic}</td>`;
  const hYazi = (metin, stil) => `<span style="${stil}">${kacis(metin)}</span>`;
  const hSerit = `<tr><td colspan="2" style="padding:0;font-size:0;line-height:0"><table cellpadding="0" cellspacing="0" border="0" width="100%" style="width:100%;border-collapse:collapse"><tr>${BES.map((r) => `<td width="20%" height="6" bgcolor="${r}" style="background-color:${r};font-size:0;line-height:6px">&nbsp;</td>`).join('')}</tr></table></td></tr>`;
  const hBant = ({ etiket, ad, alt }) => `<tr>${hHucre(`<span style="${H_YAZI};font-size:11px;font-weight:bold;color:${M.morKoyu};background-color:${M.sari}">&nbsp;&nbsp;${kacis(etiket)}&nbsp;&nbsp;</span><br><span style="${H_YAZI};font-size:21px;line-height:1.5;font-weight:bold;color:${M.beyaz}">${kacis(ad)}</span>${alt ? `<br>${hYazi(alt, `${H_YAZI};font-size:13px;color:#efe3f8`)}` : ''}`, M.mor, 'padding:18px 20px 16px', ' colspan="2"')}</tr>${hSerit}`;
  const hBaslik = (metin, renk) => `<tr>${hHucre(`<span style="color:${renk};font-size:15px">●</span> ${hYazi(buyuk(metin), `color:${M.mor}`)}`, M.beyaz, `padding:14px 20px 4px;${H_YAZI};font-size:12px;font-weight:bold`, ' colspan="2"')}</tr>`;
  function hSatir(s, sayac) {
    const [, zemin] = TONLAR[(sayac.n++) % TONLAR.length];
    const resim = RESIM[s.simge || simgeAdi(s.etiket)];
    return `<tr>${hHucre(`<table cellpadding="0" cellspacing="0" border="0"><tr><td width="34" height="34" align="center" valign="middle" bgcolor="${zemin}" style="background-color:${zemin};border-radius:10px;font-size:16px;line-height:34px">${resim}</td></tr></table>`, M.beyaz, `padding:8px 0 8px 18px;border-bottom:1px solid ${M.cizgi}`, ' width="46" valign="middle"')}${hHucre(`${hYazi(buyuk(s.etiket), `${H_YAZI};font-size:10px;font-weight:bold;color:${M.soluk}`)}<br>${hYazi(s.deger, `${s.mono ? H_SAYI : H_YAZI};font-size:${s.buyuk ? 17 : 15}px;font-weight:bold;color:${M.yazi}`)}`, M.beyaz, `padding:7px 18px 8px 12px;border-bottom:1px solid ${M.cizgi}`, ' valign="middle"')}</tr>`;
  }
  const hBolum = ([baslik, satirlar], sayac, renk) => { const d = dolu(satirlar); return d.length ? (baslik ? hBaslik(baslik, renk) : '') + d.map((s) => hSatir(s, sayac)).join('') : ''; };
  /* bağlantılar kartvizit renginde kalsın (posta programı maviye boyamasın) */
  const hBag = (adres, metin) => `<a href="${kacis(adres)}" style="color:${M.yazi};text-decoration:none">${kacis(metin)}</a>`;
  /* iletişim kişisi: kartvizitin son satırı; ayrı kutu yok, üstünde ince çizgi, küçük mor başlık ve kalın ad */
  const hIletisim = (k) => {
    const yollar = [k.tel ? `📱&nbsp;${hBag(`tel:${k.tel.replace(/[^\d+]/g, '')}`, k.tel)}` : '', k.eposta ? `✉️&nbsp;${hBag(`mailto:${k.eposta}`, k.eposta)}` : ''].filter(Boolean).join(' &nbsp;&nbsp; ');
    const cizgi = `border-top:2px solid ${M.kenar}`;
    return `<tr>${hHucre(`<table cellpadding="0" cellspacing="0" border="0"><tr><td width="34" height="34" align="center" valign="middle" bgcolor="${M.lila}" style="background-color:${M.lila};border-radius:10px;font-size:16px;line-height:34px">${RESIM.kisi}</td></tr></table>`, M.beyaz, `padding:11px 0 11px 18px;${cizgi}`, ' width="46" valign="middle"')}${hHucre(`${hYazi(buyuk(`${k.etiket} · ${k.unvan}`), `${H_YAZI};font-size:10px;font-weight:bold;color:${M.mor}`)}<br>${hYazi(k.ad, `${H_YAZI};font-size:15px;font-weight:bold;color:${M.yazi}`)}${yollar ? `<br><span style="${H_YAZI};font-size:13px;color:${M.yazi}">${yollar}</span>` : ''}`, M.beyaz, `padding:9px 18px 10px 12px;${cizgi}`, ' valign="middle"')}</tr>`;
  };
  const hTablo = (govde) => `<table cellpadding="0" cellspacing="0" border="0" width="540" bgcolor="${M.beyaz}" style="width:540px;max-width:100%;border-collapse:separate;border-spacing:0;background-color:${M.beyaz};border:2px solid ${M.kenar};border-radius:18px;overflow:hidden">${govde}</table>`;
  const hAlt = hSerit;
  function hKunye({ tur, alan: a, ek = [], ibanlar = [], bicim = 'kisa' }) {
    const sayac = { n: 0 };
    if (tur === 'kisi') return hBant({ etiket: 'KARTVİZİT', ad: a.ad, alt: [a.unvan, a.sirket].filter(Boolean).join(' · ') }) + hBolum(['', kisiSatirlari(a, ek, ibanlar)], sayac, M.mor);
    const kisaAd = a.kisa && buyuk(a.kisa) !== buyuk(bantAdi(a, bicim)) ? buyuk(a.kisa) : '';
    return hBant({ etiket: bicim === 'kisa' ? 'FATURA BİLGİLERİ' : 'ŞİRKET BİLGİLERİ', ad: bantAdi(a, bicim), alt: [kisaAd, bicim === 'tam' && a.sap ? `SAP ${a.sap}` : ''].filter(Boolean).join(' · ') })
      + sirketBolumleri(a, ek, ibanlar, bicim).map((b, i) => hBolum(b, sayac, BES[i % BES.length])).join('');
  }
  /** Tek kartvizit: { tur, alan, ek, ibanlar, bicim, iletisim } */
  const htmlKunye = ({ iletisim = null, ...kayit }) => `<meta charset="utf-8">${hTablo(hKunye(kayit) + (iletisim ? hIletisim(iletisim) : '') + hAlt)}<br>`;
  /** Birden çok kartvizit alt alta; iletişim kişisi en alttaki kartvizitin içinde, bir kez */
  const htmlKunyeler = ({ kayitlar, iletisim = null }) => `<meta charset="utf-8">${kayitlar.map((k, i) => hTablo(hKunye(k) + (iletisim && i === kayitlar.length - 1 ? hIletisim(iletisim) : '') + hAlt)).join('<br>')}<br>`;

  window.AnahtarPost = Object.freeze({ kisiPostu, kisaPostu, sirketPostu, listePostu, ibanPostu, htmlKunye, htmlKunyeler, htmlIban, panoya, gorselDosyasi, paylasilabilir, indir });
})();
