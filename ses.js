/* Hikâye anlatımı: anlatıcı Ramazan (ses ElevenLabs ile üretildi). Her kayıt bir günün tamamıdır;
   bas ve son, beş bölümün kayıttaki başlangıç ve bitiş saniyeleridir. baslik uyuşmazsa ses çalınmaz. */
window.AnahtarSesler = Object.freeze({
  anlatici: 'Ramazan',
  gunler: {
    '2026-11-28': { baslik: 'Mutfakta Güz Rüzgârı', bas: [0, 15.35, 19.65, 25.95, 30.65], son: [15.11, 19.41, 25.87, 30.45, 41.68] },
    '2026-11-29': { baslik: 'Köyde Toprak Kokusu', bas: [0, 14.73, 19.07, 26.45, 29.97], son: [14.57, 18.95, 26.31, 29.77, 40.8] },
    '2026-11-30': { baslik: 'Çarşıda Hüzünlü Çınar', bas: [0, 15.79, 19.29, 27.61, 31.37], son: [15.53, 19.09, 27.43, 31.21, 40.8] },
    '2026-12-01': { baslik: 'Kütüphanede Kar Tanesi', bas: [0, 15.83, 19.51, 25.33, 29.35], son: [15.53, 19.31, 25.21, 29.17, 41.52] },
    '2026-12-03': { baslik: 'Vapurda Buğulu Camlar', bas: [0, 15.37, 19.47, 26.15, 29.51], son: [15.23, 19.47, 25.99, 29.35, 39.2] },
    '2026-12-09': { baslik: 'Evde Çam Kokusu', bas: [0, 16.75, 19.81, 27.15, 31.21], son: [16.59, 19.59, 26.99, 31.07, 42.24] },
    '2026-12-14': { baslik: 'Çarşıda Ayaz Nöbeti', bas: [0, 14.83, 19.23, 27.19, 30.59], son: [14.73, 19.11, 26.95, 30.37, 41.36] },
  },
});
