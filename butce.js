/* Anahtar · Kişisel Bütçe (v41): gelir ve giderler "hb-bt-…" kayıtlarıdır; şifrelerle birlikte şifreli saklanır ve
   eşitlenir. Fatura ya da fiş fotoğrafı cihazda okunur (ocr.js): tutar, tarih ve kalem forma yazılır. Fotoğrafın
   kendisi saklanmaz, cihazdan çıkmaz. */
window.AnahtarButce = (() => {
  'use strict';
  const ON = 'hb-bt-';
  const $ = (id) => document.getElementById(id);
  const el = (etiket, sinif, metin) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (metin != null) e.textContent = metin; return e; };
  const dugme = (sinif, metin, is) => { const b = el('button', sinif, metin); b.type = 'button'; b.addEventListener('click', is); return b; };
  const SVG = 'http://www.w3.org/2000/svg';
  const sv = (ad, oz) => { const e = document.createElementNS(SVG, ad); for (const [k, v] of Object.entries(oz || {})) e.setAttribute(k, v); return e; };
  let api = null;

  // ---------------------------------------------------------------- kalemler
  const GIDER = [
    ['dogalgaz', 'Doğalgaz', '🔥', '#e8590c'], ['elektrik', 'Elektrik', '💡', '#e8a100'], ['su', 'Su', '💧', '#1c7ed6'],
    ['telefon', 'Telefon', '📱', '#7048e8'], ['internet', 'İnternet', '🌐', '#0c8599'], ['kira', 'Kira · Aidat', '🏠', '#a8322d'],
    ['market', 'Market', '🛒', '#2f9e44'], ['yakit', 'Akaryakıt', '⛽', '#495057'], ['ulasim', 'Ulaşım', '🚌', '#1098ad'],
    ['yemek', 'Yeme · İçme', '🍽️', '#d6336c'], ['saglik', 'Sağlık', '💊', '#c2255c'], ['egitim', 'Eğitim', '🎓', '#3b5bdb'],
    ['giyim', 'Giyim', '👕', '#9c36b5'], ['kart', 'Kredi · Kart', '💳', '#364fc7'], ['sigorta', 'Sigorta · Vergi', '🛡️', '#5f3dc4'],
    ['eglence', 'Eğlence', '🎬', '#e64980'], ['diger', 'Diğer', '📦', '#868e96'],
  ];
  const GELIR = [['maas', 'Maaş', '💼', '#2b8a3e'], ['kiragelir', 'Kira geliri', '🏘️', '#0b7285'], ['ek', 'Ek gelir', '✨', '#5c940d'], ['digergelir', 'Diğer gelir', '➕', '#868e96']];
  const KAT = new Map([...GIDER, ...GELIR].map(([id, ad, simge, renk]) => [id, { id, ad, simge, renk }]));
  const kat = (id) => KAT.get(id) || KAT.get('diger');
  const kalemler = (y) => (y === 'gelir' ? GELIR : GIDER);

  // ---------------------------------------------------------------- para ve tarih
  const para = (v) => v.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
  const paraKisa = (v) => Math.round(v).toLocaleString('tr-TR') + ' ₺';
  const iki = (n) => String(n).padStart(2, '0');
  const bugun = () => { const d = new Date(); return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`; };
  const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const KISA = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  const ayAdi = (ay) => `${AYLAR[+ay.slice(5) - 1]} ${ay.slice(0, 4)}`;
  const ayKaydir = (ay, n) => { const d = new Date(+ay.slice(0, 4), +ay.slice(5) - 1 + n, 1); return `${d.getFullYear()}-${iki(d.getMonth() + 1)}`; };
  const gunYaz = (g) => `${+g.slice(8)} ${KISA[+g.slice(5, 7) - 1]}`;
  /* "1.234,56", "1234,5", "1234.56", "1.250" yazımlarının hepsi okunur; okunamazsa 0 */
  function tutarOku(s) {
    let t = String(s || '').replace(/[^\d.,]/g, '');
    const v = t.lastIndexOf(','), n = t.lastIndexOf('.');
    if (v >= 0 && n >= 0) t = v > n ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
    else if (v >= 0) t = t.slice(0, v).replace(/,/g, '') + '.' + t.slice(v + 1);
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    const x = Math.round(parseFloat(t) * 100) / 100;
    return x > 0 && x < 1e9 ? x : 0;
  }

  // ---------------------------------------------------------------- kayıtlar
  let K = [];
  const G = { ay: bugun().slice(0, 7), yil: false, kat: '' }; // görünen dönem ve açık kalem
  function oku(e) {
    try {
      const v = JSON.parse(e.notes);
      if (!v || v.bt !== 1) return null;
      const y = v.y === 'gelir' ? 'gelir' : 'gider', tu = Number(v.tu), l = kalemler(y);
      if (!(tu > 0) || tu >= 1e9 || !/^\d{4}-\d{2}-\d{2}$/.test(v.g)) return null;
      return { id: e.id, y, k: l.some((x) => x[0] === v.k) ? v.k : l[l.length - 1][0], tu: Math.round(tu * 100) / 100, g: v.g, n: typeof v.n === 'string' ? v.n.trim().slice(0, 60) : '', s: Number(e.createdAt) || 0 };
    } catch { return null; }
  }
  const kayit = (r) => ({ id: r.id, title: `Bütçe · ${kat(r.k).ad} · ${r.g}`, username: '', password: '', url: '', notes: JSON.stringify({ bt: 1, y: r.y, k: r.k, tu: r.tu, g: r.g, n: r.n || undefined }) });
  function yukle() { K = api && api.acik() ? api.kayitlar().map(oku).filter(Boolean).sort((a, b) => b.g.localeCompare(a.g) || b.s - a.s) : []; }
  const donemde = (r) => (G.yil ? r.g.slice(0, 4) === G.ay.slice(0, 4) : r.g.slice(0, 7) === G.ay);
  const topla = (l) => l.reduce((t, r) => t + r.tu, 0);
  function gruplar(l) { const m = new Map(); for (const r of l) m.set(r.k, (m.get(r.k) || 0) + r.tu); return [...m].map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v); }
  const ayToplami = (ay, y, k) => topla(K.filter((r) => r.y === y && r.g.slice(0, 7) === ay && (!k || r.k === k)));

  // ---------------------------------------------------------------- çizim
  function ciz() {
    const kok = $('bt-govde');
    if (!kok || !api || !api.acik()) return;
    yukle();
    const l = K.filter(donemde), gider = l.filter((r) => r.y === 'gider'), gelir = l.filter((r) => r.y === 'gelir');
    const tg = topla(gider), tl = topla(gelir);
    $('bt-alt').textContent = K.length ? `${K.length} kayıt · şifreli saklanır` : 'Gelir, gider ve fatura fotoğrafı';
    const d = [donemCubugu(), kutular(tl, tg, gelir.length, gider.length)];
    if (!K.length) {
      const bos = el('div', 'bt-bos');
      bos.append(el('b', '', 'Henüz kayıt yok.'), el('p', '', 'Faturanın ya da fişin fotoğrafını çek: tutarı, tarihi ve kalemi okuyup gider olarak yazarım. İstersen aşağıdan elle de yazabilirsin.'));
      d.push(bos);
    } else {
      const g = grafik();
      if (g) d.push(g);
      d.push(bolum('Giderler', gider, tg, 'gider'));
      if (gelir.length) d.push(bolum('Gelirler', gelir, tl, 'gelir'));
      if (!G.yil && l.length) {
        const s = el('section', 'bt-bolum');
        const h = el('div', 'bt-bolum-h'); h.append(el('h3', '', 'Kayıtlar'), el('small', '', `${l.length} kayıt · düzenlemek için dokun`));
        s.appendChild(h);
        for (const r of l) s.appendChild(kayitSatiri(r, true));
        d.push(s);
      }
    }
    kok.replaceChildren(...d);
  }
  function donemCubugu() {
    const c = el('div', 'bt-donem');
    const adim = (n) => { G.ay = G.yil ? `${+G.ay.slice(0, 4) + n}-${G.ay.slice(5)}` : ayKaydir(G.ay, n); G.kat = ''; api.dokun(); ciz(); };
    const geri = dugme('bt-ok', '‹', () => adim(-1)), ileri = dugme('bt-ok', '›', () => adim(1));
    geri.setAttribute('aria-label', G.yil ? 'Önceki yıl' : 'Önceki ay'); ileri.setAttribute('aria-label', G.yil ? 'Sonraki yıl' : 'Sonraki ay');
    const sec = el('div', 'bt-sec');
    for (const [yil, yazi] of [[false, 'Ay'], [true, 'Yıl']]) {
      const b = dugme('bt-cip' + (G.yil === yil ? ' on' : ''), yazi, () => { G.yil = yil; G.kat = ''; api.dokun(); ciz(); });
      b.setAttribute('aria-pressed', String(G.yil === yil));
      sec.appendChild(b);
    }
    c.append(geri, el('b', 'bt-donem-ad', G.yil ? G.ay.slice(0, 4) : ayAdi(G.ay)), ileri, sec);
    return c;
  }
  function kutular(tl, tg, ng, nd) {
    const k = el('div', 'bt-kutular');
    const kutu = (sinif, ad, deger, alt) => { const x = el('div', 'bt-kutu ' + sinif); x.append(el('small', '', ad), el('b', '', deger), el('span', '', alt)); return x; };
    const once = G.yil ? String(+G.ay.slice(0, 4) - 1) : ayKaydir(G.ay, -1);
    const eski = topla(K.filter((r) => r.y === 'gider' && r.g.startsWith(once)));
    const fark = eski > 0 && tg > 0 ? Math.round((tg - eski) / eski * 100) : null;
    const kiyas = fark == null ? `${nd} kayıt` : fark === 0 ? (G.yil ? 'geçen yılla aynı' : 'geçen ayla aynı') : `${G.yil ? 'geçen yıla' : 'geçen aya'} göre %${Math.abs(fark)} ${fark > 0 ? 'fazla' : 'az'}`;
    const kalan = tl - tg;
    k.append(
      kutu('gelir', 'Gelir', paraKisa(tl), `${ng} kayıt`),
      kutu('gider', 'Gider', paraKisa(tg), kiyas),
      kutu('kalan' + (kalan < 0 ? ' eksi' : ''), kalan < 0 ? 'Açık' : 'Kalan', paraKisa(kalan), tl > 0 ? `harcama oranı %${Math.round(tg / tl * 100)}` : 'gelir yazılmamış'),
    );
    return k;
  }
  /* Ay görünümünde son altı ay, yıl görünümünde on iki ay: gelir ile gider yan yana; aya dokununca o ay açılır */
  function grafik() {
    const aylar = G.yil ? KISA.map((_, i) => `${G.ay.slice(0, 4)}-${iki(i + 1)}`) : [5, 4, 3, 2, 1, 0].map((n) => ayKaydir(G.ay, -n));
    const v = aylar.map((ay) => ({ ay, gelir: ayToplami(ay, 'gelir'), gider: ayToplami(ay, 'gider') }));
    const enCok = Math.max(...v.map((x) => Math.max(x.gelir, x.gider)));
    if (!(enCok > 0)) return null;
    const s = el('section', 'bt-bolum bt-grafik');
    const h = el('div', 'bt-bolum-h');
    const lej = el('small', 'bt-lej'); lej.append(el('i', 'gelir'), 'Gelir', el('i', 'gider'), 'Gider');
    h.append(el('h3', '', G.yil ? `${G.ay.slice(0, 4)} · aylar` : 'Son altı ay'), lej);
    const W = 340, H = 132, alt = 22, ust = 16, n = v.length, gw = W / n, bw = Math.min(18, gw * 0.3);
    const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'bt-svg', role: 'img', 'aria-label': 'Aylara göre gelir ve gider' });
    svg.appendChild(sv('line', { x1: 0, x2: W, y1: H - alt + 0.5, y2: H - alt + 0.5, class: 'bt-eksen' }));
    v.forEach((x, i) => {
      const g = sv('g', { class: 'bt-ay' + (!G.yil && x.ay === G.ay ? ' secili' : ''), tabindex: 0, role: 'button', 'aria-label': `${ayAdi(x.ay)}: gelir ${para(x.gelir)}, gider ${para(x.gider)}` });
      const mx = gw * i + gw / 2, boy = (d) => Math.max(d > 0 ? 2 : 0, d / enCok * (H - alt - ust));
      g.appendChild(sv('rect', { x: gw * i + 1, y: 0, width: gw - 2, height: H, rx: 8, class: 'bt-ay-z' }));
      g.appendChild(sv('rect', { x: mx - bw - 1, y: H - alt - boy(x.gelir), width: bw, height: boy(x.gelir), rx: 3, class: 'bt-c gelir' }));
      g.appendChild(sv('rect', { x: mx + 1, y: H - alt - boy(x.gider), width: bw, height: boy(x.gider), rx: 3, class: 'bt-c gider' }));
      const ad = sv('text', { x: mx, y: H - 6, class: 'bt-ay-ad' }); ad.textContent = KISA[+x.ay.slice(5) - 1];
      g.appendChild(ad);
      const sec_ = () => { G.yil = false; G.ay = x.ay; G.kat = ''; api.dokun(); ciz(); };
      g.addEventListener('click', sec_);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sec_(); } });
      svg.appendChild(g);
    });
    s.append(h, svg);
    return s;
  }
  function bolum(baslik, liste, toplam, y) {
    const s = el('section', 'bt-bolum');
    const h = el('div', 'bt-bolum-h'); h.append(el('h3', '', baslik), el('b', 'bt-top ' + y, para(toplam)));
    s.appendChild(h);
    if (!liste.length) { s.appendChild(el('p', 'bt-yok', 'Bu dönemde gider yazılmamış.')); return s; }
    const g = gruplar(liste), enCok = g[0].v;
    for (const x of g) {
      const k = kat(x.k), acik = G.kat === x.k, adet = liste.filter((r) => r.k === x.k).length;
      const b = dugme('bt-satir' + (acik ? ' on' : ''), null, () => { G.kat = acik ? '' : x.k; api.dokun(); ciz(); });
      b.setAttribute('aria-expanded', String(acik));
      const sim = el('span', 'bt-sim', k.simge); sim.style.background = k.renk;
      const orta = el('span', 'bt-orta'), ust = el('span', 'bt-orta-ust');
      ust.append(el('b', '', k.ad), el('span', 'bt-tutar-y', para(x.v)));
      const cubuk = el('span', 'bt-cubuk'), dolu = el('i');
      dolu.style.width = Math.max(3, x.v / enCok * 100) + '%'; dolu.style.background = k.renk;
      cubuk.appendChild(dolu);
      orta.append(ust, cubuk, el('small', '', `%${Math.round(x.v / toplam * 100)} · ${adet} kayıt`));
      b.append(sim, orta);
      s.appendChild(b);
      if (acik) s.appendChild(kalemAyrinti(k, y, liste.filter((r) => r.k === x.k)));
    }
    return s;
  }
  /* açılan kalem: son altı ayın tutarları (fatura aydan aya nasıl değişmiş) ve bu dönemdeki kayıtları */
  function kalemAyrinti(k, y, liste) {
    const kap = el('div', 'bt-ayr');
    if (!G.yil) {
      const aylar = [5, 4, 3, 2, 1, 0].map((n) => ayKaydir(G.ay, -n)), v = aylar.map((ay) => ayToplami(ay, y, k.id)), enCok = Math.max(...v, 1);
      const mini = el('div', 'bt-mini');
      aylar.forEach((ay, i) => {
        const h = el('span', 'bt-mini-h' + (ay === G.ay ? ' secili' : '')), c = el('i');
        c.style.height = Math.max(v[i] > 0 ? 4 : 0, v[i] / enCok * 40) + 'px'; c.style.background = k.renk;
        h.append(el('b', '', v[i] > 0 ? Math.round(v[i]).toLocaleString('tr-TR') : '–'), c, el('small', '', KISA[+ay.slice(5) - 1]));
        mini.appendChild(h);
      });
      kap.appendChild(mini);
    }
    for (const r of liste) kap.appendChild(kayitSatiri(r, false));
    return kap;
  }
  function kayitSatiri(r, simgeli) {
    const k = kat(r.k), b = dugme('bt-kayit', null, () => formAc({ kayit: r }));
    b.appendChild(el('span', 'bt-gun', G.yil ? `${gunYaz(r.g)}` : gunYaz(r.g)));
    if (simgeli) { const sim = el('span', 'bt-sim kucuk', k.simge); sim.style.background = k.renk; b.appendChild(sim); }
    const t = el('span', 'bt-kayit-t');
    t.appendChild(el('b', '', simgeli ? k.ad : (r.n || k.ad)));
    if (simgeli && r.n) t.appendChild(el('small', '', r.n));
    b.append(t, el('span', 'bt-tutar-y ' + r.y, (r.y === 'gelir' ? '+' : '−') + para(r.tu)));
    b.setAttribute('aria-label', `${gunYaz(r.g)}, ${k.ad}, ${para(r.tu)}: düzenle`);
    return b;
  }

  // ---------------------------------------------------------------- form
  let form = null, okumaNo = 0, okuyor = false;
  const durum = (yazi, sinif) => { const p = $('bt-okuma'); p.textContent = yazi || ''; p.hidden = !yazi; p.className = 'bt-okuma' + (sinif ? ' ' + sinif : ''); };
  const hata = (yazi) => { $('bt-form-hata').textContent = yazi; };
  function formAc(o) {
    if (!api || !api.acik()) return;
    api.dokun();
    const r = o.kayit || null;
    form = { id: r ? r.id : '', y: r ? r.y : o.y, k: r ? r.k : o.y === 'gelir' ? 'maas' : '', elle: { tu: !!r, k: !!r, g: !!r, n: !!r } };
    $('bt-f-tu').value = r ? r.tu.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false }) : '';
    $('bt-f-g').value = r ? r.g : bugun();
    $('bt-f-n').value = r ? r.n : '';
    $('bt-sil').hidden = !r; $('bt-sil').textContent = 'Sil'; $('bt-sil').dataset.onay = '';
    $('bt-kaydet').disabled = false;
    $('bt-galeri').hidden = !!r;
    hata(''); durum('');
    formCiz();
    if (!$('dlg-butce-kayit').open) $('dlg-butce-kayit').showModal();
    if (!o.foto) $('bt-f-tu').focus();
  }
  function formCiz() {
    $('bt-form-baslik').textContent = form.id ? (form.y === 'gelir' ? 'Geliri düzenle' : 'Gideri düzenle') : form.y === 'gelir' ? 'Gelir yaz' : 'Gider yaz';
    $('dlg-butce-kayit').dataset.tur = form.y;
    for (const x of document.querySelectorAll('input[name="bt-f-y"]')) x.checked = x.value === form.y;
    const l = kalemler(form.y);
    if (form.k && !l.some((x) => x[0] === form.k)) form.k = '';
    $('bt-f-kat').replaceChildren(...l.map(([id, ad, simge, renk]) => {
      const b = dugme('bt-kalem' + (form.k === id ? ' on' : ''), null, () => { form.k = id; form.elle.k = true; formCiz(); });
      b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(form.k === id));
      const s = el('span', 'bt-sim kucuk', simge); s.style.background = renk;
      b.append(s, el('span', '', ad));
      return b;
    }));
  }
  /* Fotoğraf seçilince form hemen açılır; okuma arkada sürer ve bitince dokunulmamış alanları doldurur */
  async function fotoSecildi(e) {
    const dosya = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!dosya || !api || !api.acik()) return;
    if (!form || form.id) formAc({ y: 'gider', foto: true });
    if (!window.AnahtarOcr) { durum('Fotoğraf okuma bu cihazda açılamadı; tutarı elle yaz.', 'uyari'); return; }
    const no = ++okumaNo;
    okuyor = true;
    durum('Fotoğraf okunuyor…');
    try {
      const s = await window.AnahtarOcr.oku(dosya, (m) => {
        if (no !== okumaNo) return;
        durum(m && m.status === 'recognizing text' ? `Fotoğraf okunuyor… %${Math.round((m.progress || 0) * 100)}` : 'Okuma hazırlanıyor… (ilk seferde biraz sürer)');
      });
      if (no !== okumaNo || !form) return;
      const b = fisOku(s.metin);
      if (b.tu && !form.elle.tu) $('bt-f-tu').value = b.tu.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false });
      if (b.g && !form.elle.g) $('bt-f-g').value = b.g;
      if (b.k && !form.elle.k && form.y === 'gider') { form.k = b.k; formCiz(); }
      if (b.n && !form.elle.n && !$('bt-f-n').value) $('bt-f-n').value = b.n;
      durum(b.tu ? `Fotoğraftan okundu: ${para(b.tu)}${b.k ? ' · ' + kat(b.k).ad : ''}. Kontrol et, Kaydet’e dokun.` : 'Tutar net okunamadı; elle yaz. Işık iyi, yazı düz olursa daha iyi okunur.', b.tu ? 'tamam' : 'uyari');
    } catch (h) {
      if (no === okumaNo && form) durum(h && h.message === 'iptal' ? '' : 'Fotoğraf okunamadı; tutarı elle yaz.', 'uyari');
    } finally {
      if (no === okumaNo) okuyor = false;
    }
  }
  /* Okunan yazıdan tutar, tarih, kalem ve kısa not çıkarılır. Sıra: "ödenecek tutar", "genel toplam", … ; hiçbiri
     yoksa yazıdaki en büyük tutar alınır. */
  const sade = (s) => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[âî]/g, (h) => (h === 'â' ? 'a' : 'i'));
  const TUTAR_RE = /(?:\d{1,3}(?:[. ]\d{3})+|\d+)[.,]\d{2}(?!\d)/g;
  const ANAHTAR = ['odenecek tutar', 'odenecek', 'genel toplam', 'fatura tutari', 'toplam tutar', 'tahsil edilecek', 'toplam', 'tutar'];
  const ATLA = /ara ?toplam|kdv|matrah|indirim|iskonto|para ustu|onceki|gecmis|devreden/;
  const KELIME = {
    dogalgaz: ['dogal gaz', 'dogalgaz', 'sm3', 'gaz bedeli', 'gaz dagitim'], elektrik: ['elektrik', 'kwh', 'aktif enerji'],
    su: ['atiksu', 'atik su', 'su bedeli', 'kanalizasyon', 'su faturasi', 'su tuketim'], telefon: ['gsm', 'tarife', 'faturali hat', 'mobil', 'telefon'],
    internet: ['internet', 'fiber', 'adsl', 'vdsl', 'modem'], kira: ['aidat', 'kira'], market: ['market', 'kasiyer', 'poset', 'manav'],
    yakit: ['benzin', 'motorin', 'akaryakit', 'lpg', 'kursunsuz', 'pompa'], ulasim: ['otopark', 'bilet', 'taksi', 'otoyol', 'kopru gecis'],
    yemek: ['restoran', 'restaurant', 'lokanta', 'kafe', 'cafe', 'adisyon', 'kebap'], saglik: ['eczane', 'hastane', 'ilac', 'muayene'],
    egitim: ['okul', 'kirtasiye', 'kurs ucreti'], giyim: ['giyim', 'tekstil', 'ayakkabi'], sigorta: ['sigorta', 'police', 'kasko', 'motorlu tasitlar'],
  };
  function fisOku(metin) {
    const satirlar = String(metin || '').split('\n').map((s) => s.trim()).filter(Boolean), duz = satirlar.map(sade);
    const sayilar = (s) => (s.match(TUTAR_RE) || []).map(tutarOku).filter((v) => v > 0 && v < 1e7);
    let tu = 0;
    for (const a of ANAHTAR) {
      const bulunan = [];
      duz.forEach((s, i) => {
        if (!s.includes(a) || (ATLA.test(s) && !s.includes('dahil') && !a.startsWith('odenecek'))) return;
        let v = sayilar(satirlar[i]);
        if (!v.length && satirlar[i + 1]) v = sayilar(satirlar[i + 1]); // tutar bir alt satıra düşmüş olabilir
        if (v.length) bulunan.push(v[v.length - 1]);
      });
      if (bulunan.length) { tu = Math.max(...bulunan); break; }
    }
    if (!tu) { const hepsi = satirlar.flatMap(sayilar); if (hepsi.length) tu = Math.max(...hepsi); }
    const simdi = bugun();
    const tarihBul = (s) => {
      const m = /(\d{1,2})[./-](\d{1,2})[./-](\d{4})/.exec(s);
      if (!m) return '';
      const gun = +m[1], ay = +m[2], yil = +m[3], d = new Date(yil, ay - 1, gun);
      if (d.getMonth() !== ay - 1 || d.getDate() !== gun) return '';
      const t = `${yil}-${iki(ay)}-${iki(gun)}`;
      return t <= simdi && yil >= +simdi.slice(0, 4) - 2 ? t : '';
    };
    let g = '';
    for (const uygun of [(s) => s.includes('tarih') && !/son odeme|okuma|vade/.test(s), (s) => !/son odeme|vade/.test(s)]) {
      for (let i = 0; i < duz.length && !g; i++) if (uygun(duz[i])) g = tarihBul(satirlar[i]);
      if (g) break;
    }
    const tum = duz.join(' ');
    let k = '', enIyi = 0;
    for (const [id, l] of Object.entries(KELIME)) { const p = l.filter((x) => tum.includes(x)).length; if (p > enIyi) { enIyi = p; k = id; } }
    const ilk = satirlar.find((s) => { const harf = (s.match(/\p{L}/gu) || []).length; return harf >= 4 && harf / s.length > 0.6; }) || '';
    return { tu, g, k, n: ilk.replace(/\s+/g, ' ').slice(0, 40) };
  }
  async function kaydet() {
    if (!form || !api.acik()) return;
    api.dokun();
    const tu = tutarOku($('bt-f-tu').value), g = $('bt-f-g').value, l = kalemler(form.y);
    if (!tu) { hata('Tutarı yaz.'); $('bt-f-tu').focus(); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(g)) { hata('Tarihi seç.'); return; }
    const r = { id: form.id || ON + crypto.randomUUID(), y: form.y, k: l.some((x) => x[0] === form.k) ? form.k : l[l.length - 1][0], tu, g, n: $('bt-f-n').value.trim().slice(0, 60) };
    $('bt-kaydet').disabled = true;
    try {
      await api.yaz(kayit(r));
      $('dlg-butce-kayit').close();
      G.ay = g.slice(0, 7); G.kat = '';
      ciz();
      api.bildir(`${r.y === 'gelir' ? 'Gelir' : 'Gider'} yazıldı: ${para(tu)} · ${kat(r.k).ad}`);
    } catch { hata('Kaydedilemedi.'); $('bt-kaydet').disabled = false; }
  }
  /* silme iki dokunuşladır */
  async function silIste() {
    const d = $('bt-sil');
    if (!form || !form.id || !api.acik()) return;
    if (!d.dataset.onay) { d.dataset.onay = '1'; d.textContent = 'Emin misin? Evet, sil'; return; }
    try { await api.sil(form.id); $('dlg-butce-kayit').close(); ciz(); api.bildir('Kayıt silindi'); } catch { hata('Silinemedi.'); }
  }
  function formKapandi() {
    okumaNo++; form = null;
    if (okuyor && window.AnahtarOcr) window.AnahtarOcr.kapat(); // süren okuma iptal edilir
    okuyor = false;
  }

  // ---------------------------------------------------------------- pencere
  function ac() {
    if (!api || !api.acik()) return;
    api.dokun();
    G.ay = bugun().slice(0, 7); G.yil = false; G.kat = '';
    ciz();
    const p = $('dlg-butce');
    if (!p.open) p.showModal();
    $('bt-govde').scrollTop = 0;
  }
  function kapandi() {
    if (window.AnahtarOcr) window.AnahtarOcr.kapat(); // okuma motoru bellekten çıkar
    if (api && api.acik() && window.AnahtarHizli) window.AnahtarHizli.ciz(); // Benim’deki özet satırı yenilenir
  }
  /** Hızlı Bilgi’deki satırın alt yazısı: bu ayın gideri ve geliri. */
  function ozet() {
    if (!api || !api.acik()) return '';
    yukle();
    const ay = bugun().slice(0, 7), gider = ayToplami(ay, 'gider'), gelir = ayToplami(ay, 'gelir');
    if (!K.length) return 'Gelir, gider · fatura fotoğrafından yaz';
    return `${AYLAR[+ay.slice(5) - 1]}: gider ${paraKisa(gider)}${gelir ? ' · gelir ' + paraKisa(gelir) : ''}`;
  }
  /** Kilitlenince: tutarlar, form ve çizim bellekten ve ekrandan silinir. */
  function temizle() {
    okumaNo++;
    if (okuyor && window.AnahtarOcr) window.AnahtarOcr.kapat();
    okuyor = false; form = null; K = [];
    if ($('dlg-butce-kayit').open) $('dlg-butce-kayit').close();
    if ($('dlg-butce').open) $('dlg-butce').close();
    $('bt-govde').replaceChildren(); $('bt-f-kat').replaceChildren();
    $('bt-form').reset(); $('bt-alt').textContent = ''; durum(''); hata('');
  }
  function bagla() {
    $('bt-foto').addEventListener('click', () => $('bt-foto-dosya').click());
    $('bt-galeri').addEventListener('click', () => $('bt-galeri-dosya').click());
    $('bt-foto-dosya').addEventListener('change', fotoSecildi);
    $('bt-galeri-dosya').addEventListener('change', fotoSecildi);
    $('bt-gider').addEventListener('click', () => formAc({ y: 'gider' }));
    $('bt-gelir').addEventListener('click', () => formAc({ y: 'gelir' }));
    for (const x of document.querySelectorAll('input[name="bt-f-y"]')) x.addEventListener('change', () => { if (form && x.checked) { form.y = x.value; if (form.y === 'gelir' && !form.k) form.k = 'maas'; formCiz(); } });
    $('bt-f-tu').addEventListener('input', () => { if (form) form.elle.tu = true; hata(''); });
    $('bt-f-g').addEventListener('input', () => { if (form) form.elle.g = true; });
    $('bt-f-n').addEventListener('input', () => { if (form) form.elle.n = true; });
    $('bt-form').addEventListener('submit', (e) => { e.preventDefault(); kaydet(); });
    $('bt-sil').addEventListener('click', silIste);
    $('dlg-butce-kayit').addEventListener('close', formKapandi);
    $('dlg-butce').addEventListener('close', kapandi);
  }
  function baslat(verilen) { api = verilen; }
  bagla();
  return Object.freeze({ baslat, ac, ozet, temizle, fisOku });
})();
