/* Anahtar · Excel'den (yapıştırarak ya da dosyadan) şirket bilgisi okuma.
   Yalnızca metni alanlara ayırır; kayıt Hızlı Bilgi'de, şifreli olarak yapılır. Bu dosyada gerçek bilgi yoktur. */
(() => {
  'use strict';
  /* başlık adları: büyük harfe çevrilip Türkçe harfler sadeleştirilir, nokta ve boşluklar atılır */
  const sade = (s) => String(s || '').toLocaleUpperCase('tr').replace(/[İIŞĞÜÖÇÂÎÛ]/g, (c) => ({ İ: 'I', I: 'I', Ş: 'S', Ğ: 'G', Ü: 'U', Ö: 'O', Ç: 'C', Â: 'A', Î: 'I', Û: 'U' }[c])).replace(/[^A-Z0-9]/g, '');
  const BASLIK = {
    SAP: 'sap', SAPKODU: 'sap', SAPKOD: 'sap',
    SIRKET: 'ad', SIRKETADI: 'ad', SIRKETUNVANI: 'ad', SIRKETUNVAN: 'ad', UNVAN: 'ad', UNVANI: 'ad', TICARIUNVAN: 'ad', TICARIUNVANI: 'ad', TICARETUNVANI: 'ad', FIRMA: 'ad', FIRMAADI: 'ad', FIRMAUNVANI: 'ad',
    KISAISMI: 'kisa', KISAISIM: 'kisa', KISAAD: 'kisa', KISAADI: 'kisa', KISA: 'kisa',
    VDAIRESI: 'vd', VERGIDAIRESI: 'vd', VERGIDAIRESIADI: 'vd', VD: 'vd2',
    VNO: 'vno', VERGINO: 'vno', VERGINUMARASI: 'vno', VKN: 'vno', VERGIKIMLIKNO: 'vno', VERGIKIMLIKNUMARASI: 'vno',
    VKOD: 'vkod', VKODU: 'vkod', VDKODU: 'vkod', VDKOD: 'vkod', VERGIDAIRESIKODU: 'vkod',
    ADRES: 'adres', ADRESI: 'adres', MERKEZADRESI: 'adres',
    TICARETODASI: 'oda', ODA: 'oda',
    TICARETSICIL: 'sicil', TICARETSICILNO: 'sicil', TICARETSICILNUMARASI: 'sicil', SICILNO: 'sicil', TICSICILNO: 'sicil',
    MERSIS: 'mersis', MERSISNO: 'mersis', MERSISNUMARASI: 'mersis',
    KEP: 'kep', KEPADRESI: 'kep',
    NACE: 'nace', NACEKODU: 'nace',
    KURULUSTARIHI: 'kurulus', KURULUS: 'kurulus', KURULUSTAR: 'kurulus',
    TEL: 'tel', TELEFON: 'tel', TELEFONNO: 'tel',
    EPOSTA: 'eposta', EMAIL: 'eposta', MAIL: 'eposta', MAILADRESI: 'eposta',
    WEB: 'web', WEBSITESI: 'web', INTERNETSITESI: 'web',
  };
  const anahtarOf = (baslik) => BASLIK[sade(baslik)] || null;
  const temiz = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();

  /* Excel panosu: sekmeyle ayrılmış; içinde satır sonu olan hücre tırnak içinde gelir */
  function sekmeli(metin) {
    const satirlar = [];
    let satir = [], h = '', tirnak = false;
    for (let i = 0; i < metin.length; i++) {
      const c = metin[i];
      if (tirnak) {
        if (c === '"') { if (metin[i + 1] === '"') { h += '"'; i++; } else tirnak = false; } else h += c;
      } else if (c === '"' && h === '') tirnak = true;
      else if (c === '\t') { satir.push(h); h = ''; }
      else if (c === '\n') { satir.push(h); satirlar.push(satir); satir = []; h = ''; }
      else if (c !== '\r') h += c;
    }
    satir.push(h);
    satirlar.push(satir);
    return satirlar.map((s) => s.map(temiz)).filter((s) => s.some(Boolean));
  }
  /* dosyadan gelen hücreler sayı ya da tarih olabilir */
  const hucre = (v) => (v == null ? '' : typeof v === 'object' ? v.d || (v.p != null ? `%${Math.round(v.p * 10000) / 100}` : '') : temiz(v));

  /* başlık satırı: en az üç tanınan sütun ve içinde unvan ya da vergi numarası */
  function baslikSatiri(satirlar) {
    for (let i = 0; i < Math.min(satirlar.length, 15); i++) {
      const k = satirlar[i].map(anahtarOf).filter(Boolean);
      if (k.length >= 3 && (k.includes('ad') || k.includes('vno'))) return i;
    }
    return -1;
  }

  const HANE = { vno: 10, mersis: 16, vkod: 6 };
  const ETIKET = { vno: 'Vergi no', mersis: 'MERSİS', vkod: 'V.D. kodu' };
  /* ham sütunlardan bir şirket kaydı */
  function kayit(ciftler) {
    const alan = {}, ek = [], uyarilar = [];
    let vd2 = '';
    for (const [baslik, deger] of ciftler) {
      if (!deger || deger === '-') continue;
      const k = anahtarOf(baslik);
      if (k === 'vd2') vd2 = deger;
      else if (k && !alan[k]) alan[k] = deger;
      else if (baslik) ek.push([temiz(baslik).slice(0, 60), deger]);
    }
    /* "V.D." sütunu genellikle vergi dairesinin büyük harfli tekrarıdır */
    if (vd2) {
      if (!alan.vd) alan.vd = vd2;
      else if (alan.vd.toLocaleUpperCase('tr') !== vd2.toLocaleUpperCase('tr')) ek.push(['V.D.', vd2]);
    }
    for (const k of Object.keys(HANE)) {
      if (!alan[k]) continue;
      const v = alan[k].replace(/\s/g, '');
      if (!/^\d+$/.test(v)) { uyarilar.push(`${ETIKET[k]} yalnızca rakam olmalı`); continue; }
      alan[k] = v;
      /* Excel sayıya çevirdiyse baştaki sıfırlar düşer: geri eklenir */
      if (v.length < HANE[k] && v.length >= HANE[k] - 3) { alan[k] = v.padStart(HANE[k], '0'); uyarilar.push(`${ETIKET[k]} başına sıfır eklendi`); }
      else if (v.length !== HANE[k]) uyarilar.push(`${ETIKET[k]} ${HANE[k]} haneli değil`);
    }
    if (!alan.vno) uyarilar.push('Vergi no boş');
    else if (alan.mersis && alan.mersis.length === 16 && /^\d{10}$/.test(alan.vno) && !alan.mersis.includes(alan.vno)) uyarilar.push('MERSİS içinde vergi no geçmiyor, kontrol et');
    return { alan, ek, uyarilar };
  }

  /* tablo (her satır bir şirket) ya da iki sütunlu/“Başlık: değer” biçiminde tek tek bloklar */
  function satirlardan(satirlar) {
    const b = baslikSatiri(satirlar);
    if (b >= 0) {
      const basliklar = satirlar[b];
      return satirlar.slice(b + 1).map((s) => kayit(basliklar.map((h, i) => [h, s[i] || '']))).filter((k) => k.alan.ad);
    }
    const cift = satirlar.filter((s) => s.filter(Boolean).length === 2 && anahtarOf(s[0]));
    if (cift.length >= 3) {
      const bloklar = [];
      let simdiki = [];
      for (const [k, v] of cift) {
        if (anahtarOf(k) === 'ad' && simdiki.some(([x]) => anahtarOf(x) === 'ad')) { bloklar.push(simdiki); simdiki = []; }
        simdiki.push([k, v]);
      }
      bloklar.push(simdiki);
      return bloklar.map(kayit).filter((k) => k.alan.ad);
    }
    return null;
  }
  function etiketli(metin) {
    const bloklar = String(metin).split(/\n\s*\n/).map((blok) => blok.split('\n').map(temiz).filter(Boolean));
    return bloklar.map((satirlar) => {
      const ciftler = [], artan = [];
      for (const s of satirlar) {
        const m = s.match(/^([^:]{2,40}):\s*(.+)$/);
        if (m) ciftler.push([m[1], m[2]]);
        else if (!ciftler.some(([k]) => anahtarOf(k) === 'ad')) ciftler.push(['Ticari Unvan', s]);
        else artan.push(s); // başlıksız satır kaybolmasın
      }
      if (artan.length) ciftler.push(['Not', artan.join(' · ')]);
      return ciftler.filter(([k]) => anahtarOf(k)).length >= 2 ? kayit(ciftler) : null;
    }).filter((k) => k && k.alan.ad);
  }

  /** Metni ya da dosya satırlarını okur: { kayitlar, sorun } */
  function coz(girdi) {
    const satirlar = Array.isArray(girdi) ? girdi.map((s) => s.map(hucre)).filter((s) => s.some(Boolean)) : sekmeli(String(girdi || ''));
    let kayitlar = satirlardan(satirlar);
    if (!kayitlar && !Array.isArray(girdi)) kayitlar = etiketli(girdi);
    kayitlar = kayitlar || [];
    let sorun = '';
    if (!kayitlar.length) {
      sorun = Array.isArray(girdi) || String(girdi).includes('\t')
        ? 'Tabloda başlık satırı bulunamadı. “ŞİRKET”, “V.NO” gibi başlıkları da seçip kopyala.'
        : 'Sütunlar ayrılmamış görünüyor. Tabloyu doğrudan Excel’den başlık satırıyla kopyala.';
    }
    /* V.D. kodu çoğunda doluysa boş kalanlar ayrıca uyarılır */
    const kodlu = kayitlar.filter((k) => k.alan.vkod).length;
    if (kodlu * 2 > kayitlar.length) for (const k of kayitlar) if (!k.alan.vkod) k.uyarilar.push('V.D. kodu boş');
    return { kayitlar, sorun };
  }

  /* aynı vergi numarası (yoksa aynı unvan) varsa yeni kart açılmaz, üzerine güncellenir */
  const kimlik = (a) => (a.vno ? `v:${a.vno}` : `a:${sade(a.ad)}`);
  function birlestir(kayitlar, mevcut) {
    const eski = new Map(mevcut.map((r) => [kimlik(r.alan), r]));
    const sonuc = new Map();
    for (const k of kayitlar) {
      const anahtar = kimlik(k.alan), r = eski.get(anahtar), onceki = sonuc.get(anahtar);
      const temel = onceki || (r ? { id: r.id, alan: r.alan, ek: r.ek } : { id: null, alan: {}, ek: [] });
      const alan = { ...temel.alan, ...k.alan };
      const ekHarita = new Map([...temel.ek, ...k.ek]);
      const ek = [...ekHarita];
      const ayni = !!r && JSON.stringify(alan) === JSON.stringify(r.alan) && JSON.stringify(ek) === JSON.stringify(r.ek);
      sonuc.set(anahtar, { id: temel.id, alan, ek, uyarilar: k.uyarilar, durum: r ? (ayni ? 'ayni' : 'guncelle') : 'yeni' });
    }
    return [...sonuc.values()];
  }

  window.AnahtarAktar = Object.freeze({ coz, birlestir });
})();
