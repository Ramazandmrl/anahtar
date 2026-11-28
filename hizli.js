/* Hızlı Bilgi: şahsi künye, şirket künyeleri (altında fatura bilgileri) ve IBAN kartları.
   Tek şirket, seçilen şirketler ya da hepsi; renkli görsel (post) ya da yazı olarak paylaşılır.
   Kayıtlar şifrelerle aynı şifreli dosyada, "hb-" ile başlayan kimliklerle durur; alanlar eski sürümlerin de
   koruduğu "notlar" alanında tutulur. Bu dosyada hiçbir gerçek bilgi yoktur. */
(() => {
  'use strict';
  let api = null;
  let acikId = null; // ayrıntısı açık olan kayıt
  let secimModu = false, aranan = '';
  const secili = new Set(); // toplu paylaşım için seçilen şirketler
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
  const kucuk = (s) => String(s || '').toLocaleLowerCase('tr');

  const TURLER = {
    kisi: { ad: 'Şahsi Künye', yeni: 'Künyemi oluştur', alanlar: [
      ['ad', 'Ad Soyad', { zorunlu: 1 }], ['unvan', 'Unvan / Görev', { ipucu: 'ör. Muhasebe Müdürü' }], ['sirket', 'Şirket'], ['tel', 'Cep Telefonu', { tur: 'tel' }],
      ['eposta', 'E-posta', { tur: 'email' }], ['adres', 'Adres', { cok: 1 }], ['web', 'Web / LinkedIn']] },
    sirket: { ad: 'Şirket Künyesi', yeni: 'Şirket ekle', alanlar: [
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

  // ---------------------------------------------------------------- paylaşım metni (WhatsApp'ta *başlık* kalın görünür)
  const blok = (baslik, satirlar) => {
    const dolu = satirlar.filter(([, v]) => v);
    return dolu.length ? [`*${baslik}*`, ...dolu.map(([k, v]) => (k ? `${k}: ${v}` : v))].join('\n') : '';
  };
  const ibanSatirlari = (r) => [['Hesap Sahibi', r.alan.ad], ['Banka', [r.alan.banka, r.alan.sube].filter(Boolean).join(' / ')], ['IBAN', ibanYaz(r.alan.iban)], ['Para Birimi', r.alan.doviz], ['Açıklama', r.alan.aciklama], ...r.ek];
  const bagliIbanlar = (r) => turden('iban').filter((x) => (x.alan.ait || 'sahsi') === (r.tur === 'kisi' ? 'sahsi' : r.id));
  /* fatura bilgisi künyeden farklı mı? farklı değilse paylaşılan pakette tekrar edilmez */
  const faturaFarki = (a) => !!((a.f_unvan && a.f_unvan !== a.ad) || (a.f_adres && a.f_adres !== a.adres) || a.f_eposta || a.f_not);
  function bolumler(r) {
    const a = r.alan;
    if (r.tur === 'kisi') {
      return [{ anahtar: 'kunye', baslik: a.ad, satirlar: [['', [a.unvan, a.sirket].filter(Boolean).join(' · ')], ['Cep', a.tel], ['E-posta', a.eposta], ['Adres', a.adres], ['Web', a.web], ...r.ek] }];
    }
    if (r.tur === 'sirket') {
      const fatura = [['Fatura Unvanı', a.f_unvan || a.ad], ['Vergi Dairesi', a.vd], ['Vergi No', a.vno], ['Fatura Adresi', a.f_adres || a.adres], ['e-Fatura E-postası', a.f_eposta], ['Not', a.f_not]];
      return [
        { anahtar: 'kunye', baslik: 'ŞİRKET KÜNYESİ', satirlar: [['Ticari Unvan', a.ad], ['Vergi Dairesi', a.vd], ['Vergi Dairesi Kodu', a.vkod], ['Vergi No', a.vno], ['MERSİS No', a.mersis], ['Ticaret Odası', a.oda], ['Ticaret Sicil No', a.sicil], ['Kuruluş Tarihi', a.kurulus], ['NACE Kodu', a.nace], ['Adres', a.adres], ['Telefon', a.tel], ['E-posta', a.eposta], ['KEP', a.kep], ['Web', a.web], ['SAP Kodu', a.sap], ...r.ek] },
        { anahtar: 'fatura', baslik: 'FATURA BİLGİLERİ', satirlar: fatura },
      ];
    }
    return [{ anahtar: 'iban', baslik: 'IBAN BİLGİSİ', satirlar: ibanSatirlari(r) }];
  }
  function paket(r, ibanEkle) {
    const parcalar = bolumler(r).filter((b) => b.anahtar !== 'fatura' || faturaFarki(r.alan)).map((b) => blok(b.baslik, b.satirlar));
    if (ibanEkle) {
      for (const x of bagliIbanlar(r)) parcalar.push(blok(x.alan.doviz ? `IBAN (${x.alan.doviz})` : 'IBAN', ibanSatirlari(x).filter(([k]) => k !== 'Para Birimi')));
    }
    return parcalar.filter(Boolean).join('\n\n');
  }
  const duz = (t) => t.replace(/^\*(.*)\*$/gm, '$1');

  /* Şirket paylaşımında “İletişim / Temsilci · Muhasebe Müdürü” olarak şahsi künyendeki ad ve numara eklenir */
  const PAYLAS_KEY = 'anahtar.paylas';
  const tercih = () => {
    let t = {};
    try { t = JSON.parse(localStorage.getItem(PAYLAS_KEY) || '{}') || {}; } catch { /* yok say */ }
    return { beni: ['iletisim', 'temsilci', 'yok'].includes(t.beni) ? t.beni : 'iletisim', mod: t.mod === 'tek' ? 'tek' : 'ayri' };
  };
  const tercihYaz = (o) => { try { localStorage.setItem(PAYLAS_KEY, JSON.stringify({ ...tercih(), ...o })); } catch { /* yok say */ } };
  function iletisimBilgisi(secim = tercih().beni) {
    const k = secim !== 'yok' && turden('kisi')[0];
    return k ? { etiket: secim === 'temsilci' ? 'Temsilci' : 'İletişim', unvan: k.alan.unvan || 'Muhasebe Müdürü', ad: k.alan.ad, tel: k.alan.tel || '', eposta: k.alan.eposta || '' } : null;
  }
  const iletisimMetni = (k) => blok(buyuk(`${k.etiket} · ${k.unvan}`), [['', k.ad], ['Cep', k.tel], ['E-posta', k.eposta]]);
  function metinPaketi(kayitlar, ibanEkle, iletisim) {
    const govde = kayitlar.map((r) => paket(r, ibanEkle)).join(kayitlar.length > 1 ? '\n\n———\n\n' : '\n\n');
    return iletisim ? `${govde}\n\n${iletisimMetni(iletisim)}` : govde;
  }
  /* ekrandaki kartın görsel hâli (post.js) */
  const ibanVerisi = (r) => bagliIbanlar(r).map((x) => ({ banka: x.alan.banka || '', doviz: x.alan.doviz || '', iban: ibanYaz(x.alan.iban) }));
  function gorselYap(r, ibanEkle, iletisim) {
    const veri = { alan: r.alan, ek: r.ek, ibanlar: ibanEkle ? ibanVerisi(r) : [] };
    return r.tur === 'kisi' ? window.AnahtarPost.kisiPostu(veri) : window.AnahtarPost.sirketPostu({ ...veri, iletisim });
  }
  /* görseli doğrudan panoya (dokunuşla aynı anda) */
  const gorselKopyala = (r) => api.resimKopyala(gorselYap(r, true, r.tur === 'sirket' ? iletisimBilgisi() : null));

  // ---------------------------------------------------------------- yazı paylaşım düğmeleri (Excel özeti de kullanır)
  function baglantiAc(url, yeniSekme) {
    const a = el('a');
    a.href = url;
    if (yeniSekme) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    document.body.appendChild(a); a.click(); a.remove();
  }
  /* uzun metin bağlantıya sığmayabilir: o zaman kopyalanır, uygulamada yapıştırılır */
  function whatsapp(metin) {
    if (encodeURIComponent(metin).length > 6000) { api.paketKopyala(metin, 'Metin uzun: WhatsApp’ta yapıştır —'); baglantiAc('https://wa.me/', true); return; }
    baglantiAc('https://wa.me/?text=' + encodeURIComponent(metin), true);
  }
  function eposta(konu, metin) {
    const govde = duz(metin);
    if (encodeURIComponent(govde).length > 1800) { api.paketKopyala(govde, 'Metin uzun: e-postaya yapıştır —'); baglantiAc(`mailto:?subject=${encodeURIComponent(konu)}`, false); return; }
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
  function yaziSatiri(metinVer, konuVer) {
    const s = el('div', 'hb-yazi');
    s.appendChild(el('span', '', 'Yazı olarak:'));
    s.append(
      ikonluDugme('hb-mini', 'chat', 'WhatsApp', () => whatsapp(metinVer())),
      ikonluDugme('hb-mini', 'mail', 'E-posta', () => eposta(konuVer(), metinVer())),
      ikonluDugme('hb-mini', 'copy', 'Kopyala', () => api.paketKopyala(duz(metinVer()), 'Bilgiler')));
    return s;
  }

  // ---------------------------------------------------------------- ana görünüm: şahsi künye (küçük kart)
  const basHarfler = (ad) => String(ad || '').trim().split(/\s+/).filter(Boolean).map((s) => s[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join('').toLocaleUpperCase('tr');
  function kisiKarti(r) {
    const a = r.alan;
    const kart = el('article', 'hb-vcard');
    const ust = el('div', 'hb-v-top');
    const metin = el('div', 'hb-v-who');
    metin.append(el('b', 'hb-v-name', a.ad), el('span', 'hb-v-title', [a.unvan, a.sirket].filter(Boolean).join(' · ')));
    const imza = el('img', 'hb-v-sign'); imza.src = 'img/rade.svg'; imza.alt = 'RaDe';
    const ac = dugme('hb-v-open', 'Künyemi aç', () => ayrintiAc(r.id));
    ac.append(el('span', 'hb-v-mono', basHarfler(a.ad)), metin);
    ust.append(ac, imza);
    const iletisim = el('div', 'hb-v-lines');
    const satir = (ikon, gosterilen, kopyalanan, ad, genis, ek) => {
      const b = dugme('hb-v-line' + (genis ? ' genis' : '') + (ek ? ' ' + ek : ''), ad + ' kopyala', () => api.paketKopyala(kopyalanan, ad));
      b.append(simge(ikon), el('span', '', gosterilen));
      b.title = ad + ': dokun, kopyala';
      iletisim.appendChild(b);
    };
    for (const [ikon, deger, ad, genis] of [['phone', a.tel, 'Cep telefonu'], ['globe', a.web, 'Web adresi'], ['mail', a.eposta, 'E-posta'], ['pin', a.adres, 'Adres', true]]) {
      if (deger) satir(ikon, deger, deger, ad, genis || deger.length > 18);
    }
    for (const x of bagliIbanlar(r)) satir('bank', ibanYaz(x.alan.iban), ibanTemiz(x.alan.iban), 'IBAN', true, 'iban');
    for (const [k, v] of r.ek) satir('info', `${k}: ${v}`, v, k, `${k}: ${v}`.length > 18);
    const eylem = el('div', 'hb-v-acts');
    eylem.append(ikonluDugme('hb-v-btn ana', 'share', 'Paylaş', () => paylasAc([r.id])), ikonluDugme('hb-v-btn', 'copy', 'Kopyala', () => gorselKopyala(r)));
    kart.append(ust, iletisim, eylem);
    return kart;
  }

  // ---------------------------------------------------------------- şirket listesi
  const kisaltma = (s) => { const k = String(s || '').trim().split(/\s+/); return buyuk(k.length > 1 ? k[0][0] + k[1][0] : (k[0] || '?').slice(0, 2)); };
  const uyuyor = (r, q) => !q || ['ad', 'kisa', 'vno', 'vd', 'sap', 'mersis', 'sicil', 'oda'].some((k) => kucuk(r.alan[k]).includes(q));
  const gorunenSirketler = () => turden('sirket').filter((r) => uyuyor(r, kucuk(aranan.trim())));
  function sirketKutusu(r, renk) {
    const a = r.alan;
    const b = dugme('hb-co' + (secili.has(r.id) ? ' secili' : ''), null, () => (secimModu ? secimDegistir(r.id, b) : ayrintiAc(r.id)));
    b.dataset.id = r.id;
    if (secimModu) b.setAttribute('aria-pressed', String(secili.has(r.id)));
    const ic = el('span', 'hb-co-ic', kisaltma(a.kisa || a.ad));
    ic.dataset.renk = String(renk % 6);
    const t = el('span', 'hb-co-t');
    t.append(el('b', '', gorunenAd(r)), el('small', '', [a.vno ? `VKN ${a.vno}` : '', a.vd].filter(Boolean).join(' · ') || 'Künye'));
    b.append(ic, t);
    if (secimModu) { const m = el('span', 'hb-co-check'); m.appendChild(simge('check')); b.appendChild(m); }
    return b;
  }
  function listeyiCiz() {
    const kap = $('hb-co-list');
    if (!kap) return;
    const hepsi = turden('sirket');
    const gorunen = gorunenSirketler();
    const dugumler = gorunen.map((r) => sirketKutusu(r, hepsi.findIndex((x) => x.id === r.id)));
    if (!gorunen.length && hepsi.length) dugumler.push(el('p', 'hb-note', 'Aramaya uyan şirket yok.'));
    if (!secimModu && !aranan) {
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
    const gorunen = gorunenSirketler();
    $('hb-sec-tum').textContent = gorunen.length && gorunen.every((r) => secili.has(r.id)) ? 'Seçimi kaldır' : aranan ? `Görünenleri seç (${gorunen.length})` : 'Tümünü seç';
  }
  function secimCubugu() {
    const c = el('div', 'hb-secbar');
    const say = el('span', 'hb-secbar-say'); say.id = 'hb-sec-say'; say.setAttribute('aria-live', 'polite');
    const tum = dugme('hb-secbar-tum', null, () => {
      const gorunen = gorunenSirketler();
      const hepsiSecili = gorunen.every((r) => secili.has(r.id));
      for (const r of gorunen) { if (hepsiSecili) secili.delete(r.id); else secili.add(r.id); }
      listeyiCiz();
    });
    tum.id = 'hb-sec-tum';
    const paylas = ikonluDugme('hb-secbar-paylas', 'share', 'Paylaş', () => { if (secili.size) paylasAc(turden('sirket').filter((r) => secili.has(r.id)).map((r) => r.id)); });
    paylas.id = 'hb-sec-paylas';
    c.append(say, tum, paylas);
    return c;
  }
  function secimModunuAyarla(acik) {
    secimModu = acik;
    if (!acik) secili.clear();
    ciz();
  }
  function sirketBolumu() {
    const liste = turden('sirket');
    for (const id of [...secili]) if (!liste.some((r) => r.id === id)) secili.delete(id);
    if (liste.length < 2) { secimModu = false; secili.clear(); }
    if (liste.length <= 6) aranan = '';
    const bolum = el('section', 'hb-co-sec');
    const bas = el('div', 'hb-co-head');
    const h = el('h3', 'hb-h', 'Şirket Künyeleri');
    if (liste.length) h.appendChild(el('small', '', String(liste.length)));
    const eylem = el('div', 'hb-co-acts');
    if (liste.length > 1) {
      const sec = ikonluDugme('hb-mini' + (secimModu ? ' on' : ''), secimModu ? 'x' : 'check', secimModu ? 'Vazgeç' : 'Seç', () => secimModunuAyarla(!secimModu));
      eylem.append(sec, ikonluDugme('hb-mini', 'share', 'Tümü', () => paylasAc(turden('sirket').map((r) => r.id))));
    }
    eylem.appendChild(ikonluDugme('hb-mini', 'upload', 'Excel’den', aktarAc));
    bas.append(h, eylem);
    bolum.appendChild(bas);
    if (!liste.length) {
      eylem.replaceChildren(); // boşken tek düğme yeter
      const bos = el('div', 'hb-co-bos');
      bos.append(el('p', '', 'Excel tablonu yapıştır; tüm şirketler tek seferde, şifreli olarak eklensin.'), ikonluDugme('btn primary', 'upload', 'Excel’den ekle', aktarAc));
      bolum.appendChild(bos);
    }
    if (liste.length > 6) {
      const kutu = el('div', 'hb-co-ara');
      const g = el('input'); g.type = 'search'; g.id = 'hb-co-q'; g.placeholder = 'Şirket ara: ad, vergi no, SAP…'; g.autocomplete = 'off'; g.value = aranan;
      g.setAttribute('aria-label', 'Şirket ara');
      g.addEventListener('input', () => { aranan = g.value; listeyiCiz(); });
      kutu.append(simge('search'), g);
      bolum.appendChild(kutu);
    }
    const izgara = el('div', 'hb-cos'); izgara.id = 'hb-co-list';
    bolum.appendChild(izgara);
    if (secimModu) bolum.appendChild(secimCubugu());
    return bolum;
  }

  // ---------------------------------------------------------------- IBAN kutuları
  function ibanKutusu(r) {
    const b = dugme('hb-tile hb-iban', null, () => ayrintiAc(r.id));
    const ic = el('span', 'hb-tile-ic'); ic.appendChild(simge('bank'));
    b.append(ic, el('b', '', gorunenAd(r)), el('small', '', `•••• ${ibanTemiz(r.alan.iban).slice(-4)}${r.alan.doviz ? ' · ' + r.alan.doviz : ''}`));
    return b;
  }
  function ekleKutusu(tur) {
    const b = dugme('hb-tile hb-add', null, () => formAc(tur, null));
    const ic = el('span', 'hb-tile-ic'); ic.appendChild(simge('plus'));
    b.append(ic, el('b', '', TURLER[tur].yeni));
    return b;
  }
  function ciz() {
    const kok = $('hb-root');
    if (!kok || !api || !api.acik()) return;
    const kisiler = turden('kisi');
    const dugumler = [];
    if (kisiler.length) dugumler.push(...kisiler.map(kisiKarti));
    else {
      const bos = dugme('hb-vcard hb-empty', null, () => formAc('kisi', null));
      bos.append(el('span', 'hb-v-mono', '+'), el('b', '', TURLER.kisi.yeni), el('small', '', 'Ad, unvan, telefon, e-posta… tek kartta'));
      dugumler.push(bos);
    }
    dugumler.push(sirketBolumu());
    const ibanlar = el('div', 'hb-grid');
    ibanlar.append(...turden('iban').map(ibanKutusu), ekleKutusu('iban'));
    dugumler.push(el('h3', 'hb-h', 'IBAN'), ibanlar);
    dugumler.push(el('p', 'hb-note', 'Bu bilgiler şifrelerinle birlikte şifreli saklanır. Yalnızca sen paylaşırsan dışarı çıkar.'));
    const aramaOdakta = document.activeElement && document.activeElement.id === 'hb-co-q';
    kok.replaceChildren(...dugumler);
    listeyiCiz();
    if (aramaOdakta && $('hb-co-q')) $('hb-co-q').focus();
    if (acikId && $('dlg-hb').open) ayrintiCiz();
  }

  // ---------------------------------------------------------------- ayrıntı
  function ayrintiAc(id) {
    acikId = id;
    $('hb-d-iban').checked = true;
    ayrintiCiz();
    if (!$('dlg-hb').open) $('dlg-hb').showModal();
    $('dlg-hb').scrollTop = 0;
  }
  function ayrintiCiz() {
    const r = acikId && bul(acikId);
    if (!r) { if ($('dlg-hb').open) $('dlg-hb').close(); return; }
    $('hb-d-title').textContent = r.tur === 'kisi' ? 'Şahsi Künye' : gorunenAd(r);
    $('dlg-hb').dataset.tur = r.tur;
    const govde = $('hb-d-body');
    const dugumler = [];
    if (r.tur === 'iban') {
      const buyukIban = dugme('hb-bigiban', 'IBAN kopyala', () => api.paketKopyala(ibanTemiz(r.alan.iban), 'IBAN'));
      buyukIban.append(el('small', '', [r.alan.banka, r.alan.doviz].filter(Boolean).join(' · ') || 'IBAN'), el('b', '', ibanYaz(r.alan.iban)), el('span', '', 'Dokun, kopyala'));
      dugumler.push(buyukIban);
    }
    if (r.tur === 'sirket') {
      const kimlik = el('div', 'hb-d-who');
      kimlik.appendChild(el('b', '', r.alan.ad));
      if (r.alan.sap) kimlik.appendChild(el('span', '', `SAP ${r.alan.sap}`));
      dugumler.push(kimlik);
    }
    for (const b of bolumler(r)) {
      const satirlar = b.satirlar.filter(([, v]) => v);
      if (!satirlar.length) continue;
      const kutuB = el('section', 'hb-sec');
      const bas = el('div', 'hb-sec-h');
      bas.appendChild(el('h3', '', r.tur === 'kisi' ? 'Bilgiler' : b.anahtar === 'fatura' ? 'Fatura Bilgileri' : b.anahtar === 'iban' ? 'Hesap' : 'Künye'));
      const kopya = ikonluDugme('hb-mini', 'copy', b.anahtar === 'fatura' ? 'Faturayı kopyala' : 'Yazıyı kopyala', () => api.paketKopyala(duz(blok(b.baslik, b.satirlar)), b.anahtar === 'fatura' ? 'Fatura bilgileri' : 'Bölüm'));
      bas.appendChild(kopya);
      const liste = el('div', 'hb-rows');
      for (const [k, v] of satirlar) {
        const sadeDeger = k === 'IBAN' ? ibanTemiz(v) : v;
        const s = dugme('hb-row', (k || 'Satır') + ' kopyala', () => api.paketKopyala(sadeDeger, k || 'Bilgi'));
        const m = el('span', 'hb-row-t');
        if (k) m.appendChild(el('small', '', k));
        m.appendChild(el('span', '', v));
        s.append(m, simge('copy'));
        liste.appendChild(s);
      }
      kutuB.append(bas, liste);
      dugumler.push(kutuB);
    }
    govde.replaceChildren(...dugumler);
    const baglilar = r.tur === 'iban' ? [] : bagliIbanlar(r);
    $('hb-d-iban-wrap').hidden = !baglilar.length;
    $('hb-d-iban-say').textContent = baglilar.length ? `IBAN'ları da ekle (${baglilar.length})` : '';
    const ibanEkle = () => baglilar.length > 0 && $('hb-d-iban').checked;
    const konu = () => gorunenAd(r);
    if (r.tur === 'iban') {
      $('hb-d-share').replaceChildren(el('p', 'hb-share-h', 'Paylaş'), paylasCubugu(() => paket(r, false), konu()));
      return;
    }
    const iletisim = () => (r.tur === 'sirket' ? iletisimBilgisi() : null);
    const buyukler = el('div', 'hb-paylas');
    buyukler.append(
      ikonluDugme('btn accent', 'share', 'Paylaş', () => paylasAc([r.id], ibanEkle())),
      ikonluDugme('btn', 'copy', 'Görseli kopyala', () => api.resimKopyala(gorselYap(r, ibanEkle(), iletisim()))));
    $('hb-d-share').replaceChildren(buyukler, yaziSatiri(() => metinPaketi([r], ibanEkle(), iletisim()), konu));
  }

  // ---------------------------------------------------------------- paylaşım penceresi (görsel)
  let pt = null; // { idler, tur, gorseller: [{ tuval, ad }], dosyalar, surum }
  function paylasAc(idler, ibanSecili = true) {
    const kayitlar = idler.map(bul).filter(Boolean);
    if (!kayitlar.length) return;
    pt = { idler: kayitlar.map((r) => r.id), tur: kayitlar[0].tur, gorseller: [], dosyalar: null, surum: 0 };
    $('pt-iban').checked = ibanSecili;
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
    $('pt-title').textContent = cok ? `${kayitlar.length} şirket` : sirket ? gorunenAd(kayitlar[0]) : 'Künyem';
    $('pt-mod-wrap').hidden = !cok;
    isaretle($('pt-mod'), t.mod);
    $('pt-beni-wrap').hidden = !sirket;
    isaretle($('pt-beni'), t.beni);
    const kisiYok = sirket && t.beni !== 'yok' && !turden('kisi').length;
    $('pt-uyari').hidden = !kisiYok;
    const ibanVar = kayitlar.some((r) => bagliIbanlar(r).length);
    $('pt-iban-wrap').hidden = !ibanVar;
    const ibanEkle = ibanVar && $('pt-iban').checked;
    const iletisim = sirket ? iletisimBilgisi(t.beni) : null;
    const tekListe = cok && t.mod === 'tek';
    pt.gorseller = tekListe
      ? [{ ad: `sirketler-${kayitlar.length}`, tuval: window.AnahtarPost.listePostu({ sirketler: kayitlar.map((r) => ({ alan: r.alan, ibanlar: ibanEkle ? ibanVerisi(r) : [] })), iletisim }) }]
      : kayitlar.map((r) => ({ ad: `${sirket ? 'sirket' : 'kunye'}-${gorunenAd(r)}`, tuval: gorselYap(r, ibanEkle, iletisim), baslik: gorunenAd(r) }));
    const coklu = pt.gorseller.length > 1;
    $('pt-onizleme').replaceChildren(...pt.gorseller.map((g, i) => {
      const k = el('figure', 'pt-gorsel');
      g.tuval.setAttribute('role', 'img');
      g.tuval.setAttribute('aria-label', g.baslik ? `${g.baslik} görseli` : 'Paylaşılacak görsel');
      k.appendChild(g.tuval);
      if (coklu) k.appendChild(ikonluDugme('hb-mini pt-tek-kopya', 'copy', `${i + 1}/${pt.gorseller.length} · bunu kopyala`, () => api.resimKopyala(g.tuval)));
      return k;
    }));
    $('pt-not').textContent = coklu ? '“Paylaş” görsellerin hepsini birlikte gönderir. Tek tek yapıştırmak için görselin altındaki düğmeyi kullan.' : '';
    $('pt-kopyala').hidden = coklu;
    const paylasilir = window.AnahtarPost.paylasilabilir();
    $('pt-paylas').hidden = !paylasilir;
    $('pt-paylas').disabled = true;
    $('pt-indir').disabled = true;
    $('pt-yazi').replaceChildren(yaziSatiri(
      () => metinPaketi(ptKayitlar(), ibanVar && $('pt-iban').checked, sirket ? iletisimBilgisi() : null),
      () => (cok ? 'Şirket bilgileri' : gorunenAd(kayitlar[0]))));
    /* dosyalar önceden hazırlanır: paylaşım penceresi dokunuşla aynı anda açılabilsin (iPhone) */
    pt.dosyalar = null;
    const surum = ++pt.surum, hedef = pt;
    Promise.all(pt.gorseller.map((g) => window.AnahtarPost.dosyaYap(g.tuval, g.ad))).then((dosyalar) => {
      if (pt !== hedef || surum !== hedef.surum) return;
      pt.dosyalar = dosyalar;
      $('pt-paylas').disabled = false;
      $('pt-indir').disabled = false;
    }).catch(() => api.bildir('Görsel hazırlanamadı.'));
  }
  async function gorselPaylas() {
    if (!pt || !pt.dosyalar) return;
    try { await navigator.share({ files: pt.dosyalar, title: $('pt-title').textContent }); } catch (e) { if (!e || e.name !== 'AbortError') api.bildir('Paylaşım açılamadı. “Görseli kopyala” ya da “İndir” kullan.'); }
  }
  function gorselIndir() {
    if (!pt || !pt.dosyalar) return;
    pt.dosyalar.forEach((d, i) => setTimeout(() => window.AnahtarPost.indir(d), i * 250));
    api.bildir(pt.dosyalar.length > 1 ? `${pt.dosyalar.length} görsel indiriliyor` : 'Görsel indirildi');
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
  function formAc(tur, r) {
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
        const secenekler = o.ait ? [['sahsi', 'Şahsi'], ...turden('sirket').map((s) => [s.id, gorunenAd(s)])] : o.secim.map((x) => [x, x]);
        for (const [v, ad] of secenekler) { const op = el('option', '', ad); op.value = v; g.appendChild(op); }
      } else if (o.cok) { g = el('textarea'); g.rows = 2; }
      else { g = el('input'); g.type = o.tur || 'text'; if (o.liste) g.setAttribute('list', o.liste); }
      g.id = 'hb-f-' + anahtar;
      g.autocomplete = 'off';
      if (o.sayi) g.inputMode = 'numeric';
      if (o.ipucu) g.placeholder = o.ipucu;
      if (o.iban) { g.placeholder = 'TR00 0000 0000 0000 0000 0000 00'; g.spellcheck = false; g.setAttribute('autocapitalize', 'characters'); }
      const mevcut = r ? r.alan[anahtar] : '';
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

  // ---------------------------------------------------------------- bağlantı
  function temizle() {
    acikId = null; form = null; secimModu = false; aranan = ''; secili.clear();
    paylasKapat();
    aktarKapat();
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
    $('pt-mod').addEventListener('click', (e) => { const b = e.target.closest('button[data-v]'); if (b && pt) { tercihYaz({ mod: b.dataset.v }); paylasCiz(); } });
    $('pt-beni').addEventListener('click', (e) => { const b = e.target.closest('button[data-v]'); if (b && pt) { tercihYaz({ beni: b.dataset.v }); paylasCiz(); } });
    $('pt-iban').addEventListener('change', () => { if (pt) paylasCiz(); });
    $('pt-kunyem').addEventListener('click', () => { $('dlg-post').close(); if ($('dlg-hb').open) $('dlg-hb').close(); formAc('kisi', null); });
    $('pt-paylas').addEventListener('click', gorselPaylas);
    $('pt-kopyala').addEventListener('click', () => { if (pt && pt.gorseller[0]) api.resimKopyala(pt.gorseller[0].tuval); });
    $('pt-indir').addEventListener('click', gorselIndir);
    $('dlg-post').addEventListener('close', paylasKapat);
    // Excel'den ekleme
    $('ak-metin').addEventListener('input', aktarMetin);
    $('ak-file').addEventListener('change', aktarDosya);
    $('ak-kaydet').addEventListener('click', aktarKaydet);
    $('dlg-aktar').addEventListener('close', aktarKapat);
  }

  window.AnahtarHizli = Object.freeze({ baslat, ciz, temizle, ibanGecerli, paylasCubugu: (v, k) => paylasCubugu(v, k) });
})();
