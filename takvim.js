/* Anahtar · Takvim, hatırlatmalar ve toplantı notları
   - Girişten sonra RaDe yazısının yanında sade bir takvim simgesi durur; dokununca takvim tam ekran açılır
     (takvim giriş ekranında görünmez; sayfadaki aynı takvim bu pencereye taşınır).
   - Takvime yazılanlar şifrelerle aynı şifreli dosyada durur ve cihazlar arasında eşitlenir ("hb-tk-…" kayıtları;
     eski sürümler bu kayıtları göstermez). Not Defteri hatırlatmaları ile resmî tatil ve önemli günler de uyarır.
   - İki tür kayıt vardır: hatırlatma (vakti gelene kadar bekler) ve toplantı notu (o günün kaydıdır; saati yazılırsa
     o gün saati gelene kadar hatırlatılır). Toplantı notu takvimin üstünde, Not Defteri'nin tam ekran toplantı
     sayfasında açılır; eski sürümün takvimdeki toplantı kayıtları ilk değişiklikte oraya taşınır.
   - Uyarılar uygulama açıkken ve vaktinde gelir (giriş ekranında ve kilitliyken de). Vakti geçmiş hatırlatma ekrana
     gelmez, sayılmaz; takvimde kendi gününde sade durur: uyarısı silinebilir ya da tamamen silinir.
     Uygulama kapalıyken kendiliğinden yeni uyarı gelemez.
   - Kilitliyken uyarabilmek için cihazda yalnızca tarih ve saatler tutulur; yazılar şifreli kalır. */
