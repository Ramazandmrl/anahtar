/*
 * RaDe · Beyaz At’ın Yolu: anlatıcı Ramazan'ın kayıtları ve satır zamanları
 * Kayıtlar "ses/samuray/" klasöründedir; ElevenLabs ile, Ramazan'ın kendi ses klonuyla üretildi
 * (MP3'lerin açıklamasında "yapay zekâ ile üretildi" yazar).
 * Anahtar ekrandaki yazının kendisidir: deftere kaydedilmiş hikâyeler de seslenir; yazısı değişen bölümü cihazın sesi okur.
 *   perde: yazı → [dosya, anlatım satırı, konuşma balonları…]  (hayvan sesleri kayıtta yoktur)
 *   soru : zor anın anlatımı → [dosya, soru ve seçenekler]
 *   soz  : yolun sözü → [dosya, satır]
 *   guc  : dosyaların ses düzeyini eşitleyen çarpan
 * Zamanlar saniyedir: [başlangıç, bitiş].
 */
'use strict';
window.AnahtarSamurayKayit = Object.freeze({
  anlatici: 'Ramazan',
  guc: Object.freeze({
    h1: 1.36, h2: 1.37, h3: 1.33, h4: 1.46, h5: 1.43, h6: 1.45, k1: 1.27, k2: 1.41, soz: 1.18,
    z1: 1.26, z2: 1.36, z3: 1.43, z4: 1.41, z5: 1.48, z6: 1.35, z7: 1.24, z8: 1.45,
  }),
  perde: Object.freeze({
    'Ustası son nefesinde tek bir şey istedi: mühürlü mektup dağların ardındaki tapınağa ulaşacaktı. Ren mektubu kalbinin üstüne koydu ve yola çıktı.': ['h1', [0.08, 8.89], [9.36, 10.65]],
    'Yaşlı keşiş mührü kırdı, okudu, uzun uzun sustu. Mektupta tek satır vardı: “Bunu sana getiren artık hazırdır.”': ['h1', [12.17, 20.15], [20.63, 22.5], [22.98, 24.88]],
    'Dağ köyünün yüz yıllık çanı bir gecede kayboldu. Köy ilk kez sabaha sessiz uyandı. Ren ıslak izlere baktı ve yuları eline aldı.': ['h2', [0.08, 8.35], [8.82, 10.36]],
    'Çan gölün sazları arasında yosuna gömülmüştü. Ren onu temizledi, bir kez vurdu. Ses vadiyi doldurdu; uzakta köyün ışıkları birer birer yandı.': ['h2', [11.88, 21.34], [21.81, 22.7]],
    'Küçük Hana üç gecedir ateşler içindeydi. Onu iyileştirecek yaprak yalnız bulutların üstündeki yamaçta yetişirdi.': ['h3', [0.08, 6.43], [6.9, 8.3]],
    'Çayın buharı odayı doldurdu. Sabaha karşı Hana gözlerini açtı; ilk sorduğu, kapıda bekleyen beyaz atın adıydı.': ['h3', [9.82, 16.9], [17.37, 18.14], [18.62, 20.31]],
    'On yıl önce Ren bir dostuna söz vermişti: “İlk kiraz çiçeği açınca döneceğim.” Bu sabah kıyıdaki yaşlı ağaç tek bir çiçek açtı.': ['h4', [0.08, 7.92], [8.4, 10.1]],
    'Dostunun saçları ağarmıştı. Sofrada iki fincan hazırdı; on bahardır ikisini de doldurmuştu.': ['h4', [11.63, 17.48], [17.95, 18.65], [19.12, 19.9]],
    'Ustasının kırık kılıcı yıllardır Ren’in sırtındaydı. Artık onu sahibine, ustanın torununa teslim etme zamanıydı.': ['h5', [0.08, 6.79], [7.26, 8.95]],
    'Torun kırık kılıcı iki eliyle aldı. Uzun uzun baktı ve gülümsedi: demirciye ondan bir saban demiri yaptıracaktı.': ['h5', [10.47, 17.45], [17.92, 19.36], [19.84, 20.98]],
    'Fırtına gecesi balıkçı köyünün büyük feneri söndü. Üç kayık hâlâ denizdeydi. Ren yağ küplerini Haku’ya yükledi.': ['h6', [0.08, 7.17], [7.64, 8.86]],
    'Fitil tutuşunca karanlık yarıldı. Ufukta bir, iki, üç kayık belirdi. Kıyıdakiler tek ses oldu: “Döndüler!”': ['h6', [10.39, 17.97], [18.44, 20.28], [20.76, 21.96]],
    'Bambuların arasında bir keşiş, önünde boş bir kâseyle oturuyordu. Rüzgâr dindi; orman cevabı bekler gibiydi.': ['k1', [0.08, 7.14], [7.61, 9.77], [10.24, 11.71]],
    'Yağmur bardaktan boşanıyordu. Şemsiyesini rüzgâra kaptıran bir çocuk ağlıyordu. Ren tek söz etmeden hasır şapkasını onun üstüne tuttu.': ['k1', [13.23, 21.27], [21.74, 22.97], [23.45, 24.56]],
    'Sisli yokuşta bir ihtiyar, boyundan büyük odun yüküyle tırmanıyordu. Haku kimse söylemeden sırtını uzattı.': ['k1', [26.09, 32.4], [32.87, 34.28], [34.75, 35.65]],
    'Sazların içinden acı bir ses geldi: bir turnanın ayağı eski bir ağa dolanmıştı. Ren dizine kadar çamura girdi.': ['k1', [37.18, 44.16], [44.63, 46.15]],
    'Akşam çökerken bir tilki Ren’in son pirinç topunu kaptı, sonra durup omzunun üstünden baktı: sanki bir şey gösterecekti.': ['k2', [0.08, 7.45], [7.93, 9.98]],
    'Yol üstündeki çay evinde Aiko boş masaya iki fincan koydu: biri yolcuya, biri yola.': ['k2', [11.51, 16.89], [17.37, 18.34]],
    'Sisin içinden bir ses yükseldi. Köprünün ortasında genç bir savaşçı duruyordu; adını bir ronini yenerek duyurmak istiyordu.': ['k2', [19.86, 26.94], [27.42, 28.23], [28.7, 30.17]],
    'Kıyıda balıkçı Umi ağlarını onarıyordu. Başını kaldırmadan konuştu: deniz bu sabah fazla sessizdi.': ['k2', [31.7, 37.91], [38.38, 39.79], [40.27, 40.84]],
    'Gök yarıldı. Köprünün orta direği büyük bir çatırtıyla sele kapıldı; karşı kıyı bir ok atımı uzakta kaldı.': ['z1', [0.08, 6.46]],
    'Haku başını eğdi, suyun sesini dinledi ve taşların yükseldiği yeri buldu. Omuz omuza, adım adım karşıya vardılar.': ['z1', [14.58, 21.54], [22.02, 23.32]],
    'Meşaleler yandı. Halatlar, tahtalar elden ele gezdi; gece yarısı köprü yeniden ayaktaydı.': ['z1', [24.85, 30.85], [31.33, 33.47], [33.94, 35.38]],
    'Sis bir duvar gibi indi. Ren kendi elini göremiyordu; ayağının dibinden yuvarlanan taşın düştüğü yer hiç duyulmadı.': ['z2', [0.08, 7.07], [7.54, 9.01]],
    'Gözlerini kapadı, yuları gevşetti. Haku adım adım yolu seçti. Sis açıldığında uçurum arkalarında kalmıştı.': ['z2', [16.73, 23.56], [24.03, 25.73]],
    'Küçük bir ateş yaktı, çayını kaynattı. Gece boyunca kımıldamadı. Şafakla sis çekildi; yol sabredene açıldı.': ['z2', [27.26, 34.12], [34.59, 36.31]],
    'Bininci basamakta, kınından yarım çıkmış kılıcıyla bir usta bekliyordu. Rüzgâr aralarından kiraz yaprakları savurdu.': ['z3', [0.08, 6.56], [7.04, 8.8]],
    'Ren kılıcını taşın üstüne bıraktı ve oturdu. Güneş alçaldı, gölgeler uzadı. Sonunda usta da oturdu. Yol açıldı.': ['z3', [16.97, 24.24], [24.72, 25.86], [26.33, 27.72]],
    'Çelik güneşi tek bir çizgi gibi yakaladı. Usta gözlerini kıstı, uzun uzun baktı, sonra başını eğip yana çekildi.': ['z3', [29.25, 36.17], [36.64, 38.16], [38.63, 39.85]],
    'Geçidi kar fırtınası yuttu. Haku titriyor, gece hızla iniyordu. Uzakta ya bir ışık vardı ya da gözleri onu aldatıyordu.': ['z4', [0.08, 7.54]],
    'Ren pelerinini atın sırtına örttü; kovukta yan yana, nefes nefese beklediler. Sabah güneşi ikisini de sağ buldu.': ['z4', [15.56, 22.57], [23.04, 24.84]],
    'Her adım bir savaştı. Titreyen ışık bir dağ kulübesiydi; kapı vurulmadan açıldı, içeride sıcak çorba vardı.': ['z4', [26.37, 32.95], [33.42, 34.97], [35.45, 36.79]],
    'Bambular bir anda sustu. Üç gölge yolu kesti; ellerinde sopalar, gözlerinde açlık vardı.': ['z5', [0.08, 5.97], [6.44, 7.35]],
    'Ren ateş yaktı, pirinci pişirdi, herkese bir kâse uzattı. Sopalar birer birer ateşe odun oldu.': ['z5', [14.77, 21.18], [21.66, 24.31]],
    'Başparmağıyla kabzayı itti. Ay ışığı çelikte bir an parladı. Kimse nefes bile almadı; kılıç sessizce kınına döndü.': ['z5', [25.83, 33.34], [33.81, 35.9], [36.38, 36.92]],
    'Dere kabarmış, küçücük bir geyik yavrusu karşıda tek başına kalmıştı. Su her an biraz daha yükseliyordu.': ['z6', [0.08, 6.18]],
    'Halatı ulu bir çınara bağladı ve buz gibi suya daldı. Yavruyu göğsünde taşıdı. Ormanın kıyısında annesi bekliyordu.': ['z6', [14.4, 21.34], [21.82, 23.17]],
    'Karşı kıyıya ninni gibi bir ıslık çaldı, gece boyunca susmadı. Sular çekilince yavru kendi geçti ve burnunu Haku’ya sürttü.': ['z6', [24.69, 32.24], [32.72, 33.95]],
    'Yol ikiye ayrıldı. Biri yepyeni bir tabelayla parlıyor, öbürü yosun tutmuş taşların arasında kayboluyordu.': ['z7', [0.08, 6.24]],
    'Eski yol uzundu ama her dönemeçte bir çeşme, her tepede bir dinlenme taşı vardı. Yorulmadan vardılar.': ['z7', [13.65, 19.91], [20.38, 22.04], [22.51, 23.12]],
    'Yeni yol onları dolandırıp aynı çatala getirdi. Tabelayı boyayan tilki gülmekten yerlere yuvarlandı.': ['z7', [24.65, 30.38], [30.86, 33.2]],
    'Gece yarısı bambular inledi. Kocaman, boynuzlu bir gölge üstlerine doğru büyüdü. Haku şaha kalktı!': ['z8', [0.08, 6.24]],
    'Fener yükseldi, gölge küçüldü, küçüldü… Kuru bir dala takılmış küçücük bir kirpiydi.': ['z8', [13.92, 19.77], [20.25, 21.7]],
    'Gözlerini kapadı, alnını atın alnına dayadı. İkisi birlikte nefes aldı. Gölge, rüzgârda dans eden bambulardan ibaretti.': ['z8', [23.23, 30.75], [31.22, 32.64]],
  }),
  soru: Object.freeze({
    'Gök yarıldı. Köprünün orta direği büyük bir çatırtıyla sele kapıldı; karşı kıyı bir ok atımı uzakta kaldı.': ['z1', [7.99, 13.06]],
    'Sis bir duvar gibi indi. Ren kendi elini göremiyordu; ayağının dibinden yuvarlanan taşın düştüğü yer hiç duyulmadı.': ['z2', [10.54, 15.21]],
    'Bininci basamakta, kınından yarım çıkmış kılıcıyla bir usta bekliyordu. Rüzgâr aralarından kiraz yaprakları savurdu.': ['z3', [10.32, 15.44]],
    'Geçidi kar fırtınası yuttu. Haku titriyor, gece hızla iniyordu. Uzakta ya bir ışık vardı ya da gözleri onu aldatıyordu.': ['z4', [9.06, 14.03]],
    'Bambular bir anda sustu. Üç gölge yolu kesti; ellerinde sopalar, gözlerinde açlık vardı.': ['z5', [8.87, 13.24]],
    'Dere kabarmış, küçücük bir geyik yavrusu karşıda tek başına kalmıştı. Su her an biraz daha yükseliyordu.': ['z6', [7.71, 12.88]],
    'Yol ikiye ayrıldı. Biri yepyeni bir tabelayla parlıyor, öbürü yosun tutmuş taşların arasında kayboluyordu.': ['z7', [7.77, 12.12]],
    'Gece yarısı bambular inledi. Kocaman, boynuzlu bir gölge üstlerine doğru büyüdü. Haku şaha kalktı!': ['z8', [7.77, 12.39]],
  }),
  soz: Object.freeze({
    'Acele eden yolu kaçırır; sakin yürüyen yolu bulur.': ['soz', [0.08, 3.57]],
    'En keskin kılıç, kınında kalandır.': ['soz', [5.1, 7.46]],
    'Paylaşılan pirinç iki karnı da doyurur.': ['soz', [8.98, 11.39]],
    'Sis dağılmaz diye korkma; güneş her sabah yeniden dener.': ['soz', [12.91, 16.74]],
    'Atını dinleyen, kendini de dinler.': ['soz', [18.26, 20.47]],
    'Verilen söz, yolun yarısıdır.': ['soz', [22, 24.01]],
    'Kırılan şey, yeni bir biçim bekler.': ['soz', [25.54, 27.78]],
    'Küçük bir fener, koca bir denizi uyandırır.': ['soz', [29.3, 32]],
    'Yenmek kolaydır; yenmeden dost olmak ustalıktır.': ['soz', [33.52, 36.99]],
    'Yorgun yolcuya bir fincan çay, bir dağ kadar güç verir.': ['soz', [38.52, 42.19]],
    'Korkunun gölgesi kendisinden büyüktür.': ['soz', [43.72, 46.3]],
    'Beklemek de bir adımdır.': ['soz', [47.82, 49.43]],
    'İyilik, geldiği yolu unutmaz.': ['soz', [50.96, 53.06]],
    'Bugünün kiraz çiçeği, yarının hatırasıdır.': ['soz', [54.59, 57.58]],
  }),
});
