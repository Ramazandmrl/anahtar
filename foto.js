/* Anahtar · Foto seçimi: dokununca "kamera mı, ekran görüntüsü mü?" küçük simgelerle sorulur. Telefonda kamera
   doğrudan açılır, ekran görüntüsü telefonun arşivinden seçilir. Bilgisayarda web kamerası, ekran alıntısı (pencere
   seçilir) ya da dosya. Seçilen görsel yalnızca isteyen bölüme verilir; burada saklanmaz ve hiçbir yere gönderilmez.
   Bu dosyada gerçek bilgi yoktur. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const dokunmatik = () => !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  let istek = null;  // { secildi, bildir, coklu }
  let akis = null;   // açık web kamerası

  function kameraKapat() {
    if (akis) { akis.getTracks().forEach((t) => t.stop()); akis = null; }
    $('foto-video').srcObject = null;
    $('foto-onizleme').hidden = true;
    $('foto-secenekler').hidden = false;
  }
  function kapat() { kameraKapat(); if ($('dlg-foto').open) $('dlg-foto').close(); }
  function ver(dosyalar) {
    const i = istek;
    kapat();
    istek = null;
    if (i && dosyalar.length) i.secildi(dosyalar);
  }
  const soyle = (yazi) => { if (istek && istek.bildir) istek.bildir(yazi, 6000); };

  /* dosya seçiciler: dokunuşla aynı anda açılmalı (iPhone) */
  function secici(id) {
    const g = $(id);
    g.value = '';
    if (id === 'foto-in') g.multiple = !!(istek && istek.coklu);
    if ($('dlg-foto').open) $('dlg-foto').close();
    g.click();
  }
  const kareAl = (video) => new Promise((tamam, hata) => {
    const t = document.createElement('canvas');
    t.width = video.videoWidth; t.height = video.videoHeight;
    if (!t.width || !t.height) { hata(new Error('kare')); return; }
    t.getContext('2d').drawImage(video, 0, 0);
    t.toBlob((b) => (b ? tamam(new File([b], 'foto.png', { type: 'image/png' })) : hata(new Error('kare'))), 'image/png');
  });
  async function webKamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { secici('foto-in'); return; }
    const bu = istek;
    try {
      const a = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1920 }, facingMode: 'environment' }, audio: false });
      if (istek !== bu || !$('dlg-foto').open) { a.getTracks().forEach((t) => t.stop()); return; }
      akis = a;
      $('foto-secenekler').hidden = true;
      $('foto-onizleme').hidden = false;
      $('foto-video').srcObject = a;
      await $('foto-video').play();
    } catch { kameraKapat(); soyle('Kamera açılamadı. Tarayıcıda kamera izni verin ya da “Dosya”yı seçin.'); }
  }
  /* bilgisayarda ekran alıntısı: tarayıcı pencere ya da ekran seçtirir; tek kare alınır, paylaşım hemen durdurulur */
  async function ekranAl() {
    const bu = istek;
    let a;
    try { a = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false }); } catch { return; }
    if ($('dlg-foto').open) $('dlg-foto').close();
    try {
      const v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.srcObject = a;
      await v.play();
      await new Promise((r) => setTimeout(r, 600)); // seçim penceresi kapansın, görüntü otursun
      const dosya = await kareAl(v);
      istek = null;
      if (bu) bu.secildi([dosya]);
    } catch { if (bu && bu.bildir) bu.bildir('Ekran görüntüsü alınamadı.', 6000); } finally { a.getTracks().forEach((t) => t.stop()); }
  }

  /** secildi(dosyalar) seçilen görselleri alır; ipucu verilirse alttaki açıklamanın yerine geçer. */
  function sec(yeni) {
    istek = yeni;
    kameraKapat();
    const telefon = dokunmatik();
    const ekranVar = !telefon && !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);
    $('foto-dosya').hidden = telefon;
    $('foto-ekran-alt').textContent = ekranVar ? 'pencere seç' : telefon ? 'arşivden' : 'dosyadan';
    $('foto-ipucu').textContent = yeni.ipucu || (telefon ? 'Ekran görüntüsü, telefonunuzdaki görüntülerden seçilir.'
      : 'İpucu: Win+Shift+S ile alan seçip bu sayfada Ctrl+V ile de yapıştırabilirsiniz.');
    $('dlg-foto').showModal();
  }
  function temizle() { istek = null; kapat(); }

  function bagla() {
    $('foto-kamera').addEventListener('click', () => { if (dokunmatik()) secici('foto-in-kamera'); else webKamera(); });
    $('foto-ekran').addEventListener('click', () => {
      if (!dokunmatik() && navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) ekranAl(); else secici('foto-in');
    });
    $('foto-dosya').addEventListener('click', () => secici('foto-in'));
    $('foto-cek').addEventListener('click', async () => {
      try { ver([await kareAl($('foto-video'))]); } catch { soyle('Görüntü alınamadı, tekrar deneyin.'); }
    });
    $('foto-vazgec').addEventListener('click', kameraKapat);
    $('dlg-foto').addEventListener('close', kameraKapat); // pencere kapanınca kamera da kapanır
    for (const id of ['foto-in', 'foto-in-kamera']) {
      $(id).addEventListener('change', () => {
        const dosyalar = [...$(id).files];
        $(id).value = '';
        ver(dosyalar);
      });
    }
  }
  bagla();

  window.AnahtarFoto = Object.freeze({ sec, temizle });
})();
