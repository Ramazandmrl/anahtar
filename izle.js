/*
 * RaDe · Tüm eserler sayfası (izle.html) ve uygulamadaki ▶ düğmesi
 * Bütün yapıtlar tek yerde, v64'te yeniden koyu zeminde: üstte başlık adları ve her birinin eser sayısı (Tümü, Yeni eklenenler,
 * Filmler, Şiirler, Hikâyeler); altında tek büyük "sırayla izle", yanında küçük düğmeler (filmler, karışık, seçerek) ve sıralama
 * (konuya göre · en yeni · en eski). Bir başlığa basınca o başlığın bütün çalışmaları alt başlıklarıyla (ya da eklenme günüyle),
 * numaralı ve alt alta gelir. Her kartta eklendiği gün yazar. Film ve hikâye oynatıcısında önceki/sonraki ve "küçük ekran" vardır.
 * v78: filmler ve hikâyeler tek sırada (KUYRUK): her başlığın ve alt başlığın "sırayla izle/dinle" düğmesi, karışık ve seçerek oynatma
 * filmleri de alır; bir karta dokununca o karttan başlayıp listenin sonuna kadar sürer, biten eserin ardından sıradaki kendiliğinden gelir.
 * Şifre istemez, kasadan hiçbir şey okumaz. İçerik listesi ve eklenme tarihleri izle-veri.js'te; hikâyelerin kendisi sesli-veri.js'te.
 * Aynı içerik iki yerde açılır: izle.html (paylaşılabilir bağlantı) ve uygulamada Gmail simgesinin yanındaki ▶ (tam ekran pencere).
 */
