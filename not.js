/* Anahtar · Not Defteri: yazı, ses ve fotoğraftan yazı aynı alana eklenir; yapılacak listesi, takvim hatırlatması
   ve nottan üretim (WhatsApp, e-posta, PDF; toplantı tutanağı, resmî yazı, bilgi talebi). Yazı notları şifrelerle aynı şifreli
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
  const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const LS_SINIF = 'anahtar.notsinif'; // yeni notun son seçilen türü: kişisel ya da tüzel
  /* "Geri al" ile pencere açıldığındaki hâline dönen alanlar (ses kayıtları kalır: onların kendi sil düğmesi var) */
  const GERI_ALANLARI = ['baslik', 'metin', 'liste', 'sabit', 'hatirlat', 'sinif', 'bitti', 'foto', 'elle'];
  const MADDE_ISARETI = /^\s*(?:[-*•·]\s+|\d{1,2}[.)]\s+|[☐☑]\s*|\[[ xX]?\]\s*)/;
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
  let ilk = null;                // düzenleme penceresi açıldığındaki hâl ("Geri al" için)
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
        hatirlat: d.h && d.h.t ? { t: String(d.h.t), s: String(d.h.s || ''), ...(d.h.ok ? { ok: true } : {}) } : null,
        foto: !!d.f, elle: !!d.e, // yazının fotoğraftan okunduğu ve elle yazıldığı (listedeki simgeler)
        bitti: !!d.b,             // satır başındaki işaret: yeşil tik (tamamlandı) / kırmızı soru (bekliyor)
        degisme: e.updatedAt || 0, olusma: e.createdAt || e.updatedAt || 0,
      };
    } catch { return null; }
  }
  const notlar = () => api.kayitlar().map(oku).filter(Boolean);
  const bul = (id) => notlar().find((n) => n.id === id) || null;
  const maddeler = (n) => n.liste.filter((m) => m.t.trim());
  const bosMu = (n) => !n.baslik.trim() && !n.metin.trim() && !maddeler(n).length && !n.sesler.length && !n.hatirlat;
  /* sınıf (s): 'kisisel' ya da 'tuzel'; eski sürümlerin sınıfları aynen korunur */
  const alanlar = (n) => ({
    id: n.id, title: n.baslik.trim(), username: '', password: '', url: '',
    notes: JSON.stringify({ nt: 1, s: n.sinif || '', m: n.metin, l: maddeler(n), v: n.sesler, p: n.sabit || undefined, h: n.hatirlat || undefined, f: n.foto || undefined, e: n.elle || undefined, b: n.bitti || undefined }),
  });

  const govde = (n) => [n.metin.trim(), maddeler(n).map((m) => `${m.ok ? '☑' : '☐'} ${m.t.trim()}`).join('\n')].filter(Boolean).join('\n\n');
  function gorunenBaslik(n) {
    const ilk = govde(n).split('\n')[0].replace(MADDE_ISARETI, '');
    const t = n.baslik.trim() || ilk || (n.sesler.length ? `Sesli not ${tarihYaz(n.sesler[0].tarih)}` : 'Not');
    return t.length > 70 ? `${t.slice(0, 69).trimEnd()}…` : t;
  }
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
    if (n.sabit) alt.appendChild(simge('sabit'));
    for (const [sinif, ikon, ad] of turleri(n)) {
      const s = el('span', `nt-tur ${sinif}`);
      s.title = ad;
      s.append(simge(ikon), el('span', 'sr-only', ad));
      alt.appendChild(s);
    }
    alt.appendChild(el('span', '', gunAy(zamani(n))));
    alt.appendChild(el('span', `nt-etiket ${tuzelMi(n) ? 'tuzel' : 'kisisel'}`, tuzelMi(n) ? 'Tüzel' : 'Kişisel'));
    if (n.sesler.length) alt.appendChild(el('span', '', sureYaz(n.sesler.reduce((t, v) => t + (v.sure || 0), 0))));
    if (maddeler(n).length) alt.appendChild(rozet('liste', `${maddeler(n).filter((m) => m.ok).length}/${maddeler(n).length}`));
    if (n.hatirlat) { const r = rozet('saat', hatirlatYaz(n.hatirlat)); if (n.hatirlat.ok) r.classList.add('tamam'); else if (gectiMi(n.hatirlat)) r.classList.add('gecti'); alt.appendChild(r); }
    return alt;
  }
  /* Satır: durum işareti · not (dokununca doğrudan düzenlenir) · içine girmeden kopyala · paylaş */
  function satirYap(n) {
    const li = el('li', `nt-satir${yeniKaydedilen === n.id ? ' yeni' : ''}${n.bitti ? ' bitti' : ''}${tuzelMi(n) ? ' tuzel' : ''}`);
    li.dataset.id = n.id;
    li.metinAl = () => yildizsiz(sablonMetni('duz', n)); // uzun basınca notun yazısı alınır
    const durum = dugme(`nt-durum ${n.bitti ? 'tamam' : 'bekler'}`, n.bitti ? 'check' : 'soru', null, () => durumDegistir(n.id));
    durum.setAttribute('aria-pressed', String(n.bitti));
    durum.setAttribute('aria-label', `${gorunenBaslik(n)}: ${n.bitti ? 'tamamlandı' : 'bekliyor'}`);
    durum.title = n.bitti ? 'Tamamlandı (dokununca bekliyor olur)' : 'Bekliyor (dokununca tamamlandı olur)';
    const bas = dugme('nt-satir-bas', null, null, () => notAc(n.id));
    const yazi = el('span', 'nt-satir-yazi');
    yazi.appendChild(el('b', '', gorunenBaslik(n)));
    if (ozet(n)) yazi.appendChild(el('span', 'nt-satir-ozet', ozet(n)));
    yazi.appendChild(satirAltYazi(n));
    bas.appendChild(yazi);
    const kopya = dugme('nt-satir-kopya', 'copy', null, () => notKopyala(n.id));
    kopya.setAttribute('aria-label', `Kopyala: ${gorunenBaslik(n)}`);
    kopya.title = 'Kopyala';
    /* kaydedilen not, yanındaki simgeyle paylaşıma hazırdır */
    const paylas = dugme('nt-satir-paylas', 'share', null, () => uretAc(n.id, !govde(n) && !n.baslik.trim() && n.sesler.length > 0));
    paylas.setAttribute('aria-label', `Paylaş: ${gorunenBaslik(n)}`);
    paylas.title = 'Paylaş';
    const ust = el('div', 'nt-satir-ust');
    ust.append(durum, bas, kopya, paylas);
    li.appendChild(ust);
    return li;
  }
  function notKopyala(id) {
    const n = bul(id);
    if (!n) return;
    if (!govde(n) && !n.baslik.trim()) { api.bildir('Bu notta kopyalanacak yazı yok: yalnız ses kaydı var.'); return; }
    api.paketKopyala(yildizsiz(sablonMetni('duz', n)), 'Not');
  }
  /* yeşil tik ile kırmızı soru arasında; notun hatırlatması da aynı duruma geçer */
  function durumVer(n, bitti) {
    n.bitti = bitti;
    if (n.hatirlat) n.hatirlat = { t: n.hatirlat.t, s: n.hatirlat.s, ...(bitti ? { ok: true } : {}) };
  }
  async function durumDegistir(id) {
    const n = bul(id);
    if (!n) return;
    durumVer(n, !n.bitti);
    const veri = alanlar(n);
    const yazma = sira.then(() => api.yaz(veri));
    sira = yazma.catch(() => {});
    try { await yazma; } catch { api.bildir('Not kaydedilemedi.'); return; }
    api.bildir(n.bitti ? 'Tamamlandı ✓' : 'Bekliyor olarak işaretlendi');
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
    const r = el('span', `nt-ay-durum ${bekleyen ? 'bekler' : 'tamam'}`, bekleyen ? `? ${bekleyen}` : '✓');
    r.title = bekleyen ? `${bekleyen} not bekliyor` : 'Hepsi tamamlandı';
    b.appendChild(r);
    li.appendChild(b);
    return li;
  }
  function suzCiz(hepsi) {
    const tuzel = hepsi.filter(tuzelMi).length;
    const sayilar = { '': hepsi.length, kisisel: hepsi.length - tuzel, tuzel };
    $('nt-suz').hidden = !hepsi.length;
    for (const b of $('nt-suz').querySelectorAll('[data-suz]')) {
      const on = b.dataset.suz === suz;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
      b.querySelector('b').textContent = String(sayilar[b.dataset.suz]);
    }
  }
  function ciz() {
    if (!api || !api.acik() || !$('nt-liste')) return;
    taslakGeriGetir();
    const hepsi = notlar().filter((n) => !(taslak && n.id === taslak.id)); // yazılmakta olan not listede ayrıca görünmez
    if (!hepsi.length) suz = '';
    suzCiz(hepsi);
    const q = sade($('nt-ara').value.trim());
    const liste = hepsi
      .filter((n) => !suz || tuzelMi(n) === (suz === 'tuzel'))
      .filter((n) => !q || sade([n.baslik, n.metin, ...n.liste.map((m) => m.t)].join('\n')).includes(q))
      .sort((a, b) => zamani(b) - zamani(a));
    $('nt-ara-kutu').hidden = hepsi.length < 5 && !q;
    const ul = $('nt-liste');
    const eskiler = new Map([...ul.children].filter((li) => li.dataset.id).map((li) => [li.dataset.id, li]));
    /* değişmeyen satır yeniden kurulmaz */
    const satir = (n) => {
      const imza = JSON.stringify([n, yeniKaydedilen === n.id, !!n.hatirlat && gectiMi(n.hatirlat)]);
      const eski = eskiler.get(n.id);
      if (eski && eski.dataset.imza === imza) return eski;
      const li = satirYap(n);
      li.dataset.imza = imza;
      return li;
    };
    const dugumler = [];
    const sabitler = liste.filter((n) => n.sabit);
    if (sabitler.length) dugumler.push(grupBasligi('Üste sabitlenenler', sabitler, true, null), ...sabitler.map(satir));
    const aylar = new Map();
    for (const n of liste) {
      if (n.sabit) continue;
      const k = ayAnahtari(zamani(n));
      if (!aylar.has(k)) aylar.set(k, []);
      aylar.get(k).push(n);
    }
    const enYeni = aylar.keys().next().value;
    for (const [k, grup] of aylar) {
      const acikMi = !!q || (ayDurumu.has(k) ? ayDurumu.get(k) : k === enYeni);
      dugumler.push(grupBasligi(ayAdi(k), grup, acikMi, () => { ayDurumu.set(k, !acikMi); ciz(); }));
      if (acikMi) dugumler.push(...grup.map(satir));
    }
    ul.replaceChildren(...dugumler);
    $('nt-bos').hidden = liste.length > 0;
    $('nt-bos-yazi').textContent = !hepsi.length ? 'Henüz not yok. Yukarıya yaz, ses kaydet ya da foto çek.'
      : q ? 'Aramayla eşleşen not yok.' : `Henüz ${suz === 'tuzel' ? 'tüzel' : 'kişisel'} not yok.`;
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
      taslak = { id: ON + crypto.randomUUID(), baslik: '', sinif: sonSinif(), metin: '', liste: [], sesler: [], sabit: false, hatirlat: null, foto: false, elle: false, bitti: false, degisme: Date.now() };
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
    acik = n ? JSON.parse(JSON.stringify(n)) : { id: ON + crypto.randomUUID(), baslik: '', sinif: sonSinif(), metin: '', liste: [], sesler: [], sabit: false, hatirlat: null, foto: false, elle: false, bitti: false, degisme: Date.now(), yeni: true };
    ilk = JSON.parse(JSON.stringify(acik));
    kirli = false;
    $('nt-ust').textContent = n ? `Not Defteri · ${gunAy(zamani(n))}` : 'Not Defteri';
    $('nt-d-baslik').textContent = n ? 'Not' : 'Yeni not';
    $('nt-sil').hidden = !n;
    $('nt-meta').textContent = n ? 'Son değişiklik: ' + new Date(n.degisme).toLocaleString('tr-TR') : '';
    pencereDoldur(); sesleriCiz(); kayitDurumuCiz(); okumaCiz('pencere', null);
    $('dlg-not').showModal();
    $('dlg-not').scrollTop = 0;
    if (!n) $('nt-metin').focus();
  }
  function pencereDoldur() {
    $('nt-baslik').value = acik.baslik;
    $('nt-metin').value = acik.metin;
    $('nt-tarih').value = acik.hatirlat ? acik.hatirlat.t : '';
    $('nt-saat').value = acik.hatirlat ? acik.hatirlat.s : '';
    $('nt-hatirlat').hidden = !acik.hatirlat;
    sinifGoster('nt-sinif', tuzelMi(acik));
    bittiCiz(); maddeleriCiz(); sabitCiz(); geriAlDurumu();
  }
  function bittiCiz() {
    const b = $('nt-bitti');
    b.classList.toggle('tamam', !!acik.bitti);
    b.classList.toggle('bekler', !acik.bitti);
    b.setAttribute('aria-pressed', String(!!acik.bitti));
    b.querySelector('use').setAttribute('href', acik.bitti ? '#i-check' : '#i-soru');
    b.querySelector('span').textContent = acik.bitti ? 'Tamamlandı' : 'Bekliyor';
  }
  const degistiMi = () => !!(acik && ilk) && GERI_ALANLARI.some((a) => JSON.stringify(acik[a] ?? null) !== JSON.stringify(ilk[a] ?? null));
  function geriAlDurumu() { $('nt-gerial').disabled = !degistiMi(); }
  /* pencere açıldığındaki hâle döner; arada kendiliğinden saklanmış olsa bile eskisi geri yazılır */
  async function geriAl() {
    if (!degistiMi()) return;
    clearTimeout(bekleyen);
    for (const a of GERI_ALANLARI) acik[a] = JSON.parse(JSON.stringify(ilk[a] ?? null));
    pencereDoldur();
    if (ilk.yeni && bosMu(acik)) { // bu pencerede başlayan not geri alınınca hiç kaydedilmemiş olur
      kirli = false;
      if (!acik.yeni) { acik.yeni = true; $('nt-sil').hidden = true; const id = acik.id; await sira; await api.sil(id); }
    } else { kirli = true; await kaydet(); }
    api.bildir('Değişiklikler geri alındı');
  }
  function degisti() {
    if (!acik) return;
    kirli = true;
    clearTimeout(bekleyen);
    bekleyen = setTimeout(kaydet, 1500); // yazarken ara verince kendiliğinden saklanır
    geriAlDurumu();
  }
  function kaydet() {
    clearTimeout(bekleyen);
    if (!acik || !kirli || !api.acik() || (acik.yeni && bosMu(acik))) return sira;
    const veri = alanlar(acik);
    acik.yeni = false;
    kirli = false;
    $('nt-sil').hidden = false;
    sira = sira.then(() => api.yaz(veri)).catch(() => api.bildir('Not kaydedilemedi.'));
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
    kaydet();
    acik = null;
    ilk = null;
    sesleriBirak($('nt-sesler'));
    for (const id of ['nt-sesler', 'nt-maddeler']) $(id).replaceChildren();
    for (const id of ['nt-metin', 'nt-baslik', 'nt-tarih', 'nt-saat']) $(id).value = '';
  }
  /* listeden (hedef verilir) ya da açık düzenleyiciden siler */
  async function notSil(hedef) {
    const n = hedef || acik;
    if (!n) return;
    if (!confirm(`“${gorunenBaslik(n)}” silinsin mi?${n.sesler.length ? ' Bu cihazdaki ses kayıtları da silinir.' : ''}`)) return;
    if (!hedef) {
      if (kayit && kayit.hedef === 'pencere') { kayit.iptal = true; kayitDurdur(); }
      clearTimeout(bekleyen);
      kirli = false;
      acik = null;
      $('dlg-not').close();
    }
    await sira;
    await api.sil(n.id);
    for (const s of n.sesler) if (s.cihaz === cihazim()) await sesSil(s.id);
    api.bildir('Not silindi');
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
    if (!acik) return;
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
    const ayni = !!eski && eski.t === t && eski.s === s; // zaman değişirse “yapıldı” işareti kalkar
    acik.hatirlat = t ? { t, s, ...(ayni && eski.ok ? { ok: true } : {}) } : null;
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
    ? notlar().filter((n) => n.hatirlat && /^\d{4}-\d{2}-\d{2}$/.test(n.hatirlat.t))
      .map((n) => ({ kaynak: 'not', id: n.id, baslik: gorunenBaslik(n), t: n.hatirlat.t, s: n.hatirlat.s, ok: !!n.hatirlat.ok }))
    : []);
  function hatirlatBitir(id, ok) {
    const n = bul(id);
    if (!n || !n.hatirlat) return sira;
    durumVer(n, !!ok); // takvimde yapıldı işaretlenen notun listedeki işareti de yeşil olur
    if (acik && acik.id === id) { acik.hatirlat = n.hatirlat; acik.bitti = n.bitti; bittiCiz(); geriAlDurumu(); } // açık düzenleyici eski hâli geri yazmasın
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
    if (!acik || !confirm('Bu ses kaydı silinsin mi?')) return;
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
    if (hedef === 'pencere' && !acik) return;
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
    if (!resimler.length || (hedef === 'pencere' && !acik)) return;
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
  /* gönderilen yazıda yalnızca notun bilgisi vardır: altına imza ya da kartvizit eklenmez */
  function sablonMetni(tur, n) {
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
      const yazi = govde(n);
      const ust = n.baslik.trim() ? `*${n.baslik.trim()}*` : yazi ? '' : konu; // yazısız sesli notta üstte notun adı
      p = [...(ust ? [ust, ''] : []), yazi];
    }
    return p.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }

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
      /* büyük harfli başlıklar ve “Kararlar:” gibi ara başlıklar kalın */
      const kalin = !kutu && !nokta && (/^(?=.*[A-ZÇĞİÖŞÜ])[^a-zçğıöşü]{4,}$/.test(ham.trim()) || /^[^:]{2,30}:\s*$/.test(ham.trim())) ? 700 : 400;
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
    $('ur-sablon').replaceChildren(...SABLONLAR.map(([v, ad]) => {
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
  function uretAc(id, sesOne) {
    const n = bul(id);
    if (!n) return;
    uret = { not: n, sablon: 'duz' };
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
    const ad = SABLONLAR.find(([v]) => v === uret.sablon)[1];
    const yeni = { id: ON + crypto.randomUUID(), baslik: `${gorunenBaslik(uret.not)} · ${ad}`.slice(0, 80), sinif: uret.not.sinif || '', metin: yildizsiz(metin), liste: [], sesler: [], sabit: false, hatirlat: null, foto: false, elle: true, bitti: false };
    await api.yaz(alanlar(yeni));
    $('dlg-uret').close();
    api.bildir('Yeni not olarak saklandı');
  }

  /* başka bölümden (ör. personel kartı) not olarak saklama */
  async function ekle({ baslik, metin, sinif }) {
    if (!api || !api.acik()) return;
    await api.yaz(alanlar({ id: ON + crypto.randomUUID(), baslik: String(baslik || '').slice(0, 80), sinif: sinif || '', metin: String(metin || ''), liste: [], sesler: [], sabit: false, hatirlat: null, foto: false, elle: true, bitti: false }));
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
    acik = null; ilk = null; uret = null; kirli = false;
    taslak = null; taslakKirli = false; yeniKaydedilen = null;
    suz = ''; ayDurumu.clear();
    taslakAnahtari = null; taslakYuklendi = false;
    sesBloblari.clear();
    sesAdresleriniBirak();
    for (const id of ['nt-liste', 'nt-maddeler', 'nt-sesler', 'ny-sesler', 'ur-sesler', 'ur-sablon']) $(id).replaceChildren();
    for (const id of ['nt-ara', 'nt-baslik', 'nt-metin', 'ny-metin', 'nt-tarih', 'nt-saat', 'ur-metin']) $(id).value = '';
    $('ny-metin').style.height = '';
    kayitDurumuCiz();
  }
  /* bilgisayarda ekran alıntısı Ctrl+V ile: yalnızca resim yapıştırılınca okunur (Excel gibi yazıyla birlikte gelen resim okunmaz) */
  function yapistirilan(ev, hedef) {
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
    $('nt-madde-ekle').addEventListener('click', () => { if (!acik) return; acik.liste.push({ t: '', ok: false }); maddeleriCiz(acik.liste.length - 1); degisti(); });
    $('nt-takvim-ac').addEventListener('click', () => { $('nt-hatirlat').hidden = !$('nt-hatirlat').hidden; if (!$('nt-hatirlat').hidden) $('nt-tarih').focus(); });
    for (const id of ['nt-tarih', 'nt-saat']) $(id).addEventListener('change', () => { if (acik) hatirlatOku(); });
    $('nt-takvime').addEventListener('click', takvimeEkle);
    $('nt-hatirlat-sil').addEventListener('click', () => { if (!acik) return; $('nt-tarih').value = ''; $('nt-saat').value = ''; acik.hatirlat = null; $('nt-hatirlat').hidden = true; degisti(); });
    $('nt-sabitle').addEventListener('click', () => { if (!acik) return; acik.sabit = !acik.sabit; sabitCiz(); degisti(); });
    $('nt-sil').addEventListener('click', () => notSil());
    $('nt-tamam').addEventListener('click', () => {
      const degisti_ = degistiMi();
      $('dlg-not').close();
      if (degisti_) api.bildir('Değişiklikler kaydedildi');
    });
    $('nt-gerial').addEventListener('click', geriAl);
    $('nt-bitti').addEventListener('click', () => { if (!acik) return; durumVer(acik, !acik.bitti); bittiCiz(); degisti(); });
    for (const b of $('nt-sinif').querySelectorAll('[data-sinif]')) {
      b.addEventListener('click', () => {
        if (!acik) return;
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
        if (suz && (!taslak || bosMu(taslak))) sinifSec(suz); // süzülen türde yeni not yazılır
        ciz();
      });
    }
    $('nt-uret').addEventListener('click', async () => {
      if (!acik) return;
      if (kayit && kayit.hedef === 'pencere') { api.bildir('Önce ses kaydını durdur.'); return; }
      if (okuma && okuma.hedef === 'pencere') { api.bildir(okuma.tur === 'ses' ? 'Ses yazıya çevriliyor; bitince tekrar dokun.' : 'Fotoğraf okunuyor; bitince tekrar dokun.'); return; }
      if (bosMu(acik)) { api.bildir('Önce bir şeyler yaz ya da ses kaydet.'); return; }
      const id = acik.id;
      kirli = true;
      await kaydet();
      $('dlg-not').close();
      uretAc(id);
    });
    $('dlg-not').addEventListener('close', pencereKapandi);
    for (const b of document.querySelectorAll('#dlg-uret [data-gonder]')) b.addEventListener('click', () => { if (uret) gonder(b.dataset.gonder, konuAl(uret.not), $('ur-metin').value); });
    $('ur-sakla').addEventListener('click', sakla);
    $('dlg-uret').addEventListener('close', () => { uret = null; $('ur-metin').value = ''; $('ur-sesler').replaceChildren(); });
    /* uygulama arka plana geçince telefon kaydı kesebilir: o ana kadarki ses saklanır */
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'hidden') return;
      if (kayit) { kayitDurdur(); api.bildir('Uygulama arka plana geçince kayıt durduruldu ve saklandı.', 6000); }
      kaydet();
      taslakKaydet();
    });
    window.addEventListener('pagehide', () => { taslakKaydet(); });
  }

  window.AnahtarNot = Object.freeze({ baslat, ciz, temizle, hatirlatmalar, hatirlatBitir, takvimeVer, ac: (id) => notAc(id), cihazdanSil: yerelSil, ekle });
})();
