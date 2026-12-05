/* Şirketsel · Personel listesi ve doğum günü hatırlatması.
   Kayıtlar "hb-pr-…" kimlikleriyle şifrelerle aynı şifreli dosyada durur ve eşitlenir. Liste Şirketsel sayfasında
   görünür; kart, ekleme, düzenleme ve Excel'den aktarma burada yapılır. İşaretlenen (★) kişilerin doğum günü bir
   gün önce ve o gün uyarı penceresinde, takvimde ve bekleyenlerde özel notlarıyla birlikte gösterilir.
   Excel'den yalnızca tanınan sütunlar alınır (TC kimlik numarası gibi sütunlar alınmaz). Bu dosyada kişi bilgisi yoktur. */
(() => {
  'use strict';
  const ON = 'hb-pr-';
  const ALANLAR = ['ad', 'sirket', 'birim', 'gorev', 'dogum', 'giris', 'tel', 'eposta', 'not'];
  const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const EN_COK = 3000;
  let api = null;
  let kartId = null;      // açık kişi kartı
  let duzenlenen = null;  // formda düzenlenen kayıt
  let aktarilacak = [];
  let aktarSayac = 0;

  const $ = (id) => document.getElementById(id);
  const el = (etiket, sinif, yazi) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; };
  const simge = (ad) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', '#i-' + ad); s.appendChild(u); return s;
  };
  const dugme = (sinif, ikon, ad, fn) => {
    const b = el('button', sinif); b.type = 'button';
    if (ikon) b.appendChild(simge(ikon));
    if (ad) { b.setAttribute('aria-label', ad); b.title = ad; }
    b.addEventListener('click', fn);
    return b;
  };
  const iki = (n) => String(n).padStart(2, '0');
  const temiz = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  /* arama ve başlık eşleştirme: büyük harf, Türkçe harfler sade, boşluk ve noktalama yok */
  const sade = (s) => String(s || '').toLocaleUpperCase('tr').replace(/[İIŞĞÜÖÇÂÎÛ]/g, (c) => ({ İ: 'I', I: 'I', Ş: 'S', Ğ: 'G', Ü: 'U', Ö: 'O', Ç: 'C', Â: 'A', Î: 'I', Û: 'U' }[c])).replace(/[^A-Z0-9]/g, '');

  // ---------------------------------------------------------------- tarih: 'YYYY-AA-GG' ya da yılsız '--AA-GG'
  const artik = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const aydaki = (y, a) => [31, artik(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][a - 1];
  function tarihKur(y, a, g) {
    if (!(a >= 1 && a <= 12 && g >= 1 && g <= aydaki(y || 2000, a))) return null;
    if (y && (y < 1900 || y > 2100)) return null;
    return y ? `${y}-${iki(a)}-${iki(g)}` : `--${iki(a)}-${iki(g)}`;
  }
  /** '' → boş; null → okunamadı; aksi hâlde tarih */
  function tarihCoz(v) {
    if (v && typeof v === 'object') v = v.d || '';
    if (typeof v === 'number') { // biçimsiz bırakılmış Excel tarihi
      if (v < 1000 || v > 80000) return null;
      const t = new Date(Math.round((v - 25569) * 86400000));
      return tarihKur(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
    }
    const s = temiz(v);
    if (!s) return '';
    let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
    if (m) return tarihKur(+m[1], +m[2], +m[3]);
    m = /^(\d{1,2})\s*[./-]\s*(\d{1,2})(?:\s*[./-]\s*(\d{4}|\d{2}))?\.?$/.exec(s);
    if (m) {
      let y = m[3] ? +m[3] : 0;
      if (m[3] && m[3].length === 2) y += y > new Date().getFullYear() % 100 ? 1900 : 2000;
      return tarihKur(y, +m[2], +m[1]);
    }
    m = /^(\d{1,2})\s+([A-Za-zÇĞİÖŞÜçğıöşü]+)(?:\s+(\d{4}))?$/.exec(s);
    if (m) { const a = AYLAR.findIndex((x) => sade(x) === sade(m[2])) + 1; if (a) return tarihKur(m[3] ? +m[3] : 0, a, +m[1]); }
    return null;
  }
  const parcala = (t) => ({ y: t.startsWith('--') ? 0 : +t.slice(0, 4), a: +t.slice(-5, -3), g: +t.slice(-2) });
  const tarihYaz = (t) => { if (!t) return ''; const p = parcala(t); return `${p.g} ${AYLAR[p.a - 1]}${p.y ? ' ' + p.y : ''}`; };
  const tarihKutu = (t) => { if (!t) return ''; const p = parcala(t); return `${iki(p.g)}.${iki(p.a)}${p.y ? '.' + p.y : ''}`; };
  /** O yıl kutlanan gün: 29 Şubat, artık olmayan yılda 28 Şubat */
  const kutlama = (t, y) => { const p = parcala(t); return new Date(y, p.a - 1, p.a === 2 && p.g === 29 && !artik(y) ? 28 : p.g); };
  function sonraki(t, simdi = new Date()) {
    const bugun = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate());
    let y = bugun.getFullYear(), g = kutlama(t, y);
    if (g < bugun) g = kutlama(t, ++y);
    const p = parcala(t);
    return { tarih: g, gun: Math.round((g - bugun) / 86400000), yas: p.y && y > p.y ? y - p.y : 0 };
  }
  function sure(t) { // işe girişten bu yana
    const p = parcala(t);
    if (!p.y) return '';
    const s = new Date();
    let ay = (s.getFullYear() - p.y) * 12 + (s.getMonth() + 1 - p.a) - (s.getDate() < p.g ? 1 : 0);
    if (ay < 0) return '';
    const y = Math.floor(ay / 12); ay %= 12;
    return [y ? `${y} yıl` : '', ay ? `${ay} ay` : ''].filter(Boolean).join(' ') || 'yeni başladı';
  }

  // ---------------------------------------------------------------- kayıtlar
  const tarihMi = (t) => /^(\d{4}-|--)\d{2}-\d{2}$/.test(t) && tarihKur(parcala(t).y, parcala(t).a, parcala(t).g) === t;
  function oku(e) {
    if (!e.id.startsWith(ON)) return null;
    try {
      const d = JSON.parse(e.notes);
      if (!d || d.pr !== 1) return null;
      const r = { id: e.id, y: !!d.y };
      for (const a of ALANLAR) r[a] = typeof d[a] === 'string' ? d[a] : '';
      for (const a of ['dogum', 'giris']) if (r[a] && !tarihMi(r[a])) r[a] = '';
      return r.ad ? r : null;
    } catch { return null; }
  }
  const liste = () => (api && api.acik() ? api.kayitlar().map(oku).filter(Boolean).sort((a, b) => a.ad.localeCompare(b.ad, 'tr')) : []);
  const bul = (id) => liste().find((r) => r.id === id) || null;
  const alanlar = (r) => ({
    id: r.id, title: `Personel: ${r.ad}`.slice(0, 120), username: '', password: '', url: '',
    notes: JSON.stringify({ pr: 1, ...Object.fromEntries(ALANLAR.map((a) => [a, r[a] || undefined])), y: r.y ? 1 : undefined }),
  });
  const kim = (r) => [r.gorev, r.birim, r.sirket].filter(Boolean).join(' · ');
  const basharf = (ad) => temiz(ad).split(' ').filter(Boolean).map((k) => k[0]).filter((_, i, d) => i === 0 || i === d.length - 1).join('').toLocaleUpperCase('tr');
  /* tümü büyük harfle yazılmış adlarda selamlama bağırmasın */
  const ilkAd = (ad) => { const k = temiz(ad).split(' ')[0] || ''; return k === k.toLocaleUpperCase('tr') ? k.charAt(0) + k.slice(1).toLocaleLowerCase('tr') : k; };

  // ---------------------------------------------------------------- doğum günü hatırlatması (takvim.js kullanır)
  const isaretliler = () => liste().filter((r) => r.y && r.dogum);
  const ozet = (r, s) => ({ id: r.id, ad: r.ad, kim: [r.gorev, r.sirket].filter(Boolean).join(' · '), not: r.not, gun: s.gun, yas: s.yas, tarih: s.tarih });
  const siraGun = (a, b) => a.gun - b.gun || a.ad.localeCompare(b.ad, 'tr');
  /** Uyarı penceresi: bugün ve yarın doğum günü olan işaretliler */
  const dogumUyari = (simdi = new Date()) => isaretliler().map((r) => ozet(r, sonraki(r.dogum, simdi))).filter((x) => x.gun <= 1).sort(siraGun);
  const yaklasan = (gun = 30) => isaretliler().map((r) => ozet(r, sonraki(r.dogum))).filter((x) => x.gun <= gun).sort(siraGun);
  const gunAnahtari = (k) => { const [y, a, g] = k.split('-').map(Number); return { y, d: new Date(y, a - 1, g) }; };
  /** Takvimde bir gün: o gün kutlanan işaretliler */
  function gunde(k) {
    const { y, d } = gunAnahtari(k);
    return isaretliler().filter((r) => +kutlama(r.dogum, y) === +d)
      .map((r) => { const p = parcala(r.dogum); return { ...ozet(r, { gun: null, yas: p.y && y > p.y ? y - p.y : 0, tarih: d }) }; });
  }
  /** Takvim ızgarası için: liste bir kez okunur, gün başına yalnızca karşılaştırılır */
  function isaretci() {
    const l = isaretliler();
    return (k) => { const { y, d } = gunAnahtari(k); return l.some((r) => +kutlama(r.dogum, y) === +d); };
  }
  const neZaman = (x) => (x.gun === null ? 'Doğum günü' : x.gun === 0 ? 'Bugün doğum günü' : x.gun === 1 ? 'Yarın doğum günü' : `${x.tarih.getDate()} ${AYLAR[x.tarih.getMonth()]} · ${x.gun} gün sonra`);
  function satir(x) {
    const li = el('li', 'tk-satir dogum' + (x.gun === 0 ? ' bugun' : ''));
    const pasta = el('span', 'tk-pasta', '🎂'); pasta.setAttribute('aria-hidden', 'true');
    const m = dugme('tk-metin', null, null, () => kartAc(x.id));
    m.append(el('b', '', x.ad), el('small', '', [neZaman(x), x.yas ? `${x.yas} yaş` : '', x.kim].filter(Boolean).join(' · ')));
    if (x.not) m.append(el('span', 'tk-detay', x.not));
    li.append(pasta, m, dugme('tk-kucuk pr-wa', 'chat', `${x.ad}: kutlama mesajı (WhatsApp)`, () => kutla(x.id)));
    li.metinAl = () => [`${x.ad} · ${neZaman(x)}`, x.not].filter(Boolean).join('\n');
    return li;
  }

  // ---------------------------------------------------------------- WhatsApp (mesajı kullanıcı kendisi gönderir)
  function waNo(tel) {
    const ham = String(tel || '').trim();
    let n = ham.replace(/\D/g, '');
    if (ham.startsWith('+')) return n;
    if (n.startsWith('00')) return n.slice(2);
    if (n.length === 11 && n.startsWith('0')) return '90' + n.slice(1);
    if (n.length === 10 && n.startsWith('5')) return '90' + n;
    return n.length >= 11 ? n : '';
  }
  function baglanti(url, yeniSekme) {
    const a = document.createElement('a'); a.href = url;
    if (yeniSekme) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    document.body.appendChild(a); a.click(); a.remove();
  }
  function wa(r, metin) {
    const no = waNo(r.tel);
    const dokunmatik = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    const q = metin ? `text=${encodeURIComponent(metin)}` : '';
    if (dokunmatik) baglanti(`https://wa.me/${no}${q ? '?' + q : ''}`, true);
    else baglanti(`whatsapp://send?${[no ? 'phone=' + no : '', q].filter(Boolean).join('&')}`, false);
  }
  const kutlamaYazisi = (r) => `Sevgili ${ilkAd(r.ad)}, doğum günün kutlu olsun! 🎂 Sağlık, mutluluk ve başarı dolu güzel bir yaş dilerim.`;
  function kutla(id) { const r = bul(id); if (r) { api.dokun(); wa(r, kutlamaYazisi(r)); } }

  // ---------------------------------------------------------------- kişi kartı
  function kartSatirlari(r) {
    const s = [];
    if (r.dogum) {
      const x = sonraki(r.dogum);
      const kalan = x.gun === 0 ? 'bugün 🎉' : x.gun === 1 ? 'yarın' : `${x.gun} gün kaldı`;
      s.push(['Doğum günü', [tarihYaz(r.dogum), x.yas ? (x.gun ? `${x.yas} yaşına girecek` : `${x.yas} yaşında`) : '', kalan].filter(Boolean).join(' · ')]);
    }
    if (r.giris) s.push(['İşe giriş', [tarihYaz(r.giris), sure(r.giris)].filter(Boolean).join(' · ')]);
    if (r.tel) s.push(['Telefon', r.tel]);
    if (r.eposta) s.push(['E-posta', r.eposta]);
    if (r.not) s.push(['Özel not', r.not]);
    return s;
  }
  const kartYazisi = (r) => [r.ad, kim(r), ...kartSatirlari(r).map(([k, v]) => `${k}: ${v}`)].filter(Boolean).join('\n');
  function kartCiz() {
    if (!$('dlg-pr-kart').open) return;
    const r = kartId && bul(kartId);
    if (!r) { $('dlg-pr-kart').close(); return; }
    $('pr-k-ad').textContent = r.ad;
    $('pr-k-kim').textContent = kim(r) || 'Personel';
    $('pr-k-harf').textContent = basharf(r.ad);
    const y = $('pr-k-yildiz');
    y.setAttribute('aria-pressed', String(r.y));
    y.textContent = r.y ? '★ İşaretli: doğum günü sana hatırlatılır' : '☆ İşaretle: doğum günü hatırlatılsın';
    const satirlar = kartSatirlari(r).map(([k, v]) => {
      const b = dugme('pr-k-satir' + (k === 'Özel not' ? ' not' : ''), null, `${k} kopyala`, () => api.kopyala(v, k));
      const t = el('span'); t.append(el('small', '', k), el('span', '', v));
      b.append(t, simge('copy'));
      return b;
    });
    if (!r.dogum && r.y) satirlar.unshift(el('p', 'pr-uyari', 'Hatırlatma için doğum tarihini de yaz (Düzenle).'));
    $('pr-k-liste').replaceChildren(...satirlar);
    const ara = $('pr-k-ara'), posta = $('pr-k-eposta');
    ara.hidden = !r.tel; if (r.tel) ara.href = `tel:${r.tel.replace(/[^\d+]/g, '')}`; else ara.removeAttribute('href');
    posta.hidden = !r.eposta; if (r.eposta) posta.href = `mailto:${encodeURIComponent(r.eposta).replace(/%40/g, '@')}`; else posta.removeAttribute('href');
    const yakin = r.dogum && sonraki(r.dogum).gun <= 1;
    $('pr-k-wa').querySelector('span').textContent = yakin ? 'Kutla' : 'WhatsApp';
    $('pr-k-wa').hidden = !r.tel && !yakin;
  }
  function kartAc(id) {
    if (!api || !api.acik() || !bul(id)) return;
    api.dokun();
    kartId = id;
    if (!$('dlg-pr-kart').open) $('dlg-pr-kart').showModal();
    kartCiz();
    $('dlg-pr-kart').scrollTop = 0;
  }
  async function yildizDegistir(id) {
    const r = api.acik() && bul(id);
    if (!r) return;
    api.dokun();
    await api.yaz(alanlar({ ...r, y: !r.y }));
    api.bildir(r.y ? 'İşaret kaldırıldı' : r.dogum ? 'İşaretlendi: doğum günü hatırlatılacak' : 'İşaretlendi. Hatırlatma için doğum tarihini de yaz.');
    ciz();
  }

  // ---------------------------------------------------------------- ekle / düzenle
  function sirketOnerileri() {
    const adlar = new Set(liste().map((r) => r.sirket).filter(Boolean));
    for (const s of (window.AnahtarHizli ? window.AnahtarHizli.sirketler() : [])) adlar.add(s.kisa);
    $('pr-sirketler').replaceChildren(...[...adlar].sort((a, b) => a.localeCompare(b, 'tr')).map((a) => { const o = el('option'); o.value = a; return o; }));
  }
  function formAc(r) {
    if (!api || !api.acik()) return;
    api.dokun();
    duzenlenen = r;
    $('pr-f-ust').textContent = r ? 'Kişiyi düzenle' : 'Yeni personel';
    for (const a of ALANLAR) $('pr-f-' + a).value = r ? (a === 'dogum' || a === 'giris' ? tarihKutu(r[a]) : r[a]) : '';
    $('pr-f-y').checked = !!(r && r.y);
    $('pr-f-sil').hidden = !r;
    $('pr-f-hata').textContent = '';
    sirketOnerileri();
    $('dlg-pr-form').showModal();
    $('dlg-pr-form').scrollTop = 0;
  }
  async function formKaydet(ev) {
    ev.preventDefault();
    if (!api.acik()) return;
    const v = {};
    for (const a of ALANLAR) v[a] = a === 'not' ? $('pr-f-not').value.trim() : temiz($('pr-f-' + a).value);
    if (!v.ad) { $('pr-f-hata').textContent = 'Ad soyad boş olamaz.'; $('pr-f-ad').focus(); return; }
    for (const [a, etiket] of [['dogum', 'Doğum tarihi'], ['giris', 'İşe giriş tarihi']]) {
      const t = tarihCoz(v[a]);
      if (t === null) { $('pr-f-hata').textContent = `${etiket} okunamadı: GG.AA.YYYY ya da GG.AA yaz.`; $('pr-f-' + a).focus(); return; }
      v[a] = t;
    }
    const eski = duzenlenen;
    const r = { id: eski ? eski.id : ON + crypto.randomUUID(), ...v, y: $('pr-f-y').checked };
    $('dlg-pr-form').close();
    await api.yaz(alanlar(r));
    api.bildir(eski ? 'Güncellendi' : 'Kişi eklendi');
    ciz();
  }
  async function formSil() {
    const r = duzenlenen;
    if (!r || !window.confirm(`“${r.ad}” personel listesinden silinsin mi?`)) return;
    $('dlg-pr-form').close();
    if ($('dlg-pr-kart').open) $('dlg-pr-kart').close();
    await api.sil(r.id);
    api.bildir('Silindi');
    ciz();
  }

  // ---------------------------------------------------------------- Excel'den aktarma
  const BASLIK = {
    ADSOYAD: 'adsoyad', ADISOYADI: 'adsoyad', ADSOYADI: 'adsoyad', ADISOYAD: 'adsoyad', ADIVESOYADI: 'adsoyad', ADVESOYAD: 'adsoyad', ISIMSOYISIM: 'adsoyad', ISIMSOYAD: 'adsoyad',
    PERSONEL: 'adsoyad', PERSONELADI: 'adsoyad', PERSONELADSOYAD: 'adsoyad', PERSONELADISOYADI: 'adsoyad', CALISAN: 'adsoyad', CALISANADI: 'adsoyad', CALISANADSOYAD: 'adsoyad',
    AD: 'ad', ADI: 'ad', ISIM: 'ad', SOYAD: 'soyad', SOYADI: 'soyad', SOYISIM: 'soyad',
    SIRKET: 'sirket', SIRKETADI: 'sirket', SIRKETUNVANI: 'sirket', FIRMA: 'sirket', ISYERI: 'sirket',
    BIRIM: 'birim', BIRIMI: 'birim', DEPARTMAN: 'birim', BOLUM: 'birim', BOLUMU: 'birim', MUDURLUK: 'birim', MUDURLUGU: 'birim', DIREKTORLUK: 'birim',
    GOREV: 'gorev', GOREVI: 'gorev', UNVAN: 'gorev', UNVANI: 'gorev', POZISYON: 'gorev', POZISYONU: 'gorev', MESLEK: 'gorev',
    DOGUMTARIHI: 'dogum', DOGUMTAR: 'dogum', DTARIHI: 'dogum', DOGUMGUNU: 'dogum', DOGUM: 'dogum',
    ISEGIRISTARIHI: 'giris', ISEGIRIS: 'giris', GIRISTARIHI: 'giris', ISEBASLAMATARIHI: 'giris', ISEBASLAMA: 'giris',
    TELEFON: 'tel', TEL: 'tel', TELEFONNO: 'tel', CEPTELEFONU: 'tel', CEPTELEFON: 'tel', CEPTEL: 'tel', CEP: 'tel', CEPNO: 'tel', GSM: 'tel',
    EPOSTA: 'eposta', EMAIL: 'eposta', MAIL: 'eposta', EPOSTAADRESI: 'eposta', MAILADRESI: 'eposta',
    NOT: 'not', NOTU: 'not', NOTLAR: 'not', ACIKLAMA: 'not', OZELNOT: 'not', OZELBILGI: 'not',
  };
  const hucre = (v) => (v == null ? '' : typeof v === 'object' ? v.d || '' : temiz(v));
  function telDuzelt(s) {
    const d = s.replace(/\D/g, '');
    const o = d.length === 10 && d[0] === '5' ? '0' + d : d.length === 12 && d.startsWith('905') ? '0' + d.slice(2) : d;
    return o.length === 11 && o.startsWith('05') ? `${o.slice(0, 4)} ${o.slice(4, 7)} ${o.slice(7, 9)} ${o.slice(9)}` : s;
  }
  function coz(satirlar) {
    let bas = -1, kolon = [];
    for (let i = 0; i < Math.min(satirlar.length, 15); i++) {
      const k = Array.from(satirlar[i], (v) => BASLIK[sade(hucre(v))] || null);
      if ((k.includes('adsoyad') || k.includes('ad')) && k.filter(Boolean).length >= 2) { bas = i; kolon = k; break; }
    }
    if (bas < 0) return { kayitlar: [], alinmayan: [], sorun: 'Başlık satırı bulunamadı. Tabloda “Ad Soyad” ve en az bir başlık daha (ör. “Doğum Tarihi”) olmalı.' };
    const alinmayan = Array.from(satirlar[bas], (v, i) => (kolon[i] ? '' : hucre(v))).filter(Boolean);
    const kayitlar = [];
    for (const s of satirlar.slice(bas + 1)) {
      const ham = {};
      kolon.forEach((k, i) => { if (k && s[i] !== undefined && s[i] !== '' && ham[k] === undefined) ham[k] = s[i]; });
      const ad = temiz(ham.adsoyad !== undefined ? hucre(ham.adsoyad) : [hucre(ham.ad), hucre(ham.soyad)].filter(Boolean).join(' '));
      if (!ad) continue;
      const r = { ad, uyari: [] };
      for (const a of ['sirket', 'birim', 'gorev', 'eposta', 'not']) r[a] = hucre(ham[a]);
      r.tel = telDuzelt(hucre(ham.tel));
      for (const [a, etiket] of [['dogum', 'doğum tarihi'], ['giris', 'işe giriş tarihi']]) {
        const t = ham[a] === undefined ? '' : tarihCoz(ham[a]);
        if (t === null) r.uyari.push(`${etiket} okunamadı: ${hucre(ham[a]) || ham[a]}`);
        r[a] = t || '';
      }
      kayitlar.push(r);
      if (kayitlar.length > EN_COK) return { kayitlar: [], alinmayan, sorun: `Listede ${EN_COK} kişiden fazlası var. Dosyayı bölüp yükle.` };
    }
    return { kayitlar, alinmayan, sorun: kayitlar.length ? '' : 'Başlığın altında kişi bulunamadı.' };
  }
  /* aynı ad ve şirket varsa güncellenir: işaret ve dolu alanlar korunur */
  function birlestir(gelen) {
    const eski = liste();
    const anahtar = (r) => `${sade(r.ad)}|${sade(r.sirket)}`;
    const harita = new Map(eski.map((r) => [anahtar(r), r]));
    const adaGore = new Map();
    for (const r of eski) { const k = sade(r.ad); adaGore.set(k, adaGore.has(k) ? null : r); }
    const sonuc = new Map();
    for (const r of gelen) {
      const var_ = harita.get(anahtar(r)) || (!r.sirket && adaGore.get(sade(r.ad))) || null;
      const k = var_ ? var_.id : anahtar(r);
      const once = sonuc.get(k);
      const yeni = once ? once.kayit : var_ ? { ...var_ } : { id: ON + crypto.randomUUID(), y: false, ...Object.fromEntries(ALANLAR.map((a) => [a, ''])) };
      for (const a of ALANLAR) if (r[a]) yeni[a] = r[a];
      const durum = !var_ ? 'yeni' : ALANLAR.some((a) => yeni[a] !== var_[a]) ? 'guncelle' : 'ayni';
      sonuc.set(k, { kayit: yeni, durum, uyari: r.uyari });
    }
    return [...sonuc.values()];
  }
  function aktarDugmesi() {
    const n = aktarilacak.filter((s) => s.durum !== 'ayni').length;
    $('pr-a-kaydet').disabled = !n;
    $('pr-a-kaydet').textContent = n ? `${n} kişiyi kaydet` : 'Kaydet';
  }
  function aktarGoster(c) {
    aktarilacak = birlestir(c.kayitlar);
    const dugumler = [];
    if (c.sorun) dugumler.push(el('p', 'error', c.sorun));
    if (aktarilacak.length) {
      const say = (d) => aktarilacak.filter((s) => s.durum === d).length;
      dugumler.push(el('p', 'ak-ozet', `${aktarilacak.length} kişi bulundu: ${say('yeni')} yeni · ${say('guncelle')} güncellenecek · ${say('ayni')} zaten aynı`));
      if (c.alinmayan.length) dugumler.push(el('p', 'muted small', `Alınmayan sütunlar: ${c.alinmayan.join(', ')}`));
      const l = el('ul', 'ak-liste');
      for (const s of aktarilacak.slice(0, 60)) {
        const li = el('li');
        const r = s.kayit;
        li.append(el('b', '', r.ad), el('small', '', [s.durum === 'yeni' ? 'yeni' : s.durum === 'guncelle' ? 'güncellenecek' : 'aynı', r.sirket, r.dogum ? `🎂 ${tarihYaz(r.dogum)}` : 'doğum tarihi yok'].filter(Boolean).join(' · ')));
        for (const u of s.uyari) li.appendChild(el('em', '', `⚠ ${u}`));
        l.appendChild(li);
      }
      dugumler.push(l);
      if (aktarilacak.length > 60) dugumler.push(el('p', 'muted small', `… ve ${aktarilacak.length - 60} kişi daha.`));
    }
    $('pr-a-sonuc').replaceChildren(...dugumler);
    aktarDugmesi();
  }
  function aktarHata(yazi) {
    aktarilacak = [];
    $('pr-a-sonuc').replaceChildren(el('p', 'error', yazi));
    aktarDugmesi();
  }
  async function dosyadanOku(dosya) {
    const { sayfalar } = await window.AnahtarXlsx.oku(dosya);
    let en = null;
    for (const s of sayfalar) { const c = coz(s.satirlar); if (!en || c.kayitlar.length > en.kayitlar.length) en = c; }
    return en;
  }
  function aktarMetin() {
    clearTimeout(aktarSayac);
    aktarSayac = setTimeout(async () => {
      const metin = $('pr-a-metin').value;
      if (!metin.trim()) { aktarilacak = []; $('pr-a-sonuc').replaceChildren(); aktarDugmesi(); return; }
      try { const c = await dosyadanOku(new File([metin], 'yapistirilan.tsv')); if (api.acik()) aktarGoster(c); }
      catch (e) { aktarHata((e && e.message) || 'Yapıştırılan metin okunamadı.'); }
    }, 250);
  }
  async function aktarDosya() {
    const dosya = $('pr-a-file').files[0];
    $('pr-a-file').value = '';
    if (!dosya) return;
    try { const c = await dosyadanOku(dosya); if (!api.acik()) return; $('pr-a-metin').value = ''; aktarGoster(c); }
    catch (e) { aktarHata((e && e.message) || 'Dosya okunamadı.'); }
  }
  async function aktarKaydet() {
    const yazilacak = aktarilacak.filter((s) => s.durum !== 'ayni').map((s) => alanlar(s.kayit));
    if (!yazilacak.length || !api.acik()) return;
    $('dlg-pr-aktar').close();
    await api.topluYaz(yazilacak);
    api.bildir(`${yazilacak.length} kişi kaydedildi`);
    ciz();
  }
  function aktarKapat() {
    clearTimeout(aktarSayac);
    aktarilacak = [];
    $('pr-a-metin').value = '';
    $('pr-a-sonuc').replaceChildren();
  }
  function aktarAc() {
    if (!api || !api.acik()) return;
    api.dokun();
    aktarKapat();
    aktarDugmesi();
    $('dlg-pr-aktar').showModal();
    $('dlg-pr-aktar').scrollTop = 0;
  }

  // ---------------------------------------------------------------- Şirketsel sayfası
  /** Listede gösterilecekler; telefon, e-posta ve not sayfaya verilmez */
  function veri() {
    return liste().map((r) => {
      const s = r.dogum ? sonraki(r.dogum) : null, p = r.dogum ? parcala(r.dogum) : null;
      return { id: r.id, ad: r.ad, kim: kim(r), sirket: r.sirket || '', birim: r.birim || '', gorev: r.gorev || '', harf: basharf(r.ad), y: r.y, dogum: p ? `${p.g} ${AYLAR[p.a - 1]}` : '', kalan: s ? s.gun : null, ara: sade([r.ad, r.sirket, r.birim, r.gorev].join(' ')) };
    });
  }
  function islem(ne, id) {
    if (!api || !api.acik()) return;
    if (ne === 'ekle') formAc(null);
    else if (ne === 'aktar') aktarAc();
    else if (ne === 'kart') kartAc(id);
    else if (ne === 'yildiz') yildizDegistir(id);
  }

  // ---------------------------------------------------------------- bağlantı
  function ciz() {
    if (!api || !api.acik()) return;
    kartCiz();
    try { const w = $('ym-frame').contentWindow; if (w && typeof w.ymPersonelCiz === 'function') w.ymPersonelCiz(); } catch { /* yok say */ }
  }
  function temizle() {
    if (!api) return;
    kartId = null; duzenlenen = null;
    for (const id of ['dlg-pr-kart', 'dlg-pr-form', 'dlg-pr-aktar']) if ($(id).open) $(id).close();
    aktarKapat();
    for (const a of ALANLAR) $('pr-f-' + a).value = '';
    for (const id of ['pr-k-liste', 'pr-sirketler']) $(id).replaceChildren();
    for (const id of ['pr-k-ad', 'pr-k-kim', 'pr-k-harf']) $(id).textContent = '';
    $('pr-k-ara').removeAttribute('href'); $('pr-k-eposta').removeAttribute('href');
  }
  function baslat(verilen) {
    if (api) return;
    api = verilen;
    $('pr-form').addEventListener('submit', formKaydet);
    $('pr-f-sil').addEventListener('click', formSil);
    $('pr-k-duzenle').addEventListener('click', () => { const r = kartId && bul(kartId); if (r) formAc(r); });
    $('pr-k-yildiz').addEventListener('click', () => { if (kartId) yildizDegistir(kartId); });
    $('pr-k-wa').addEventListener('click', () => {
      const r = kartId && bul(kartId);
      if (!r) return;
      api.dokun();
      wa(r, r.dogum && sonraki(r.dogum).gun <= 1 ? kutlamaYazisi(r) : '');
    });
    $('pr-k-kopya').addEventListener('click', () => { const r = kartId && bul(kartId); if (r) api.kopyala(kartYazisi(r), 'Kişi bilgileri'); });
    $('pr-k-not').addEventListener('click', async () => {
      const r = kartId && bul(kartId);
      if (!r || !api.notEkle) return;
      await api.notEkle({ baslik: r.ad, metin: kartYazisi(r), sinif: 'tuzel' });
      api.bildir('Not Defteri’ne eklendi (Tüzel)');
    });
    $('dlg-pr-kart').addEventListener('close', () => { if (!$('dlg-pr-kart').open) { kartId = null; $('pr-k-liste').replaceChildren(); } });
    $('dlg-pr-form').addEventListener('close', () => { if (!$('dlg-pr-form').open) duzenlenen = null; });
    $('pr-a-metin').addEventListener('input', aktarMetin);
    $('pr-a-file').addEventListener('change', aktarDosya);
    $('pr-a-kaydet').addEventListener('click', aktarKaydet);
    $('dlg-pr-aktar').addEventListener('close', () => { if (!$('dlg-pr-aktar').open) aktarKapat(); });
  }
  window.AnahtarPersonel = Object.freeze({ baslat, ciz, temizle, veri, sade, islem, dogumUyari, yaklasan, gunde, isaretci, satir, kartAc, tarihCoz });
})();
