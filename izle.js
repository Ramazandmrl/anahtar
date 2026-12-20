/*
 * RaDe · Tüm eserler sayfası (izle.html) ve uygulamadaki ▶ düğmesi
 * Hikâyeler bölümündeki bütün yapıtlar tek yerde, "sinema" görünümünde: koyu zemin, en son eklenen büyük afişte,
 * altında yana kayan numaralı şeritler (yeni eklenenler, filmler, şiirler, hikâye bölümleri). Her kartta eklendiği gün yazar.
 * Şifre istemez, kasadan hiçbir şey okumaz. İçerik listesi ve eklenme tarihleri izle-veri.js'te; hikâyelerin kendisi sesli-veri.js'te.
 * Aynı içerik iki yerde açılır: izle.html (paylaşılabilir bağlantı) ve uygulamada Gmail simgesinin yanındaki ▶ (tam ekran pencere).
 */
window.RadeIzle = (() => {
  'use strict';
  const V = () => window.RadeIzleVeri || { eklenme: [], videolar: [] };
  /* eklenme tarihleri (izle-veri.js): listede olmayan çalışma en eski eklemenin tarihini alır */
  const eklemeler = () => V().eklenme || [];
  const ekleme = (id) => { const E = eklemeler(); return E.find((e) => e.ogeler.includes(id)) || E[E.length - 1] || { tarih: '', ogeler: [] }; };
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
  const FILMLER = 'Filmler';
  const BOLUMLER = [FILMLER, 'Şiirler', 'Roman Kahramanları', 'Şiirlerin Hikâyeleri', 'Büyük Aşklar', 'Tarihî Şahsiyetler', 'Özgün Kısa Hikâyeler']; // sayfadaki sıra; veride olan yeni bölümler sona eklenir
  const TUR = { 'Şiirler': 'Şiir', 'Şiirlerin Hikâyeleri': 'Şiirin hikâyesi', 'Roman Kahramanları': 'Roman kahramanı', 'Tarihî Şahsiyetler': 'Tarih', 'Büyük Aşklar': 'Büyük aşk', 'Özgün Kısa Hikâyeler': 'Özgün hikâye' };
  /** en yeni ekleme başta; aynı gün eklenenler izle-veri.js'teki sırayla. video: kısa film (sırayla izlemeye ve seçime girmez) */
  function tumu() {
    const L = [
      ...(V().videolar || []).map((v) => ({ id: v.id, video: v, bolum: FILMLER, tur: 'Kısa film', baslik: v.baslik, alt: v.alt.split(' · ')[0], kapak: v.kapak, sure: v.sure, dik: v.dik, ac: () => videoAc(v) })),
      ...hikayeler().map((w) => ({ id: w.id, bolum: w.kat, tur: TUR[w.kat] || w.kat, baslik: w.baslik, alt: w.alt, kapak: `sesli/kapak/${w.id}.jpg`, sure: w.sure, ac: () => S().ac(w.id, { acilis: true }) })),
    ];
    L.forEach((x, i) => { const e = ekleme(x.id), s = e.ogeler.indexOf(x.id); x.gun = e.tarih; x.tarih = gunAyYil(e.tarih); x.sira = s < 0 ? 1000 + i : s; });
    return L.sort((a, b) => (a.gun < b.gun ? 1 : a.gun > b.gun ? -1 : a.sira - b.sira));
  }
  function ozet() {
    const L = tumu();
    return `${L.length} çalışma · ${dakika(L)} dakika`;
  }

  /* ---------------------------------------------------------------- sayfa gövdesi */
  const KUTULAR = new Set(); // çizilmiş gövdeler: oynatıcı kapanınca "dinlendi" işaretleri ve "sürdür" satırı tazelenir
  const sesli = (l) => l.filter((x) => !x.video);
  const cal = (l) => { l = sesli(l); if (l.length && S()) S().ac(l[0].id, { liste: l.map((x) => x.id), acilis: true }); };
  function resim(src) { const i = el('img'); i.alt = ''; i.decoding = 'async'; i.src = src; return i; }

  /** kap: içeriğin yerleşeceği öge (izle.html'de <main>, uygulamada ▶ penceresi) */
  function doldur(kap) {
    const kok = el('div', 'izc');
    kok._d = { sec: null };
    kap.appendChild(kok);
    KUTULAR.add(kok);
    ciz(kok);
  }
  function ciz(kok) {
    const D = kok._d, L = tumu(), ses = sesli(L);
    if (!L.length || !S()) { kok.replaceChildren(el('p', 'izc-not', 'Hikâyeler yüklenemedi. Sayfayı yenile.')); return; }
    D.L = L;
    const son = L[0];
    /* büyük afiş: en son eklenen çalışma */
    const afis = el('button', 'izc-afis' + (son.dik ? ' dik' : '')), ay = el('span', 'izc-afis-y'), at = el('span'), ap = el('i', 'izc-afis-p');
    afis.type = 'button';
    afis.addEventListener('click', () => son.ac());
    afis.setAttribute('aria-label', `Son eklenen: ${son.baslik}. ${son.tur}, ${son.alt}. İzle`);
    at.append(el('small', '', `Son eklenen · ${son.tarih}`), el('b', '', son.baslik), el('em', '', `${son.tur} · ${son.alt} · ${sure(son.sure)}`));
    ap.innerHTML = OYNAT;
    ay.append(at, ap);
    afis.append(resim(son.kapak), ay);
    /* sırayla izle · seçerek izle */
    const bas = el('div', 'izc-bas'), hepsi = el('button', 'izc-hepsi'), hy = el('span');
    hepsi.type = 'button';
    hepsi.innerHTML = OYNAT;
    hy.append(el('b', '', 'Hepsini sırayla izle'), el('small', '', `${ses.length} hikâye ve şiir · ${dakika(ses)} dakika`));
    hepsi.appendChild(hy);
    hepsi.addEventListener('click', () => cal(L));
    D.secb = el('button', 'izc-secb', 'Seç');
    D.secb.type = 'button';
    D.secb.addEventListener('click', () => { D.sec = D.sec ? null : []; secimYaz(kok); });
    bas.append(hepsi, D.secb);
    D.surdur = el('div', 'izc-surdur-yuva');
    const ogeler = [afis, bas, D.surdur];
    /* şeritler: önce son eklemede gelenler, sonra bölümler */
    const serit = (baslik, alt, G, karisik) => {
      const s = el('section', 'izc-serit'), sb = el('div', 'izc-serit-bas'), kay = el('div', 'izc-kay');
      sb.append(el('h2', '', baslik), el('span', '', alt));
      if (sesli(G).length > 1) {
        const o = el('button', 'izc-sirayla');
        o.type = 'button';
        o.innerHTML = OYNAT;
        o.appendChild(el('span', '', 'Sırayla'));
        o.setAttribute('aria-label', `${baslik}: ${sesli(G).length} çalışmayı sırayla izle`);
        o.addEventListener('click', () => cal(G));
        sb.appendChild(o);
      }
      G.forEach((x, i) => kay.appendChild(kart(kok, x, i + 1, karisik)));
      s.append(sb, kay);
      return s;
    };
    const yeni = L.filter((x) => x.gun === son.gun);
    if (yeni.length < L.length) ogeler.push(serit('Yeni eklenenler', son.tarih, yeni, true));
    const B = BOLUMLER.concat([...new Set(L.map((x) => x.bolum))].filter((b) => !BOLUMLER.includes(b)));
    for (const b of B) {
      const G = L.filter((x) => x.bolum === b);
      if (G.length) ogeler.push(serit(b, `${G.length} çalışma`, G, false));
    }
    /* seçim çubuğu */
    D.cubuk = el('div', 'izc-secim');
    D.cubukYazi = el('span');
    D.cubukOyn = el('button', 'izc-secim-oyn');
    D.cubukOyn.type = 'button';
    D.cubukOyn.innerHTML = OYNAT;
    D.cubukOyn.appendChild(el('span', '', 'Bunları izle'));
    D.cubukOyn.addEventListener('click', () => { const l = D.sec.map((id) => L.find((x) => x.id === id)).filter(Boolean); D.sec = null; secimYaz(kok); cal(l); });
    D.cubuk.append(D.cubukYazi, D.cubukOyn);
    const not = el('p', 'izc-not', 'Hikâye, uyarlama ve anlatım: Ramazan Demirel. Anlatım kendi ses klonuyla (ElevenLabs), görseller yapay zekâ ile üretildi; filmler kodla çizildi.');
    kok.replaceChildren(...ogeler, not, D.cubuk);
    tazele(kok);
    secimYaz(kok);
  }
  /* no: şeritteki sıra. karisik: türü de yazar (yeni eklenenler şeridi); bölüm şeridinde yalnız eklendiği gün yazar */
  function kart(kok, x, no, karisik) {
    const D = kok._d, b = el('button', 'izc-k' + (x.dik ? ' dik' : '') + (x.video ? ' film' : '')), r = el('span', 'izc-r'), im = resim(x.kapak);
    b.type = 'button';
    b.dataset.id = x.id;
    b.dataset.ad = `${x.baslik}: ${x.alt}. ${x.tur}, ${sure(x.sure)}, eklendi ${x.tarih}`;
    im.loading = 'lazy';
    r.append(im, el('em', '', sure(x.sure)), el('i', 'izc-sec'));
    b.append(el('i', 'izc-no', String(no)), r, el('b', '', x.baslik), el('small', '', karisik ? `${x.tur} · ${x.tarih}` : `Eklendi ${x.tarih}`));
    b.addEventListener('click', () => {
      if (!D.sec) { x.ac(); return; }
      if (x.video) return; // filmler seçerek izlemeye girmez
      const i = D.sec.indexOf(x.id);
      if (i >= 0) D.sec.splice(i, 1); else D.sec.push(x.id); // dokunma sırası izleme sırasıdır
      secimYaz(kok);
    });
    return b;
  }
  /* seçim: kartlardaki sıra numaraları ve alttaki "Bunları izle" çubuğu; kartlar yeniden çizilmez (aynı çalışma iki şeritte olabilir) */
  function secimYaz(kok) {
    const D = kok._d, sec = D.sec;
    if (!D.secb) return;
    kok.classList.toggle('secim', !!sec);
    for (const b of kok.querySelectorAll('.izc-k')) {
      const i = sec ? sec.indexOf(b.dataset.id) : -1, film = b.classList.contains('film');
      b.classList.toggle('secili', i >= 0);
      b.querySelector('.izc-sec').textContent = i >= 0 ? String(i + 1) : '';
      if (sec && !film) b.setAttribute('aria-pressed', String(i >= 0)); else b.removeAttribute('aria-pressed');
      b.disabled = !!sec && film;
      b.setAttribute('aria-label', `${b.dataset.ad}${sec ? '' : '. İzle'}`);
    }
    D.secb.textContent = sec ? 'Vazgeç' : 'Seç';
    D.secb.setAttribute('aria-pressed', String(!!sec));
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
    const k = S().kaldi(), x = k && D.L.find((y) => y.id === k.id && !y.video);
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
    t.append(el('b', '', v.baslik), el('small', '', tarih(v.id) ? `${v.alt} · eklendi ${tarih(v.id)}` : v.alt));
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
