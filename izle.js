/*
 * RaDe · Tüm eserler sayfası (izle.html) ve uygulamadaki ▶ düğmesi
 * Bütün yapıtlar tek yerde, koyu "sinema" renklerinde: üstte başlık düğmeleri (Tümü, Yeni eklenenler, Filmler, Şiirler, Hikâyeler);
 * bir düğmeye basınca o başlığın bütün çalışmaları alt başlıklarıyla, numaralı ve alt alta gelir. Her kartta eklendiği gün yazar.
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
  const HIKAYE_SIRA = ['Roman Kahramanları', 'Şiirlerin Hikâyeleri', 'Büyük Aşklar', 'Tarihî Şahsiyetler', 'Özgün Kısa Hikâyeler'];
  const TUR = { 'Şiirler': 'Şiir', 'Şiirlerin Hikâyeleri': 'Şiirin hikâyesi', 'Roman Kahramanları': 'Roman kahramanı', 'Tarihî Şahsiyetler': 'Tarih', 'Büyük Aşklar': 'Büyük aşk', 'Özgün Kısa Hikâyeler': 'Özgün hikâye' };
  const BASLIKLAR = [['tumu', 'Tümü'], ['yeni', 'Yeni eklenenler'], ['filmler', 'Filmler'], ['siirler', 'Şiirler'], ['hikayeler', 'Hikâyeler']];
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
    return `${L.length} çalışma · ${dakika(L)} dakika`;
  }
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
  const sesli = (l) => l.filter((x) => !x.video);
  const cal = (l) => { l = sesli(l); if (l.length && S()) S().ac(l[0].id, { liste: l.map((x) => x.id), acilis: true }); };
  function resim(src) { const i = el('img'); i.alt = ''; i.decoding = 'async'; i.src = src; return i; }
  const sayi = (n) => `${n} çalışma`;

  /** kap: içeriğin yerleşeceği öge (izle.html'de <main>, uygulamada ▶ penceresi) */
  function doldur(kap) {
    const kok = el('div', 'izc');
    let b = 'tumu';
    try { b = sessionStorage.getItem(SECILI) || b; } catch { /* yok say */ }
    kok._d = { sec: null, baslik: BASLIKLAR.some((x) => x[0] === b) ? b : 'tumu' };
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
    /* başlık düğmeleri */
    const dugmeler = el('nav', 'izc-basliklar'), kullanilan = new Set(); // her düğmede başka bir kapak görünsün
    dugmeler.setAttribute('aria-label', 'Başlıklar');
    for (const [id, ad] of BASLIKLAR) {
      const G = icerik(id);
      if (!G.length) continue;
      const d = el('button', 'izc-baslik' + (id === D.baslik ? ' secili' : '')), y = el('span');
      d.type = 'button';
      d.setAttribute('aria-pressed', String(id === D.baslik));
      y.append(el('b', '', ad), el('small', '', id === 'yeni' ? `${G[0].tarih} · ${G.length}` : sayi(G.length)));
      const kapak = (id === 'tumu' ? sesli(G) : G).find((x) => !kullanilan.has(x.kapak)) || G[0];
      kullanilan.add(kapak.kapak);
      d.append(resim(kapak.kapak), y);
      d.addEventListener('click', () => {
        if (D.baslik === id) return;
        D.baslik = id; D.sec = null;
        try { sessionStorage.setItem(SECILI, id); } catch { /* yok say */ }
        ciz(kok);
        if (kok.getBoundingClientRect().top < 0) kok.scrollIntoView({ block: 'start' });
      });
      dugmeler.appendChild(d);
    }
    /* seçili başlığın çalışmaları: sırayla izle · seçerek izle */
    const G = icerik(D.baslik), ses = sesli(G), ad = BASLIKLAR.find((x) => x[0] === D.baslik)[1];
    D.G = G;
    const ust = el('div', 'izc-ust'), uy = el('span');
    uy.append(el('h2', '', ad), el('small', '', `${sayi(G.length)} · ${dakika(G)} dakika`));
    ust.appendChild(uy);
    const ogeler = [dugmeler, ust];
    D.secb = null;
    if (ses.length > 1) {
      const bas = el('div', 'izc-bas'), hepsi = el('button', 'izc-hepsi'), hy = el('span');
      hepsi.type = 'button';
      hepsi.innerHTML = OYNAT;
      hy.append(el('b', '', D.baslik === 'tumu' ? 'Hepsini sırayla izle' : 'Bunları sırayla izle'), el('small', '', `${ses.length} hikâye ve şiir · ${dakika(ses)} dakika`));
      hepsi.appendChild(hy);
      hepsi.addEventListener('click', () => cal(G));
      D.secb = el('button', 'izc-secb', 'Seç');
      D.secb.type = 'button';
      D.secb.addEventListener('click', () => { D.sec = D.sec ? null : []; secimYaz(kok); });
      bas.append(hepsi, D.secb);
      ogeler.push(bas);
    }
    D.surdur = el('div', 'izc-surdur-yuva');
    ogeler.push(D.surdur);
    /* alt başlıklar: her birinin altında bütün çalışmaları, numaralı */
    const tek = D.baslik !== 'tumu' && B.filter((x) => x.ust === D.baslik).length === 1; // tek alt başlık: "Sırayla" düğmesi üsttekinin tekrarı olur
    const bolum = (baslik, alt, K, karisik) => {
      const s = el('section', 'izc-bolum'), sb = el('div', 'izc-bolum-bas'), iz = el('div', 'izc-izgara');
      sb.append(el('h3', '', baslik), el('span', '', alt));
      if (tek && baslik === ad) sb.hidden = true; // tek alt başlık üstteki adın tekrarıysa gösterilmez
      if (sesli(K).length > 1 && !karisik && !tek) {
        const o = el('button', 'izc-sirayla');
        o.type = 'button';
        o.innerHTML = OYNAT;
        o.appendChild(el('span', '', 'Sırayla'));
        o.setAttribute('aria-label', `${baslik}: ${sesli(K).length} çalışmayı sırayla izle`);
        o.addEventListener('click', () => cal(K));
        sb.appendChild(o);
      }
      K.forEach((x, i) => iz.appendChild(kart(kok, x, i + 1, karisik)));
      s.append(sb, iz);
      return s;
    };
    if (D.baslik === 'yeni') ogeler.push(bolum(`${G[0].tarih} tarihinde eklenenler`, sayi(G.length), G, true));
    else for (const b of B.filter((x) => D.baslik === 'tumu' || x.ust === D.baslik)) ogeler.push(bolum(b.ad, sayi(b.L.length), b.L, false));
    /* seçim çubuğu */
    D.cubuk = el('div', 'izc-secim');
    D.cubukYazi = el('span');
    D.cubukOyn = el('button', 'izc-secim-oyn');
    D.cubukOyn.type = 'button';
    D.cubukOyn.innerHTML = OYNAT;
    D.cubukOyn.appendChild(el('span', '', 'Bunları izle'));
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
      if (!D.sec) { x.ac(); return; }
      if (x.video) return; // filmler seçerek izlemeye girmez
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
      if (sec && !film) b.setAttribute('aria-pressed', String(i >= 0)); else b.removeAttribute('aria-pressed');
      b.disabled = !!sec && film;
      b.setAttribute('aria-label', `${b.dataset.ad}${sec ? '' : '. İzle'}`);
    }
    if (D.secb) { D.secb.textContent = sec ? 'Vazgeç' : 'Seç'; D.secb.setAttribute('aria-pressed', String(!!sec)); }
    D.cubuk.hidden = !sec;
    if (!sec) return;
    const l = sec.map((id) => D.L.find((x) => x.id === id)).filter(Boolean);
    D.cubukYazi.textContent = l.length ? `${l.length} çalışma · ${dakika(l)} dakika` : 'İzlemek istediklerine sırayla dokun';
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
  function videoAc(v) {
    videoKapat();
    const kok = el('div', 'iz-video' + (v.dik ? ' dik' : '')), ust = el('div', 'iz-video-ust'), geri = el('button', 'sa-sec-geri'), t = el('span'), vd = el('video');
    kok.setAttribute('role', 'dialog');
    kok.setAttribute('aria-modal', 'true');
    kok.setAttribute('aria-label', v.baslik);
    geri.type = 'button';
    geri.innerHTML = KAPAT;
    geri.appendChild(el('span', '', 'Geri'));
    geri.addEventListener('click', () => { if (history.state && history.state.izVideo) history.back(); else videoKapat(); });
    t.append(el('b', '', v.baslik), el('small', '', tarih(v.id) ? `${v.alt} · ${tarih(v.id)}` : v.alt));
    ust.append(geri, t);
    vd.controls = true; vd.playsInline = true; vd.preload = 'metadata'; vd.poster = v.kapak; vd.src = v.dosya;
    kok.append(ust, vd);
    kok.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); geri.click(); } });
    document.body.appendChild(kok);
    VID = kok;
    try { history.pushState({ ...(history.state || {}), izVideo: true }, ''); } catch { /* yok say */ }
    geri.focus({ preventScroll: true });
    const p = vd.play();
    if (p && p.catch) p.catch(() => { /* kendiliğinden başlamazsa oynat düğmesi görünür */ });
  }
  function videoKapat() {
    if (!VID) return;
    const vd = VID.querySelector('video');
    try { vd.pause(); vd.removeAttribute('src'); vd.load(); } catch { /* yok say */ }
    VID.remove();
    VID = null;
  }

  /* ---------------------------------------------------------------- uygulamadaki ▶: tam ekran pencere (sayfa değişmez, kasa açık kalır) */
  let PEN = null;
  function ac() {
    if (PEN) return;
    const kok = el('div', 'sa-sec iz-pen iz-koyu'), ust = el('div', 'sa-sec-ust'), geri = el('button', 'sa-sec-geri'), t = el('span'), bag = el('a', 'iz-bag', 'Bağlantı ↗');
    kok.setAttribute('role', 'dialog');
    kok.setAttribute('aria-modal', 'true');
    kok.setAttribute('aria-label', 'Tüm hikâyeler, şiirler ve filmler');
    geri.type = 'button';
    geri.innerHTML = KAPAT;
    geri.appendChild(el('span', '', 'Geri'));
    geri.addEventListener('click', () => { if (history.state && history.state.izle) history.back(); else kapat(); });
    t.append(el('b', '', 'Hikâyeler, Şiirler, Filmler'), el('small', '', ozet()));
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
    if (o) o.textContent = `Ramazan Demirel anlatıyor · ${ozet()}`;
    doldur(ana);
  });

  return { ac, kapat, doldur, ozet, tarih, acik: () => !!PEN };
})();
