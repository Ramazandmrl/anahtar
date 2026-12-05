/*
 * RaDe · Özdeyişler: kendi yazdığın sözlerin sade arşivi. Hazır söz yoktur.
 * Boş kutuya yazıp "Kaydet" denince söz tarihiyle arşive girer; kopyalanır, paylaşılır, düzeltilir, silinir.
 * Sözler "hb-oz-…" kayıtlarıdır: şifrelerle birlikte şifreli durur ve eşitlenir (eski sürümler göstermez).
 * Güvenlik kuralı (CSP) satır içi kod/stil kabul etmez: olaylar addEventListener ile bağlanır.
 */
'use strict';
window.AnahtarOzdeyis = (() => {
  const ON = 'hb-oz-';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const IKON = {
    kopya: '<rect x="8" y="8" width="12" height="12" rx="2.500" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 8V5.500A1.500 1.500 0 0 0 14.500 4h-9A1.500 1.500 0 0 0 4 5.500v9A1.500 1.500 0 0 0 5.500 16H8" fill="none" stroke="currentColor" stroke-width="2"/>',
    paylas: '<circle cx="6" cy="12" r="2.800" fill="currentColor"/><circle cx="17" cy="5.500" r="2.800" fill="currentColor"/><circle cx="17" cy="18.500" r="2.800" fill="currentColor"/><path d="M8 11l7-4M8 13l7 4" stroke="currentColor" stroke-width="1.800"/>',
    duzen: '<path d="M4 20h4.500L19 9.500 14.500 5 4 15.500ZM12.500 7l4.500 4.500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    sil: '<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10 11v5M14 11v5" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  function ikonDugme(ikon, yazi, sinif, fn) {
    const b = el('button', sinif);
    b.type = 'button';
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${IKON[ikon]}</svg>`;
    b.setAttribute('aria-label', yazi);
    b.title = yazi;
    b.addEventListener('click', fn);
    return b;
  }

  let api = null, kok = null, arsiv = null, imza = null;
  let taslak = { s: '', k: '' }; // yazılmakta olan söz: sekme değişse de kalır
  let duzen = null;              // düzeltilen söz: { id, s, k }

  // ---------------------------------------------------------------- kayıtlar
  function oku(e) {
    if (!e.id.startsWith(ON)) return null;
    try {
      const d = JSON.parse(e.notes);
      const s = d && d.oz === 1 ? String(d.s || '').trim() : '';
      return s ? { id: e.id, s, k: String(d.k || ''), an: e.createdAt || e.updatedAt || 0, son: e.updatedAt || 0 } : null;
    } catch { return null; }
  }
  const tumu = () => (api && api.acik() ? api.kayitlar().map(oku).filter(Boolean).sort((a, b) => b.an - a.an) : []);
  const kayit = (id, s, k) => ({ id, title: s.replace(/\s+/g, ' ').slice(0, 60), username: '', password: '', url: '', notes: JSON.stringify({ oz: 1, s, k: k || undefined }) });
  const metni = (r) => (r.k ? `${r.s}\n— ${r.k}` : r.s);
  const gunYazi = (an) => new Date(an).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
  const ayYazi = (an) => new Date(an).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });

  async function paylas(r) {
    api.dokun();
    if (typeof navigator.share === 'function') {
      try { await navigator.share({ text: metni(r) }); } catch (e) { if (!e || e.name !== 'AbortError') api.bildir('Paylaşım açılamadı.'); }
      return;
    }
    api.kopyala(metni(r), 'Söz');
  }
  async function sil(r) {
    const kisa = r.s.length > 80 ? `${r.s.slice(0, 80)}…` : r.s;
    if (!confirm(`Bu söz silinsin mi?\n\n“${kisa}”`)) return;
    if (!api.acik()) return;
    if (duzen && duzen.id === r.id) duzen = null;
    await api.sil(r.id);
    listeCiz(true);
    api.bildir('Söz silindi');
  }

  // ---------------------------------------------------------------- yazma kutusu
  function alanlar(deger, ad) {
    const m = el('textarea', 'oz-metin');
    m.rows = 4;
    m.maxLength = 4000;
    m.placeholder = 'Sözünü buraya yaz…';
    m.setAttribute('aria-label', ad);
    m.value = deger.s;
    const k = el('input', 'oz-kimden');
    k.type = 'text';
    k.maxLength = 120;
    k.autocomplete = 'off';
    k.placeholder = 'Kimden (istersen)';
    k.setAttribute('aria-label', 'Kimden');
    k.value = deger.k;
    m.addEventListener('input', () => { deger.s = m.value; api.dokun(); });
    k.addEventListener('input', () => { deger.k = k.value; api.dokun(); });
    return [m, k];
  }
  function yazKarti() {
    const f = el('form', 'oz-yaz');
    const [m, k] = alanlar(taslak, 'Yeni özdeyiş');
    const alt = el('div', 'oz-yaz-alt'), b = el('button', 'oz-kaydet', 'Kaydet');
    b.type = 'submit';
    alt.append(k, b);
    f.append(m, alt);
    f.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (!api.acik()) return;
      const s = m.value.trim();
      if (!s) { api.bildir('Önce sözü yaz.'); m.focus(); return; }
      b.disabled = true;
      try {
        await api.yaz(kayit(ON + crypto.randomUUID(), s, k.value.trim()));
        taslak.s = ''; taslak.k = ''; m.value = ''; k.value = '';
        listeCiz(true);
        api.bildir('Arşive eklendi');
      } catch { api.bildir('Kaydedilemedi; cihazda yer kalmamış olabilir.'); }
      b.disabled = false;
    });
    return f;
  }

  // ---------------------------------------------------------------- arşiv: yeniden eskiye, ay ay
  function satir(r) {
    const li = el('li', 'oz-kart'), alt = el('div', 'oz-kart-alt'), d = el('span', 'oz-kart-d');
    d.append(
      ikonDugme('kopya', 'Kopyala', 'oz-ik', () => { api.dokun(); api.kopyala(metni(r), 'Söz'); }),
      ikonDugme('paylas', 'Paylaş', 'oz-ik', () => paylas(r)),
      ikonDugme('duzen', 'Düzenle', 'oz-ik duzelt', () => { api.dokun(); duzen = { id: r.id, s: r.s, k: r.k }; listeCiz(true); const m = arsiv.querySelector('.oz-duzen textarea'); if (m) m.focus(); }),
      ikonDugme('sil', 'Sil', 'oz-ik sil', () => sil(r)),
    );
    alt.append(el('small', 'oz-kim', [r.k && `— ${r.k}`, gunYazi(r.an)].filter(Boolean).join(' · ')), d);
    li.append(el('p', 'oz-soz', r.s), alt);
    li.metinAl = () => metni(r);
    return li;
  }
  function duzenSatiri(r) {
    const li = el('li', 'oz-kart oz-duzen'), alt = el('div', 'oz-duzen-alt');
    const [m, k] = alanlar(duzen, 'Sözü düzelt');
    const vazgec = el('button', 'oz-vazgec', 'Vazgeç'), kaydet = el('button', 'oz-kaydet', 'Kaydet');
    vazgec.type = kaydet.type = 'button';
    vazgec.addEventListener('click', () => { duzen = null; listeCiz(true); });
    kaydet.addEventListener('click', async () => {
      if (!api.acik()) return;
      const s = m.value.trim();
      if (!s) { api.bildir('Söz boş kalamaz; kaldırmak için çöp kutusuna bas.', 5000); return; }
      kaydet.disabled = true;
      try {
        await api.yaz(kayit(r.id, s, k.value.trim()));
        duzen = null;
        listeCiz(true);
        api.bildir('Güncellendi');
      } catch { api.bildir('Kaydedilemedi.'); kaydet.disabled = false; }
    });
    alt.append(vazgec, kaydet);
    li.append(m, k, alt);
    return li;
  }
  function listeCiz(zorla) {
    if (!arsiv) return;
    const hepsi = tumu();
    const yeni = hepsi.map((r) => `${r.id}:${r.son}`).join('|');
    if (!zorla && yeni === imza) return;
    imza = yeni;
    if (duzen && !hepsi.some((r) => r.id === duzen.id)) duzen = null;
    const bas = el('div', 'oz-bas');
    bas.append(el('h3', 'hk-h', 'Arşivim'), el('small', 'oz-say', hepsi.length ? `${hepsi.length} söz` : ''));
    const parcalar = [bas];
    if (!hepsi.length) parcalar.push(el('p', 'oz-bos', 'Henüz söz yok. Yazıp kaydettiklerin burada tarih sırasıyla birikir.'));
    let ay = '', ul = null;
    for (const r of hepsi) {
      const a = ayYazi(r.an);
      if (a !== ay) { ay = a; ul = el('ul', 'oz-liste'); parcalar.push(el('h4', 'oz-ay', a), ul); }
      ul.append(duzen && duzen.id === r.id ? duzenSatiri(r) : satir(r));
    }
    arsiv.replaceChildren(...parcalar);
    if (window.AnahtarHikaye) window.AnahtarHikaye.sayilar(); // başlık kutucuğundaki söz sayısı
  }
  const sayi = () => tumu().length;

  // ---------------------------------------------------------------- bağlantı
  function kur() {
    arsiv = el('div', 'oz-arsiv');
    kok.replaceChildren(yazKarti(), arsiv);
    listeCiz(true);
  }
  /** Özdeyişler sekmesini verilen kutuya çizer */
  function ciz(kutu) {
    if (!kutu || !api) return;
    kok = el('div', 'oz-kok');
    kutu.replaceChildren(kok);
    kur();
  }
  /** kayıtlar değişince (eşitleme dâhil) arşiv tazelenir; yazılmakta olan yazıya dokunulmaz */
  function yenile() {
    if (!kok || !kok.isConnected || !api || !api.acik()) return;
    if (!kok.childElementCount) { kur(); return; }
    const odak = document.activeElement;
    if (odak && arsiv.contains(odak) && odak.matches('textarea, input')) return;
    listeCiz(false);
  }
  /** kilitlenince yazılanlar ekrandan da silinir */
  function temizle() {
    taslak = { s: '', k: '' };
    duzen = null;
    imza = null;
    if (arsiv) arsiv.replaceChildren();
    if (kok) kok.replaceChildren();
  }
  function baslat(verilen) { api = verilen; }

  return Object.freeze({ baslat, ciz, yenile, temizle, sayi });
})();
