/*
 * RaDe · Tüm eserler sayfası (izle.html) ve uygulamadaki ▶ düğmesi
 * Hikâyeler bölümündeki bütün yapıtlar tek yerde: yeni eklenenler, videolar, sesli hikâyeler ve şiirler.
 * Şifre istemez, kasadan hiçbir şey okumaz. İçerik listesi izle-veri.js'te; hikâyelerin kendisi sesli-veri.js'te.
 * Aynı içerik iki yerde açılır: izle.html (paylaşılabilir bağlantı) ve uygulamada Gmail simgesinin yanındaki ▶ (tam ekran pencere).
 */
window.RadeIzle = (() => {
  'use strict';
  const V = () => window.RadeIzleVeri || { yeni: [], videolar: [] };
  const S = () => window.AnahtarSesli;
  const hikayeler = () => window.AnahtarSesliVeri || [];
  const ADRES = 'izle.html';
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  const OYNAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';
  const KAPAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const sure = (s) => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

  /* ---------------------------------------------------------------- kartlar (sesli hikâye kartıyla aynı görünüm) */
  function kart({ baslik, alt, kapak, sn, rozet, dik }, tikla) {
    const b = el('button', 'sh-kk' + (dik ? ' iz-dik' : ''));
    b.type = 'button';
    b.addEventListener('click', tikla);
    const r = el('span', 'sh-kk-r'), img = el('img');
    img.loading = 'lazy'; img.decoding = 'async'; img.alt = ''; img.src = kapak;
    r.append(img, el('span', 'sh-sure', sure(sn)));
    if (rozet) r.appendChild(el('span', 'iz-rozet', rozet));
    const y = el('span', 'sh-kk-y');
    y.append(el('b', '', baslik), el('small', '', alt));
    b.append(r, y);
    return b;
  }
  function raf(baslik, aciklama, kartlar, sinif) {
    const s = el('section', 'sh-raf' + (sinif ? ' ' + sinif : '')), rb = el('div', 'sh-raf-bas'), y = el('span'), iz = el('div', 'sh-izgara');
    y.append(el('h4', '', baslik), el('small', '', aciklama));
    rb.appendChild(y);
    iz.append(...kartlar);
    s.append(rb, iz);
    return s;
  }
  const hikayeKart = (w, rozet) => kart({ baslik: w.baslik, alt: w.alt, kapak: `sesli/kapak/${w.id}.jpg`, sn: w.sure, rozet }, () => S().ac(w.id, { acilis: true }));
  const videoKart = (v, rozet) => kart({ baslik: v.baslik, alt: v.alt, kapak: v.kapak, sn: v.sure, rozet: rozet || 'Video', dik: v.dik }, () => videoAc(v));

  /** kap: içeriğin yerleşeceği öge. Yeni eklenenler · Videolar · bütün sesli hikâyeler ve şiirler */
  function doldur(kap) {
    const veri = V(), H = hikayeler(), ek = el('div', 'sh-vitrin iz-ek');
    const yeni = [];
    for (const id of veri.yeni || []) {
      const w = H.find((x) => x.id === id), v = (veri.videolar || []).find((x) => x.id === id);
      if (w) yeni.push(hikayeKart(w, 'Yeni')); else if (v) yeni.push(videoKart(v, 'Yeni video'));
    }
    if (yeni.length) ek.appendChild(raf('Yeni eklenenler', veri.guncel ? `Son ekleme: ${veri.guncel} · ${yeni.length} çalışma · yana kaydır` : `${yeni.length} çalışma · yana kaydır`, yeni, 'iz-yatay'));
    if ((veri.videolar || []).length) ek.appendChild(raf('Videolar', 'Kodla çizilmiş kısa filmler · Ramazan anlatıyor', veri.videolar.map((v) => videoKart(v))));
    kap.append(ek);
    if (S() && H.length) kap.appendChild(S().vitrin({ acilis: true }));
    else kap.appendChild(el('p', 'hk-say', 'Hikâyeler yüklenemedi. Sayfayı yenile.'));
  }
  function ozet() {
    const H = hikayeler(), v = (V().videolar || []).length, dk = Math.round(H.reduce((t, w) => t + w.sure, 0) / 60);
    return `${H.length} hikâye ve şiir${v ? ` · ${v} video` : ''} · ${dk} dakika`;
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
    t.append(el('b', '', v.baslik), el('small', '', v.alt));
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
    const kok = el('div', 'sa-sec iz-pen'), ust = el('div', 'sa-sec-ust'), geri = el('button', 'sa-sec-geri'), t = el('span'), bag = el('a', 'iz-bag', 'Bağlantı ↗');
    kok.setAttribute('role', 'dialog');
    kok.setAttribute('aria-modal', 'true');
    kok.setAttribute('aria-label', 'Tüm hikâyeler, şiirler ve videolar');
    geri.type = 'button';
    geri.innerHTML = KAPAT;
    geri.appendChild(el('span', '', 'Geri'));
    geri.addEventListener('click', () => { if (history.state && history.state.izle) history.back(); else kapat(); });
    t.append(el('b', '', 'Hikâyeler · tümü'), el('small', '', ozet()));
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
    PEN.remove();
    PEN = null;
  }
  window.addEventListener('popstate', () => {
    const d = history.state || {};
    if (!d.izVideo) videoKapat();
    if (!d.izle && !d.sesli) kapat();
  });
  /* pencere açıkken hikâye sonundaki "Diğer hikâyeler" bu pencereye döner (uygulama Hikâyeler bölümüne gitmez) */
  window.addEventListener('sesli:kapandi', (e) => { if (PEN) e.stopImmediatePropagation(); });

  /* ---------------------------------------------------------------- izle.html: sayfanın kendisi */
  document.addEventListener('DOMContentLoaded', () => {
    const ana = document.getElementById('iz-ana');
    if (!ana) return;
    const o = document.getElementById('iz-ozet');
    if (o) o.textContent = ozet();
    doldur(ana);
  });

  return { ac, kapat, doldur, ozet, acik: () => !!PEN };
})();
