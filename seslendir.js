/*
 * RaDe · Cihaz sesiyle okuma
 * Telefonun ya da bilgisayarın kendi Türkçe okuma sesi kullanılır (speechSynthesis).
 * Cihazda duran ses varsa o seçilir; Türkçe ses hiç yoksa okunmaz, yazı ekranda kalır.
 */
'use strict';
window.AnahtarSeslendir = (() => {
  const destek = () => !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
  const sesler = () => (destek() ? window.speechSynthesis.getVoices() : []);
  function turkceSes() {
    const tr = sesler().filter((v) => /^tr([-_]|$)/i.test(v.lang));
    return tr.find((v) => v.localService) || tr[0] || null;
  }
  /* ses listesi henüz yüklenmemişse (boşsa) okuma yine denenir */
  const mumkun = () => destek() && (!sesler().length || !!turkceSes());

  let sira = 0;
  function dur() {
    sira++;
    if (destek()) window.speechSynthesis.cancel();
  }
  /* uzun yazı cümle cümle okunur (bazı tarayıcılar uzun tek parçayı yarıda keser) */
  const parcala = (m) => (String(m).match(/[^.!?…]+(?:[.!?…]+["”’)]*|$)\s*/g) || [String(m)]).map((x) => x.trim()).filter(Boolean);

  /** Metni okur. Dokunuşla aynı anda çağrılmalı (iPhone). Okunamayacaksa false döner. */
  function oku(metin, { bitti, perde = 1, hiz = 0.95 } = {}) {
    if (!mumkun()) return false;
    dur();
    const benim = sira, ses = turkceSes(), parcalar = parcala(metin);
    let kalan = parcalar.length;
    const biri = () => { if (benim !== sira) return; if (--kalan === 0 && bitti) bitti(); };
    for (const p of parcalar) {
      const u = new window.SpeechSynthesisUtterance(p);
      u.lang = 'tr-TR';
      if (ses) u.voice = ses;
      u.pitch = perde;
      u.rate = hiz;
      u.onend = biri;
      u.onerror = biri;
      window.speechSynthesis.speak(u);
    }
    return true;
  }
  sesler(); // listeyi erkenden yüklemeye başlar

  return Object.freeze({ destek, mumkun, oku, dur });
})();
