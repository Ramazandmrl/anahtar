/* Anahtar · Kısa Hikâyeler (içerik stüdyosu)
 * "KISA HİKÂYELER – Ramazan Demirel", Edisyon 01: beş kategoride 25 başlangıç eseri (metinler kisa-*.js içinde).
 * Her eser beş adımda üretilir: Senaryo → Görsel → Ses → Video → Yayın.
 * Seçimler ve metin değişiklikleri kasada "hb-kh-<eser>" kayıtlarında şifreli durur, cihazlar arasında eşitlenir.
 * Görseller, ses kayıtları, müzik ve video yalnızca bu cihazda, cihaz anahtarıyla şifreli saklanır (IndexedDB).
 * Hiçbiri kendiliğinden internete gönderilmez; kopyalama ve paylaşma yalnızca düğmeye basınca olur. */
'use strict';
window.AnahtarKisa = (() => {
  const ON = 'hb-kh-';
  const VT = 'anahtar-kisa';
  const KAT_ANAHTARI = 'anahtar.kisa.kat';
  const MARKA = 'KISA HİKÂYELER';
  const YAZAR = 'Ramazan Demirel';
  const EDISYON = 'Edisyon 01';
  const EN_UZUN_KAYIT = 600;                          // saniye
  const EN_BUYUK_SES = 80e6, EN_BUYUK_VIDEO = 250e6;  // bayt
  const SES_KABUL = 'audio/*,.m4a,.mp3,.wav,.aac,.ogg,.webm';

  const KATEGORILER = [
    { id: 'tarih', ad: 'Tarihi Şahsiyetler', alt: 'Tarihin içinden insan hikâyeleri', renk: '#8a5a2b', simge: '<path d="M4 21h16M6 21V10M10 21V10M14 21V10M18 21V10M3 10l9-6.500 9 6.500Z"/>' },
    { id: 'ask', ad: 'Büyük Aşklar', alt: 'Gerçek ve efsanevi aşklar', renk: '#b8336a', simge: '<path d="M12 20.500C6 16 3 12.700 3 9.200a4.600 4.600 0 0 1 9-1.400 4.600 4.600 0 0 1 9 1.400c0 3.500-3 6.800-9 11.300Z"/>' },
    { id: 'roman', ad: 'Roman Kahramanları', alt: 'Unutulmaz karakterlerin dünyası', renk: '#2f6f8f', simge: '<path d="M3 5.500c3-1.500 6-1 9 1.500v13c-3-2.500-6-3-9-1.500ZM21 5.500c-3-1.500-6-1-9 1.500v13c3-2.500 6-3 9-1.500Z"/>' },
    { id: 'siir', ad: 'Şiirlerin Hikâyeleri', alt: 'Şiirin arkasındaki duygu ve hikâye', renk: '#6b4c9a', simge: '<path d="M20 4c-8 .5-12.500 5-13.500 12L4.500 20M6.500 16c5.500.5 9.500-1.500 11-5.500M9 11.500c2 .8 4.500.8 7 0"/>' },
    { id: 'ozgun', ad: 'Özgün Kısa Hikâyeler', alt: 'Senin sesinle hayat bulacak yeni eserler', renk: '#1d7a5a', simge: '<path d="M11 3.500l2 5.500 5.500 2-5.500 2-2 5.500-2-5.500-5.500-2 5.500-2ZM19 16l.8 2.200L22 19l-2.200.8L19 22l-.8-2.200L16 19l2.200-.8Z"/>' },
  ];
  const ADIMLAR = [['senaryo', 'Senaryo'], ['gorsel', 'Görsel'], ['ses', 'Ses'], ['video', 'Video'], ['yayin', 'Yayın']];
  const AKIS = [
    ['Hikâyeyi seç', '25 eser arasından seçim yap.'],
    ['Araştırma ve senaryo', 'Gerçek olayları, edebî arka planı ve hikâyeyi gözden geçir.'],
    ['Görselleştir', 'Her sahne için görsel, hareket ve kamera komutları hazır.'],
    ['Kendi sesinle anlat', 'Burada kaydet ya da ses klonlama uygulamasında kendi ses modelini kullan.'],
    ['Video montajı', 'Görüntü, müzik, ses ve altyazı bu cihazda birleşir.'],
    ['İzle ve yayınla', 'Ön izleme, son kontrol ve sosyal medya paylaşımı.'],
  ];
  const KAMERA = {
    yak: ['Yaklaşan', 'slow push-in toward the main subject'],
    uzak: ['Uzaklaşan', 'slow pull-back that reveals the surroundings'],
    sag: ['Sağa kayan', 'slow pan to the right'],
    sol: ['Sola kayan', 'slow pan to the left'],
    yukari: ['Yukarı kalkan', 'slow tilt up'],
    asagi: ['Aşağı inen', 'slow tilt down'],
    sabit: ['Sabit', 'locked-off camera with gentle atmospheric movement'],
  };
  /* "bz:" ile başlayanlar uygulamanın kendi ezgileri; ötekiler kamu malı eserler. Hepsi cihazda üretilir. */
  const MUZIKLER = [
    ['bz:mola', 'Neyle mola · uygulamanın ezgisi'],
    ['bz:aksam', 'Santurla gün batımı · uygulamanın ezgisi'],
    ['bz:koy', 'Uşşak köy havası · uygulamanın ezgisi'],
    ['bz:saygi', 'Ağır yaylılar · uygulamanın ezgisi'],
    ['bz:gece', 'Gece kutusu · uygulamanın ezgisi'],
    ['gymnopedie', 'Satie · Gymnopédie No. 1'],
    ['prelude', 'Bach · Do majör Prelüd'],
    ['canon', 'Pachelbel · Re majör Kanon'],
    ['moonlight', 'Beethoven · Ay Işığı Sonatı'],
    ['dosya', 'Kendi müzik dosyam'],
    ['yok', 'Müziksiz'],
  ];
  const VARSAYILAN_MUZIK = { tarih: 'bz:aksam', ask: 'bz:koy', roman: 'gymnopedie', siir: 'bz:mola', ozgun: 'prelude' };
  const KONTROL = [
    ['telif', 'Telif ve dikkat notunu okudum'],
    ['izin', 'Sesi, müziği ve görselleri kullanma iznim var'],
    ['yz', 'Yapay zekâ kullandığımı açıklamada belirttim'],
    ['izledim', 'Videoyu baştan sona izledim'],
  ];

  let api = null;
  let acikKat = 'siir';
  let tumu = null;
  let eser = null, veri = null, adim = 'senaryo', duzenlenen = '', cizim = 0;
  let sira = Promise.resolve(), bekleyen = 0, gecikme = 0;
  let kaydedici = null, izinBekleniyor = false, motor = null, gecici = null, uyanik = null;
  const bloblar = new Map(), adresler = new Set();

  // ---------------------------------------------------------------- küçük yardımcılar
  const $ = (id) => document.getElementById(id);
  const el = (tur, sinif, metin) => { const e = document.createElement(tur); if (sinif) e.className = sinif; if (metin != null) e.textContent = metin; return e; };
  const dugme = (sinif, metin, tikla) => { const b = el('button', sinif, metin); b.type = 'button'; if (tikla) b.addEventListener('click', tikla); return b; };
  const NS = 'http://www.w3.org/2000/svg';
  function ikon(ad) {
    const s = document.createElementNS(NS, 'svg'), u = document.createElementNS(NS, 'use');
    s.setAttribute('class', 'i');
    s.setAttribute('aria-hidden', 'true');
    u.setAttribute('href', `#i-${ad}`);
    s.appendChild(u);
    return s;
  }
  function kdugme(sinif, simge, metin, tikla) {
    const b = dugme(`kh-k ${sinif}`.trim(), null, tikla);
    b.append(ikon(simge), el('span', '', metin));
    return b;
  }
  function dosyaDugmesi(sinif, simge, metin, kabul, secildi, coklu) {
    const l = el('label', `kh-k ${sinif}`.trim()), g = el('input');
    g.type = 'file';
    g.accept = kabul;
    g.multiple = !!coklu;
    g.hidden = true;
    g.addEventListener('change', () => { const f = [...g.files]; g.value = ''; if (f.length && api.acik()) { api.dokun(); secildi(f); } });
    l.tabIndex = 0;
    l.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); g.click(); } });
    l.append(ikon(simge), el('span', '', metin), g);
    return l;
  }
  const dugmeler = (...liste) => { const d = el('div', 'kh-dugmeler'); d.append(...liste.filter(Boolean)); return d; };
  function blok(baslik, yan, sinif) {
    const s = el('section', `kh-blok${sinif ? ` ${sinif}` : ''}`);
    if (baslik) {
      const b = el('div', 'kh-blok-bas');
      b.appendChild(el('h3', '', baslik));
      if (yan) b.appendChild(el('small', '', yan));
      s.appendChild(b);
    }
    return s;
  }
  const aciklama = (m) => el('p', 'kh-aciklama', m);
  const acilir = (baslik, ...ic) => { const d = el('details'); d.appendChild(el('summary', '', baslik)); d.append(...ic); return d; };
  const komutKutusu = (m) => { const p = el('p', 'kh-komut', m); p.lang = 'en'; return p; };
  function secenekler(ad, liste, secili, sec) {
    const k = el('div', 'kh-seg');
    k.setAttribute('role', 'radiogroup');
    k.setAttribute('aria-label', ad);
    for (const [id, metin] of liste) {
      const b = dugme(id === secili ? 'on' : '', metin, () => { if (id !== secili) sec(id); });
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(id === secili));
      k.appendChild(b);
    }
    return k;
  }
  function secimListesi(etiket, liste, secili, sec) {
    const l = el('label', 'kh-secim'), s = el('select');
    for (const [id, metin] of liste) { const o = el('option', '', metin); o.value = id; s.appendChild(o); }
    s.value = secili;
    s.addEventListener('change', () => sec(s.value));
    l.append(el('span', '', etiket), s);
    return l;
  }
  function onayKutusu(metin, secili, degisti) {
    const l = el('label', 'kh-onay'), g = el('input');
    g.type = 'checkbox';
    g.checked = secili;
    g.addEventListener('change', () => degisti(g.checked));
    l.append(g, el('span', '', metin));
    return l;
  }
  const iki = (n) => String(n).padStart(2, '0');
  const sureSaat = (s) => { const t = Math.max(0, Math.round(s)); return `${Math.floor(t / 60)}:${iki(t % 60)}`; };
  const sureYaz = (s) => { const t = Math.round(s); return t >= 60 ? `${Math.floor(t / 60)} dk ${t % 60} sn` : `${t} sn`; };
  const boyutYaz = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
  const dosyaAdi = (s) => String(s).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
  const adresVer = (blob) => { const a = URL.createObjectURL(blob); adresler.add(a); return a; };
  /* ekrandan kalkacak oynatıcılar önce boşaltılır, sonra adresler bırakılır */
  function adresleriBirak() {
    for (const m of document.querySelectorAll('#kh-govde audio[src], #kh-govde video[src]')) { m.removeAttribute('src'); m.load(); }
    for (const a of adresler) URL.revokeObjectURL(a);
    adresler.clear();
  }
  const tuvalYap = (en, boy) => { const c = el('canvas'); c.width = Math.max(1, en); c.height = Math.max(1, boy); return c; };

  // ---------------------------------------------------------------- eserler ve metinleri
  const eserler = () => tumu || (tumu = KATEGORILER.flatMap((k) => (window.KisaEserler || []).filter((e) => e.kat === k.id)));
  const eserSirasi = (e) => eserler().indexOf(e) + 1;
  const katBul = (id) => KATEGORILER.find((k) => k.id === id) || KATEGORILER[0];
  const sahneMetni = (e, v, i) => (typeof v.metin[i] === 'string' ? v.metin[i] : e.sahneler[i].m);
  const ozgunSiir = (e, v) => (typeof v.metin.siir === 'string' ? v.metin.siir : e.siir.m);
  function siirSecenekleri(e) {
    const l = [['ozgun', `Özgün şiir: ${e.siir.ad}`]];
    if (e.klasik) l.push(['klasik', `Kamu malı metin: ${e.klasik.ad}`]);
    if (e.klasik && e.klasik.ceviri) l.push(['ceviri', 'Kamu malı şiirin Türkçesi']);
    return l;
  }
  const siirSecimi = (e, v) => (siirSecenekleri(e).some(([id]) => id === v.siirSec) ? v.siirSec : 'ozgun');
  function siir(e, v) {
    const s = siirSecimi(e, v);
    if (s === 'klasik') return { ad: e.klasik.ad, m: e.klasik.m, kim: e.klasik.kim };
    if (s === 'ceviri') return { ad: `${e.klasik.ad.replace(/ \(.*\)$/, '')} (Türkçesi)`, m: e.klasik.ceviri, kim: `${e.klasik.kim} · Türkçe çeviri` };
    return { ad: e.siir.ad, m: ozgunSiir(e, v), kim: '' };
  }
  const hikayeMetni = (e, v) => e.sahneler.map((_, i) => sahneMetni(e, v, i)).join('\n\n');
  const anlatimMetni = (e, v) => { const s = siir(e, v); return `${e.ad}\n\n${hikayeMetni(e, v)}\n\n${s.ad}\n\n${s.m}`; };
  const oranKodu = (v) => (v.oran === '16:9' ? '16:9' : '9:16');
  const gorselKomutu = (e, v, i) => `${e.sahneler[i].g}. Style: ${e.stil}. ${oranKodu(v) === '16:9' ? 'Wide 16:9 composition' : 'Vertical 9:16 composition'}, cinematic lighting, rich detail, the same character design in every scene. No text, no captions, no watermark.`;
  const kameraKodu = (e, v, i) => (KAMERA[v.kamera[i]] ? v.kamera[i] : KAMERA[e.sahneler[i].k] ? e.sahneler[i].k : 'yak');
  const hareketKomutu = (e, v, i) => `Animate this image. Scene: ${e.sahneler[i].g}. Motion: ${e.sahneler[i].h}. Camera: ${KAMERA[kameraKodu(e, v, i)][1]}. ${oranKodu(v)}, 5 to 8 seconds, smooth and cinematic, no text.`;
  const muzikSecimi = (e, v) => (MUZIKLER.some(([id]) => id === v.muzik) ? v.muzik : VARSAYILAN_MUZIK[e.kat] || 'yok');
  const ezgi = (e, m) => (window.AnahtarBesteci ? window.AnahtarBesteci.compose(eserSirasi(e), m.slice(3)) : null);
  function muzikSatiri(e, v) {
    const m = muzikSecimi(e, v);
    if (m === 'yok') return '';
    if (m === 'dosya') return 'Müzik: izinli kayıt';
    if (m.startsWith('bz:')) { const p = ezgi(e, m); return `Müzik: ${p ? `“${p.title}” · ` : ''}uygulamanın kendi ezgisi`; }
    return `Müzik: ${(MUZIKLER.find(([id]) => id === m) || ['', ''])[1]} (kamu malı eser, cihazda seslendirildi)`;
  }
  function kaynakSatiri(e) {
    if (e.kat === 'ozgun') return 'Özgün hikâye';
    if (e.kat === 'tarih') return `Konu: ${e.ad} · ${e.kim}`;
    if (e.kat === 'siir') return `İlham: “${e.ad}” · ${e.kim}`;
    return `Kaynak: ${e.kim}`;
  }
  function kunyeMetni(e, v) {
    if (typeof v.kunye === 'string') return v.kunye;
    const s = siir(e, v);
    return [
      `${MARKA} – ${YAZAR}`,
      `${EDISYON} · Eser ${eserSirasi(e)}/${eserler().length}`,
      `“${e.ad}” — ${e.alt}`,
      `Kategori: ${katBul(e.kat).ad}`,
      kaynakSatiri(e),
      `Anlatım: ${YAZAR}`,
      v.siirli === false ? '' : s.kim ? `Şiir: “${s.ad}” · ${s.kim}` : `Şiir: “${s.ad}” (özgün)`,
      muzikSatiri(e, v),
      'Yapay zekâ desteğiyle hazırlandı',
      String(new Date().getFullYear()),
    ].filter(Boolean).join('\n');
  }
  function aciklamaMetni(e, v) {
    if (typeof v.aciklama === 'string') return v.aciklama;
    const ilk = window.AnahtarKisaVideo ? window.AnahtarKisaVideo.cumleBol(sahneMetni(e, v, 0))[0] : '';
    const etiketler = ['KısaHikâyeler', 'RamazanDemirel', 'SesliHikâye', ...String(e.etiket || '').split(/\s+/).filter(Boolean)];
    return `${e.ad} | ${e.alt}\n\n${ilk}\n\nHer hikâyenin bir ruhu vardır.\nAnlatan: ${YAZAR} · ${MARKA} · ${EDISYON}\nYapay zekâ desteğiyle hazırlandı.\n\n${etiketler.map((t) => `#${t}`).join(' ')}`;
  }
  function paketMetni(e, v) {
    const s = siir(e, v);
    return [
      `${MARKA} – ${YAZAR}`,
      `${e.ad} · ${e.kim} · ${katBul(e.kat).ad}`,
      '', 'HİKÂYE VE SAHNE KOMUTLARI',
      ...e.sahneler.map((sh, i) => `\n${i + 1}) ${sh.ad}\n${sahneMetni(e, v, i)}\nGörsel komutu: ${gorselKomutu(e, v, i)}\nHareket ve kamera: ${hareketKomutu(e, v, i)}`),
      '', `ŞİİR · ${s.ad}`, s.m,
      '', 'TARİHÎ VE EDEBÎ ARKA PLAN', ...e.arka, `Kurgu notu: ${e.kurgu}`,
      '', 'MÜZİK KOMUTU', e.muzik,
      '', 'YAYIN KÜNYESİ', kunyeMetni(e, v),
      '', 'PAYLAŞIM AÇIKLAMASI', aciklamaMetni(e, v),
      '', 'TELİF VE DİKKAT', e.telif,
    ].join('\n');
  }
  const kelime = (m) => (String(m).trim().match(/\S+/g) || []).length;
  const sureSahne = (m) => Math.max(4.5, kelime(m) / 2.3 + 1.2);
  const sureSiir = (m) => Math.max(6, String(m).length / 13 + 2);

  // ---------------------------------------------------------------- kasadaki kayıt: hb-kh-<eser>
  const kayitBul = (id) => (api && api.acik() ? api.kayitlar().find((r) => r.id === ON + id) : null);
  function veriOku(id) {
    let v = null;
    const r = kayitBul(id);
    if (r) { try { v = JSON.parse(r.notes); } catch { v = null; } }
    if (!v || v.kh !== 1) v = { kh: 1 };
    for (const k of ['adim', 'metin', 'kamera', 'kontrol']) if (!v[k] || typeof v[k] !== 'object') v[k] = {};
    return v;
  }
  function sakla() {
    if (!eser || !veri || !api.acik()) return sira;
    veri.son = Date.now();
    const alanlar = { id: ON + eser.id, title: `Kısa Hikâye: ${eser.ad}`, username: '', password: '', url: '', notes: JSON.stringify(veri) };
    bekleyen++;
    sira = sira.then(() => api.yaz(alanlar)).catch(() => api.bildir('Kaydedilemedi.')).finally(() => { bekleyen--; });
    return sira;
  }
  /* yazı alanları: her tuşta değil, yazmaya ara verilince kaydedilir */
  function sonraSakla() {
    clearTimeout(gecikme);
    gecikme = setTimeout(() => { gecikme = 0; sakla(); }, 900);
  }
  function bosalt() { if (!gecikme) return; clearTimeout(gecikme); gecikme = 0; sakla(); }
  /* kalınan yer: tamamlanan son adımdan sonraki ilk eksik adım */
  const ilkEksik = (v) => {
    const son = ADIMLAR.reduce((s, [k], i) => (v.adim[k] ? i : s), -1);
    return (ADIMLAR.slice(son + 1).find(([k]) => !v.adim[k]) || ADIMLAR.find(([k]) => !v.adim[k]) || ADIMLAR[ADIMLAR.length - 1])[0];
  };

  // ---------------------------------------------------------------- görsel, ses, video: yalnızca bu cihazda, şifreli
  const vtAc = () => new Promise((tamam, hata) => {
    const q = indexedDB.open(VT, 1);
    q.onupgradeneeded = () => { q.result.createObjectStore('medya', { keyPath: 'id' }); q.result.createObjectStore('bilgi', { keyPath: 'id' }); };
    q.onsuccess = () => tamam(q.result);
    q.onerror = () => hata(q.error);
  });
  async function islem(depolar, kip, fn) {
    const db = await vtAc();
    return new Promise((tamam, hata) => {
      const t = db.transaction(depolar, kip);
      const istek = fn((ad) => t.objectStore(ad));
      t.oncomplete = () => { db.close(); tamam(istek && istek.result); };
      t.onerror = t.onabort = () => { db.close(); hata(t.error || new Error('Cihazda yer kalmamış olabilir.')); };
    });
  }
  async function medyaYaz(id, blob, ek = {}) {
    const anahtar = await api.cihazAnahtari(true);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, anahtar, await blob.arrayBuffer());
    await islem(['medya', 'bilgi'], 'readwrite', (d) => { d('medya').put({ id, iv, ct }); d('bilgi').put({ ...ek, id, tur: blob.type, boyut: blob.size, tarih: Date.now() }); });
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    if (api.acik()) bloblar.set(id, blob);
  }
  async function medyaOku(id) {
    if (bloblar.has(id)) return bloblar.get(id);
    try {
      const k = await islem(['medya'], 'readonly', (d) => d('medya').get(id));
      const b = await islem(['bilgi'], 'readonly', (d) => d('bilgi').get(id));
      const anahtar = k && api.acik() ? await api.cihazAnahtari(false) : null;
      if (!anahtar) return null;
      const blob = new Blob([await crypto.subtle.decrypt({ name: 'AES-GCM', iv: k.iv }, anahtar, k.ct)], { type: (b && b.tur) || '' });
      if (!api.acik()) return null;
      bloblar.set(id, blob);
      return blob;
    } catch { return null; }
  }
  function medyaSil(id) {
    bloblar.delete(id);
    if (gecici && gecici.id === id) gecici = null;
    return islem(['medya', 'bilgi'], 'readwrite', (d) => { d('medya').delete(id); d('bilgi').delete(id); }).catch(() => {});
  }
  /* bir eserin bu cihazdaki dosyaları: 'r0' → { tur, boyut, sure } */
  async function medyaBilgi(eserId) {
    let sonuc = new Map();
    try {
      const l = await islem(['bilgi'], 'readonly', (d) => d('bilgi').getAll(IDBKeyRange.bound(`${eserId}/`, `${eserId}/￿`)));
      sonuc = new Map((l || []).map((b) => [b.id.slice(eserId.length + 1), b]));
    } catch { /* depo açılamadıysa dosya yok sayılır */ }
    if (gecici && gecici.id === `${eserId}/video`) sonuc.set('video', gecici);
    return sonuc;
  }

  /* beş görsel ya da anlatımın tamamı gelince adım kendiliğinden tamam sayılır; dosya silinince işaret kalkar */
  async function adimDenetle(e, hangi, silindi) {
    const bilgi = await medyaBilgi(e.id);
    if (eser !== e || !api.acik()) return;
    const hepsi = (harf) => e.sahneler.every((_, i) => bilgi.has(`${harf}${i}`));
    const tam = hangi === 'gorsel' ? hepsi('r') : hangi === 'ses' ? bilgi.has('ses') || hepsi('s') : bilgi.has(hangi);
    if (tam === !!silindi || !!veri.adim[hangi] !== !!silindi) return; // işaretin değişmesi gerekmiyor
    if (silindi) delete veri.adim[hangi]; else veri.adim[hangi] = true;
    sakla();
    adimlariCiz();
  }

  // ---------------------------------------------------------------- kütüphane (Hikâyeler bölümündeki sayfa)
  function kapak() {
    const k = el('header', 'kh-kapak');
    const ust = el('div', 'kh-kapak-ust');
    ust.append(el('b', 'kh-marka', MARKA), el('span', 'kh-surum', 'İlk sürüm'));
    const sayilar = el('div', 'kh-sayilar');
    for (const [b, m] of [[String(eserler().length), 'Başlangıç eseri'], [String(KATEGORILER.length), 'Ana kategori'], ['4K', 'Video hedefi']]) {
      const s = el('div', 'kh-sayi');
      s.append(el('b', '', b), el('small', '', m));
      sayilar.appendChild(s);
    }
    k.append(ust,
      el('p', 'kh-edisyon', `${YAZAR.toLocaleUpperCase('tr')} • ${EDISYON.toLocaleUpperCase('tr')}`),
      el('h3', 'kh-slogan', 'Her hikâyenin bir ruhu vardır.'),
      el('p', 'kh-tanit', 'Tarihten edebiyata, aşktan şiire… Hikâyeleri keşfet, kendi sesinle yeniden anlat.'),
      sayilar);
    return k;
  }
  function devamKarti() {
    let son = null;
    for (const e of eserler()) {
      if (!kayitBul(e.id)) continue;
      const v = veriOku(e.id);
      if (!v.adim.yayin && v.son && (!son || v.son > son.v.son)) son = { e, v };
    }
    if (!son) return null;
    const b = dugme(`kh-devam k-${son.e.kat}`);
    b.dataset.kheser = son.e.id;
    const m = el('span', 'kh-devam-t');
    m.append(el('small', '', 'Kaldığın yerden devam et'), el('b', '', son.e.ad), el('small', '', `Sıradaki adım: ${ADIMLAR.find(([k]) => k === ilkEksik(son.v))[1]}`));
    b.append(ikon('play'), m);
    return b;
  }
  function eserKarti(e, i, toplam) {
    const v = veriOku(e.id), biten = ADIMLAR.filter(([k]) => v.adim[k]).length;
    const b = dugme(`kh-eser k-${e.kat}`);
    b.dataset.kheser = e.id;
    const ust = el('span', 'kh-eser-ust');
    ust.append(el('b', '', `${iki(i + 1)} / ${iki(toplam)}`), el('small', '', v.adim.yayin ? 'Yayınlandı ✓' : 'İçerik projesi'));
    const noktalar = el('span', 'kh-noktalar');
    noktalar.setAttribute('role', 'img');
    noktalar.setAttribute('aria-label', `5 adımdan ${biten} tamam`);
    for (const [k] of ADIMLAR) noktalar.appendChild(el('i', v.adim[k] ? 'ok' : ''));
    const alt = el('span', 'kh-eser-son');
    alt.append(el('span', 'kh-git', v.adim.yayin ? 'Aç' : kayitBul(e.id) ? 'Devam et' : 'Hikâyeyi üret'), noktalar);
    b.append(ust, el('b', 'kh-eser-ad', e.ad), el('span', 'kh-eser-alt', e.alt), el('small', 'kh-eser-kim', e.kim), alt);
    return b;
  }
  function kutuphane() {
    const s = el('section', 'kh-kutuphane');
    s.appendChild(el('h3', 'kh-h', 'İçerik kütüphanesi'));
    for (const k of KATEGORILER) {
      const icindekiler = eserler().filter((e) => e.kat === k.id), acik = acikKat === k.id;
      const kutu = el('div', `kh-kat k-${k.id}${acik ? ' acik' : ''}`);
      const bas = dugme('kh-kat-bas');
      bas.dataset.khkat = k.id;
      bas.setAttribute('aria-expanded', String(acik));
      const simge = el('span', 'kh-kat-simge');
      simge.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${k.simge}</svg>`;
      const m = el('span', 'kh-kat-t');
      m.append(el('b', '', k.ad), el('small', '', k.alt));
      bas.append(simge, m, el('span', 'kh-kat-say', `${icindekiler.length} eser`), ikon('chevron'));
      kutu.appendChild(bas);
      if (acik) {
        const alan = el('div', 'kh-eserler');
        alan.append(...icindekiler.map((e, i) => eserKarti(e, i, icindekiler.length)));
        kutu.append(el('p', 'kh-kat-ozet', `${k.ad} · ${icindekiler.length} içerik`), alan);
      }
      s.appendChild(kutu);
    }
    return s;
  }
  function sesTanitimi() {
    const s = el('section', 'kh-tanitim');
    const l = el('ul');
    for (const m of ['Kişisel ses modeli', 'Görsel ve video üretim komutları', 'Yayın ve paylaşım hazırlığı']) l.appendChild(el('li', '', m));
    s.append(el('h3', '', 'Kendi sesin. Kendi anlatımın.'),
      el('p', '', `Her projede ${YAZAR} seslendirmesi, sinematik anlatım ve profesyonel eser künyesi hedeflenir.`), l);
    return s;
  }
  function akisBlogu() {
    const s = el('section', 'kh-akis');
    s.appendChild(el('h3', 'kh-h', 'İçerik üretim akışı'));
    const l = el('ol');
    for (const [ad, m] of AKIS) { const li = el('li'), t = el('span'); t.append(el('b', '', ad), el('small', '', m)); li.appendChild(t); l.appendChild(li); }
    s.append(l, el('p', 'kh-not', 'Video bu cihazda birleştirilir. Ses klonlama, yapay zekâyla görsel üretme ve sosyal medyada yayınlama ayrı uygulamalarda yapılır: komutları ve metinleri buradan kopyala.'));
    return s;
  }
  const imza = () => `${acikKat}|${api && api.acik() ? api.kayitlar().map((r) => `${r.id}:${r.updatedAt}`).join(',') : ''}`;
  function vitrinDoldur(kok) {
    kok.dataset.imza = imza();
    kok.replaceChildren(...[kapak(), devamKarti(), kutuphane(), sesTanitimi(), akisBlogu()].filter(Boolean));
  }
  function vitrinTiklandi(ev) {
    const kok = ev.currentTarget;
    const k = ev.target.closest('[data-khkat]');
    if (k) {
      acikKat = acikKat === k.dataset.khkat ? '' : k.dataset.khkat;
      try { localStorage.setItem(KAT_ANAHTARI, acikKat); } catch { /* yok say */ }
      vitrinDoldur(kok);
      const bas = kok.querySelector(`[data-khkat="${k.dataset.khkat}"]`);
      if (bas) bas.scrollIntoView({ block: 'nearest' });
      return;
    }
    const e = ev.target.closest('[data-kheser]');
    if (e) ac(e.dataset.kheser);
  }
  function vitrin() {
    const kok = el('div', 'kh');
    kok.addEventListener('click', vitrinTiklandi);
    vitrinDoldur(kok);
    return kok;
  }
  function vitrinYenile() {
    const kok = document.querySelector('#story-grid .kh');
    if (kok && kok.dataset.imza !== imza()) vitrinDoldur(kok);
  }

  // ---------------------------------------------------------------- eser stüdyosu
  function ac(id, hangi) {
    const e = eserler().find((x) => x.id === id);
    if (!e || !api || !api.acik()) return;
    motorDurdur();
    kayitDurdur();
    bosalt();
    eser = e;
    veri = veriOku(id);
    adim = hangi || (kayitBul(id) ? (veri.adim.yayin ? 'yayin' : ilkEksik(veri)) : 'senaryo');
    duzenlenen = '';
    const d = $('dlg-kisa');
    d.className = `sheet kh-sheet k-${e.kat}`;
    $('kh-ust').textContent = `${katBul(e.kat).ad} · Eser ${eserSirasi(e)}/${eserler().length}`;
    $('kh-baslik').textContent = e.ad;
    $('kh-kim').textContent = e.kim;
    adimlariCiz();
    $('kh-govde').replaceChildren();
    if (!d.open) d.showModal();
    $('kh-govde').scrollTop = 0;
    govdeCiz();
  }
  function adimlariCiz() {
    $('kh-adimlar').replaceChildren(...ADIMLAR.map(([k, ad], i) => {
      const b = dugme(`kh-adim${adim === k ? ' on' : ''}${veri.adim[k] ? ' ok' : ''}`, null, () => adimSec(k));
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(adim === k));
      b.setAttribute('aria-label', `${i + 1}. adım: ${ad}${veri.adim[k] ? ', tamam' : ''}`);
      b.append(el('small', '', veri.adim[k] ? '✓' : String(i + 1)), el('span', '', ad));
      return b;
    }));
  }
  function adimSec(k) {
    if (!eser || k === adim) return;
    if (motor && motor.kayit && !motor.iptal) { api.bildir('Video oluşturuluyor: önce “Durdur”a bas.'); return; }
    motorDurdur();
    kayitDurdur();
    bosalt();
    adim = k;
    duzenlenen = '';
    adimlariCiz();
    $('kh-govde').scrollTop = 0;
    govdeCiz();
  }
  async function govdeCiz() {
    if (!eser || (motor && !motor.iptal && adim === 'video')) return; // video oynarken ekran yeniden kurulmaz
    const bu = ++cizim, e = eser, hangi = adim;
    const bilgi = hangi === 'senaryo' ? new Map() : await medyaBilgi(e.id);
    if (bu !== cizim || eser !== e) return;
    adresleriBirak();
    const ciz = { senaryo: senaryoCiz, gorsel: gorselCiz, ses: sesCiz, video: videoCiz, yayin: yayinCiz }[hangi];
    $('kh-govde').replaceChildren(...[...ciz(bilgi), altCubuk()].filter(Boolean));
  }
  function altCubuk() {
    const i = ADIMLAR.findIndex(([k]) => k === adim);
    if (i >= ADIMLAR.length - 1) return null;
    const c = el('div', 'kh-alt-cubuk'), tamam = !!veri.adim[adim];
    const t = kdugme(`kh-tamam${tamam ? ' on' : ''}`, 'check', tamam ? 'Bu adım tamam' : 'Tamamlandı say', () => { veri.adim[adim] = !veri.adim[adim]; sakla(); adimlariCiz(); govdeCiz(); });
    t.setAttribute('aria-pressed', String(tamam));
    const s = dugme('kh-k kh-ana kh-sonraki', null, () => adimSec(ADIMLAR[i + 1][0]));
    s.append(el('span', '', `Sonraki: ${ADIMLAR[i + 1][1]}`), ikon('chevron'));
    c.append(t, s);
    return c;
  }

  // ---- 1. Senaryo
  function duzenleyici(anahtar, metin, asil) {
    const k = el('div', 'kh-duzen'), t = el('textarea', 'kh-alan');
    t.value = metin;
    t.rows = Math.min(14, Math.max(5, Math.ceil(metin.length / 38)));
    t.setAttribute('aria-label', 'Metni düzenle');
    const bitir = (yeni) => {
      if (yeni === undefined || yeni === asil) delete veri.metin[anahtar]; else veri.metin[anahtar] = yeni;
      duzenlenen = '';
      sakla();
      govdeCiz();
    };
    k.append(t, dugmeler(
      kdugme('kh-ana', 'check', 'Kaydet', () => { const y = t.value.trim(); if (!y) { api.bildir('Metin boş olamaz.'); return; } bitir(y); }),
      kdugme('', 'x', 'Vazgeç', () => { duzenlenen = ''; govdeCiz(); }),
      veri.metin[anahtar] !== undefined ? kdugme('', 'geri', 'Aslına dön', () => bitir()) : null));
    return k;
  }
  const duzenleDugmesi = (anahtar) => kdugme('kh-ince', 'edit', 'Düzenle', () => { duzenlenen = anahtar; govdeCiz(); });
  function sahneBasligi(no, ad, sag) {
    const b = el('div', 'kh-sahne-bas');
    b.append(el('span', 'kh-sno', no), el('b', '', ad));
    if (sag) b.appendChild(sag);
    return b;
  }
  function senaryoCiz() {
    const e = eser;
    const sure = e.sahneler.reduce((t, _, i) => t + sureSahne(sahneMetni(e, veri, i)), 0);
    const h = blok('Hikâye', `5 sahne · yaklaşık ${sureYaz(sure)}`);
    e.sahneler.forEach((s, i) => {
      const a = el('article', 'kh-sahne'), k = String(i);
      a.appendChild(sahneBasligi(String(i + 1), s.ad, duzenlenen === k ? null : duzenleDugmesi(k)));
      a.appendChild(duzenlenen === k ? duzenleyici(k, sahneMetni(e, veri, i), s.m) : el('p', 'kh-metin', sahneMetni(e, veri, i)));
      h.appendChild(a);
    });
    h.appendChild(dugmeler(
      kdugme('', 'copy', 'Hikâyeyi kopyala', () => api.kopyala(`${eser.ad}\n\n${hikayeMetni(eser, veri)}`, 'Hikâye')),
      window.AnahtarSor ? kdugme('', 'sor', 'Claude’a sor', () => window.AnahtarSor.ac(`${eser.ad} (${eser.kim})\n\n${hikayeMetni(eser, veri)}`)) : null));

    const s = blok('Şiiri', 'özgün', 'kh-siir');
    s.appendChild(el('b', 'kh-siir-ad', e.siir.ad));
    if (duzenlenen === 'siir') s.appendChild(duzenleyici('siir', ozgunSiir(e, veri), e.siir.m));
    else s.append(el('p', 'kh-dize', ozgunSiir(e, veri)), dugmeler(
      kdugme('', 'copy', 'Şiiri kopyala', () => api.kopyala(`${eser.siir.ad}\n\n${ozgunSiir(eser, veri)}`, 'Şiir')),
      duzenleDugmesi('siir')));

    const parcalar = [h, s];
    if (e.klasik) {
      const k = blok('Kamu malı metin', 'asıl eser', 'kh-siir');
      k.append(el('b', 'kh-siir-ad', e.klasik.ad), el('small', 'muted', e.klasik.kim), acilir('Metni göster', el('p', 'kh-dize', e.klasik.m)));
      if (e.klasik.ceviri) k.appendChild(acilir('Türkçe çevirisi', el('p', 'kh-dize', e.klasik.ceviri)));
      if (e.klasik.not) k.appendChild(aciklama(e.klasik.not));
      k.appendChild(dugmeler(
        kdugme('', 'copy', 'Metni kopyala', () => api.kopyala(`${eser.klasik.ad}\n${eser.klasik.kim}\n\n${eser.klasik.m}`, 'Metin')),
        e.klasik.ceviri ? kdugme('', 'copy', 'Çeviriyi kopyala', () => api.kopyala(eser.klasik.ceviri, 'Çeviri')) : null));
      parcalar.push(k);
    }

    const a = blok('Tarihî ve edebî arka plan');
    for (const p of e.arka) a.appendChild(el('p', 'kh-metin', p));
    const kurgu = el('p', 'kh-kurgu');
    kurgu.append(el('b', '', 'Kurgu notu: '), e.kurgu);
    a.appendChild(kurgu);

    const t = blok('Telif ve dikkat', '', 'kh-telif');
    t.appendChild(el('p', 'kh-metin', e.telif));

    const n = blok('Özel notum', 'yalnızca senin kasanda');
    const alan = el('textarea', 'kh-alan');
    alan.rows = 4;
    alan.value = veri.not || '';
    alan.placeholder = 'Fikirlerin, prova notların…';
    alan.setAttribute('aria-label', 'Özel not');
    alan.addEventListener('input', () => { veri.not = alan.value; sonraSakla(); });
    n.appendChild(alan);

    parcalar.push(a, t, n, dugmeler(kdugme('kh-genis', 'copy', 'Bütün paketi kopyala', () => api.kopyala(paketMetni(eser, veri), 'Eser paketi'))));
    return parcalar;
  }

  // ---- 2. Görsel
  const oranSecimi = () => secenekler('Video biçimi', [['9:16', 'Dikey 9:16 · Reels, Shorts'], ['16:9', 'Yatay 16:9 · YouTube']], oranKodu(veri), (x) => { veri.oran = x; sakla(); govdeCiz(); });
  async function gorselHazirla(dosya) {
    const bmp = await createImageBitmap(dosya);
    const k = Math.min(1, 3840 / Math.max(bmp.width, bmp.height), Math.sqrt(8.3e6 / (bmp.width * bmp.height))); // 4K'ya yeter
    const c = tuvalYap(Math.round(bmp.width * k), Math.round(bmp.height * k));
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close();
    return new Promise((tamam, hata) => c.toBlob((b) => (b ? tamam(b) : hata(new Error('resim'))), 'image/jpeg', 0.9));
  }
  async function gorselEkle(e, i, dosya) {
    try {
      const blob = await gorselHazirla(dosya);
      if (!api.acik()) return false;
      await medyaYaz(`${e.id}/r${i}`, blob);
    } catch { api.bildir('Bu görsel eklenemedi. JPG ya da PNG bir görsel dene.', 6000); return false; }
    api.bildir(`Sahne ${i + 1} görseli eklendi`);
    if (eser === e) { await adimDenetle(e, 'gorsel'); govdeCiz(); }
    return true;
  }
  /* birden çok görsel: dosya adına göre sıralanır, görseli olmayan sahnelere sırayla yerleşir */
  async function gorselleriEkle(dosyalar, bilgi) {
    const e = eser;
    const hepsi = e.sahneler.map((_, i) => i), bos = hepsi.filter((i) => !bilgi.has(`r${i}`));
    const hedef = bos.length ? bos : hepsi;
    const sirali = [...dosyalar].sort((a, b) => a.name.localeCompare(b.name, 'tr', { numeric: true }));
    for (let n = 0; n < Math.min(hedef.length, sirali.length) && api.acik(); n++) await gorselEkle(e, hedef[n], sirali[n]);
  }
  async function kucukResim(kutu, id) {
    const blob = await medyaOku(id);
    if (!kutu.isConnected) return;
    try {
      const bmp = await createImageBitmap(blob);
      const k = Math.min(1, 640 / Math.max(bmp.width, bmp.height));
      const c = tuvalYap(Math.round(bmp.width * k), Math.round(bmp.height * k));
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      bmp.close();
      c.setAttribute('role', 'img');
      c.setAttribute('aria-label', 'Sahne görseli');
      if (kutu.isConnected) kutu.replaceChildren(c);
    } catch { if (kutu.isConnected) kutu.replaceChildren(el('span', 'muted small', 'Görsel bu cihazda açılamadı.')); }
  }
  function gorselSahnesi(i, bilgi) {
    const e = eser, s = e.sahneler[i], varMi = bilgi.has(`r${i}`);
    const a = el('article', 'kh-sahne kh-blok');
    a.append(sahneBasligi(String(i + 1), s.ad, varMi ? el('small', 'kh-var', '✓ görsel var') : null), el('p', 'kh-metin kh-kisalt', sahneMetni(e, veri, i)));
    const r = el('div', `kh-resim ${oranKodu(veri) === '16:9' ? 'yatay' : 'dikey'}${varMi ? ' dolu' : ''}`);
    r.appendChild(el('span', 'muted small', varMi ? 'Görsel açılıyor…' : 'Henüz görsel yok'));
    if (varMi) kucukResim(r, `${e.id}/r${i}`);
    a.appendChild(r);
    a.appendChild(dugmeler(
      kdugme('', 'copy', 'Görsel komutu', () => api.kopyala(gorselKomutu(eser, veri, i), 'Görsel komutu')),
      dosyaDugmesi(varMi ? '' : 'kh-ana', 'image', varMi ? 'Görseli değiştir' : 'Görsel ekle', 'image/*', (f) => gorselEkle(e, i, f[0])),
      varMi ? kdugme('kh-sil', 'cop', 'Sil', async () => { if (!confirm('Bu sahnenin görseli silinsin mi?')) return; await medyaSil(`${e.id}/r${i}`); await adimDenetle(e, 'gorsel', true); govdeCiz(); }) : null));
    a.appendChild(secimListesi('Kamera hareketi', Object.entries(KAMERA).map(([k, [ad]]) => [k, ad]), kameraKodu(e, veri, i), (x) => { if (x === s.k) delete veri.kamera[i]; else veri.kamera[i] = x; sakla(); govdeCiz(); }));
    a.appendChild(dugmeler(kdugme('', 'copy', 'Hareket ve kamera komutu', () => api.kopyala(hareketKomutu(eser, veri, i), 'Hareket komutu'))));
    a.appendChild(acilir('Komutları göster', komutKutusu(gorselKomutu(e, veri, i)), komutKutusu(hareketKomutu(e, veri, i))));
    return a;
  }
  function gorselCiz(bilgi) {
    const e = eser;
    const u = blok('Görselleştir', `${e.sahneler.filter((_, i) => bilgi.has(`r${i}`)).length}/5 görsel`);
    u.append(
      aciklama('Önce biçimi seç. Her sahnede “Görsel komutu”nu kopyala, görsel üreten bir yapay zekâ uygulamasında üret, sonra “Görsel ekle” ile sahnesine koy. Hareketli klip üreten uygulamalar için ayrıca hareket ve kamera komutu var.'),
      oranSecimi(),
      dugmeler(
        kdugme('', 'copy', 'Tüm komutları kopyala', () => api.kopyala(eser.sahneler.map((s, i) => `Sahne ${i + 1} · ${s.ad}\nGörsel: ${gorselKomutu(eser, veri, i)}\nHareket ve kamera: ${hareketKomutu(eser, veri, i)}`).join('\n\n'), 'Komutlar')),
        dosyaDugmesi('', 'upload', 'Görselleri topluca ekle', 'image/*', (f) => gorselleriEkle(f, bilgi), true)));
    return [u, ...e.sahneler.map((_, i) => gorselSahnesi(i, bilgi))];
  }

  // ---- 3. Ses
  async function sesiBagla(oynatici, id) {
    const blob = await medyaOku(id);
    if (!oynatici.isConnected) return;
    if (!blob) { oynatici.replaceWith(el('small', 'muted', 'Kayıt bu cihazda açılamadı.')); return; }
    oynatici.src = adresVer(blob);
  }
  const sureOlc = (blob) => new Promise((tamam) => {
    const a = new Audio(), u = URL.createObjectURL(blob);
    let bitti = false;
    const bit = (s) => { if (bitti) return; bitti = true; a.onloadedmetadata = a.onerror = null; a.removeAttribute('src'); a.load(); URL.revokeObjectURL(u); tamam(s); };
    a.preload = 'metadata';
    a.onloadedmetadata = () => bit(Number.isFinite(a.duration) ? a.duration : 0);
    a.onerror = () => bit(null);
    setTimeout(() => bit(0), 4000);
    a.src = u;
  });
  async function sesYukle(e, ad, dosya) {
    if (dosya.size > EN_BUYUK_SES) { api.bildir('Dosya 80 MB’tan büyük; daha kısa ya da sıkıştırılmış bir ses dosyası yükle.', 6000); return; }
    const blob = new Blob([await dosya.arrayBuffer()], { type: dosya.type || 'audio/mpeg' });
    const sure = await sureOlc(blob);
    if (sure === null) { api.bildir('Bu dosya ses olarak açılamadı. MP3, M4A ya da WAV dene.', 6000); return; }
    if (!api.acik()) return;
    try { await medyaYaz(`${e.id}/${ad}`, blob, { sure }); } catch { api.bildir('Dosya saklanamadı: cihazda yer kalmamış olabilir.', 6000); return; }
    api.bildir('Ses dosyası eklendi');
    if (eser !== e) return;
    if (ad !== 'muzik' && ad !== 'siir') await adimDenetle(e, 'ses');
    govdeCiz();
  }
  /* kayıt, yükleme, dinleme ve silme düğmeleri */
  function sesKontrol(a, ad, bilgi, kaydedilir) {
    const e = eser, id = `${e.id}/${ad}`, b = bilgi.get(ad), suruyor = !!kaydedici && kaydedici.id === id;
    const d = [];
    if (suruyor) {
      const sure = el('b', 'kh-kayit-sure', sureSaat((Date.now() - kaydedici.baslangic) / 1000));
      sure.dataset.kayitSure = '';
      d.push(kdugme('kh-kayit kaydediyor', 'stop', 'Durdur', kayitDurdur), sure);
    } else {
      if (kaydedilir) d.push(kdugme('kh-kayit', 'mic', b ? 'Yeniden kaydet' : 'Kaydet', () => kayitBaslat(ad, !!b)));
      d.push(dosyaDugmesi('', 'upload', 'Dosya yükle', SES_KABUL, (f) => sesYukle(e, ad, f[0])));
      if (b) d.push(kdugme('kh-sil', 'cop', 'Sil', async () => { if (!confirm('Bu ses silinsin mi?')) return; await medyaSil(id); if (ad !== 'muzik' && ad !== 'siir') await adimDenetle(e, 'ses', true); govdeCiz(); }));
    }
    a.appendChild(dugmeler(...d));
    if (b && !suruyor) {
      const o = el('audio');
      o.controls = true;
      o.preload = 'metadata';
      a.append(o, el('small', 'muted', `${b.sure ? `${sureSaat(b.sure)} · ` : ''}${boyutYaz(b.boyut)} · yalnızca bu cihazda`));
      sesiBagla(o, id);
    }
  }
  function sesParcasi(ad, no, baslik, satirlar, bilgi, ek) {
    const a = el('article', 'kh-sahne kh-blok');
    a.appendChild(sahneBasligi(no, baslik, bilgi.has(ad) ? el('small', 'kh-var', '✓ kayıtlı') : null));
    if (ek) a.appendChild(ek);
    const l = el('div', 'kh-satirlar');
    for (const s of satirlar) l.appendChild(s.trim() ? el('p', '', s.trim()) : el('p', 'bos'));
    a.appendChild(l);
    sesKontrol(a, ad, bilgi, true);
    return a;
  }
  function sesCiz(bilgi) {
    const e = eser, V = window.AnahtarKisaVideo;
    const u = blok('Kendi sesinle anlat', `${e.sahneler.filter((_, i) => bilgi.has(`s${i}`)).length}/5 sahne kayıtlı`);
    u.appendChild(aciklama('Sessiz bir odada, telefonu ağzından bir karış uzakta tut. Her sahneyi ayrı kaydet: takılırsan yalnız o sahneyi yeniden kaydedersin.'));
    const parcalar = e.sahneler.map((s, i) => sesParcasi(`s${i}`, String(i + 1), s.ad, V ? V.cumleBol(sahneMetni(e, veri, i)) : [sahneMetni(e, veri, i)], bilgi));
    const secim = siirSecenekleri(e), s = siir(e, veri);
    parcalar.push(sesParcasi('siir', '♪', `Şiir: ${s.ad}`, s.m.split('\n'), bilgi,
      secim.length > 1 ? secimListesi('Hangi metni okuyacaksın?', secim, siirSecimi(e, veri), (x) => {
        if (bilgi.has('siir') && !confirm('Şiir için bir kaydın var. Metni değiştirirsen kaydı da yeni metne göre yenilemelisin. Değiştirilsin mi?')) { govdeCiz(); return; }
        veri.siirSec = x; sakla(); govdeCiz();
      }) : null));

    const tek = blok('Tek parça anlatım', bilgi.has('ses') ? 'yüklü' : 'isteğe bağlı');
    tek.appendChild(aciklama('Anlatımın tamamı tek dosyadaysa (ör. ses klonlama uygulamasından indirdiğin) buraya yükle. Beş sahnenin ayrı kaydı varsa videoda onlar kullanılır.'));
    sesKontrol(tek, 'ses', bilgi, false);

    const klon = blok('Ses klonlama');
    klon.append(
      aciklama('Kendi ses modelini bir ses klonlama uygulamasında kur, anlatım metnini oraya yapıştırıp seslendir ve indirdiğin dosyayı “Tek parça anlatım”a yükle. Yalnızca kendi sesini klonla; yayında yapay zekâyla üretildiğini belirt.'),
      dugmeler(kdugme('', 'copy', 'Anlatım metnini kopyala', () => api.kopyala(anlatimMetni(eser, veri), 'Anlatım metni'))));
    return [u, ...parcalar, tek, klon];
  }

  async function kayitBaslat(ad, varMi) {
    if (kaydedici || izinBekleniyor) { api.bildir('Önce süren kaydı durdur.'); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder !== 'function') { api.bildir('Bu cihazda ses kaydı desteklenmiyor.', 5000); return; }
    if (varMi && !confirm('Bu bölümün eski kaydının üzerine yazılsın mı?')) return;
    const e = eser;
    let akis;
    izinBekleniyor = true;
    try {
      akis = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } });
    } catch (hata) {
      api.bildir(hata && hata.name === 'NotAllowedError' ? 'Mikrofon izni verilmedi. Telefon ya da tarayıcı ayarlarından mikrofona izin ver.' : 'Mikrofon açılamadı.', 7000);
      return;
    } finally { izinBekleniyor = false; }
    const birak = () => akis.getTracks().forEach((t) => t.stop());
    if (eser !== e || !api.acik() || !$('dlg-kisa').open) { birak(); return; }
    /* iPhone ile de paylaşılabilsin diye önce MP4 denenir */
    const tur = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported(t)) || '';
    let r;
    try { r = new MediaRecorder(akis, tur ? { mimeType: tur, audioBitsPerSecond: 128000 } : { audioBitsPerSecond: 128000 }); }
    catch { birak(); api.bildir('Ses kaydı başlatılamadı.'); return; }
    const k = { r, akis, eser: e, id: `${e.id}/${ad}`, baslangic: Date.now(), parcalar: [], iptal: false, zaman: 0 };
    r.addEventListener('dataavailable', (ev) => { if (ev.data && ev.data.size) k.parcalar.push(ev.data); });
    r.addEventListener('stop', () => kayitBitti(k));
    r.addEventListener('error', () => api.bildir('Ses kaydında hata oldu.'));
    kaydedici = k;
    r.start(1000); // parça parça alınır: kesilirse o ana kadarki ses kalır
    k.zaman = setInterval(() => kayitSuresi(k), 500);
    govdeCiz();
  }
  function kayitSuresi(k) {
    const s = (Date.now() - k.baslangic) / 1000;
    const yazi = document.querySelector('#kh-govde [data-kayit-sure]');
    if (yazi) yazi.textContent = sureSaat(s);
    api.dokun(); // kayıt sürerken uygulama kendiliğinden kilitlenmez
    if (s >= EN_UZUN_KAYIT) kayitDurdur();
  }
  function kayitDurdur() { const k = kaydedici; if (k && k.r.state !== 'inactive') k.r.stop(); }
  async function kayitBitti(k) {
    clearInterval(k.zaman);
    k.akis.getTracks().forEach((t) => t.stop());
    if (kaydedici === k) kaydedici = null;
    if (k.iptal || !api.acik()) return;
    const sure = Math.max(1, (Date.now() - k.baslangic) / 1000);
    const blob = new Blob(k.parcalar, { type: k.r.mimeType || 'audio/mp4' });
    if (!blob.size) { api.bildir('Ses alınamadı, tekrar dene.'); govdeCiz(); return; }
    try { await medyaYaz(k.id, blob, { sure }); } catch { api.bildir('Ses kaydedilemedi: cihazda yer kalmamış olabilir.', 6000); govdeCiz(); return; }
    api.bildir('Ses kaydı saklandı');
    if (eser === k.eser && !k.id.endsWith('/siir')) await adimDenetle(k.eser, 'ses');
    govdeCiz();
  }

  // ---- 4. Video
  const boyutlar = (v, kayit) => {
    const kisa = kayit ? Number(v.kalite) || 1080 : 540, uzun = Math.round((kisa * 16) / 9);
    return oranKodu(v) === '16:9' ? [uzun, kisa] : [kisa, uzun];
  };
  const baslikBolumu = (e, gorsel) => ({
    tur: 'baslik', marka: MARKA, edisyon: `${YAZAR.toLocaleUpperCase('tr')} • ${EDISYON.toLocaleUpperCase('tr')}`,
    baslik: e.ad, alt: e.alt, anlatan: `Anlatan: ${YAZAR}`, gorsel, sure: 3.6,
  });
  function tahminiSure(e, v, bilgi) {
    const sahneKayitli = e.sahneler.every((_, i) => bilgi.has(`s${i}`));
    const tek = !sahneKayitli && bilgi.get('ses'), siirB = bilgi.get('siir');
    let t = 3.6 + 6;
    if (tek && tek.sure) t += tek.sure + 0.8;
    else t += e.sahneler.reduce((a, _, i) => { const b = bilgi.get(`s${i}`); return a + (b && b.sure ? b.sure + 1 : sureSahne(sahneMetni(e, v, i))); }, 0);
    if (v.siirli !== false) { if (siirB && siirB.sure) t += siirB.sure + 1.2; else if (!tek) t += sureSiir(siir(e, v).m); }
    return t;
  }
  function hazirlikListesi(e, v, bilgi) {
    const r = e.sahneler.filter((_, i) => bilgi.has(`r${i}`)).length, s = e.sahneler.filter((_, i) => bilgi.has(`s${i}`)).length;
    const l = [[r === 5, `Görsel: ${r}/5${r < 5 ? ' · eksik sahnelerde renkli fon olur' : ''}`]];
    if (s === 5) l.push([true, 'Ses: beş sahnenin de kaydı var']);
    else if (bilgi.has('ses')) l.push([true, 'Ses: tek parça anlatım kullanılacak']);
    else l.push([false, s ? `Ses: ${s}/5 sahne kayıtlı · kalan sahneler sessiz` : 'Ses: henüz yok · video yalnız altyazı ve müzikle olur']);
    if (v.siirli !== false) {
      if (bilgi.has('siir')) l.push([true, 'Şiir: kaydı var']);
      else if (bilgi.has('ses') && s < 5) l.push([true, 'Şiir: tek parça anlatımın içinde sayılır']);
      else l.push([false, 'Şiir: kaydı yok · ekranda yazı olarak görünür']);
    }
    return l;
  }
  async function planKur(e, v, ses, en, boy) {
    const V = window.AnahtarKisaVideo, bilgi = await medyaBilgi(e.id);
    const coz = async (ad) => {
      if (!bilgi.has(ad)) return null;
      const b = await medyaOku(`${e.id}/${ad}`);
      if (!b) return null;
      try { return await V.sesCoz(ses, await b.arrayBuffer()); } catch { api.bildir('Bir ses dosyası açılamadı; o bölüm sessiz kalacak.', 6000); return null; }
    };
    const resim = async (i) => {
      if (!bilgi.has(`r${i}`)) return null;
      const b = await medyaOku(`${e.id}/r${i}`);
      try { return b ? await V.resimHazirla(b, en, boy) : null; } catch { return null; }
    };
    const sahneSes = [], gorseller = [];
    for (let i = 0; i < e.sahneler.length; i++) { sahneSes.push(await coz(`s${i}`)); gorseller.push(await resim(i)); }
    const tek = sahneSes.every(Boolean) ? null : await coz('ses');
    const sr = siir(e, v), siirli = v.siirli !== false;
    const siirSes = siirli ? await coz('siir') : null;
    const ilk = gorseller.find(Boolean) || null, son = [...gorseller].reverse().find(Boolean) || null;
    const sahneler = e.sahneler.map((s, i) => {
      const metin = sahneMetni(e, v, i), kendi = tek ? null : sahneSes[i];
      return { tur: 'sahne', ad: s.ad, no: i + 1, metin, gorsel: gorseller[i], kamera: kameraKodu(e, v, i), ses: kendi, sure: kendi ? kendi.duration + 1 : sureSahne(metin) };
    });
    const siirBolumu = siirli ? { tur: 'siir', baslik: sr.ad, kim: sr.kim, metin: sr.m, gorsel: son, ses: siirSes, sure: siirSes ? siirSes.duration + 1.2 : sureSiir(sr.m) } : null;
    let genel = null;
    if (tek) { // tek parça anlatım: bölümlerin süresi yazı uzunluğuna göre paylaştırılır
      const pay = siirBolumu && !siirSes ? [...sahneler, siirBolumu] : sahneler;
      const harf = pay.reduce((a, p) => a + p.metin.length, 0);
      for (const p of pay) p.sure = Math.max(2.5, ((tek.duration + 0.8) * p.metin.length) / harf);
      genel = { ses: tek, ilk: 1 };
    }
    const m = muzikSecimi(e, v);
    let muzik = null;
    if (m === 'dosya') muzik = await coz('muzik');
    else if (m !== 'yok' && window.AnahtarMuzik) {
      try { const parca = m.startsWith('bz:') ? ezgi(e, m) : m; muzik = parca ? await window.AnahtarMuzik.tampon(parca) : null; }
      catch { api.bildir('Fon müziği hazırlanamadı; video müziksiz olacak.', 6000); }
    }
    return {
      en, boy, renk: katBul(e.kat).renk, altyazi: v.altyazi !== false, filigran: `${MARKA} · ${YAZAR}`, muzik, genel,
      parcalar: [baslikBolumu(e, ilk), ...sahneler, ...(siirBolumu ? [siirBolumu] : []), { tur: 'kunye', metin: kunyeMetni(e, v), sure: 6 }],
    };
  }
  async function posterCiz(tuval, bilgi) {
    const e = eser, V = window.AnahtarKisaVideo;
    if (!V) return;
    await Promise.resolve(); // tuval sayfaya eklensin
    if (eser !== e) return;
    const [en, boy] = boyutlar(veri, false), i = e.sahneler.findIndex((_, n) => bilgi.has(`r${n}`));
    let gorsel = null;
    if (i >= 0) { const b = await medyaOku(`${e.id}/r${i}`); try { gorsel = b ? await V.resimHazirla(b, en, boy) : null; } catch { gorsel = null; } }
    if (motor || !tuval.isConnected || eser !== e) return;
    V.kur(tuval, { en, boy, renk: katBul(e.kat).renk, parcalar: [baslikBolumu(e, gorsel)] }).ciz(1.8);
  }
  function motorDurdur() {
    const m = motor;
    if (!m) return;
    m.iptal = true;
    if (m.motor) m.motor.durdur();
  }
  /* video oluşurken ekran kendiliğinden kapanmasın (tarayıcı destekliyorsa) */
  function ekranUyanik(is) {
    if (!navigator.wakeLock || motor !== is || (uyanik && !uyanik.released)) return;
    navigator.wakeLock.request('screen').then((k) => { if (motor === is) uyanik = k; else k.release().catch(() => {}); }).catch(() => {});
  }
  function ekranBirak() { if (uyanik) uyanik.release().catch(() => {}); uyanik = null; }
  async function videoBaslat(kayit, ekran) {
    if (motor) return;
    const V = window.AnahtarKisaVideo;
    if (!V || !V.destekli()) { api.bildir('Bu cihaz video oluşturmayı desteklemiyor. Bilgisayarda güncel Chrome ya da Edge ile dene.', 8000); return; }
    if (kaydedici) { api.bildir('Önce ses kaydını durdur.'); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    const ses = new AC();
    ses.resume().catch(() => {}); // dokunuşla aynı anda başlatılır (iPhone)
    const e = eser, v = veri, is = { iptal: false, kayit, motor: null };
    motor = is;
    if (kayit) ekranUyanik(is);
    ekran.basla();
    let sonuc = null, plan = null;
    try {
      const [en, boy] = boyutlar(v, kayit);
      plan = await planKur(e, v, ses, en, boy);
      if (!is.iptal && eser === e && api.acik()) {
        is.motor = V.kur(ekran.tuval, plan);
        sonuc = await is.motor.oynat({ ses, kayit, ilerleme: ekran.ilerle, canli: () => { api.dokun(); if (kayit) ekranUyanik(is); } });
        if (sonuc && !is.iptal && eser === e && api.acik()) await videoSakla(e, sonuc, plan);
      }
    } catch (hata) {
      api.bildir(hata && hata.message === 'ses' ? 'Ses motoru başlamadı; düğmeye bir daha dokun.' : kayit ? 'Video oluşturulamadı. “720p” ile bir daha dene.' : 'Önizleme açılamadı.', 8000);
    } finally {
      ses.close().catch(() => {});
      ekranBirak();
      if (motor === is) motor = null;
      if (eser === e && api.acik()) { if (sonuc && kayit) { adimlariCiz(); govdeCiz(); } else ekran.bitti(); }
    }
  }
  async function videoSakla(e, sonuc, plan) {
    const id = `${e.id}/video`, bilgi = { sure: sonuc.sure, en: plan.en, boy: plan.boy };
    await medyaSil(id);
    let saklandi = false;
    if (sonuc.blob.size <= EN_BUYUK_VIDEO) { try { await medyaYaz(id, sonuc.blob, bilgi); saklandi = true; } catch { /* aşağıda bellekte tutulur */ } }
    if (!saklandi) { gecici = { ...bilgi, id, boyut: sonuc.blob.size }; bloblar.set(id, sonuc.blob); }
    if (eser !== e) return;
    veri.adim.video = true;
    sakla();
    api.bildir(saklandi ? 'Video hazır: aşağıdan izle, paylaş ya da indir.' : 'Video hazır ama cihaza sığmadı: pencereyi kapatmadan paylaş ya da indir.', 8000);
  }
  function videoPaylas(dosya, baslik) {
    let olur = false;
    try { olur = !!navigator.canShare && navigator.canShare({ files: [dosya] }); } catch { olur = false; }
    if (!olur) { window.AnahtarPost.indir(dosya); api.bildir('Bu cihazda paylaşım menüsü yok: video indirildi.', 6000); return; }
    navigator.share({ files: [dosya], title: baslik }).catch((h) => { if (!h || h.name !== 'AbortError') api.bildir('Paylaşılamadı. “İndir” ile kaydedebilirsin.'); });
  }
  function videoBlogu(bilgi) {
    const b = bilgi.get('video');
    if (!b) return null;
    const e = eser, id = `${e.id}/video`;
    const s = blok('Hazır video', `${b.en}×${b.boy} · ${sureSaat(b.sure)} · ${boyutYaz(b.boyut)}`, 'kh-hazir');
    const v = el('video', `kh-video ${b.boy > b.en ? 'dikey' : 'yatay'}`);
    v.controls = true;
    v.playsInline = true;
    v.preload = 'metadata';
    const paylas = kdugme('kh-ana', 'share', 'Paylaş'), indir = kdugme('', 'download', 'İndir');
    paylas.disabled = indir.disabled = true;
    s.append(v, dugmeler(paylas, indir, kdugme('kh-sil', 'cop', 'Sil', async () => { if (!confirm('Bu video silinsin mi?')) return; await medyaSil(id); await adimDenetle(e, 'video', true); govdeCiz(); })));
    medyaOku(id).then((blob) => {
      if (!v.isConnected) return;
      if (!blob) { v.replaceWith(el('p', 'kh-aciklama', 'Video bu cihazda açılamadı.')); return; }
      v.src = adresVer(blob);
      const dosya = new File([blob], `${dosyaAdi(`${MARKA} - ${e.ad}`)}.${/mp4/.test(blob.type) ? 'mp4' : 'webm'}`, { type: blob.type.split(';')[0] });
      paylas.disabled = indir.disabled = false;
      paylas.addEventListener('click', () => videoPaylas(dosya, e.ad));
      indir.addEventListener('click', () => { window.AnahtarPost.indir(dosya); api.bildir(`Video indirildi: ${dosya.name}`, 5000); });
    });
    return s;
  }
  function videoCiz(bilgi) {
    const e = eser;
    const u = blok('Video montajı', `yaklaşık ${sureYaz(tahminiSure(e, veri, bilgi))}`, 'kh-ayarlar');
    const l = el('ul', 'kh-hazirlik');
    for (const [ok, m] of hazirlikListesi(e, veri, bilgi)) l.appendChild(el('li', ok ? 'ok' : '', m));
    const degis = (alan) => (x) => { veri[alan] = x; sakla(); govdeCiz(); };
    u.append(l, oranSecimi(),
      secenekler('Kalite', [['720', '720p · hızlı'], ['1080', '1080p · önerilen'], ['2160', '4K · deneme']], String(veri.kalite || '1080'), degis('kalite')),
      onayKutusu('Altyazı', veri.altyazi !== false, degis('altyazi')),
      onayKutusu('Sonunda şiir bölümü', veri.siirli !== false, degis('siirli')),
      secimListesi('Fon müziği', MUZIKLER, muzikSecimi(e, veri), degis('muzik')));
    if (muzikSecimi(e, veri) === 'dosya') {
      u.appendChild(aciklama('Yalnızca kullanma izninin olduğu bir müzik yükle; künyeye adını yaz.'));
      sesKontrol(u, 'muzik', bilgi, false);
    }
    u.appendChild(acilir('Yapay zekâyla müzik üretmek için komut', komutKutusu(e.muzik), dugmeler(kdugme('', 'copy', 'Müzik komutunu kopyala', () => api.kopyala(eser.muzik, 'Müzik komutu')))));

    const o = blok('Önizle ve oluştur');
    const cerceve = el('div', `kh-ekran ${oranKodu(veri) === '16:9' ? 'yatay' : 'dikey'}`), tuval = el('canvas');
    tuval.setAttribute('role', 'img');
    tuval.setAttribute('aria-label', 'Video önizlemesi');
    cerceve.appendChild(tuval);
    const cubuk = el('progress', 'kh-ilerleme'), durum = el('p', 'kh-aciklama kh-durum');
    cubuk.max = 1;
    cubuk.hidden = true;
    durum.setAttribute('role', 'status');
    let kayitta = false;
    const ekran = {
      tuval,
      basla() {
        onizle.disabled = olustur.disabled = true;
        dur.hidden = cubuk.hidden = false;
        u.inert = true;
        cubuk.value = 0;
        durum.textContent = 'Hazırlanıyor: görseller, sesler ve müzik açılıyor…';
        cerceve.scrollIntoView({ block: 'nearest' });
      },
      ilerle(z, t) { cubuk.value = z / t; durum.textContent = `${kayitta ? 'Video oluşturuluyor' : 'Önizleme'}: ${sureSaat(z)} / ${sureSaat(t)}`; },
      bitti() { onizle.disabled = olustur.disabled = false; dur.hidden = cubuk.hidden = true; u.inert = false; durum.textContent = ''; posterCiz(tuval, bilgi); },
    };
    const onizle = kdugme('', 'play', 'Önizle', () => { kayitta = false; videoBaslat(false, ekran); });
    const olustur = kdugme('kh-ana', 'uret', 'Videoyu oluştur', () => { kayitta = true; videoBaslat(true, ekran); });
    const dur = kdugme('kh-sil', 'stop', 'Durdur', () => { motorDurdur(); durum.textContent = 'Durduruluyor…'; });
    dur.hidden = true;
    o.append(cerceve, cubuk, durum, dugmeler(onizle, olustur, dur),
      aciklama('Video gerçek zamanlı oluşur: ne kadar uzunsa o kadar sürer. Bu sırada ekran açık kalsın ve bu sayfada kal.'));
    posterCiz(tuval, bilgi);
    return [u, o, videoBlogu(bilgi)];
  }

  // ---- 5. Yayın
  function metinBlogu(baslik, alan, uret, satir, [dugmeAdi, etiket]) {
    const s = blok(baslik, 'düzenleyebilirsin'), t = el('textarea', 'kh-alan');
    t.rows = satir;
    t.value = uret(eser, veri);
    t.setAttribute('aria-label', baslik);
    t.addEventListener('input', () => { veri[alan] = t.value; sonraSakla(); });
    s.append(t, dugmeler(
      kdugme('kh-ana', 'copy', dugmeAdi, () => api.kopyala(t.value, etiket)),
      kdugme('', 'geri', 'Aslına dön', () => { clearTimeout(gecikme); gecikme = 0; delete veri[alan]; sakla(); govdeCiz(); })));
    return s;
  }
  function yayinCiz(bilgi) {
    let v = videoBlogu(bilgi);
    if (!v) {
      v = blok('İzle ve yayınla');
      v.append(aciklama('Bu cihazda hazır video yok. Önce “Video” adımında videoyu oluştur.'), dugmeler(kdugme('kh-ana', 'play', 'Video adımına git', () => adimSec('video'))));
    }
    const k = metinBlogu('Yayın künyesi', 'kunye', kunyeMetni, 11, ['Künyeyi kopyala', 'Künye']);
    const a = metinBlogu('Paylaşım açıklaması', 'aciklama', aciklamaMetni, 10, ['Açıklamayı kopyala', 'Açıklama']);
    const c = blok('Son kontrol');
    c.appendChild(el('p', 'kh-metin kh-telif-not', eser.telif));
    for (const [id, m] of KONTROL) c.appendChild(onayKutusu(m, !!veri.kontrol[id], (x) => { veri.kontrol[id] = x; sakla(); }));
    const yayinda = !!veri.adim.yayin;
    const son = kdugme(`kh-genis ${yayinda ? 'kh-tamam on' : 'kh-ana'}`, 'check', yayinda ? 'Yayınlandı ✓ (geri al)' : 'Yayınlandı olarak işaretle', () => {
      if (!veri.adim.yayin && KONTROL.some(([id]) => !veri.kontrol[id]) && !confirm('Son kontrolde işaretlenmemiş madde var. Yine de yayınlandı sayılsın mı?')) return;
      veri.adim.yayin = !veri.adim.yayin;
      sakla();
      adimlariCiz();
      govdeCiz();
    });
    return [v, k, a, c, dugmeler(son), aciklama('Paylaşmak için “Paylaş”a dokun, uygulamayı (Instagram, YouTube…) seç ve açıklamayı yapıştır. RaDe senin yerine hiçbir yere göndermez.')];
  }

  // ---------------------------------------------------------------- açma, kapama, kilit
  function kapandi() {
    if ($('dlg-kisa').open) return; // olay geç geldiyse ve pencere yeniden açıldıysa yeni eser silinmez
    bosalt();
    kayitDurdur();
    motorDurdur();
    adresleriBirak();
    bloblar.clear();
    gecici = null;
    cizim++;
    eser = null;
    veri = null;
    $('kh-govde').replaceChildren();
    vitrinYenile();
  }
  function kapat() { const d = $('dlg-kisa'); if (d && d.open) d.close(); }
  /* kilitlenince: süren kayıt atılır, bellekteki dosyalar boşaltılır */
  function temizle() {
    clearTimeout(gecikme);
    gecikme = 0;
    if (kaydedici) { kaydedici.iptal = true; kayitDurdur(); }
    motorDurdur();
    adresleriBirak();
    bloblar.clear();
    gecici = null;
    cizim++;
    eser = null;
    veri = null;
    $('kh-govde').replaceChildren();
    $('kh-adimlar').replaceChildren();
    for (const id of ['kh-ust', 'kh-baslik', 'kh-kim']) $(id).textContent = '';
    /* kütüphanedeki "devam et" ve ilerleme işaretleri kasadan gelir: boşaltılır, açılınca yeniden kurulur */
    const kok = document.querySelector('#story-grid .kh');
    if (kok) { kok.dataset.imza = ''; kok.replaceChildren(); }
  }
  function yenile() {
    vitrinYenile();
    if (!eser || !$('dlg-kisa').open || bekleyen || gecikme || motor || kaydedici || duzenlenen) return;
    const yeni = veriOku(eser.id); // başka cihazdan daha yeni bir kayıt geldiyse
    if (yeni.son && yeni.son > (veri.son || 0)) { veri = yeni; adimlariCiz(); govdeCiz(); }
  }
  const ozet = () => ({ eser: eserler().length, kategori: KATEGORILER.length });
  function baslat(a) {
    api = a;
    try { const k = localStorage.getItem(KAT_ANAHTARI); if (k !== null) acikKat = k; } catch { /* yok say */ }
    const d = $('dlg-kisa');
    d.addEventListener('close', kapandi);
    /* video oluşurken yanlışlıkla kapanmasın: ikinci dokunuş ister (soru penceresi kaydı donduracağı için) */
    let kapatUyarisi = 0;
    const kapatilsinMi = () => {
      if (!motor || !motor.kayit || motor.iptal || Date.now() - kapatUyarisi < 6000) return true;
      kapatUyarisi = Date.now();
      api.bildir('Video oluşturuluyor. Kapatırsan yarım video silinir; kapatmak için bir daha dokun.', 6000);
      return false;
    };
    d.addEventListener('click', (ev) => { if (ev.target.closest('[data-close]') && !kapatilsinMi()) ev.stopPropagation(); }, true);
    d.addEventListener('cancel', (ev) => { if (!kapatilsinMi()) ev.preventDefault(); });
  }

  return Object.freeze({ baslat, vitrin, ozet, yenile, temizle, kapat, ac });
})();
