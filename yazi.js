/* RaDe · sesi yazıya çevirme (cihazda): ses kaydını 16 kHz tek kanala çevirir ve yazi-isci.js'e verir. İşçi, boşta
   kalınca kapatılır (telefonun belleği boşalsın). Ses hiçbir yere gönderilmez. */
(() => {
  'use strict';
  const KUTU = 'anahtar-yazi-1';
  const BOSTA_KAPAT = 90 * 1000, EN_UZUN_BEKLEME = 6 * 60 * 1000; // bu kadar süre hiç ilerleme olmazsa durdurulur
  let isci = null, is = null, sayac = 0, bostaZaman = 0;

  async function indirildiMi() {
    try { return !!(await (await caches.open(KUTU)).match(new URL('yazi/hazir', document.baseURI).href)); } catch { return false; }
  }
  async function sesCoz(blob) {
    const Baglam = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!Baglam) throw new Error('ses');
    let tampon;
    try { tampon = await new Baglam(1, 1, 16000).decodeAudioData(await blob.arrayBuffer()); } catch { throw new Error('ses'); }
    const cikti = new Float32Array(tampon.length), n = tampon.numberOfChannels;
    for (let k = 0; k < n; k++) {
      const kanal = tampon.getChannelData(k);
      for (let i = 0; i < cikti.length; i++) cikti[i] += kanal[i] / n;
    }
    return cikti;
  }
  function isciKapat() {
    clearTimeout(bostaZaman);
    if (isci) { isci.terminate(); isci = null; }
  }
  function bitir(hata, metin) {
    const j = is;
    if (!j) return;
    is = null;
    clearTimeout(j.bekci);
    if (hata) j.red(new Error(hata)); else j.tamam(metin);
  }
  function bekciKur(j) {
    clearTimeout(j.bekci);
    j.bekci = setTimeout(() => { if (is === j) { isciKapat(); bitir('sure'); } }, EN_UZUN_BEKLEME);
  }
  function isciKur() {
    isci = new Worker('yazi-isci.js', { type: 'module' });
    isci.onmessage = ({ data }) => {
      const j = is;
      if (!j || !data || data.id !== j.id) return;
      if (data.tur === 'ilerleme') { bekciKur(j); j.bildir(data.asama, data.yuzde); return; }
      if (data.tur === 'sonuc') { bitir(null, data.metin); clearTimeout(bostaZaman); bostaZaman = setTimeout(isciKapat, BOSTA_KAPAT); return; }
      console.warn('Ses çevirme:', data.ayrinti);
      isciKapat();
      bitir(data.kod || 'motor');
    };
    isci.onerror = (ev) => { console.warn('Ses çevirme işçisi:', ev && ev.message); if (ev && ev.preventDefault) ev.preventDefault(); isciKapat(); bitir('motor'); };
  }
  function cevir(blob, bildir) {
    if (is) return Promise.reject(new Error('mesgul'));
    const j = { id: ++sayac, bildir: bildir || (() => {}) };
    const soz = new Promise((tamam, red) => { j.tamam = tamam; j.red = red; });
    is = j;
    clearTimeout(bostaZaman);
    bekciKur(j);
    sesCoz(blob).then((ses) => {
      if (is !== j) return;
      if (!isci) isciKur();
      isci.postMessage({ tur: 'cevir', id: j.id, ses }, [ses.buffer]);
    }).catch((e) => { if (is === j) { if (e.message !== 'ses') isciKapat(); bitir(e.message === 'ses' ? 'ses' : 'motor'); } });
    return soz;
  }
  function iptal() {
    if (!is) return;
    isciKapat();
    bitir('iptal');
  }
  function kapat() {
    iptal();
    isciKapat();
  }

  window.AnahtarYazi = Object.freeze({ indirildiMi, cevir, iptal, kapat });
})();
