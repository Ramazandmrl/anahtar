/* Anahtar · Üst sıra: sıcaklık (dokununca şehir, hava, tarih ve saat yazısı açılır), Spotify, Gmail, ▶ ve
   uygulamanın kapasite pili; hepsi ekranın en üstündeki tek ikon sırasındadır. Hava, Ayarlar'da seçilen şehir için Open-Meteo'dan
   alınır; başka bilgi gönderilmez. Bu dosyada gerçek bilgi yoktur. */
(() => {
  'use strict';
  /* şifreli dosya tarayıcının yaklaşık 5 milyon harflik yerel alanında durur: pil bu alanı gösterir */
  const SINIR = 5000000;
  const GUNLER = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  let api = null;
  let saatSayaci = 0, havaSon = 0, havaVeri = null;

  const $ = (id) => document.getElementById(id);
  const iki = (n) => String(n).padStart(2, '0');
  const el = (etiket, sinif, yazi) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; };

  // ---------------------------------------------------------------- hava, saat, tarih
  function havaYuzu(kod, gece) {
    if (kod === 0) return [gece ? '🌙' : '☀️', 'açık'];
    if (kod === 1) return [gece ? '🌙' : '🌤️', 'az bulutlu'];
    if (kod === 2) return ['⛅', 'parçalı bulutlu'];
    if (kod === 3) return ['☁️', 'kapalı'];
    if (kod === 45 || kod === 48) return ['🌫️', 'sisli'];
    if (kod >= 51 && kod <= 57) return ['🌦️', 'çisentili'];
    if (kod >= 61 && kod <= 67) return ['🌧️', 'yağmurlu'];
    if (kod >= 71 && kod <= 77) return ['❄️', 'karlı'];
    if (kod >= 80 && kod <= 82) return ['🌦️', 'sağanak yağışlı'];
    if (kod === 85 || kod === 86) return ['🌨️', 'kar yağışlı'];
    if (kod >= 95) return ['⛈️', 'gök gürültülü'];
    return ['🌡️', ''];
  }
  const derece = () => (havaVeri && Number.isFinite(havaVeri.temp) ? `${Math.round(havaVeri.temp)}°` : '');
  function saatCiz() {
    const d = new Date();
    $('ds-saat').textContent = `${iki(d.getHours())}:${iki(d.getMinutes())}`;
    $('ds-tarih').textContent = `${d.getDate()} ${AYLAR[d.getMonth()].slice(0, 3)} ${GUNLER[d.getDay()]}`;
  }
  function havaCiz() {
    const sehir = window.AnahtarJournal && window.AnahtarJournal.getCity();
    const gece = new Date().getHours() < 6 || new Date().getHours() >= 19;
    const yuz = havaVeri ? havaYuzu(havaVeri.code, gece) : ['🌡️', ''];
    $('ds-ikon').textContent = yuz[0];
    $('ds-derece').textContent = sehir ? derece() || '—°' : '';
    $('ds-hava').classList.toggle('sehirsiz', !sehir); // şehir yokken yalnız termometre görünür
    $('ds-hava').setAttribute('aria-label', sehir ? `${sehir.name}: ${derece()} ${yuz[1]}. Saat ${$('ds-saat').textContent}, ${$('ds-tarih').textContent}` : 'Hava için şehir seç');
  }
  async function havaAl(zorla) {
    if (!window.AnahtarJournal || (!zorla && Date.now() - havaSon < 20 * 60000)) return;
    havaSon = Date.now();
    try { havaVeri = await window.AnahtarJournal.hava(); } catch { havaVeri = null; }
    if (!havaVeri) havaSon = Date.now() - 15 * 60000; // alınamadıysa daha erken yine denenir
    havaCiz();
  }
  function havaDokun() {
    const sehir = window.AnahtarJournal && window.AnahtarJournal.getCity();
    if (!sehir) { api.ayarHava(); return; }
    havaAl(true).then(() => {
      const y = havaVeri ? havaYuzu(havaVeri.code, false) : null;
      saatCiz();
      const an = `${$('ds-tarih').textContent}, ${$('ds-saat').textContent}`;
      api.bildir(y ? `${sehir.name}: ${derece()} · ${y[1]} · ${an}` : `Hava bilgisi alınamadı; internet bağlantını kontrol et. ${an}`, 6000);
    });
  }

  // ---------------------------------------------------------------- kapasite pili
  function olcum() {
    let toplam = 0;
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); toplam += k.length + (localStorage.getItem(k) || '').length; } } catch { /* yok say */ }
    return { toplam, oran: Math.min(1, toplam / SINIR) };
  }
  /* uçlarda yuvarlama yanıltmasın: biraz bile dolu olan pil "%100 boş" görünmez */
  const yuzde = (oran) => {
    const y = oran * 100;
    if ((y > 0 && y < 1) || (y > 99 && y < 100)) return (Math.max(1, Math.floor(y * 10)) / 10).toFixed(1).replace('.', ',');
    return String(Math.round(y));
  };
  /* ekrandaki iki oran birlikte 100 eder: boş oran, gösterilen dolu orandan hesaplanır */
  const bosYuzde = (dolu) => String(Math.round((100 - Number(yuzde(dolu).replace(',', '.'))) * 10) / 10).replace('.', ',');
  const boyut =(b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
  function pilBoya(kutu, bos) {
    kutu.style.width = `${Math.max(4, Math.round(bos * 100))}%`;
    kutu.dataset.durum = bos > 0.35 ? 'iyi' : bos > 0.15 ? 'orta' : 'az';
  }
  function pilCiz() {
    const { oran } = olcum();
    pilBoya($('ds-pil-dolu'), 1 - oran);
    $('ds-pil').title = `Kapasite: %${bosYuzde(oran)} boş (dokununca ayrıntı)`;
    $('ds-pil').setAttribute('aria-label', $('ds-pil').title);
  }
  const TURLER = [
    ['Şifreler ve kişiler', (e) => !e.id.startsWith('hb-') && !e.id.startsWith('dek-')],
    ['Notlar', (e) => e.id.startsWith('hb-nt-')],
    ['Takvim ve yemek günlüğü', (e) => e.id.startsWith('hb-tk-')],
    ['Özdeyiş ve hikâye arşivi', (e) => e.id.startsWith('hb-oz-') || e.id.startsWith('hb-hk-')],
    ['Kısa Hikâyeler stüdyosu', (e) => e.id.startsWith('hb-kh-')],
    ['Hızlı Bilgi ve şirket kayıtları', (e) => e.id.startsWith('hb-')],
  ];
  function pilDoldur() {
    const { toplam, oran } = olcum();
    $('pil-yuzde').textContent = `%${bosYuzde(oran)}`;
    pilBoya($('pil-dolu'), 1 - oran);
    $('pil-ozet').textContent = `Kapasitenin %${yuzde(oran)} kadarı dolu, %${bosYuzde(oran)} boş (${boyut(toplam)} / yaklaşık ${boyut(SINIR)}).`;
    const kayitlar = api.kayitlar().filter((e) => !e.deleted);
    const kalan = [...kayitlar];
    const satirlar = [];
    for (const [ad, uyar] of TURLER) {
      const grup = kalan.filter(uyar);
      for (const e of grup) kalan.splice(kalan.indexOf(e), 1);
      if (!grup.length) continue;
      const b = JSON.stringify(grup).length;
      const li = el('li');
      li.append(el('span', '', `${ad} (${grup.length})`), el('b', '', boyut(b)));
      satirlar.push(li);
    }
    $('pil-liste').replaceChildren(...satirlar);
    $('pil-diger').textContent = '';
    if (navigator.storage && navigator.storage.estimate) {
      navigator.storage.estimate().then((s) => {
        if (s && s.usage > 0) $('pil-diger').textContent = `Ses kayıtları, fotoğraflar ve çevrimdışı dosyalar ayrı, geniş bir alanda yalnızca bu cihazda durur: ${boyut(s.usage)}.`;
      }).catch(() => {});
    }
  }
  const saatSn = (t) => { const d = new Date(t); return `${iki(d.getHours())}:${iki(d.getMinutes())}:${iki(d.getSeconds())}`; };
  const gunSaat = (t) => { const d = new Date(t), bugun = new Date().toDateString() === d.toDateString(); return `${bugun ? 'bugün' : `${d.getDate()} ${AYLAR[d.getMonth()]}`} ${iki(d.getHours())}:${iki(d.getMinutes())}`; };
  /* ölçümün anı ve eşitlemenin son durumu */
  function pilDurum(bas) {
    const e = api.esitleme();
    const esit = !e.acik ? 'Senkron kapalı: yalnız bu cihazın durumu.' : e.hata ? `Eşitlenemedi: ${e.hata}` : e.son ? `Son eşitleme: ${gunSaat(e.son)}.` : 'Henüz eşitlenmedi.';
    $('pil-zaman').textContent = `${bas} ${saatSn(Date.now())} · ${esit}`;
  }
  function pilAc() {
    pilDoldur();
    pilDurum('Ölçüm:');
    $('dlg-pil').showModal();
  }
  /* “Güncelle”: eşitleme açıksa önce öbür cihazlardakiler alınır, sonra yeniden ölçülür */
  async function pilGuncelle() {
    const d = $('pil-guncelle');
    d.disabled = true;
    d.textContent = 'Güncelleniyor…';
    let hata = '';
    try { if (api.esitleme().acik) hata = (await api.esitle()) || ''; } catch (e) { hata = e.message; }
    d.disabled = false;
    d.textContent = '↻ Güncelle';
    if (!api.acik()) return;
    pilDoldur();
    pilCiz();
    pilDurum(hata ? 'Ölçüm:' : '✓ Güncellendi');
  }

  // ---------------------------------------------------------------- Gmail
  /* iPhone ve iPad'de Gmail uygulaması açılır; uygulama yoksa ikinci dokunuş tarayıcıda açar. Öteki cihazlarda
     Gmail yeni sekmede açılır. Gmail şifresi RaDe'ye girilmez, RaDe'den Gmail'e hiçbir bilgi gönderilmez. */
  const GMAIL_WEB = 'https://mail.google.com/mail/';
  let gmailTarayici = 0; // uygulama açılmadıysa bu zamana kadar ikinci dokunuş tarayıcıda açar
  const iosMu = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function baglanti(adres, yeniSekme) {
    const a = el('a');
    a.href = adres;
    if (yeniSekme) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    document.body.appendChild(a); a.click(); a.remove();
  }
  function gmailAc() {
    if (!iosMu() || Date.now() < gmailTarayici) { gmailTarayici = 0; baglanti(GMAIL_WEB, true); return; }
    const bekle = setTimeout(() => {
      if (document.visibilityState !== 'visible') return;
      gmailTarayici = Date.now() + 20000;
      api.bildir('Gmail uygulaması açılmadıysa Gmail simgesine bir daha dokun: tarayıcıda açılır.', 8000);
    }, 2500);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { clearTimeout(bekle); gmailTarayici = 0; } }, { once: true });
    baglanti('googlegmail://', false);
  }

  // ---------------------------------------------------------------- bağlantı
  function yenile() { if (!api || !api.acik()) return; saatCiz(); havaCiz(); pilCiz(); havaAl(false); }
  function girildi() {
    havaSon = 0;
    yenile();
    clearInterval(saatSayaci);
    saatSayaci = setInterval(yenile, 10000);
  }
  function sehirDegisti() { havaVeri = null; havaSon = 0; if (api && api.acik()) yenile(); }
  function temizle() { clearInterval(saatSayaci); saatSayaci = 0; $('pil-liste').replaceChildren(); $('pil-zaman').textContent = ''; }
  function baslat(verilen) {
    if (api) return;
    api = verilen;
    $('ds-hava').addEventListener('click', havaDokun);
    $('ds-pil').addEventListener('click', pilAc);
    $('pil-guncelle').addEventListener('click', pilGuncelle);
    $('ds-gmail').addEventListener('click', gmailAc);
    $('ds-izle').addEventListener('click', () => { if (window.RadeIzle) window.RadeIzle.ac(); }); // tüm hikâyeler, şiirler ve videolar
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') yenile(); });
  }

  window.AnahtarSerit = Object.freeze({ baslat, girildi, temizle, yenile, sehirDegisti });
})();
