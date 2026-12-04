/*
 * Anahtar · Günlükler
 * Yılın her gününe bir hikâye: o günün haftanın hangi günü olduğuna, tatillere, bayramlara, törenlere,
 * yolculuklara ve mevsime göre beş bölümlük bir gün. Aynı yıl her açılışta aynı hikâyeler üretilir.
 */
'use strict';
window.AnahtarGunluk = (() => {
  const T = () => window.AnahtarBolumler.T;
  const pad = (n) => String(n).padStart(2, '0');
  const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const seasonOf = (d) => { const m = d.getMonth(); return m === 11 || m <= 1 ? 'kis' : m <= 4 ? 'ilkbahar' : m <= 7 ? 'yaz' : 'sonbahar'; };
  const GUN = ['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'];
  const upperFirst = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
  const INDOOR = ['ev', 'mutfak', 'ofis', 'toplanti', 'tren', 'kutuphane'];

  /* Tohumlu rastgelelik: aynı yıl, aynı hikâyeler */
  const seeded = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* Dinî bayramlar (açılış takvimiyle aynı): [ay, gün, gün sayısı] */
  const BAYRAM = { 2025: { r: [3, 30, 3], k: [6, 6, 4] }, 2026: { r: [3, 20, 3], k: [5, 27, 4] }, 2027: { r: [3, 9, 3], k: [5, 16, 4] } };

  /* ====================================================================== BÖLÜM HAVUZLARI */
  const POOL = {
    is_sabah: ['sb_kahvalti', 'sb_pencere', 'sb_anne', 'sb_yuruyus', 'sb_hazirlik', 'sb_saksi', 'sb_kar', 'sb_kus', 'sb_defter', 'sb_siir', 'sb_simit', 'sb_deniz'],
    yol: ['yl_vapur', 'yl_sahil', 'yl_tren', 'yl_carsi', 'yl_park', 'yl_durak', 'yl_tramvay', 'yl_yagmur', 'yl_kar', 'yl_komsu', 'yl_kopru', 'yl_yaprak'],
    is: ['is_dosya', 'is_toplanti', 'is_sunum', 'is_stajyer', 'is_saha', 'is_evden', 'is_seminer', 'is_seyahat', 'is_arsiv', 'is_gorusme', 'is_ekip', 'is_telefon'],
    ogle: ['og_cay', 'og_simit', 'og_balikci', 'og_sahaf', 'og_muzik', 'og_kestane', 'og_dondurma', 'og_cicek', 'og_park', 'og_kutuphane', 'og_yagmur'],
    is_aksam: ['ak_gunbatimi', 'ak_sofra', 'ak_ney', 'ak_kitap', 'ak_arkadas', 'ak_yildiz', 'ak_savasci', 'ak_kurt', 'ak_soba', 'ak_mahalle', 'ak_anne_telefon', 'ak_yagmur', 'ak_pencere', 'ak_pazar_donusu', 'ak_atesbocegi'],
    ct_sabah: ['ct_uyanis', 'ct_firin', 'ct_sofra', 'sb_saksi', 'sb_yuruyus', 'sb_pencere', 'sb_kar', 'sb_kus', 'sb_siir', 'sb_deniz'],
    ev: ['ev_cam', 'ev_camasir', 'ev_supurge', 'ev_yemek', 'ev_hamur', 'ev_utu', 'ev_tamir', 'ev_boya', 'ev_sulama', 'ev_fidan', 'ev_yaprak', 'ev_karkureme', 'ev_kitaplik'],
    carsi: ['mk_pazar', 'mk_manav', 'mk_cicek', 'og_sahaf', 'ct_firin', 'og_kestane', 'og_cicek', 'yl_carsi'],
    ct_ogleden: ['sc_komsu', 'sc_tavla', 'sc_tavla_ev', 'sc_resim', 'sc_top', 'sc_ucurtma', 'og_muzik', 'gz_muze'],
    ct_aksam: ['ak_sofra', 'ak_ney', 'ak_kitap', 'ak_arkadas', 'ak_kurt', 'ak_soba', 'ak_anne_telefon', 'ak_pencere', 'ak_atesbocegi', 'ak_yildiz', 'ak_gunbatimi', 'ak_yagmur'],
    pz_sabah: ['gz_hazirlik', 'ct_sofra', 'sb_yuruyus', 'sb_kahvalti', 'sb_pencere', 'sb_kar'],
    pz_yol: ['gz_vapur', 'gz_tren', 'gz_sahilyolu', 'gz_koyyolu', 'yl_vapur', 'yl_park', 'yl_yagmur', 'yl_kar'],
    gezi: ['gz_orman', 'gz_gol', 'gz_koy', 'gz_yayla', 'gz_antik', 'gz_plaj', 'gz_muze', 'gz_sahil_bank', 'gz_kar_dag', 'gz_kartopu', 'gz_cicek', 'gz_bag', 'gz_kutuphane', 'gz_yagmur_orman'],
    karsilasma: ['kr_savasci', 'kr_coban', 'kr_ninedede', 'kr_tilki', 'kr_leylek', 'kr_muzisyen', 'kr_balikci', 'sc_resim', 'sc_ucurtma', 'og_sahaf', 'og_muzik', 'sc_top', 'sc_komsu', 'sc_tavla_ev'],
    pz_aksam: ['ay_kamp', 'ay_ufka', 'ay_tren_donus', 'ay_vapur_donus', 'ak_savasci', 'ak_ney', 'ak_sofra', 'ak_kitap', 'ak_yildiz', 'ak_yagmur'],
  };
  const REGULAR = {
    is: { pools: ['is_sabah', 'yol', 'is', 'ogle', 'is_aksam'], slots: ['Sabah', 'Yol', 'İş', 'Öğle', 'Akşam'], hours: [7, 8, 10, 12, 19] },
    ev: { pools: ['ct_sabah', 'ev', 'carsi', 'ct_ogleden', 'ct_aksam'], slots: ['Sabah', 'Ev işi', 'Çarşı', 'İkindi', 'Akşam'], hours: [9, 11, 13, 15, 20] },
    gezi: { pools: ['pz_sabah', 'pz_yol', 'gezi', 'karsilasma', 'pz_aksam'], slots: ['Sabah', 'Yolculuk', 'Gezi', 'Karşılaşma', 'Akşam'], hours: [9, 10, 12, 15, 19] },
  };
  const FIVE_H = [8, 10, 13, 16, 20];
  const TOREN = ['Hazırlık', 'Yol', 'Meydan', 'Sonrası', 'Akşam'];
  /* özel günlerde bölüm adı saatten gelir; aynı ad iki kez kullanılmaz */
  const nameOfHour = (h, i, used) => {
    const list = h <= 10 ? (i === 0 ? ['Sabah'] : ['Kuşluk', 'Öğleye Doğru']) : h <= 13 ? ['Öğle', 'Öğleden Sonra'] : h <= 17 ? ['İkindi', 'Akşamüstü'] : h <= 20 ? ['Akşam', 'Gece'] : ['Gece', 'Geç Vakit'];
    const name = list.find((x) => !used.includes(x)) || list[list.length - 1];
    used.push(name);
    return name;
  };

  /* ====================================================================== ÖZEL GÜNLER (haftaiçi / haftasonu planı) */
  const ozel = (ad, baslik, tur, simge, plan, o = {}) => ({ ad, baslik, tur, simge, plan, ...o });
  const OZEL = {
    '01-01': () => ozel('Yılbaşı', 'Yeni Yılın İlk Sayfası', 'ozel', 'yildiz', ['yb_sabah', 'sb_kar', 'ct_sofra', 'yb_defter', 'ak_sofra'], { weather: 'kar' }),
    '03-08': (w) => ozel('Dünya Kadınlar Günü', 'Emeğe Bir Demet Çiçek', 'ozel', 'lale', w ? ['sb_anne', 'mk_cicek', 'an_cicek', 'gz_sahilyolu', 'gz_sahil_bank'] : ['sb_anne', 'yl_tramvay', 'km_cicek', 'mk_cicek', 'ak_arkadas']),
    '03-18': () => ozel('Çanakkale Zaferi ve Şehitleri Anma', 'Çanakkale’ye Saygı', 'anma', 'anma', ['sb_pencere', 'yl_park', 'tr_18mart', 'tr_anma_sessiz', 'ak_pencere'], { weather: 'bulut', slots: ['Sabah', 'Yol', 'Anma', 'Okuma', 'Gece'] }),
    '03-21': (w) => ozel('Nevruz', 'Nevruz Ateşinde Bahar', 'ozel', 'ates', w ? ['ct_uyanis', 'ev_fidan', 'gz_koyyolu', 'sc_ucurtma', 'nv_ates'] : ['sb_pencere', 'yl_park', 'is_ekip', 'og_cicek', 'nv_ates']),
    '04-23': () => ozel('Ulusal Egemenlik ve Çocuk Bayramı', 'Göğe Çocuk Sesi: 23 Nisan', 'toren', 'bayrak', ['tr_hazirlik', 'tr_yol', 'tr_23nisan', 'tr_sonrasi', 'tr_aksam'], { slots: TOREN }),
    '05-01': () => ozel('Emek ve Dayanışma Günü', 'Emeğe Selam Sofrası', 'ozel', 'koy', ['ct_uyanis', 'gz_koyyolu', 'mayis_emek', 'sc_tavla', 'ak_sofra']),
    '05-06': (w) => ozel('Hıdırellez', 'Gül Dibinde Bir Dilek', 'ozel', 'lale', w ? ['sb_saksi', 'gz_koyyolu', 'gz_gol', 'hd_dilek', 'hd_ates'] : ['sb_saksi', 'yl_vapur', 'is_dosya', 'hd_dilek', 'hd_ates']),
    '05-19': () => ozel('Atatürk’ü Anma, Gençlik ve Spor Bayramı', 'Gençliğin Sabahı: 19 Mayıs', 'toren', 'bayrak', ['tr_hazirlik', 'tr_yol', 'tr_19mayis', 'tr_sonrasi', 'tr_aksam'], { slots: TOREN }),
    '06-21': () => ozel('En Uzun Gün', 'Güneşin En Uzun Günü', 'ozel', 'sahil', ['sb_yuruyus', 'gz_sahilyolu', 'gz_plaj', 'gn_uzun', 'ak_atesbocegi']),
    '07-15': () => ozel('Demokrasi ve Millî Birlik Günü', 'Birliğin Akşamı: 15 Temmuz', 'anma', 'bayrak', ['ct_uyanis', 'gz_sahilyolu', 'tr_anma_sessiz', 'tr_15temmuz', 'ak_pencere'], { slots: ['Sabah', 'Sahil', 'Okuma', 'Meydan', 'Gece'] }),
    '08-30': () => ozel('Zafer Bayramı', 'Zaferin Gururu: 30 Ağustos', 'toren', 'bayrak', ['tr_hazirlik', 'tr_yol', 'tr_30agustos', 'tr_sonrasi', 'tr_aksam'], { slots: TOREN }),
    '09-23': (w) => ozel('Güz Ekinoksu', 'Gece ile Gündüz El Sıkışınca', 'ozel', 'park', w ? ['ct_uyanis', 'gz_koyyolu', 'gz_bag', 'sc_resim', 'ek_gunes'] : ['sb_yuruyus', 'yl_park', 'is_dosya', 'gz_bag', 'ek_gunes']),
    '10-28': (w) => ozel('Cumhuriyet Bayramı arifesi', 'Bayrak Hazırlığı Günü', 'ozel', 'bayrak', w ? ['ct_uyanis', 'ev_cam', 'mk_cicek', 'sc_komsu', 'tr_aksam'] : ['sb_hazirlik', 'yl_carsi', 'is_ekip', 'mk_cicek', 'tr_aksam']),
    '10-29': () => ozel('Cumhuriyet Bayramı', 'Cumhuriyet Işığı: 29 Ekim', 'toren', 'bayrak', ['tr_hazirlik', 'tr_yol', 'tr_29ekim', 'tr_sonrasi', 'tr_aksam'], { slots: TOREN }),
    '11-10': (w) => ozel('Atatürk’ü Anma Günü', 'Dokuzu Beş Geçe', 'anma', 'anma', w ? ['sb_pencere', 'tr_10kasim', 'tr_anma_sessiz', 'sc_komsu', 'ak_pencere'] : ['sb_pencere', 'tr_10kasim', 'is_arsiv', 'tr_anma_sessiz', 'ak_pencere'], { weather: 'bulut', slots: w ? ['Sabah', 'Anma', 'Okuma', 'Ziyaret', 'Gece'] : ['Sabah', 'Anma', 'İş', 'Okuma', 'Gece'] }),
    '11-24': (w) => ozel('Öğretmenler Günü', 'Öğretmenime Bir Demet', 'ozel', 'elma', w ? ['ct_uyanis', 'mk_cicek', 'og_ogretmen', 'kr_ninedede', 'ak_kitap'] : ['sb_hazirlik', 'yl_tramvay', 'is_stajyer', 'og_ogretmen', 'ak_arkadas']),
    '12-21': (w) => ozel('Şeb-i Yelda', 'En Uzun Gecenin Masalı', 'ozel', 'nar', w ? ['ct_uyanis', 'ev_yemek', 'ye_carsi', 'sc_komsu', 'ye_gece'] : ['sb_kahvalti', 'yl_carsi', 'is_dosya', 'ye_carsi', 'ye_gece'], { weather: 'kar' }),
    '12-31': (w) => ozel('Yılın Son Günü', 'Yılın Son Yaprağı', 'ozel', 'yildiz', w ? ['ct_uyanis', 'ev_cam', 'yb_alisveris', 'ak_sofra', 'yb_gece'] : ['sb_pencere', 'is_ekip', 'yb_alisveris', 'ak_sofra', 'yb_gece'], { weather: 'kar' }),
  };
  const ANNE = ozel('Anneler Günü', 'Annemin Gülüşü', 'ozel', 'kalp', ['an_kahvalti', 'an_cicek', 'gz_gol', 'an_yuruyus', 'ak_sofra'], { ark: 'anne' });
  const BABA = ozel('Babalar Günü', 'Babamla Bir Pazar', 'ozel', 'kalp', ['ct_sofra', 'bb_balik', 'gz_sahilyolu', 'bb_sohbet', 'ak_sofra'], { ark: 'baba' });

  /* Dinî bayramlar: arife ve günleri */
  const BAYRAM_PLAN = {
    arife: ['by_temizlik', 'ev_cam', 'by_baklava', 'by_carsi', 'by_arife_aksam'],
    r1: ['by_sabah', 'by_elopme', 'by_seker', 'by_sofra', 'by_aksam'],
    k1: ['by_sabah', 'by_elopme', 'by_paylasma', 'by_sofra', 'by_aksam'],
    g2: ['ct_sofra', 'by_koy', 'kr_ninedede', 'gz_koy', 'ak_sofra'],
    g3: ['ct_uyanis', 'sc_komsu', 'by_paylasma', 'gz_gol', 'ak_arkadas'],
    g4: ['ct_firin', 'gz_sahilyolu', 'gz_sahil_bank', 'sc_ucurtma', 'ay_ufka'],
  };
  const BAYRAM_AD = { r: 'Ramazan', k: 'Kurban' };
  const BAYRAM_BASLIK = {
    arife: (b) => `${BAYRAM_AD[b]} Arifesinde Tatlı Telaş`,
    1: (b) => `${BAYRAM_AD[b]} Bayramı Sabahı`,
    2: (b) => (b === 'r' ? 'Bayramda Köy Yolu' : 'Kurban Bayramında Köy Ziyareti'),
    3: (b) => (b === 'r' ? 'Bayramda Dost Kapıları' : 'Paylaşmanın Sofrası'),
    4: () => 'Bayramın Son Akşamı',
  };

  /* Yolculuk günleri */
  const YAZ = [
    ['Raylarda Deniz Hayali', ['sy_hazirlik', 'gz_tren', 'sy_varis', 'og_dondurma', 'ay_ufka'], 'tren'],
    ['Tatilde İlk Deniz', ['sy_pencere_deniz', 'gz_plaj', 'og_balikci', 'gz_sahil_bank', 'ak_gunbatimi'], 'plaj'],
    ['Antik Kente Yolculuk', ['ct_firin', 'gz_koyyolu', 'gz_antik', 'kr_muzisyen', 'ak_arkadas'], 'antik'],
    ['Köyde Bir Yaz Günü', ['sb_saksi', 'gz_koy', 'kr_leylek', 'kr_ninedede', 'ak_atesbocegi'], 'koy'],
    ['Ormanla Göl Arasında', ['sb_yuruyus', 'gz_orman', 'gz_gol', 'kr_tilki', 'ay_kamp'], 'orman'],
    ['Deniz Üstünde Veda', ['sy_pencere_deniz', 'gz_vapur', 'mk_manav', 'kr_balikci', 'ay_vapur_donus'], 'vapur'],
    ['Eve Dönüş Yolu', ['gz_hazirlik', 'gz_tren', 'sc_komsu', 'ak_sofra', 'ak_pencere'], 'ev'],
  ];
  const WEEKEND = {
    kapadokya: [['Kapadokya’ya Doğru', ['gz_hazirlik', 'gz_tren', 'kp_yuruyus', 'kp_comlek', 'kp_gunbatimi'], 'balon'], ['Balonlarla Uyanmak', ['kp_balon', 'kp_yuruyus', 'kp_at', 'og_cicek', 'ay_tren_donus'], 'balon']],
    dag: [['Karlı Dağın Daveti', ['gz_hazirlik', 'gz_tren', 'gz_kar_dag', 'gz_kartopu', 'ay_kamp'], 'dag'], ['Dağda Pazar Sabahı', ['sb_kar', 'gz_kar_dag', 'kr_savasci', 'ak_soba', 'ay_tren_donus'], 'kar']],
    orman: [['Güz Ormanında Konaklama', ['gz_hazirlik', 'gz_koyyolu', 'gz_orman', 'kr_tilki', 'ay_kamp'], 'orman'], ['Son Yaprakların İzinde', ['sb_yuruyus', 'gz_orman', 'kr_coban', 'sc_resim', 'ay_tren_donus'], 'orman']],
  };

  /* ====================================================================== BAŞLIK, GİRİŞ, KAPANIŞ */
  const LOC = { park: 'Parkta', sahil: 'Sahilde', vapur: 'Vapurda', ev: 'Evde', mutfak: 'Mutfakta', ofis: 'Ofiste', toplanti: 'Toplantıda', orman: 'Ormanda', koy: 'Köyde', dag: 'Dağda', carsi: 'Çarşıda', meydan: 'Meydanda', tren: 'Trende', plaj: 'Plajda', gol: 'Göl Kıyısında', antik: 'Antik Kentte', kapadokya: 'Kapadokya’da', kutuphane: 'Kütüphanede', bahce: 'Bahçede' };
  /* [imge, koşul]  koşul: 'kar' | 'yagmur' | 'sis' | 'kuru' */
  const TITLES = {
    ilkbahar: ['Erik Çiçekleri', 'Kırlangıç Selamı', 'Taze Çimen', ['Yağmur Kokusu', 'yagmur'], 'Mor Salkım', 'Leylak Rüzgârı', 'Uyanan Dallar', 'Papatya Falı', 'Erguvan Rengi', 'Badem Dalı', 'Gelincik Düşü', 'Arı Vızıltısı', 'Serin Sabah', 'Dere Şırıltısı', 'Tomurcuk Sözü', 'Mavi Pencere', 'Yeşil Mektup', 'Güvercin Kanadı', 'Fidan Umudu', 'Bahar Telaşı', 'Çiğ Damlası', 'Kiraz Düşü', 'Zambak Sabrı', 'Kelebek Adımı', 'Ihlamur Müjdesi', ['Ebemkuşağı', 'yagmur'], 'Rüzgârın Şarkısı', 'Yeni Yaprak', 'Toprak Nefesi', 'Sümbül Kokusu', 'Sabah Türküsü', 'Ceviz Gölgesi', 'Menekşe Saati', 'Leylek Müjdesi', 'Lale Zamanı', 'Defne Yaprağı', 'Bahar Sözü', 'Bahar Defteri', 'Serçe Şenliği', 'Çiçekli Dal', 'İlk Güneş', 'Pembe Sabah', 'Yeşil Türkü', 'Bahar Postası'],
    yaz: ['Karpuz Gölgesi', 'İncir Kokusu', 'Süzme Bal Güneşi', 'Deniz Tuzu', 'Ihlamur Esintisi', 'Begonvil Rengi', 'Cırcır Böceği', 'Yakamoz', 'Serin Avlu', 'Limonata Sabrı', 'Kumdan Kale', 'Uzun Akşam', 'Yıldız Yağmuru', 'Lavanta Yolu', 'Hasır Şapka', 'Mavi Ufuk', 'Dondurma Neşesi', 'Ayçiçeği Sözü', 'Kayısı Dalı', 'Meltem Sözü', 'Gölge Sohbeti', 'Zeytin Dalı', 'Sardunya Balkonu', 'Kiraz Küpe', 'Tuzlu Rüzgâr', 'Akşam Sefası', 'Altın Başak', 'Vişne Şerbeti', 'Fesleğen Kokusu', 'Salkım Üzüm', 'Yaz Masalı', 'Turuncu Gün Batımı', 'Serin Pınar', 'Gece Mehtabı', 'Beyaz Yelken', 'Güneş Mektubu', 'Şeftali Kokusu', 'Maviye Davet', 'Yaz Türküsü', 'Gümüş Dalga', 'Yasemin Gecesi', 'Dalga Sesi', 'Sıcak Taşlar', 'Yaz Postası', 'Nane Serinliği', 'Mehtap Yolu'],
    sonbahar: ['Altın Yapraklar', 'Ayva Kokusu', ['Yağmur Mektubu', 'yagmur'], 'Göçmen Kuşlar', 'Nar Tanesi', 'Kestane Dumanı', 'Bakır Rengi Akşam', 'Rüzgârın Türküsü', 'Ceviz Kabuğu', 'Sararan Mektuplar', 'İlk Atkı', ['Sisli Sabah', 'sis'], 'Üzüm Bağı', 'Hüzünlü Çınar', 'Sarı Lamba', ['Islak Kaldırım', 'yagmur'], ['Güz Güneşi', 'kuru'], 'Mantar Şapkası', 'Bağbozumu', 'Tarçınlı Çay', 'Kuru Dallar', 'Yaprak Hışırtısı', 'Turna Selamı', 'Kızıl Ufuk', 'İncir Sonu', 'Yün Hırka', 'Cumbalı Pencere', 'Toprak Kokusu', 'Uzayan Gölgeler', 'Kahve Molası', 'Sonbahar Sonatı', 'Dökülen Satırlar', 'Küçük Ateş', 'Elma Bahçesi', 'Solgun Gül', 'Balkabağı Saati', 'Güz Postası', 'Çınar Gölgesi', 'Son Güller', 'Güz Rüzgârı', 'Sarı Mektup', 'Ihlamur Sonu', ['Damla Sesi', 'yagmur'], 'Kehribar Akşam'],
    kis: [['Kar Sessizliği', 'kar'], 'Kestane Sıcağı', 'Buğulu Camlar', 'Yün Atkı', 'Sahlep Kokusu', 'Kardelen Haberi', 'Soba Çıtırtısı', 'Mandalina Kabuğu', ['Beyaz Sayfa', 'kar'], ['Buz Çiçekleri', 'kar'], 'Uzun Gece', 'Ayaz Nöbeti', ['Kar Tanesi', 'kar'], 'Mum Işığı', 'Boza Akşamı', ['Tipi Türküsü', 'kar'], 'Ihlamur Buharı', 'Kuru İncir', 'Gümüş Sabah', 'Yıldız Ayazı', 'Sıcak Ekmek', 'Fener Işığı', 'Çam Kokusu', 'Serçe Telaşı', 'Örgü Eldiven', 'Kızarmış Yanaklar', 'Sessiz Sokak', 'Nar Sofrası', ['Ak Dağlar', 'kar'], ['Karlı Pencere', 'kar'], 'Cemre Bekleyişi', 'Salep Köpüğü', 'Gece Masalı', 'Kış Güneşi', 'Kuru Ayaz', 'İlk Cemre', 'Portakal Işığı', 'Kış Postası', 'Tarçın Dumanı', 'Sıcak Çorba', 'Uzak Bozacı', 'Gri Sabah', 'Lodos Haberi', 'Kandil Gecesi'],
  };
  /* günün görüntüsüne eklenen mevsim cümleleri: [cümle, koşul, zaman('s' sabah, 'a' akşam)] */
  const IMAGES = {
    ilkbahar: [['Erik dalları geceden beri beyaz gelinlik giymişti.'], ['Havada ıslak toprak kokusu yeni yazılmış bir mektup gibiydi.'], ['Kırlangıçlar göğe mavi harflerle imza atıyordu.', 'kuru'], ['Her tomurcuk tutulmuş bir söz gibi açılıyordu.'], ['Rüzgâr leylakları usulca uyandırıyordu.'], ['Sabahın serinliği bir bardak soğuk su kadar berraktı.', null, 's'], ['Erguvanlar şehrin yanaklarını pembeye boyamıştı.'], ['Çimenler kışın unuttuğu rengi geri istiyordu.'], ['Pencere pervazındaki serçe baharı müjdeliyordu.'], ['Gelincikler tarlaya düşmüş küçük bayraklar gibiydi.', 'kuru'], ['Yağmur toprağa ninni söyler gibi inceden yağıyordu.', 'yagmur'], ['Dallar uzun bir uykudan gerinerek kalkıyordu.', null, 's'], ['Papatyalar yol kenarında sessizce gülümsüyordu.'], ['Gökyüzü yıkanıp asılmış bir çarşaf kadar temizdi.', 'kuru'], ['Ihlamurlar yaza dair fısıltılar biriktiriyordu.'], ['Arılar günün ilk türküsünü mırıldanıyordu.', 'kuru', 's'], ['Leylekler damlara yaz müjdesi konduruyordu.'], ['Badem çiçekleri avuca düşen hafif karlar gibiydi.'], ['Dere kışın biriktirdiği hikâyeleri anlatıyordu.'], ['Hava insanın içine yeni bir sayfa açıyordu.'], ['Akşam leylak kokusunu mektup gibi kapılara bırakıyordu.', null, 'a'], ['Şehir yeşile boyanmış bir deftere dönmüştü.'], ['Toprak yağmurdan sonra derin bir nefes alıyordu.', 'yagmur'], ['Güneş taze yaprakların arasından göz kırpıyordu.', 'kuru']],
    yaz: [['Güneş süzme bal gibi sokaklara akıyordu.', 'kuru', 's'], ['Cırcır böcekleri sıcağa makamla eşlik ediyordu.', 'kuru'], ['Fesleğen kokusu pencerelerden dışarı taşıyordu.'], ['Meltem alınlara serin bir el gibi dokunuyordu.'], ['Begonviller duvarlara mor bir şiir yazmıştı.'], ['Deniz binlerce gümüş pulla göz kırpıyordu.', 'kuru'], ['Gölgeler en kıymetli hazine gibi aranıyordu.', 'kuru'], ['İncir yaprakları avluya serin bir koku bırakıyordu.'], ['Gök öyle maviydi ki sanki yeni boyanmıştı.', 'kuru'], ['Karpuz sergileri yazın en neşeli bayraklarıydı.'], ['Sardunyalar balkonlarda kırmızı kandiller gibiydi.'], ['Kayısılar dallarda küçük güneşler gibi parlıyordu.'], ['Uzaktan bir dondurmacı çıngırağı duyuluyordu.'], ['Geceler kısaydı ama yıldızlar cömertti.', 'kuru', 'a'], ['Başaklar rüzgârda altın bir deniz gibi dalgalanıyordu.'], ['Lavantalar yolu mor bir kokuyla çiziyordu.'], ['Taş sokaklar gündüzün sıcağını geri veriyordu.', null, 'a'], ['Bir bardak limonata küçük bir bayram gibiydi.'], ['Martılar bile sıcakta ağır ağır süzülüyordu.'], ['Akşam sefaları gün batarken gözlerini açıyordu.', null, 'a'], ['Sabah serinliği günün en tatlı armağanıydı.', null, 's'], ['Yasemin kokusu gecenin kapısını araladı.', null, 'a'], ['Bahçedeki hortum küçük bir gökkuşağı yaptı.', 'kuru'], ['Bulutlar gökyüzüne serin birer yelpaze oldu.']],
    sonbahar: [['Yapraklar adresine ulaşamayan mektuplar gibi savruluyordu.'], ['Ayva kokusu pencerelerden sokağa taşıyordu.'], ['Güz güneşi yorgun ama cömert bir dost gibiydi.', 'kuru'], ['Çınarlar altın paralarını kaldırımlara serpiyordu.'], ['Göçmen kuşlar göğe uzun bir veda cümlesi çiziyordu.'], ['Sis şehrin köşelerini usulca siliyordu.', 'sis'], ['Rüzgâr atkının ucundan tutup bir şeyler fısıldıyordu.'], ['Islak kaldırımlar lambaları ayna gibi çoğaltıyordu.', 'yagmur', 'a'], ['Narlar dallarda kıpkırmızı sandıklar gibi bekliyordu.'], ['Yaprak hışırtısı her adıma bir alkış gibiydi.', 'kuru'], ['Hava tarçınlı çay kadar sıcak bir hüzün taşıyordu.'], ['Bağlar bozulmuş, sofralara şıra kokusu sinmişti.'], ['Bulutlar kışa hazırlanan yorganlar gibi kabarıyordu.'], ['Kestaneciler köşe başlarında yerini almıştı.'], ['Gölgeler uzadıkça düşünceler de derinleşiyordu.'], ['Bir turna sürüsü güneye selam götürüyordu.'], ['Solgun güller son sözlerini söylüyordu.'], ['Akşam bakır bir tepsi gibi ufka yaslanmıştı.', 'kuru', 'a'], ['Ceviz kabukları ayakların altında küçük sesler çıkarıyordu.'], ['Her sararan yaprak bir anıyı yanında götürüyordu.'], ['Yağmur camlara sabırla satırlar yazıyordu.', 'yagmur'], ['Sabahın buğusu pencerelere ince bir tül asmıştı.', null, 's'], ['Lambalar erkenden yanıp akşamı karşıladı.', null, 'a'], ['Güz, şehrin üstüne yumuşak bir şal örttü.']],
    kis: [['Kar şehrin bütün seslerini pamuğa sarmıştı.', 'kar'], ['Camlardaki buğu parmakla yazılmayı bekliyordu.'], ['Soba çıtırtısı evin en eski şarkısıydı.'], ['Ayaz yanaklara iki gül konduruyordu.'], ['Mandalina kabukları sobanın üstünde kokusunu saçıyordu.'], ['Serçeler kırıntı peşinde telaşla sekiyordu.'], ['Nefesler havada küçük bulutlar oluyordu.'], ['Dallar kar yükünü sabırla taşıyordu.', 'kar'], ['Sokak lambaları karın üstüne altın sofralar kuruyordu.', 'kar', 'a'], ['Uzaktan bir bozacının sesi geliyordu.', null, 'a'], ['Gökyüzü kurşun bir yorgan gibi alçalmıştı.'], ['Kardelenler kışın içinden baharı haber veriyordu.'], ['Buz tutan su birikintileri göğü saklıyordu.', null, 's'], ['Sahlep buharı üşüyen elleri avutuyordu.'], ['Uzun gece masallara yer açıyordu.', null, 'a'], ['Çam dallarında kar beyaz kuşlar gibi oturuyordu.', 'kar'], ['Kışın sessizliği insana kendini duyuruyordu.'], ['Pencerenin ardındaki sıcaklık en güzel hazineydi.'], ['Yün atkı rüzgâra karşı küçük bir kale gibiydi.'], ['Herkes ilk cemre için içinden bir dilek tutuyordu.'], ['Yağmur çatılarda uzun bir ninni söylüyordu.', 'yagmur'], ['Sabah, ince bir ayazla camlara çiçek çizdi.', null, 's'], ['Fırından yükselen buhar sokağı ısıtıyordu.'], ['Bacalardan yükselen duman göğe sıcak cümleler yazdı.', null, 'a']],
  };
  /* gencin iç sesi: [cümle, koşul (mevsim ya da hava), zaman ('s' sabah, 'a' akşam)] */
  const INNER = [
    ...['Küçük anlar büyük hatıraların tohumu.', 'Gönül geniş olunca gün de genişliyor.', 'Sade bir an, en kıymetli hazine.', 'Bu anı kalbimin bir köşesine koydum.', 'Hayat dikkat edene her gün şiir.', 'Acele etmeyince zaman cömert oluyor.', 'Bir tebessüm bin kelimeye bedel.', 'Yol da güzel, yoldaş da.', 'Huzur küçük şeylerin içinde saklı.', 'Bugünün de bir hikâyesi oldu işte.', 'İyilik yaptıkça gün güzelleşiyor.', 'Şükür, bugün de güzel bir an yakaladım.', 'Dinlemeyi bilene her şey konuşur.', 'Emek verilen her şey güzelleşiyor.', 'Sabır, en sessiz ustam.', 'İnsan paylaştıkça çoğalıyor.', 'Gülümsemek bulaşıcı bir iyilik.', 'Bir nefes al; her şey yerli yerinde.', 'Güzel bakan güzel görür.', 'Küçük bir adım da yol sayılır.', 'Kalbim bugün hafif ve açık.', 'Her insan açılmamış bir kitap.', 'Hatıra, zamanın bize bıraktığı mektup.', 'Doğru söz, en kısa yoldur.', 'Merak ettikçe gençleşiyorum.', 'Yarın için bugünden bir umut ektim.', 'Sevdiklerim aklımda, yüzüm gülüyor.', 'Biraz sessizlik, çok huzur.', 'Elimden gelen bu kadar, gönlüm daha fazla.', 'Her şey sırayla, her şey vaktinde.'].map((t) => [t]),
    ['Güzel başlayan gün güzel sürer.', null, 's'], ['Her sabah yeni bir sayfa.', null, 's'], ['Bu sabaha iyi bir not verdim.', null, 's'], ['Günün ilk saati altın saat.', null, 's'], ['Uyanan şehirle ben de uyanıyorum.', null, 's'],
    ['Gün yorsa da gönlümü doyurdu.', null, 'a'], ['Akşam, günün en yumuşak cümlesi.', null, 'a'], ['Günün sonu böyle tatlı olmalı.', null, 'a'], ['Bugünden yarına bir umut kaldı.', null, 'a'], ['Geceye teşekkürle giriyorum.', null, 'a'],
    ...['Bahar içimde de bir şeyler açtırıyor.', 'Her tomurcuk bana sabrı hatırlatıyor.', 'Toprak uyanınca insan da uyanıyor.', 'Yeni yapraklar gibi tazeyim bugün.', 'Bahar kapımı usulca çalıyor.', 'Çiçek kokusu en güzel hatırlatma.', 'Yeşil, gözlerime iyi geliyor.', 'Rüzgârda erik çiçeği dansı var.'].map((t) => [t, 'ilkbahar']),
    ...['Yaz neşeyi cömertçe dağıtıyor.', 'Güneşin altında dertler eriyor.', 'Serin bir gölge küçük bir cennet.', 'Yaz rüzgârı kulağıma türkü söylüyor.', 'Bu sıcaklık gönle de işliyor.', 'Mavi gök geniş bir nefes gibi.', 'Karpuz mevsimi, kahkaha mevsimi.', 'Uzun günler, uzun sohbetler ister.'].map((t) => [t, 'yaz']),
    ...['Güz bana bırakmayı öğretiyor.', 'Yaprak dökülür, umut yerinde kalır.', 'Bu mevsim düşünceyi demliyor.', 'Güzün rengi hatıraların rengi.', 'Rüzgâr eski bir şiiri mırıldanıyor.', 'Sarı yapraklar geçen günlere selam.', 'Güzde her adım biraz daha derin.', 'Mevsim yavaşlayınca ben de yavaşladım.'].map((t) => [t, 'sonbahar']),
    ...['Soğuk dışarıda, sıcaklık gönülde.', 'Kış insanı birbirine yaklaştırıyor.', 'Ayazda bile içimde ocak yanıyor.', 'Baharı beklemek de güzel bir iş.', 'Sessiz kış derin bir nefes gibi.', 'Bir sıcak çay bütün ayazı siler.', 'Kısa günler, uzun muhabbetler.', 'Üşüyen eller, ısınan yürekler.'].map((t) => [t, 'kis']),
    ['Yağmur her şeyi yeniden parlatıyor.', 'yagmur'], ['Damlalar düşüncelerimi sıraya diziyor.', 'yagmur'], ['Yağmurun sesi en eski ninni.', 'yagmur'], ['Karın beyazı içime huzur dolduruyor.', 'kar'], ['Kar taneleri gökten gelen mektuplar.', 'kar'],
  ];
  const WEATHER_LINE = {
    yagmur: ['Gün boyu ince bir yağmur camlara notalar bıraktı.', 'Yağmur şehri baştan sona yıkadı.', 'Gökten dökülen damlalar güne bir ritim verdi.'],
    kar: ['Sabaha kadar kar yağmış; her yer bembeyaz bir sayfaydı.', 'Lapa lapa kar yağdı; şehir usul usul sustu.'],
    bulut: ['Gökyüzü bulutlu ama yumuşaktı.', 'Bulutlar gün boyu ağır ağır gezindi.', 'Güneş, bulutların ardından ara ara göz kırptı.'],
    sis: ['Sabah sisi sokakları bir rüya gibi örttü.'],
    acik: ['Gök tertemizdi, güneş cömert davrandı.', 'Pırıl pırıl bir hava güne davet çıkarıyordu.', 'Gökyüzü mavi bir söz verir gibiydi.'],
  };
  const INTRO = {
    is: ['Bir {gun} günüydü; emek, sabır ve küçük sevinçlerle dolu.', 'Takvim iş günü diyordu; gönül yine de şiir arıyordu.', 'Çalışmanın ve üretmenin günü, nazik bir sabahla başladı.', 'Bu {gun}, yapılacaklar listesi uzun, umut daha uzundu.', 'Haftanın bu sayfasında emek ve dostluk yan yana yazıldı.'],
    ev: ['{Gun} geldi; evin de gönlün de bakım vakti.', 'Evi derleyip kalbi dinlendirme günüydü.', 'Bu {gun}, telaş yerini tatlı bir düzene bıraktı.', 'İşler sırayla, keyif aralarda: tam bir {gun}.'],
    gezi: ['{Gun}, yolların ve keşfin günüydü.', 'Tatildi; heybeye merak, cebe neşe kondu.', 'Bu {gun} haritayı açıp gönlün gösterdiği yere gittik.', 'Pazarın hediyesi: yeni bir manzara, yeni bir hikâye.'],
    toren: ['Bugün bayraklar ve gururla uyanılan bir gündü.'],
    anma: ['Bugün saygının ve hatırlamanın günüydü.'],
    bayram: ['Bayram geldi; kapılar da gönüller de açıldı.'],
    arife: ['Arife günüydü; evde telaşın en tatlısı vardı.'],
    seyahat: ['Bavul hazırdı; yol yeni bir masalın ilk cümlesiydi.', 'Yolculuk sürüyor; her durak başka bir hikâye.'],
    ozel: ['Takvimde işaretli, kalpte ayrı yeri olan bir gündü.', 'Bugün sıradan bir gün değildi.'],
  };
  const CLOSE = {
    is: ['Gün bitti; emeğin yorgunluğu huzura dönüştü.', 'Yarın yeni bir sayfa; bu gecelik mürekkep kurusun.', 'Çalışılan her gün geleceğe atılmış bir tohumdur.', 'Yastığa baş koyarken gün gülümsüyordu.'],
    ev: ['Ev derlendi, gönül de onunla ferahladı.', 'Sade ve bereketli bir gün daha.', 'Küçük işler büyük bir huzur bıraktı.'],
    gezi: ['Gezilen yer geride kaldı, hatırası cepte döndü.', 'Yol bitti ama anlatılacak hikâye yeni başlıyordu.', 'Heybe yorgun, gönül dopdolu.'],
    toren: ['Bayraklar indirildi belki; gurur yerli yerinde kaldı.'],
    anma: ['Hatıralar yürekte, saygı daim.'],
    bayram: ['Bayramın tadı uzun süre gönülde kaldı.'],
    arife: ['Yarın bayram; bu gece umutla uyuyalım.'],
    seyahat: ['Bir durak daha geride; yenisi düşlerde bekliyor.', 'Yolun yorgunluğu tatlı, hatırası kalıcı.'],
    ozel: ['Bu günü hatıra defterinin en güzel sayfasına yazdım.'],
  };
  const TUR_AD = { is: 'İş günü', ev: 'Ev günü', gezi: 'Gezi günü', toren: 'Tören günü', anma: 'Anma günü', bayram: 'Bayram', arife: 'Arife', seyahat: 'Yolculuk', ozel: 'Özel gün' };

  /* ====================================================================== SİMGELER (24×24) */
  const W_ = '#fff6e0', Y_ = '#ffd76a';
  const ART = {
    canta: `<path d="M9 8V6.6c0-.6.4-1 1-1h4c.6 0 1 .4 1 1V8" stroke="${W_}" stroke-width="1.4" fill="none"/><rect x="5.5" y="8" width="13" height="9.5" rx="1.6" fill="${W_}"/><path d="M5.5 12h13" stroke="#c88a1e" stroke-width="1.2"/>`,
    ev: `<path d="M5 11.5L12 5.5l7 6v7H5Z" fill="${W_}"/><rect x="10.3" y="13.5" width="3.4" height="5" fill="#c88a1e"/>`,
    mutfak: `<path d="M6.5 11h11v5.5a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2Z" fill="${W_}"/><path d="M4.8 11h14.4" stroke="${W_}" stroke-width="1.4"/><path d="M10 8.6q-1.4-1.6 0-3.2M14 8.6q-1.4-1.6 0-3.2" stroke="${Y_}" stroke-width="1.2" fill="none"/>`,
    vapur: `<path d="M4.5 13.5h15l-2.2 3.6H6.7Z" fill="${W_}"/><rect x="8" y="10" width="8" height="3.5" fill="${W_}"/><rect x="11" y="6.6" width="2.4" height="3.4" fill="${Y_}"/><path d="M4 19.2q2 1.4 4 0t4 0t4 0t4 0" stroke="#bfe6ff" stroke-width="1.2" fill="none"/>`,
    sahil: `<circle cx="12" cy="9.6" r="3.6" fill="${Y_}"/><path d="M4 15q2-1.6 4 0t4 0t4 0t4 0M5 18.4q1.8-1.5 3.5 0t3.5 0t3.5 0t3.5 0" stroke="${W_}" stroke-width="1.4" fill="none"/>`,
    orman: `<path d="M9 5l4 6h-2l3 5H4l3-5H5Z" fill="${W_}"/><path d="M16.5 9l3 4.4H18l2.2 3.6h-6.4Z" fill="#cfe8c8"/><path d="M9 16v3.4M16.6 17v2.4" stroke="${W_}" stroke-width="1.6"/>`,
    dag: `<path d="M3.5 18L10 7l4 6.5L16 11l4.5 7Z" fill="${W_}"/><path d="M10 7l2 3.3-1.3-.5-1 1-.9-1.1-1.1.6Z" fill="#9fc4e8"/>`,
    koy: `<path d="M4 13l4.5-4 4.5 4v5.5H4Z" fill="${W_}"/><circle cx="16.8" cy="11" r="3.4" fill="#cfe8a8"/><path d="M16.8 13.5v5" stroke="${W_}" stroke-width="1.4"/>`,
    carsi: `<path d="M5 11.5h14l-1.6 7H6.6Z" fill="${W_}"/><path d="M8 11.5c.5-3 2-5.5 4-5.5s3.5 2.5 4 5.5" stroke="${W_}" stroke-width="1.4" fill="none"/><circle cx="10" cy="10.4" r="1.8" fill="#e0513b"/><circle cx="13.8" cy="10.4" r="1.8" fill="${Y_}"/>`,
    bayrak: '<rect x="3" y="6" width="18" height="12" fill="#e30a17" stroke="#fff" stroke-width=".7"/><circle cx="9" cy="12" r="3" fill="#fff"/><circle cx="9.75" cy="12" r="2.4" fill="#e30a17"/><path d="M11.35 12L12.39 11.66L12.39 10.57L13.03 11.45L14.06 11.12L13.42 12L14.06 12.88L13.03 12.55L12.39 13.43L12.39 12.34Z" fill="#fff"/>',
    anma: `<g fill="${W_}">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse cx="12" cy="7.8" rx="2" ry="4" transform="rotate(${a} 12 12)"/>`).join('')}</g><circle cx="12" cy="12" r="2.2" fill="#c9c2b0"/>`,
    tren: `<rect x="6.5" y="4.6" width="11" height="12.4" rx="2.6" fill="${W_}"/><rect x="8.2" y="6.8" width="7.6" height="4.2" rx="1" fill="#3a5674"/><circle cx="9.5" cy="14.2" r="1.2" fill="#c88a1e"/><circle cx="14.5" cy="14.2" r="1.2" fill="#c88a1e"/><path d="M8.5 17l-2 3M15.5 17l2 3" stroke="${W_}" stroke-width="1.3"/>`,
    plaj: `<path d="M4.5 12c.8-4.6 4-7 7.5-7s6.7 2.4 7.5 7Z" fill="${W_}"/><path d="M12 12v7" stroke="${W_}" stroke-width="1.4"/><path d="M9 12c0-4 1.4-6.4 3-7c1.6.6 3 3 3 7Z" fill="#ff8a6a"/><path d="M5 19.6h14" stroke="${Y_}" stroke-width="1.7" stroke-linecap="round"/>`,
    gol: `<path d="M5 14.6c2 3.5 11 4 14 0 .5-2-2-3-5-2.5-1-.8-.4-2.5.8-3.8 1.2-1.7-.3-3.7-2-3.1-1 .4-1.4 1.4-1 2.2l1-.3c.7-.3 1.2.4.7 1.2-2 2.6-2.2 4-1 5-2.5-.8-6-.8-7.5 1.3Z" fill="${W_}"/><path d="M4 19.2q2 1.2 4 0t4 0t4 0t4 0" stroke="#bfe6ff" stroke-width="1.1" fill="none"/>`,
    antik: `<path d="M6 5.6h12v2H6zM7.5 7.6h9v1.3h-9zM8.4 8.9h7.2V17H8.4zM6 17h12v2H6z" fill="${W_}"/><path d="M10.6 9.4v7.2M13.4 9.4v7.2" stroke="#c9a86a" stroke-width=".9"/>`,
    balon: `<path d="M12 3.8c-4.2 0-6.2 3-5.6 6 .6 2.7 3.5 4.5 4 6.2h3.2c.5-1.7 3.4-3.5 4-6.2.6-3-1.4-6-5.6-6Z" fill="${W_}"/><path d="M12 3.8c-1.7 1-2.1 3.7-1.5 7.2.3 2 .8 3.5.8 5h1.4c0-1.5.5-3 .8-5 .6-3.5.2-6.2-1.5-7.2Z" fill="#ff8a6a"/><rect x="10.6" y="17.2" width="2.8" height="2.6" rx=".5" fill="${Y_}"/>`,
    kitap: `<path d="M4.5 6.8c2.5-1 5.2-.6 7.5 1v10.4c-2.3-1.6-5-2-7.5-1Z" fill="${W_}"/><path d="M19.5 6.8c-2.5-1-5.2-.6-7.5 1v10.4c2.3-1.6 5-2 7.5-1Z" fill="#f2e3bc"/>`,
    lale: `<path d="M12 20v-8" stroke="#cfe8a8" stroke-width="1.6"/><path d="M12 17c-2.8 0-4.6-1.4-5-3.4 2.6-.2 4.4.8 5 3.4ZM12 16c2.4 0 4-1.2 4.4-3-2.2-.2-3.8.6-4.4 3Z" fill="#cfe8a8"/><path d="M8 5.5l2.2 2L12 5l1.8 2.5 2.2-2c.6 4-1.2 6.8-4 6.8S7.4 9.5 8 5.5Z" fill="#ff9ab0"/>`,
    park: `<path d="M12 4c4.5 3 6.5 7 4.5 10.5-1.2 2-3 2.8-4.5 2.5-1.5.3-3.3-.5-4.5-2.5C5.5 11 7.5 7 12 4Z" fill="${Y_}"/><path d="M12 7.5v12.5M12 12l3-2.5M12 14.5 9 12" stroke="#a9541a" stroke-width="1.1" fill="none"/>`,
    bayramlik: `<path d="M8 12c0-2.4 1.8-4 4-4s4 1.6 4 4-1.8 4-4 4-4-1.6-4-4Z" fill="${W_}"/><path d="M16 12l4.8-3.2v6.4ZM8 12 3.2 8.8v6.4Z" fill="${Y_}"/><path d="M10 9.4c2 1.2 3 3.2 2.4 6.2" stroke="#e0513b" stroke-width="1.3" fill="none"/>`,
    kar: `<path d="M12 4v16M5 8l14 8M5 16l14-8M10 5l2 2 2-2M10 19l2-2 2 2M5.4 10.6 8 10l-.8-2.6M18.6 13.4 16 14l.8 2.6M5.4 13.4 8 14l-.8 2.6M18.6 10.6 16 10l.8-2.6" stroke="${W_}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`,
    kalp: '<path d="M12 19.4s-7.2-4.3-7.2-9.4A3.9 3.9 0 0 1 12 7.8a3.9 3.9 0 0 1 7.2 2.2c0 5.1-7.2 9.4-7.2 9.4Z" fill="#ffb0c0"/>',
    yildiz: `<path d="M12 3.4l2.4 5.7 6.2.5-4.7 4 1.4 6L12 16.4l-5.3 3.2 1.4-6-4.7-4 6.2-.5Z" fill="${Y_}"/>`,
    nar: `<circle cx="12" cy="13.6" r="6.5" fill="#ff6a5a"/><path d="M9.6 8.2 10 4.6l2 2 2-2 .4 3.6Z" fill="${Y_}"/><g fill="${W_}"><circle cx="10" cy="13" r="1"/><circle cx="13.6" cy="12" r="1"/><circle cx="12.2" cy="16.2" r="1"/></g>`,
    ates: '<path d="M12 4c.8 3.5 5.5 5.6 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.8 1.6-4 2.2-6 1.1 1.1 1.4 2 1.4 3C11.5 9 12.3 7 12 4Z" fill="#ffb02a"/><path d="M12 12c.4 2 2.5 3 2.5 5a2.5 2.5 0 0 1-5 0c0-1.5 2-2.8 2.5-5Z" fill="#fff3b0"/>',
    elma: `<path d="M12 8.6c3-2 7 0 7 4.5S15.5 20 14 20c-.8 0-1.2-.4-2-.4s-1.2.4-2 .4c-1.5 0-5-2.4-5-6.9s4-6.5 7-4.5Z" fill="#ff7a6a"/><path d="M12 8.6c0-2 1-3.5 3-4" stroke="${W_}" stroke-width="1.3" fill="none"/><path d="M11.6 6c-1.5-1.5-3.5-1.5-4.5-.5 1 1.5 3 1.8 4.5.5Z" fill="#cfe8a8"/>`,
  };
  const SET_ICON = { park: 'park', sahil: 'sahil', vapur: 'vapur', ev: 'ev', mutfak: 'mutfak', ofis: 'canta', toplanti: 'canta', orman: 'orman', koy: 'koy', dag: 'dag', carsi: 'carsi', meydan: 'bayrak', tren: 'tren', plaj: 'plaj', gol: 'gol', antik: 'antik', kapadokya: 'balon', kutuphane: 'kitap', bahce: 'lale' };
  /* gün simgelerinin zemini: gün batımı renkleri; tören ve anma günleri ağırbaşlı kalır */
  const RENK = { is: '#6a35ab', ev: '#c2453a', gezi: '#0b7a85', toren: '#a0202c', anma: '#3a3f58', bayram: '#b52a6c', arife: '#8a2b7e', seyahat: '#2262a8', ozel: '#bd5a12' };
  const ikon = (gun) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="12" fill="${RENK[gun.tur]}"/>${ART[gun.simge] || ART.park}</svg>`;

  /* ====================================================================== PLANLAMA */
  const nthWeekday = (y, m, wd, n) => { const d = new Date(y, m, 1); while (d.getDay() !== wd) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + 7 * (n - 1)); return d; };
  const lastWeekday = (y, m, wd) => { const d = new Date(y, m + 1, 0); while (d.getDay() !== wd) d.setDate(d.getDate() - 1); return d; };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

  /** Yılın takvimi: gün → özel plan */
  function calendar(y) {
    const map = {};
    const put = (d, v) => { const k = keyOf(d); if (!map[k]) map[k] = v; };
    const weekend = (d) => d.getDay() === 0 || d.getDay() === 6;
    /* öncelik sırası: dinî bayram, resmî tören, anneler/babalar günü, yolculuklar, diğer özel günler */
    const b = BAYRAM[y];
    if (b) for (const k of ['r', 'k']) {
      const [m, dd, n] = b[k], first = new Date(y, m - 1, dd);
      put(addDays(first, -1), { ad: `${BAYRAM_AD[k]} Bayramı arifesi`, baslik: BAYRAM_BASLIK.arife(k), tur: 'arife', simge: 'bayramlik', plan: BAYRAM_PLAN.arife, slots: ['Sabah', 'Temizlik', 'Mutfak', 'Çarşı', 'Akşam'] });
      for (let i = 0; i < n; i++) put(addDays(first, i), { ad: `${BAYRAM_AD[k]} Bayramı ${i + 1}. gün`, baslik: BAYRAM_BASLIK[i + 1](k), tur: 'bayram', simge: i === 0 ? 'bayramlik' : ['koy', 'carsi', 'sahil'][i - 1], plan: i === 0 ? BAYRAM_PLAN[k + '1'] : BAYRAM_PLAN['g' + (i + 1)], slots: i === 0 ? ['Sabah', 'Büyükler', 'İkram', 'Sofra', 'Akşam'] : null });
    }
    for (const md of ['04-23', '05-19', '08-30', '10-29']) { const [m, dd] = md.split('-').map(Number); const d = new Date(y, m - 1, dd); put(d, OZEL[md](weekend(d))); }
    put(nthWeekday(y, 4, 0, 2), ANNE);
    put(nthWeekday(y, 5, 0, 3), BABA);
    for (const md of Object.keys(OZEL)) { const [m, dd] = md.split('-').map(Number); const d = new Date(y, m - 1, dd); put(d, OZEL[md](weekend(d))); }
    const august = nthWeekday(y, 7, 1, 2);
    YAZ.forEach(([baslik, plan, simge], i) => put(addDays(august, i), { ad: 'Yaz yolculuğu', baslik, tur: 'seyahat', simge: SET_ICON[simge] || simge, plan, weather: 'acik' }));
    const trips = [['kapadokya', lastWeekday(y, 3, 6), 'acik'], ['dag', nthWeekday(y, 1, 6, 2), 'kar'], ['orman', nthWeekday(y, 10, 6, 1), 'bulut']];
    for (const [name, sat, weather] of trips) WEEKEND[name].forEach(([baslik, plan, simge], i) => put(addDays(sat, i), { ad: name === 'kapadokya' ? 'Kapadokya gezisi' : name === 'dag' ? 'Dağ gezisi' : 'Orman gezisi', baslik, tur: 'seyahat', simge, plan, weather }));
    return map;
  }

  const WEATHER_ODDS = { kis: [['kar', 0.3], ['yagmur', 0.2], ['bulut', 0.25], ['acik', 0.25]], ilkbahar: [['yagmur', 0.2], ['bulut', 0.25], ['acik', 0.55]], yaz: [['acik', 0.86], ['bulut', 0.14]], sonbahar: [['yagmur', 0.26], ['bulut', 0.3], ['sis', 0.08], ['acik', 0.36]] };
  const fits = (t, c) => !(t.dry && (c.weather === 'yagmur' || c.weather === 'kar')) && !(t.wet && c.weather !== 'yagmur') && !(t.snow && c.weather !== 'kar') && !(t.seasons && !t.seasons.includes(c.season));
  const condOk = (cond, weather) => !cond || (cond === 'kuru' ? weather === 'acik' || weather === 'bulut' : weather === cond);
  const COLS = ['elif', 'mert', 'selin'], NAMES = { elif: 'Elif', mert: 'Mert', selin: 'Selin' };

  function build(y) {
    const B = T();
    const rng = seeded(y * 7919 + 17);
    const lastUsed = {}, uses = {}, imgUsed = {}, innerUsed = {}, titleImgUsed = {}, locUsed = {}, rot = {}, titles = new Set();
    Object.keys(B).forEach((id) => { lastUsed[id] = -1 - rng() * 40; uses[id] = Math.floor(rng() * 6); });
    const next = (k, list) => { rot[k] = rot[k] === undefined ? Math.floor(rng() * list.length) : rot[k] + 1; return list[rot[k] % list.length]; };
    /* en uzun süredir kullanılmayanı seç; hiçbiri uymazsa havaya bakmadan seç */
    const leastRecent = (list, store, key) => list.reduce((best, x) => { const kx = key(x); if (store[kx] === undefined) store[kx] = -1 - rng() * 40; return best === null || store[kx] < store[key(best)] ? x : best; }, null);
    let wayLeft = true, turn = 0, workDay = 0, friendDay = 0, lastWeather = null;
    const special = calendar(y);
    const days = [];

    for (let d = new Date(y, 0, 1); d.getFullYear() === y; d = addDays(d, 1)) {
      const n = days.length, season = seasonOf(d), sp = special[keyOf(d)];
      const type = sp ? sp.tur : d.getDay() === 0 ? 'gezi' : d.getDay() === 6 ? 'ev' : 'is';
      let weather = sp && sp.weather ? sp.weather : null;
      if (!weather) {
        if (sp) weather = rng() < 0.72 ? 'acik' : 'bulut';
        else if (lastWeather && rng() < 0.22 && WEATHER_ODDS[season].some((w) => w[0] === lastWeather)) weather = lastWeather;
        else { let r = rng(); weather = 'acik'; for (const [w, p] of WEATHER_ODDS[season]) { if (r < p) { weather = w; break; } r -= p; } }
      }
      lastWeather = weather;
      const gun = GUN[d.getDay()];
      if (type === 'is') workDay++;
      friendDay++;
      const c = {
        season, weather,
        col: COLS[(workDay + n) % 3], ark: (sp && sp.ark) || ['elif', 'mert'][friendDay % 2],
        way: () => { wayLeft = !wayLeft; return wayLeft ? 'left' : 'right'; },
        way4: () => ['right', 'back', 'left', 'front'][turn++ % 4],
        pick: (list) => list[Math.floor(rng() * list.length)],
      };
      const fill = (s) => s.replace(/\{Gun\}/g, upperFirst(gun)).replace(/\{gun\}/g, gun).replace(/\{col\}/g, NAMES[c.col]);

      /* bölümleri seç */
      let ids, slots, hours;
      if (sp) { ids = sp.plan; slots = sp.slots || null; hours = FIVE_H; }
      else {
        const plan = REGULAR[type];
        const taken = new Set();
        ids = plan.pools.map((pool) => {
          let list = POOL[pool].filter((id) => B[id] && !taken.has(id) && fits(B[id], c));
          if (!list.length) list = POOL[pool].filter((id) => B[id] && !taken.has(id) && !B[id].wet && !B[id].snow);
          const id = leastRecent(list, lastUsed, (x) => x);
          taken.add(id);
          return id;
        });
        if (type === 'is' && rng() < 0.07) ids[4] = 'is_mesai';
        slots = plan.slots; hours = plan.hours;
      }

      /* bölümleri sahneye hazırla */
      let clock = 0;
      const usedNames = [];
      const chapters = ids.map((id, i) => {
        const t = B[id];
        lastUsed[id] = n;
        const use = uses[id]++;
        const wanted = t.h !== undefined ? t.h : hours[i];
        const hour = sp ? Math.max(clock, wanted) : wanted;
        clock = hour;
        const wx = t.wet ? 'yagmur' : t.snow ? 'kar' : weather;
        const scene = { ...t.s({ ...c, weather: wx }), season, hour, weather: wx };
        const outdoor = !INDOOR.includes(scene.set);
        if (outdoor && wx === 'yagmur' && scene.view !== 'front' && scene.view !== 'back') {
          const h = scene.hero || {};
          if (!h.held && (!h.pose || h.pose === 'stand' || h.pose === 'watch')) scene.hero = { ...h, held: 'umbrella' };
        }
        scene.lines = t.d[use % t.d.length].map(([who, text, p]) => [who, fill(text), p]);
        /* sıradan günlerde gencin iç sesi: mevsime, havaya ve saate göre bir cümle daha */
        if (!sp && scene.lines.length <= 3 && rng() < 0.8) {
          const when = i === 0 ? 's' : i === 4 ? 'a' : '';
          const list = INNER.filter(([, cond, time]) => (!cond || cond === season || cond === wx) && (!time || time === when));
          const thought = leastRecent(list, innerUsed, (x) => x[0]);
          innerUsed[thought[0]] = n * 5 + i;
          scene.lines = scene.lines.concat([['g', thought[0]]]);
        }
        let text = fill(t.n[use % t.n.length]);
        if (i % 2 === 0) {
          const when = i === 0 ? 's' : i === 4 ? 'a' : '';
          const list = IMAGES[season].filter(([, cond, time]) => condOk(cond, wx) && (!time || time === when));
          const img = leastRecent(list, imgUsed, (x) => x[0]);
          imgUsed[img[0]] = n;
          text += ' ' + img[0];
        }
        return { ad: slots ? slots[i] : nameOfHour(hour, i, usedNames), baslik: t.t, saat: hour, metin: text, muzik: t.m, sahne: scene };
      });

      /* başlık: günün öne çıkan yeri + mevsim imgesi */
      const candidates = (type === 'is' ? [1, 3, 4] : [2, 3, 1, 4]).filter((i) => chapters[i]);
      const star = leastRecent(candidates, locUsed, (i) => chapters[i].sahne.set);
      const starSet = chapters[star].sahne.set;
      locUsed[starSet] = n;
      let title;
      if (sp) title = sp.baslik;
      else {
        const pool = TITLES[season].map((x) => (Array.isArray(x) ? x : [x, null])).filter(([, cond]) => condOk(cond, weather));
        const ordered = pool.slice().sort((a, b) => (titleImgUsed[a[0]] ?? -1 - rng() * 60) - (titleImgUsed[b[0]] ?? -1 - rng() * 60));
        const img = ordered.find(([w]) => !titles.has(`${LOC[starSet]} ${w}`)) || ordered[0];
        titleImgUsed[img[0]] = n;
        title = `${LOC[starSet]} ${img[0]}`;
      }
      while (titles.has(title)) title += ' II';
      titles.add(title);

      const intro = fill(next('intro-' + type, INTRO[type])) + ' ' + next('wx-' + weather, WEATHER_LINE[weather]);
      days.push({
        n: n + 1, key: keyOf(d), ay: d.getMonth(), gunNo: d.getDate(), hafta: gun, baslik: title,
        tur: type, turAdi: TUR_AD[type], ozel: sp ? sp.ad : '', simge: sp ? sp.simge : SET_ICON[starSet] || 'park',
        season, weather, giris: intro, son: next('son-' + type, CLOSE[type]), bolumler: chapters,
      });
    }
    return days;
  }

  const cache = {};
  const yil = (y) => cache[y] || (cache[y] = build(y));
  const gun = (d = new Date()) => yil(d.getFullYear()).find((x) => x.key === keyOf(d));

  return { yil, gun, ikon, ART, TUR_AD, POOL, keyOf };
})();
