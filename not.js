/* Anahtar · Not Defteri: yazı, ses ve fotoğraftan yazı aynı alana eklenir; yapılacak listesi, takvim hatırlatması
   ve nottan üretim (WhatsApp, e-posta, PDF; toplantı tutanağı, resmî yazı, bilgi talebi; toplantı notunda yazım
   dili: Normal, Düz, Tutanak, Resmî). Notlar Kişisel ile Tüzel
   arasında tek tek ya da işaretlenip taşınır; işaretlenip (yeşil) "Aktar"la gönderilen notlar tarih sırasıyla kilitli
   arşive geçer ve orada üzeri yeşil çizili durur. Takvimdeki
   "Toplantı notu" da burada, tarih, saat, yer ve katılımcılarıyla açılır. Yazı notları şifrelerle aynı şifreli
   dosyada "hb-nt-…" kaydı olarak durur ve eşitlenir (eski sürümler bu kayıtları göstermez). Yazılmakta olan yeni not
   Kaydet'e basılana kadar yalnızca bu cihazda, cihaz anahtarıyla şifreli durur; eşitlenmez. Ses kayıtları yalnızca
   kaydedildiği cihazda, cihaz anahtarıyla şifreli saklanır; hiçbir yere gönderilmez. Ses kaydı istenirse yazi.js ile
   cihazda yazıya çevrilir. Fotoğraftaki yazı ocr.js ile cihazda okunur; fotoğraf saklanmaz. Bu dosyada gerçek bilgi
   yoktur. */
