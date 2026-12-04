/*
 * RaDe · Özdeyişler
 * Atasözleri ve bilinen büyüklerin sözleri; "günün özdeyişi", süzgeç, sesli okuma, kopyalama ve paylaşma.
 * Güvenlik kuralı (CSP) satır içi kod/stil kabul etmez: olaylar addEventListener ile bağlanır.
 */
'use strict';
window.AnahtarOzdeyis = (() => {
  const GRUPLAR = [
    ['', 'Tümü'], ['atasozu', 'Atasözleri'], ['ataturk', 'Atatürk'], ['mevlana', 'Mevlâna'],
    ['yunus', 'Yunus Emre'], ['hacibektas', 'Hacı Bektaş'], ['dunya', 'Dünyadan'],
  ];
  const YAZAR = { atasozu: 'Atasözü', ataturk: 'Mustafa Kemal Atatürk', mevlana: 'Mevlâna', yunus: 'Yunus Emre', hacibektas: 'Hacı Bektaş Veli' };
  const SOZLER = [
    ...['Damlaya damlaya göl olur.', 'Ayağını yorganına göre uzat.', 'Sakla samanı, gelir zamanı.', 'Bir elin nesi var, iki elin sesi var.',
      'Ağaç yaşken eğilir.', 'Acele işe şeytan karışır.', 'Tatlı dil yılanı deliğinden çıkarır.', 'Güneş balçıkla sıvanmaz.',
      'İşleyen demir pas tutmaz.', 'Komşu komşunun külüne muhtaçtır.', 'Gülü seven dikenine katlanır.', 'Dost kara günde belli olur.',
      'Ne ekersen onu biçersin.', 'Bugünün işini yarına bırakma.', 'Taşıma suyla değirmen dönmez.', 'Her yiğidin bir yoğurt yiyişi vardır.',
      'Bakarsan bağ olur, bakmazsan dağ olur.', 'Sora sora Bağdat bulunur.', 'Akıl yaşta değil, baştadır.', 'Hazıra dağ dayanmaz.',
      'Mum dibine ışık vermez.', 'Keskin sirke küpüne zarar verir.', 'Gün doğmadan neler doğar.', 'Söz gümüşse sükût altındır.',
      'Sabreden derviş muradına ermiş.', 'Rüzgâr eken fırtına biçer.', 'Lafla peynir gemisi yürümez.', 'Yuvarlanan taş yosun tutmaz.',
      'Üzüm üzüme baka baka kararır.', 'El el ile, değirmen yel ile.'].map((m) => ['atasozu', m]),
    ...['Hayatta en hakiki mürşit ilimdir.', 'Yurtta sulh, cihanda sulh.', 'Egemenlik kayıtsız şartsız milletindir.', 'Ne mutlu Türküm diyene!',
      'Sanatsız kalan bir milletin hayat damarlarından biri kopmuş demektir.', 'Öğretmenler! Yeni nesil sizin eseriniz olacaktır.',
      'Ben sporcunun zeki, çevik ve aynı zamanda ahlaklısını severim.', 'İstikbal göklerdedir.'].map((m) => ['ataturk', m]),
    ...['Ya olduğun gibi görün, ya göründüğün gibi ol.', 'Cömertlik ve yardım etmede akarsu gibi ol.', 'Şefkat ve merhamette güneş gibi ol.',
      'Başkalarının kusurunu örtmede gece gibi ol.', 'Hiddet ve asabiyette ölü gibi ol.', 'Tevazu ve alçak gönüllülükte toprak gibi ol.',
      'Hoşgörülülükte deniz gibi ol.'].map((m) => ['mevlana', m]),
    ...['İlim ilim bilmektir, ilim kendin bilmektir.', 'Sevelim, sevilelim; bu dünya kimseye kalmaz.', 'Yaratılanı hoş gör, Yaratandan ötürü.',
      'Gelin tanış olalım, işi kolay kılalım.'].map((m) => ['yunus', m]),
    ...['İlimden gidilmeyen yolun sonu karanlıktır.', 'Eline, beline, diline sahip ol.', 'Okunacak en büyük kitap insandır.',
      'Bir olalım, iri olalım, diri olalım.', 'İncinsen de incitme.'].map((m) => ['hacibektas', m]),
    ['dunya', 'Bin millik yolculuk tek bir adımla başlar.', 'Lao Tzu'],
    ['dunya', 'Düşünüyorum, öyleyse varım.', 'Descartes'],
    ['dunya', 'Bildiğim tek şey, hiçbir şey bilmediğimdir.', 'Sokrates’e atfedilir'],
    ['dunya', 'Eğitimin kökleri acı, meyveleri tatlıdır.', 'Aristoteles’e atfedilir'],
    ['dunya', 'Hayat ancak geriye bakarak anlaşılır, ama ileriye doğru yaşanmalıdır.', 'Kierkegaard'],
  ].map(([grup, metin, yazar], n) => ({ n, grup, metin, yazar: yazar || YAZAR[grup] }));

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const IKON = {
    ses: '<path d="M4 9h4l5-4v14l-5-4H4Z" fill="currentColor"/><path d="M16 9q2 3 0 6M18.5 6.500q4 5.500 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    kopya: '<rect x="8" y="8" width="12" height="12" rx="2.500" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 8V5.500A1.500 1.500 0 0 0 14.500 4h-9A1.500 1.500 0 0 0 4 5.500v9A1.500 1.500 0 0 0 5.500 16H8" fill="none" stroke="currentColor" stroke-width="2"/>',
    paylas: '<circle cx="6" cy="12" r="2.800" fill="currentColor"/><circle cx="17" cy="5.500" r="2.800" fill="currentColor"/><circle cx="17" cy="18.500" r="2.800" fill="currentColor"/><path d="M8 11l7-4M8 13l7 4" stroke="currentColor" stroke-width="1.800"/>',
    baska: '<path d="M19 8a7.500 7.500 0 1 0 .8 6" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/><path d="M20 3.500V9h-5.500" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  function dugme(ikon, yazi, sinif, fn) {
    const b = el('button', sinif);
    b.type = 'button';
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${IKON[ikon]}</svg>`;
    if (sinif.includes('oz-ik')) { b.setAttribute('aria-label', yazi); b.title = yazi; } else b.appendChild(el('span', '', yazi));
    b.addEventListener('click', fn);
    return b;
  }

  let api = null, kap = null, suz = '', secilen = null;
  const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const gununSirasi = (d) => {
    const g = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(d.getFullYear(), 0, 1)) / 864e5);
    return (g * 13 + d.getFullYear()) % SOZLER.length;
  };
  const tam = (s) => `“${s.metin}”\n— ${s.yazar}`;
  const bildir = (m, sure) => { if (api) api.bildir(m, sure); };
  function dinle(s) {
    const S = window.AnahtarSeslendir;
    if (!S || !S.oku(`${s.metin} ${s.grup === 'atasozu' ? '' : s.yazar.replace(/’e atfedilir/, '') + '.'}`)) bildir('Bu cihazda Türkçe okuma sesi bulunamadı.', 5000);
  }
  function kopyala(s) { if (api) api.kopyala(tam(s), 'Söz'); }
  async function paylas(s) {
    if (typeof navigator.share === 'function') {
      try { await navigator.share({ text: tam(s) }); } catch (e) { if (!e || e.name !== 'AbortError') bildir('Paylaşım açılamadı.'); }
      return;
    }
    kopyala(s);
  }

  function gununKarti() {
    const d = new Date(), bugun = gununSirasi(d), s = SOZLER[secilen === null ? bugun : secilen];
    const k = el('section', `oz-gunun g-${s.grup}`);
    k.append(el('small', 'oz-ust', s.n === bugun ? `Günün özdeyişi · ${d.getDate()} ${AY[d.getMonth()]}` : 'Bir özdeyiş'));
    k.append(el('blockquote', 'oz-soz', s.metin), el('cite', 'oz-kim', s.yazar));
    const alt = el('div', 'oz-alt');
    alt.append(
      dugme('ses', 'Dinle', 'oz-btn', () => dinle(s)),
      dugme('kopya', 'Kopyala', 'oz-btn', () => kopyala(s)),
      dugme('paylas', 'Paylaş', 'oz-btn', () => paylas(s)),
      dugme('baska', 'Başkası', 'oz-btn', () => {
        let y = secilen === null ? bugun : secilen;
        const havuz = SOZLER.filter((x) => !suz || x.grup === suz);
        if (havuz.length > 1) { let x; do { x = havuz[Math.floor(Math.random() * havuz.length)]; } while (x.n === y); y = x.n; }
        secilen = y;
        const yeni = gununKarti();
        k.replaceWith(yeni);
        yeni.querySelector('.oz-alt button:last-child').focus({ preventScroll: true });
      }),
    );
    k.appendChild(alt);
    return k;
  }

  function liste() {
    const ul = el('ul', 'oz-liste');
    for (const s of SOZLER.filter((x) => !suz || x.grup === suz)) {
      const li = el('li', `oz-kart g-${s.grup}`);
      const yazi = el('div', 'oz-kart-y');
      yazi.append(el('p', '', s.metin), el('small', '', s.yazar));
      const d = el('div', 'oz-kart-d');
      d.append(dugme('ses', 'Dinle', 'oz-ik', () => dinle(s)), dugme('kopya', 'Kopyala', 'oz-ik', () => kopyala(s)), dugme('paylas', 'Paylaş', 'oz-ik', () => paylas(s)));
      li.append(yazi, d);
      ul.appendChild(li);
    }
    return ul;
  }

  function suzgec() {
    const c = el('div', 'hk-cipler');
    c.setAttribute('role', 'group');
    c.setAttribute('aria-label', 'Kimden');
    for (const [id, ad] of GRUPLAR) {
      const b = el('button', 'hk-cip' + (id === suz ? ' on' : ''), ad);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(id === suz));
      b.addEventListener('click', () => {
        suz = id;
        secilen = null;
        if (id) secilen = SOZLER.find((x) => x.grup === id).n;
        ciz(kap);
      });
      c.appendChild(b);
    }
    return c;
  }

  /** Özdeyişler sekmesini verilen kutuya çizer */
  function ciz(kutu) {
    if (!kutu) return;
    kap = kutu;
    const kaydirma = kutu.querySelector('.hk-cipler');
    const sol = kaydirma ? kaydirma.scrollLeft : 0;
    kutu.textContent = '';
    kutu.append(gununKarti(), suzgec(), liste(), el('p', 'oz-not', 'Sözler, yaygın bilinen biçimleriyle yazıldı. “Dinle” cihazının Türkçe okuma sesini kullanır.'));
    kutu.querySelector('.hk-cipler').scrollLeft = sol;
  }
  function baslat(a) { api = a; }

  return Object.freeze({ baslat, ciz, SOZLER });
})();
