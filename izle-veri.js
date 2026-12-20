/*
 * RaDe · Tüm eserler sayfasının (izle.html ve uygulamadaki ▶) içerik listesi.
 * eklenme: her eklemenin tarihi (yıl-ay-gün) ve o gün eklenenler, en yeni ekleme başta
 *          (sesli hikâye/şiir kimliği ya da video kimliği). Hiçbir listede olmayan çalışma son satırdaki (en eski) tarihi alır.
 *          Kartlarda ve künyede görünen "eklendi" tarihi ile sayfadaki sıra buradan gelir.
 * videolar: sesli/video/ klasöründeki kısa filmler. sure saniyedir; dik: telefon için dikey (9:16) film.
 * Yeni bir çalışma eklenince en üste yeni bir satır açılır; sayfa kendiliğinden gösterir.
 */
window.RadeIzleVeri = {
  eklenme: [
    {
      tarih: '2026-12-20',
      ogeler: [
        'film-don-kisot', 'film-muhsin-celebi',
        'siir-istanbulu-dinliyorum',
        'edmond-dantes', 'don-kisot', 'sydney-carton', 'jane-eyre', 'muhsin-celebi',
        'siir-askin-aldi-benden-beni', 'siir-elif', 'siir-otme-bulbul', 'siir-avsar-elleri',
        'siir-beni-candan-usandirdi', 'siir-canakkale-sehitlerine', 'siir-merdiven',
      ],
    },
    { tarih: '2026-12-11', ogeler: [] }, // ilk 25 sesli hikâye
  ],
  videolar: [
    { id: 'film-don-kisot', baslik: 'Don Kişot', alt: 'Yenilmeyi göze alan şövalye · kısa film', sure: 140, dosya: 'sesli/video/don-kisot.mp4', kapak: 'sesli/video/don-kisot.jpg', dik: false },
    { id: 'film-muhsin-celebi', baslik: 'Muhsin Çelebi', alt: 'Pembe İncili Kaftan · dikey kısa film', sure: 152, dosya: 'sesli/video/muhsin-celebi.mp4', kapak: 'sesli/video/muhsin-celebi.jpg', dik: true },
  ],
};