(() => {
  'use strict';
  const ON = 'hb-tk-';
  const LS_PLAN = 'anahtar.hatirlatplan';     // yalnızca tarih ve saat
  const LS_GORULEN = 'anahtar.uyarigorulen';  // bugün gösterilmiş uyarılar: her girişte yinelenmesin
  const ARALIK = 15000;                       // vakti gelen hatırlatma denetimi (ms)
  const TARIH = /^\d{4}-\d{2}-\d{2}$/, SAAT = /^\d{2}:\d{2}$/;
  const TUR_AD = { resmi: 'Resmî tatil', arife: 'Arife', onemli: 'Önemli gün' };
  const ZAMAN_PAYI = 10; // saati bu kadar dakikadan fazla geçen hatırlatma "geçmiş" sayılır: ekrana gelmez
  const GRUPLAR = [['simdi', '⏰ Saati geldi', 'saati geldi'], ['bugun', 'Bugün', 'bugün'], ['yakin', '7 gün içinde', 'yakında'], ['sonra', 'Daha sonra', 'ileri tarihli']];
  const BASLIK = document.title;

  let api = null;
  let plan = planOku();
  let harita = new Map();       // gün → { hat, top, ogle } (takvimdeki noktalar)
  let dogumGunuMu = null;       // takvimde: o gün işaretli birinin doğum günü mü
  let secili = null;            // takvim penceresinde seçili gün
  let duzenlenen = null;        // formda düzenlenen hatırlatma
  let defter = 'top';           // açık liste: top = toplantı notları, ogle = yemek günlüğü
  let girildiMi = false;        // giriş uyarısından önce ara uyarı açılmaz
  let girisZamani = 0;
  let kesinZaman = 0;           // sıradaki saate tam vaktinde uyanmak için
  let uyaridakiler = bosUyari();
  let rozetDegeri = null;
  const bildirilen = new Set(); // sistem bildirimi için işlenen saatler (bu oturum)

  const $ = (id) => document.getElementById(id);
  const T = () => window.AnahtarJournal;
  const OG = () => window.AnahtarOgle;
  const P = () => window.AnahtarPersonel; // işaretli personelin doğum günleri
  const el =(etiket, sinif, yazi) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; };
  const simge = (ad) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', '#i-' + ad);
    s.appendChild(u);
    return s;
  };
  const dugme = (sinif, ikon, ad, fn) => {
    const b = el('button', sinif);
    b.type = 'button';
    if (ikon) b.appendChild(simge(ikon));
    if (ad) { b.setAttribute('aria-label', ad); b.title = ad; }
    b.addEventListener('click', fn);
    return b;
  };
  const iki = (n) => String(n).padStart(2, '0');
  const gunKey = (d) => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
  const saatKey = (d) => `${iki(d.getHours())}:${iki(d.getMinutes())}`;
  const gunden = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const kisaGun = (k) => gunden(k).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
  const uzunGun = (d) => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
  const tamGun = (k) => gunden(k).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' });

  // ---------------------------------------------------------------- kayıtlar
  function oku(e) {
    if (!e.id.startsWith(ON)) return null;
    try {
      const d = JSON.parse(e.notes);
      if (!d || d.tk !== 1 || !TARIH.test(d.t)) return null;
      return { kaynak: 'tk', id: e.id, baslik: e.title || 'Hatırlatma', t: d.t, s: SAAT.test(d.s || '') ? d.s : '', ok: !!d.ok, sessiz: !!d.u, toplanti: !!d.n, detay: typeof d.d === 'string' ? d.d : '' };
    } catch { return null; }
  }
  const alanlar = (r) => ({ id: r.id, title: r.baslik, username: '', password: '', url: '', notes: JSON.stringify({ tk: 1, t: r.t, s: r.s, ok: r.ok || undefined, u: r.sessiz || undefined, n: r.toplanti ? 1 : undefined, d: r.detay || undefined }) });
  const takvimdekiler = () => (api && api.acik() ? api.kayitlar().map(oku).filter(Boolean) : []);
  /* Not Defteri'nden gelenler: toplantı notları ve hatırlatmalar; aynı gün ve saatteki ikisi bir kez görünür */
  function notlardakiler() {
    if (!api || !api.acik() || !window.AnahtarNot) return [];
    const toplanti = window.AnahtarNot.toplantiKayitlari();
    const ayni = new Set(toplanti.map((r) => `${r.id}|${r.t}|${r.s}`));
    return [...toplanti, ...window.AnahtarNot.hatirlatmalar().filter((r) => !ayni.has(`${r.id}|${r.t}|${r.s}`))];
  }
  const sirala = (a, b) => a.t.localeCompare(b.t) || a.s.localeCompare(b.s) || a.baslik.localeCompare(b.baslik, 'tr');
  const tumu = () => [...takvimdekiler(), ...notlardakiler()].sort(sirala);
  const toplantilar = () => tumu().filter((r) => r.toplanti).sort((a, b) => b.t.localeCompare(a.t) || b.s.localeCompare(a.s));
  const dakika = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
  /** Vakti geçmiş mi? (d = { bugun, saat }) Saatsiz hatırlatma günü boyunca geçmiş sayılmaz. */
  const gecmisMi = (r, d) => r.t < d.bugun || (r.t === d.bugun && !!r.s && dakika(d.saat) - dakika(r.s) > ZAMAN_PAYI);
  /** Hâlâ uyarılacak mı? Toplantı notu yalnızca saati yazılmışsa bekler; uyarısı silinen ve vakti geçen beklemez. */
  const bekler = (r, d) => !r.ok && !r.sessiz && (!r.toplanti || !!r.s) && !gecmisMi(r, d);

  // ---------------------------------------------------------------- kilitliyken kullanılan plan (yazı yok)
  function planOku() {
    try {
      const v = JSON.parse(localStorage.getItem(LS_PLAN));
      return Array.isArray(v) ? v.filter((x) => x && TARIH.test(x.t)).map((x) => ({ t: x.t, s: SAAT.test(x.s || '') ? x.s : '', toplanti: !!x.n })) : [];
    } catch { return []; }
  }
  function planYaz(liste) {
    plan = liste.filter((r) => !r.ok && !r.sessiz && (!r.toplanti || r.s)).map((r) => ({ t: r.t, s: r.s, toplanti: !!r.toplanti }));
    const yazilacak = plan.map((r) => (r.toplanti ? { t: r.t, s: r.s, n: 1 } : { t: r.t, s: r.s }));
    try { if (plan.length) localStorage.setItem(LS_PLAN, JSON.stringify(yazilacak)); else localStorage.removeItem(LS_PLAN); } catch { /* yok say */ }
  }

  // ---------------------------------------------------------------- gösterilmiş uyarılar (her gün sıfırlanır)
  function gorulenOku() {
    try {
      const v = JSON.parse(localStorage.getItem(LS_GORULEN));
      return new Set(v && v.gun === gunKey(new Date()) && Array.isArray(v.k) ? v.k : []);
    } catch { return new Set(); }
  }
  function gorulduYaz(anahtarlar) {
    if (!anahtarlar.length) return;
    const set = gorulenOku();
    anahtarlar.forEach((a) => set.add(a));
    try { localStorage.setItem(LS_GORULEN, JSON.stringify({ gun: gunKey(new Date()), k: [...set] })); } catch { /* yok say */ }
  }
  /** Saati gelmiş mi? Saatsiz hatırlatmanın vakti o günün başıdır. */
  const vakti = (r, d) => r.t < d.bugun || (r.t === d.bugun && (!r.s || r.s <= d.saat));
  const anahtari = (r, d) => `${r.id}|${r.t}|${r.s}|${vakti(r, d) ? 1 : 0}`; // vakti gelince bir kez daha uyarır
  const tatilAnahtari = (x) => `tatil|${x.name}`;
  const dogumAnahtari = (x, d) => `dg|${x.id}|${d.bugun}|${x.gun}`; // yarın ve bugün ayrı ayrı uyarır

  // ---------------------------------------------------------------- durum
  /** Şu an bekleyenler. Kilitliyken yazı bilinmez: yalnızca tarih ve saat planı kullanılır. */
  function durum(simdi = new Date()) {
    const bugun = gunKey(simdi), an = { bugun, saat: saatKey(simdi) };
    const liste = (api && api.acik() ? tumu() : plan).filter((r) => bekler(r, an));
    return {
      ...an,
      bugunku: liste.filter((r) => r.t === bugun),
      tatil: T() ? T().tatiller(gunden(bugun)) : [],
      dogum: api && api.acik() && P() ? P().dogumUyari(simdi) : [], // bugün ve yarın; kilitliyken bilinmez
    };
  }
  function sayi(d) {
    const g = gorulenOku();
    return d.bugunku.length + d.tatil.filter((x) => !g.has(tatilAnahtari(x))).length
      + d.dogum.filter((x) => x.gun === 0 && !g.has(dogumAnahtari(x, d))).length;
  }

  // ---------------------------------------------------------------- simgeler ve giriş ekranı
  function rozetYaz(n) {
    const s = $('tk-ac-sayi');
    s.hidden = !n;
    s.textContent = n > 9 ? '9+' : String(n);
    $('tk-ac').setAttribute('aria-label', n ? `Takvimi aç, ${n} uyarı` : 'Takvimi aç');
    if (n === rozetDegeri) return;
    rozetDegeri = n;
    document.title = n ? `(${n}) ${BASLIK}` : BASLIK;
    if ('setAppBadge' in navigator) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {});
  }
  function kilitUyarisi(d) {
    const b = $('jr-hatirlat');
    const adet = d.bugunku.length;
    b.hidden = $('screen-lock').hidden || $('screen-auth').hidden || !(adet || d.tatil.length);
    b.querySelector('span').textContent = adet ? `Hatırlatman var${adet > 1 ? ` · ${adet}` : ''}` : 'Bugün özel gün';
  }
  /* uygulama açık ama arkadayken (ör. bilgisayarda küçültülmüş) saati gelen hatırlatma: yazısız sistem bildirimi */
  function sistemBildirimi(d) {
    const gonder = document.hidden && typeof Notification !== 'undefined' && Notification.permission === 'granted' && !!navigator.serviceWorker;
    for (const r of d.bugunku) {
      const k = `${r.t}|${r.s}`;
      if (!r.s || r.s > d.saat || bildirilen.has(k)) continue;
      bildirilen.add(k);
      if (gonder) {
        navigator.serviceWorker.ready
          .then((kayit) => kayit.showNotification('Hatırlatman var', { body: `Saat ${r.s} · görmek için RaDe’yi aç`, tag: `anahtar-${k}`, icon: 'icons/rade-mavi-192.png' }))
          .catch(() => {});
      }
    }
  }
  /* sıradaki saatli kayda tam vaktinde bakılır; düzenli denetim yine sürer */
  function kesinKur(d) {
    clearTimeout(kesinZaman);
    const s = d.bugunku.map((r) => r.s).filter((x) => x && x > d.saat).sort()[0];
    if (!s) return;
    const [saat, dakika] = s.split(':').map(Number), hedef = new Date();
    hedef.setHours(saat, dakika, 0, 300);
    kesinZaman = setTimeout(tik, Math.max(300, hedef - Date.now()));
  }

  /** Düzenli denetim: sayılar, giriş ekranı uyarısı ve vakti gelen uyarılar */
  function tik() {
    if (!api) return;
    const simdi = new Date(), d = durum(simdi);
    if (ozetBugun && ozetBugun !== d.bugun) ozetCiz(); // gün döndü: ana ekrandaki kart yeni güne geçer
    kilitUyarisi(d);
    sistemBildirimi(d);
    if (api.acik() && girildiMi) {
      const g = gorulenOku();
      const kayitlar = d.bugunku.filter((r) => vakti(r, d) && !g.has(anahtari(r, d)));
      const tatil = d.tatil.filter((x) => !g.has(tatilAnahtari(x)));
      const dogum = d.dogum.filter((x) => !g.has(dogumAnahtari(x, d)));
      if (kayitlar.length || tatil.length || dogum.length) {
        uyariGoster(kayitlar, tatil, dogum);
        if (kayitlar.some((r) => r.s && r.t === d.bugun) && navigator.vibrate) navigator.vibrate([180, 90, 180]);
      }
    }
    const sonra = durum(simdi);
    rozetYaz(sayi(sonra));
    kesinKur(sonra);
  }

  // ---------------------------------------------------------------- uyarı penceresi
  function bosUyari() { return { kayit: new Set(), tatil: new Map() }; }
  function uyariCiz() {
    const d = durum();
    const bekleyen = tumu().filter((r) => bekler(r, d));
    const tatil = [...uyaridakiler.tatil.values()];
    const gruplar = grupla(bekleyen, d, uyaridakiler.kayit);
    const dogum = d.dogum;
    $('tk-uyari-baslik').textContent = bekleyen.length ? 'Hatırlatman var'
      : dogum.length ? `${dogum.some((x) => x.gun === 0) ? 'Bugün' : 'Yarın'} doğum günü` : 'Bugün özel gün';
    $('tk-uyari-ozet').textContent = [dogum.length ? `${dogum.length} doğum günü` : '', ...gruplar.map((g) => `${g.liste.length} ${g.ozet}`)].filter(Boolean).join(' · ');
    $('tk-uyari-liste').replaceChildren(...dogum.map((x) => P().satir(x)), ...tatil.map((x) => tatilSatiri(x, 'Bugün')), ...grupSatirlari(gruplar, 'uyari', d));
    const adet = bekleyen.length + tatil.length + dogum.length;
    if (!adet && $('dlg-uyari').open) $('dlg-uyari').close();
    return adet;
  }
  function uyariGoster(kayitlar, tatil, dogum = []) {
    const d = durum();
    kayitlar.forEach((r) => uyaridakiler.kayit.add(r.id));
    tatil.forEach((x) => uyaridakiler.tatil.set(x.name, x));
    gorulduYaz([...kayitlar.map((r) => anahtari(r, d)), ...tatil.map(tatilAnahtari), ...dogum.map((x) => dogumAnahtari(x, d))]);
    if (uyariCiz()) {
      if (!$('dlg-uyari').open) $('dlg-uyari').showModal();
      $('tk-uyari-liste').scrollTop = 0;
    }
  }
  function girisUyarisi() {
    if (!api.acik()) return;
    girildiMi = true;
    const d = durum(), g = gorulenOku();
    const hepsi = d.bugunku;
    const yeniKayit = hepsi.some((r) => !g.has(anahtari(r, d)));
    const yeniTatil = d.tatil.filter((x) => !g.has(tatilAnahtari(x)));
    const yeniDogum = d.dogum.filter((x) => !g.has(dogumAnahtari(x, d)));
    if (yeniKayit || yeniTatil.length || yeniDogum.length) uyariGoster(yeniKayit ? hepsi : [], yeniTatil, yeniDogum);
    tik();
  }

  // ---------------------------------------------------------------- satırlar ve gruplar
  /* vakti geçmiş, yapıldı denmemiş hatırlatma (toplantı notları geçmiş sayılmaz: o günün kaydıdır) */
  const gecmisHatirlatma = (r, d) => !r.toplanti && !r.ok && gecmisMi(r, d);
  function zamanYazisi(r, yer, d) {
    const p = [];
    if (r.toplanti) p.push('Toplantı notu');
    if (yer === 'gun') {
      p.push(r.s || (r.toplanti ? '' : 'Gün içinde'));
      if (gecmisHatirlatma(r, d)) p.push(r.sessiz ? 'uyarısı silindi' : 'Geçti');
    } else p.push(r.t === d.bugun ? 'Bugün' : kisaGun(r.t), r.s);
    if (r.kaynak === 'not' && !r.toplanti) p.push('Not Defteri');
    if (r.arsiv) p.push('Arşivde');
    return p.filter(Boolean).join(' · ');
  }
  const eylemDugme = (sinif, ikon, yazi, fn) => {
    const b = dugme('tk-eylem-d' + (sinif ? ' ' + sinif : ''), ikon, null, fn);
    b.appendChild(el('span', '', yazi));
    return b;
  };
  const kayitYazisi = (r) => (r.toplanti && window.AnahtarNot ? window.AnahtarNot.toplantiYazisi(r)
    : [`${tamGun(r.t)}${r.s ? ' ' + r.s : ''}: ${r.baslik}`, r.detay].filter(Boolean).join('\n'));
  function kayitSatiri(r, yer, d) {
    const gecmis = gecmisHatirlatma(r, d);
    const li = el('li', `tk-satir${r.ok ? ' tamam' : ''}${gecmis ? (r.sessiz ? ' gecmis sessiz' : ' gecmis') : ''}${r.toplanti ? ' toplanti' : ''}`);
    let bas;
    if (r.toplanti) { bas = el('span', 'tk-not-ikon', '📝'); bas.setAttribute('aria-hidden', 'true'); }
    else {
      bas = dugme('tk-bitir', 'check', r.ok ? 'Yapıldı işaretini kaldır' : 'Yapıldı olarak işaretle', () => bitirDegistir(r));
      bas.setAttribute('aria-pressed', String(r.ok));
    }
    const metin = dugme('tk-metin', null, null, () => (r.toplanti ? toplantiyiAc(r) : r.kaynak === 'not' ? notaGit(r.id) : duzenle(r)));
    metin.append(el('b', '', r.baslik), el('small', '', zamanYazisi(r, yer, d)));
    if (r.detay) metin.append(el('span', 'tk-detay', r.detay));
    li.append(bas, metin);
    if (r.toplanti) li.append(dugme('tk-kucuk tk-paylas', 'share', 'Toplantı notunu paylaş', () => toplantiyiPaylas(r)));
    if (!gecmis) li.append(dugme('tk-kucuk', 'takvim', 'Telefon takvimine ekle', () => takvimeVer(r)));
    /* kendi gününde hatırlatma tamamen silinebilir; vakti geçenin yalnız uyarısı da silinebilir */
    if (yer === 'gun' && !r.toplanti) {
      if (gecmis) {
        const alt = el('div', 'tk-eylem');
        if (!r.sessiz) alt.appendChild(eylemDugme('', 'zil', 'Uyarıyı sil', () => uyariSil(r)));
        alt.appendChild(eylemDugme('sil', 'cop', 'Tamamen sil', () => tamamenSil(r)));
        li.appendChild(alt);
      } else li.appendChild(dugme('tk-kucuk tk-sil', 'cop', 'Hatırlatmayı sil', () => tamamenSil(r)));
    }
    li.metinAl = () => kayitYazisi(r); // uzun basınca kopyalanacak yazı
    return li;
  }
  function tatilSatiri(x, onek) {
    const li = el('li', `tk-satir tatil ${x.type}`);
    const m = el('span', 'tk-metin');
    m.append(el('b', '', x.name), el('small', '', [onek, TUR_AD[x.type] || 'Özel gün'].filter(Boolean).join(' · ')));
    li.append(el('span', 'tk-tatil-nokta'), m);
    return li;
  }
  /** Bekleyenleri renkli gruplara ayırır; vurgulu kayıtlardan saati gelmiş olanlar en üste alınır. */
  function grupla(liste, d, vurgulu) {
    const h = gunden(d.bugun); h.setDate(h.getDate() + 7);
    const hafta = gunKey(h);
    const g = GRUPLAR.map(([id, ad, ozet]) => ({ id, ad, ozet, liste: [] }));
    const [simdi, bugun, yakin, sonra] = g;
    for (const r of liste) {
      if (vurgulu && vurgulu.has(r.id) && r.t === d.bugun && r.s && r.s <= d.saat) simdi.liste.push(r);
      else if (r.t === d.bugun) bugun.liste.push(r);
      else if (r.t <= hafta) yakin.liste.push(r);
      else sonra.liste.push(r);
    }
    return g.filter((x) => x.liste.length);
  }
  function grupSatirlari(gruplar, yer, d) {
    return gruplar.flatMap((g) => {
      const bas = el('li', `tk-grup g-${g.id}`);
      bas.append(el('span', '', g.ad), el('b', '', String(g.liste.length)));
      return [bas, ...g.liste.map((r) => { const li = kayitSatiri(r, yer, d); li.classList.add('g-' + g.id); return li; })];
    });
  }

  // ---------------------------------------------------------------- takvim penceresi
  function haritaKur(liste) {
    harita = new Map();
    const al = (k) => { let x = harita.get(k); if (!x) harita.set(k, (x = { hat: 0, top: 0, eski: 0, sessiz: 0, ogle: false })); return x; };
    const d = durum();
    for (const r of liste) {
      if (r.toplanti) al(r.t).top++;
      else if (r.ok) continue;
      else if (!gecmisMi(r, d)) al(r.t).hat++;
      else if (r.sessiz) al(r.t).sessiz++;
      else al(r.t).eski++;
    }
    if (OG()) for (const k of OG().gunler()) al(k).ogle = true;
    dogumGunuMu = P() ? P().isaretci() : null; // her yıl yinelenir: gün gün sorulur
  }
  const gunIsareti = (k) => {
    const x = harita.get(k);
    return dogumGunuMu && dogumGunuMu(k) ? { ...x, dg: true } : x || null;
  };
  function gunCiz() {
    if (!$('dlg-takvim').open) return;
    const gun = secili || new Date(), k = gunKey(gun), d = durum();
    $('tk-gun-baslik').textContent = k === d.bugun ? `Bugün · ${uzunGun(gun)}` : uzunGun(gun);
    const dogum = P() ? P().gunde(k).map((x) => P().satir(x)) : [];
    const satirlar = [...dogum, ...T().tatiller(gun).map((x) => tatilSatiri(x, '')), ...tumu().filter((r) => r.t === k).map((r) => kayitSatiri(r, 'gun', d))];
    $('tk-gun-liste').replaceChildren(...satirlar);
    if (OG()) OG().gunCiz(k);
  }
  function bekleyenCiz() {
    if (!$('dlg-takvim').open) return;
    const d = durum();
    const liste = tumu().filter((r) => bekler(r, d));
    const dogum = P() ? P().yaklasan(30) : [];
    const satirlar = grupSatirlari(grupla(liste, d), 'bekleyen', d);
    if (dogum.length) {
      const bas = el('li', 'tk-grup g-dogum');
      bas.append(el('span', '', '🎂 Doğum günleri · 30 gün'), el('b', '', String(dogum.length)));
      satirlar.push(bas, ...dogum.map((x) => { const li = P().satir(x); li.classList.add('g-dogum'); return li; }));
    }
    $('tk-yaklasan').hidden = !satirlar.length;
    $('tk-yaklasan-liste').replaceChildren(...satirlar);
  }
  function sayacCiz() {
    $('tk-top-sayi').textContent = String(toplantilar().length || '');
    $('tk-ogle-sayi').textContent = String((OG() && OG().gunler().length) || '');
  }
  /* iki cihazın eşitlenip eşitlenmediği takvimde açıkça yazar */
  function esitlemeCiz() {
    if (!api || !api.acik() || !$('dlg-takvim').open || !api.esitleme) return;
    const e = api.esitleme();
    const durum_ = !e.acik ? 'kapali' : e.hata ? 'hata' : 'acik';
    $('tk-esit').dataset.durum = $('tk-ayar').dataset.durum = durum_;
    $('tk-ayar-ozet').textContent = !e.acik ? '⚠️ Eşitleme kapalı · uyarılar' : e.hata ? '⚠️ Eşitleme yapılamadı' : '✓ Telefon ve bilgisayar eşitli · uyarılar';
    $('tk-esit-yazi').textContent = !e.acik ? 'Bu cihazda eşitleme kapalı: buraya yazdıkların öteki cihaza gitmez.'
      : e.hata ? `Eşitleme yapılamadı: ${e.hata}`
        : `Telefon ve bilgisayar eşitleniyor${e.son ? ` · son eşitleme ${saatKey(new Date(e.son))}` : ''}.`;
    $('tk-esit-dugme').textContent = e.acik ? 'Şimdi eşitle' : 'Eşitlemeyi aç';
  }
  function esitleDokun() {
    const e = api.esitleme();
    if (e.acik) { api.esitle(); return; }
    $('dlg-takvim').close();
    api.ayarlar();
  }
  function pencereCiz() {
    haritaKur(tumu());
    T().isaretleriYenile();
    gunCiz();
    bekleyenCiz();
    sayacCiz();
    esitlemeCiz();
  }
  function izinCiz() {
    const rozet = 'setAppBadge' in navigator, bildirim = typeof Notification !== 'undefined';
    let yazi, sor = false;
    if (!rozet && !bildirim) yazi = 'Ana ekran simgesinde sayı görmek için uygulamayı ana ekrana ekleyip oradan aç.';
    else if (!bildirim || Notification.permission === 'granted') yazi = 'Simgede sayı açık: bekleyenlerin sayısı uygulama simgesinde de görünür.';
    else if (Notification.permission === 'denied') yazi = 'Bildirim izni kapalı. Simgede sayı için cihazın bildirim ayarlarından bu uygulamaya izin ver.';
    else { yazi = 'Bekleyenlerin sayısı ana ekrandaki RaDe simgesinde de görünsün.'; sor = true; }
    $('tk-simge-yazi').textContent = yazi;
    $('tk-izin').hidden = !sor;
  }
  async function izinIste() {
    try { await Notification.requestPermission(); } catch { /* yok say */ }
    rozetDegeri = null; // izinden sonra simgeye yeniden yazılır
    tik();
    izinCiz();
  }
  function ac() {
    if (!api.acik() || $('dlg-takvim').open) return;
    api.dokun();
    formKapat();
    if (OG()) OG().formKapat();
    haritaKur(tumu());
    $('dlg-takvim').showModal();
    T().tak($('tk-yuva'), { isaret: gunIsareti, secim: (g) => { secili = g; gunCiz(); } });
    bekleyenCiz();
    sayacCiz();
    esitlemeCiz();
    izinCiz();
    $('dlg-takvim').scrollTop = 0;
  }
  function pencereKapandi() {
    if ($('dlg-takvim').open) return;
    T().birak();
    secili = null;
    formKapat();
    if (OG()) OG().formKapat();
  }

  // ---------------------------------------------------------------- toplantı notları ve yemek günlüğü listesi
  function toplantiListesi(kutu) {
    const d = durum();
    let ay = '', ul = null;
    const parcalar = [];
    for (const r of toplantilar()) {
      const g = gunden(r.t);
      const a = g.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
      if (a !== ay) { ay = a; ul = el('ul', 'defter-ul'); parcalar.push(el('h3', 'defter-ay', a), ul); }
      const li = el('li', 'defter-satir');
      const tarih = dugme('defter-gun', null, `${uzunGun(g)} gününe git`, () => { $('dlg-defter').close(); T().gunSec(g); });
      tarih.append(el('b', '', String(g.getDate())), el('small', '', g.toLocaleDateString('tr-TR', { weekday: 'short' })));
      const metin = dugme('defter-metin', null, null, () => toplantiyiAc(r));
      metin.append(el('b', '', r.baslik));
      const alt = [r.s, r.t > d.bugun ? 'yaklaşıyor' : '', r.arsiv ? 'arşivde' : ''].filter(Boolean).join(' · ');
      if (alt) metin.append(el('small', '', alt));
      if (r.detay) metin.append(el('span', 'tk-detay', r.detay));
      li.append(tarih, metin, dugme('tk-kucuk tk-paylas', 'share', 'Toplantı notunu paylaş', () => toplantiyiPaylas(r)));
      li.metinAl = () => kayitYazisi(r);
      ul.append(li);
    }
    kutu.replaceChildren(...parcalar);
  }
  function defterCiz() {
    if (!api.acik()) return;
    const top = defter === 'top';
    const n = top ? toplantilar().length : OG().gunler().length;
    $('defter-baslik').textContent = top ? 'Toplantı notlarım' : 'Yemek günlüğüm';
    $('defter-ust').textContent = top ? 'Ajandam' : 'Yalnız sana özel';
    $('defter-ozet').textContent = n ? `${n} ${top ? 'not' : 'gün'} · en yenisi üstte` : '';
    $('defter-kopya').hidden = !n;
    $('defter-bos').hidden = !!n;
    $('defter-bos').textContent = top ? 'Henüz toplantı notu yok. Takvimde güne dokunup “Toplantı notu” düğmesine bas.' : 'Henüz yazmadın. Takvimde bir güne dokunup “Ne yedin?” düğmesine bas.';
    if (top) toplantiListesi($('defter-liste')); else OG().defterCiz($('defter-liste'));
  }
  function defterAc(tur) {
    api.dokun();
    defter = tur;
    defterCiz();
    $('dlg-defter').showModal();
    $('dlg-defter').scrollTop = 0;
  }
  function defterKopya() {
    const yazi = defter === 'top' ? toplantilar().map(kayitYazisi).join('\n\n——————\n\n') : OG().defterMetni();
    if (yazi) api.kopyala(yazi, defter === 'top' ? 'Toplantı notları' : 'Yemek günlüğü');
  }

  // ---------------------------------------------------------------- toplantı notu: Not Defteri'nin toplantı sayfası
  function yeniToplanti() {
    api.dokun();
    formKapat();
    window.AnahtarNot.toplantiAc({ t: gunKey(secili || new Date()) });
  }
  function toplantiyiAc(r) {
    api.dokun();
    if ($('dlg-uyari').open) $('dlg-uyari').close();
    window.AnahtarNot.toplantiAc(r.kaynak === 'not' ? { id: r.id } : { eski: takvimdekiler().find((x) => x.id === r.id) || r });
  }
  function toplantiyiPaylas(r) { api.dokun(); window.AnahtarNot.toplantiPaylas(r); }
  /* eski takvim toplantı kaydı nota taşındı (ya da silindi) */
  async function tasindi(id) {
    if (!api || !api.acik() || !takvimdekiler().some((x) => x.id === id)) return;
    await api.sil(id);
    yenile();
  }
  function gunuGoster(t) { if (api && $('dlg-takvim').open && TARIH.test(t)) T().gunSec(gunden(t)); }

  // ---------------------------------------------------------------- hatırlatma ekleme, düzenleme: kendi ekranında
  function formAc(r) {
    api.dokun();
    duzenlenen = r;
    $('tk-f-ust').textContent = r ? 'Hatırlatmayı düzenle' : 'Yeni hatırlatma';
    $('tk-f-baslik').value = r ? r.baslik : '';
    $('tk-f-detay').value = r ? r.detay || '' : '';
    $('tk-f-tarih').value = r ? r.t : gunKey(secili || new Date());
    $('tk-f-saat').value = r ? r.s : '';
    $('tk-f-hata').textContent = '';
    $('tk-f-sil').hidden = !r;
    const d = $('dlg-hatirlatma');
    if (!d.open) d.showModal();
    d.scrollTop = 0;
    if (!r) $('tk-f-baslik').focus();
  }
  function formKapat() {
    duzenlenen = null;
    if ($('dlg-hatirlatma').open) $('dlg-hatirlatma').close();
  }
  function formKapandi() {
    if ($('dlg-hatirlatma').open) return;
    duzenlenen = null;
    for (const id of ['tk-f-baslik', 'tk-f-detay', 'tk-f-tarih', 'tk-f-saat']) $(id).value = '';
    $('tk-f-hata').textContent = '';
  }
  function duzenle(r) {
    if (r.toplanti) { toplantiyiAc(r); return; }
    for (const id of ['dlg-uyari', 'dlg-defter']) if ($(id).open) $(id).close();
    ac();
    T().gunSec(gunden(r.t));
    formAc(r);
  }
  async function formKaydet(ev) {
    ev.preventDefault();
    if (!api.acik()) return;
    const detay = $('tk-f-detay').value.trim();
    const baslik = $('tk-f-baslik').value.trim() || detay.split('\n')[0].slice(0, 80).trim();
    const t = $('tk-f-tarih').value, s = $('tk-f-saat').value;
    if (!baslik) { $('tk-f-hata').textContent = 'Neyi hatırlatayım? Kısaca yaz.'; $('tk-f-baslik').focus(); return; }
    if (!TARIH.test(t)) { $('tk-f-hata').textContent = 'Bir tarih seç.'; $('tk-f-tarih').focus(); return; }
    const eski = duzenlenen;
    const ayniZaman = !!eski && eski.t === t && eski.s === s;
    const r = { id: eski ? eski.id : ON + crypto.randomUUID(), baslik, t, s: SAAT.test(s) ? s : '', ok: ayniZaman && eski.ok, sessiz: ayniZaman && eski.sessiz, toplanti: false, detay };
    duyuruldu(r.id, r.t, r.s); // geçmiş bir vakte eklenirse hemen uyarı penceresi açılmaz
    formKapat();
    await api.yaz(alanlar(r));
    api.bildir(`Hatırlatma ${eski ? 'güncellendi' : 'eklendi'}`);
    if ($('dlg-takvim').open) T().gunSec(gunden(r.t));
    yenile();
  }
  async function formSil() {
    const r = duzenlenen;
    if (!r || !confirm(`“${r.baslik}” hatırlatması silinsin mi?`)) return;
    formKapat();
    await api.sil(r.id);
    api.bildir('Hatırlatma silindi');
    yenile();
  }
  async function bitirDegistir(r) {
    api.dokun();
    if (r.kaynak === 'not') await window.AnahtarNot.hatirlatBitir(r.id, !r.ok);
    else {
      const guncel = takvimdekiler().find((x) => x.id === r.id);
      if (!guncel) return;
      await api.yaz(alanlar({ ...guncel, ok: !r.ok }));
    }
    yenile();
  }
  /* vakti geçmiş hatırlatmanın uyarısı kalkar; kayıt takvimde, kendi gününde sade durur */
  async function uyariSil(r) {
    api.dokun();
    if (r.kaynak === 'not') await window.AnahtarNot.hatirlatSustur(r.id);
    else {
      const guncel = takvimdekiler().find((x) => x.id === r.id);
      if (!guncel) return;
      await api.yaz(alanlar({ ...guncel, sessiz: true }));
    }
    api.bildir('Uyarısı silindi; kayıt takvimde duruyor.');
    yenile();
  }
  async function tamamenSil(r) {
    api.dokun();
    const notta = r.kaynak === 'not';
    if (!confirm(notta ? `“${r.baslik}” notunun hatırlatması silinsin mi? Not silinmez.` : `“${r.baslik}” hatırlatması tamamen silinsin mi?`)) return;
    if (notta) await window.AnahtarNot.hatirlatSil(r.id);
    else await api.sil(r.id);
    api.bildir('Hatırlatma silindi');
    yenile();
  }
  function notaGit(id) {
    for (const d of ['dlg-uyari', 'dlg-defter', 'dlg-takvim']) if ($(d).open) $(d).close();
    api.notaGit(id);
  }
  function takvimeVer(r) {
    api.dokun();
    window.AnahtarNot.takvimeVer(r.id, r.baslik, r.t, r.s, r.detay);
  }

  // ---------------------------------------------------------------- ana ekrandaki “Bugün” kartı (Hızlı Bilgi'nin tepesinde)
  /* tarih, bu haftanın yedi günü, seçili günün kayıtları, kısa yoldan ekleme ve yaklaşanlar; “Tüm ay” takvimi açar */
  const GUN_KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  let ozetGun = null;   // kartta seçili gün; null = bugün
  let ozetBugun = '';   // kartın çizildiği gün: gece yarısından sonra yeniden çizilir
  const gunFarki = (a, b) => Math.round((gunden(b) - gunden(a)) / 86400000);
  /** Bugünden sonraki ilk kayıtlar: bekleyen hatırlatma ve toplantılar, resmî tatiller, doğum günleri */
  function yaklasanlar(d, hepsi, adet) {
    const liste = hepsi.filter((r) => bekler(r, d) && r.t > d.bugun).map((r) => ({ t: r.t, ad: r.baslik, tur: r.toplanti ? 'top' : 'hat' }));
    const gun = gunden(d.bugun);
    let onceki = '';
    for (let i = 1; i <= 60 && T(); i++) {
      gun.setDate(gun.getDate() + 1);
      for (const x of T().tatiller(gun)) {
        if (x.type !== 'resmi' || x.name === onceki) continue; // birkaç gün süren bayram bir kez yazılır
        onceki = x.name;
        liste.push({ t: gunKey(gun), ad: x.name, tur: 'tatil' });
      }
    }
    if (P()) for (const x of P().yaklasan(30)) if (x.gun > 0) { const g = gunden(d.bugun); g.setDate(g.getDate() + x.gun); liste.push({ t: gunKey(g), ad: `${x.ad} · doğum günü`, tur: 'dogum' }); }
    return liste.sort((a, b) => a.t.localeCompare(b.t)).slice(0, adet);
  }
  function ozetEkle(tur, k) {
    const acikti = $('dlg-takvim').open;
    secili = gunden(k);
    if (tur === 'hat') formAc(null);
    else if (tur === 'top') yeniToplanti();
    else { if (!acikti) ac(); T().gunSec(gunden(k)); $('tk-ne-yedin').click(); return; }
    if (!acikti) secili = null; // takvim penceresi kapalıyken seçili gün tutulmaz
  }
  function ozetCiz() {
    const kutu = $('tk-ozet');
    if (!kutu) return;
    if (!api || !api.acik()) { kutu.replaceChildren(); kutu.hidden = true; ozetBugun = ''; return; }
    const d = durum(), hepsi = tumu(), bugun = gunden(d.bugun);
    haritaKur(hepsi);
    const ilk = new Date(bugun); ilk.setDate(bugun.getDate() - (bugun.getDay() + 6) % 7); // pazartesi
    const hafta = Array.from({ length: 7 }, (_, i) => { const x = new Date(ilk); x.setDate(ilk.getDate() + i); return x; });
    if (!ozetGun || !hafta.some((x) => gunKey(x) === ozetGun)) ozetGun = d.bugun;
    ozetBugun = d.bugun;
    const k = ozetGun, gun = gunden(k);

    const ust = el('div', 'tko-ust');
    const tarih = el('span', 'tko-tarih');
    tarih.append(el('b', '', String(bugun.getDate())), el('small', '', bugun.toLocaleDateString('tr-TR', { month: 'short' }).replace('.', '')));
    const ad = el('span', 'tko-ad');
    ad.append(el('b', '', bugun.toLocaleDateString('tr-TR', { weekday: 'long' })), el('small', '', ($('jrWeek') && $('jrWeek').textContent) || bugun.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })));
    const ay = dugme('tko-ay', 'ajanda', null, ac);
    ay.appendChild(el('span', '', 'Tüm ay'));
    ust.append(tarih, ad, ay);

    const serit = el('div', 'tko-hafta');
    serit.setAttribute('role', 'group');
    serit.setAttribute('aria-label', 'Bu hafta');
    for (const x of hafta) {
      const xk = gunKey(x), is = gunIsareti(xk), tatil = T() ? T().tatiller(x).some((t) => t.type === 'resmi') : false;
      const b = dugme('tko-gun' + (xk === d.bugun ? ' bugun' : '') + (xk === k ? ' secili' : '') + (tatil ? ' tatil' : ''), null, uzunGun(x), () => { ozetGun = xk; ozetCiz(); const s = $('tk-ozet').querySelector('.tko-gun.secili'); if (s) s.focus({ preventScroll: true }); });
      b.setAttribute('aria-pressed', String(xk === k));
      const nokta = el('i', 'tko-nokta' + (is && (is.hat || is.top || is.dg) ? ' var' : is && (is.eski || is.ogle) ? ' soluk' : ''));
      b.append(el('small', '', GUN_KISA[x.getDay()]), el('b', '', String(x.getDate())), nokta);
      serit.appendChild(b);
    }

    const bas = el('h3', 'tko-bas', k === d.bugun ? `Bugün · ${uzunGun(gun)}` : uzunGun(gun));
    const dogum = P() ? P().gunde(k).map((x) => P().satir(x)) : [];
    const satirlar = [...dogum, ...(T() ? T().tatiller(gun).map((x) => tatilSatiri(x, '')) : []), ...hepsi.filter((r) => r.t === k).map((r) => kayitSatiri(r, 'gun', d))];
    const liste = el('ul', 'tk-liste tko-liste');
    liste.append(...satirlar);
    const bos = el('p', 'tko-bos', 'Bu gün için kayıt yok.');
    bos.hidden = satirlar.length > 0;

    const ekle = el('div', 'tko-ekle');
    const hat = dugme('tko-e ana', 'plus', null, () => ozetEkle('hat', k)); hat.appendChild(el('span', '', 'Hatırlatma'));
    const top = dugme('tko-e', null, null, () => ozetEkle('top', k)); top.textContent = 'Toplantı notu';
    const yemek = dugme('tko-e', null, null, () => ozetEkle('ogle', k)); yemek.textContent = 'Ne yedin?';
    ekle.append(hat, top, yemek);

    const dugumler = [ust, serit, bas, liste, bos, ekle];
    const yakin = yaklasanlar(d, hepsi, 3);
    if (yakin.length) {
      const kap = el('div', 'tko-yakin');
      kap.appendChild(el('h3', 'tko-bas', 'Yaklaşanlar'));
      for (const y of yakin) {
        const s = dugme('tko-y ' + y.tur, null, null, () => { ac(); T().gunSec(gunden(y.t)); });
        const n = gunFarki(d.bugun, y.t);
        s.append(el('small', '', kisaGun(y.t)), el('span', '', y.ad), el('b', '', n === 1 ? 'yarın' : `${n} gün`));
        kap.appendChild(s);
      }
      dugumler.push(kap);
    }
    kutu.replaceChildren(...dugumler);
    kutu.hidden = false;
  }

  // ---------------------------------------------------------------- uygulama ile bağlantı
  /** Kayıtlar değişince (ekleme, eşitleme, not kaydı) her şey yenilenir */
  function yenile() {
    if (!api) return;
    ozetCiz();
    if (api.acik()) {
      planYaz(tumu());
      if ($('dlg-takvim').open) pencereCiz();
      if ($('dlg-defter').open) defterCiz();
      if ($('dlg-uyari').open) uyariCiz();
    }
    tik();
  }
  function girildi() {
    ozetGun = null;
    ozetCiz();
    clearTimeout(girisZamani);
    girisZamani = setTimeout(girisUyarisi, 700); // ana ekran çizildikten sonra
  }
  function kilitlendi() {
    girildiMi = false;
    clearTimeout(girisZamani);
    ozetGun = null; ozetBugun = '';
    if ($('tk-ozet')) { $('tk-ozet').replaceChildren(); $('tk-ozet').hidden = true; }
    for (const id of ['dlg-hatirlatma', 'dlg-uyari', 'dlg-defter', 'dlg-takvim']) if ($(id).open) $(id).close();
    T().birak();
    formKapat();
    formKapandi();
    if (OG()) OG().temizle();
    uyaridakiler = bosUyari();
    harita = new Map();
    dogumGunuMu = null;
    secili = null;
    for (const id of ['tk-gun-liste', 'tk-yaklasan-liste', 'tk-uyari-liste', 'defter-liste']) $(id).replaceChildren();
    for (const id of ['tk-gun-baslik', 'tk-uyari-ozet', 'tk-top-sayi', 'tk-ogle-sayi']) $(id).textContent = '';
  }
  /** Saati geçmiş bir zamana kurulan hatırlatma için hemen pencere açılmaz */
  function duyuruldu(id, t, s) {
    const d = durum(), r = { id, t, s: s || '' };
    if (vakti(r, d)) gorulduYaz([anahtari(r, d)]);
  }
  function cihazdanSil() {
    try { localStorage.removeItem(LS_PLAN); localStorage.removeItem(LS_GORULEN); } catch { /* yok say */ }
    plan = [];
    if ('clearAppBadge' in navigator) navigator.clearAppBadge().catch(() => {});
  }
  function baslat(verilen) {
    if (api) return; // yalnızca uygulama bir kez bağlar
    api = verilen;
    $('tk-ac').addEventListener('click', ac);
    $('tk-ekle').addEventListener('click', () => formAc(null));
    $('tk-ekle-not').addEventListener('click', yeniToplanti);
    $('tk-form').addEventListener('submit', formKaydet);
    $('tk-f-vazgec').addEventListener('click', formKapat);
    $('tk-f-sil').addEventListener('click', formSil);
    $('dlg-hatirlatma').addEventListener('close', formKapandi);
    $('tk-izin').addEventListener('click', izinIste);
    $('tk-top-liste').addEventListener('click', () => defterAc('top'));
    $('tk-ogle-liste').addEventListener('click', () => defterAc('ogle'));
    $('defter-kopya').addEventListener('click', defterKopya);
    $('tk-esit-dugme').addEventListener('click', esitleDokun);
    $('tk-uyari-takvim').addEventListener('click', () => { $('dlg-uyari').close(); ac(); });
    $('dlg-takvim').addEventListener('close', pencereKapandi);
    $('dlg-defter').addEventListener('close', () => { if (!$('dlg-defter').open) $('defter-liste').replaceChildren(); });
    $('dlg-uyari').addEventListener('close', () => { if (!$('dlg-uyari').open) uyaridakiler = bosUyari(); });
    $('jr-hatirlat').addEventListener('click', () => $('unlock-pw').focus());
    document.addEventListener('visibilitychange', tik);
    setInterval(tik, ARALIK);
  }

  window.AnahtarTakvim = Object.freeze({ baslat, ciz: yenile, ekran: tik, girildi, kilitlendi, duyuruldu, cihazdanSil, esitlemeCiz, tasindi, gunuGoster, toplantilar: () => toplantilar(), toplantiAc: (r) => toplantiyiAc(r) });
})();
