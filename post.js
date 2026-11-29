/* Anahtar · Paylaşıma hazır künye görselleri: ekrandaki kartın açık renkli hâli (PNG) ve e-postaya yapışan renkli
   yazı hâli. Çizilen yazıların yerleri de saklanır; pdf.js bunlarla yazısı kopyalanabilen PDF üretir.
   Her şey yalnızca bu cihazda hazırlanır; sen paylaşmadıkça hiçbir yere gönderilmez. Bu dosyada gerçek bilgi yoktur. */
(() => {
  'use strict';
  const W = 1080;
  const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  const SERIF = '"Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif';
  const MONO = 'ui-monospace, "SF Mono", Menlo, "Cascadia Mono", Consolas, monospace';
  const R = {
    zemin: '#f3efe6', indigo: '#2c2a5a', yazi: '#24223d', soluk: '#7a7592', kehribar: '#f2af44', kehribarKoyu: '#95600d',
    lale: '#b0423a', zeytin: '#62712f', cam: '#2f7d73', mor: '#6a55a8', cizgi: '#ebe5f2',
  };
  /* index.html'deki çizgi simgeleriyle aynı (24x24) */
  const SIMGE = {
    phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',
    mail: 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 7l9 6 9-6',
    pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM14.5 9.5a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0z',
    globe: 'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0zM3 12h18M12 3c2.5 2.8 3.8 5.8 3.8 9S14.5 18.2 12 21c-2.5-2.8-3.8-5.8-3.8-9S9.5 5.8 12 3z',
    bank: 'M3 9.5 12 4l9 5.5ZM5.5 12v6M10 12v6M14 12v6M18.5 12v6M3 21h18',
    building: 'M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2',
    info: 'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0zM12 11v6M12 7.500v.1',
  };
  const buyuk = (s) => String(s || '').toLocaleUpperCase('tr');
  const basHarfler = (ad) => String(ad || '').trim().split(/\s+/).filter(Boolean).map((s) => s[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join('').toLocaleUpperCase('tr');

  /* görselde ve e-postaya yapışan künyede aynı satırlar */
  const kisiSatirlari = (alan, ek, ibanlar) => [
    ['phone', 'Cep Telefonu', alan.tel, R.cam], ['mail', 'E-posta', alan.eposta, R.mor], ['pin', 'Adres', alan.adres, R.lale], ['globe', 'Web', alan.web, R.zeytin],
    ...ibanlar.map((x) => ['bank', `IBAN${x.banka ? ' · ' + x.banka : ''}${x.doviz ? ' (' + x.doviz + ')' : ''}`, x.iban, R.indigo, true]),
    ...ek.map(([k, v]) => ['info', k, v, R.kehribarKoyu]),
  ].filter((s) => s[2]);
  const kisaHucreleri = (a) => [
    { etiket: 'Vergi Dairesi', deger: a.vd }, { etiket: 'Vergi No', deger: a.vno, mono: true, buyuk: true },
    { etiket: 'Adres', deger: a.adres, tam: true },
    { etiket: 'Telefon', deger: a.tel }, { etiket: 'Web', deger: a.web },
  ];
  const bankaHucreleri = (ibanlar) => ibanlar.map((x) => ({ etiket: [x.banka, x.doviz].filter(Boolean).join(' · ') || 'IBAN', deger: x.iban, mono: true, tam: true }));

  /* RaDe imzası önceden yüklenir ki kopyalama dokunuşla aynı anda yapılabilsin */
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
  const gecis = (c, x0, y0, x1, y1, ...duraklar) => {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    duraklar.forEach((renk, i) => g.addColorStop(i / (duraklar.length - 1), renk));
    return g;
  };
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

  /* Etiket üstte, değer altta; kısa alanlar yan yana iki sütuna dizilir */
  function izgara(c, hucreler, w) {
    const ara = 30, yarim = (w - ara) / 2;
    const dolu = hucreler.filter((h) => h && h.deger).map((h) => {
      const font = `${h.buyuk ? 700 : 600} ${h.buyuk ? 40 : 30}px ${h.mono ? MONO : SANS}`;
      c.font = font;
      return { ...h, font, tam: h.tam || c.measureText(String(h.deger)).width > yarim };
    });
    const yer = [];
    let y = 0;
    for (let i = 0; i < dolu.length;) {
      const cift = !dolu[i].tam && dolu[i + 1] && !dolu[i + 1].tam;
      const grup = cift ? [dolu[i], dolu[i + 1]] : [dolu[i]];
      const gen = cift ? yarim : w;
      let boy = 0;
      grup.forEach((h, k) => {
        const satirlar = sar(c, h.deger, h.font, gen);
        const ls = h.buyuk ? 48 : 38;
        yer.push({ h, satirlar, x: k * (yarim + ara), y, ls });
        boy = Math.max(boy, 30 + satirlar.length * ls);
      });
      y += boy + 18;
      i += grup.length;
    }
    return {
      yukseklik: Math.max(0, y - 18),
      ciz(x0, y0) {
        for (const p of yer) {
          yaz(c, buyuk(p.h.etiket), x0 + p.x, y0 + p.y + 20, `700 19px ${SANS}`, R.soluk);
          cizSatirlar(c, p.satirlar, x0 + p.x, y0 + p.y + 20 + p.ls - 4, p.h.font, R.yazi, p.ls);
        }
      },
    };
  }
  /* Renkli şeritli beyaz bölüm kartı */
  function bolum(c, y, baslik, renk, ikon, hucreler) {
    const x = 52, w = W - 104, ic = w - 84;
    const g = izgara(c, hucreler, ic);
    if (!g.yukseklik) return 0;
    const h = 96 + g.yukseklik + 30;
    kutu(c, x, y, w, h, 28, '#ffffff', R.cizgi);
    c.save(); kutu(c, x, y, w, h, 28); c.clip(); c.fillStyle = renk; c.fillRect(x, y, 12, h); c.restore();
    c.beginPath(); c.arc(x + 62, y + 48, 24, 0, Math.PI * 2); c.fillStyle = renk + '1f'; c.fill();
    simge(c, ikon, x + 48, y + 34, 28, renk, 2.2);
    yaz(c, buyuk(baslik), x + 100, y + 58, `800 25px ${SANS}`, renk);
    g.ciz(x + 50, y + 96);
    return h;
  }
  const serit = (c, x, y, w, h = 14) => { c.fillStyle = gecis(c, x, 0, x + w, 0, '#b0423a', '#f2af44', '#62712f'); c.fillRect(x, y, w, h); };
  /* "İletişim · Muhasebe Müdürü" kartı: paylaşan kişinin adı ve numarası */
  function iletisimKarti(c, y, k) {
    const x = 52, w = W - 104;
    const adSatir = sar(c, k.ad, `700 44px ${SERIF}`, w - 330);
    const yollar = [['phone', k.tel], ['mail', k.eposta]].filter(([, v]) => v);
    const h = 78 + adSatir.length * 52 + yollar.length * 44 + 26;
    kutu(c, x, y, w, h, 28, gecis(c, x, y, x + w, y + h, '#fff3d8', '#fde9c4'), '#f0cf8f');
    yaz(c, buyuk(`${k.etiket} · ${k.unvan}`), x + 44, y + 52, `800 24px ${SANS}`, R.kehribarKoyu);
    cizSatirlar(c, adSatir, x + 44, y + 106, `700 44px ${SERIF}`, R.indigo, 52);
    let yy = y + 106 + (adSatir.length - 1) * 52 + 18;
    for (const [ikon, deger] of yollar) {
      yy += 44;
      simge(c, ikon, x + 44, yy - 26, 28, R.kehribarKoyu, 2.2);
      yaz(c, deger, x + 86, yy - 3, `600 30px ${SANS}`, R.yazi);
    }
    return h;
  }
  /* iki geçişte çizer: ilkinde yükseklik ölçülür, ikincisinde gerçek tuvale basılır */
  function tuvale(ciz) {
    const olcu = document.createElement('canvas');
    olcu.width = W; olcu.height = 10;
    const boy = Math.ceil(ciz(olcu.getContext('2d'), 0));
    const t = document.createElement('canvas');
    t.width = W; t.height = boy;
    const c = t.getContext('2d');
    c.fillStyle = R.zemin; c.fillRect(0, 0, W, boy);
    c.yazilar = [];
    ciz(c, boy);
    t.yazilar = c.yazilar;
    return t;
  }
  /* dış kart: açık gökyüzü tonlu, kehribar çerçeveli (ekrandaki kartın açık hâli) */
  function disKart(c, boy) {
    if (!boy) return;
    kutu(c, 24, 24, W - 48, boy - 48, 40, gecis(c, 0, 0, W, boy, '#fffaf0', '#f4f1fd', '#fdf6e8'));
    const isik = c.createRadialGradient(W - 90, 40, 0, W - 90, 40, 420);
    isik.addColorStop(0, 'rgba(242,175,68,.30)'); isik.addColorStop(1, 'rgba(242,175,68,0)');
    c.save(); kutu(c, 24, 24, W - 48, boy - 48, 40); c.clip(); c.fillStyle = isik; c.fillRect(0, 0, W, 520); serit(c, 24, boy - 40, W - 48, 16); c.restore();
    kutu(c, 24, 24, W - 48, boy - 48, 40, null, '#efc77c', 3);
  }

  // ---------------------------------------------------------------- şahsi künye
  function kisiPostu({ alan, ek = [], ibanlar = [] }) {
    return tuvale((c, boy) => {
      disKart(c, boy);
      let y = 74;
      c.beginPath(); c.arc(168, y + 80, 86, 0, Math.PI * 2); c.fillStyle = 'rgba(242,175,68,.22)'; c.fill();
      c.beginPath(); c.arc(168, y + 80, 74, 0, Math.PI * 2); c.fillStyle = gecis(c, 96, y, 240, y + 160, '#ffe3a6', '#f2af44'); c.fill();
      yaz(c, basHarfler(alan.ad), 168, y + 100, `700 56px ${SERIF}`, R.indigo, 'center');
      const adX = 290, adW = W - adX - 76;
      const adSatir = sar(c, alan.ad, `700 58px ${SERIF}`, adW);
      const unvan = [alan.unvan, alan.sirket].filter(Boolean).join(' · ');
      const unvanSatir = unvan ? sar(c, unvan, `600 31px ${SANS}`, W - adX - 80) : [];
      const metinBoy = adSatir.length * 66 + unvanSatir.length * 42;
      let ty = y + Math.max(50, 80 - metinBoy / 2 + 46);
      cizSatirlar(c, adSatir, adX, ty, `700 58px ${SERIF}`, R.indigo, 66);
      ty += (adSatir.length - 1) * 66 + 50;
      cizSatirlar(c, unvanSatir, adX, ty, `600 31px ${SANS}`, R.kehribarKoyu, 42);
      y = Math.max(y + 186, ty + unvanSatir.length * 42 - 8);
      c.fillStyle = 'rgba(242,175,68,.55)'; c.fillRect(72, y, W - 144, 3);
      y += 34;
      for (const [ikon, etiket, deger, renk, mono] of kisiSatirlari(alan, ek, ibanlar)) {
        const font = mono ? `700 33px ${MONO}` : `600 35px ${SANS}`;
        const parca = sar(c, deger, font, W - 262);
        const h = Math.max(96, 54 + parca.length * 44);
        kutu(c, 64, y, W - 128, h, 24, 'rgba(255,255,255,.86)', R.cizgi);
        c.beginPath(); c.arc(122, y + h / 2, 32, 0, Math.PI * 2); c.fillStyle = renk + '1f'; c.fill();
        simge(c, ikon, 105, y + h / 2 - 17, 34, renk, 2.1);
        yaz(c, buyuk(etiket), 176, y + 34, `700 19px ${SANS}`, R.soluk);
        cizSatirlar(c, parca, 176, y + 76, font, R.yazi, 44);
        y += h + 16;
      }
      imzaCiz(c, W - 306, y, 220); // imza kartın altında
      return y + 94 + 56;
    });
  }

  /* şirket görselinin başlığı: kısa ad (istenirse SAP), imza ve büyük unvan; alt kenarın y'sini verir */
  function sirketBasligi(c, a, sap) {
    let y = 62;
    const cip = (metin, x, dolgu, renk, cizgi) => {
      c.font = `800 29px ${SANS}`;
      const w = c.measureText(metin).width + 46;
      kutu(c, x, y, w, 56, 28, dolgu, cizgi);
      yaz(c, metin, x + 23, y + 39, `800 29px ${SANS}`, renk);
      return x + w + 14;
    };
    let cx = 64;
    if (a.kisa) {
      /* uzun kısa ad imzaya taşmasın */
      c.font = `800 29px ${SANS}`;
      const sapGen = sap ? c.measureText(`SAP ${sap}`).width + 60 : 0;
      let kisa = buyuk(a.kisa);
      while (kisa.length > 4 && c.measureText(kisa).width + 46 > W - 270 - 64 - sapGen) kisa = kisa.slice(0, -2) + '…';
      cx = cip(kisa, cx, R.indigo, '#ffe3a6');
    }
    if (sap) cip(`SAP ${sap}`, cx, '#ffffff', R.indigo, '#d9d3ee');
    imzaCiz(c, W - 250, 52, 178);
    y += 86;
    c.beginPath(); c.arc(122, y + 54, 56, 0, Math.PI * 2); c.fillStyle = gecis(c, 66, y, 180, y + 110, '#ffe3a6', '#f2af44'); c.fill();
    simge(c, 'building', 91, y + 23, 62, R.indigo, 1.7);
    const unvanSatir = sar(c, a.ad, `700 52px ${SERIF}`, W - 286);
    const ust = y + Math.max(46, 72 - (unvanSatir.length - 1) * 30);
    cizSatirlar(c, unvanSatir, 206, ust, `700 52px ${SERIF}`, R.indigo, 62);
    return Math.max(y + 128, ust + (unvanSatir.length - 1) * 62 + 38);
  }

  // ---------------------------------------------------------------- kısa şirket künyesi (dışarıya paylaşılan)
  function kisaPostu({ alan: a, ibanlar = [], iletisim = null }) {
    return tuvale((c, boy) => {
      disKart(c, boy);
      let y = sirketBasligi(c, a, '');
      const h = bolum(c, y, 'Şirket Bilgileri', '#c07c0c', 'building', kisaHucreleri(a));
      if (h) y += h + 22;
      if (ibanlar.length) y += bolum(c, y, 'Banka Hesapları', R.mor, 'bank', bankaHucreleri(ibanlar)) + 22;
      if (iletisim) y += iletisimKarti(c, y, iletisim) + 22;
      return y + 36;
    });
  }

  // ---------------------------------------------------------------- tüm bilgilerle şirket künyesi (“Tümü”)
  function sirketPostu({ alan: a, ek = [], ibanlar = [], iletisim = null }) {
    return tuvale((c, boy) => {
      disKart(c, boy);
      let y = sirketBasligi(c, a, a.sap);
      const fAdres = a.f_adres && a.f_adres !== a.adres;
      const bolumler = [
        ['Fatura Bilgileri', '#c07c0c', 'info', [
          a.f_unvan && a.f_unvan !== a.ad ? { etiket: 'Fatura Unvanı', deger: a.f_unvan, tam: true } : null,
          { etiket: 'Vergi Dairesi', deger: a.vd }, { etiket: 'Vergi Dairesi Kodu', deger: a.vkod, mono: true },
          { etiket: 'Vergi No', deger: a.vno, mono: true, buyuk: true, tam: true },
          { etiket: fAdres ? 'Fatura Adresi' : 'Adres', deger: fAdres ? a.f_adres : a.adres, tam: true },
          { etiket: 'e-Fatura / e-Arşiv E-postası', deger: a.f_eposta, tam: true }, { etiket: 'Fatura Notu', deger: a.f_not, tam: true },
        ]],
        ['Sicil Bilgileri', R.cam, 'building', [
          { etiket: 'MERSİS No', deger: a.mersis, mono: true, buyuk: true, tam: true },
          { etiket: 'Ticaret Odası', deger: a.oda }, { etiket: 'Ticaret Sicil No', deger: a.sicil, mono: true },
          { etiket: 'Kuruluş Tarihi', deger: a.kurulus }, { etiket: 'NACE Kodu', deger: a.nace, mono: true },
        ]],
        ['İletişim', R.lale, 'phone', [
          { etiket: 'Telefon', deger: a.tel }, { etiket: 'E-posta', deger: a.eposta }, { etiket: 'KEP Adresi', deger: a.kep, tam: true },
          { etiket: 'Web', deger: a.web }, fAdres ? { etiket: 'Merkez Adresi', deger: a.adres, tam: true } : null,
        ]],
        ibanlar.length ? ['Banka Hesapları', R.mor, 'bank', bankaHucreleri(ibanlar)] : null,
        ek.length ? ['Ek Bilgiler', R.zeytin, 'info', ek.map(([k, v]) => ({ etiket: k, deger: v }))] : null,
      ].filter(Boolean);
      for (const [baslik, renk, ikon, hucreler] of bolumler) {
        const h = bolum(c, y, baslik, renk, ikon, hucreler);
        if (h) y += h + 22;
      }
      if (iletisim) y += iletisimKarti(c, y, iletisim) + 22;
      return y + 36;
    });
  }

  // ---------------------------------------------------------------- toplu liste (birden fazla şirket, tek görsel)
  const RENKLER = ['#4a4788', '#2f7d73', '#b0423a', '#95600d', '#62712f', '#6a55a8'];
  function listePostu({ sirketler, iletisim = null, baslik = 'Şirket Bilgileri', kisa = false }) {
    return tuvale((c, boy) => {
      disKart(c, boy);
      yaz(c, baslik, 70, 128, `700 56px ${SERIF}`, R.indigo);
      yaz(c, `${sirketler.length} şirket`, 72, 174, `600 28px ${SANS}`, R.kehribarKoyu);
      imzaCiz(c, W - 292, 66, 220);
      let y = 212;
      const iki = sirketler.length > 2;
      const kw = iki ? (W - 128 - 22) / 2 : W - 128, ic = kw - 48;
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
          /* yan yana sığmayan parça (e-posta, KEP, IBAN) etiketin altına iner, gerekirse harfleri küçülür: kopyalanınca bölünmesin */
          let px = 22;
          const enUzun = () => { c.font = `600 ${px}px ${SANS}`; return Math.max(...String(v).split(/\s+/).map((p) => c.measureText(p).width)); };
          const alta = enUzun() > ic - lw || (k.startsWith('IBAN') && c.measureText(String(v)).width > ic - lw);
          const gen = alta ? ic : ic - lw;
          while (px > 15 && enUzun() > gen) px--;
          const font = `600 ${px}px ${SANS}`;
          return { k, lw, alta, font, satirlar: sar(c, v, font, gen) };
        });
        const satirBoyu = (s) => (s.alta ? 28 : 0) + s.satirlar.length * 30 + 6;
        const boyu = 82 + unvan.length * 34 + 10 + alanlar.reduce((t, s) => t + satirBoyu(s), 0) + 18;
        return {
          boyu,
          ciz(x, yy, i) {
            const renk = RENKLER[i % RENKLER.length];
            kutu(c, x, yy, kw, boyu, 22, '#ffffff', R.cizgi);
            c.save(); kutu(c, x, yy, kw, boyu, 22); c.clip(); c.fillStyle = renk; c.fillRect(x, yy, kw, 10); c.restore();
            c.font = `800 21px ${SANS}`;
            let etiket = buyuk(a.kisa || a.ad);
            while (etiket.length > 4 && c.measureText(etiket).width > ic - 150) etiket = etiket.slice(0, -2) + '…';
            kutu(c, x + 22, yy + 28, c.measureText(etiket).width + 30, 40, 20, renk + '1f');
            yaz(c, etiket, x + 37, yy + 56, `800 21px ${SANS}`, renk);
            if (a.sap && !kisa) yaz(c, `SAP ${a.sap}`, x + kw - 24, yy + 56, `700 19px ${SANS}`, R.soluk, 'right');
            cizSatirlar(c, unvan, x + 24, yy + 108, `700 27px ${SERIF}`, R.indigo, 34);
            let sy = yy + 82 + unvan.length * 34 + 28;
            for (const s of alanlar) {
              yaz(c, s.k, x + 24, sy, `700 19px ${SANS}`, R.soluk);
              cizSatirlar(c, s.satirlar, x + 24 + (s.alta ? 0 : s.lw), sy + (s.alta ? 28 : 0), s.font, R.yazi, 30);
              sy += satirBoyu(s);
            }
          },
        };
      };
      for (let i = 0; i < sirketler.length; i += iki ? 2 : 1) {
        const satir = sirketler.slice(i, i + (iki ? 2 : 1)).map(kart);
        satir.forEach((k, j) => k.ciz(64 + j * (kw + 22), y, i + j));
        y += Math.max(...satir.map((k) => k.boyu)) + 22;
      }
      if (iletisim) y += iletisimKarti(c, y, iletisim) + 22;
      return y + 36;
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

  // ---------------------------------------------------------------- e-postaya yapışan renkli künye (gerçek yazı)
  /* Kart düğmesinin gönderdiği künyenin e-posta hâli: Outlook ve Gmail'in de gösterdiği tablo ve satır içi renkler.
     Karşı taraf her yazıyı seçip kopyalayabilir. Yalnızca panoya yazılır, sayfaya eklenmez. */
  const kacis = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/\r?\n/g, '<br>');
  const H_YAZI = "font-family:'Segoe UI',Arial,sans-serif";
  const H_BASLIK = "font-family:'Palatino Linotype',Palatino,Georgia,serif";
  const H_SAYI = "font-family:Consolas,'Courier New',monospace";
  const hHucre = (ic, stil, ek = '') => `<td valign="top" bgcolor="#ffffff"${ek} style="background:#ffffff;${stil}">${ic}</td>`;
  const hSatir = (renk, etiket, deger, sayi) => `<tr>${hHucre(kacis(buyuk(etiket)), `border-left:6px solid ${renk};border-bottom:1px solid ${R.cizgi};padding:7px 8px 6px 14px;${H_YAZI};font-size:11px;font-weight:bold;color:${R.soluk}`, ' width="140"')}${hHucre(kacis(deger), `border-bottom:1px solid ${R.cizgi};padding:5px 14px 6px 0;${sayi ? H_SAYI : H_YAZI};font-size:15px;font-weight:bold;color:${R.yazi}`)}</tr>`;
  const hBaslik = (renk, metin) => `<tr>${hHucre(kacis(buyuk(metin)), `border-left:6px solid ${renk};padding:10px 14px 3px;${H_YAZI};font-size:12px;font-weight:bold;color:${renk}`, ' colspan="2"')}</tr>`;
  const hAra = '<tr><td colspan="2" height="8" style="font-size:0;line-height:8px">&nbsp;</td></tr>';
  function hBolum(baslik, renk, hucreler) {
    const dolu = hucreler.filter((h) => h && h.deger);
    return dolu.length ? hAra + hBaslik(renk, baslik) + dolu.map((h) => hSatir(renk, h.etiket, h.deger, h.mono)).join('') : '';
  }
  const hIletisim = (k) => `${hAra}<tr><td colspan="2" bgcolor="#fdebc6" style="background:#fdebc6;padding:11px 16px;${H_YAZI};font-size:14px;color:${R.yazi}"><span style="font-size:11px;font-weight:bold;color:${R.kehribarKoyu}">${kacis(buyuk(`${k.etiket} · ${k.unvan}`))}</span><br><span style="${H_BASLIK};font-size:19px;font-weight:bold;color:${R.indigo}">${kacis(k.ad)}</span>${k.tel ? `<br>Cep: <b>${kacis(k.tel)}</b>` : ''}${k.eposta ? `<br>E-posta: <b>${kacis(k.eposta)}</b>` : ''}</td></tr>`;
  /** { tur: 'kisi' | 'sirket', alan, ek, ibanlar, iletisim } → şahsi künye ya da kısa şirket künyesi */
  function htmlKunye({ tur, alan: a, ek = [], ibanlar = [], iletisim = null }) {
    const kisi = tur === 'kisi';
    const unvan = kisi ? [a.unvan, a.sirket].filter(Boolean).join(' · ') : '';
    const rozet = kisi ? basHarfler(a.ad) : buyuk(a.kisa || '');
    const ust = `<tr><td colspan="2" bgcolor="#fff4dd" style="background:#fff4dd;padding:14px 16px 12px;border-bottom:3px solid ${R.kehribar}">`
      + (rozet ? `<span style="${H_YAZI};font-size:12px;font-weight:bold;background:${kisi ? R.kehribar : R.indigo};color:${kisi ? R.indigo : '#ffe3a6'}">&nbsp;${kacis(rozet)}&nbsp;</span><br>` : '')
      + `<span style="${H_BASLIK};font-size:21px;font-weight:bold;color:${R.indigo}">${kacis(a.ad)}</span>`
      + (unvan ? `<br><span style="${H_YAZI};font-size:13px;font-weight:bold;color:${R.kehribarKoyu}">${kacis(unvan)}</span>` : '')
      + '</td></tr>';
    const govde = kisi
      ? hAra + kisiSatirlari(a, ek, ibanlar).map(([, etiket, deger, renk, mono]) => hSatir(renk, etiket, deger, mono)).join('')
      : hBolum('Şirket Bilgileri', '#c07c0c', kisaHucreleri(a)) + hBolum('Banka Hesapları', R.mor, bankaHucreleri(ibanlar));
    /* borders "separate": sol renk şeridi dış çerçevenin içinde kalır */
    return `<meta charset="utf-8"><table cellpadding="0" cellspacing="0" border="0" width="540" bgcolor="#fffaf0" style="width:540px;max-width:100%;border-collapse:separate;border-spacing:0;background:#fffaf0;border:2px solid #efc77c">${ust}${govde}${iletisim ? hIletisim(iletisim) : ''}${hAra}<tr><td colspan="2" height="6" bgcolor="${R.kehribar}" style="background:${R.kehribar};font-size:0;line-height:6px">&nbsp;</td></tr></table><br>`;
  }

  window.AnahtarPost = Object.freeze({ kisiPostu, kisaPostu, sirketPostu, listePostu, htmlKunye, panoya, paylasilabilir, indir });
})();
