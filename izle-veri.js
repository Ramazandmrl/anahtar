/*
 * RaDe · Tüm eserler sayfasının (izle.html ve uygulamadaki ▶) içerik listesi.
 * eklenme: her eklemenin tarihi (yıl-ay-gün) ve o eklemede gelenler, en yeni ekleme başta; "Yeni eklenenler" ilk satırdır
 *          (sesli hikâye/şiir kimliği ya da video kimliği). Hiçbir listede olmayan çalışma "kalan: true" satırının tarihini alır.
 *          Kartlarda ve künyede görünen "eklendi" tarihi ile sayfadaki sıra buradan gelir.
 * videolar: sesli/video/ klasöründeki filmler. sure saniyedir; dik: telefon için dikey (9:16) film;
 *           grup: Filmler başlığı altındaki alt başlık (aynı grup adını taşıyan filmler birlikte listelenir).
 * Yeni bir çalışma eklenince en üste yeni bir satır açılır; sayfa kendiliğinden gösterir.
 */
window.RadeIzleVeri = {
  eklenme: [
    { tarih: '2026-12-21', ogeler: ['film-acik-kapi'] }, // Montaigne III.12'den İstanbul'a uyarlanan film, kendi sesimle
    {
      tarih: '2026-12-20',
      ogeler: [ // v59: on üç yeni şiir (aynı gün ikinci ekleme; "Yeni eklenenler" en üstteki satırı gösterir)
        'siir-istiklal-marsi', 'siir-guzel-havalar', 'siir-ucun-kuslar', 'siir-bingol-cobanlari', 'siir-haydar-haydar',
        'siir-ela-gozlum', 'siir-vara-vara-vardim', 'siir-benden-selam-olsun', 'siir-cenge-giderken',
        'siir-gel-gor-beni', 'siir-sol-cennetin-irmaklari', 'siir-derman-arardim', 'siir-mevla-gorelim',
      ],
    },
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
    { tarih: '2026-12-14', ogeler: ['film-eve-giden-yol-4', 'film-eve-giden-yol-5', 'film-eve-giden-yol-6', 'film-eve-giden-yol-7'] }, // Canva'da yapılan karlı park dizisi, 2026-12-21'de sayfaya eklendi
    { tarih: '2026-12-12', ogeler: ['film-emanet-1', 'film-emanet-2', 'film-emanet-3', 'film-emanet-4'] }, // Canva'da yapılan 20 klipli "Emanet" dizisi, beşer klip bir bölüm; 2026-12-21'de sayfaya eklendi
    { tarih: '2026-12-11', ogeler: [], kalan: true }, // ilk 25 sesli hikâye; hiçbir listede olmayan çalışma bu tarihi alır
    /* filmlerde tarih, filmin yapıldığı gündür */
    { tarih: '2026-11-30', ogeler: ['film-ra-katip-ve-ambar', 'film-ra-nil-tasinca', 'film-ra-gunes-tutulmasi', 'film-cehaletin-sesi', 'film-umutsuz-olanin-ati'] },
    { tarih: '2026-11-29', ogeler: ['film-hayat-hikayem'] }, // v80: Üretim Arşivi'nden; 2026-12-23'te sayfaya eklendi
    { tarih: '2026-11-28', ogeler: ['film-bir-gun', 'gunluk-2026-11-28', 'gunluk-2026-11-29', 'gunluk-2026-11-30', 'gunluk-2026-12-01', 'gunluk-2026-12-03', 'gunluk-2026-12-09', 'gunluk-2026-12-14'] }, // günlük hikâyelerin anlatımları bu gün kaydedildi
    { tarih: '2026-11-06', ogeler: ['film-sems-ile-mevlana'] },
  ],
  videolar: [
    { id: 'film-acik-kapi', baslik: 'Açık Kapı', alt: 'Montaigne, Denemeler III.12 · İstanbul · kendi sesimle', grup: 'Montaigne hikâyeleri', sure: 90, dosya: 'sesli/video/acik-kapi.mp4', kapak: 'sesli/video/acik-kapi.jpg', dik: true },
    { id: 'film-don-kisot', baslik: 'Don Kişot', alt: 'Yenilmeyi göze alan şövalye · kısa film', grup: 'Kodla çizilen filmler', sure: 140, dosya: 'sesli/video/don-kisot.mp4', kapak: 'sesli/video/don-kisot.jpg', dik: false },
    { id: 'film-muhsin-celebi', baslik: 'Muhsin Çelebi', alt: 'Pembe İncili Kaftan · dikey kısa film', grup: 'Kodla çizilen filmler', sure: 152, dosya: 'sesli/video/muhsin-celebi.mp4', kapak: 'sesli/video/muhsin-celebi.jpg', dik: true },
    { id: 'film-sems-ile-mevlana', baslik: 'Şems ile Mevlana', alt: 'Üç boyutlu kısa film', grup: 'Kodla çizilen filmler', sure: 133, dosya: 'sesli/video/sems-ile-mevlana.mp4', kapak: 'sesli/video/sems-ile-mevlana.jpg', dik: false },
    { id: 'film-eve-giden-yol-4', baslik: 'Bankta Karşılaşma', alt: 'Eve Giden Yol · 4. bölüm', grup: 'Eve Giden Yol', sure: 20, dosya: 'sesli/video/eve-giden-yol-4.mp4', kapak: 'sesli/video/eve-giden-yol-4.jpg', dik: true },
    { id: 'film-eve-giden-yol-5', baslik: 'İkinci Zarf', alt: 'Eve Giden Yol · 5. bölüm', grup: 'Eve Giden Yol', sure: 20, dosya: 'sesli/video/eve-giden-yol-5.mp4', kapak: 'sesli/video/eve-giden-yol-5.jpg', dik: true },
    { id: 'film-eve-giden-yol-6', baslik: 'Mektup', alt: 'Eve Giden Yol · 6. bölüm', grup: 'Eve Giden Yol', sure: 20, dosya: 'sesli/video/eve-giden-yol-6.mp4', kapak: 'sesli/video/eve-giden-yol-6.jpg', dik: true },
    { id: 'film-eve-giden-yol-7', baslik: 'Eve Doğru', alt: 'Eve Giden Yol · 7. bölüm', grup: 'Eve Giden Yol', sure: 22, dosya: 'sesli/video/eve-giden-yol-7.mp4', kapak: 'sesli/video/eve-giden-yol-7.jpg', dik: true },
    { id: 'film-emanet-1', baslik: 'Vapurdaki Cüzdan', alt: 'Emanet · 1. bölüm', grup: 'Emanet', sure: 74, dosya: 'sesli/video/emanet-1.mp4', kapak: 'sesli/video/emanet-1.jpg', dik: true },
    { id: 'film-emanet-2', baslik: 'İlk Hayır', alt: 'Emanet · 2. bölüm', grup: 'Emanet', sure: 74, dosya: 'sesli/video/emanet-2.mp4', kapak: 'sesli/video/emanet-2.jpg', dik: true },
    { id: 'film-emanet-3', baslik: 'Emanet Sahibine', alt: 'Emanet · 3. bölüm', grup: 'Emanet', sure: 74, dosya: 'sesli/video/emanet-3.mp4', kapak: 'sesli/video/emanet-3.jpg', dik: true },
    { id: 'film-emanet-4', baslik: 'Vapurda Çay', alt: 'Emanet · 4. bölüm', grup: 'Emanet', sure: 74, dosya: 'sesli/video/emanet-4.mp4', kapak: 'sesli/video/emanet-4.jpg', dik: true },
    { id: 'film-ra-katip-ve-ambar', baslik: 'Kâtip ve Ambar', alt: 'Ra · 1. bölüm', grup: 'Ra dizisi', sure: 45, dosya: 'sesli/video/ra-katip-ve-ambar.mp4', kapak: 'sesli/video/ra-katip-ve-ambar.jpg', dik: true },
    { id: 'film-ra-nil-tasinca', baslik: 'Nil Taşınca', alt: 'Ra · 2. bölüm', grup: 'Ra dizisi', sure: 45, dosya: 'sesli/video/ra-nil-tasinca.mp4', kapak: 'sesli/video/ra-nil-tasinca.jpg', dik: true },
    { id: 'film-ra-gunes-tutulmasi', baslik: 'Güneş Tutulması', alt: 'Ra · 4. bölüm', grup: 'Ra dizisi', sure: 75, dosya: 'sesli/video/ra-gunes-tutulmasi.mp4', kapak: 'sesli/video/ra-gunes-tutulmasi.jpg', dik: true },
    { id: 'film-cehaletin-sesi', baslik: 'Cehaletin Sesi', alt: 'Dikey kısa film', grup: 'Dikey kısa filmler', sure: 80, dosya: 'sesli/video/cehaletin-sesi.mp4', kapak: 'sesli/video/cehaletin-sesi.jpg', dik: true },
    { id: 'film-hayat-hikayem', baslik: 'Hayat Hikâyem', alt: 'Bir köyden çıkıp bir aileyi büyüten bir adamın hikâyesi', grup: 'Dikey kısa filmler', sure: 90, dosya: 'sesli/video/hayat-hikayem.mp4', kapak: 'sesli/video/hayat-hikayem.jpg', dik: true },
    { id: 'film-bir-gun', baslik: 'Bir Gün', alt: 'Sabahtan gece yarısına · dikey kısa film', grup: 'Dikey kısa filmler', sure: 83, dosya: 'sesli/video/bir-gun.mp4', kapak: 'sesli/video/bir-gun.jpg', dik: true },
    { id: 'film-umutsuz-olanin-ati', baslik: 'Umutsuz Olanın Atı Bile Koşmaz', alt: 'Dikey kısa film', grup: 'Dikey kısa filmler', sure: 85, dosya: 'sesli/video/umutsuz-olanin-ati.mp4', kapak: 'sesli/video/umutsuz-olanin-ati.jpg', dik: true },
  ],
};
