/*
 * RaDe · Tüm eserler sayfasının (izle.html ve uygulamadaki ▶) içerik listesi.
 * yeni: en son eklenenler, en yeni başta (sesli hikâye/şiir kimliği ya da video kimliği).
 * videolar: sesli/video/ klasöründeki kısa filmler. sure saniyedir; dik: telefon için dikey (9:16) film.
 * Yeni bir çalışma eklenince bu dosya güncellenir; sayfa kendiliğinden gösterir.
 */
window.RadeIzleVeri = {
  guncel: '20.12.2026',
  yeni: [
    'film-don-kisot', 'film-muhsin-celebi',
    'siir-istanbulu-dinliyorum',
    'edmond-dantes', 'don-kisot', 'sydney-carton', 'jane-eyre', 'muhsin-celebi',
    'siir-askin-aldi-benden-beni', 'siir-elif', 'siir-otme-bulbul', 'siir-avsar-elleri', 'siir-benden-selam-olsun',
    'siir-beni-candan-usandirdi', 'siir-canakkale-sehitlerine', 'siir-merdiven', 'siir-gel-gor-beni', 'siir-vara-vara-vardim',
  ],
  videolar: [
    { id: 'film-don-kisot', baslik: 'Don Kişot', alt: 'Yenilmeyi göze alan şövalye · kısa film', sure: 140, dosya: 'sesli/video/don-kisot.mp4', kapak: 'sesli/video/don-kisot.jpg', dik: false },
    { id: 'film-muhsin-celebi', baslik: 'Muhsin Çelebi', alt: 'Pembe İncili Kaftan · dikey kısa film', sure: 152, dosya: 'sesli/video/muhsin-celebi.mp4', kapak: 'sesli/video/muhsin-celebi.jpg', dik: true },
  ],
};