window.RadeIzle = (() => {
  'use strict';
  const V = () => window.RadeIzleVeri || { eklenme: [], videolar: [] };
  /* eklenme tarihleri (izle-veri.js): listede olmayan çalışma "kalan" işaretli eklemenin tarihini alır */
  const eklemeler = () => V().eklenme || [];
  const ekleme = (id) => { const E = eklemeler(); return E.find((e) => e.ogeler.includes(id)) || E.find((e) => e.kalan) || E[E.length - 1] || { tarih: '', ogeler: [] }; };
  const gunAyYil = (t) => (t ? `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}` : '');
  /** çalışmanın eklendiği gün, gg.aa.yyyy (bilinmiyorsa boş) */
  const tarih = (id) => gunAyYil(ekleme(id).tarih);
  const S = () => window.AnahtarSesli;
  const hikayeler = () => window.AnahtarSesliVeri || [];
  const ADRES = 'izle.html';
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  const OYNAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>';
  const KAPAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const sure = (s) => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const dakika = (l) => Math.round(l.reduce((t, x) => t + x.sure, 0) / 60);

  /* ---------------------------------------------------------------- içerik: bütün çalışmalar tek listede */
  /* Başlık düğmeleri: her çalışmanın bir üst başlığı (ust) ve onun altında bir alt başlığı (bolum) vardır.
     Filmlerin alt başlığı izle-veri.js'teki "grup", hikâyelerinki sesli-veri.js'teki bölüm adıdır. */
  const HIKAYE_SIRA = ['Roman Kahramanları', 'Şiirlerin Hikâyeleri', 'Büyük Aşklar', 'Tarihî Şahsiyetler', 'Özgün Kısa Hikâyeler', 'Beyaz At’ın Yolu', 'Günlük Hikâyeler', 'Şambayat’ın Hikâyesi'];
  const TUR = { 'Şiirler': 'Şiir', 'Şiirlerin Hikâyeleri': 'Şiirin hikâyesi', 'Roman Kahramanları': 'Roman kahramanı', 'Tarihî Şahsiyetler': 'Tarih', 'Büyük Aşklar': 'Büyük aşk', 'Özgün Kısa Hikâyeler': 'Özgün hikâye', 'Beyaz At’ın Yolu': 'Samuray hikâyesi', 'Günlük Hikâyeler': 'Günlük hikâye', 'Şambayat’ın Hikâyesi': 'Memleket tarihi' };
  const BASLIKLAR = [['tumu', 'Tümü'], ['yeni', 'Yeni eklenenler', 'Yeni'], ['filmler', 'Filmler'], ['siirler', 'Şiirler'], ['hikayeler', 'Hikâyeler']]; // üçüncü: sayı kutusundaki kısa ad
  /** en yeni ekleme başta; aynı gün eklenenler izle-veri.js'teki sırayla. video: film (sırayla izlemeye ve seçime girmez) */
  function tumu() {
    const L = [
      ...(V().videolar || []).map((v) => ({ id: v.id, video: v, ust: 'filmler', bolum: v.grup || 'Kısa filmler', tur: 'Film', baslik: v.baslik, alt: v.alt, kapak: v.kapak, sure: v.sure, dik: v.dik, ac: () => videoAc(v) })),
      ...hikayeler().map((w) => ({ id: w.id, ust: w.kat === 'Şiirler' ? 'siirler' : 'hikayeler', bolum: w.kat, tur: TUR[w.kat] || w.kat, baslik: w.baslik, alt: w.alt, kapak: `sesli/kapak/${w.id}.jpg`, sure: w.sure, ac: () => S().ac(w.id, { acilis: true }) })),
    ];
    const E = eklemeler();
    L.forEach((x, i) => { const e = ekleme(x.id), s = e.ogeler.indexOf(x.id), g = E.indexOf(e); x.gun = e.tarih; x.tarih = gunAyYil(e.tarih); x.grupNo = g < 0 ? E.length : g; x.sira = s < 0 ? 1000 + i : s; });
    return L.sort((a, b) => (a.gun < b.gun ? 1 : a.gun > b.gun ? -1 : a.grupNo - b.grupNo || a.sira - b.sira));
  }
  function ozet() {
    const L = tumu();
    return `${L.length} eser · ${dakika(L)} dakika`;
  }
  /** v64: en son eklenen film (uygulamadaki Sesli Hikâyeler bölümünün başında durur) */
  function sonFilm() {
    const f = tumu().find((x) => x.video);
    return f ? { id: f.id, baslik: f.baslik, alt: f.alt, kapak: f.kapak, sure: f.sure, tarih: f.tarih, dik: !!f.dik } : null;
  }
  function film(id) { const v = (V().videolar || []).find((x) => x.id === id); if (v) videoAc(v); }
  /** alt başlıklar, sayfadaki sırayla: [{ ust, ad, L }] */
  function bolumler(L) {
    const B = [], ekle = (ust, ad) => { const G = L.filter((x) => x.ust === ust && x.bolum === ad); if (G.length) B.push({ ust, ad, L: G }); };
    const adlar = (ust, once) => once.concat([...new Set(L.filter((x) => x.ust === ust).map((x) => x.bolum))].filter((b) => !once.includes(b)));
    for (const ad of adlar('filmler', (V().videolar || []).map((v) => v.grup || 'Kısa filmler').filter((g, i, a) => a.indexOf(g) === i))) ekle('filmler', ad);
    ekle('siirler', 'Şiirler');
    for (const ad of adlar('hikayeler', HIKAYE_SIRA)) ekle('hikayeler', ad);
    return B;
  }

  /* ---------------------------------------------------------------- sayfa gövdesi */
  const KUTULAR = new Set(); // çizilmiş gövdeler: oynatıcı kapanınca "dinlendi" işaretleri ve "sürdür" satırı tazelenir
  const SECILI = 'rade.izle.baslik'; // son açılan başlık: sayfa yenilense de, oynatıcıdan dönülse de aynı başlık açık kalır
  /* v78: tek sıra: filmler ve sesli hikâye/şiirler aynı kuyrukta, biri bitince sıradaki (film ya da hikâye) kendiliğinden başlar.
     Kartlara dokununca o karttan başlayıp gösterilen listenin sonuna kadar sürer. */
  const KUYRUK = { L: null, i: 0 };
  const siraAraci = () => ({
    konum: () => `${KUYRUK.i + 1}/${KUYRUK.L.length}`,
    komsu: (y) => { const x = KUYRUK.L && KUYRUK.L[KUYRUK.i + y]; return x ? { id: x.id, baslik: x.baslik, film: !!x.video } : null; },
    git: (y) => git(KUYRUK.i + y),
    gitSesli: (y) => { for (let j = KUYRUK.i + y; j >= 0 && j < KUYRUK.L.length; j += y) if (!KUYRUK.L[j].video) return git(j); return false; }, // ekran kapalıyken filmler atlanır
  });
  function git(j) {
    if (!KUYRUK.L || j < 0 || j >= KUYRUK.L.length) return false;
    KUYRUK.i = j;
    const x = KUYRUK.L[j];
    if (x.video) videoAc(x.video, null, false, true);
    else if (S()) S().ac(x.id, { sira: siraAraci(), acilis: true });
    return true;
  }
  const cal = (l, i = 0) => { l = l.filter(Boolean); if (!l.length) return; KUYRUK.L = l.slice(); git(Math.max(0, i)); };
  /* "17 film, 51 hikâye ve şiir" ve fiil: film izlenir, hikâye ve şiir dinlenir */
  /* "17 film, 21 şiir, 30 hikâye": başlıklardaki sayılarla aynı; tek türse yalnız o ("17 film") */
  const icindekiler = (l) => { const n = (u) => l.filter((x) => x.ust === u).length, f = n('filmler'), s = n('siirler'), h = n('hikayeler'); return [f ? `${f} film` : '', s ? `${s} şiir` : '', h ? `${h} hikâye` : ''].filter(Boolean).join(', '); };
  const turSayisi = (l) => new Set(l.map((x) => x.ust)).size;
  const fiil = (l) => { const f = l.some((x) => x.video), h = l.some((x) => !x.video); return f && h ? 'izle ve dinle' : f ? 'izle' : 'dinle'; };
  const karistir = (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function resim(src) { const i = el('img'); i.alt = ''; i.decoding = 'async'; i.src = src; return i; }
  const sayi = (n) => `${n} eser`;
  /* v64: sıralama: konu başlıklarına göre ya da yapım (eklenme) tarihine göre; seçim bu cihazda saklanır */
  const SIRA = 'rade.izle.sira';
  const SIRALAR = [['konu', 'Konuya göre'], ['yeni', 'En yeni'], ['eski', 'En eski']];
  const IK_KARISIK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3c4 0 6 10 10 10h3M4 17h3c1.600 0 2.800-1.600 3.800-3.500M14.200 9.500C15.200 8 16.200 7 17 7h3M17 4l3 3-3 3M17 14l3 3-3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const IK_SEC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h10M4 12h10M4 18h7M16 16l2.500 2.500L22 14" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /** kap: içeriğin yerleşeceği öge (izle.html'de <main>, uygulamada ▶ penceresi) */
  function doldur(kap) {
    const kok = el('div', 'izc');
    let b = 'tumu', s = 'konu';
    try { b = sessionStorage.getItem(SECILI) || b; s = localStorage.getItem(SIRA) || s; } catch { /* yok say */ }
    kok._d = { sec: null, baslik: BASLIKLAR.some((x) => x[0] === b) ? b : 'tumu', sira: SIRALAR.some((x) => x[0] === s) ? s : 'konu' };
    kap.appendChild(kok);
    KUTULAR.add(kok);
    ciz(kok);
  }
  function ciz(kok) {
    const D = kok._d, L = tumu();
    if (!L.length || !S()) { kok.replaceChildren(el('p', 'izc-not', 'Hikâyeler yüklenemedi. Sayfayı yenile.')); return; }
    D.L = L;
    const B = bolumler(L), yeni = L.filter((x) => x.grupNo === L[0].grupNo); // en son ekleme (aynı gün iki ekleme olabilir)
    const icerik = (id) => (id === 'tumu' ? L : id === 'yeni' ? yeni : L.filter((x) => x.ust === id));
    if (!icerik(D.baslik).length) D.baslik = 'tumu';
    /* başlık düğmeleri: v64'te her birinde kaç eser olduğu yazar */
    const dugmeler = el('nav', 'izc-basliklar');
    dugmeler.setAttribute('aria-label', 'Başlıklar');
    for (const [id, ad, kisa] of BASLIKLAR) {
      const G = icerik(id);
      if (!G.length) continue;
      const d = el('button', 'izc-baslik' + (id === D.baslik ? ' secili' : ''));
      d.type = 'button';
      d.setAttribute('aria-pressed', String(id === D.baslik));
      d.setAttribute('aria-label', `${ad}: ${sayi(G.length)}`);
      d.append(el('i', 'izc-sayi', String(G.length)), el('b', '', kisa || ad)); // sayı kutusu: üstte sayı, altında ad
      d.addEventListener('click', () => {
        if (D.baslik === id) return;
        D.baslik = id; D.sec = null;
        try { sessionStorage.setItem(SECILI, id); } catch { /* yok say */ }
        ciz(kok);
        if (kok.getBoundingClientRect().top < 0) kok.scrollIntoView({ block: 'start' });
      });
      dugmeler.appendChild(d);
    }
    /* seçili başlığın çalışmaları, sayfadaki sırayla: konuya göre alt başlıklar ya da eklenme gününe göre */
    const G = icerik(D.baslik), ad = BASLIKLAR.find((x) => x[0] === D.baslik)[1];
    const tarihle = D.baslik !== 'yeni' && D.sira !== 'konu';
    let bolumL;
    if (D.baslik === 'yeni') bolumL = [{ ad: `${G[0].tarih} tarihinde eklenenler`, L: G, karisik: true }];
    else if (!tarihle) bolumL = B.filter((x) => D.baslik === 'tumu' || x.ust === D.baslik).map((b) => ({ ad: b.ad, L: b.L }));
    else {
      const sirali = D.sira === 'eski' ? G.slice().reverse() : G, gunler = new Map();
      for (const x of sirali) { if (!gunler.has(x.gun)) gunler.set(x.gun, []); gunler.get(x.gun).push(x); }
      bolumL = [...gunler.values()].map((K) => ({ ad: K[0].tarih, L: K, karisik: true }));
    }
    const goster = bolumL.flatMap((b) => b.L);
    D.G = goster;
    D.secb = null;
    /* v64: üst kısım derli toplu: tek büyük "sırayla izle", altında küçük düğmeler (filmler · karışık · seç), sonra sıralama */
    const bas = el('div', 'izc-bas'), araclar = el('div', 'izc-araclar');
    const buyuk = (cls, baslik, alt, fn) => {
      const b = el('button', cls), y = el('span');
      b.type = 'button';
      b.innerHTML = OYNAT;
      y.append(el('b', '', baslik), el('small', '', alt));
      b.appendChild(y);
      b.addEventListener('click', fn);
      bas.appendChild(b);
    };
    const kucuk = (cls, ik, yazi, aria, fn) => {
      const b = el('button', 'izc-arac ' + cls);
      b.type = 'button';
      b.innerHTML = ik;
      b.appendChild(el('span', '', yazi));
      if (aria) b.setAttribute('aria-label', aria);
      b.addEventListener('click', fn);
      araclar.appendChild(b);
      return b;
    };
    /* v78: başlıktaki sayı ile büyük düğmedeki sayı aynıdır: filmler de sıraya girer */
    const BUYUK_AD = { tumu: 'Tüm eserleri', yeni: 'Yeni eklenenleri', filmler: 'Filmleri', siirler: 'Şiirleri', hikayeler: 'Hikâyeleri' };
    if (goster.length > 1) buyuk('izc-hepsi', `${BUYUK_AD[D.baslik] || ad} sırayla ${fiil(goster)}`, `${turSayisi(goster) > 1 ? `${sayi(goster.length)} · ` : ''}${icindekiler(goster)} · ${dakika(goster)} dakika`, () => cal(goster));
    else if (goster.length) buyuk('izc-hepsi', goster[0].video ? 'Filmi izle' : 'Dinle', `${goster[0].baslik} · ${sure(goster[0].sure)}`, () => cal(goster));
    if (goster.length > 2) kucuk('izc-karisik', IK_KARISIK, 'Karışık', `${sayi(goster.length)} karışık sırayla`, () => cal(karistir(goster)));
    if (goster.length > 1) {
      D.secb = kucuk('izc-secb', IK_SEC, 'Seçerek', '', () => { D.sec = D.sec ? null : []; secimYaz(kok); });
    }
    if (araclar.childElementCount) bas.appendChild(araclar);
    if (D.baslik !== 'yeni') {
      const sira = el('div', 'izc-sirala');
      sira.setAttribute('role', 'group');
      sira.setAttribute('aria-label', 'Sırala');
      sira.appendChild(el('span', '', 'Sırala'));
      for (const [id, yazi] of SIRALAR) {
        const c = el('button', 'izc-cip' + (D.sira === id ? ' on' : ''), yazi);
        c.type = 'button';
        c.setAttribute('aria-pressed', String(D.sira === id));
        c.addEventListener('click', () => {
          if (D.sira === id) return;
          D.sira = id; D.sec = null;
          try { localStorage.setItem(SIRA, id); } catch { /* yok say */ }
          ciz(kok);
        });
        sira.appendChild(c);
      }
      bas.appendChild(sira);
    }
    const ogeler = [dugmeler];
    if (bas.childElementCount) ogeler.push(bas);
    D.surdur = el('div', 'izc-surdur-yuva');
    ogeler.push(D.surdur);
    /* alt başlıklar: her birinin altında bütün çalışmaları, numaralı */
    const tek = bolumL.length === 1 && D.baslik !== 'tumu'; // tek alt başlık: "Sırayla" düğmesi üsttekinin tekrarı olur
    const bolum = ({ ad: baslik, L: K, karisik }) => {
      const s = el('section', 'izc-bolum'), sb = el('div', 'izc-bolum-bas'), iz = el('div', 'izc-izgara');
      sb.append(el('h3', '', baslik), el('span', '', sayi(K.length)));
      if (tek && baslik === ad) sb.hidden = true; // tek alt başlık üstteki adın tekrarıysa gösterilmez
      if (K.length > 1 && !tek) {
        const o = el('button', 'izc-sirayla');
        o.type = 'button';
        o.innerHTML = OYNAT;
        o.appendChild(el('span', '', `Sırayla ${fiil(K)}`));
        o.setAttribute('aria-label', `${baslik}: ${sayi(K.length)}, sırayla ${fiil(K)}`);
        o.addEventListener('click', () => cal(K));
        sb.appendChild(o);
      }
      K.forEach((x, i) => iz.appendChild(kart(kok, x, i + 1, karisik)));
      s.append(sb, iz);
      return s;
    };
    for (const b of bolumL) ogeler.push(bolum(b));
    /* seçim çubuğu */
    D.cubuk = el('div', 'izc-secim');
    D.cubukYazi = el('span');
    D.cubukOyn = el('button', 'izc-secim-oyn');
    D.cubukOyn.type = 'button';
    D.cubukOyn.innerHTML = OYNAT;
    D.cubukOyn.appendChild(el('span', '', 'Sırayla oynat'));
    D.cubukOyn.addEventListener('click', () => { const l = D.sec.map((id) => L.find((x) => x.id === id)).filter(Boolean); D.sec = null; secimYaz(kok); cal(l); });
    D.cubuk.append(D.cubukYazi, D.cubukOyn);
    const not = el('p', 'izc-not', 'Hikâye, uyarlama ve anlatım: Ramazan Demirel. Anlatım kendi ses klonuyla (ElevenLabs), görseller yapay zekâ ile üretildi.');
    kok.replaceChildren(...ogeler, not, D.cubuk);
    tazele(kok);
    secimYaz(kok);
  }
  /* no: alt başlıktaki sıra. karisik: türü de yazar (yeni eklenenler); öbür başlıklarda alt satır çalışmanın kısa tanıtımıdır */
  function kart(kok, x, no, karisik) {
    const D = kok._d, b = el('button', 'izc-k' + (x.dik ? ' dik' : '') + (x.video ? ' film' : '')), r = el('span', 'izc-r'), im = resim(x.kapak);
    b.type = 'button';
    b.dataset.id = x.id;
    b.dataset.ad = `${no}. ${x.baslik}: ${x.alt}. ${x.tur}, ${sure(x.sure)}, eklendi ${x.tarih}`;
    im.loading = 'lazy';
    r.append(im, el('i', 'izc-no', String(no)), el('em', '', sure(x.sure)), el('i', 'izc-sec'));
    b.append(r, el('b', '', x.baslik), el('small', '', karisik ? `${x.tur} · ${x.alt}` : x.alt), el('time', '', x.tarih));
    b.addEventListener('click', () => {
      if (!D.sec) { cal(D.G, D.G.indexOf(x)); return; } // v78: bu karttan başlar, listenin sonuna kadar sırayla sürer
      const i = D.sec.indexOf(x.id);
      if (i >= 0) D.sec.splice(i, 1); else D.sec.push(x.id); // dokunma sırası izleme sırasıdır
      secimYaz(kok);
    });
    return b;
  }
  /* seçim: kartlardaki sıra numaraları ve alttaki "Bunları izle" çubuğu; kartlar yeniden çizilmez */
  function secimYaz(kok) {
    const D = kok._d, sec = D.sec;
    if (!D.cubuk) return;
    kok.classList.toggle('secim', !!sec);
    for (const b of kok.querySelectorAll('.izc-k')) {
      const i = sec ? sec.indexOf(b.dataset.id) : -1, film = b.classList.contains('film');
      b.classList.toggle('secili', i >= 0);
      b.querySelector('.izc-sec').textContent = i >= 0 ? String(i + 1) : '';
      if (sec) b.setAttribute('aria-pressed', String(i >= 0)); else b.removeAttribute('aria-pressed');
      b.setAttribute('aria-label', `${b.dataset.ad}${sec ? '' : film ? '. İzle' : '. Dinle'}`);
    }
    if (D.secb) { D.secb.querySelector('span').textContent = sec ? 'Vazgeç' : 'Seçerek'; D.secb.setAttribute('aria-pressed', String(!!sec)); D.secb.setAttribute('aria-label', sec ? 'Seçmekten vazgeç' : 'Seçerek oynat: istediklerine sırayla dokun'); }
    D.cubuk.hidden = !sec;
    if (!sec) return;
    const l = sec.map((id) => D.L.find((x) => x.id === id)).filter(Boolean);
    D.cubukYazi.textContent = l.length ? `${sayi(l.length)} · ${dakika(l)} dakika` : 'İstediklerine sırayla dokun';
    D.cubukOyn.disabled = !l.length;
  }
  /* dinlenenlerin ✓ işareti ve yarıda kalan hikâye: oynatıcı kapanınca yeniden bakılır */
  function tazele(kok) {
    const D = kok._d;
    if (!D.surdur || !S()) return;
    const din = new Set(S().dinlenenler());
    for (const b of kok.querySelectorAll('.izc-k')) b.classList.toggle('dinlendi', din.has(b.dataset.id));
    const k = S().kaldi(), x = k && D.G.find((y) => y.id === k.id && !y.video);
    D.surdur.replaceChildren();
    if (!x) return;
    const s = el('button', 'izc-surdur'), y = el('span'), git = el('i', '', 'Sürdür');
    s.type = 'button';
    y.append(el('small', '', `Kaldığın yerden · ${sure(k.t)} / ${sure(x.sure)}`), el('b', '', x.baslik));
    s.append(resim(x.kapak), y, git);
    s.addEventListener('click', () => S().ac(x.id, { t: k.t, acilis: true }));
    D.surdur.appendChild(s);
  }

  /* ---------------------------------------------------------------- video penceresi */
  let VID = null;
  /* küçük ekran tercihi: hikâye oynatıcısıyla ortak (sesli.js aynı anahtarı okur), sekme kapanınca unutulur */
  const KUCUK = 'rade.kucuk';
  const kucukMu = () => { try { return sessionStorage.getItem(KUCUK) === '1'; } catch { return false; } };
  const kucukYaz = (k) => { try { if (k) sessionStorage.setItem(KUCUK, '1'); else sessionStorage.removeItem(KUCUK); } catch { /* yok say */ } };
  const IK_KUCUK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.500" fill="none" stroke="currentColor" stroke-width="2"/><rect x="11.500" y="11.500" width="7" height="5.500" rx="1.200" fill="currentColor"/></svg>';
  const IK_BUYUT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const CARPI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg>';
  window.addEventListener('sesli:acildi', () => videoKapat()); // hikâye açılınca film susar
  const ONCEKI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6l-7 6 7 6zM12 6l-7 6 7 6z" fill="currentColor"/><path d="M3 6v12" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>';
  const SONRAKI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6l7 6-7 6zM12 6l7 6-7 6z" fill="currentColor"/><path d="M21 6v12" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>';
  /** liste: art arda izlenecek filmler (yoksa bütün filmler); sirayla: biten film kendiliğinden sonrakine geçer.
      Önceki/sonraki aynı pencerede filmi değiştirir; geçmişe yeni kayıt eklenmez, "Geri" bir kez basınca kapanır. */
  /* v78: kuyruk: filmler ve hikâyeler ortak sırada; önceki/sonraki ve bitiş sıradaki esere geçer */
  function videoAc(v, liste = null, sirayla = false, kuyruk = false) {
    const vardi = !!VID;
    const Q = kuyruk && KUYRUK.L ? siraAraci() : null;
    if (Q) { liste = [v]; sirayla = false; }
    videoKapat();
    if (S() && S().durum && S().durum()) S().kapat(); // küçük ekranda çalan hikâye varsa susar: aynı anda tek ses
    const L = liste && liste.length ? liste : (V().videolar || []);
    const kok = el('div', 'iz-video' + (v.dik ? ' dik' : '')), ust = el('div', 'iz-video-ust'), geri = el('button', 'sa-sec-geri'), t = el('span'), vd = el('video');
    const onc = el('button', 'iz-v-gec'), son = el('button', 'iz-v-gec'), kb = el('button', 'iz-v-gec iz-v-kucuk');
    kok.setAttribute('role', 'dialog');
    kok.setAttribute('aria-modal', 'true');
    geri.type = 'button';
    geri.innerHTML = KAPAT;
    geri.appendChild(el('span', '', 'Geri'));
    geri.addEventListener('click', () => { if (history.state && history.state.izVideo) history.back(); else videoKapat(); });
    onc.type = 'button'; son.type = 'button'; kb.type = 'button';
    onc.innerHTML = ONCEKI; son.innerHTML = SONRAKI;
    onc.appendChild(el('span', '', 'Önceki'));
    son.insertBefore(el('span', '', 'Sonraki'), son.firstChild);
    /* v64: küçük ekran: film köşede küçük pencerede sürer, sayfa kullanılmaya devam eder; seçim oturum boyunca hatırlanır */
    const kucult = (k) => {
      kok.classList.toggle('kucuk', k);
      kok.setAttribute('aria-modal', String(!k));
      kb.innerHTML = k ? IK_BUYUT : IK_KUCUK;
      kb.appendChild(el('span', '', k ? 'Büyüt' : 'Küçük ekran'));
      kb.setAttribute('aria-label', k ? 'Filmi büyüt' : 'Küçük ekranda oynat');
      geri.innerHTML = k ? CARPI : KAPAT;
      geri.appendChild(el('span', '', k ? 'Kapat' : 'Geri'));
      kucukYaz(k);
    };
    kb.addEventListener('click', () => kucult(!kok.classList.contains('kucuk')));
    ust.append(geri, t, onc, son, kb);
    vd.controls = true; vd.playsInline = true; vd.preload = 'metadata';
    kok.append(ust, vd);
    let i = Math.max(0, L.findIndex((x) => x.id === v.id));
    const yukle = (j, oyna) => {
      i = j;
      const f = L[i];
      kok.classList.toggle('dik', !!f.dik);
      kok.setAttribute('aria-label', f.baslik);
      const konum = Q ? `${Q.konum()} · ` : L.length > 1 ? `${i + 1}/${L.length} · ` : '';
      t.replaceChildren(el('b', '', f.baslik), el('small', '', `${konum}${tarih(f.id) ? `${f.alt} · ${tarih(f.id)}` : f.alt}`));
      const po = Q ? Q.komsu(-1) : i > 0 ? L[i - 1] : null, ps = Q ? Q.komsu(1) : i < L.length - 1 ? L[i + 1] : null;
      onc.hidden = !po; son.hidden = !ps;
      if (po) onc.setAttribute('aria-label', `Önceki: ${po.baslik}`);
      if (ps) son.setAttribute('aria-label', `Sonraki: ${ps.baslik}`);
      vd.poster = f.kapak; vd.src = f.dosya;
      oturum(f, po, ps);
      if (oyna) { const p = vd.play(); if (p && p.catch) p.catch(() => { /* kendiliğinden başlamazsa oynat düğmesi görünür */ }); }
    };
    /* v79: kulaklık ve kilit ekranı: çift dokunuş sonraki esere, üç dokunuş önceki esere */
    const oturum = (f, po, ps) => {
      if (!('mediaSession' in navigator)) return;
      try {
        const ms = navigator.mediaSession;
        ms.metadata = new MediaMetadata({ title: f.baslik, artist: 'Ramazan Demirel', album: 'Tüm eserler', artwork: [{ src: new URL(f.kapak, location.href).href, sizes: '720x405', type: 'image/jpeg' }] });
        ms.setActionHandler('play', () => { vd.play().catch(() => {}); });
        ms.setActionHandler('pause', () => vd.pause());
        ms.setActionHandler('nexttrack', ps ? () => son.click() : null);
        ms.setActionHandler('previoustrack', () => { if (vd.currentTime > 5 || !po) vd.currentTime = 0; else onc.click(); });
        ms.setActionHandler('seekto', (e) => { vd.currentTime = e.seekTime; });
        for (const a of ['seekforward', 'seekbackward']) { try { ms.setActionHandler(a, (e) => { vd.currentTime = Math.max(0, vd.currentTime + (a === 'seekforward' ? 1 : -1) * (e.seekOffset || 10)); }); } catch { /* yok say */ } }
      } catch { /* desteklemeyen tarayıcı */ }
    };
    onc.addEventListener('click', () => { if (Q) Q.git(-1); else if (i > 0) yukle(i - 1, true); });
    son.addEventListener('click', () => { if (Q) Q.git(1); else if (i < L.length - 1) yukle(i + 1, true); });
    vd.addEventListener('ended', () => {
      if (Q) { setTimeout(() => { if (VID === kok) Q.git(1); }, 1200); return; } // sıradaki film ya da hikâye
      if (sirayla && i < L.length - 1) yukle(i + 1, true);
    });
    kok.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); geri.click(); } });
    kucult(kucukMu());
    document.body.appendChild(kok);
    VID = kok;
    try {
      const st = history.state || {}, d = { ...st, izVideo: true };
      if ((vardi && st.izVideo) || st.sesli) history.replaceState({ ...d, sesli: false }, ''); // sıradaki film önceki hikâyenin ya da filmin yerine geçer
      else history.pushState(d, '');
    } catch { /* yok say */ }
    geri.focus({ preventScroll: true });
    yukle(i, true);
  }
  function videoKapat() {
    if (!VID) return;
    const vd = VID.querySelector('video');
    try { vd.pause(); vd.removeAttribute('src'); vd.load(); } catch { /* yok say */ }
    VID.remove();
    VID = null;
    if ('mediaSession' in navigator) { try { navigator.mediaSession.metadata = null; for (const a of ['play', 'pause', 'nexttrack', 'previoustrack', 'seekto', 'seekforward', 'seekbackward']) navigator.mediaSession.setActionHandler(a, null); } catch { /* yok say */ } }
  }

  /* ---------------------------------------------------------------- uygulamadaki ▶: tam ekran pencere (sayfa değişmez, kasa açık kalır) */
  let PEN = null;
  function ac() {
    if (PEN) return;
    const kok = el('div', 'sa-sec iz-pen iz-gece'), ust = el('div', 'sa-sec-ust'), geri = el('button', 'sa-sec-geri'), t = el('span'), bag = el('a', 'iz-bag', 'Bağlantı ↗');
    kok.setAttribute('role', 'dialog');
    kok.setAttribute('aria-modal', 'true');
    kok.setAttribute('aria-label', 'Tüm hikâyeler, şiirler ve filmler');
    geri.type = 'button';
    geri.innerHTML = KAPAT;
    geri.appendChild(el('span', '', 'Geri'));
    geri.addEventListener('click', () => { if (history.state && history.state.izle) history.back(); else kapat(); });
    t.append(el('b', '', 'Tüm eserler'), el('small', '', `Toplam ${ozet()}`)); // v64: toplam sayı başlığın altında
    bag.href = ADRES; bag.target = '_blank'; bag.rel = 'noopener';
    bag.title = 'Bu sayfanın şifresiz bağlantısı: yeni sekmede açılır';
    ust.append(geri, t, bag);
    kok.appendChild(ust);
    doldur(kok);
    kok.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !VID && !document.documentElement.classList.contains('sh-acik')) { e.preventDefault(); geri.click(); } });
    document.body.appendChild(kok);
    PEN = kok;
    try { history.pushState({ ...(history.state || {}), izle: true }, ''); } catch { /* yok say */ }
    geri.focus({ preventScroll: true });
  }
  function kapat() {
    if (!PEN) return;
    videoKapat();
    for (const k of PEN.querySelectorAll('.izc')) KUTULAR.delete(k);
    PEN.remove();
    PEN = null;
  }
  window.addEventListener('popstate', () => {
    const d = history.state || {};
    if (!d.izVideo) videoKapat();
    if (!d.izle && !d.sesli) kapat();
  });
  /* oynatıcı kapanınca işaretler tazelenir; pencere açıkken hikâye sonundaki "Diğer hikâyeler" bu pencereye döner (uygulama Hikâyeler bölümüne gitmez) */
  window.addEventListener('sesli:kapandi', (e) => {
    for (const k of [...KUTULAR]) { if (k.isConnected) tazele(k); else KUTULAR.delete(k); }
    if (PEN) e.stopImmediatePropagation();
  });

  /* ---------------------------------------------------------------- izle.html: sayfanın kendisi */
  document.addEventListener('DOMContentLoaded', () => {
    const ana = document.getElementById('iz-ana');
    if (!ana) return;
    const o = document.getElementById('iz-ozet');
    if (o) o.textContent = `Toplam ${ozet()}`;
    doldur(ana);
  });

  return { ac, kapat, doldur, ozet, tarih, sonFilm, film, acik: () => !!PEN, sayi: () => tumu().length };
})();
