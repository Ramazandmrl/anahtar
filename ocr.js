/* Anahtar · Fotoğraftan yazı: açık kaynaklı Tesseract motoruyla (ocr/ klasörü, uygulamayla birlikte gelir) Türkçe
   yazı okuma. Fotoğraf cihazdan çıkmaz ve saklanmaz. Motor ile dil dosyası yalnızca ilk kullanımda uygulamanın kendi
   adresinden yüklenir. Motor, sayfanın güvenlik kuralını devralan bir arka plan işçisinde (blob) çalışır. */
(() => {
  'use strict';
  const YOL = (ad) => new URL('ocr/' + ad, location.href).href;
  const EN_UZUN_KENAR = 2400; // daha büyük fotoğraf küçültülür: hızlı okunur, telefonda bellek taşmaz
  const SURE_SINIRI = 150000; // bir fotoğraf için en uzun bekleme (ms)

  let motorYukleme = null;
  let hazirlik = null; // kurulan ya da kurulmakta olan işçi
  let ilerle = null;
  let iptalEt = null;

  function betikYukle() {
    if (window.Tesseract) return Promise.resolve();
    if (!motorYukleme) {
      motorYukleme = new Promise((tamam, hata) => {
        const s = document.createElement('script');
        s.src = 'ocr/tesseract.min.js';
        s.onload = () => (window.Tesseract ? tamam() : hata(new Error('motor')));
        s.onerror = () => hata(new Error('motor'));
        document.head.appendChild(s);
      });
      motorYukleme.catch(() => { motorYukleme = null; });
    }
    return motorYukleme;
  }
  function isciHazirla() {
    if (!hazirlik) {
      const kur = betikYukle().then(() => new Promise((tamam, hata) => {
        window.Tesseract.createWorker('tur', 1, {
          workerPath: YOL('worker.min.js'),
          corePath: YOL('tesseract-core-simd-lstm.wasm.js'),
          langPath: YOL('').replace(/\/$/, ''),
          gzip: true,
          logger: (m) => { if (ilerle) ilerle(m); },
          // dil dosyası yüklenemezse kütüphane createWorker'ı askıda bırakır: hata buradan yakalanır
          errorHandler: () => hata(new Error('motor')),
        }).then(tamam, hata);
      }));
      hazirlik = kur;
      kur.catch(() => { if (hazirlik === kur) hazirlik = null; });
    }
    return hazirlik;
  }

  /* fotoğraf yönüne göre döndürülür, gri tona çevrilir; çok küçük görsel büyütülür */
  async function tuvaleAl(dosya) {
    let resim;
    try { resim = await createImageBitmap(dosya, { imageOrientation: 'from-image' }); }
    catch { try { resim = await createImageBitmap(dosya); } catch { throw new Error('resim'); } }
    const uzun = Math.max(resim.width, resim.height);
    const olcek = uzun > EN_UZUN_KENAR ? EN_UZUN_KENAR / uzun : uzun < 1000 ? 2 : 1;
    const t = document.createElement('canvas');
    t.width = Math.max(1, Math.round(resim.width * olcek));
    t.height = Math.max(1, Math.round(resim.height * olcek));
    const c = t.getContext('2d');
    c.fillStyle = '#fff';
    c.fillRect(0, 0, t.width, t.height);
    c.filter = 'grayscale(1)'; // desteklemeyen tarayıcı yok sayar
    c.imageSmoothingQuality = 'high';
    c.drawImage(resim, 0, 0, t.width, t.height);
    if (resim.close) resim.close();
    isigiDengele(t);
    return t;
  }
  /* telefon fotoğrafındaki gölge ve tek taraftan gelen ışık dengelenir: küçültülmüş görüntüden her bölgenin kâğıt
     parlaklığı kestirilir ve her nokta ona oranlanır. Koyu zeminli görüntüye (ör. gece ekran alıntısı) dokunulmaz. */
  const parlaklik = (d, i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  function isigiDengele(t) {
    const kg = Math.max(8, Math.round(t.width / 24)), ky = Math.max(8, Math.round(t.height / 24));
    const k = document.createElement('canvas');
    k.width = kg; k.height = ky;
    const kc = k.getContext('2d');
    kc.imageSmoothingQuality = 'high';
    kc.drawImage(t, 0, 0, kg, ky);
    const v = kc.getImageData(0, 0, kg, ky), gri = new Float32Array(kg * ky);
    for (let i = 0; i < gri.length; i++) gri[i] = parlaklik(v.data, i * 4);
    if (Float32Array.from(gri).sort()[gri.length >> 1] < 90) return;
    for (let y = 0; y < ky; y++) {
      for (let x = 0; x < kg; x++) {
        let enAcik = 0; // yazı çizgileri kâğıt sanılmasın: komşuların en açığı
        for (let yy = Math.max(0, y - 1); yy <= Math.min(ky - 1, y + 1); yy++) {
          for (let xx = Math.max(0, x - 1); xx <= Math.min(kg - 1, x + 1); xx++) enAcik = Math.max(enAcik, gri[yy * kg + xx]);
        }
        const i = (y * kg + x) * 4;
        v.data[i] = v.data[i + 1] = v.data[i + 2] = enAcik;
        v.data[i + 3] = 255;
      }
    }
    kc.putImageData(v, 0, 0);
    const zemin = document.createElement('canvas');
    zemin.width = t.width; zemin.height = t.height;
    const zc = zemin.getContext('2d');
    zc.imageSmoothingQuality = 'high';
    zc.drawImage(k, 0, 0, t.width, t.height);
    const c = t.getContext('2d');
    const a = c.getImageData(0, 0, t.width, t.height), kagit = zc.getImageData(0, 0, t.width, t.height).data;
    for (let i = 0; i < a.data.length; i += 4) {
      const o = Math.min(255, (parlaklik(a.data, i) * 245) / Math.max(40, kagit[i]));
      a.data[i] = a.data[i + 1] = a.data[i + 2] = o;
    }
    c.putImageData(a, 0, 0);
  }
  /* motora tuval değil hazır bayt verilir: tuvali motor kendisi çevirseydi, o sırada iptal edilince
     kapanmış işçiye mesaj göndermeye çalışırdı */
  async function tuvalBaytlari(tuval) {
    const parca = await new Promise((tamam) => tuval.toBlob(tamam, 'image/png'));
    if (!parca) throw new Error('resim');
    return new Uint8Array(await parca.arrayBuffer());
  }
  /* harf ya da rakam içermeyen satırlar (çizgi, leke) atılır; boşluklar sadeleşir */
  const temizle = (metin) => String(metin || '').split('\n').map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((s) => !s || /[\p{L}\p{N}]/u.test(s)).join('\n').replace(/\n{3,}/g, '\n\n').trim();

  /** Bir fotoğraftaki yazıyı okur. bildir({ status, progress }) ilerlemeyi verir. Hatalar: 'resim', 'motor', 'iptal', 'sure'. */
  async function oku(dosya, bildir) {
    let sayac = 0;
    let vazgecildi = false;
    const iptal = new Promise((_, ret) => {
      const birak = (neden) => { vazgecildi = true; ret(new Error(neden)); };
      iptalEt = () => birak('iptal');
      sayac = setTimeout(() => { birak('sure'); kapat(); }, SURE_SINIRI); // önce neden: kapat() 'iptal' demesin
    });
    const is = (async () => {
      const veri = await tuvalBaytlari(await tuvaleAl(dosya));
      if (vazgecildi) throw new Error('iptal'); // görüntü hazırlanırken vazgeçildi: motor başlatılmaz
      ilerle = bildir;
      const h = isciHazirla();
      let isci;
      try { isci = await h; } catch { throw new Error('motor'); }
      if (vazgecildi || hazirlik !== h) throw new Error('iptal');
      const { data } = await isci.recognize(veri); // denetim ile gönderim arasına iptal giremez
      return temizle(data.text);
    })();
    try {
      return await Promise.race([is, iptal]);
    } finally {
      clearTimeout(sayac);
      ilerle = null;
      iptalEt = null;
    }
  }
  /** Süren okumayı iptal eder ve motoru bellekten çıkarır. */
  function kapat() {
    if (iptalEt) iptalEt();
    const h = hazirlik;
    hazirlik = null;
    if (h) h.then((isci) => isci.terminate()).catch(() => {});
  }

  window.AnahtarOcr = Object.freeze({ oku, kapat });
})();