(() => {
  'use strict';
  const ON = 'hb-nt-', AYAR = 'hb-nt-ayar';
  const VT = 'anahtar-ses';
  const EN_UZUN = 15 * 60; // tek ses kaydı en çok 15 dakika
  const SABLONLAR = [['duz', 'Düz not'], ['tutanak', 'Toplantı tutanağı'], ['resmi', 'Resmî yazı'], ['talep', 'Bilgi talebi']];
  /* toplantı notu gönderilirken "Normal" de seçilir: yalnız yazdığın gibi, başlık ve künye eklemeden */
  const sablonlar = (n) => (n && n.toplanti ? [['normal', 'Normal'], ...SABLONLAR] : SABLONLAR);
  const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const LS_SINIF = 'anahtar.notsinif'; // yeni notun son seçilen türü: kişisel ya da tüzel
  /* "Geri al" ile pencere açıldığındaki hâline dönen alanlar (ses kayıtları kalır: onların kendi sil düğmesi var) */
  const GERI_ALANLARI = ['baslik', 'metin', 'liste', 'sabit', 'hatirlat', 'sinif', 'bitti', 'foto', 'elle', 'toplanti', 'arsiv'];
  const MADDE_ISARETI = /^\s*(?:[-*•·]\s+|\d{1,2}[.)]\s+|[☐☑]\s*|\[[ xX]?\]\s*)/;
  const TARIH = /^\d{4}-\d{2}-\d{2}$/, SAAT = /^\d{2}:\d{2}$/;
  const BOLUM = /^\s*(Gündem|Kararlar|Karar|Yapılacaklar|Yapılacak)\s*:\s*$/i; // toplantı notundaki ara başlıklar
  const SERIT_SURESI = 8000; // taşıma ve arşivden sonra "Geri al" bu kadar durur
  const CIHAZ_EKI = { iPhone: 'iPhone’da', iPad: 'iPad’de', 'Android telefon': 'Android telefonda', 'Windows bilgisayar': 'Windows bilgisayarda', Mac: 'Mac’te' };

  let api = null;
  let acik = null;               // düzenlenen notun çalışma kopyası
  let kirli = false, bekleyen = 0;
  let taslak = null;             // yazı alanındaki yeni not (Kaydet'e kadar yalnızca bu cihazda durur)
  let taslakKirli = false, taslakBekleyen = 0;
  const LS_TASLAK = 'anahtar.nottaslak'; // yazılmakta olan not: cihaz anahtarıyla şifreli, eşitlenmez
  let taslakAnahtari = null;     // cihaz anahtarı (yalnız kilit açıkken bellekte)
  let taslakYuklendi = false;    // kilit açıldıktan sonra saklanan taslak bir kez geri getirilir
  let taslakNesli = 0;           // silinen taslağın bekleyen yazmaları geçersiz olur
  let taslakSira = Promise.resolve();
  let suz = '';                  // liste süzgeci: '' tümü, 'kisisel', 'tuzel'
  const ayDurumu = new Map();    // aylık gruplardan açılıp kapatılanlar
  let arsivde = false;           // listede arşiv mi gösteriliyor
  let secim = null;              // işaretleyerek taşıma: seçilen notların kimlikleri (null = seçim kapalı)
  let gorunenler = [];           // listede süzgece uyan notlar ("Tümünü seç" için)
  let serit = null;              // alttaki "Geri al" şeridi: { onceki, zaman }
  let kilidiAcik = false;        // açık pencerede arşiv kilidi açıldı mı
  let notIpucu = '';             // not alanının olağan ipucu yazısı
  let ilk = null;                // düzenleme penceresi açıldığındaki hâl ("Geri al" için)
  let dil = '';                  // açık toplantı notunun yazım dili: '' Normal (yazma), 'duz', 'tutanak', 'resmi'
  let yeniKaydedilen = null;     // az önce kaydedilen not: paylaşım simgesi vurgulanır
  let sira = Promise.resolve();  // kayıtlar sırayla yazılır
  let kayit = null;              // süren ses kaydı
  let izinBekleniyor = false;
  let uret = null;               // üretim penceresi: { not, sablon }
  let okuma = null;              // süren fotoğraf okuma
  const sesBloblari = new Map(); // kayıt kimliği → çözülmüş ses (yalnız kilit açıkken, bellekte)
  const adresler = new Set();    // oynatıcılara verilen geçici adresler

  const $ = (id) => document.getElementById(id);
  const el = (etiket, sinif, yazi) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; };
  const simge = (ad) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', '#i-' + ad);
    s.appendChild(u);
    return s;
  };
  const dugme = (sinif, ikon, yazi, fn) => {
    const b = el('button', sinif);
    b.type = 'button';
    if (ikon) b.appendChild(simge(ikon));
    if (yazi) b.appendChild(el('span', '', yazi));
    if (fn) b.addEventListener('click', fn);
    return b;
  };
  const dokunmatik = () => !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  const iki = (n) => String(n).padStart(2, '0');
  const tarihYaz = (t) => { const d = new Date(t); return `${iki(d.getDate())}.${iki(d.getMonth() + 1)}.${d.getFullYear()}`; };
  const kisaTarih = (t) => { const d = new Date(t); return `${iki(d.getDate())}.${iki(d.getMonth() + 1)} ${iki(d.getHours())}:${iki(d.getMinutes())}`; };
  const sureYaz = (s) => `${Math.floor(s / 60)}:${iki(s % 60)}`;
  const boyutYaz = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
  /* aramada büyük/küçük ve Türkçe harf farkı gözetilmez ("IBAN" = "iban", "toplanti" = "toplantı") */
  const sade = (s) => String(s || '').toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
  const yildizsiz = (t) => t.replace(/\*([^*\n]+)\*/g, '$1');
  const dosyaAdi = (s) => String(s || '').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'Not';

  // ---------------------------------------------------------------- kayıtlar
  function oku(e) {
    if (!e.id.startsWith(ON) || e.id === AYAR) return null;
    try {
      const d = JSON.parse(e.notes);
      if (!d || d.nt !== 1) return null;
      return {
        id: e.id, baslik: e.title || '', sinif: String(d.s || ''), metin: String(d.m || ''),
        liste: Array.isArray(d.l) ? d.l.map((x) => ({ t: String(x.t || ''), ok: !!x.ok })) : [],
        sesler: Array.isArray(d.v) ? d.v.filter((x) => x && x.id) : [], sabit: !!d.p,
        hatirlat: d.h && d.h.t ? { t: String(d.h.t), s: String(d.h.s || ''), ...(d.h.ok ? { ok: true } : {}), ...(d.h.u ? { u: true } : {}) } : null,
        foto: !!d.f, elle: !!d.e, // yazının fotoğraftan okunduğu ve elle yazıldığı (listedeki simgeler)
        bitti: !!d.b,             // satır başındaki işaret: yeşil tik (tamamlandı) / kırmızı soru (bekliyor)
        arsiv: Number(d.a) || 0,  // arşive kaldırıldığı an; arşivdeki not kilitli açılır
        toplanti: d.mt && TARIH.test(d.mt.t || '') ? { t: d.mt.t, s: SAAT.test(d.mt.s || '') ? d.mt.s : '', yer: String(d.mt.y || ''), kim: String(d.mt.k || '') } : null,
        degisme: e.updatedAt || 0, olusma: e.createdAt || e.updatedAt || 0,
      };
    } catch { return null; }
  }
  const notlar = () => api.kayitlar().map(oku).filter(Boolean);
  const bul = (id) => notlar().find((n) => n.id === id) || null;
  const maddeler = (n) => n.liste.filter((m) => m.t.trim());
  const bosMu = (n) => !n.baslik.trim() && !n.metin.trim() && !maddeler(n).length && !n.sesler.length && !n.hatirlat && !(n.toplanti && (n.toplanti.s || n.toplanti.yer.trim() || n.toplanti.kim.trim()));
  const yeniNot = (ek) => ({ id: ON + crypto.randomUUID(), baslik: '', sinif: sonSinif(), metin: '', liste: [], sesler: [], sabit: false, hatirlat: null, foto: false, elle: false, bitti: false, arsiv: 0, toplanti: null, degisme: Date.now(), ...ek });
  /* sınıf (s): 'kisisel' ya da 'tuzel'; eski sürümlerin sınıfları aynen korunur */
  const alanlar = (n) => ({
    id: n.id, title: n.baslik.trim(), username: '', password: '', url: '',
    notes: JSON.stringify({
      nt: 1, s: n.sinif || '', m: n.metin, l: maddeler(n), v: n.sesler, p: n.sabit || undefined, h: n.hatirlat || undefined, f: n.foto || undefined, e: n.elle || undefined, b: n.bitti || undefined,
      a: n.arsiv || undefined,
      mt: n.toplanti ? { t: n.toplanti.t, s: n.toplanti.s || undefined, y: n.toplanti.yer.trim() || undefined, k: n.toplanti.kim.trim() || undefined } : undefined,
    }),
  });

  const govde = (n) => [n.metin.trim(), maddeler(n).map((m) => `${m.ok ? '☑' : '☐'} ${m.t.trim()}`).join('\n')].filter(Boolean).join('\n\n');
  const gunNokta = (t) => `${t.slice(8, 10)}.${t.slice(5, 7)}`;
  function gorunenBaslik(n) {
    const ilk = n.toplanti ? `Toplantı ${gunNokta(n.toplanti.t)}` : govde(n).split('\n')[0].replace(MADDE_ISARETI, '');
    const t = n.baslik.trim() || ilk || (n.sesler.length ? `Sesli not ${tarihYaz(n.sesler[0].tarih)}` : 'Not');
    return t.length > 70 ? `${t.slice(0, 69).trimEnd()}…` : t;
  }
  const kisaAd = (n) => { const b = gorunenBaslik(n); return b.length > 28 ? `${b.slice(0, 27).trimEnd()}…` : b; };
  /* gönderilen yazıda, PDF'te ve e-posta konusunda yazılan başlık kısaltılmaz */
  const konuAl = (n) => n.baslik.trim() || gorunenBaslik(n);

  // ---------------------------------------------------------------- hatırlatma
  const hatirlatYaz = (h) => `${h.t.slice(8, 10)}.${h.t.slice(5, 7)}${h.s ? ' ' + h.s : ''}`;
  function gectiMi(h) {
    const simdi = new Date();
    const bugun = `${simdi.getFullYear()}-${iki(simdi.getMonth() + 1)}-${iki(simdi.getDate())}`;
    return h.t < bugun || (h.t === bugun && (!h.s || h.s <= `${iki(simdi.getHours())}:${iki(simdi.getMinutes())}`));
  }
  /* takvim dosyası (.ics): telefonun ya da bilgisayarın takvimi açar; hatırlatmayı takvim yapar */
  function icsYap(kimlik, baslik, aciklama, tarih, saat) {
    const kac =(s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
    const katla = (satir) => { // satır en çok 75 bayt olur; Türkçe harfler bölünmez
      const enc = new TextEncoder();
      let cikti = '', parca = '', boy = 0;
      for (const h of satir) {
        const b = enc.encode(h).length;
        if (boy + b > 73) { cikti += parca + '\r\n '; parca = ''; boy = 0; }
        parca += h; boy += b;
      }
      return cikti + parca;
    };
    const gun = tarih.replace(/-/g, '');
    const ertesi = new Date(`${tarih}T12:00:00`); ertesi.setDate(ertesi.getDate() + 1);
    const damga = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    return [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RaDe//Takvim//TR', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      `UID:${kimlik}-${gun}@anahtar`, `DTSTAMP:${damga}`,
      saat ? `DTSTART:${gun}T${saat.replace(':', '')}00` : `DTSTART;VALUE=DATE:${gun}`,
      saat ? 'DURATION:PT30M' : `DTEND;VALUE=DATE:${ertesi.getFullYear()}${iki(ertesi.getMonth() + 1)}${iki(ertesi.getDate())}`,
      `SUMMARY:${kac(baslik)}`, ...(aciklama ? [`DESCRIPTION:${kac(aciklama)}`] : []),
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${kac(baslik)}`, saat ? 'TRIGGER:-PT15M' : 'TRIGGER:PT9H', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR',
    ].map(katla).join('\r\n') + '\r\n';
  }

  // ---------------------------------------------------------------- Kişisel / Tüzel
  /* eski sürümlerdeki "Şirket" ve "İş" sınıfları Tüzel sayılır; sınıfsız ve ötekiler Kişisel */
  const tuzelMi = (n) => ['tuzel', 'sirket', 'is'].includes(n.sinif);
  const sonSinif = () => { try { return localStorage.getItem(LS_SINIF) === 'tuzel' ? 'tuzel' : 'kisisel'; } catch { return 'kisisel'; } };
  const sinifHatirla = (s) => { try { localStorage.setItem(LS_SINIF, s); } catch { /* yok say */ } };
  function sinifGoster(kutu, tuzel) {
    for (const b of $(kutu).querySelectorAll('[data-sinif]')) {
      const on = (b.dataset.sinif === 'tuzel') === tuzel;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', String(on));
    }
  }

  // ---------------------------------------------------------------- liste: aylara göre küçük satırlar; dokununca not düzenlenir
  function rozet(ikon, yazi) { const r = el('span', 'nt-rozet'); r.append(simge(ikon), el('span', '', yazi)); return r; }
  /* satırdaki simgeler notta neler olduğunu gösterir: yazı, ses, fotoğraftan okunan yazı */
  function turleri(n) {
    const t = [];
    if (govde(n) && (!n.foto || n.elle)) t.push(['yazi', 'not', 'Yazı']);
    if (n.sesler.length) t.push(['ses', 'mic', 'Ses kaydı']);
    if (n.foto) t.push(['foto', 'kamera', 'Fotoğraftan yazı']);
    return t.length ? t : [['yazi', 'not', 'Not']];
  }
  const zamani = (n) => n.olusma || n.degisme;
  const gunAy = (t) => { const d = new Date(t); return `${d.getDate()} ${AYLAR[d.getMonth()].slice(0, 3)} ${iki(d.getHours())}:${iki(d.getMinutes())}`; };
  const ayAnahtari = (t) => { const d = new Date(t); return `${d.getFullYear()}-${iki(d.getMonth() + 1)}`; };
  const ayAdi = (k) => `${AYLAR[Number(k.slice(5)) - 1]} ${k.slice(0, 4)}`;
  /* başlıktan sonra gelen yazının tek satırlık özeti */
  function ozet(n) {
    const satirlar = govde(n).split('\n').map((s) => s.trim()).filter(Boolean);
    if (!n.baslik.trim()) satirlar.shift();
    return satirlar.join(' · ').slice(0, 140);
  }
  function satirAltYazi(n) {
    const alt = el('small', 'nt-satir-alt');
    if (n.sabit && !n.arsiv) alt.appendChild(simge('sabit'));
    for (const [sinif, ikon, ad] of turleri(n)) {
      const s = el('span', `nt-tur ${sinif}`);
      s.title = ad;
      s.append(simge(ikon), el('span', 'sr-only', ad));
      alt.appendChild(s);
    }
    if (n.arsiv) { const r = rozet('arsiv', gunAy(n.arsiv)); r.classList.add('arsiv'); r.title = 'Arşive kaldırıldığı gün'; alt.appendChild(r); }
    else alt.appendChild(el('span', '', gunAy(zamani(n))));
    if (n.toplanti) { const r = rozet('ajanda', `Toplantı ${gunNokta(n.toplanti.t)}${n.toplanti.s ? ' ' + n.toplanti.s : ''}`); r.classList.add('toplanti'); alt.appendChild(r); }
    if (n.sesler.length) alt.appendChild(el('span', '', sureYaz(n.sesler.reduce((t, v) => t + (v.sure || 0), 0))));
    if (maddeler(n).length) alt.appendChild(rozet('liste', `${maddeler(n).filter((m) => m.ok).length}/${maddeler(n).length}`));
    if (n.hatirlat) { const r = rozet('saat', hatirlatYaz(n.hatirlat)); if (n.hatirlat.ok) r.classList.add('tamam'); else if (!n.hatirlat.u && gectiMi(n.hatirlat)) r.classList.add('gecti'); alt.appendChild(r); }
    return alt;
  }
  /* Satır: durum işareti · not (dokununca doğrudan düzenlenir) · içine girmeden kopyala · paylaş.
     Altında Kişisel / Tüzel düğmesi notu öteki tarafa taşır; seçim açıkken soldaki işaretle notlar seçilir. */
  function satirYap(n) {
    const secili = !!secim && secim.has(n.id), tuzel = tuzelMi(n);
    const li = el('li', `nt-satir${yeniKaydedilen === n.id ? ' yeni' : ''}${n.bitti ? ' bitti' : ''}${tuzel ? ' tuzel' : ''}${n.arsiv ? ' arsivli' : ''}${n.toplanti ? ' toplanti' : ''}${secim ? ' secimde' : ''}${secili ? ' secili' : ''}`);
    li.dataset.id = n.id;
    li.metinAl = () => yildizsiz(sablonMetni('duz', n)); // uzun basınca notun yazısı alınır
    const ac = () => (secim ? isaretle(n.id) : notAc(n.id));
    let sol;
    if (secim) {
      sol = dugme(`nt-durum nt-sec-isaret${secili ? ' on' : ''}`, 'check', null, ac);
      sol.setAttribute('role', 'checkbox');
      sol.setAttribute('aria-checked', String(secili));
      sol.setAttribute('aria-label', `Seç: ${gorunenBaslik(n)}`);
    } else {
      /* işaret ve hemen altında "Aktar": işaretlenen not yeşile döner, "Aktar" ile arşive gider */
      sol = el('div', 'nt-sol');
      const isaret = dugme(`nt-durum ${n.bitti ? 'tamam' : 'bekler'}${n.arsiv ? ' arsivde' : ''}`, n.bitti || n.arsiv ? 'check' : 'soru', null, () => durumDegistir(n.id));
      isaret.setAttribute('aria-pressed', String(n.bitti));
      isaret.setAttribute('aria-label', `${gorunenBaslik(n)}: ${n.bitti ? 'işaretli' : n.arsiv ? 'işaretsiz' : 'bekliyor'}`);
      isaret.title = n.arsiv ? (n.bitti ? 'Yeşil işaretli (dokununca işaret kalkar)' : 'Dokununca yeşille işaretlenir') : n.bitti ? 'İşaretli (dokununca bekliyor olur)' : 'Bekliyor (dokununca işaretlenir)';
      sol.appendChild(isaret);
      if (!n.arsiv) {
        const aktar = dugme(`nt-aktar${n.bitti ? ' hazir' : ''}`, null, 'Aktar', () => aktarNot(n.id));
        aktar.setAttribute('aria-disabled', String(!n.bitti));
        aktar.setAttribute('aria-label', `Arşive aktar: ${gorunenBaslik(n)}`);
        aktar.title = n.bitti ? 'Arşive aktar' : 'Önce üstteki işarete dokun';
        sol.appendChild(aktar);
      }
    }
    const bas = dugme('nt-satir-bas', null, null, ac);
    const yazi = el('span', 'nt-satir-yazi');
    yazi.appendChild(el('b', '', gorunenBaslik(n)));
    if (ozet(n)) yazi.appendChild(el('span', 'nt-satir-ozet', ozet(n)));
    bas.appendChild(yazi);
    const ad = tuzel ? 'Tüzel' : 'Kişisel', sinif = tuzel ? 'tuzel' : 'kisisel';
    let etiket;
    if (secim || n.arsiv) etiket = el('span', `nt-etiket ${sinif}`, ad);
    else {
      const karsi = tuzel ? 'Kişisel’e' : 'Tüzel’e';
      etiket = dugme(`nt-etiket nt-tasi ${sinif}`, null, ad, () => tasi([n.id], tuzel ? 'kisisel' : 'tuzel'));
      etiket.appendChild(simge('tasi'));
      etiket.setAttribute('aria-label', `${ad}. Dokununca ${karsi} taşınır`);
      etiket.title = `${karsi} taşı`;
    }
    const alt = el('div', 'nt-satir-meta');
    alt.append(etiket, satirAltYazi(n));
    alt.addEventListener('click', (ev) => { if (!ev.target.closest('button')) ac(); });
    const orta = el('div', 'nt-satir-orta');
    orta.append(bas, alt);
    const ust = el('div', 'nt-satir-ust');
    ust.append(sol, orta);
    if (!secim) {
      const kopya = dugme('nt-satir-kopya', 'copy', null, () => notKopyala(n.id));
      kopya.setAttribute('aria-label', `Kopyala: ${gorunenBaslik(n)}`);
      kopya.title = 'Kopyala';
      /* kaydedilen not, yanındaki simgeyle paylaşıma hazırdır */
      const paylas = dugme('nt-satir-paylas', 'share', null, () => uretAc(n.id, !govde(n) && !n.baslik.trim() && n.sesler.length > 0));
      paylas.setAttribute('aria-label', `Paylaş: ${gorunenBaslik(n)}`);
      paylas.title = 'Paylaş';
      ust.append(kopya, paylas);
    }
    li.appendChild(ust);
    return li;
  }
  function notKopyala(id) {
    const n = bul(id);
    if (!n) return;
    if (!govde(n) && !n.baslik.trim()) { api.bildir('Bu notta kopyalanacak yazı yok: yalnız ses kaydı var.'); return; }
    api.paketKopyala(yildizsiz(sablonMetni('duz', n)), 'Not');
  }
  /* yeşil tik ile kırmızı soru arasında; notun hatırlatması da aynı duruma geçer (işaret arşive göndermez) */
  function durumVer(n, bitti) {
    n.bitti = bitti;
    if (n.hatirlat) n.hatirlat = { t: n.hatirlat.t, s: n.hatirlat.s, ...(bitti ? { ok: true } : {}), ...(n.hatirlat.u ? { u: true } : {}) };
  }
  /* birkaç not birden tek seferde yazılır */
  async function yazHepsi(veriler) {
    const yazma = sira.then(() => api.topluYaz(veriler));
    sira = yazma.catch(() => {});
    try { await yazma; return true; } catch { api.bildir('Not kaydedilemedi.'); return false; }
  }
  /* listedeki işaret: not yerinde kalır, yeşile döner. Arşivde işaret yalnız notun yeşilini koyup kaldırır */
  async function durumDegistir(id) {
    const n = bul(id);
    if (!n) return;
    if (n.arsiv) n.bitti = !n.bitti; // arşivdeki notun yapılmış hatırlatması yeniden kurulmaz
    else durumVer(n, !n.bitti);
    if (!(await yazHepsi([alanlar(n)])) || n.arsiv) return;
    api.bildir(n.bitti ? 'İşaretlendi. Arşive göndermek için “Aktar”a dokun.' : 'Bekliyor olarak işaretlendi');
  }
  /* "Aktar": işaretli not arşive gider ("Geri al" ile döner) */
  async function aktarNot(id) {
    const n = bul(id);
    if (!n || n.arsiv) return;
    if (!n.bitti) { api.bildir('Önce üstteki işarete dokun: yeşile dönünce aktarılır.'); return; }
    await arsivle([id]);
  }

  // ---------------------------------------------------------------- arşiv, taşıma, "Geri al" şeridi
  async function arsivle(ids) {
    const secilen = ids.map(bul).filter((n) => n && !n.arsiv);
    if (!secilen.length) return false;
    const onceki = secilen.map(alanlar), an = Date.now();
    for (const n of secilen) { durumVer(n, true); n.arsiv = an; }
    if (!(await yazHepsi(secilen.map(alanlar)))) return false;
    seritGoster(secilen.length === 1 ? `✓ “${kisaAd(secilen[0])}” arşive aktarıldı` : `✓ ${secilen.length} not arşive aktarıldı`, onceki);
    return true;
  }
  /* arşivden çıkan not yeniden bekler; yapılmış hatırlatması yeniden çalmaz */
  async function arsivdenCikar(ids) {
    const secilen = ids.map(bul).filter((n) => n && n.arsiv);
    if (!secilen.length) return false;
    const onceki = secilen.map(alanlar);
    for (const n of secilen) { n.arsiv = 0; n.bitti = false; }
    if (!(await yazHepsi(secilen.map(alanlar)))) return false;
    seritGoster(secilen.length === 1 ? `“${kisaAd(secilen[0])}” arşivden çıktı` : `${secilen.length} not arşivden çıktı`, onceki);
    return true;
  }
  /* Kişisel ↔ Tüzel */
  async function tasi(ids, s) {
    const tuzel = s === 'tuzel';
    const secilen = ids.map(bul).filter((n) => n && !n.arsiv && tuzelMi(n) !== tuzel);
    if (!secilen.length) { api.bildir(`Seçilenler zaten ${tuzel ? 'Tüzel' : 'Kişisel'} notlarda.`); return false; }
    const onceki = secilen.map(alanlar);
    for (const n of secilen) n.sinif = s;
    if (!(await yazHepsi(secilen.map(alanlar)))) return false;
    const hedef = tuzel ? 'Tüzel’e' : 'Kişisel’e';
    seritGoster(secilen.length === 1 ? `“${kisaAd(secilen[0])}” ${hedef} taşındı` : `${secilen.length} not ${hedef} taşındı`, onceki);
    return true;
  }
  function seritGoster(yazi, onceki) {
    seritKapat();
    if ($('panel-notlar').hidden) { api.bildir(yazi); return; } // takvimden açılan notta şerit görünmez
    $('nt-serit-yazi').textContent = yazi;
    $('nt-serit').hidden = false;
    serit = { onceki, zaman: setTimeout(seritKapat, SERIT_SURESI) };
  }
  function seritKapat() {
    if (serit) clearTimeout(serit.zaman);
    serit = null;
    $('nt-serit').hidden = true;
  }
  async function seritGeriAl() {
    if (!serit) return;
    const { onceki } = serit;
    seritKapat();
    if (await yazHepsi(onceki)) api.bildir('Geri alındı');
  }

  // ---------------------------------------------------------------- işaretleyerek seçme
  function secimAc() {
    secim = new Set();
    seritKapat();
    for (const n of notlar()) ayDurumu.set((n.arsiv ? 'a' : '') + ayAnahtari(n.arsiv || zamani(n)), true); // seçerken bütün aylar açık
  }
  function isaretle(id) {
    if (!secim) return;
    if (!secim.delete(id)) secim.add(id);
    ciz();
  }
  async function secimIslemi(islem) {
    if (!secim || !secim.size) return;
    const ids = [...secim];
    const oldu = await (islem === 'arsivle' ? arsivle(ids) : islem === 'cikar' ? arsivdenCikar(ids) : tasi(ids, islem));
    if (oldu) { secim = null; ciz(); }
  }
  /* aylık grup başlığı: ay adı, sayılar ve bekleyen sayısı; dokununca açılır, kapanır */
  function grupBasligi(ad, grup, acikMi, fn) {
    const li = el('li', `nt-ay${acikMi ? ' acik' : ''}${fn ? '' : ' sabitler'}`);
    const b = dugme('nt-ay-bas', fn ? 'chevron' : 'sabit', null, fn);
    if (fn) b.setAttribute('aria-expanded', String(acikMi)); else b.disabled = true;
    const tuzel = grup.filter(tuzelMi).length, bekleyen = grup.filter((n) => !n.bitti).length;
    const t = el('span', 'nt-ay-t');
    t.append(el('b', '', ad), el('small', '', [`${grup.length} not`, grup.length - tuzel ? `${grup.length - tuzel} kişisel` : '', tuzel ? `${tuzel} tüzel` : ''].filter(Boolean).join(' · ')));
    b.appendChild(t);
    if (grup.every((n) => n.arsiv)) { // arşivde bekleyen yoktur: yalnız yeşil işaretliler sayılır
      const yesil = grup.length - bekleyen;
      if (yesil) { const r = el('span', 'nt-ay-durum', `✓ ${yesil}`); r.title = `${yesil} not yeşil işaretli`; b.appendChild(r); }
    } else {
      const r = el('span', `nt-ay-durum ${bekleyen ? 'bekler' : 'tamam'}`, bekleyen ? `? ${bekleyen}` : '✓');
      r.title = bekleyen ? `${bekleyen} not bekliyor` : 'Hepsi tamamlandı';
      b.appendChild(r);
    }
    li.appendChild(b);
    return li;
  }
  const suzUyar = (n) => !suz || tuzelMi(n) === (suz === 'tuzel');
  const aramaMetni = (n) => [n.baslik, n.metin, ...n.liste.map((m) => m.t), ...(n.toplanti ? [n.toplanti.yer, n.toplanti.kim] : [])].join('\n');
  function suzCiz(gorunum, toplam) {
    const tuzel = gorunum.filter(tuzelMi).length;
    const sayilar = { '': gorunum.length, kisisel: gorunum.length - tuzel, tuzel };
    $('nt-suz').hidden = !toplam;
    for (const b of $('nt-suz').querySelectorAll('[data-suz]')) {
      const on = b.dataset.suz === suz;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
      b.querySelector('b').textContent = String(sayilar[b.dataset.suz]);
    }
  }
  /* Seç ve taşı · Arşiv düğmeleri; arşivdeyken başlık ve açıklama değişir, yazı alanı gizlenir */
  function eylemCiz(toplam, etkin, arsivlik) {
    $('nt-eylem').hidden = !toplam;
    const s = $('nt-sec');
    s.setAttribute('aria-pressed', String(!!secim));
    s.querySelector('span').textContent = secim ? 'Seçimi kapat' : 'Seç ve taşı';
    s.disabled = !secim && !(arsivde ? arsivlik : etkin).length;
    const a = $('nt-arsiv');
    a.setAttribute('aria-pressed', String(arsivde));
    a.querySelector('span').textContent = arsivde ? 'Notlara dön' : 'Arşiv';
    a.querySelector('use').setAttribute('href', arsivde ? '#i-geri' : '#i-arsiv');
    $('nt-arsiv-sayi').textContent = arsivde || !arsivlik.length ? '' : String(arsivlik.length);
    a.disabled = !arsivde && !arsivlik.length;
    const biten = etkin.filter((n) => n.bitti && suzUyar(n)).length;
    $('nt-arsiv-hepsi').hidden = arsivde || !!secim || !biten;
    $('nt-arsiv-hepsi-yazi').textContent = `İşaretli ${biten} notu arşive aktar`;
    $('nt-arsiv-bas').hidden = !arsivde;
    const panel = $('panel-notlar');
    panel.classList.toggle('arsivde', arsivde);
    panel.classList.toggle('secimde', !!secim);
    panel.querySelector('.nt-baslik-h').textContent = arsivde ? 'Not Arşivi' : 'Not Defteri';
  }
  function secbarCiz() {
    $('nt-secbar').hidden = !secim;
    if (!secim) return;
    $('nt-sec-sayi').textContent = secim.size ? `${secim.size} not seçildi` : 'Notlara dokunup işaretle';
    $('nt-sec-hepsi').textContent = gorunenler.length && gorunenler.every((id) => secim.has(id)) ? 'Seçimi temizle' : 'Tümünü seç';
    for (const b of $('nt-secbar').querySelectorAll('[data-islem]')) {
      b.disabled = !secim.size;
      b.hidden = (b.dataset.islem === 'cikar') !== arsivde; // arşivde yalnız "Arşivden çıkar"
    }
  }
  function ciz() {
    if (!api || !api.acik() || !$('nt-liste')) return;
    taslakGeriGetir();
    const hepsi = notlar().filter((n) => !(taslak && n.id === taslak.id)); // yazılmakta olan not listede ayrıca görünmez
    const arsivlik = hepsi.filter((n) => n.arsiv), etkin = hepsi.filter((n) => !n.arsiv);
    if (arsivde && !arsivlik.length) { arsivde = false; secim = null; }
    if (!hepsi.length) { suz = ''; secim = null; }
    const gorunum = arsivde ? arsivlik : etkin;
    suzCiz(gorunum, hepsi.length);
    const q = sade($('nt-ara').value.trim());
    const uyar = (n) => suzUyar(n) && (!q || sade(aramaMetni(n)).includes(q));
    const tarih = arsivde ? (n) => n.arsiv : zamani; // arşiv, kaldırılma tarihine göre sıralanır
    const liste = gorunum.filter(uyar).sort((a, b) => tarih(b) - tarih(a) || zamani(b) - zamani(a));
    gorunenler = liste.map((n) => n.id);
    if (secim) for (const id of [...secim]) if (!gorunenler.includes(id)) secim.delete(id); // görünmeyen not seçili kalmaz
    eylemCiz(hepsi.length, etkin, arsivlik);
    $('nt-ara-kutu').hidden = hepsi.length < 5 && !q;
    const ul = $('nt-liste');
    const eskiler = new Map([...ul.children].filter((li) => li.dataset.id).map((li) => [li.dataset.id, li]));
    /* değişmeyen satır yeniden kurulmaz */
    const satir = (n) => {
      const imza = JSON.stringify([n, yeniKaydedilen === n.id, !!n.hatirlat && gectiMi(n.hatirlat), !!secim, !!secim && secim.has(n.id)]);
      const eski = eskiler.get(n.id);
      if (eski && eski.dataset.imza === imza) return eski;
      const li = satirYap(n);
      li.dataset.imza = imza;
      return li;
    };
    const dugumler = [];
    const sabitler = arsivde ? [] : liste.filter((n) => n.sabit);
    if (sabitler.length) dugumler.push(grupBasligi('Üste sabitlenenler', sabitler, true, null), ...sabitler.map(satir));
    const aylar = new Map();
    for (const n of liste) {
      if (n.sabit && !arsivde) continue;
      const k = ayAnahtari(tarih(n));
      if (!aylar.has(k)) aylar.set(k, []);
      aylar.get(k).push(n);
    }
    const enYeni = aylar.keys().next().value;
    for (const [k, grup] of aylar) {
      const anah = (arsivde ? 'a' : '') + k;
      const acikMi = !!q || (ayDurumu.has(anah) ? ayDurumu.get(anah) : k === enYeni);
      dugumler.push(grupBasligi(ayAdi(k), grup, acikMi, () => { ayDurumu.set(anah, !acikMi); ciz(); }));
      if (acikMi) dugumler.push(...grup.map(satir));
    }
    ul.replaceChildren(...dugumler);
    $('nt-bos').hidden = liste.length > 0;
    const tur = suz === 'tuzel' ? 'tüzel ' : suz === 'kisisel' ? 'kişisel ' : '';
    $('nt-bos-yazi').textContent = !hepsi.length ? 'Henüz not yok. Yukarıya yaz, ses kaydet ya da foto çek.'
      : q ? 'Aramayla eşleşen not yok.' : arsivde ? `Arşivde ${tur}not yok.`
        : !etkin.length ? 'Bekleyen not kalmadı; tamamlananlar arşivde.' : `Henüz ${tur}not yok.`;
    const eslesen = !arsivde && q ? arsivlik.filter(uyar).length : 0;
    $('nt-arsiv-eslesme').hidden = !eslesen;
    $('nt-arsiv-eslesme').textContent = `Arşivde ${eslesen} eşleşme: göster`;
    secbarCiz();
  }
  const satirBul = (id) => [...$('nt-liste').children].find((li) => li.dataset.id === id) || null;
  function satiraGit(id) { const li = satirBul(id); if (li) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }

  // ---------------------------------------------------------------- taslağın cihazdaki şifreli kopyası
  const b64Yap = (u) => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const b64Coz = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function anahtarAl(olustur) {
    if (!taslakAnahtari && api.acik()) taslakAnahtari = await api.cihazAnahtari(olustur);
    return taslakAnahtari;
  }
  function yerelYaz(kopya) {
    const nesil = taslakNesli, hazirAnahtar = taslakAnahtari; // kilitlenirken de yazılabilsin diye önceden alınır
    taslakSira = taslakSira.then(async () => {
      const anahtar = hazirAnahtar || await anahtarAl(true);
      if (!anahtar || nesil !== taslakNesli) return;
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, anahtar, new TextEncoder().encode(JSON.stringify(kopya))));
      if (nesil === taslakNesli) localStorage.setItem(LS_TASLAK, JSON.stringify({ v: 1, iv: b64Yap(iv), ct: b64Yap(ct) }));
    }).catch(() => {});
    return taslakSira;
  }
  function yerelSil() {
    taslakNesli++;
    try { localStorage.removeItem(LS_TASLAK); } catch { /* yok say */ }
  }
  async function yerelOku() {
    try {
      const k = JSON.parse(localStorage.getItem(LS_TASLAK) || 'null');
      const anahtar = k && k.v === 1 ? await anahtarAl(false) : null;
      if (!anahtar) return null;
      const d = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64Coz(k.iv) }, anahtar, b64Coz(k.ct))));
      return d && String(d.id || '').startsWith(ON) && Array.isArray(d.sesler) && Array.isArray(d.liste) ? d : null;
    } catch { return null; } // başka bir kurulumun taslağı açılamaz; dosyaya dokunulmaz
  }
  /* kilit açılınca (Notlar ilk çizildiğinde) saklanan taslak yazı alanına geri gelir */
  async function taslakGeriGetir() {
    if (taslakYuklendi || !api.acik()) return;
    taslakYuklendi = true;
    const d = await yerelOku();
    if (!d || !api.acik()) return;
    if (bul(d.id)) { yerelSil(); return; } // bu taslak daha önce kaydedilmiş
    if (taslak) { // geri getirilirken yazılan varsa ikisi birleşir
      taslak.metin = [d.metin, taslak.metin].filter(Boolean).join('\n\n');
      taslak.sesler = [...d.sesler, ...taslak.sesler];
      taslak.foto = taslak.foto || !!d.foto;
      taslak.elle = taslak.elle || !!d.elle;
      taslakKirli = true;
      taslakKaydet();
    } else taslak = d;
    taslakCiz();
  }

  // ---------------------------------------------------------------- yazı alanı: yazı, ses ve fotoğraf yazısı aynı nota eklenir
  function taslakAl() {
    if (!taslak) {
      taslak = yeniNot();
      anahtarAl(true).catch(() => {});
    }
    return taslak;
  }
  function kaydetDurumu() {
    const dolu = !!(taslak && !bosMu(taslak)) || !!(kayit && kayit.hedef === 'hizli');
    $('ny-kaydet').disabled = !dolu;
    $('ny-sil').disabled = !dolu && !(okuma && okuma.hedef === 'hizli');
  }
  function alanBoyu() {
    const a = $('ny-metin');
    a.style.height = 'auto';
    if (a.value) a.style.height = `${Math.min(a.scrollHeight + 2, Math.round(window.innerHeight * 0.45))}px`;
  }
  function taslakSesleriCiz() {
    sesleriBirak($('ny-sesler'));
    const n = taslak;
    $('ny-sesler').replaceChildren(...(n ? n.sesler.map((s, i) => sesSatiri(s, i, n, () => taslakSesSil(s), () => sesiCevir('hizli', s.id))) : []));
  }
  function taslakCiz() {
    $('ny-metin').value = taslak ? taslak.metin : '';
    sinifGoster('ny-sinif', taslak ? tuzelMi(taslak) : sonSinif() === 'tuzel');
    alanBoyu();
    taslakSesleriCiz();
    kaydetDurumu();
  }
  /* yazı alanında ya da süzgeçte tür seçilince */
  function sinifSec(s) {
    sinifHatirla(s);
    if (taslak) { taslak.sinif = s; taslakDegisti(); }
    sinifGoster('ny-sinif', s === 'tuzel');
  }
  function taslakDegisti() {
    if (!taslak) return;
    taslakKirli = true;
    clearTimeout(taslakBekleyen);
    taslakBekleyen = setTimeout(taslakKaydet, 400); // yazarken kapanırsa kaybolmasın diye cihazda saklanır
    kaydetDurumu();
  }
  function taslakKaydet() {
    clearTimeout(taslakBekleyen);
    if (!taslak || !taslakKirli) return taslakSira;
    taslakKirli = false;
    if (bosMu(taslak)) { yerelSil(); return taslakSira; } // yazılanın tamamı silindiyse saklanan taslak da kalkar
    return yerelYaz(JSON.parse(JSON.stringify(taslak)));
  }
  /* Tamamını sil: yazılan, kayıtlar ve fotoğraf yazısı hiç kaydedilmeden silinir */
  async function taslakTumunuSil() {
    const kaydediyor = !!(kayit && kayit.hedef === 'hizli'), okuyor = !!(okuma && okuma.hedef === 'hizli');
    if (!kaydediyor && !okuyor && !(taslak && !bosMu(taslak))) return;
    if (!confirm('Yazı alanındakilerin tamamı kaydedilmeden silinsin mi?')) return;
    if (kayit && kayit.hedef === 'hizli') { kayit.iptal = true; kayitDurdur(); }
    if (okuma && okuma.hedef === 'hizli') { okuma = null; motorlariDurdur(); okumaCiz('hizli', null); }
    const sesler = taslak ? taslak.sesler : [];
    clearTimeout(taslakBekleyen);
    taslak = null; taslakKirli = false;
    yerelSil();
    taslakCiz();
    api.bildir('Silindi: hiçbir şey kaydedilmedi.');
    for (const s of sesler) if (s.cihaz === cihazim()) await sesSil(s.id);
  }
  async function taslakSesSil(s) {
    if (!taslak || !confirm('Bu ses kaydı silinsin mi?')) return;
    taslak.sesler = taslak.sesler.filter((x) => x.id !== s.id);
    taslakKirli = true;
    taslakSesleriCiz();
    await taslakKaydet();
    kaydetDurumu();
    if (s.cihaz === cihazim()) await sesSil(s.id);
  }
  /* Kaydet: not ancak şimdi eşitlenen dosyaya yazılır; listeye küçük bir satır olarak geçer ve paylaşıma hazır olur */
  async function taslakBitir() {
    if (okuma && okuma.hedef === 'hizli') { api.bildir(okuma.tur === 'ses' ? 'Ses yazıya çevriliyor; bitince tekrar dokun.' : 'Fotoğraf okunuyor; bitince tekrar dokun.'); return; }
    if (kayit && kayit.hedef === 'hizli') { const bitis = kayit.bitis; kayitDurdur(); await bitis; }
    if (!taslak || bosMu(taslak) || !api.acik()) return;
    const id = taslak.id, veri = alanlar(taslak);
    const yazma = sira.then(() => api.yaz(veri));
    sira = yazma.catch(() => {});
    try { await yazma; } catch { /* aşağıda denetlenir */ }
    if (!api.acik() || !bul(id)) { api.bildir('Not kaydedilemedi; yazdıkların yazı alanında duruyor.', 6000); return; }
    clearTimeout(taslakBekleyen);
    const tuzel = tuzelMi(taslak);
    taslak = null; taslakKirli = false;
    yerelSil();
    yeniKaydedilen = id;
    ayDurumu.set(ayAnahtari(Date.now()), true); // yeni not görünsün: ayı açılır, süzgeç ona uyar
    if (suz && (suz === 'tuzel') !== tuzel) suz = '';
    taslakCiz();
    ciz();
    $('ny-metin').blur();
    satiraGit(id);
    motorBirak();
    api.bildir('Kaydedildi: yanındaki simgeyle paylaşabilirsin.', 4500);
    setTimeout(() => { if (yeniKaydedilen === id) { yeniKaydedilen = null; ciz(); } }, 6000);
  }


  // ---------------------------------------------------------------- not penceresi
  function notAc(id) {
    if (!api.acik()) return;
    const n = id ? bul(id) : null;
    if (id && !n) return;
    pencereAc(n ? JSON.parse(JSON.stringify(n)) : yeniNot({ yeni: true }));
  }
  function pencereAc(not) {
    if (acik && !$('dlg-not').open) pencereKapandi(); // az önce kapanan pencerenin "kapandı" olayı henüz gelmediyse önce o işlenir
    acik = not;
    ilk = JSON.parse(JSON.stringify(acik));
    kirli = false;
    kilidiAcik = false;
    dil = '';
    $('nt-sil').hidden = !!acik.yeni && !acik.eskiTk;
    $('nt-meta').textContent = acik.yeni ? '' : 'Son değişiklik: ' + new Date(acik.degisme).toLocaleString('tr-TR');
    pencereDoldur(); sesleriCiz(); kayitDurumuCiz(); okumaCiz('pencere', null);
    $('dlg-not').showModal();
    $('dlg-not').scrollTop = 0;
    if (acik.yeni && !acik.eskiTk) $(acik.toplanti ? 'nt-baslik' : 'nt-metin').focus();
  }
  const uzunTarih = (t) => new Date(`${t}T12:00:00`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' });
  function ustYaz() {
    const tp = acik.toplanti, yeni = acik.yeni && !acik.eskiTk;
    $('nt-ust').textContent = tp ? `Toplantı notu · ${uzunTarih(tp.t)}` : yeni ? 'Not Defteri' : `Not Defteri · ${gunAy(zamani(acik))}`;
    $('nt-d-baslik').textContent = tp ? (yeni ? 'Yeni toplantı' : 'Toplantı') : yeni ? 'Yeni not' : 'Not';
  }
  function pencereDoldur() {
    const tp = acik.toplanti;
    $('nt-baslik').value = acik.baslik;
    $('nt-metin').value = acik.metin;
    $('nt-tarih').value = acik.hatirlat ? acik.hatirlat.t : '';
    $('nt-saat').value = acik.hatirlat ? acik.hatirlat.s : '';
    $('nt-hatirlat').hidden = !acik.hatirlat;
    /* toplantı notu: üstte tarih, saat, yer, katılımcılar; yazım dili yazı alanının üstünde */
    $('dlg-not').classList.toggle('toplanti', !!tp);
    for (const id of ['nt-toplanti', 'nt-tp-cipler', 'nt-tp-paylas']) $(id).hidden = !tp;
    $('nt-baslik').placeholder = tp ? 'Toplantının konusu' : 'Başlık (boş bırakılabilir)';
    $('nt-metin').placeholder = tp ? 'Görüşülenleri yaz… “+ Karar” ve “+ Yapılacak” ile bölüm ekle.' : notIpucu;
    $('nt-takvim-ac').querySelector('span').textContent = tp ? 'Takip hatırlatması' : 'Hatırlatma';
    $('nt-tp-tarih').value = tp ? tp.t : '';
    $('nt-tp-saat').value = tp ? tp.s : '';
    $('nt-tp-yer').value = tp ? tp.yer : '';
    $('nt-tp-kim').value = tp ? tp.kim : '';
    sinifGoster('nt-sinif', tuzelMi(acik));
    ustYaz(); bittiCiz(); maddeleriCiz(); sabitCiz(); kilitCiz(); geriAlDurumu(); dilCiz();
  }
  /* yazım dili: "Normal" yazma alanıdır; Düz, Tutanak ve Resmî toplantının o dildeki gönderilecek hâlini gösterir */
  function dilCiz() {
    const tp = !!(acik && acik.toplanti);
    if (!tp) dil = '';
    $('nt-dil').hidden = !tp;
    for (const b of $('nt-dil').querySelectorAll('[data-dil]')) b.setAttribute('aria-checked', String(b.dataset.dil === dil));
    $('dlg-not').classList.toggle('onizleme', !!dil);
    $('nt-onizle').hidden = !dil;
    if (dil) onizleCiz(); else $('nt-onizle-yazi').replaceChildren();
  }
  function onizleCiz() {
    const kutu = $('nt-onizle-yazi');
    kutu.dataset.dil = dil;
    kutu.replaceChildren(...sablonMetni(dil, acik).split('\n').flatMap((s, i) => {
      const kalin = /^\*[^*\n]+\*$/.test(s) || araBaslik(s);
      const parca = kalin ? el('b', '', yildizsiz(s)) : yildizsiz(s);
      return i ? ['\n', parca] : [parca];
    }));
  }
  function dilSec(yeni) {
    if (!acik || !acik.toplanti || yeni === dil) return;
    if (yeni && !paylasHazir()) return;
    api.dokun();
    dil = yeni;
    dilCiz();
    if (!dil && !kilitliMi()) { const a = $('nt-metin'); a.focus(); a.setSelectionRange(a.value.length, a.value.length); } // Normal: yazmaya geçilir
  }
  /* seçili dildeki yazı olduğu gibi gönderilir; düzeltmek istenirse paylaşım penceresi açılır */
  function dilGonder(yol) {
    if (!dil || !paylasHazir()) return;
    api.dokun();
    kaydet();
    gonder(yol, konuAl(acik), sablonMetni(dil, acik));
  }
  /* arşivdeki not kilitli açılır: okunur, kopyalanır, paylaşılır; değiştirmek için kilit açılır */
  const kilitliMi = () => !!(acik && acik.arsiv && !kilidiAcik);
  function kilitCiz() {
    const arsivli = !!(acik && acik.arsiv), k = kilitliMi();
    $('dlg-not').classList.toggle('kilitli', k);
    $('nt-kilit').hidden = !arsivli;
    $('nt-kilit').classList.toggle('acildi', arsivli && !k);
    $('nt-kilit').querySelector('use').setAttribute('href', k ? '#i-kilit' : '#i-kilit-acik');
    $('nt-kilit-ac').hidden = !k;
    $('nt-kilit-yazi').textContent = !arsivli ? '' : k ? `Arşivde · ${tarihYaz(acik.arsiv)}. Değiştirilmesin diye kilitli.` : 'Kilit açık: değişiklikler kaydedilir, not arşivde kalır.';
    for (const id of ['nt-baslik', 'nt-metin', 'nt-tp-yer', 'nt-tp-kim']) $(id).readOnly = k;
    for (const id of ['nt-tp-tarih', 'nt-tp-saat', 'nt-tarih', 'nt-saat', 'nt-bitti']) $(id).disabled = k;
    for (const b of $('nt-sinif').querySelectorAll('button')) b.disabled = k;
    for (const i of $('nt-maddeler').querySelectorAll('input')) { if (i.type === 'checkbox') i.disabled = k; else i.readOnly = k; }
    $('nt-tamam').textContent = k ? 'Kapat' : 'Kaydet';
  }
  function bittiCiz() {
    const b = $('nt-bitti');
    b.classList.toggle('tamam', !!acik.bitti);
    b.classList.toggle('bekler', !acik.bitti);
    b.setAttribute('aria-pressed', String(!!acik.bitti));
    b.querySelector('use').setAttribute('href', acik.bitti ? '#i-check' : '#i-soru');
    b.querySelector('span').textContent = acik.bitti ? 'Tamamlandı' : 'Bekliyor';
    const a = $('nt-aktar'); // işaretlenince yeşile döner; arşivdeki notta görünmez
    a.hidden = !!acik.arsiv;
    a.classList.toggle('hazir', !!acik.bitti);
    a.setAttribute('aria-disabled', String(!acik.bitti));
  }
  /* düzenleme penceresindeki "Aktar": önce kaydedilir, sonra arşive gider ("Geri al" ile döner) */
  async function pencereAktar() {
    if (!acik || acik.arsiv) return;
    if (!acik.bitti) { api.bildir('Önce “Bekliyor” işaretine dokun: yeşile dönünce aktarılır.'); return; }
    if (okuma && okuma.hedef === 'pencere') { api.bildir(okuma.tur === 'ses' ? 'Ses yazıya çevriliyor; bitince tekrar dokun.' : 'Fotoğraf okunuyor; bitince tekrar dokun.'); return; }
    if (kayit && kayit.hedef === 'pencere') { const bitis = kayit.bitis; kayitDurdur(); await bitis; }
    if (!acik || bosMu(acik)) { api.bildir('Boş not aktarılmaz.'); return; }
    const id = acik.id;
    kirli = true;
    await kaydet();
    $('dlg-not').close();
    await arsivle([id]);
  }
  const degistiMi = () => !!(acik && ilk) && GERI_ALANLARI.some((a) => JSON.stringify(acik[a] ?? null) !== JSON.stringify(ilk[a] ?? null));
  function geriAlDurumu() { $('nt-gerial').disabled = !degistiMi(); }
  /* pencere açıldığındaki hâle döner; arada kendiliğinden saklanmış olsa bile eskisi geri yazılır */
  async function geriAl() {
    if (!degistiMi()) return;
    clearTimeout(bekleyen);
    for (const a of GERI_ALANLARI) acik[a] = JSON.parse(JSON.stringify(ilk[a] ?? null));
    pencereDoldur();
    if (ilk.eskiTk && acik.yeni) { // eski takvim kaydı henüz taşınmadı: olduğu gibi kalır
      kirli = false;
      acik.eskiTk = ilk.eskiTk;
    } else if (ilk.yeni && !ilk.eskiTk && bosMu(acik)) { // bu pencerede başlayan not geri alınınca hiç kaydedilmemiş olur
      kirli = false;
      if (!acik.yeni) { acik.yeni = true; $('nt-sil').hidden = true; const id = acik.id; await sira; await api.sil(id); }
    } else { kirli = true; await kaydet(); }
    api.bildir('Değişiklikler geri alındı');
  }
  function degisti() {
    if (!acik || kilitliMi()) return;
    kirli = true;
    clearTimeout(bekleyen);
    bekleyen = setTimeout(kaydet, 1500); // yazarken ara verince kendiliğinden saklanır
    geriAlDurumu();
    if (dil) onizleCiz(); // konu, tarih, yer ya da katılımcı değişince gösterilen yazı da yenilenir
  }
  function kaydet() {
    clearTimeout(bekleyen);
    if (!acik || !kirli || !api.acik() || (acik.yeni && bosMu(acik))) return sira;
    const veri = alanlar(acik);
    const eskiTk = acik.eskiTk; // eski takvim kaydı ilk kayıtta nota taşınır
    delete acik.eskiTk;
    acik.yeni = false;
    kirli = false;
    $('nt-sil').hidden = false;
    sira = sira.then(() => api.yaz(veri))
      .then(() => (eskiTk && window.AnahtarTakvim ? window.AnahtarTakvim.tasindi(eskiTk) : null))
      .catch(() => api.bildir('Not kaydedilemedi.'));
    return sira;
  }
  /* süren fotoğraf okuma ya da ses çevirme durdurulur; motor bellekten çıkar */
  function motorlariDurdur() {
    window.AnahtarOcr.kapat();
    if (window.AnahtarYazi) window.AnahtarYazi.iptal();
  }
  const motorBirak = () => { if (!okuma) window.AnahtarOcr.kapat(); };
  function pencereKapandi() {
    if (kayit && kayit.hedef === 'pencere') kayitDurdur(); // süren kayıt kaybolmaz, saklanır
    if (okuma && okuma.hedef === 'pencere') { const ses = okuma.tur === 'ses'; okuma = null; api.bildir(ses ? 'Yazıya çevirme iptal edildi.' : 'Fotoğraf okuma iptal edildi.'); motorlariDurdur(); }
    else motorBirak(); // okuma motoru bellekten çıkar (yazı alanında okuma sürmüyorsa)
    okumaCiz('pencere', null);
    const toplantiGunu = acik && acik.toplanti && degistiMi() ? acik.toplanti.t : '';
    kaydet();
    acik = null;
    ilk = null;
    kilidiAcik = false;
    dil = '';
    $('dlg-not').classList.remove('onizleme');
    $('nt-onizle').hidden = true;
    sesleriBirak($('nt-sesler'));
    for (const id of ['nt-sesler', 'nt-maddeler', 'nt-onizle-yazi']) $(id).replaceChildren();
    for (const id of ['nt-metin', 'nt-baslik', 'nt-tarih', 'nt-saat', 'nt-tp-tarih', 'nt-tp-saat', 'nt-tp-yer', 'nt-tp-kim']) $(id).value = '';
    if (toplantiGunu && window.AnahtarTakvim) window.AnahtarTakvim.gunuGoster(toplantiGunu); // takvim o güne döner
  }
  /* listeden (hedef verilir) ya da açık düzenleyiciden siler */
  async function notSil(hedef) {
    const n = hedef || acik;
    if (!n || (!hedef && kilitliMi())) return;
    if (!confirm(`“${gorunenBaslik(n)}” ${n.toplanti ? 'toplantı notu ' : ''}silinsin mi?${n.sesler.length ? ' Bu cihazdaki ses kayıtları da silinir.' : ''}`)) return;
    if (!hedef) {
      if (kayit && kayit.hedef === 'pencere') { kayit.iptal = true; kayitDurdur(); }
      clearTimeout(bekleyen);
      kirli = false;
      acik = null;
      $('dlg-not').close();
    }
    await sira;
    if (n.eskiTk && window.AnahtarTakvim) await window.AnahtarTakvim.tasindi(n.eskiTk); // taşınmamış eski takvim kaydı
    else await api.sil(n.id);
    for (const s of n.sesler) if (s.cihaz === cihazim()) await sesSil(s.id);
    api.bildir(n.toplanti ? 'Toplantı notu silindi' : 'Not silindi');
  }
  /* "+ Gündem / + Karar" metne bölüm açar (varsa o bölüme satır ekler); "+ Yapılacak" işaretli listeye madde ekler */
  function bolumEkle(ad) {
    if (!acik || !acik.toplanti || kilitliMi()) return;
    if (ad === 'Yapılacaklar') {
      acik.liste.push({ t: '', ok: false });
      maddeleriCiz(acik.liste.length - 1);
      degisti();
      return;
    }
    const a = $('nt-metin');
    const satirlar = a.value.split('\n');
    const i = satirlar.findIndex((s) => s.trim() === `${ad}:`);
    let konum;
    if (i < 0) {
      const bas = a.value.trimEnd();
      a.value = `${bas}${bas ? '\n\n' : ''}${ad}:\n- `;
      konum = a.value.length;
    } else {
      let j = i + 1;
      while (j < satirlar.length && satirlar[j].trim() && !BOLUM.test(satirlar[j])) j++;
      satirlar.splice(j, 0, '- ');
      a.value = satirlar.join('\n');
      konum = satirlar.slice(0, j + 1).join('\n').length;
    }
    acik.metin = a.value;
    acik.elle = true;
    a.focus();
    a.setSelectionRange(konum, konum);
    degisti();
  }
  /* geçmiş bir saate alınan toplantı için hemen uyarı penceresi açılmaz */
  function toplantiZamani() {
    if (window.AnahtarTakvim) window.AnahtarTakvim.duyuruldu(acik.id, acik.toplanti.t, acik.toplanti.s);
  }
  function sabitCiz() {
    const b = $('nt-sabitle');
    b.classList.toggle('on', acik.sabit);
    b.setAttribute('aria-pressed', String(acik.sabit));
    b.querySelector('span').textContent = acik.sabit ? 'Üstte' : 'Üste sabitle';
  }
  function maddeleriCiz(odak = -1) {
    const ul = $('nt-maddeler');
    ul.replaceChildren(...acik.liste.map((m, i) => {
      const li = el('li', 'nt-madde' + (m.ok ? ' ok' : ''));
      const k = el('input'); k.type = 'checkbox'; k.checked = m.ok; k.setAttribute('aria-label', 'Yapıldı');
      k.addEventListener('change', () => { m.ok = k.checked; li.classList.toggle('ok', m.ok); degisti(); });
      const y = el('input'); y.type = 'text'; y.value = m.t; y.setAttribute('aria-label', 'Madde'); y.setAttribute('enterkeyhint', 'next');
      y.addEventListener('input', () => { m.t = y.value; degisti(); });
      y.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); acik.liste.splice(i + 1, 0, { t: '', ok: false }); maddeleriCiz(i + 1); degisti(); } });
      const x = dugme('nt-madde-sil', 'x', null, () => { acik.liste.splice(i, 1); maddeleriCiz(); degisti(); });
      x.setAttribute('aria-label', 'Maddeyi sil');
      li.append(k, y, x);
      return li;
    }));
    $('nt-liste-alani').hidden = !acik.liste.length;
    $('nt-listeye').querySelector('span').textContent = acik.liste.length ? 'Yazıya çevir' : 'Listeye çevir';
    if (odak >= 0 && ul.children[odak]) ul.children[odak].querySelector('input[type=text]').focus();
  }
  /* satırlar işaretlenebilir listeye, liste yeniden yazıya döner */
  function listeCevir() {
    if (!acik || kilitliMi()) return;
    if (acik.liste.length) {
      const satirlar = maddeler(acik).map((m) => `${m.ok ? '☑' : '☐'} ${m.t.trim()}`);
      acik.metin = [acik.metin.trim(), satirlar.join('\n')].filter(Boolean).join('\n');
      acik.liste = [];
    } else {
      acik.liste = acik.metin.split('\n').map((s) => s.trim()).filter(Boolean)
        .map((s) => ({ t: s.replace(MADDE_ISARETI, ''), ok: /^(☑|\[[xX]\])/.test(s) })).filter((m) => m.t);
      if (!acik.liste.length) acik.liste = [{ t: '', ok: false }];
      acik.metin = '';
    }
    $('nt-metin').value = acik.metin;
    maddeleriCiz(acik.liste.length === 1 && !acik.liste[0].t ? 0 : -1);
    degisti();
  }
  function hatirlatOku() {
    const t = $('nt-tarih').value, s = $('nt-saat').value, eski = acik.hatirlat;
    const ayni = !!eski && eski.t === t && eski.s === s; // zaman değişirse “yapıldı” ve “uyarısı silindi” kalkar
    acik.hatirlat = t ? { t, s, ...(ayni && eski.ok ? { ok: true } : {}), ...(ayni && eski.u ? { u: true } : {}) } : null;
    if (t && !ayni && window.AnahtarTakvim) window.AnahtarTakvim.duyuruldu(acik.id, t, s);
    degisti();
  }
  function takvimDosyasiVer(kimlik, baslik, aciklama, t, s) {
    const dosya = new File([icsYap(kimlik, baslik, aciklama, t, s)], `${dosyaAdi(baslik)}.ics`, { type: 'text/calendar' });
    dosyaVer(dosya, baslik, 'Takvim dosyası indirildi: açınca takvimine eklenir.');
  }
  function takvimeEkle() {
    if (!acik) return;
    const t = $('nt-tarih').value, s = $('nt-saat').value;
    if (!t) { api.bildir('Önce tarih seç.'); $('nt-tarih').focus(); return; }
    hatirlatOku();
    takvimDosyasiVer(acik.id, gorunenBaslik(acik), govde(acik), t, s);
  }

  // ---------------------------------------------------------------- takvim penceresi için (takvim.js)
  const hatirlatmalar = () => (api && api.acik()
    ? notlar().filter((n) => n.hatirlat && TARIH.test(n.hatirlat.t))
      .map((n) => ({ kaynak: 'not', id: n.id, baslik: gorunenBaslik(n), t: n.hatirlat.t, s: n.hatirlat.s, ok: !!n.hatirlat.ok, sessiz: !!n.hatirlat.u }))
    : []);
  /* takvimden: not hatırlatmasının uyarısı silinir ya da hatırlatma tümüyle kalkar (not kalır) */
  function hatirlatDegistir(id, yap) {
    const n = bul(id);
    if (!n || !n.hatirlat) return sira;
    n.hatirlat = yap(n.hatirlat);
    if (acik && acik.id === id) { acik.hatirlat = n.hatirlat ? { ...n.hatirlat } : null; pencereDoldur(); } // açık düzenleyici eski hâli geri yazmasın
    const veri = alanlar(n);
    sira = sira.then(() => api.yaz(veri)).catch(() => api.bildir('Not kaydedilemedi.'));
    return sira;
  }
  const hatirlatSustur = (id) => hatirlatDegistir(id, (h) => ({ ...h, u: true }));
  const hatirlatSil = (id) => hatirlatDegistir(id, () => null);
  const toplantiKayitlari = () => (api && api.acik()
    ? notlar().filter((n) => n.toplanti)
      .map((n) => ({ kaynak: 'not', id: n.id, baslik: gorunenBaslik(n), t: n.toplanti.t, s: n.toplanti.s, ok: n.bitti, toplanti: true, arsiv: n.arsiv, detay: [n.toplanti.yer, govde(n)].filter(Boolean).join('\n').slice(0, 160) }))
    : []);
  /* eski sürümün takvimdeki toplantı kaydı: ilk değişiklikte nota taşınır */
  const eskiKimlik = (r) => `${ON}tk-${String(r.id).replace(/^hb-tk-/, '')}`;
  const eskidenNot = (r) => yeniNot({ id: eskiKimlik(r), baslik: r.baslik, metin: r.detay || '', sinif: 'tuzel', toplanti: { t: r.t, s: r.s || '', yer: '', kim: '' }, elle: true, yeni: true, eskiTk: r.id });
  const toplantiNotu = (r) => (r.kaynak === 'not' ? bul(r.id) : bul(eskiKimlik(r)) || eskidenNot(r));
  /* takvimden: yeni toplantı ({ t }), var olan toplantı notu ({ id }) ya da eski takvim kaydı ({ eski }) */
  function toplantiAc({ t, id, eski }) {
    if (!api || !api.acik()) return;
    if (id) { notAc(id); return; }
    if (eski) {
      if (bul(eskiKimlik(eski))) notAc(eskiKimlik(eski)); else pencereAc(eskidenNot(eski));
      return;
    }
    pencereAc(yeniNot({ sinif: 'tuzel', toplanti: { t, s: '', yer: '', kim: '' }, yeni: true }));
  }
  function toplantiPaylas(r) { const n = api && api.acik() ? toplantiNotu(r) : null; if (n) uretAc(n, false); }
  function toplantiYazisi(r) { const n = api && api.acik() ? toplantiNotu(r) : null; return n ? yildizsiz(sablonMetni('duz', n)) : ''; }
  function hatirlatBitir(id, ok) {
    const n = bul(id);
    if (!n || !n.hatirlat) return sira;
    durumVer(n, !!ok); // takvimde yapıldı işaretlenen notun listedeki işareti de yeşil olur
    if (!ok) n.arsiv = 0; // yeniden bekleyen not arşivden çıkar
    if (acik && acik.id === id) { acik.hatirlat = n.hatirlat; acik.bitti = n.bitti; acik.arsiv = n.arsiv; bittiCiz(); kilitCiz(); geriAlDurumu(); } // açık düzenleyici eski hâli geri yazmasın
    const veri = alanlar(n);
    sira = sira.then(() => api.yaz(veri)).catch(() => api.bildir('Not kaydedilemedi.'));
    return sira;
  }
  /* takvimdeki bir satırdan telefon takvimine ekleme (not hatırlatmasında notun yazısı da gider) */
  function takvimeVer(id, baslik, t, s, metin) {
    const n = bul(id);
    takvimDosyasiVer(id, baslik, n ? govde(n) : metin || '', t, s);
  }

  // ---------------------------------------------------------------- ses: yalnızca bu cihazda, şifreli
  const vtAc = () => new Promise((tamam, hata) => {
    const q = indexedDB.open(VT, 1);
    q.onupgradeneeded = () => q.result.createObjectStore('ses', { keyPath: 'id' });
    q.onsuccess = () => tamam(q.result);
    q.onerror = () => hata(q.error);
  });
  async function islem(kip, fn) {
    const db = await vtAc();
    return new Promise((tamam, hata) => {
      const t = db.transaction('ses', kip);
      const istek = fn(t.objectStore('ses'));
      t.oncomplete = () => { db.close(); tamam(istek && istek.result); };
      t.onerror = t.onabort = () => { db.close(); hata(t.error || new Error('Cihazda yer kalmamış olabilir.')); };
    });
  }
  async function sesYaz(id, notId, blob) {
    const anahtar = await api.cihazAnahtari(true);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, anahtar, await blob.arrayBuffer());
    await islem('readwrite', (d) => d.put({ id, not: notId, iv, ct }));
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  }
  async function sesOku(id, tur) {
    try {
      const k = await islem('readonly', (d) => d.get(id));
      const anahtar = k && api.acik() ? await api.cihazAnahtari(false) : null;
      if (!anahtar) return null;
      return new Blob([await crypto.subtle.decrypt({ name: 'AES-GCM', iv: k.iv }, anahtar, k.ct)], { type: tur || 'audio/mp4' });
    } catch { return null; }
  }
  const sesSil = (id) => { sesBloblari.delete(id); return islem('readwrite', (d) => d.delete(id)).catch(() => {}); };
  async function sesHazirla(s) {
    if (!sesBloblari.has(s.id)) {
      const blob = await sesOku(s.id, s.tur);
      if (blob && api.acik()) sesBloblari.set(s.id, blob);
    }
    return sesBloblari.get(s.id) || null;
  }
  function sesAdresleriniBirak() { for (const a of adresler) URL.revokeObjectURL(a); adresler.clear(); }
  /* yalnızca bir bölümdeki oynatıcıların adreslerini bırakır; ötekiler çalmaya devam eder */
  function sesleriBirak(kutu) {
    for (const a of kutu.querySelectorAll('audio[src^="blob:"]')) { const adres = a.getAttribute('src'); URL.revokeObjectURL(adres); adresler.delete(adres); }
  }
  const cihazim = () => api.cihazKimligi() || '';
  function cihazAdi() {
    const u = navigator.userAgent;
    return /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android telefon' : /Windows/.test(u) ? 'Windows bilgisayar' : /Mac/.test(u) ? 'Mac' : '';
  }
  const uzanti = (tur) => (/mp4|aac|m4a/.test(tur) ? 'm4a' : /ogg/.test(tur) ? 'ogg' : 'webm');
  function sesPaylas(s, n, i) {
    const blob = sesBloblari.get(s.id); // önceden çözülmüş: paylaşım dokunuşla aynı anda açılır (iPhone)
    if (!blob) { api.bildir('Ses hazırlanıyor, bir saniye sonra tekrar dokun.'); sesHazirla(s); return; }
    const baslik = gorunenBaslik(n);
    const dosya = new File([blob], `${dosyaAdi(baslik)} - ses ${i + 1}.${uzanti(s.tur || blob.type)}`, { type: String(s.tur || blob.type).split(';')[0] });
    dosyaVer(dosya, baslik, 'Ses dosyası İndirilenler klasöründe: sohbete ya da e-postaya sürükle.');
  }
  async function sesKaydiSil(s) {
    if (!acik || kilitliMi() || !confirm('Bu ses kaydı silinsin mi?')) return;
    acik.sesler = acik.sesler.filter((x) => x.id !== s.id);
    kirli = true;
    sesleriCiz();
    await kaydet();
    if (s.cihaz === cihazim()) await sesSil(s.id);
  }
  function sesSatiri(s, i, n, silFn, cevirFn) {
    const li = el('li', 'nt-ses-satir');
    const bilgi = el('div', 'nt-ses-bilgi');
    bilgi.append(el('b', '', `Kayıt ${i + 1} · ${sureYaz(s.sure || 0)}`), el('small', '', `${kisaTarih(s.tarih)} · ${boyutYaz(s.boyut || 0)}`));
    li.appendChild(bilgi);
    let sil = null;
    if (silFn) {
      sil = dugme('nt-madde-sil', 'x', null, silFn);
      sil.setAttribute('aria-label', `Kayıt ${i + 1} sil`);
      li.appendChild(sil);
    }
    if (s.cihaz !== cihazim()) {
      bilgi.appendChild(el('small', 'nt-baska', `Bu kayıt ${CIHAZ_EKI[s.cihazAdi] || 'başka bir cihazda'} duruyor; dinlemek ya da göndermek için o cihazı kullan.`));
      return li;
    }
    const oynat = el('audio');
    oynat.controls = true;
    oynat.preload = 'metadata';
    const paylas = dugme('nt-k', 'share', 'Paylaş', () => sesPaylas(s, n, i));
    paylas.disabled = true;
    li.insertBefore(paylas, sil);
    li.appendChild(oynat);
    let cevir = null;
    if (cevirFn && window.AnahtarYazi) {
      cevir = dugme('nt-k nt-yaziya', 'yaziya', s.yazildi ? 'Tekrar yazıya çevir' : 'Yazıya çevir', cevirFn);
      cevir.disabled = true;
      li.appendChild(cevir);
    }
    sesHazirla(s).then((blob) => {
      if (!li.isConnected) return;
      if (!blob) { oynat.remove(); paylas.remove(); if (cevir) cevir.remove(); bilgi.appendChild(el('small', 'nt-baska', 'Kayıt bu cihazda bulunamadı.')); return; }
      const adres = URL.createObjectURL(blob);
      adresler.add(adres);
      oynat.src = adres;
      paylas.disabled = false;
      if (cevir) cevir.disabled = false;
    });
    return li;
  }
  function sesleriCiz() {
    sesleriBirak($('nt-sesler'));
    const n = acik;
    $('nt-sesler').replaceChildren(...n.sesler.map((s, i) => sesSatiri(s, i, n, () => sesKaydiSil(s), () => sesiCevir('pencere', s.id))));
  }

  // ---------------------------------------------------------------- ses kaydını yazıya çevirme (cihazda; yazi.js)
  const CEVIRME_HATALARI = {
    ses: 'Bu ses kaydı açılamadı.',
    indirme: 'Çevirme motoru indirilemedi. İnternet açıkken tekrar dene.',
    motor: 'Çevirme motoru bu cihazda çalışmadı.',
    sure: 'Çevirme çok uzun sürdü. Daha kısa bir kayıtla dene.',
    mesgul: 'Önce süren çevirmenin bitmesini bekle.',
  };
  const ASAMALAR = { indirme: 'Çevirme motoru indiriliyor (yalnız ilk sefer)…', hazirlik: 'Hazırlanıyor… (ilk seferde biraz sürer)', cevirme: 'Ses yazıya çevriliyor…' };
  async function sesiCevir(hedef, sesId) {
    if (hedef === 'pencere' && kilitliMi()) return;
    if (okuma) { api.bildir('Önce süren işin bitmesini bekle.'); return; }
    if (kayit && kayit.hedef === hedef) { api.bildir('Önce ses kaydını durdur.'); return; }
    const n = hedef === 'hizli' ? taslak : acik;
    const s = n && n.sesler.find((x) => x.id === sesId);
    if (!s) return;
    if (s.yazildi && !confirm('Bu kayıt daha önce yazıya çevrildi. Yazısı nota tekrar eklensin mi?')) return;
    if (!(await window.AnahtarYazi.indirildiMi()) && !confirm('Yazıya çevirme için bir kez yaklaşık 90 MB indirilecek (Wi-Fi’deyken yapmanız iyi olur). Ses kaydınız cihazdan çıkmaz. Devam edilsin mi?')) return;
    const blob = await sesHazirla(s);
    const hala = () => (hedef === 'hizli' ? taslak === n : acik === n);
    if (!hala()) return;
    if (!blob) { api.bildir('Kayıt bu cihazda bulunamadı.'); return; }
    if (okuma) { api.bildir('Önce süren işin bitmesini bekle.'); return; }
    const bu = { hedef, tur: 'ses' };
    okuma = bu;
    okumaCiz(hedef, ASAMALAR.hazirlik);
    kaydetDurumu();
    let metin = '';
    try {
      metin = await window.AnahtarYazi.cevir(blob, (asama, yuzde) => {
        if (okuma !== bu) return;
        api.dokun(); // çevirme sürerken uygulama kendiliğinden kilitlenmez
        okumaCiz(hedef, ASAMALAR[asama] || ASAMALAR.hazirlik, yuzde);
      });
      if (okuma !== bu || !hala()) return;
    } catch (e) {
      if (okuma === bu && e.message !== 'iptal') api.bildir(CEVIRME_HATALARI[e.message] || 'Ses yazıya çevrilemedi.', 8000);
      return;
    } finally {
      if (okuma === bu) { okuma = null; okumaCiz(hedef, null); kaydetDurumu(); }
    }
    if (!metin) { api.bildir('Kayıtta anlaşılır bir konuşma bulunamadı.', 7000); return; }
    n.metin = [n.metin.trim(), metin].filter(Boolean).join('\n\n');
    n.elle = true;
    n.sesler = n.sesler.map((x) => (x.id === sesId ? { ...x, yazildi: true } : x));
    if (hedef === 'hizli') {
      $('ny-metin').value = n.metin;
      alanBoyu();
      taslakSesleriCiz();
      taslakDegisti();
    } else {
      $('nt-metin').value = n.metin;
      sesleriCiz();
      degisti();
      await kaydet();
    }
    api.bildir('Yazı nota eklendi: isimleri ve rakamları kontrol et.', 7000);
    $(hedef === 'hizli' ? 'ny-kutu' : 'nt-metin').scrollIntoView({ block: 'nearest' });
  }
  /* kayıt ya yazı alanında ('hizli') ya da düzenleme penceresinde ('pencere') sürer */
  function kayitDurumuCiz() {
    const hedef = kayit ? kayit.hedef : null;
    $('nt-kayit-durum').hidden = hedef !== 'pencere';
    $('nt-ses-kaydet').hidden = hedef === 'pencere';
    $('ny-kayit-durum').hidden = hedef !== 'hizli';
    const b = $('nt-ses-btn');
    b.classList.toggle('kaydediyor', hedef === 'hizli');
    b.setAttribute('aria-pressed', String(hedef === 'hizli'));
    b.querySelector('span').textContent = hedef === 'hizli' ? 'Durdur' : 'Ses';
    kaydetDurumu();
  }
  async function kayitBaslat(hedef) {
    if (izinBekleniyor) return;
    if (kayit) { if (kayit.hedef !== hedef) api.bildir('Önce süren ses kaydını durdur.'); return; }
    if (hedef === 'pencere' && (!acik || kilitliMi())) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder !== 'function') { api.bildir('Bu cihazda ses kaydı desteklenmiyor.', 5000); return; }
    const n = hedef === 'hizli' ? taslakAl() : acik;
    const hala = () => (hedef === 'hizli' ? taslak === n : acik === n);
    let akis;
    izinBekleniyor = true;
    $('nt-ses-kaydet').disabled = true;
    try {
      akis = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      api.bildir(e && e.name === 'NotAllowedError' ? 'Mikrofon izni verilmedi. Telefon ya da tarayıcı ayarlarından mikrofona izin ver.' : 'Mikrofon açılamadı.', 7000);
      return;
    } finally {
      izinBekleniyor = false;
      $('nt-ses-kaydet').disabled = false;
    }
    const birak = () => akis.getTracks().forEach((t) => t.stop());
    if (!hala() || !api.acik()) { birak(); return; }
    /* iPhone ile de paylaşılabilsin diye önce MP4 denenir */
    const tur = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported(t)) || '';
    let r;
    try { r = new MediaRecorder(akis, tur ? { mimeType: tur, audioBitsPerSecond: 48000 } : { audioBitsPerSecond: 48000 }); }
    catch { birak(); api.bildir('Ses kaydı başlatılamadı.'); return; }
    const k = { r, akis, not: n, hedef, parcalar: [], baslangic: Date.now(), zaman: 0, iptal: false };
    k.bitis = new Promise((coz) => { k.coz = coz; }); // ses saklanınca tamamlanır (Kaydet bunu bekler)
    r.addEventListener('dataavailable', (ev) => { if (ev.data && ev.data.size) k.parcalar.push(ev.data); });
    r.addEventListener('stop', () => { kayitBitti(k).finally(() => k.coz()); });
    r.addEventListener('error', () => api.bildir('Ses kaydında hata oldu.'));
    kayit = k;
    r.start(1000); // parça parça alınır: kesilirse o ana kadarki ses kalır
    k.zaman = setInterval(() => kayitSuresi(k), 500);
    kayitSuresi(k);
    kayitDurumuCiz();
  }
  function kayitSuresi(k) {
    const s = Math.floor((Date.now() - k.baslangic) / 1000);
    $(k.hedef === 'hizli' ? 'ny-sure' : 'nt-sure').textContent = sureYaz(s);
    api.dokun(); // kayıt sürerken uygulama kendiliğinden kilitlenmez
    if (s >= EN_UZUN) kayitDurdur();
  }
  function kayitDurdur() { const k = kayit; if (k && k.r.state !== 'inactive') k.r.stop(); }
  async function kayitBitti(k) {
    clearInterval(k.zaman);
    k.akis.getTracks().forEach((t) => t.stop());
    if (kayit === k) kayit = null;
    kayitDurumuCiz();
    if (k.iptal || !api.acik()) return;
    const sure = Math.max(1, Math.round((Date.now() - k.baslangic) / 1000));
    const blob = new Blob(k.parcalar, { type: k.r.mimeType || 'audio/mp4' });
    if (!blob.size) { api.bildir('Ses alınamadı, tekrar dene.'); return; }
    const meta = { id: crypto.randomUUID(), sure, boyut: blob.size, tur: blob.type, tarih: Date.now() };
    try { await sesYaz(meta.id, k.not.id, blob); } catch { api.bildir('Ses kaydedilemedi: cihazda yer kalmamış olabilir.', 6000); return; }
    meta.cihaz = cihazim();
    meta.cihazAdi = cihazAdi();
    sesBloblari.set(meta.id, blob);
    k.not.sesler = [...k.not.sesler, meta];
    if (k.hedef === 'pencere' && acik === k.not) { kirli = true; sesleriCiz(); await kaydet(); }
    else if (k.hedef === 'hizli' && taslak === k.not) {
      taslakKirli = true;
      taslakSesleriCiz();
      await taslakKaydet();
      kaydetDurumu();
      api.bildir('Ses eklendi. İstersen “Yazıya çevir”e dokun; Kaydet deyince listeye geçer.', 5000);
      return;
    } else { const veri = alanlar(k.not); sira = sira.then(() => api.yaz(veri)).catch(() => {}); await sira; }
    api.bildir('Ses kaydı saklandı');
  }

  // ---------------------------------------------------------------- fotoğraftan yazı (cihazda okunur, fotoğraf saklanmaz)
  const OKUMA_HATALARI = {
    resim: 'Bu görüntü açılamadı. JPG ya da PNG bir fotoğraf dene.',
    motor: 'Okuma motoru yüklenemedi. İnternet açıkken tekrar dene.',
    sure: 'Okuma çok uzun sürdü. Daha net ya da daha küçük bir fotoğraf dene.',
  };
  /* okuma ya yazı alanında ('hizli') ya da düzenleme penceresinde ('pencere') gösterilir */
  const OKUMA_YUZU = {
    pencere: { kutu: 'nt-okuma', yazi: 'nt-okuma-yazi', cubuk: 'nt-okuma-cubuk', dugme: 'nt-foto-ekle' },
    hizli: { kutu: 'ny-okuma', yazi: 'ny-okuma-yazi', cubuk: 'ny-okuma-cubuk', dugme: 'nt-foto-btn' },
  };
  function okumaCiz(hedef, yazi, yuzde) {
    const y = OKUMA_YUZU[hedef];
    $(y.kutu).hidden = !yazi;
    $(y.dugme).disabled = !!yazi;
    if (!yazi) return;
    $(y.yazi).textContent = yuzde == null ? yazi : `${yazi} %${yuzde}`;
    const cubuk = $(y.cubuk);
    if (yuzde == null) cubuk.removeAttribute('value'); else cubuk.value = yuzde;
  }
  /* Foto: önce küçük simgelerle "kamera mı, ekran görüntüsü mü?" sorulur (foto.js) */
  function fotoSec(hedef) {
    if (okuma) { api.bildir('Önce süren işin bitmesini bekle.'); return; }
    window.AnahtarFoto.sec({ coklu: true, bildir: api.bildir, secildi: (dosyalar) => { if (api.acik()) fotoOku(dosyalar, hedef); } });
  }
  async function fotoOku(dosyalar, hedef) {
    const resimler = dosyalar.filter((f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic|heif|bmp|gif)$/i.test(f.name));
    if (!resimler.length || (hedef === 'pencere' && (!acik || kilitliMi()))) return;
    if (okuma) { api.bildir('Önce süren işin bitmesini bekle.'); return; }
    const n = hedef === 'hizli' ? taslakAl() : acik;
    const hala = () => (hedef === 'hizli' ? taslak === n : acik === n);
    const bu = { hedef, tur: 'foto' };
    okuma = bu;
    kaydetDurumu();
    const metinler = [];
    let eksik = false; // net okunamadığı için atlanan yer oldu mu
    try {
      for (let i = 0; i < resimler.length; i++) {
        const on = resimler.length > 1 ? `${i + 1}/${resimler.length} · ` : '';
        okumaCiz(hedef, `${on}Okuma hazırlanıyor… (ilk seferde biraz sürer)`);
        const sonuc = await window.AnahtarOcr.oku(resimler[i], (m) => {
          if (okuma !== bu) return;
          api.dokun(); // okuma sürerken uygulama kendiliğinden kilitlenmez
          if (m.status === 'recognizing text') okumaCiz(hedef, `${on}Yazı okunuyor…`, Math.round(m.progress * 100));
        });
        if (okuma !== bu || !hala()) return;
        if (sonuc.metin) metinler.push(sonuc.metin);
        eksik = eksik || sonuc.eksik || !sonuc.metin;
      }
    } catch (e) {
      if (okuma === bu && e.message !== 'iptal') api.bildir(OKUMA_HATALARI[e.message] || 'Yazı okunamadı. Tekrar dene.', 7000);
      return;
    } finally {
      if (okuma === bu) { okuma = null; okumaCiz(hedef, null); kaydetDurumu(); }
    }
    if (!hala()) return;
    if (!metinler.length) { api.bildir('Net okunabilen yazı bulunamadı; nota bir şey eklenmedi. Yazıyı düz, yakından ve aydınlıkta çekmeyi dene.', 8000); return; }
    n.metin = [n.metin.trim(), ...metinler].filter(Boolean).join('\n\n');
    n.foto = true;
    if (hedef === 'hizli') {
      $('ny-metin').value = n.metin;
      alanBoyu();
      taslakDegisti();
      await taslakKaydet();
    } else {
      $('nt-metin').value = n.metin;
      degisti();
      await kaydet();
    }
    api.bildir(eksik ? 'Yalnız net okunan yazı eklendi; okunamayan yerler atlandı (…). Kontrol et.' : 'Yazı eklendi: rakamları ve isimleri kontrol et.', 7000);
    $(hedef === 'hizli' ? 'ny-kutu' : 'nt-metin').scrollIntoView({ block: 'nearest' });
  }

  // ---------------------------------------------------------------- üretim: şablonlar, mesaj, e-posta, PDF
  /* toplantı notunun yazısı "Gündem:", "Kararlar:", "Yapılacaklar:" başlıklarına göre bölünür; işaretli maddeler Yapılacaklar'a girer */
  function toplantiBolumleri(n) {
    const b = { gundem: [], gorusme: [], karar: [], yapilacak: [] };
    let hedef = 'gorusme';
    for (const satir of n.metin.split('\n')) {
      const m = BOLUM.exec(satir);
      if (m) { const ad = m[1].toLocaleLowerCase('tr'); hedef = ad.startsWith('g') ? 'gundem' : ad.startsWith('k') ? 'karar' : 'yapilacak'; continue; }
      if (satir.trim() && satir.trim() !== '-') b[hedef].push(satir.trimEnd());
    }
    for (const m of maddeler(n)) b.yapilacak.push(`${m.ok ? '☑' : '☐'} ${m.t.trim()}`);
    return b;
  }
  /* eklenip içi boş bırakılan "Gündem: -" gibi bölümler gönderilen yazıya girmez */
  function bosBolumsuz(metin) {
    const s = metin.split('\n'), dolu = (x) => !!x.trim() && x.trim() !== '-';
    const out = [];
    for (let i = 0; i < s.length; i++) {
      if (BOLUM.test(s[i])) {
        let j = i + 1;
        while (j < s.length && !dolu(s[j])) j++;
        if (j >= s.length || BOLUM.test(s[j])) { i = j - 1; continue; }
      }
      if (s[i].trim() !== '-') out.push(s[i]);
    }
    return out.join('\n');
  }
  /* toplantı notu: tutanak, resmî yazı ya da düz not */
  function toplantiMetni(tur, n) {
    const tp = n.toplanti, konu = konuAl(n);
    const zaman = `${tarihYaz(`${tp.t}T12:00:00`)}${tp.s ? ' ' + tp.s : ''}`;
    const kim = tp.kim.trim().replace(/\s*\n\s*/g, ', ');
    const kunye = [`Tarih: ${zaman}`, tp.yer.trim() ? `Yer: ${tp.yer.trim()}` : '', kim ? `Katılımcılar: ${kim}` : ''].filter(Boolean);
    if (tur === 'duz') return [`*${konu}*`, '', ...kunye, '', govde({ ...n, metin: bosBolumsuz(n.metin) })].join('\n').replace(/\n{3,}/g, '\n\n').trim();
    const b = toplantiBolumleri(n);
    const bolum = (ad, satirlar) => (satirlar.length ? ['', `${ad}:`, ...satirlar] : []);
    const icerik = [...bolum('Gündem', b.gundem), ...bolum('Görüşülenler', b.gorusme), ...bolum('Kararlar', b.karar), ...bolum('Yapılacaklar', b.yapilacak)];
    const p = tur === 'resmi'
      ? [`Tarih: ${tarihYaz(Date.now())}`, `Konu: ${konu}`, '', 'Sayın İlgili,', '', 'Aşağıda bilgileri verilen toplantıya ilişkin notlar şöyledir.', '', `Toplantı ${kunye[0].replace('Tarih:', 'tarihi:')}`, ...kunye.slice(1), ...icerik, '', 'Bilgilerinize sunarım.', 'Saygılarımla,']
      : ['TOPLANTI TUTANAĞI', '', ...kunye, `Konu: ${konu}`, ...icerik];
    return p.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  /* gönderilen yazıda yalnızca notun bilgisi vardır: altına imza ya da kartvizit eklenmez */
  function sablonMetni(tur, n) {
    if (n.toplanti && tur !== 'talep' && tur !== 'normal') return toplantiMetni(tur, n);
    const konu = konuAl(n), bugun = tarihYaz(Date.now());
    const liste = maddeler(n);
    const satirlar = n.metin.trim() ? n.metin.trim().split('\n') : [];
    const isaretli = liste.map((m) => `${m.ok ? '☑' : '☐'} ${m.t.trim()}`);
    const noktali = [...satirlar.map((s) => s.trim()).filter(Boolean), ...liste.map((m) => m.t.trim())].map((s) => '- ' + s.replace(MADDE_ISARETI, ''));
    let p;
    if (tur === 'tutanak') {
      p = ['TOPLANTI TUTANAĞI', '', `Tarih: ${bugun}`, `Konu: ${konu}`, 'Katılımcılar: ', '', 'Görüşülenler:', ...(satirlar.length ? satirlar : ['- ']),
        '', 'Kararlar:', '- ', '', 'Yapılacaklar:', ...(isaretli.length ? isaretli : ['☐ '])];
    } else if (tur === 'resmi') {
      p = [`Tarih: ${bugun}`, `Konu: ${konu}`, '', 'Sayın İlgili,', '', ...satirlar, ...(liste.length ? ['', ...liste.map((m) => '- ' + m.t.trim())] : []),
        '', 'Bilgilerinize sunarım.', 'Saygılarımla,'];
    } else if (tur === 'talep') {
      p = ['Merhaba,', '', n.baslik.trim() ? `“${konu}” konusunda aşağıdaki bilgileri paylaşabilir misiniz?` : 'Aşağıdaki bilgileri paylaşabilir misiniz?', '',
        ...(noktali.length ? noktali : ['- ']), '', 'Teşekkür ederim, iyi çalışmalar.'];
    } else {
      const yazi = govde(n.toplanti ? { ...n, metin: bosBolumsuz(n.metin) } : n);
      const ust = n.baslik.trim() ? `*${n.baslik.trim()}*` : yazi ? '' : konu; // yazısız sesli notta üstte notun adı
      p = [...(ust ? [ust, ''] : []), yazi];
    }
    return p.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  /* büyük harfli başlıklar ve “Kararlar:” gibi ara başlıklar PDF'te ve yazım dili görünümünde kalın yazılır */
  const araBaslik = (satir) => /^(?=.*[A-ZÇĞİÖŞÜ])[^a-zçğıöşü]{4,}$/.test(satir.trim()) || /^[^:]{2,30}:\s*$/.test(satir.trim());

  const SAYFA_G = 1080, SAYFA_Y = 1528, KENAR = 84;
  const YAZI = '"Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif';
  function satirlaraBol(c, metin, genislik) {
    const out = [];
    let satir = '';
    for (let kelime of metin.split(/ +/)) {
      const dene = satir ? `${satir} ${kelime}` : kelime;
      if (c.measureText(dene).width <= genislik) { satir = dene; continue; }
      if (satir) out.push(satir);
      while (c.measureText(kelime).width > genislik) {
        let n = kelime.length - 1;
        while (n > 1 && c.measureText(kelime.slice(0, n)).width > genislik) n--;
        out.push(kelime.slice(0, n));
        kelime = kelime.slice(n);
      }
      satir = kelime;
    }
    out.push(satir);
    return out;
  }
  /* antetli A4 sayfalar: yazının yeri saklanır, pdf.js kopyalanabilir PDF üretir */
  function sayfalar(konu, metin) {
    const out = [];
    let c, y;
    const yeniSayfa = () => {
      const t = document.createElement('canvas');
      t.width = SAYFA_G; t.height = SAYFA_Y;
      c = t.getContext('2d');
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, SAYFA_G, SAYFA_Y);
      t.yazilar = [];
      out.push(t);
      y = 110;
    };
    const yaz = (s, x, yy, boy, kalin, renk) => {
      c.font = `${kalin} ${boy}px ${YAZI}`; c.fillStyle = renk; c.textBaseline = 'alphabetic';
      c.fillText(s, x, yy);
      if (s.trim()) out[out.length - 1].yazilar.push({ metin: s, x, y: yy, boy, w: c.measureText(s).width });
    };
    yeniSayfa();
    c.font = `700 44px ${YAZI}`;
    const baslik = satirlaraBol(c, konu, SAYFA_G - 2 * KENAR).slice(0, 3);
    const bant = 92 + baslik.length * 56 + 34;
    c.fillStyle = '#232349'; c.fillRect(0, 0, SAYFA_G, bant);
    c.fillStyle = '#f2af44'; c.fillRect(0, bant, SAYFA_G, 9);
    baslik.forEach((s, i) => yaz(s, KENAR, 100 + i * 56, 44, 700, '#ffffff'));
    yaz(tarihYaz(Date.now()), KENAR, 100 + baslik.length * 56 - 4, 25, 600, '#f6d9a4');
    y = bant + 86;
    const satirlar = yildizsiz(metin).split('\n');
    if (satirlar.length && satirlar[0].trim() === konu.trim()) satirlar.splice(0, satirlar[1] === '' ? 2 : 1); // başlık zaten üstte
    for (const ham of satirlar) {
      if (!ham.trim()) { y += 22; continue; }
      const kutu = /^([☐☑]) ?/.exec(ham), nokta = /^- /.test(ham);
      const kalin = !kutu && !nokta && araBaslik(ham) ? 700 : 400;
      const ic = kutu || nokta ? 48 : 0;
      const yaziRengi = kalin === 700 ? '#232349' : '#26242e';
      c.font = `${kalin} 30px ${YAZI}`;
      const parcalar = satirlaraBol(c, ham.replace(kutu ? kutu[0] : nokta ? '- ' : '', ''), SAYFA_G - 2 * KENAR - ic);
      parcalar.forEach((s, i) => {
        if (y > SAYFA_Y - 120) yeniSayfa();
        if (!i && kutu) {
          c.strokeStyle = '#232349'; c.lineWidth = 3; c.strokeRect(KENAR, y - 25, 26, 26);
          if (kutu[1] === '☑') { c.beginPath(); c.moveTo(KENAR + 5, y - 12); c.lineTo(KENAR + 11, y - 5); c.lineTo(KENAR + 22, y - 20); c.stroke(); }
          out[out.length - 1].yazilar.push({ metin: kutu[1], x: KENAR, y, boy: 30, w: 26 });
        }
        if (!i && nokta) { c.beginPath(); c.arc(KENAR + 12, y - 10, 5, 0, Math.PI * 2); c.fillStyle = '#d98a1f'; c.fill(); }
        yaz(s, KENAR + ic, y, 30, kalin, yaziRengi);
        y += 46;
      });
    }
    if (out.length > 1) out.forEach((t, i) => { c = t.getContext('2d'); c.font = `600 22px ${YAZI}`; c.fillStyle = '#8c8798'; c.textAlign = 'center'; c.fillText(`${i + 1} / ${out.length}`, SAYFA_G / 2, SAYFA_Y - 50); c.textAlign = 'left'; });
    return out;
  }
  function dosyaVer(dosya, konu, indiNotu) {
    let paylasilir = false;
    try { paylasilir = dokunmatik() && typeof navigator.share === 'function' && !!navigator.canShare && navigator.canShare({ files: [dosya] }); } catch { /* yok say */ }
    if (!paylasilir) { window.AnahtarPost.indir(dosya); api.bildir(indiNotu, 6000); return; }
    navigator.share({ files: [dosya], title: konu }).catch((e) => { if (!e || e.name !== 'AbortError') api.bildir('Paylaşım açılamadı.'); });
  }
  function gonder(yol, konu, metin) {
    if (!metin.trim()) { api.bildir('Gönderilecek yazı yok.'); return; }
    if (yol === 'kopyala') { api.paketKopyala(yildizsiz(metin), 'Yazı'); return; }
    if (yol === 'pdf') {
      let dosya;
      try { dosya = window.AnahtarPdf.dosya(sayfalar(konu, metin), konu); } catch { api.bildir('PDF hazırlanamadı.'); return; }
      dosyaVer(dosya, konu, 'PDF İndirilenler klasöründe.');
      return;
    }
    window.AnahtarHizli.metinGonder(yol, konu, metin);
  }
  function sablonCiz() {
    $('ur-sablon').replaceChildren(...sablonlar(uret.not).map(([v, ad]) => {
      const b = dugme(`nt-cip${uret.sablon === v ? ' on' : ''}`, null, ad, () => { uret.sablon = v; sablonCiz(); uretMetniYaz(); });
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(uret.sablon === v));
      b.dataset.v = v;
      return b;
    }));
  }
  function uretMetniYaz() {
    $('ur-metin').value = sablonMetni(uret.sablon, uret.not);
  }
  /* hedef: notun kimliği ya da notun kendisi (açık düzenleyici, takvimdeki eski kayıt) */
  function uretAc(hedef, sesOne, sablon) {
    const n = typeof hedef === 'string' ? bul(hedef) : hedef;
    if (!n) return;
    uret = { not: n, sablon: sablon || (n.toplanti ? 'tutanak' : 'duz') };
    $('ur-baslik').textContent = gorunenBaslik(n);
    sablonCiz();
    uretMetniYaz();
    const buradaki = n.sesler.map((s, i) => [s, i]).filter(([s]) => s.cihaz === cihazim());
    $('ur-sesler').replaceChildren(...buradaki.map(([s, i]) => {
      const b = dugme('btn nt-ur-ses', 'mic', `Kayıt ${i + 1} · ${sureYaz(s.sure || 0)} · gönder`, () => sesPaylas(s, n, i));
      b.disabled = true;
      sesHazirla(s).then((blob) => { b.disabled = !blob; });
      return b;
    }));
    $('ur-ses-alani').hidden = !n.sesler.length;
    $('ur-ses-not').textContent = buradaki.length < n.sesler.length ? 'Bazı kayıtlar başka bir cihazda duruyor.' : '';
    $('dlg-uret').showModal();
    $('dlg-uret').scrollTop = 0;
    if (sesOne) $('ur-ses-alani').scrollIntoView({ block: 'center' });
  }
  async function sakla() {
    if (!uret) return;
    const metin = $('ur-metin').value.trim();
    if (!metin) return;
    const ad = sablonlar(uret.not).find(([v]) => v === uret.sablon)[1];
    const yeni = yeniNot({ baslik: `${gorunenBaslik(uret.not)} · ${ad}`.slice(0, 80), sinif: uret.not.sinif || '', metin: yildizsiz(metin), elle: true });
    await api.yaz(alanlar(yeni));
    $('dlg-uret').close();
    api.bildir('Yeni not olarak saklandı');
  }

  /* başka bölümden (ör. personel kartı) not olarak saklama */
  async function ekle({ baslik, metin, sinif }) {
    if (!api || !api.acik()) return;
    await api.yaz(alanlar(yeniNot({ baslik: String(baslik || '').slice(0, 80), sinif: sinif || '', metin: String(metin || ''), elle: true })));
  }

  function paylasHazir() {
    if (!acik) return false;
    if (kayit && kayit.hedef === 'pencere') { api.bildir('Önce ses kaydını durdur.'); return false; }
    if (okuma && okuma.hedef === 'pencere') { api.bildir(okuma.tur === 'ses' ? 'Ses yazıya çevriliyor; bitince tekrar dokun.' : 'Fotoğraf okunuyor; bitince tekrar dokun.'); return false; }
    if (bosMu(acik)) { api.bildir(acik.toplanti ? 'Önce toplantının konusunu ya da notunu yaz.' : 'Önce bir şeyler yaz ya da ses kaydet.'); return false; }
    return true;
  }
  /* toplantı ekranında paylaşım üstte açılır; kapanınca toplantı notu yerinde durur */
  function pencereyiPaylas(sablon) {
    if (!paylasHazir()) return;
    kaydet();
    uretAc(JSON.parse(JSON.stringify(acik)), false, sablon);
  }

  // ---------------------------------------------------------------- bağlantı
  function temizle() {
    if (taslak && taslakKirli) taslakKaydet(); // son yazılanlar da cihazda saklanır
    if (kayit) { kayit.iptal = true; clearInterval(kayit.zaman); kayitDurdur(); kayit = null; }
    okuma = null;
    window.AnahtarOcr.kapat();
    if (window.AnahtarYazi) window.AnahtarYazi.kapat();
    okumaCiz('pencere', null);
    okumaCiz('hizli', null);
    clearTimeout(bekleyen);
    clearTimeout(taslakBekleyen);
    acik = null; ilk = null; uret = null; kirli = false; dil = '';
    $('dlg-not').classList.remove('onizleme');
    $('nt-onizle').hidden = true;
    taslak = null; taslakKirli = false; yeniKaydedilen = null;
    suz = ''; ayDurumu.clear(); arsivde = false; secim = null; gorunenler = []; kilidiAcik = false;
    seritKapat();
    $('nt-secbar').hidden = true;
    $('panel-notlar').classList.remove('arsivde', 'secimde');
    taslakAnahtari = null; taslakYuklendi = false;
    sesBloblari.clear();
    sesAdresleriniBirak();
    for (const id of ['nt-liste', 'nt-maddeler', 'nt-sesler', 'ny-sesler', 'ur-sesler', 'ur-sablon', 'nt-onizle-yazi']) $(id).replaceChildren();
    for (const id of ['nt-ara', 'nt-baslik', 'nt-metin', 'ny-metin', 'nt-tarih', 'nt-saat', 'ur-metin', 'nt-tp-tarih', 'nt-tp-saat', 'nt-tp-yer', 'nt-tp-kim']) $(id).value = '';
    for (const id of ['nt-serit-yazi', 'nt-kilit-yazi']) $(id).textContent = '';
    $('ny-metin').style.height = '';
    kayitDurumuCiz();
  }
  /* bilgisayarda ekran alıntısı Ctrl+V ile: yalnızca resim yapıştırılınca okunur (Excel gibi yazıyla birlikte gelen resim okunmaz) */
  function yapistirilan(ev, hedef) {
    if (hedef === 'pencere' && kilitliMi()) return;
    const pano = ev.clipboardData;
    if (!pano || pano.getData('text/plain')) return;
    const resimler = [...pano.files].filter((f) => f.type.startsWith('image/'));
    if (!resimler.length) return;
    ev.preventDefault();
    fotoOku(resimler, hedef);
  }
  function baslat(verilen) {
    if (api) return; // yalnızca uygulama bir kez bağlar
    api = verilen;
    notIpucu = $('nt-metin').placeholder;
    /* üstteki üç düğme: hepsi hemen alttaki yazı alanına ekler */
    $('nt-yazi-btn').addEventListener('click', () => { $('ny-metin').focus(); $('ny-kutu').scrollIntoView({ block: 'nearest' }); });
    $('nt-ses-btn').addEventListener('click', () => { if (kayit && kayit.hedef === 'hizli') kayitDurdur(); else kayitBaslat('hizli'); });
    $('nt-foto-btn').addEventListener('click', () => fotoSec('hizli'));
    $('nt-foto-ekle').addEventListener('click', () => fotoSec('pencere'));
    $('ny-metin').addEventListener('input', () => {
      const v = $('ny-metin').value;
      if (!taslak && !v) return;
      const t = taslakAl();
      t.metin = v;
      if (v.trim() && !t.foto) t.elle = true;
      alanBoyu();
      taslakDegisti();
    });
    $('ny-kaydet').addEventListener('click', taslakBitir);
    $('ny-sil').addEventListener('click', taslakTumunuSil);
    $('ny-durdur').addEventListener('click', kayitDurdur);
    for (const id of ['ny-okuma-iptal', 'nt-okuma-iptal']) $(id).addEventListener('click', motorlariDurdur);
    $('ny-kutu').addEventListener('paste', (ev) => yapistirilan(ev, 'hizli'));
    $('dlg-not').addEventListener('paste', (ev) => yapistirilan(ev, 'pencere'));
    $('nt-ara').addEventListener('input', ciz);
    $('nt-baslik').addEventListener('input', () => { if (acik) { acik.baslik = $('nt-baslik').value; degisti(); } });
    $('nt-metin').addEventListener('input', () => { if (acik) { acik.metin = $('nt-metin').value; if (acik.metin.trim() && !acik.foto) acik.elle = true; degisti(); } });
    $('nt-ses-kaydet').addEventListener('click', () => kayitBaslat('pencere'));
    $('nt-durdur').addEventListener('click', kayitDurdur);
    $('nt-sor').addEventListener('click', () => {
      if (!acik || !window.AnahtarSor) return;
      const a = $('nt-metin');
      const parca = a.selectionEnd > a.selectionStart ? a.value.slice(a.selectionStart, a.selectionEnd).trim() : '';
      const metin = parca || govde(acik) || acik.baslik.trim();
      if (!metin) { api.bildir('Önce bir şeyler yaz.'); return; }
      window.AnahtarSor.ac(metin);
    });
    $('nt-listeye').addEventListener('click', listeCevir);
    $('nt-madde-ekle').addEventListener('click', () => { if (!acik || kilitliMi()) return; acik.liste.push({ t: '', ok: false }); maddeleriCiz(acik.liste.length - 1); degisti(); });
    $('nt-takvim-ac').addEventListener('click', () => { $('nt-hatirlat').hidden = !$('nt-hatirlat').hidden; if (!$('nt-hatirlat').hidden) $('nt-tarih').focus(); });
    for (const id of ['nt-tarih', 'nt-saat']) $(id).addEventListener('change', () => { if (acik && !kilitliMi()) hatirlatOku(); });
    $('nt-takvime').addEventListener('click', takvimeEkle);
    $('nt-hatirlat-sil').addEventListener('click', () => { if (!acik || kilitliMi()) return; $('nt-tarih').value = ''; $('nt-saat').value = ''; acik.hatirlat = null; $('nt-hatirlat').hidden = true; degisti(); });
    $('nt-sabitle').addEventListener('click', () => { if (!acik || kilitliMi()) return; acik.sabit = !acik.sabit; sabitCiz(); degisti(); });
    $('nt-sil').addEventListener('click', () => notSil());
    $('nt-tamam').addEventListener('click', () => {
      const degisti_ = degistiMi();
      $('dlg-not').close();
      if (degisti_) api.bildir('Değişiklikler kaydedildi');
    });
    $('nt-gerial').addEventListener('click', geriAl);
    $('nt-bitti').addEventListener('click', () => {
      if (!acik || kilitliMi()) return;
      durumVer(acik, !acik.bitti);
      bittiCiz(); degisti();
      if (acik.bitti && !acik.arsiv) api.bildir('İşaretlendi. Arşive göndermek için “Aktar”a dokun.');
    });
    $('nt-aktar').addEventListener('click', pencereAktar);
    /* arşivdeki not: kilidi aç ya da arşivden çıkar */
    $('nt-kilit-ac').addEventListener('click', () => { if (!acik) return; kilidiAcik = true; kilitCiz(); $('nt-metin').focus(); });
    $('nt-arsivden').addEventListener('click', () => {
      if (!acik || !acik.arsiv) return;
      acik.arsiv = 0; acik.bitti = false;
      bittiCiz(); kilitCiz(); degisti(); kaydet();
      api.bildir('Not arşivden çıkarıldı');
    });
    /* toplantı notu alanları */
    $('nt-tp-tarih').addEventListener('change', () => {
      if (!acik || !acik.toplanti || kilitliMi()) return;
      const v = $('nt-tp-tarih').value;
      if (!TARIH.test(v)) { $('nt-tp-tarih').value = acik.toplanti.t; return; }
      acik.toplanti.t = v; toplantiZamani(); ustYaz(); degisti();
    });
    $('nt-tp-saat').addEventListener('change', () => {
      if (!acik || !acik.toplanti || kilitliMi()) return;
      acik.toplanti.s = $('nt-tp-saat').value; toplantiZamani(); degisti();
    });
    for (const [id, alan] of [['nt-tp-yer', 'yer'], ['nt-tp-kim', 'kim']]) {
      $(id).addEventListener('input', () => { if (acik && acik.toplanti && !kilitliMi()) { acik.toplanti[alan] = $(id).value; degisti(); } });
    }
    for (const b of $('nt-tp-cipler').querySelectorAll('[data-tp-ekle]')) b.addEventListener('click', () => bolumEkle(b.dataset.tpEkle));
    for (const b of $('nt-dil').querySelectorAll('[data-dil]')) b.addEventListener('click', () => dilSec(b.dataset.dil));
    for (const b of $('nt-onizle').querySelectorAll('[data-dil-gonder]')) b.addEventListener('click', () => dilGonder(b.dataset.dilGonder));
    $('nt-dil-duzenle').addEventListener('click', () => pencereyiPaylas(dil));
    $('nt-tp-takvime').addEventListener('click', () => {
      if (!acik || !acik.toplanti) return;
      const tp = acik.toplanti;
      takvimDosyasiVer(acik.id, gorunenBaslik(acik), [tp.yer.trim() && `Yer: ${tp.yer.trim()}`, tp.kim.trim() && `Katılımcılar: ${tp.kim.trim()}`, govde(acik)].filter(Boolean).join('\n\n'), tp.t, tp.s);
    });
    /* liste: seçme, taşıma, arşiv, "Geri al" */
    $('nt-sec').addEventListener('click', () => { if (secim) secim = null; else secimAc(); ciz(); });
    $('nt-arsiv').addEventListener('click', () => { arsivde = !arsivde; secim = null; seritKapat(); ciz(); });
    $('nt-arsiv-eslesme').addEventListener('click', () => { arsivde = true; secim = null; ciz(); });
    $('nt-arsiv-hepsi').addEventListener('click', () => arsivle(notlar().filter((n) => n.bitti && !n.arsiv && suzUyar(n) && !(taslak && n.id === taslak.id)).map((n) => n.id)));
    $('nt-sec-hepsi').addEventListener('click', () => {
      if (!secim) return;
      secim = gorunenler.every((id) => secim.has(id)) ? new Set() : new Set(gorunenler);
      ciz();
    });
    for (const b of $('nt-secbar').querySelectorAll('[data-islem]')) b.addEventListener('click', () => secimIslemi(b.dataset.islem));
    $('nt-serit-geri').addEventListener('click', seritGeriAl);
    for (const b of $('nt-sinif').querySelectorAll('[data-sinif]')) {
      b.addEventListener('click', () => {
        if (!acik || kilitliMi()) return;
        acik.sinif = b.dataset.sinif;
        if (acik.yeni) sinifHatirla(acik.sinif);
        sinifGoster('nt-sinif', tuzelMi(acik));
        degisti();
      });
    }
    for (const b of $('ny-sinif').querySelectorAll('[data-sinif]')) b.addEventListener('click', () => sinifSec(b.dataset.sinif));
    for (const b of $('nt-suz').querySelectorAll('[data-suz]')) {
      b.addEventListener('click', () => {
        suz = b.dataset.suz;
        if (suz && !arsivde && (!taslak || bosMu(taslak))) sinifSec(suz); // süzülen türde yeni not yazılır
        ciz();
      });
    }
    $('nt-uret').addEventListener('click', async () => {
      if (acik && acik.toplanti) { pencereyiPaylas('normal'); return; } // toplantı ekranı altta açık kalır
      if (!paylasHazir()) return;
      const id = acik.id;
      if (!kilitliMi()) { kirli = true; await kaydet(); }
      $('dlg-not').close();
      uretAc(id);
    });
    /* "kapandı" olayı pencere yeniden açıldıktan sonra gelirse yok sayılır */
    $('dlg-not').addEventListener('close', () => { if (!$('dlg-not').open) pencereKapandi(); });
    for (const b of document.querySelectorAll('#dlg-uret [data-gonder]')) b.addEventListener('click', () => { if (uret) gonder(b.dataset.gonder, konuAl(uret.not), $('ur-metin').value); });
    $('ur-sakla').addEventListener('click', sakla);
    $('dlg-uret').addEventListener('close', () => { if ($('dlg-uret').open) return; uret = null; $('ur-metin').value = ''; $('ur-sesler').replaceChildren(); });
    /* uygulama arka plana geçince telefon kaydı kesebilir: o ana kadarki ses saklanır */
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'hidden') return;
      if (kayit) { kayitDurdur(); api.bildir('Uygulama arka plana geçince kayıt durduruldu ve saklandı.', 6000); }
      kaydet();
      taslakKaydet();
    });
    window.addEventListener('pagehide', () => { taslakKaydet(); });
  }

  window.AnahtarNot = Object.freeze({ baslat, ciz, temizle, hatirlatmalar, hatirlatBitir, hatirlatSustur, hatirlatSil, takvimeVer, toplantiKayitlari, toplantiAc, toplantiPaylas, toplantiYazisi, ac: (id) => notAc(id), cihazdanSil: yerelSil, ekle });
})();
