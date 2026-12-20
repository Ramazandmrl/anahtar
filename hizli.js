/* Hızlı Bilgi: şahsi kartvizit (satır; dokununca kart), “Şirket Kartvizitleri” başlığı (altında Kartvizitler ve
   şirket IBAN'ları). Aynı anda yalnızca biri açıktır.
   Şahsi kartvizit kapalıyken “Kartvizit önizle” başlığıyla bilgilerimi gösterir; dokununca bütün bilgileriyle açılır,
   Diğer Şifreler ve Kişiler kutuları da kartın içindedir (kartvizit henüz yoksa kutular hep görünür). “IBAN'larım”
   kapalı gelir; gidecek hesaplar Şirketsel'deki gibi yanlarındaki yuvarlakla işaretlenir. Şirket satırına dokununca fatura özeti açılır; “Detay” öbür bilgileri aşağıya indirir. “Önizle”
   satırda ve kartın tepesindedir. Paylaş, WhatsApp ve E-posta ne gönderileceğini sorar: çerçeveli mesaj, görsel ya
   da PDF. Bilgisayarda WhatsApp ve posta uygulaması doğrudan açılır. Görsel kopyala görseli kopyalar.
   Şirket paylaşımında fatura özeti (ve İletişim) gider; “Tümü” seçilince bütün bilgiler. Aynı kartlar Şirketsel'de
   de gösterilir. Kayıtlar şifrelerle aynı şifreli dosyada, "hb-" ile başlayan kimliklerle durur; alanlar eski
   sürümlerin de koruduğu "notlar" alanında tutulur. Bu dosyada hiçbir gerçek bilgi yoktur. */
