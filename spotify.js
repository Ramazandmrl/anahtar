/* Spotify: üst şeritteki simge Spotify'ı açar. Spotify'dan kopyalanan bağlantılar listeye eklenir; "Burada çal"
   Spotify'ın kendi oynatıcısını uygulamanın altında açar. Spotify hesabı ve şifresi RaDe'ye girilmez; oynatıcı
   yalnızca "Burada çal" denince open.spotify.com'dan yüklenir. Kayıtlar "hb-sp-" kimlikleriyle şifrelerle aynı
   şifreli dosyada durur ve eşitlenir. */
(() => {
  'use strict';
  let api = null;
  let calan = null; // alttaki oynatıcıda açık olan
  const $ = (id) => document.getElementById(id);
  const el = (etiket, sinif, yazi) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; };
  const simge = (ad) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', '#i-' + ad); s.appendChild(u); return s;
  };

  const TUR_ADI = { playlist: 'Çalma listesi', album: 'Albüm', track: 'Şarkı', artist: 'Sanatçı', show: 'Podcast', episode: 'Podcast bölümü' };
  /* yalnızca open.spotify.com bağlantıları ve spotify:… adresleri kabul edilir */
  function coz(metin) {
    const s = String(metin || '').trim();
    const m = /spotify:(playlist|album|track|artist|show|episode):([A-Za-z0-9]{10,40})/.exec(s)
      || /open\.spotify\.com\/(?:intl-[a-z-]+\/)?(?:embed\/)?(playlist|album|track|artist|show|episode)\/([A-Za-z0-9]{10,40})/i.exec(s);
    return m ? { tur: m[1].toLowerCase(), kimlik: m[2] } : null;
  }
  const webAdresi = (x) => `https://open.spotify.com/${x.tur}/${x.kimlik}`;
  const oynaticiAdresi = (x) => `https://open.spotify.com/embed/${x.tur}/${x.kimlik}`;

  function oku(e) {
    if (!e.id.startsWith('hb-sp-')) return null;
    try {
      const d = JSON.parse(e.notes);
      if (d && d.sp === 1 && TUR_ADI[d.tur] && /^[A-Za-z0-9]{10,40}$/.test(d.kimlik)) return { id: e.id, tur: d.tur, kimlik: d.kimlik, ad: String(d.ad || ''), sira: e.createdAt || 0 };
    } catch { /* tanınmayan kayıt */ }
    return null;
  }
  const liste = () => api.kayitlar().map(oku).filter(Boolean).sort((a, b) => a.sira - b.sira);
  const ad = (x) => x.ad || TUR_ADI[x.tur];

  function satir(x) {
    const li = el('li', 'sp-satir');
    const cal = el('button', 'sp-cal'); cal.type = 'button'; cal.setAttribute('aria-label', `${ad(x)}: burada çal`);
    cal.appendChild(simge('play'));
    cal.addEventListener('click', () => calmayaBasla(x));
    const t = el('span', 'sp-t'); t.append(el('b', '', ad(x)), el('small', '', TUR_ADI[x.tur]));
    const ac = el('a', 'sp-dis', 'Spotify’da aç'); ac.href = webAdresi(x); ac.target = '_blank'; ac.rel = 'noopener noreferrer';
    const sil = el('button', 'sp-sil'); sil.type = 'button'; sil.setAttribute('aria-label', `${ad(x)}: listeden çıkar`);
    sil.appendChild(simge('cop'));
    sil.addEventListener('click', () => silSor(x));
    li.append(cal, t, ac, sil);
    return li;
  }
  function ciz() {
    if (!api || !api.acik()) return;
    const l = liste();
    $('sp-liste').replaceChildren(...(l.length ? l.map(satir) : [el('li', 'sp-bos', 'Henüz eklediğin liste yok.')]));
  }

  function calmayaBasla(x) {
    calan = x;
    const f = document.createElement('iframe');
    f.src = oynaticiAdresi(x);
    f.title = `Spotify oynatıcı: ${ad(x)}`;
    f.setAttribute('allow', 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture');
    $('sp-cerceve').replaceChildren(f);
    $('sp-calan').textContent = ad(x);
    $('sp-calan-ac').href = webAdresi(x);
    const tek = x.tur === 'track' || x.tur === 'episode'; // tek parça küçük oynatıcıyla yeter
    $('sp-calar').classList.toggle('tek', tek);
    $('sp-boy').hidden = tek;
    boyAyarla(false);
    $('sp-calar').hidden = false;
    document.body.classList.add('sp-acik');
    if ($('dlg-spotify').open) $('dlg-spotify').close();
  }
  function boyAyarla(buyuk) {
    $('sp-calar').classList.toggle('buyuk', buyuk);
    $('sp-boy').setAttribute('aria-pressed', String(buyuk));
    $('sp-boy').textContent = buyuk ? 'Küçült' : 'Listeyi göster';
  }
  function kapat() {
    calan = null;
    $('sp-cerceve').replaceChildren(); // müzik durur
    $('sp-calar').hidden = true;
    document.body.classList.remove('sp-acik');
  }

  async function ekle(ev) {
    ev.preventDefault();
    if (!api.acik()) return;
    const metin = $('sp-link').value.trim(), k = coz(metin);
    const hata = $('sp-err');
    if (!k) {
      hata.textContent = !metin ? 'Önce Spotify bağlantısını yapıştır.' : /spotify\.link/i.test(metin) ? 'Bu kısa bağlantı okunamıyor: Spotify’da açıp ⋯ → Paylaş → Bağlantıyı kopyala ile uzun bağlantıyı al.' : 'Bu bir Spotify bağlantısı değil (open.spotify.com/… olmalı).';
      return;
    }
    hata.textContent = '';
    const var_ = liste().find((x) => x.tur === k.tur && x.kimlik === k.kimlik);
    const id = var_ ? var_.id : 'hb-sp-' + crypto.randomUUID();
    const yeniAd = $('sp-ad').value.trim() || (var_ ? var_.ad : '');
    await api.yaz({ id, title: 'Spotify listesi', notes: JSON.stringify({ sp: 1, tur: k.tur, kimlik: k.kimlik, ad: yeniAd }) });
    $('sp-link').value = ''; $('sp-ad').value = '';
    ciz();
    api.bildir(var_ ? 'Güncellendi' : 'Listeye eklendi');
  }
  async function silSor(x) {
    if (!window.confirm(`“${ad(x)}” listeden çıkarılsın mı? (Spotify’daki listen silinmez.)`)) return;
    if (calan && calan.id === x.id) kapat();
    await api.sil(x.id);
    ciz();
  }

  function ac() {
    if (!api || !api.acik()) return;
    $('sp-err').textContent = '';
    ciz();
    $('dlg-spotify').showModal();
    $('dlg-spotify').scrollTop = 0;
  }
  function temizle() {
    if (!api) return;
    kapat();
    $('sp-liste').replaceChildren();
    $('sp-link').value = ''; $('sp-ad').value = ''; $('sp-err').textContent = '';
  }
  function baslat(verilen) {
    if (api) return;
    api = verilen;
    $('ds-spotify').addEventListener('click', ac);
    $('sp-form').addEventListener('submit', ekle);
    $('sp-kapat').addEventListener('click', kapat);
    $('sp-boy').addEventListener('click', () => boyAyarla(!$('sp-calar').classList.contains('buyuk')));
  }
  window.AnahtarSpotify = Object.freeze({ baslat, temizle, ciz, coz });
})();