(() => {
  'use strict';
  let api = null;
  let acikId = null; // ayrıntı penceresi açık olan IBAN
  let benimAcik = false; // v38: IBAN'larım Benim'in altında kapalı bir satırdır; dokununca açılır
  let acikKisi = null; // v38: Benim'de adıma dokununca açılan kartvizit
  let yeniKart = false; // az önce açılan kart bir kez yumuşakça iner
  let acikSirket = null, sirketDetay = false; // listede kart olarak açılan şirket
  let secimModu = false;
  const secili = new Set(); // toplu paylaşım için seçilen şirketler
  let acikBolum = null; // açık başlık: 'sirket'
  let sirketSekme = null; // Şirket Kartvizitleri altında: null (yalnız iki düğme), 'kart' ya da 'iban'
  const ibanSecili = new Set(); // şirket IBAN listesinde işaretlenenler (boşsa hepsi gider)
  const $ = (id) => document.getElementById(id);
  const el = (etiket, sinif, yazi) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; };
  const simge = (ad) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', '#i-' + ad); s.appendChild(u); return s;
  };
  const dugme = (sinif, ad, fn) => { const b = el('button', sinif); b.type = 'button'; if (ad) b.setAttribute('aria-label', ad); b.addEventListener('click', fn); return b; };
  const ikonluDugme = (sinif, ikon, yazi, fn) => { const b = dugme(sinif, null, fn); b.append(simge(ikon), el('span', '', yazi)); return b; };
  const buyuk = (s) => String(s || '').toLocaleUpperCase('tr');

  const TURLER = {
    kisi: { ad: 'Şahsi Kartvizit', yeni: 'Kartvizitimi oluştur', alanlar: [
      ['ad', 'Ad Soyad', { zorunlu: 1 }], ['unvan', 'Unvan / Görev', { ipucu: 'ör. Muhasebe Müdürü' }], ['sirket', 'Şirket'], ['tel', 'Cep Telefonu', { tur: 'tel' }],
      ['eposta', 'E-posta', { tur: 'email' }], ['adres', 'Adres', { cok: 1 }], ['web', 'Web / LinkedIn']] },
    sirket: { ad: 'Şirket Kartviziti', yeni: 'Şirket ekle', alanlar: [
      ['ad', 'Ticari Unvan', { zorunlu: 1 }], ['kisa', 'Kısa Ad (kutuda görünür)'], ['sap', 'SAP Kodu', { sayi: 1 }], ['vd', 'Vergi Dairesi'], ['vkod', 'Vergi Dairesi Kodu', { sayi: 1 }],
      ['vno', 'Vergi No', { sayi: 1 }], ['mersis', 'MERSİS No', { sayi: 1 }], ['oda', 'Ticaret Odası'], ['sicil', 'Ticaret Sicil No'], ['kurulus', 'Kuruluş Tarihi', { ipucu: 'gg.aa.yyyy' }],
      ['nace', 'NACE Kodu', { sayi: 1 }], ['adres', 'Adres', { cok: 1 }], ['tel', 'Telefon', { tur: 'tel' }], ['eposta', 'E-posta', { tur: 'email' }], ['kep', 'KEP Adresi'], ['web', 'Web Sitesi'],
      ['_fatura', 'Fatura Bilgileri (farklıysa doldur)', { baslik: 1 }], ['f_unvan', 'Fatura Unvanı', { ipucu: 'Boşsa ticari unvan' }], ['f_adres', 'Fatura Adresi', { cok: 1, ipucu: 'Boşsa şirket adresi' }],
      ['f_eposta', 'e-Fatura / e-Arşiv E-postası', { tur: 'email' }], ['f_not', 'Fatura Notu', { cok: 1 }]] },
    iban: { ad: 'IBAN', yeni: 'IBAN ekle', alanlar: [
      ['ad', 'Hesap Sahibi', { zorunlu: 1 }], ['iban', 'IBAN', { zorunlu: 1, iban: 1 }], ['banka', 'Banka', { liste: 'banka-listesi' }], ['sube', 'Şube'],
      ['doviz', 'Para Birimi', { secim: ['TL', 'USD', 'EUR', 'GBP'] }], ['ait', 'Kime Ait', { ait: 1 }], ['aciklama', 'Açıklama']] },
  };

  // ---------------------------------------------------------------- kayıtlar
  function oku(e) {
    if (!e.id.startsWith('hb-')) return null;
    try {
      const d = JSON.parse(e.notes);
      if (d && d.hb === 1 && TURLER[d.tur]) return { id: e.id, tur: d.tur, alan: d.alan || {}, ek: Array.isArray(d.ek) ? d.ek : [], sira: e.createdAt || 0 };
    } catch { /* tanınmayan kayıt */ }
    return null;
  }
  const tumu = () => api.kayitlar().map(oku).filter(Boolean).sort((a, b) => a.sira - b.sira);
  const turden = (t) => tumu().filter((r) => r.tur === t);
  const bul = (id) => tumu().find((r) => r.id === id) || null;
  const gorunenAd = (r) => (r.tur === 'sirket' ? r.alan.kisa || r.alan.ad : r.tur === 'iban' ? r.alan.banka || r.alan.ad : r.alan.ad) || TURLER[r.tur].ad;

  // ---------------------------------------------------------------- IBAN
  const ibanTemiz = (s) => String(s || '').replace(/[\s-]/g, '').toUpperCase();
  const ibanYaz = (s) => ibanTemiz(s).replace(/(.{4})/g, '$1 ').trim();
  function ibanGecerli(s) {
    const v = ibanTemiz(s);
    if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(v) || (v.startsWith('TR') && v.length !== 26)) return false;
    const rakam = (v.slice(4) + v.slice(0, 4)).replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
    let kalan = 0;
    for (const c of rakam) kalan = (kalan * 10 + Number(c)) % 97;
    return kalan === 1;
  }

  // ---------------------------------------------------------------- paylaşım metni (çerçeveli; WhatsApp'ta *…* kalın görünür)
  const blok = (baslik, satirlar) => {
    const dolu = satirlar.filter(([, v]) => v);
    return dolu.length ? [`*${baslik}*`, ...dolu.map(([k, v]) => (k ? `${k}: ${v}` : v))].join('\n') : '';
  };
  const ibanSatirlari = (r) => [['Hesap Sahibi', r.alan.ad], ['Banka', r.alan.banka], ['Şube', r.alan.sube], ['IBAN', ibanYaz(r.alan.iban)], ['Para Birimi', r.alan.doviz], ['Açıklama', r.alan.aciklama], ...r.ek];
  const DOVIZ_SIRA = ['TL', 'USD', 'EUR', 'GBP'];
  const dovizSirasi = (x) => DOVIZ_SIRA.indexOf(x.alan.doviz) + 1 || DOVIZ_SIRA.length + 1;
  /* önce TL, sonra döviz hesapları; aynı birimde eklenme sırası */
  const dovizeGore = (liste) => [...liste].sort((a, b) => dovizSirasi(a) - dovizSirasi(b) || a.sira - b.sira);
  const bagliIbanlar = (r) => dovizeGore(turden('iban').filter((x) => (x.alan.ait || 'sahsi') === (r.tur === 'kisi' ? 'sahsi' : r.id)));
  /* secim verilirse yalnızca işaretli hesaplar */
  const ibanlarAl = (r, secim) => bagliIbanlar(r).filter((x) => !secim || secim.has(x.id));
  /* fatura bilgisi kartvizitten farklı mı? farklı değilse paylaşılan pakette tekrar edilmez */
  const faturaFarki = (a) => !!((a.f_unvan && a.f_unvan !== a.ad) || (a.f_adres && a.f_adres !== a.adres) || a.f_eposta || a.f_not);
  /* fatura özeti: şirket kartında, görselde ve “Fatura özeti” paylaşımında aynı satırlar */
  const faturaOzeti = (a) => [['Fatura Unvanı', a.f_unvan || a.ad], ['Vergi Dairesi', a.vd], ['Vergi No', a.vno], ['Fatura Adresi', a.f_adres || a.adres], ['e-Fatura E-postası', a.f_eposta], ['Not', a.f_not]];
  function bolumler(r) {
    const a = r.alan;
    if (r.tur === 'kisi') {
      return [{ anahtar: 'kunye', baslik: a.ad, satirlar: [['', [a.unvan, a.sirket].filter(Boolean).join(' · ')], ['Cep', a.tel], ['E-posta', a.eposta], ['Adres', a.adres], ['Web', a.web], ...r.ek] }];
    }
    if (r.tur === 'sirket') {
      return [
        { anahtar: 'kunye', baslik: 'ŞİRKET KARTVİZİTİ', satirlar: [['Ticari Unvan', a.ad], ['Vergi Dairesi', a.vd], ['Vergi Dairesi Kodu', a.vkod], ['Vergi No', a.vno], ['MERSİS No', a.mersis], ['Ticaret Odası', a.oda], ['Ticaret Sicil No', a.sicil], ['Kuruluş Tarihi', a.kurulus], ['NACE Kodu', a.nace], ['Adres', a.adres], ['Telefon', a.tel], ['E-posta', a.eposta], ['KEP', a.kep], ['Web', a.web], ['SAP Kodu', a.sap], ...r.ek] },
        { anahtar: 'fatura', baslik: 'FATURA BİLGİLERİ', satirlar: faturaOzeti(a) },
      ];
    }
    return [{ anahtar: 'iban', baslik: 'IBAN BİLGİSİ', satirlar: ibanSatirlari(r) }];
  }
  const faturaMetni = (r) => blok('FATURA BİLGİLERİ', bolumler(r)[1].satirlar);
  const duz = (t) => t.replace(/\*([^*\n]+)\*/g, '$1');

  const UST = `┏${'━'.repeat(14)}┓`, ALT = `┗${'━'.repeat(14)}┛`, ARA = '┈'.repeat(14), SON = '━'.repeat(16);
  const YAZI_SIMGESI = {
    Unvan: '🏢', 'Ticari Unvan': '🏢', 'Vergi Dairesi': '🏛️', 'Vergi Dairesi Kodu': '🔖', 'Vergi No': '🔢', 'MERSİS No': '🆔', 'Ticaret Odası': '🏫',
    'Ticaret Sicil No': '📘', 'Kuruluş Tarihi': '📅', 'NACE Kodu': '🏷️', 'SAP Kodu': '🧾', Adres: '📍', Telefon: '📞', Cep: '📱', 'E-posta': '✉️',
    KEP: '📨', Web: '🌐', 'Hesap Sahibi': '👤', Banka: '🏦', Şube: '🏬', IBAN: '💳', 'Para Birimi': '💱', Açıklama: '📝', Not: '📝', 'Fatura Unvanı': '🧾',
    'Fatura Adresi': '📍', 'e-Fatura E-postası': '📧',
  };
  const satirYaz = ([k, v]) => (k ? `${YAZI_SIMGESI[k] || '▫️'} *${k}:* ${v}` : v);
  /* bir kaydın bölümleri: [alt başlık ya da '', satırlar] */
  function mesajParcalari(r, ibanEkle, bicim, secim) {
    const a = r.alan;
    let p;
    if (r.tur === 'sirket' && bicim === 'kisa') p = [['', faturaOzeti(a).map(([k, v]) => [k === 'Fatura Unvanı' ? 'Unvan' : k, v])]];
    else if (r.tur === 'sirket') p = bolumler(r).filter((b) => b.anahtar !== 'fatura' || faturaFarki(a)).map((b, i) => [i ? b.baslik : '', b.satirlar]);
    else if (r.tur === 'kisi') p = [['', [['', `*${a.ad}*`], ...bolumler(r)[0].satirlar]]];
    else p = [['', ibanSatirlari(r)]];
    if (ibanEkle) p.push(...ibanlarAl(r, secim).map((x) => [x.alan.doviz ? `IBAN (${x.alan.doviz})` : 'IBAN', ibanSatirlari(x).filter(([k]) => k !== 'Para Birimi')]));
    return p.map(([b, s]) => [b, s.filter(([, v]) => v)]).filter(([, s]) => s.length);
  }
  const mesajBasligi = (r, bicim) => (r.tur === 'kisi' ? '👤 *KARTVİZİT*' : r.tur === 'iban' ? '🏦 *IBAN BİLGİSİ*' : bicim === 'kisa' ? '🧾 *FATURA BİLGİLERİ*' : '📋 *ŞİRKET BİLGİLERİ*');
  const kayitMesaji = (r, ibanEkle, bicim, secim) => `${UST}\n${mesajBasligi(r, bicim)}\n${ALT}\n` + mesajParcalari(r, ibanEkle, bicim, secim).map(([b, s]) => [...(b ? [`▸ *${b}*`] : []), ...s.map(satirYaz)].join('\n')).join(`\n${ARA}\n`);

  /* Şirket paylaşımında “İletişim · Muhasebe Müdürü” olarak şahsi kartvizitindeki ad ve numara eklenir */
  const PAYLAS_KEY = 'anahtar.paylas';
  const tercih = () => {
    let t = {};
    try { t = JSON.parse(localStorage.getItem(PAYLAS_KEY) || '{}') || {}; } catch { /* yok say */ }
    /* birden çok şirkette en altta bir kez eklenir; istenirse eklenmez (eski “temsilci” seçimi de İletişim sayılır) */
    return { beni: t.beni === 'yok' ? 'yok' : 'iletisim', cokBeni: t.cokBeni === 'yok' ? 'yok' : 'iletisim', mod: t.mod === 'tek' ? 'tek' : 'ayri' };
  };
  const tercihYaz = (o) => { try { localStorage.setItem(PAYLAS_KEY, JSON.stringify({ ...tercih(), ...o })); } catch { /* yok say */ } };
  function iletisimBilgisi(secim = tercih().beni) {
    const k = secim !== 'yok' && turden('kisi')[0];
    return k ? { etiket: 'İletişim', unvan: k.alan.unvan || 'Muhasebe Müdürü', ad: k.alan.ad, tel: k.alan.tel || '', eposta: k.alan.eposta || '' } : null;
  }
  /* mesajda şirket satırlarıyla aynı biçimde: asıl olan şirket, iletişim kişisi altında sade durur */
  const iletisimMetni = (k) => [`👤 *${k.etiket}:* ${k.ad} · ${k.unvan}`, ...(k.tel ? [`📱 ${k.tel}`] : []), ...(k.eposta ? [`✉️ ${k.eposta}`] : [])].join('\n');
  /* birden çok kayıt alt alta; iletişim kişisi en altta bir kez, sonunda çerçeveyi kapatan çizgi */
  const metinPaketi = (kayitlar, ibanEkle, iletisim, bicim, secim) => [kayitlar.map((r) => kayitMesaji(r, ibanEkle, bicim, secim)).join('\n\n'), iletisim ? `${ARA}\n${iletisimMetni(iletisim)}` : '', SON].filter(Boolean).join('\n');

  /* görsel (post.js) */
  const ibanVerisi = (r, secim) => ibanlarAl(r, secim).map((x) => ({ banka: x.alan.banka || '', sube: x.alan.sube || '', doviz: x.alan.doviz || '', iban: ibanYaz(x.alan.iban) }));
  function gorselYap(r, ibanEkle, iletisim, bicim, secim) {
    const veri = { alan: r.alan, ek: r.ek, ibanlar: ibanEkle ? ibanVerisi(r, secim) : [] };
    if (r.tur === 'kisi') return window.AnahtarPost.kisiPostu(veri);
    return bicim === 'kisa' ? window.AnahtarPost.kisaPostu({ ...veri, iletisim }) : window.AnahtarPost.sirketPostu({ ...veri, iletisim });
  }
  /* karttaki düğmeler: şahsi kartvizit seçilen IBAN'larla, şirket fatura özetiyle (ve İletişim'le) gider */
  const kartIbanSecimi = (r) => (r.tur === 'kisi' ? kartIbanlari() : null);
  const kartIletisimi = (r) => (r.tur === 'sirket' ? iletisimBilgisi() : null);
  const kartGorseli = (r) => gorselYap(r, r.tur === 'kisi', kartIletisimi(r), 'kisa', kartIbanSecimi(r));
  const kartYazisi = (r) => metinPaketi([r], r.tur === 'kisi', kartIletisimi(r), 'kisa', kartIbanSecimi(r));
  /* karşı tarafta görünen ad: dosya adı ve e-posta konusu */
  const kunyeAdi = (r) => `${gorunenAd(r)} - ${r.tur === 'sirket' ? 'Fatura Bilgileri' : 'Kartvizit'}`;
  /* görseli doğrudan panoya (dokunuşla aynı anda) */
  const gorselKopyala = (r) => api.resimKopyala(kartGorseli(r));
  /* gönderilecek her şey ancak seçilince hazırlanır */
  const kartKaynagi = (r) => {
    const sirket = r.tur === 'sirket';
    return {
      ad: kunyeAdi(r), yaziAdi: sirket ? 'Fatura yazısı' : 'Kartvizit yazısı', renkli: sirket ? 'Renkli fatura bilgisi' : 'Renkli kartvizit',
      yazi: () => kartYazisi(r), tuvaller: () => [kartGorseli(r)],
      html: () => window.AnahtarPost.htmlKunye({ tur: r.tur, alan: r.alan, ek: r.ek, ibanlar: sirket ? [] : ibanVerisi(r, kartIbanSecimi(r)), bicim: 'kisa', iletisim: kartIletisimi(r) }),
    };
  };

  // ---------------------------------------------------------------- Paylaş, WhatsApp, E-posta: önce ne gideceği seçilir
  /* “Mesaj”: bilgiler iletinin içinde çerçeveli, düzenli yazı (bilgisayarda e-postaya renkli kartvizit yapışır).
     “Kartvizit görseli”: kartın resmi. “PDF”: yazısı seçilip kopyalanan dosya.
     Telefonda paylaşım menüsü açılır (e-posta mesajı doğrudan posta uygulamasında). Bilgisayarda WhatsApp ve posta
     uygulaması doğrudan açılır; görsel ve renkli kartvizit açılmadan önce panoya alınır (Ctrl+V). Telefonda
     WhatsApp'a dosyayla yazı birlikte verilmez: bazı telefonlar ikisinden birini düşürüyor. */
  const dokunmatik = () => !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  const YOL_ADI = { paylas: 'Paylaş', whatsapp: 'WhatsApp', eposta: 'E-posta' };
  /* nesne: gönderilen şey ('Kartvizit' ya da 'Liste') */
  function yolNotlari(yol, nesne) {
    if (yol === 'paylas') return ['Bilgiler seçtiğin uygulamanın mesajına düzenli yazı olarak girer.', `${nesne} resim olarak gider.`, 'PDF dosyası gider; yazısı seçilip kopyalanır.'];
    if (yol === 'whatsapp') {
      return dokunmatik()
        ? ['Çerçeveli, düzenli mesaj; karşı taraf basılı tutup kopyalar.', `${nesne} fotoğraf olarak gider.`, 'PDF gider; açılınca yazısı seçilip kopyalanır.']
        : ['WhatsApp açılır, mesaj hazır gelir: sohbeti seçip gönder.', 'Görsel kopyalanır, WhatsApp açılır: sohbette Ctrl+V.', 'PDF indirilir, WhatsApp açılır: dosyayı sohbete sürükle.'];
    }
    return dokunmatik()
      ? ['Posta uygulaması konu ve düzenli yazıyla açılır.', `${nesne} resim olarak eklenir (menüden Mail’i seç).`, 'PDF eklenir (menüden Mail’i seç).']
      : [`Renkli, çerçeveli ${nesne.toLocaleLowerCase('tr')} kopyalanır, e-posta açılır: içine Ctrl+V.`, 'Görsel kopyalanır, e-posta açılır: içine Ctrl+V.', 'PDF indirilir, e-posta açılır: dosyayı ekle.'];
  }
  function gonder(yol, r) {
    if (yol === 'paylas' && !window.AnahtarPost.paylasilabilir()) { if (r.tur === 'kisi') kisiOnizle(r); else paylasAc([r.id], 'kisa'); return; } // paylaşım menüsü yoksa: önizleme
    yolSor(yol, gorunenAd(r), () => kartKaynagi(r), r.tur === 'sirket' ? 'Fatura bilgisi' : 'Kartvizit');
  }
  let yl = null; // { yol, kaynak }: “Ne gönderilsin?” penceresi
  function yolSor(yol, baslik, kaynak, nesne = 'Kartvizit') {
    yl = { yol, kaynak };
    $('yl-ust').textContent = `${YOL_ADI[yol]} · ${baslik}`;
    const notlar = yolNotlari(yol, nesne);
    ['yl-mesaj', 'yl-gorsel', 'yl-pdf'].forEach((id, i) => { $(id).querySelector('small').textContent = notlar[i]; });
    $('yl-gorsel').querySelector('b').textContent = `${nesne} görseli`;
    if (!$('dlg-yol').open) $('dlg-yol').showModal();
  }
  /* seçim düğmesinin kendi dokunuşuyla gönderilir (iPhone kuralı) */
  function yolSecildi(bicim) {
    if (!yl) return;
    const { yol, kaynak } = yl;
    yl = null;
    $('dlg-yol').close();
    ilet(yol, bicim, kaynak());
  }
  /* kartın düğmeleri de paylaşım penceresi de buradan gönderir */
  function ilet(yol, bicim, k) {
    const masaustu = !dokunmatik();
    if (bicim === 'mesaj') {
      if (yol === 'eposta') {
        if (masaustu) kopyalayipAc('eposta', k, api.zenginKopyala(k.html(), duz(k.yazi())), `${k.renkli || 'Renkli kartvizit'} kopyalandı: e-postanın içine tıklayıp Ctrl+V`);
        else eposta(k.ad, k.yazi());
        return;
      }
      if (yol === 'whatsapp' && masaustu) { whatsapp(k.yazi()); return; }
      yaziPaylas(yol === 'whatsapp' ? k.yazi() : duz(k.yazi()));
      return;
    }
    if (bicim === 'gorsel') {
      const [tuval] = k.tuvaller();
      if (masaustu && yol !== 'paylas') { kopyalayipAc(yol, k, api.resimKopyala(tuval), `Görsel kopyalandı: ${yol === 'whatsapp' ? 'sohbete' : 'e-postanın içine'} tıklayıp Ctrl+V`); return; }
      dosyaPaylas(yol, k, window.AnahtarPost.gorselDosyasi(tuval, k.ad));
      return;
    }
    const dosya = window.AnahtarPdf.dosya(k.tuvaller(), k.ad);
    if (masaustu && yol !== 'paylas') {
      window.AnahtarPost.indir(dosya);
      const kopya = yol === 'whatsapp' ? api.paketKopyala(duz(k.yazi()), k.yaziAdi || 'Kartvizit yazısı') : Promise.resolve(false);
      Promise.resolve(kopya).then((tamam) => setTimeout(() => {
        uygulamaAc(yol, k.ad);
        api.bildir(yol === 'whatsapp' ? `PDF İndirilenler’de: sohbete sürükle${tamam ? ' (yazısı da kopyalandı)' : ''}` : 'PDF İndirilenler’de: e-postaya ekle', 7000);
      }, 300));
      return;
    }
    dosyaPaylas(yol, k, dosya);
  }
  /* önce panoya yazılır (sayfa öndeyken), sonra uygulama açılır */
  async function kopyalayipAc(yol, k, kopya, bilgi) {
    const tamam = await kopya;
    uygulamaAc(yol, k.ad);
    api.bildir(tamam ? bilgi : 'Kopyalanamadı: “PDF olarak” seçeneğini kullan.', 7000);
  }
  function uygulamaAc(yol, konu) {
    baglantiAc(yol === 'whatsapp' ? 'whatsapp://send' : `mailto:?subject=${encodeURIComponent(konu)}`, false);
  }
  /* telefonda (ve Paylaş'ta) dosya paylaşım menüsüyle; WhatsApp PDF'inde yazı panoya, e-posta PDF'inde iletiye */
  function dosyaPaylas(yol, k, dosya) {
    let paylasilir = false;
    try { paylasilir = typeof navigator.share === 'function' && !!navigator.canShare && navigator.canShare({ files: [dosya] }); } catch { /* yok say */ }
    if (!paylasilir) { window.AnahtarPost.indir(dosya); api.bildir('Paylaşım menüsü yok: dosya indirildi.', 5000); return; }
    const pdf = dosya.type === 'application/pdf';
    const veri = pdf ? { files: [dosya], title: k.ad } : { files: [dosya] };
    if (pdf && yol === 'eposta') veri.text = duz(k.yazi());
    if (pdf && yol === 'whatsapp') api.paketKopyala(duz(k.yazi()), `${k.yaziAdi || 'Kartvizit yazısı'} da`);
    navigator.share(veri).catch((e) => { if (!e || e.name !== 'AbortError') api.bildir('Paylaşım açılamadı.'); });
  }
  function yaziPaylas(metin) {
    if (typeof navigator.share !== 'function') { whatsapp(metin); return; }
    navigator.share({ text: metin }).catch((e) => { if (!e || e.name !== 'AbortError') api.bildir('Paylaşım açılamadı.'); });
  }

  // ---------------------------------------------------------------- yazı paylaşım düğmeleri (Excel özeti de kullanır)
  function baglantiAc(url, yeniSekme) {
    const a = el('a');
    a.href = url;
    if (yeniSekme) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    document.body.appendChild(a); a.click(); a.remove();
  }
  /* bilgisayarda WhatsApp uygulaması doğrudan açılır; uzun metin bağlantıya sığmazsa kopyalanır, sohbette yapıştırılır */
  function whatsapp(metin) {
    const masaustu = !dokunmatik();
    if (encodeURIComponent(metin).length > (masaustu ? 1900 : 6000)) {
      Promise.resolve(api.paketKopyala(metin, 'Metin')).then((tamam) => {
        baglantiAc(masaustu ? 'whatsapp://send' : 'https://wa.me/', !masaustu);
        if (tamam) api.bildir(`Metin uzun olduğu için kopyalandı: sohbete ${masaustu ? 'tıklayıp Ctrl+V' : 'yapıştır'}`, 7000);
      });
      return;
    }
    if (masaustu) baglantiAc(`whatsapp://send?text=${encodeURIComponent(metin)}`, false);
    else baglantiAc('https://wa.me/?text=' + encodeURIComponent(metin), true);
  }
  function eposta(konu, metin) {
    const govde = duz(metin).replace(/\r?\n/g, '\r\n');
    const sinir = dokunmatik() ? 20000 : 1800; // bilgisayardaki posta programları uzun bağlantıyı açamayabiliyor
    if (encodeURIComponent(govde).length > sinir) {
      Promise.resolve(api.paketKopyala(duz(metin), 'Metin')).then((tamam) => { if (tamam) api.bildir('Metin uzun olduğu için kopyalandı: e-postanın içine yapıştır', 7000); });
      baglantiAc(`mailto:?subject=${encodeURIComponent(konu)}`, false);
      return;
    }
    baglantiAc(`mailto:?subject=${encodeURIComponent(konu)}&body=${encodeURIComponent(govde)}`, false);
  }
  async function cihazlaPaylas(konu, metin) {
    try { await navigator.share({ title: konu, text: metin }); } catch (e) { if (!e || e.name !== 'AbortError') api.bildir('Paylaşım açılamadı.'); }
  }
  function paylasCubugu(metinVer, konu) {
    const cubuk = el('div', 'hb-share');
    const ekle = (ikon, yazi, sinif, fn) => cubuk.appendChild(ikonluDugme('hb-sbtn ' + sinif, ikon, yazi, fn));
    ekle('copy', 'Kopyala', 'ana', () => api.paketKopyala(duz(metinVer()), 'Bilgiler'));
    ekle('chat', 'WhatsApp', 'wa', () => whatsapp(metinVer()));
    ekle('mail', 'E-posta', '', () => eposta(konu, metinVer()));
    if (typeof navigator.share === 'function') ekle('share', 'Paylaş', '', () => cihazlaPaylas(konu, duz(metinVer())));
    return cubuk;
  }
  /* paylaşım penceresinde: bilgiler iletinin gövdesinde yazı olarak */
  function mesajSatiri(metinVer) {
    const s = el('div', 'pt-mesaj');
    const d = el('div', 'pt-dugmeler');
    d.append(
      ikonluDugme('btn', 'chat', 'WhatsApp', () => ilet('whatsapp', 'mesaj', pencereKaynagi(metinVer))),
      ikonluDugme('btn', 'mail', 'E-posta', () => ilet('eposta', 'mesaj', pencereKaynagi(metinVer))),
      ikonluDugme('btn', 'copy', 'Kopyala', () => api.paketKopyala(duz(metinVer()), 'Bilgiler')));
    s.append(el('p', 'pt-bolum-ad', 'Mesaj olarak · karşı taraf iletiden kopyalar'), d);
    return s;
  }
  /* penceredeki seçimler (fatura özeti/tümü, IBAN, iletişim) e-postaya yapışan renkli kartvizitlere de uyar */
  function pencereKaynagi(metinVer) {
    const ibanEkle = !$('pt-iban-wrap').hidden && $('pt-iban').checked;
    const kunyeler = ptKayitlar().map((r) => ({ tur: r.tur, alan: r.alan, ek: r.ek, ibanlar: ibanEkle ? ibanVerisi(r, pt.secim) : [], bicim: pt.bicim }));
    const iletisim = pt.tur === 'sirket' ? iletisimBilgisi(pt.beni) : null;
    const tuvaller = pt.gorseller.map((g) => g.tuval);
    const fatura = pt.tur === 'sirket' && pt.bicim === 'kisa';
    return {
      ad: pt.ad, yaziAdi: fatura ? 'Fatura yazısı' : 'Kartvizit yazısı', renkli: fatura ? 'Renkli fatura bilgisi' : 'Renkli kartvizit',
      yazi: metinVer, tuvaller: () => tuvaller,
      html: () => (kunyeler.length > 1 ? window.AnahtarPost.htmlKunyeler({ kayitlar: kunyeler, iletisim }) : window.AnahtarPost.htmlKunye({ ...kunyeler[0], iletisim })),
    };
  }

  // ---------------------------------------------------------------- kartın ortak parçaları
  const basHarfler = (ad) => String(ad || '').trim().split(/\s+/).filter(Boolean).map((s) => s[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join('').toLocaleUpperCase('tr');
  /* kartın çizgisi: dokununca ayrıntı iner, tekrar dokununca kapanır */
  function cizgiDugmesi(acik, fn) {
    const b = dugme('hb-v-cizgi', null, fn);
    b.setAttribute('aria-expanded', String(acik));
    b.append(el('span', '', acik ? 'Gizle' : 'Detay'), simge('chevron'));
    return b;
  }
  /* kartın dört düğmesi: ilk üçü kartviziti yazı ya da PDF olarak gönderir, sonuncusu görseli kopyalar */
  function kartDugmeleri(r, kopyaAdi) {
    const e = el('div', 'hb-v-acts');
    e.append(
      ikonluDugme('hb-v-btn ana', 'share', 'Paylaş', () => gonder('paylas', r)),
      ikonluDugme('hb-v-btn wa', 'chat', 'WhatsApp', () => gonder('whatsapp', r)),
      ikonluDugme('hb-v-btn', 'mail', 'E-posta', () => gonder('eposta', r)),
      ikonluDugme('hb-v-btn', 'copy', kopyaAdi, () => gorselKopyala(r)));
    return e;
  }
  const kartKapatDugmesi = (ad, fn) => { const b = dugme('hb-co-kapat', `${ad} kartını kapat`, fn); b.appendChild(simge('x')); return b; };
  /* kapalı hâl: tek satır; sağdaki ok aşağıya açılacağını gösterir */
  function satirOku() { const s = el('span', 'hb-co-ok'); s.appendChild(simge('chevron')); return s; }
  /* kart aşağıya açılır: başlığı yerinde kalır, altı ekrana sığmıyorsa yalnızca gerektiği kadar kayar */
  function kartaGotur(kart, secici) {
    if (!kart) return;
    const hedef = secici && kart.querySelector(secici);
    if (hedef) hedef.focus({ preventScroll: true });
    const cubuk = document.querySelector('#screen-main .topbar');
    const sinir = (parseFloat(getComputedStyle(cubuk).top) || 0) + cubuk.offsetHeight + 8;
    const alt = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--alt-yuk')) || 0; // alttaki bölüm düğmeleri
    const r = kart.getBoundingClientRect(), tasma = r.bottom + 12 - (window.innerHeight - alt);
    const kayma = r.top < sinir ? r.top - sinir : Math.max(0, Math.min(tasma, r.top - sinir));
    if (Math.abs(kayma) > 1) window.scrollBy({ top: kayma, behavior: 'smooth' });
  }

  // ---------------------------------------------------------------- şahsi kartvizit: satır → kart (bilgiler, gönderme, IBAN'larım)
  function kisiyiCiz(secici) {
    ciz();
    kartaGotur($('hb-root').querySelector('.hb-v-kisi'), secici);
  }
  /* “Önizle” kartın tepesinde durur; başlığa dokunmak da aynı pencereyi açar */
  const onizleDugmesi = (ad, fn) => { const b = dugme('hb-v-goz', ad, fn); b.append(simge('eye'), el('span', '', 'Önizle')); return b; };
  const gozDugmesi = (ad, fn) => { const b = dugme('hb-co-goz', ad, fn); b.appendChild(simge('eye')); return b; };
  /* yan yana seçenekler: “Hepsi | Seç”, “Kartvizitler | IBAN’lar” */
  function secimSeridi(ad, secenekler, deger, fn, sinif) {
    const kap = el('div', 'hb-seg' + (sinif ? ' ' + sinif : ''));
    kap.setAttribute('role', 'group');
    kap.setAttribute('aria-label', ad);
    for (const [v, yazi] of secenekler) {
      const b = dugme(v === deger ? 'on' : '', null, () => fn(v));
      b.textContent = yazi;
      b.dataset.secenek = v;
      b.setAttribute('aria-pressed', String(v === deger));
      kap.appendChild(b);
    }
    return kap;
  }
  /* eklenen IBAN yoksa kartvizit IBAN'sız açılır; pencerede istenirse hepsi eklenebilir */
  function kisiOnizle(r) { const k = kartIbanlari(); paylasAc([r.id], 'tam', k.size ? { secim: k, iban: true } : { iban: false }); }
  /* kartvizitin bilgileri: her satıra dokununca o bilgi kopyalanır */
  function kisiBilgileri(r) {
    const a = r.alan;
    const kap = el('div', 'hb-v-detay');
    const liste = el('div', 'hb-v-lines');
    const satir = (ikon, gosterilen, kopyalanan, ad, genis) => {
      const b = dugme('hb-v-line' + (genis ? ' genis' : ''), ad + ' kopyala', () => api.paketKopyala(kopyalanan, ad));
      b.append(simge(ikon), el('span', '', gosterilen));
      b.title = ad + ': dokun, kopyala';
      liste.appendChild(b);
    };
    for (const [ikon, deger, ad, genis] of [['phone', a.tel, 'Cep telefonu'], ['globe', a.web, 'Web adresi'], ['mail', a.eposta, 'E-posta'], ['pin', a.adres, 'Adres', true]]) {
      if (deger) satir(ikon, deger, deger, ad, genis || deger.length > 16);
    }
    for (const [k, v] of r.ek) satir('info', `${k}: ${v}`, v, k, `${k}: ${v}`.length > 18);
    kap.appendChild(liste);
    return kap;
  }
  /* IBAN'larım kapalı gelir. Açınca her hesabın solundaki yuvarlak (üstte “Tümünü seç”) o hesabı işaretler; seçim
     şifrelerle birlikte saklanır, öbür cihazlarda da aynıdır. Kartvizit ve “yalnız IBAN” gönderimi işaretlilerle gider. */
  const benimHesaplar = () => dovizeGore(turden('iban').filter((x) => ibanSahibi(x) === 'sahsi'));
  const KART_IBAN = 'hb-kk';
  function kartIbanlari() {
    const e = api.kayitlar().find((x) => x.id === KART_IBAN);
    let liste = [];
    try { const d = e && JSON.parse(e.notes); if (d && d.kk === 1 && Array.isArray(d.iban)) liste = d.iban; } catch { /* tanınmayan kayıt */ }
    return new Set(benimHesaplar().map((x) => x.id).filter((id) => liste.includes(id)));
  }
  /* kayıt hemen belleğe yazılır; ekran beklemeden yalnız IBAN bölümünü yeniler */
  function kartIbanYaz(kume, odak) {
    const yazma = api.yaz({ id: KART_IBAN, title: 'Kartvizit IBAN seçimi', notes: JSON.stringify({ kk: 1, iban: [...kume] }) });
    kisiYenile(odak);
    return yazma;
  }
  function hepsiniEkle() {
    const hesaplar = benimHesaplar();
    kartIbanYaz(new Set(kartIbanlari().size === hesaplar.length ? [] : hesaplar.map((x) => x.id)), '.hb-benim-tumsec');
  }
  function benimGruplari() {
    const k = kartIbanlari();
    return ibanGruplari().filter((g) => g.anahtar === 'sahsi').map((g) => ({ ...g, ibanlar: g.ibanlar.filter((x) => k.has(x.id)) })).filter((g) => g.ibanlar.length);
  }
  function benimIbanlar(kisi) {
    const hesaplar = benimHesaplar(), sahipAdi = kisi ? kisi.alan.ad : '', eklenen = kartIbanlari();
    const kap = el('section', 'hb-benim' + (benimAcik ? ' acik' : ''));
    kap.dataset.kisi = kisi ? kisi.id : '';
    const bas = dugme('hb-benim-ac', null, () => { benimAcik = !benimAcik; kisiYenile('.hb-benim-ac'); });
    bas.setAttribute('aria-expanded', String(benimAcik));
    const ic = el('span', 'hb-benim-ic'); ic.appendChild(simge('bank'));
    const t = el('span', 'hb-benim-ac-t');
    t.append(el('b', '', 'IBAN’larım'), el('small', '', !hesaplar.length ? 'Henüz şahsi IBAN yok' : `${hesaplar.length} hesap · ${eklenen.size ? `${eklenen.size} tanesi seçili` : 'seçilen yok'}`));
    bas.append(ic, t, satirOku());
    kap.appendChild(bas);
    if (!benimAcik) return kap;
    /* Şirketsel'deki gibi: her hesabın solundaki yuvarlakla işaretlenir; işaretliler kartvizitle ve “Seçilenleri gönder”le gider */
    if (hesaplar.length) {
      const tam = eklenen.size === hesaplar.length;
      const h = ikonluDugme('hb-mini hb-tumsec hb-benim-tumsec', 'check', tam ? 'Seçimi kaldır' : 'Tümünü seç', hepsiniEkle);
      h.setAttribute('aria-pressed', String(tam));
      kap.appendChild(h);
    }
    const secim = { kume: new Set(eklenen), degisti: (id) => kartIbanYaz(new Set(secim.kume), `.hb-iban-satir[data-id="${id}"] .hb-iban-sec`) };
    for (const x of hesaplar) kap.appendChild(ibanSatiri(x, sahipAdi, secim));
    if (hesaplar.length) kap.appendChild(ibanCubugu(benimGruplari, '', 'benim'));
    kap.appendChild(ikonluDugme('hb-iban-ekle', 'plus', 'Yeni IBAN kaydet', () => formAc('iban', null, { ait: 'sahsi', ad: sahipAdi })));
    return kap;
  }
  /* yalnız IBAN bölümü yeniden çizilir (kart yerinde kalır) */
  function kisiYenile(odak) {
    const eski = $('hb-root') && $('hb-root').querySelector('.hb-benim');
    if (!eski) return;
    const yeni = benimIbanlar(eski.dataset.kisi ? bul(eski.dataset.kisi) : null);
    eski.replaceWith(yeni);
    benimYaz();
    const hedef = odak && yeni.querySelector(odak);
    if (hedef) hedef.focus({ preventScroll: true });
  }
  /* eklenenlere göre gönderme başlıkları güncellenir */
  function benimYaz() {
    const kart = $('hb-root'); // kartvizit ve IBAN'larım ayrı kutulardadır
    if (!kart) return;
    const n = kartIbanlari().size;
    const ust = kart.querySelector('.hb-v-kisi .hb-v-gonder-ad');
    if (ust) ust.textContent = !benimHesaplar().length ? 'Kartvizitimi gönder' : n ? `Kartvizitimi gönder · ${n} IBAN dahil` : 'Kartvizitimi gönder · IBAN’sız';
    const cubuk = kart.querySelector('.hb-iban-hepsi.benim');
    if (!cubuk) return;
    cubuk.querySelector('.hb-iban-hepsi-ad').textContent = n ? `Seçilen ${n} IBAN’ı gönder` : 'Göndermek için IBAN’ın yanındaki yuvarlağı işaretle';
    cubuk.querySelectorAll('button').forEach((b) => { b.disabled = !n; });
  }
  /* Benim'in ilk satırı: adım. Dokununca kartvizitim altında açılır, yeniden dokununca kapanır */
  function kisiSatiri(r) {
    const acik = acikKisi === r.id;
    const b = dugme('hb-co hb-ben hb-ben-satir' + (acik ? ' on' : ''), null, () => {
      acikKisi = acik ? null : r.id; yeniKart = !acik;
      ciz();
      const y = [...$('hb-root').querySelectorAll('.hb-ben-satir')].find((x) => x.dataset.id === r.id);
      if (y) y.focus({ preventScroll: true });
    });
    b.dataset.id = r.id;
    b.setAttribute('aria-expanded', String(acik));
    const t = el('span', 'hb-co-t');
    t.append(el('b', '', r.alan.ad), el('small', '', 'Kartvizitim'));
    b.append(el('span', 'hb-co-ic ben', basHarfler(r.alan.ad)), t, satirOku());
    return b;
  }
  function kisiKarti(r) {
    const a = r.alan; // Benim'de adıma dokununca açılır; IBAN'larım ayrı satırdadır
    const kart = el('article', 'hb-vcard hb-v-kisi' + (yeniKart ? ' yeni' : ''));
    yeniKart = false;
    kart.dataset.id = r.id;
    const ust = el('div', 'hb-v-top');
    const metin = el('span', 'hb-v-who');
    metin.appendChild(el('b', 'hb-v-name', a.ad));
    if (a.unvan) metin.appendChild(el('span', 'hb-v-title', a.unvan));
    if (a.sirket) metin.appendChild(el('span', 'hb-v-company', a.sirket));
    const imza = el('img', 'hb-v-sign'); imza.src = 'icons/rade-mavi-192.png'; imza.alt = 'RaDe';
    const ac = dugme('hb-v-open', 'Kartvizitimi önizle', () => kisiOnizle(r));
    ac.append(el('span', 'hb-v-mono', basHarfler(a.ad)), metin);
    ust.append(ac, imza, onizleDugmesi('Kartvizitimi önizle', () => kisiOnizle(r)));
    const alt = el('div', 'hb-v-alt');
    alt.appendChild(ikonluDugme('hb-v-mini', 'edit', 'Düzenle', () => formAc('kisi', r)));
    kart.append(ust, kisiBilgileri(r), el('p', 'hb-v-gonder-ad', 'Kartvizitimi gönder'), kartDugmeleri(r, 'Görsel kopyala'), alt);
    return kart;
  }

  // ---------------------------------------------------------------- şirketler: satır → fatura özeti kartı → ayrıntı
  const kisaltma = (s) => { const k = String(s || '').trim().split(/\s+/); return buyuk(k.length > 1 ? k[0][0] + k[1][0] : (k[0] || '?').slice(0, 2)); };
  const sirketKartiBul = () => $('hb-co-list') && $('hb-co-list').querySelector('.hb-cocard');
  function sirketAc(id) { acikSirket = id; sirketDetay = false; yeniKart = true; listeyiCiz(); kartaGotur(sirketKartiBul(), '.hb-v-open'); }
  function detayDegistir() { sirketDetay = !sirketDetay; listeyiCiz(); kartaGotur(sirketKartiBul(), '.hb-v-cizgi'); }
  function sirketKapat() {
    const id = acikSirket;
    acikSirket = null; sirketDetay = false;
    listeyiCiz();
    const kutu = [...$('hb-co-list').querySelectorAll('.hb-co')].find((b) => b.dataset.id === id);
    if (kutu) kutu.focus({ preventScroll: true });
  }
  function bilgiSatiri(k, v, kopyalanan) {
    const s = dugme('hb-v-satir', (k || 'Satır') + ' kopyala', () => api.paketKopyala(kopyalanan || v, k || 'Bilgi'));
    const m = el('span', 'hb-v-satir-t');
    m.append(el('small', '', k), el('span', '', v));
    s.append(m, simge('copy'));
    return s;
  }
  /* önizleme: fatura özeti ve İletişim; iban verilirse IBAN'lar da (secim varsa yalnızca işaretliler) */
  const sirketOnizle = (id, secim, iban) => paylasAc([id], 'kisa', { secim, iban });
  /* açılan kartta ilk görünen: fatura özeti ve İletişim */
  function sirketOzeti(r) {
    const kap = el('div', 'hb-v-bilgi hb-v-ozet');
    for (const [k, v] of faturaOzeti(r.alan)) if (v) kap.appendChild(bilgiSatiri(k, v));
    const k = iletisimBilgisi();
    if (k) {
      const s = bilgiSatiri(`İletişim · ${k.unvan}`, [k.ad, k.tel, k.eposta].filter(Boolean).join('\n'), duz(iletisimMetni(k)));
      s.classList.add('iletisim');
      kap.appendChild(s);
    }
    return kap;
  }
  /* açılan kartta IBAN'lar hemen görünür: satıra dokununca ayrıntı, sağdaki düğme kopyalar */
  function sirketIbanKutusu(r) {
    const hesaplar = bagliIbanlar(r);
    const kap = el('section', 'hb-co-iban');
    const bas = el('div', 'hb-co-iban-bas');
    bas.append(el('h4', '', hesaplar.length ? `IBAN’lar · ${hesaplar.length}` : 'IBAN'), ikonluDugme('hb-v-mini', 'tablo', 'Excel listesi', () => listeAc({ idler: [r.id] })));
    kap.appendChild(bas);
    kap.append(...hesaplar.map((x) => ibanSatiri(x, r.alan.ad, null)));
    kap.appendChild(ikonluDugme('hb-iban-ekle', 'plus', 'IBAN ekle', () => formAc('iban', null, { ait: r.id, ad: r.alan.ad })));
    return kap;
  }
  /* “Detay”: özette olmayan bilgiler aşağıya iner */
  function sirketAyrintisi(r) {
    const a = r.alan;
    const kap = el('div', 'hb-v-detay');
    const liste = el('div', 'hb-v-bilgi');
    const ozette = (k, v) => k === 'Vergi Dairesi' || k === 'Vergi No' || (k === 'Ticari Unvan' && v === (a.f_unvan || a.ad)) || (k === 'Adres' && v === (a.f_adres || a.adres));
    for (const [k, v] of bolumler(r)[0].satirlar) if (v && !ozette(k, v)) liste.appendChild(bilgiSatiri(k, v));
    if (!liste.childElementCount) liste.appendChild(el('p', 'hb-benim-bos', 'Başka bilgi yok. “Düzenle” ile ekleyebilirsin.'));
    const alt = el('div', 'hb-v-alt');
    alt.append(
      ikonluDugme('hb-v-mini', 'copy', 'Fatura bilgilerini kopyala', () => api.paketKopyala(duz(faturaMetni(r)), 'Fatura bilgileri')),
      ikonluDugme('hb-v-mini', 'share', 'Tüm bilgileri gönder', () => paylasAc([r.id], 'tam')),
      ikonluDugme('hb-v-mini', 'edit', 'Düzenle', () => formAc('sirket', r)));
    kap.append(liste, alt);
    return kap;
  }
  function sirketKarti(r, renk) {
    const a = r.alan;
    const kart = el('article', 'hb-vcard hb-cocard' + (sirketDetay ? ' acik' : '') + (yeniKart ? ' yeni' : ''));
    yeniKart = false;
    kart.dataset.id = r.id;
    const ust = el('div', 'hb-v-top');
    const mono = el('span', 'hb-v-mono', kisaltma(a.kisa || a.ad));
    mono.dataset.renk = String(renk % 6);
    const metin = el('span', 'hb-v-who');
    metin.appendChild(el('b', 'hb-v-name', gorunenAd(r)));
    if (a.ad && a.ad !== gorunenAd(r)) metin.appendChild(el('span', 'hb-v-company', a.ad));
    const onizle = () => sirketOnizle(r.id);
    const ac = dugme('hb-v-open', `${gorunenAd(r)} önizle`, onizle);
    ac.append(mono, metin);
    ust.append(ac, onizleDugmesi(`${gorunenAd(r)} önizle`, onizle), kartKapatDugmesi(gorunenAd(r), sirketKapat));
    kart.append(ust, sirketOzeti(r), kartDugmeleri(r, 'Görsel kopyala'), sirketIbanKutusu(r), cizgiDugmesi(sirketDetay, detayDegistir));
    if (sirketDetay) kart.appendChild(sirketAyrintisi(r));
    return kart;
  }
  /* kapalı satır: dokununca kart açılır; sağdaki göz kartı açmadan önizler */
  function sirketKutusu(r, renk) {
    const a = r.alan;
    const b = dugme('hb-co' + (secili.has(r.id) ? ' secili' : ''), null, () => (secimModu ? secimDegistir(r.id, b) : sirketAc(r.id)));
    b.dataset.id = r.id;
    if (secimModu) b.setAttribute('aria-pressed', String(secili.has(r.id)));
    else b.setAttribute('aria-expanded', 'false');
    const ic = el('span', 'hb-co-ic', kisaltma(a.kisa || a.ad));
    ic.dataset.renk = String(renk % 6);
    const t = el('span', 'hb-co-t');
    t.append(el('b', '', gorunenAd(r)), el('small', '', [a.vno ? `VKN ${a.vno}` : '', a.vd].filter(Boolean).join(' · ') || 'Kartvizit'));
    b.append(ic, t);
    if (secimModu) { const m = el('span', 'hb-co-check'); m.appendChild(simge('check')); b.appendChild(m); } else b.appendChild(satirOku());
    const sar = el('div', 'hb-co-sar');
    sar.append(b, gozDugmesi(`${gorunenAd(r)} önizle`, () => sirketOnizle(r.id)));
    return sar;
  }
  function listeyiCiz() {
    const kap = $('hb-co-list');
    if (!kap) return;
    const liste = turden('sirket');
    if (acikSirket && !liste.some((r) => r.id === acikSirket)) { acikSirket = null; sirketDetay = false; }
    const dugumler = liste.map((r, i) => (!secimModu && r.id === acikSirket ? sirketKarti(r, i) : sirketKutusu(r, i)));
    if (!secimModu) {
      const ekle = dugme('hb-co hb-co-add', null, () => formAc('sirket', null));
      const ic = el('span', 'hb-co-ic'); ic.appendChild(simge('plus'));
      ekle.append(ic, el('span', 'hb-co-t', 'Şirket ekle'));
      dugumler.push(ekle);
    }
    kap.replaceChildren(...dugumler);
    secimYaz();
  }
  function secimDegistir(id, kutu) {
    if (secili.has(id)) secili.delete(id); else secili.add(id);
    kutu.classList.toggle('secili', secili.has(id));
    kutu.setAttribute('aria-pressed', String(secili.has(id)));
    secimYaz();
  }
  function secimYaz() {
    const say = $('hb-sec-say');
    if (!say) return;
    say.textContent = secili.size ? `${secili.size} şirket seçildi` : 'Paylaşacağın şirketlere dokun';
    const b = $('hb-sec-paylas');
    b.disabled = !secili.size;
    b.querySelector('span').textContent = secili.size ? `Paylaş (${secili.size})` : 'Paylaş';
    const liste = turden('sirket');
    $('hb-sec-tum').textContent = liste.length && liste.every((r) => secili.has(r.id)) ? 'Seçimi kaldır' : 'Tümünü seç';
  }
  function secimCubugu() {
    const c = el('div', 'hb-secbar');
    const say = el('span', 'hb-secbar-say'); say.id = 'hb-sec-say'; say.setAttribute('aria-live', 'polite');
    const tum = dugme('hb-secbar-tum', null, () => {
      const liste = turden('sirket');
      const hepsiSecili = liste.every((r) => secili.has(r.id));
      for (const r of liste) { if (hepsiSecili) secili.delete(r.id); else secili.add(r.id); }
      listeyiCiz();
    });
    tum.id = 'hb-sec-tum';
    const paylas = ikonluDugme('hb-secbar-paylas', 'share', 'Paylaş', () => { if (secili.size) paylasAc(turden('sirket').filter((r) => secili.has(r.id)).map((r) => r.id), 'kisa'); });
    paylas.id = 'hb-sec-paylas';
    c.append(say, tum, paylas);
    return c;
  }
  function secimModunuAyarla(acik) {
    secimModu = acik;
    acikSirket = null; sirketDetay = false;
    if (!acik) secili.clear();
    ciz();
  }
  // ---------------------------------------------------------------- başlıklar: dokununca altı açılır
  function baslikliBolum(anahtar, ikon, ad, ozet, icerik) {
    const acik = acikBolum === anahtar;
    const kap = el('section', 'hb-bolum' + (acik ? ' acik' : ''));
    kap.dataset.bolum = anahtar;
    const h = el('h3', 'hb-bolum-h');
    const b = dugme('hb-baslik', null, () => bolumDegistir(anahtar));
    b.setAttribute('aria-expanded', String(acik));
    const ic = el('span', 'hb-baslik-ic'); ic.appendChild(simge(ikon));
    const t = el('span', 'hb-baslik-t'); t.append(el('b', '', ad), el('small', '', ozet));
    b.append(ic, t, satirOku());
    h.appendChild(b);
    kap.appendChild(h);
    if (acik) {
      const govde = el('div', 'hb-bolum-ic');
      govde.append(...icerik());
      kap.appendChild(govde);
    }
    return kap;
  }
  /* bir başlık ya da kendi kartım açılınca öbürleri kapanır */
  function hepsiniKapat() {
    acikBolum = null; acikSirket = null; sirketDetay = false; secimModu = false; secili.clear(); ibanSecili.clear();
    sirketSekme = null; acikKisi = null; benimAcik = false; // kutular hep kapalı satırlarla açılır
  }
  function bolumuAc(anahtar) { if (acikBolum !== anahtar) { hepsiniKapat(); acikBolum = anahtar; } }
  function bolumDegistir(anahtar) {
    if (acikBolum === anahtar) hepsiniKapat(); else bolumuAc(anahtar);
    ciz();
    /* üstteki kutulardan açılanlar (Şirket Kartvizitleri, Benim) kutuların altına iner; kutular yerinde kalır */
    const kutu = $('hb-root').querySelector(`.hb-uc [data-hb-ac="${anahtar}"]`);
    if (kutu) { kutu.focus({ preventScroll: true }); return; }
    kartaGotur($('hb-root').querySelector(`.hb-bolum[data-bolum="${anahtar}"]`), '.hb-baslik');
  }
  function sekmeDegistir(v) {
    sirketSekme = sirketSekme === v ? null : v; secimModu = false; // aynı düğmeye yeniden dokununca altı kapanır secili.clear(); acikSirket = null; sirketDetay = false;
    ciz();
    kartaGotur($('hb-root').querySelector('.hb-bolum[data-bolum="sirket"]'), `.hb-sekme [data-secenek="${v}"]`);
  }
  function sirketBolumu() {
    const liste = turden('sirket');
    const ibanSayisi = sirketIbanGruplari().reduce((t, g) => t + g.ibanlar.length, 0);
    for (const id of [...secili]) if (!liste.some((r) => r.id === id)) secili.delete(id);
    if (liste.length < 2) { secimModu = false; secili.clear(); }
    const ozet = [liste.length ? `${liste.length} şirket` : '', ibanSayisi ? `${ibanSayisi} IBAN` : ''].filter(Boolean).join(' · ') || 'Henüz şirket yok';
    return baslikliBolum('sirket', 'building', 'Şirket Kartvizitleri', ozet, () => {
      /* v38: kutuya dokununca yalnız iki düğme gelir (Kartvizitler, IBAN'lar); birine dokununca altı açılır.
         Excel ile ilgili her şey (Excel listesi, Excel'den ekle) listenin en sonundadır. */
      const parcalar = [secimSeridi('Şirket görünümü', [['kart', liste.length ? `Kartvizitler · ${liste.length}` : 'Kartvizitler'], ['iban', ibanSayisi ? `IBAN’lar · ${ibanSayisi}` : 'IBAN’lar']], sirketSekme, sekmeDegistir, 'hb-sekme')];
      if (!sirketSekme) return parcalar;
      if (sirketSekme === 'iban') {
        parcalar.push(sirketIbanListesi());
        if (liste.length) parcalar.push(listeDugmesi());
        return parcalar;
      }
      if (liste.length > 1) {
        const eylem = el('div', 'hb-co-acts');
        const sec = ikonluDugme('hb-mini' + (secimModu ? ' on' : ''), secimModu ? 'x' : 'check', secimModu ? 'Vazgeç' : 'Seç', () => secimModunuAyarla(!secimModu));
        eylem.append(sec, ikonluDugme('hb-mini', 'share', 'Tümü', () => paylasAc(turden('sirket').map((r) => r.id), 'kisa')));
        parcalar.push(eylem);
      }
      const izgara = el('div', 'hb-cos'); izgara.id = 'hb-co-list';
      parcalar.push(izgara);
      if (secimModu) { parcalar.push(secimCubugu()); return parcalar; }
      if (liste.length) parcalar.push(listeDugmesi());
      const son = el('div', 'hb-co-bos hb-co-son');
      son.append(el('p', '', 'Excel tablonu yapıştır; tüm şirketler tek seferde, şifreli olarak eklensin.'), ikonluDugme(liste.length ? 'hb-mini' : 'btn primary', 'upload', 'Excel’den ekle', aktarAc));
      parcalar.push(son);
      return parcalar;
    });
  }

  // ---------------------------------------------------------------- IBAN sahipleri: Benim ve her şirket
  const ibanSahibi = (x) => x.alan.ait || 'sahsi';
  function ibanGruplari() {
    const ibanlar = turden('iban'), kisi = turden('kisi')[0];
    const gruplar = [
      { anahtar: 'sahsi', ad: 'Benim', alt: kisi ? kisi.alan.ad : '', sahipAdi: kisi ? kisi.alan.ad : '', mono: kisi ? basHarfler(kisi.alan.ad) : 'B' },
      ...turden('sirket').map((r, i) => ({ anahtar: r.id, ad: gorunenAd(r), alt: '', sahipAdi: r.alan.ad, mono: kisaltma(r.alan.kisa || r.alan.ad), renk: String(i % 6) })),
    ];
    for (const g of gruplar) g.ibanlar = dovizeGore(ibanlar.filter((x) => ibanSahibi(x) === g.anahtar));
    const bilinen = new Set(gruplar.map((g) => g.anahtar));
    const sahipsiz = ibanlar.filter((x) => !bilinen.has(ibanSahibi(x)));
    if (sahipsiz.length) gruplar.push({ anahtar: 'diger', ad: 'Diğer', alt: 'Şirketi silinmiş hesaplar', mono: '?', renk: 'diger', ibanlar: dovizeGore(sahipsiz) });
    return gruplar;
  }

  // ---------------------------------------------------------------- IBAN listesi: seçilen hesaplar tek özette
  /* paylaşılan sade veri: Ad Soyad ya da Ünvan; her hesapta banka, şube, para birimi ve IBAN */
  function ibanGrubu(g) {
    const ad = g.sahipAdi || (g.ibanlar[0] && g.ibanlar[0].alan.ad) || g.ad;
    const farkli = (s) => s && buyuk(s).trim() !== buyuk(ad).trim();
    return {
      ad, kisa: g.ad, sirket: g.anahtar !== 'sahsi' && g.anahtar !== 'diger',
      ibanlar: g.ibanlar.map((x) => ({ banka: x.alan.banka || '', sube: x.alan.sube || '', doviz: x.alan.doviz || '', iban: ibanYaz(x.alan.iban), sahip: farkli(x.alan.ad) ? x.alan.ad : '' })),
    };
  }
  const ibanliSirketler = (idler) => ibanGruplari().filter((g) => g.anahtar !== 'sahsi' && g.anahtar !== 'diger' && g.ibanlar.length && (!idler || idler.includes(g.anahtar)));
  const DOVIZ_SIMGE = { TL: '🏦', USD: '💵', EUR: '💶', GBP: '💷' };
  const hesapMetni = (x) => [`${DOVIZ_SIMGE[x.doviz] || '🏦'} *${[x.banka, x.sube].filter(Boolean).join(' / ') || 'Banka'}*${x.doviz ? ` · ${x.doviz}` : ''}`, ...(x.sahip ? [`👤 ${x.sahip}`] : []), x.iban].join('\n');
  function ibanListeMetni(gruplar) {
    const govde = gruplar.map((g) => [`${g.sirket ? '🏢' : '👤'} *${g.ad}*`, ...g.ibanlar.map(hesapMetni)].join('\n\n')).join(`\n${ARA}\n`);
    return `${UST}\n🏦 *${gruplar.length > 1 ? 'IBAN LİSTESİ' : 'IBAN BİLGİLERİ'}*\n${ALT}\n${govde}\n${SON}`;
  }
  const ibanKaynagi = (gruplar) => ({
    ad: gruplar.length > 1 ? 'Şirket IBAN Listesi' : `${gruplar[0].ad} - IBAN`,
    yaziAdi: 'Liste yazısı', renkli: 'Renkli IBAN listesi',
    yazi: () => ibanListeMetni(gruplar), tuvaller: () => [window.AnahtarPost.ibanPostu(gruplar)], html: () => window.AnahtarPost.htmlIban(gruplar),
  });
  /* 'paylas' | 'whatsapp' | 'eposta' | 'kopyala' */
  function ibanIslemi(islem, gruplar) {
    if (!gruplar.length) { api.bildir('Paylaşılacak IBAN yok.'); return; }
    if (islem === 'kopyala') { api.paketKopyala(duz(ibanListeMetni(gruplar)), 'IBAN listesi'); return; }
    yolSor(islem, gruplar.length > 1 ? 'Şirket IBAN listesi' : gruplar[0].kisa, () => ibanKaynagi(gruplar), 'Liste');
  }
  /* tek dokunuşla toplu paylaşım; veriler düğmeye basıldığı anda okunur */
  function ibanCubugu(gruplarVer, baslik, sinif) {
    const kap = el('div', 'hb-iban-hepsi' + (sinif ? ' ' + sinif : ''));
    const d = el('div', 'hb-v-acts');
    const yap = (islem) => () => ibanIslemi(islem, gruplarVer().map(ibanGrubu));
    d.append(
      ikonluDugme('hb-v-btn ana', 'share', 'Paylaş', yap('paylas')),
      ikonluDugme('hb-v-btn wa', 'chat', 'WhatsApp', yap('whatsapp')),
      ikonluDugme('hb-v-btn', 'mail', 'E-posta', yap('eposta')),
      ikonluDugme('hb-v-btn', 'copy', 'Kopyala', yap('kopyala')));
    kap.append(el('p', 'hb-iban-hepsi-ad', baslik), d);
    return kap;
  }
  /* satıra dokununca IBAN ayrıntısı açılır; seçim verilirse soldaki yuvarlakla işaretlenir; sağdaki düğme kopyalar */
  function ibanSatiri(r, sahipAdi, secim) {
    const satir = el('div', 'hb-iban-satir');
    satir.dataset.id = r.id;
    const ac = dugme('hb-iban-ac', null, () => ayrintiAc(r.id));
    ac.append(el('small', '', [r.alan.banka, r.alan.sube, r.alan.doviz].filter(Boolean).join(' · ') || 'IBAN'), el('b', '', ibanYaz(r.alan.iban)));
    if (r.alan.ad && r.alan.ad !== sahipAdi) ac.appendChild(el('small', 'hb-iban-sahip', r.alan.ad));
    const kopya = dugme('hb-iban-kopya', `${r.alan.banka || 'IBAN'} IBAN kopyala`, () => api.paketKopyala(ibanTemiz(r.alan.iban), 'IBAN'));
    kopya.appendChild(simge('copy'));
    if (secim) {
      const isaretYaz = (b) => { const v = secim.kume.has(r.id); satir.classList.toggle('secili', v); b.setAttribute('aria-pressed', String(v)); };
      const isaret = dugme('hb-iban-sec', `${[r.alan.banka, r.alan.doviz].filter(Boolean).join(' ') || 'IBAN'} hesabını seç`, () => {
        if (secim.kume.has(r.id)) secim.kume.delete(r.id); else secim.kume.add(r.id);
        isaretYaz(isaret);
        secim.degisti(r.id);
      });
      isaret.appendChild(simge('check'));
      isaretYaz(isaret);
      satir.appendChild(isaret);
    }
    satir.append(ac, kopya);
    return satir;
  }

  // ---------------------------------------------------------------- şirket IBAN'ları alt alta: toplu seçim ve önizleme
  const sirketIbanGruplari = () => ibanGruplari().filter((g) => g.anahtar !== 'sahsi');
  /* işaretli yoksa bütün şirketlerin hesapları gider */
  function gidecekSirketGruplari() {
    if (!ibanSecili.size) return ibanliSirketler();
    return sirketIbanGruplari().map((g) => ({ ...g, ibanlar: g.ibanlar.filter((x) => ibanSecili.has(x.id)) })).filter((g) => g.ibanlar.length);
  }
  const hepsiIsaretli = (hesaplar) => hesaplar.length > 0 && hesaplar.every((x) => ibanSecili.has(x.id));
  function topluIsaretle(hesaplar) {
    const kaldir = hepsiIsaretli(hesaplar);
    for (const x of hesaplar) { if (kaldir) ibanSecili.delete(x.id); else ibanSecili.add(x.id); }
    ibanSecimYaz();
  }
  /* şirket başındaki göz: fatura özeti, İletişim ve IBAN'lar (işaretli varsa yalnızca onlar) */
  function sirketIbanOnizle(id) {
    const s = bul(id);
    if (!s) return;
    sirketOnizle(id, bagliIbanlar(s).some((x) => ibanSecili.has(x.id)) ? ibanSecili : null, true);
  }
  function sirketIbanListesi() {
    const gruplar = sirketIbanGruplari(), tum = gruplar.flatMap((g) => g.ibanlar);
    for (const id of [...ibanSecili]) if (!tum.some((x) => x.id === id)) ibanSecili.delete(id);
    const kap = el('div', 'hb-iban-liste'); kap.id = 'hb-iban-liste';
    if (tum.length) kap.appendChild(ikonluDugme('hb-mini hb-tumsec', 'check', 'Tümünü seç', () => topluIsaretle(sirketIbanGruplari().flatMap((g) => g.ibanlar))));
    else kap.appendChild(el('p', 'hb-benim-bos', 'Henüz şirket IBAN’ı yok. Şirketin altındaki “IBAN ekle” ile ekle.'));
    for (const g of gruplar) {
      const grup = el('div', 'hb-iban-grup'); grup.dataset.sahip = g.anahtar;
      const bas = el('div', 'hb-iban-grup-bas');
      const ic = el('span', 'hb-co-ic', g.mono); if (g.renk) ic.dataset.renk = g.renk;
      const t = el('span', 'hb-co-t'); t.append(el('b', '', g.ad), el('small', '', g.ibanlar.length ? `${g.ibanlar.length} IBAN` : 'IBAN yok'));
      bas.append(ic, t);
      if (g.ibanlar.length) {
        const grupSec = dugme('hb-mini hb-grup-sec', null, () => { const x = sirketIbanGruplari().find((y) => y.anahtar === g.anahtar); if (x) topluIsaretle(x.ibanlar); });
        grupSec.textContent = 'Tümünü seç';
        bas.appendChild(grupSec);
      }
      if (g.anahtar !== 'diger') bas.appendChild(gozDugmesi(`${g.ad}: fatura özeti ve IBAN önizle`, () => sirketIbanOnizle(g.anahtar)));
      grup.appendChild(bas);
      grup.append(...g.ibanlar.map((x) => ibanSatiri(x, g.sahipAdi, { kume: ibanSecili, degisti: ibanSecimYaz })));
      if (g.anahtar !== 'diger') grup.appendChild(ikonluDugme('hb-iban-ekle', 'plus', 'IBAN ekle', () => formAc('iban', null, { ait: g.anahtar, ad: g.sahipAdi })));
      kap.appendChild(grup);
    }
    if (tum.length) kap.appendChild(ibanCubugu(gidecekSirketGruplari, '', 'tum yapisik'));
    return kap;
  }
  /* işaretler ve düğme yazıları güncellenir (liste yeniden çizilmez, ekran yerinde kalır) */
  function ibanSecimYaz() {
    const kap = $('hb-iban-liste');
    if (!kap) return;
    const gruplar = sirketIbanGruplari();
    kap.querySelectorAll('.hb-iban-satir').forEach((s) => {
      const v = ibanSecili.has(s.dataset.id), b = s.querySelector('.hb-iban-sec');
      s.classList.toggle('secili', v);
      if (b) b.setAttribute('aria-pressed', String(v));
    });
    const tumYazi = kap.querySelector('.hb-tumsec span');
    if (tumYazi) tumYazi.textContent = hepsiIsaretli(gruplar.flatMap((g) => g.ibanlar)) ? 'Seçimi kaldır' : 'Tümünü seç';
    kap.querySelectorAll('.hb-iban-grup').forEach((kutu) => {
      const g = gruplar.find((x) => x.anahtar === kutu.dataset.sahip), b = kutu.querySelector('.hb-grup-sec');
      if (g && b) b.textContent = hepsiIsaretli(g.ibanlar) ? 'Seçimi kaldır' : 'Tümünü seç';
    });
    const ad = kap.querySelector('.hb-iban-hepsi.tum .hb-iban-hepsi-ad');
    if (!ad) return;
    const giden = gidecekSirketGruplari(), n = giden.reduce((t, g) => t + g.ibanlar.length, 0);
    ad.textContent = ibanSecili.size ? `Seçilen ${n} IBAN’ı gönder · ${giden.length} şirket` : `Tümünü gönder · ${giden.length} şirket, ${n} hesap`;
  }

  /* kartvizitime dokununca altında: Diğer Şifreler ve Kişiler; liste ayrı görünümde açılır, Geri buraya döner.
     Kartvizit henüz yoksa kutular hep görünür */
  function bolumKutulari(sablon) {
    const kap = $(sablon || 'tpl-bolum-kutulari').content.firstElementChild.cloneNode(true);
    kap.querySelectorAll('[data-sec-open]').forEach((b) => b.addEventListener('click', () => api.bolumAc(b.dataset.secOpen)));
    /* Şirket Kartvizitleri ve Benim: dokununca kutuların altına açılır, yeniden dokununca kapanır */
    kap.querySelectorAll('[data-hb-ac]').forEach((b) => {
      const a = b.dataset.hbAc, acik = acikBolum === a;
      b.classList.toggle('on', acik);
      b.setAttribute('aria-expanded', String(acik));
      b.addEventListener('click', () => bolumDegistir(a));
    });
    return kap;
  }

  /* Benim: Kişisel Bütçe satırı (butce.js). Alt yazıda bu ayın gideri ve geliri; dokununca bütçe penceresi açılır */
  function butceSatiri() {
    const b = dugme('hb-co hb-ben-satir hb-butce', null, () => window.AnahtarButce.ac());
    const t = el('span', 'hb-co-t');
    t.append(el('b', '', 'Kişisel Bütçe'), el('small', '', window.AnahtarButce.ozet()));
    b.append(el('span', 'hb-co-ic butce', '₺'), t, satirOku());
    return b;
  }

  /* v37: Hızlı Bilgi üç kutuyla açılır: Diğer Şifreler (liste ayrı görünümde), Şirket Kartvizitleri ve Benim.
     v38: Benim açılınca üç kapalı satır gelir: adım (dokununca kartvizitim), IBAN'larım, Kişiler.
     Bir kutu açıkken altında başka bir şey (Yasal Rakamlar, not) görünmez. */
  function ciz() {
    const kok = $('hb-root');
    if (!kok || !api || !api.acik()) return;
    const kisiler = turden('kisi');
    const dugumler = [bolumKutulari()];
    if (acikBolum === 'ben') {
      if (acikKisi && !kisiler.some((r) => r.id === acikKisi)) acikKisi = null;
      for (const r of kisiler) { dugumler.push(kisiSatiri(r)); if (acikKisi === r.id) dugumler.push(kisiKarti(r)); }
      if (!kisiler.length) {
        const bos = dugme('hb-co hb-ben hb-empty', null, () => formAc('kisi', null));
        const t = el('span', 'hb-co-t');
        t.append(el('b', '', TURLER.kisi.yeni), el('small', '', 'Ad, unvan, telefon, e-posta… tek kartta'));
        bos.append(el('span', 'hb-co-ic ben', '+'), t, satirOku());
        dugumler.push(bos);
      }
      const ibanKutusu = el('article', 'hb-vcard hb-v-iban');
      ibanKutusu.appendChild(benimIbanlar(kisiler[0] || null));
      dugumler.push(ibanKutusu);
      if (window.AnahtarButce) dugumler.push(butceSatiri());
      dugumler.push(bolumKutulari('tpl-kisiler-kutu'));
    }
    if (acikBolum === 'sirket') dugumler.push(sirketBolumu());
    const yasal = window.AnahtarYasal;
    if (acikBolum !== 'ben' && acikBolum !== 'sirket') {
      if (yasal) dugumler.push(baslikliBolum('yasal', 'terazi', 'Yasal Rakamlar', yasal.ozet(), yasal.hizliIcerik));
      dugumler.push(el('p', 'hb-note', 'Bu bilgiler şifrelerinle birlikte şifreli saklanır. Yalnızca sen paylaşırsan dışarı çıkar.'));
    }
    kok.replaceChildren(...dugumler);
    listeyiCiz();
    benimYaz();
    ibanSecimYaz();
    if (acikId && $('dlg-hb').open) ayrintiCiz();
    if (window.AnahtarListe) window.AnahtarListe.yenile();
  }

  // ---------------------------------------------------------------- IBAN ayrıntısı
  function ayrintiAc(id) {
    acikId = id;
    ayrintiCiz();
    if (!$('dlg-hb').open) $('dlg-hb').showModal();
    $('dlg-hb').scrollTop = 0;
  }
  function ayrintiCiz() {
    const r = acikId && bul(acikId);
    if (!r || r.tur !== 'iban') { if ($('dlg-hb').open) $('dlg-hb').close(); return; }
    $('hb-d-title').textContent = gorunenAd(r);
    $('dlg-hb').dataset.tur = r.tur;
    const buyukIban = dugme('hb-bigiban', 'IBAN kopyala', () => api.paketKopyala(ibanTemiz(r.alan.iban), 'IBAN'));
    buyukIban.append(el('small', '', [r.alan.banka, r.alan.sube, r.alan.doviz].filter(Boolean).join(' · ') || 'IBAN'), el('b', '', ibanYaz(r.alan.iban)), el('span', '', 'Dokun, kopyala'));
    const b = bolumler(r)[0];
    const kutuB = el('section', 'hb-sec');
    const bas = el('div', 'hb-sec-h');
    bas.append(el('h3', '', 'Hesap'), ikonluDugme('hb-mini', 'copy', 'Yazıyı kopyala', () => api.paketKopyala(duz(blok(b.baslik, b.satirlar)), 'Bölüm')));
    const liste = el('div', 'hb-rows');
    for (const [k, v] of b.satirlar.filter(([, v]) => v)) {
      const sadeDeger = k === 'IBAN' ? ibanTemiz(v) : v;
      const s = dugme('hb-row', (k || 'Satır') + ' kopyala', () => api.paketKopyala(sadeDeger, k || 'Bilgi'));
      const m = el('span', 'hb-row-t');
      if (k) m.appendChild(el('small', '', k));
      m.appendChild(el('span', '', v));
      s.append(m, simge('copy'));
      liste.appendChild(s);
    }
    kutuB.append(bas, liste);
    $('hb-d-body').replaceChildren(buyukIban, kutuB);
    $('hb-d-share').replaceChildren(el('p', 'hb-share-h', 'Paylaş'), paylasCubugu(() => metinPaketi([r], false, null, 'tam'), gorunenAd(r)));
  }

  // ---------------------------------------------------------------- paylaşım penceresi (görsel)
  let pt = null; // { idler, tur, bicim: 'kisa' (fatura özeti) | 'tam', ibanElle, secim, gorseller: [{ tuval, baslik }], pdf, ad, surum }
  function paylasimAdi(kayitlar, bicim) {
    if (kayitlar[0].tur !== 'sirket') return kunyeAdi(kayitlar[0]);
    const tur = bicim === 'kisa' ? 'Fatura Bilgileri' : 'Şirket Bilgileri';
    return kayitlar.length > 1 ? `${tur} (${kayitlar.length} şirket)` : `${gorunenAd(kayitlar[0])} - ${tur}`;
  }
  /* secenek.secim: yalnızca bu IBAN'lar; secenek.iban: IBAN'lar eklensin mi (verilmezse biçime göre) */
  function paylasAc(idler, bicim = 'kisa', secenek = {}) {
    const kayitlar = idler.map(bul).filter(Boolean);
    if (!kayitlar.length) return;
    const tur = kayitlar[0].tur, ibanElle = typeof secenek.iban === 'boolean';
    pt = { idler: kayitlar.map((r) => r.id), tur, bicim: tur === 'sirket' ? bicim : 'tam', ibanElle, secim: secenek.secim ? new Set(secenek.secim) : null, gorseller: [], pdf: null, ad: '', surum: 0 };
    if (ibanElle) $('pt-iban').checked = secenek.iban;
    paylasCiz();
    if (!$('dlg-post').open) $('dlg-post').showModal();
    $('dlg-post').scrollTop = 0;
  }
  const ptKayitlar = () => (pt ? pt.idler.map(bul).filter(Boolean) : []);
  function isaretle(kap, deger) {
    for (const b of kap.querySelectorAll('button[data-v]')) {
      const on = b.dataset.v === deger;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', String(on));
    }
  }
  function paylasCiz() {
    const kayitlar = ptKayitlar();
    if (!kayitlar.length) { if ($('dlg-post').open) $('dlg-post').close(); return; }
    const sirket = pt.tur === 'sirket', cok = kayitlar.length > 1, t = tercih();
    pt.beni = sirket ? (cok ? t.cokBeni : t.beni) : 'yok';
    $('pt-title').textContent = cok ? `${kayitlar.length} şirket` : sirket ? gorunenAd(kayitlar[0]) : 'Kartvizitim';
    $('pt-bicim-wrap').hidden = !sirket;
    isaretle($('pt-bicim'), pt.bicim);
    $('pt-bicim-not').textContent = pt.bicim === 'kisa' ? 'Unvan, vergi dairesi, vergi no ve fatura adresi (varsa e-fatura e-postası), altında İletişim.' : 'Sicil, MERSİS, KEP, SAP ve diğer bütün bilgilerle.';
    $('pt-mod-wrap').hidden = !cok;
    isaretle($('pt-mod'), t.mod);
    $('pt-beni-wrap').hidden = !sirket;
    isaretle($('pt-beni'), pt.beni);
    const kisiYok = sirket && pt.beni !== 'yok' && !turden('kisi').length;
    $('pt-uyari').hidden = !kisiYok;
    const ibanVar = kayitlar.some((r) => ibanlarAl(r, pt.secim).length);
    $('pt-iban-wrap').hidden = !ibanVar;
    $('pt-iban-ad').textContent = !pt.secim ? 'IBAN’ları da ekle' : pt.tur === 'kisi' ? 'İşaretlediğim IBAN’lar' : 'İşaretlediğim IBAN’ları ekle';
    /* fatura özetinde IBAN istenmedikçe eklenmez */
    if (!pt.ibanElle) $('pt-iban').checked = pt.bicim === 'tam';
    const ibanEkle = ibanVar && $('pt-iban').checked;
    const iletisim = sirket ? iletisimBilgisi(pt.beni) : null;
    const tekListe = cok && t.mod === 'tek';
    pt.gorseller = tekListe
      ? [{ tuval: window.AnahtarPost.listePostu({ sirketler: kayitlar.map((r) => ({ alan: r.alan, ibanlar: ibanEkle ? ibanVerisi(r, pt.secim) : [] })), iletisim, kisa: pt.bicim === 'kisa' }) }]
      /* ayrı görsellerde iletişim kişisi yalnızca en sondakinin altında (PDF'in sonunda bir kez) */
      : kayitlar.map((r, i) => ({ tuval: gorselYap(r, ibanEkle, i === kayitlar.length - 1 ? iletisim : null, pt.bicim, pt.secim), baslik: gorunenAd(r) }));
    const coklu = pt.gorseller.length > 1;
    $('pt-onizleme').replaceChildren(...pt.gorseller.map((g, i) => {
      const k = el('figure', 'pt-gorsel');
      g.tuval.setAttribute('role', 'img');
      g.tuval.setAttribute('aria-label', g.baslik ? `${g.baslik} görseli` : 'Paylaşılacak görsel');
      k.appendChild(g.tuval);
      if (coklu) k.appendChild(ikonluDugme('hb-mini pt-tek-kopya', 'copy', `${i + 1}/${pt.gorseller.length} · bunu kopyala`, () => api.resimKopyala(g.tuval)));
      return k;
    }));
    $('pt-not').textContent = coklu
      ? `Tek PDF, her şirket bir sayfada${iletisim ? '; iletişim en sonda bir kez' : ''}. Görsel için resmin altındaki düğme.`
      : 'Giden PDF bu görselle aynıdır; karşı taraf yazıları seçip kopyalayabilir.';
    $('pt-kopyala').hidden = coklu;
    const paylasilir = window.AnahtarPost.paylasilabilir();
    $('pt-paylas').hidden = !paylasilir;
    $('pt-paylas').disabled = true;
    $('pt-indir').disabled = true;
    pt.ad = paylasimAdi(kayitlar, pt.bicim);
    $('pt-yazi').replaceChildren(mesajSatiri(
      () => metinPaketi(ptKayitlar(), ibanVar && $('pt-iban').checked, sirket ? iletisimBilgisi(pt.beni) : null, pt.bicim, pt.secim)));
    /* PDF önceden hazırlanır: paylaşım penceresi dokunuşla aynı anda açılabilsin (iPhone). Pencere önce çizilsin diye kısa bir ara verilir. */
    pt.pdf = null;
    const surum = ++pt.surum, hedef = pt;
    setTimeout(() => {
      if (pt !== hedef || surum !== hedef.surum) return;
      try { hedef.pdf = window.AnahtarPdf.dosya(hedef.gorseller.map((g) => g.tuval), hedef.ad); } catch { api.bildir('PDF hazırlanamadı.'); return; }
      $('pt-paylas').disabled = false;
      $('pt-indir').disabled = false;
    }, 40);
  }
  async function pdfPaylas() {
    if (!pt || !pt.pdf) return;
    try { await navigator.share({ files: [pt.pdf], title: pt.ad }); } catch (e) { if (!e || e.name !== 'AbortError') api.bildir('Paylaşım açılamadı. “PDF indir” ile kaydedip ekle.'); }
  }
  function pdfIndir() {
    if (!pt || !pt.pdf) return;
    window.AnahtarPost.indir(pt.pdf);
    api.bildir('PDF indirildi');
  }
  function paylasKapat() {
    pt = null;
    $('pt-onizleme').replaceChildren();
    $('pt-yazi').replaceChildren();
  }

  // ---------------------------------------------------------------- Excel'den toplu ekleme
  let aktarilacak = [], aktarSayac = null;
  function aktarAc() {
    aktarilacak = [];
    $('ak-metin').value = '';
    $('ak-file').value = '';
    $('ak-sonuc').replaceChildren();
    aktarDugmesi();
    $('dlg-aktar').showModal();
    $('dlg-aktar').scrollTop = 0;
  }
  function aktarDugmesi() {
    const n = aktarilacak.filter((s) => s.durum !== 'ayni').length;
    $('ak-kaydet').disabled = !n;
    $('ak-kaydet').textContent = n ? `${n} şirketi kaydet` : 'Kaydet';
  }
  function aktarGoster({ kayitlar, sorun }) {
    aktarilacak = window.AnahtarAktar.birlestir(kayitlar, turden('sirket'));
    const dugumler = [];
    if (sorun) dugumler.push(el('p', 'error', sorun));
    if (aktarilacak.length) {
      const say = (d) => aktarilacak.filter((s) => s.durum === d).length;
      dugumler.push(el('p', 'ak-ozet', `${aktarilacak.length} şirket bulundu: ${say('yeni')} yeni · ${say('guncelle')} güncellenecek · ${say('ayni')} zaten aynı`));
      const liste = el('ul', 'ak-liste');
      for (const s of aktarilacak) {
        const li = el('li');
        li.append(el('b', '', s.alan.kisa || s.alan.ad), el('small', '', [s.durum === 'yeni' ? 'yeni' : s.durum === 'guncelle' ? 'güncellenecek' : 'aynı', s.alan.vno ? `VKN ${s.alan.vno}` : ''].filter(Boolean).join(' · ')));
        for (const u of s.uyarilar) li.appendChild(el('em', '', `⚠ ${u}`));
        liste.appendChild(li);
      }
      dugumler.push(liste);
    }
    $('ak-sonuc').replaceChildren(...dugumler);
    aktarDugmesi();
  }
  function aktarMetin() {
    clearTimeout(aktarSayac);
    aktarSayac = setTimeout(() => {
      const metin = $('ak-metin').value;
      if (!metin.trim()) { aktarilacak = []; $('ak-sonuc').replaceChildren(); aktarDugmesi(); return; }
      aktarGoster(window.AnahtarAktar.coz(metin));
    }, 200);
  }
  async function aktarDosya() {
    const dosya = $('ak-file').files[0];
    $('ak-file').value = '';
    if (!dosya) return;
    try {
      const { sayfalar } = await window.AnahtarXlsx.oku(dosya);
      let sonuc = null;
      for (const s of sayfalar) { const c = window.AnahtarAktar.coz(s.satirlar); if (!sonuc || c.kayitlar.length > sonuc.kayitlar.length) sonuc = c; }
      if (!api.acik()) return;
      $('ak-metin').value = '';
      aktarGoster(sonuc);
    } catch (e) {
      $('ak-sonuc').replaceChildren(el('p', 'error', (e && e.message) || 'Dosya okunamadı.'));
      aktarilacak = [];
      aktarDugmesi();
    }
  }
  async function aktarKaydet() {
    const liste = aktarilacak.filter((s) => s.durum !== 'ayni').map((s) => ({
      id: s.id || 'hb-' + crypto.randomUUID(),
      title: `${TURLER.sirket.ad}: ${s.alan.kisa || s.alan.ad}`,
      notes: JSON.stringify({ hb: 1, tur: 'sirket', alan: s.alan, ek: s.ek }),
    }));
    if (!liste.length || !api.acik()) return;
    $('dlg-aktar').close();
    bolumuAc('sirket'); sirketSekme = 'kart'; // eklenenler hemen görünsün
    await api.topluYaz(liste);
    ciz();
    api.bildir(`${liste.length} şirket kaydedildi`);
  }
  function aktarKapat() {
    clearTimeout(aktarSayac);
    aktarilacak = [];
    $('ak-metin').value = '';
    $('ak-sonuc').replaceChildren();
  }

  // ---------------------------------------------------------------- ekle / düzenle
  let form = null; // { tur, id, onay }
  function ekSatirEkle(ad, deger) {
    const s = el('div', 'hb-ek');
    const a = el('input'); a.type = 'text'; a.placeholder = 'Başlık (ör. Faks)'; a.value = ad || ''; a.autocomplete = 'off';
    const d = el('input'); d.type = 'text'; d.placeholder = 'Bilgi'; d.value = deger || ''; d.autocomplete = 'off';
    const sil = dugme('icon-btn', 'Satırı sil', () => s.remove()); sil.appendChild(simge('x'));
    s.append(a, d, sil);
    $('hb-f-ek').appendChild(s);
    return a;
  }
  function formAc(tur, r, hazir = {}) {
    form = { tur, id: r ? r.id : null, onay: '' };
    const t = TURLER[tur];
    $('hb-f-title').textContent = r ? `${t.ad} düzenle` : t.yeni;
    $('hb-f-err').textContent = '';
    $('hb-f-delete').hidden = !r;
    $('hb-f-save').textContent = 'Kaydet';
    const dugumler = [];
    for (const [anahtar, etiket, o = {}] of t.alanlar) {
      if (o.baslik) { dugumler.push(el('h3', 'hb-f-h', etiket)); continue; }
      const lbl = el('label');
      lbl.appendChild(el('span', '', etiket + (o.zorunlu ? ' *' : '')));
      let g;
      if (o.secim || o.ait) {
        g = el('select');
        const secenekler = o.ait ? [['sahsi', 'Benim (şahsi)'], ...turden('sirket').map((s) => [s.id, gorunenAd(s)])] : o.secim.map((x) => [x, x]);
        /* sahibi silinmiş IBAN düzenlenirken kendiliğinden bana geçmesin */
        if (o.ait && r && r.alan.ait && !secenekler.some(([v]) => v === r.alan.ait)) secenekler.push([r.alan.ait, 'Silinmiş şirket']);
        for (const [v, ad] of secenekler) { const op = el('option', '', ad); op.value = v; g.appendChild(op); }
      } else if (o.cok) { g = el('textarea'); g.rows = 2; }
      else { g = el('input'); g.type = o.tur || 'text'; if (o.liste) g.setAttribute('list', o.liste); }
      g.id = 'hb-f-' + anahtar;
      g.autocomplete = 'off';
      if (o.sayi) g.inputMode = 'numeric';
      if (o.ipucu) g.placeholder = o.ipucu;
      if (o.iban) { g.placeholder = 'TR00 0000 0000 0000 0000 0000 00'; g.spellcheck = false; g.setAttribute('autocapitalize', 'characters'); }
      const mevcut = r ? r.alan[anahtar] : hazir[anahtar]; // yeni IBAN'da sahibi hazır seçili gelir
      if (mevcut) g.value = o.iban ? ibanYaz(mevcut) : mevcut;
      lbl.appendChild(g);
      dugumler.push(lbl);
      if (o.iban) {
        const ipucu = el('p', 'tc-hint'); ipucu.id = 'hb-f-iban-ipucu'; dugumler.push(ipucu);
        const guncelle = () => {
          const v = ibanTemiz(g.value);
          const tam = v.startsWith('TR') ? v.length >= 26 : v.length >= 15;
          ipucu.textContent = !v ? '' : ibanGecerli(v) ? '✓ IBAN doğru görünüyor' : tam ? 'IBAN kontrolü tutmuyor, bir daha bak.' : `${v.length} karakter`;
          ipucu.className = 'tc-hint' + (!v ? '' : ibanGecerli(v) ? ' ok' : tam ? ' warn' : '');
          form.onay = '';
          $('hb-f-save').textContent = 'Kaydet';
        };
        g.addEventListener('input', guncelle);
        guncelle();
      }
    }
    $('hb-f-fields').replaceChildren(...dugumler);
    $('hb-f-ek').replaceChildren();
    for (const [k, v] of r ? r.ek : []) ekSatirEkle(k, v);
    $('dlg-hb-form').showModal();
    $('dlg-hb-form').scrollTop = 0;
  }
  async function kaydet(ev) {
    ev.preventDefault();
    if (!form || !api.acik()) return;
    const t = TURLER[form.tur], alan = {};
    for (const [anahtar, , o = {}] of t.alanlar) {
      if (o.baslik) continue;
      let v = $('hb-f-' + anahtar).value.trim();
      if (o.iban) v = ibanTemiz(v);
      if (v) alan[anahtar] = v;
    }
    const eksik = t.alanlar.find(([k, , o = {}]) => o.zorunlu && !alan[k]);
    if (eksik) { $('hb-f-err').textContent = `${eksik[1]} boş olamaz.`; $('hb-f-' + eksik[0]).focus(); return; }
    if (form.tur === 'iban' && !ibanGecerli(alan.iban) && form.onay !== alan.iban) {
      form.onay = alan.iban;
      $('hb-f-err').textContent = 'IBAN kontrolü tutmuyor. Doğruysa kaydetmek için bir kez daha bas.';
      $('hb-f-save').textContent = 'Yine de kaydet';
      return;
    }
    const ek = Array.from($('hb-f-ek').children).map((s) => Array.from(s.querySelectorAll('input')).map((i) => i.value.trim())).filter(([k, v]) => k && v);
    const id = form.id || 'hb-' + crypto.randomUUID();
    const baslik = `${t.ad}: ${(form.tur === 'sirket' ? alan.kisa || alan.ad : form.tur === 'iban' ? alan.banka || alan.ad : alan.ad)}`;
    /* kaydedilen bilginin yeri açık gelsin: şahsi IBAN kartvizitimin altında, şirket IBAN'ı şirket IBAN listesinde */
    if (form.tur === 'sirket') { bolumuAc('sirket'); sirketSekme = 'kart'; }
    if (form.tur === 'kisi') { bolumuAc('ben'); acikKisi = id; yeniKart = true; } // kaydedilen kartvizit açık gelsin
    if (form.tur === 'iban') {
      if ((alan.ait || 'sahsi') === 'sahsi') {
        bolumuAc('ben');
        benimAcik = true; // yeni hesap görünsün; yanındaki yuvarlakla işaretlenir
      } else { bolumuAc('sirket'); sirketSekme = 'iban'; secimModu = false; secili.clear(); acikSirket = null; }
    }
    $('dlg-hb-form').close();
    await api.yaz({ id, title: baslik, notes: JSON.stringify({ hb: 1, tur: form.tur, alan, ek }) });
    ciz();
    api.bildir('Kaydedildi');
  }
  async function sil() {
    if (!form || !form.id) return;
    const r = bul(form.id);
    if (!r || !confirm(`"${gorunenAd(r)}" silinsin mi?`)) return;
    $('dlg-hb-form').close();
    if ($('dlg-hb').open) $('dlg-hb').close();
    acikId = null;
    await api.sil(form.id);
    ciz();
    api.bildir('Silindi');
  }

  // ---------------------------------------------------------------- Şirketsel: “Şirketler ve Kimlik Bilgileri”
  /* Şirketsel aynı kartları gösterir: bilgiler yalnızca ekranda göstermek için verilir, işlemler burada yapılır */
  function sirketListesi() {
    if (!api || !api.acik()) return [];
    return turden('sirket').map((r) => ({
      id: r.id, ad: r.alan.ad, kisa: gorunenAd(r), kisaltma: kisaltma(r.alan.kisa || r.alan.ad), vno: r.alan.vno || '', vd: r.alan.vd || '',
      satirlar: bolumler(r)[0].satirlar.filter(([, v]) => v),
      ozet: bolumler(r)[1].satirlar.filter(([, v]) => v), // fatura özeti: her şirket için aynı satırlar
      fatura: faturaFarki(r.alan) ? bolumler(r)[1].satirlar.filter(([, v]) => v) : [],
      ibanlar: ibanVerisi(r),
    }));
  }
  function sirketIslemi(islem, idler, doviz) {
    if (!api || !api.acik()) return;
    if (islem === 'excel') { aktarAc(); return; }
    if (islem === 'ekle') { formAc('sirket', null); return; }
    if (islem === 'iban-ekle') { const s = bul([].concat(idler)[0]); if (s && s.tur === 'sirket') formAc('iban', null, { ait: s.id, ad: s.alan.ad }); return; }
    if (islem.startsWith('iban-')) {
      /* Şirketsel'de para birimi süzgeci açıkken yalnızca o hesaplar gider */
      const gruplar = ibanliSirketler([].concat(idler || [])).map((g) => (doviz ? { ...g, ibanlar: g.ibanlar.filter((x) => x.alan.doviz === doviz) } : g)).filter((g) => g.ibanlar.length);
      ibanIslemi(islem.slice(5), gruplar.map(ibanGrubu));
      return;
    }
    const liste = [].concat(idler || []).map(bul).filter((r) => r && r.tur === 'sirket');
    const r = liste[0];
    if (!r) return;
    if (islem === 'paylas' && liste.length === 1) gonder('paylas', r);
    else if (islem === 'paylas' || islem === 'onizle') paylasAc(liste.map((x) => x.id), 'kisa');
    else if (islem === 'tumu') paylasAc(liste.map((x) => x.id), 'tam');
    else if (islem === 'whatsapp' || islem === 'eposta') gonder(islem, r);
    else if (islem === 'gorsel') gorselKopyala(r);
    else if (islem === 'fatura') api.paketKopyala(duz(faturaMetni(r)), 'Fatura bilgileri');
    else if (islem === 'duzenle') formAc('sirket', r);
  }
  const alanKopyala = (deger, ad) => { if (api && api.acik()) api.paketKopyala(String(deger), String(ad || 'Bilgi')); };

  // ---------------------------------------------------------------- Excel listesi (liste.js)
  function listeVerisi() {
    if (!api || !api.acik()) return [];
    return turden('sirket').map((r, i) => ({
      id: r.id, ad: r.alan.ad || '', kisa: gorunenAd(r), kisaltma: kisaltma(r.alan.kisa || r.alan.ad), renk: i % 6,
      satirlar: bolumler(r)[0].satirlar.filter(([, v]) => v),
      ozet: faturaOzeti(r.alan).filter(([, v]) => v),
      fatura: faturaFarki(r.alan) ? faturaOzeti(r.alan).filter(([, v]) => v) : [],
      ibanlar: bagliIbanlar(r).map((x) => ({
        id: x.id, banka: x.alan.banka || '', sube: x.alan.sube || '', doviz: x.alan.doviz || '', iban: ibanYaz(x.alan.iban),
        sahip: x.alan.ad && buyuk(x.alan.ad).trim() !== buyuk(r.alan.ad).trim() ? x.alan.ad : '',
      })),
    }));
  }
  /* listedekilerin düzenli mesaj hâli (WhatsApp ve telefonda e-posta): uygulamadaki paylaşım biçimiyle aynı */
  function listeYazisi({ idler, gorunum, iban, iletisim, hesaplar }) {
    if (gorunum === 'iban') {
      const gruplar = ibanliSirketler(idler).map((g) => (hesaplar ? { ...g, ibanlar: g.ibanlar.filter((x) => hesaplar.has(x.id)) } : g)).filter((g) => g.ibanlar.length);
      return gruplar.length ? ibanListeMetni(gruplar.map(ibanGrubu)) : '';
    }
    const kayitlar = idler.map(bul).filter((r) => r && r.tur === 'sirket');
    return metinPaketi(kayitlar, iban, iletisim ? iletisimBilgisi('iletisim') : null, gorunum === 'tum' ? 'tam' : 'kisa', hesaplar);
  }
  const listeAc = (secenek) => { if (window.AnahtarListe) window.AnahtarListe.ac(secenek); };
  function listeDugmesi() {
    const b = dugme('xl-ac', null, () => listeAc({
      gorunum: sirketSekme === 'iban' ? 'iban' : null,
      idler: sirketSekme === 'kart' && secimModu && secili.size ? [...secili] : null,
      hesap: sirketSekme === 'iban' ? ibanSecili : null,
    }));
    const ic = el('span', 'xl-ac-ic'); ic.appendChild(simge('tablo'));
    const t = el('span', 'xl-ac-t');
    t.append(el('b', '', 'Excel listesi'), el('small', '', 'Şirket şirket önizle · kopyala · gönder'));
    b.append(ic, t, simge('chevron'));
    return b;
  }

  // ---------------------------------------------------------------- bağlantı
  function temizle() {
    acikId = null; form = null; yl = null;
    hepsiniKapat();
    paylasKapat();
    aktarKapat();
    if (window.AnahtarListe) window.AnahtarListe.temizle();
    for (const id of ['hb-root', 'hb-d-body', 'hb-d-share', 'hb-f-fields', 'hb-f-ek']) if ($(id)) $(id).replaceChildren();
  }
  function baslat(verilen) {
    if (api) return; // yalnızca uygulama bir kez bağlar
    api = verilen;
    $('hb-form').addEventListener('submit', kaydet);
    $('hb-f-delete').addEventListener('click', sil);
    $('hb-f-add-line').addEventListener('click', () => ekSatirEkle('', '').focus());
    $('hb-d-edit').addEventListener('click', () => { const r = acikId && bul(acikId); if (r) formAc(r.tur, r); });
    $('dlg-hb').addEventListener('close', () => { acikId = null; $('hb-d-body').replaceChildren(); $('hb-d-share').replaceChildren(); });
    // paylaşım penceresi
    $('pt-bicim').addEventListener('click', (e) => { const b = e.target.closest('button[data-v]'); if (b && pt) { pt.bicim = b.dataset.v === 'tam' ? 'tam' : 'kisa'; paylasCiz(); } });
    $('pt-mod').addEventListener('click', (e) => { const b = e.target.closest('button[data-v]'); if (b && pt) { tercihYaz({ mod: b.dataset.v }); paylasCiz(); } });
    $('pt-beni').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-v]');
      if (!b || !pt) return;
      tercihYaz(pt.idler.length > 1 ? { cokBeni: b.dataset.v } : { beni: b.dataset.v }); // çoklu seçim tek şirket tercihini değiştirmez
      paylasCiz();
    });
    // “Ne gönderilsin?” seçimi
    $('yl-mesaj').addEventListener('click', () => yolSecildi('mesaj'));
    $('yl-gorsel').addEventListener('click', () => yolSecildi('gorsel'));
    $('yl-pdf').addEventListener('click', () => yolSecildi('pdf'));
    $('dlg-yol').addEventListener('close', () => { yl = null; });
    $('pt-iban').addEventListener('change', () => { if (pt) { pt.ibanElle = true; paylasCiz(); } });
    $('pt-kunyem').addEventListener('click', () => { $('dlg-post').close(); if ($('dlg-hb').open) $('dlg-hb').close(); formAc('kisi', null); });
    $('pt-paylas').addEventListener('click', pdfPaylas);
    $('pt-kopyala').addEventListener('click', () => { if (pt && pt.gorseller[0]) api.resimKopyala(pt.gorseller[0].tuval); });
    $('pt-indir').addEventListener('click', pdfIndir);
    $('dlg-post').addEventListener('close', paylasKapat);
    // Excel'den ekleme
    $('ak-metin').addEventListener('input', aktarMetin);
    $('ak-file').addEventListener('change', aktarDosya);
    $('ak-kaydet').addEventListener('click', aktarKaydet);
    $('dlg-aktar').addEventListener('close', aktarKapat);
    if (window.AnahtarListe) window.AnahtarListe.baslat(Object.freeze({
      acik: () => !!(api && api.acik()),
      veri: listeVerisi,
      iletisim: () => iletisimBilgisi('iletisim'),
      yazi: listeYazisi,
      kopyala: (metin, ad) => api.paketKopyala(metin, ad),
      zenginKopyala: (html, metin) => api.zenginKopyala(html, metin),
      bildir: (mesaj, sure) => api.bildir(mesaj, sure),
      dokunmatik,
      whatsapp: (metin) => metinGonder('whatsapp', '', metin),
      eposta: (baslik, metin) => metinGonder('eposta', baslik, metin),
      postaAc: (baslik) => uygulamaAc('eposta', baslik),
    }));
  }

  /* Not Defteri için: yazıyı WhatsApp'a / e-postaya aynı kurallarla gönderme */
  function metinGonder(yol, konu, metin) {
    if (yol === 'eposta') eposta(konu, metin);
    else if (!dokunmatik()) whatsapp(metin);
    else yaziPaylas(metin);
  }
  /* başka ana bölüme geçilince kendi kartım kapanır; dönüşte yine dokunarak açılır */
  function benKapat() { acikKisi = null; benimAcik = false; } // başka bölümden dönünce Benim kapalı satırlarla gelir
  function kutulariKapat() { hepsiniKapat(); } // ana ekrana dönünce: Hızlı Bilgi yeniden yalnız üç kutuyla açılır
  window.AnahtarHizli = Object.freeze({ baslat, ciz, temizle, benKapat, kutulariKapat, ibanGecerli, paylasCubugu: (v, k) => paylasCubugu(v, k), sirketler: sirketListesi, sirketIslemi, alanKopyala, metinGonder, iletisim: () => (api && api.acik() ? iletisimBilgisi() : null) });
})();
