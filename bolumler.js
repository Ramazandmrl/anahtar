/*
 * Anahtar · Hikâye bölümleri
 * Her bölümün sahnesi (sahne.js tarifi), anlatımı ve konuşmaları. Günlükler (gunluk.js) bu bölümleri gün gün birleştirir.
 * Konuşmalar: ['g', söz] genç · [sayı, söz] sahnedeki kişi (cast sırası) · ['a0', söz] hayvan (animals sırası)
 * x değerleri gencin durduğu orta noktaya göredir. Telefonda da görünsün diye önemli olanlar ±150 içinde.
 */
'use strict';
window.AnahtarBolumler = (() => {
  const T = {};
  /* B(kimlik, başlık, müzik, sahne(c), anlatımlar, konuşmalar, koşullar) */
  const B = (id, t, m, s, n, d, o = {}) => { T[id] = { id, t, m, s, n, d, ...o }; };
  const BIRD = { ilkbahar: 'kirlangic', yaz: 'kirlangic', sonbahar: 'leylek', kis: 'marti' };

  /* ====================================================================== İŞ GÜNÜ · SABAH */
  B('sb_kahvalti', 'Mutfakta Sabah', 'sabah', () => ({ set: 'mutfak', view: 'still', hero: { x: 28, pose: 'cook', held: 'spoon' }, animals: [{ k: 'kedi', x: -118, color: '#8a8f99' }] }),
    ['Sabah, mutfakta cızırdayan bir tavayla başladı.', 'Demlenen çayın sesi, güne yazılmış ilk dizeydi.', 'Kahvaltıyı hazırlarken gün de yavaş yavaş ısındı.'],
    [[['g', 'Çay demini alsın, gün de güzel gelsin.'], ['a0', 'Miyav!'], ['g', 'Senin payın da hazır küçük hanım.']],
      [['g', 'Kısık ateş, güzel kahvaltının sırrı.'], ['g', 'Güneş mutfağa, ben güne uzanıyorum.'], ['a0', 'Mırrr…']],
      [['g', 'Bir tutam tuz, bir avuç umut.'], ['g', 'Bugün de iyi şeyler pişsin.']]]);
  B('sb_pencere', 'Pencerede İlk Işık', 'sabah', () => ({ set: 'ev', view: 'still', hero: { x: -4, pose: 'watch', held: 'tea' }, animals: [{ k: 'kedi', x: -62, color: '#3a342c' }] }),
    ['İlk çayı pencerenin önünde, uyanan şehri seyrederek içtim.', 'Perdeyi araladım; gün içeri nazik bir misafir gibi girdi.'],
    [[['g', 'Günaydın şehir, bugün bana iyi davran.'], ['g', 'İlk yudum, sabahın en dürüst sözü.'], ['a0', 'Mırrr…']],
      [['g', 'Her pencere, güne açılan bir defter.'], ['a0', 'Miyav!'], ['g', 'Sen de mi seyrediyorsun dostum?']]]);
  B('sb_anne', 'Anne Sesiyle Sabah', 'sabah', () => ({ set: 'ev', view: 'still', hero: { x: -34, pose: 'phone', held: 'phone' }, animals: [{ k: 'serce', x: 150, y: 262 }] }),
    ['Yola çıkmadan annemi aradım; sesi güne dua gibi geldi.', 'Sabahın en güzel randevusu, annemin sesiydi.'],
    [[['g', 'Günaydın anneciğim, sesin yetiyor.'], ['g', 'Merak etme, atkımı da aldım.'], ['g', 'Akşam yine ararım, kendine iyi bak.']],
      [['g', 'Duanı aldım; yolum açık sayılır.'], ['g', 'Senin selamını güne dağıtacağım.']]]);
  B('sb_yuruyus', 'Sabah Yürüyüşü', 'sabah', (c) => ({ set: 'park', view: 'front', animals: [{ k: BIRD[c.season], x: -120, y: 100, span: 70, mode: 'fly' }, { k: BIRD[c.season], x: 118, y: 126, span: 50, mode: 'fly', s: 0.8 }] }),
    ['Güne kısa bir yürüyüşle başladım; zihnim berrak bir göle döndü.', 'Erken kalkıp yürüdüm; şehir o saatte henüz benimdi.'],
    [[['g', 'Sabah yürüyen güne bir adım önde başlar.'], ['g', 'Nefes al; bugün güzel bir gün olacak.']],
      [['g', 'Rüzgâr yüzümde, gün avucumda.'], ['g', 'Adımlar sakin, düşünceler berrak.']]], { dry: true });
  B('sb_hazirlik', 'Aynada Bir Tebessüm', 'sabah', () => ({ set: 'ev', view: 'still', hero: { x: -28, pose: 'arrange' }, animals: [{ k: 'kedi', x: -112, color: '#d98a34' }] }),
    ['Yakamı düzeltip aynaya son bir kez gülümsedim.', 'Hazırlanmak, güne “geliyorum” demekti.'],
    [[['g', 'Yakayı düzelt, niyeti de düzelt.'], ['g', 'En güzel kıyafet, içten bir tebessüm.'], ['a0', 'Miyav!']],
      [['g', 'Anahtar, cüzdan, bir de sabır… tamam.'], ['g', 'Haydi bakalım, gün bizi bekler.']]]);
  B('sb_saksi', 'Sabah Suyu', 'sabah', () => ({ set: 'bahce', view: 'still', hero: { x: -22, pose: 'water', held: 'can' }, animals: [{ k: 'kelebek', x: 70, y: 200 }, { k: 'serce', x: -140, y: 262 }], props: [['flowerbed', 40]] }),
    ['Çıkmadan saksılara su verdim; yapraklar teşekkür etti.', 'Bahçedeki damlalar güne gümüş bir giriş yazdı.'],
    [[['g', 'Susayan her yaprağa bir yudum.'], ['g', 'Siz büyüyün, ben akşama dönerim.']],
      [['g', 'Toprak kokusu en güzel günaydın.'], ['g', 'Küçük bir iyilik, büyük bir huzur.']]], { dry: true, seasons: ['ilkbahar', 'yaz', 'sonbahar'] });
  B('sb_kar', 'İlk İz', 'kar', (c) => ({ set: 'park', view: c.way4(), walk: true, animals: [{ k: 'serce', x: 110, y: 262 }, { k: 'karga', x: -130, y: 262 }] }),
    ['Kapıyı açınca bembeyaz bir sabah karşıladı beni.', 'Karın üstündeki ilk izler benim oldu.'],
    [[['g', 'Karda ilk iz, defterde ilk cümle.'], ['g', 'Ayaz sert ama gönlüm sıcak.']],
      [['g', 'Şehir bugün fısıltıyla konuşuyor.'], ['g', 'Beyaz bir sayfaya adım adım yazıyorum.']]], { snow: true });

  B('sb_kus', 'Serçelere Sofra', 'sabah', () => ({ set: 'bahce', view: 'still', hero: { x: -34, pose: 'feed', held: 'crumbs' }, animals: [{ k: 'serce', x: 34, y: 262 }, { k: 'serce', x: 66, y: 266 }, { k: 'guvercin', x: 108, y: 264 }] }),
    ['Bahçeye kırıntı serptim; serçeler güne ilk teşekkürü etti.', 'Sabah kuşlarına sofra kurmak, güne iyilikle başlamaktı.'],
    [[['g', 'Buyurun dostlar, bereket paylaşılsın.'], ['a0', 'Cik cik!'], ['g', 'Neşeniz bana da bulaştı.']],
      [['g', 'Her sabah bir kırıntı, bir tebessüm.'], ['a1', 'Cik!'], ['g', 'Yarın yine gelin, söz.']]], { dry: true });
  B('sb_defter', 'Üç Güzel Niyet', 'sabah', () => ({ set: 'ev', view: 'still', hero: { x: -62, pose: 'write', held: 'pen' }, animals: [{ k: 'kedi', x: 94, color: '#f0e2c8' }], props: [['desk', -62]] }),
    ['Güne başlamadan deftere üç güzel niyet yazdım.', 'Sabah sessizliğinde kalemim günün haritasını çizdi.'],
    [[['g', 'Sabırlı ol, iyi dinle, çok gülümse.'], ['g', 'Gün bu üç kelimeyle açılsın.']],
      [['g', 'Yazdığım niyet, günümün pusulası.'], ['a0', 'Mırr…'], ['g', 'Seni de listeye ekledim.']],
      [['g', 'Dünün hatasına bir satır, yarına iki.'], ['g', 'Temiz sayfa, hafif gönül.']]]);
  B('sb_siir', 'Sabah Şiiri', 'k:morning', () => ({ set: 'ev', view: 'still', hero: { x: -44, pose: 'read', held: 'book', seat: 'chair' }, animals: [{ k: 'kedi', x: -112, color: '#3a342c' }], props: [['radio', -168]] }),
    ['Çay demlenirken eski bir şiir kitabını araladım.', 'Bir dizeyle uyanmak güne yumuşak bir giriş oldu.'],
    [[['g', '“Sabah, umudun en taze hâli.”'], ['g', 'Bu dizeyi gün boyu cebimde taşırım.']],
      [['g', 'Şiir de çay gibi, demlenince güzel.'], ['a0', 'Miyav!'], ['g', 'Sen de mi dinliyorsun?']]]);
  B('sb_simit', 'Köşedeki Simitçi', 'sabah', () => ({ set: 'carsi', view: 'still', hero: { x: -44, pose: 'offer' }, cast: [{ look: 'simitci', x: 101, dir: -1 }], animals: [{ k: 'guvercin', x: -124, y: 264 }], props: [['simitCart', 60]] }),
    ['Köşedeki simitçiden sabahın altın halkasını aldım.', 'Simitçinin sesi mahallenin çalar saati gibiydi.'],
    [[[0, 'Sıcak sıcak, sabah neşesi!'], ['g', 'Bir tane ver, günüm yuvarlansın.'], [0, 'Hayırlı işler, bereket seninle.']],
      [['g', 'Her sabah aynı köşede, ne güzel.'], [0, 'Köşe aynı, simit her gün taze.'], ['g', 'Ömrün de öyle olsun usta.']]]);
  B('sb_deniz', 'Gün Doğumuna Yürüyüş', 'k:morning', () => ({ set: 'sahil', view: 'back' }),
    ['Güne sahilde, doğan güneşi karşılayarak başladım.', 'Gün doğarken deniz altın bir halıya döndü.'],
    [[['g', 'Güneş doğuyor, içimde de bir şey.'], ['g', 'Her gün doğumu yeni bir fırsat.']],
      [['g', 'Deniz sabah sabah gülümsüyor.'], ['g', 'Ben de ona eşlik edeyim.']]], { dry: true, h: 7 });

  /* ====================================================================== İŞ GÜNÜ · YOL */
  B('yl_komsu', 'Kapıda Uğurlama', 'yol', () => ({ set: 'bahce', view: 'still', hero: { x: -24, pose: 'wave' }, cast: [{ look: 'komsu', x: 56, pose: 'wave', dir: -1 }], animals: [{ k: 'kedi', x: 122, color: '#d98a34' }] }),
    ['Kapıda komşu teyze el salladı; yola iyi dilekle çıktım.', 'Mahalleden çıkarken herkes birbirine hayırlı gün diledi.'],
    [[[0, 'Kapıdan hayırla çık oğlum.'], ['g', 'Duan cebimde, sağ ol teyzem.']],
      [['g', 'Çiçeklerin yine çok güzel.'], [0, 'Su ve sevgi; sırrı bu.'], ['g', 'İnsan için de aynısı.']]], { dry: true });
  B('yl_kopru', 'Rüzgârlı Sahil', 'yol', () => ({ set: 'sahil', view: 'front' }),
    ['Rıhtım boyunca yürürken rüzgâr saçımı taradı.', 'Deniz bir yanımda, şehir öbür yanımda akıp gitti.'],
    [[['g', 'Bir yanım deniz, bir yanım telaş.'], ['g', 'Ben denizden yana adım atıyorum.']],
      [['g', 'Rüzgâr bugün bana yol açıyor.'], ['g', 'Sağ ol, eski yol arkadaşım.']]], { dry: true });
  B('yl_yaprak', 'Altın Kaldırım', 'yol', () => ({ set: 'park', view: 'front' }),
    ['İşe giderken kaldırım altın bir halıya dönmüştü.', 'Yaprakların arasından yürümek güne şiir kattı.'],
    [[['g', 'Hışır hışır; yol bana şarkı söylüyor.'], ['g', 'Her yaprağın bir hikâyesi var.']],
      [['g', 'Güz, kaldırıma halı sermiş.'], ['g', 'Ayaklarım bile nazikleşti.']]], { dry: true, seasons: ['sonbahar'] });
  B('yl_vapur', 'Vapurla İki Yaka', 'deniz', () => ({ set: 'vapur', view: 'still', hero: { x: -22, pose: 'watch', held: 'simit' }, cast: [{ look: 'kaptan', x: 92 }], animals: [{ k: 'marti', x: -104, y: 118, mode: 'fly', span: 56 }, { k: 'marti', x: 56, y: 92, mode: 'fly', span: 88 }, { k: 'marti', x: -118, y: 221, mode: 'dur', s: 0.9 }, { k: 'yunus', x: -58, y: 238 }] }),
    ['Vapurda simidimi martılarla paylaştım; deniz de bize eşlik etti.', 'İki yaka arasında deniz, sabahın aynası gibiydi.'],
    [[['g', 'Deniz, sabahın aynası gibi parlıyor.'], [0, 'Her sefer yeni bir hikâye taşır evlat.'], ['g', 'Benimki de bu sabah başladı kaptan.'], ['a2', 'Gak! Gak!']],
      [[0, 'Bak, yunuslar yolumuzu gözlüyor.'], ['g', 'Sanki “hayırlı işler” diyorlar.'], [0, 'Denize gülümseyen eli boş dönmez.']],
      [['g', 'Kaptan, rüzgâr bugün ne söylüyor?'], [0, 'Acele etme, iskele seni bekler diyor.'], ['g', 'O hâlde çayım soğumadan bir yudum.']]]);
  B('yl_sahil', 'Sahil Yolu', 'yol', (c) => ({ set: 'sahil', view: c.way(), walk: true, animals: [{ k: 'kangal', x: 104 }, { k: 'marti', x: -70, y: 96, mode: 'fly', span: 80 }] }),
    ['İşe sahil yolundan gittim; dalgalar adımlarıma tempo tuttu.', 'Sahil boyunca yürürken şehir uyanıyor, deniz konuşuyordu.'],
    [[['g', 'Dalgalar “acele etme” diyor sanki.'], ['a0', 'Hav!'], ['g', 'Sen de mi işe, vefalı dostum?']],
      [['g', 'Deniz kokusu cebime umut koydu.'], ['g', 'Ufka bakınca dertler küçülüyor.'], ['a0', 'Hav hav!']]], { dry: true });
  B('yl_tren', 'Raylarda Sabah', 'yol', () => ({ set: 'tren', view: 'still', hero: { x: 0, pose: 'read', held: 'newspaper', seat: 'none' }, cast: [{ look: 'dede', x: 112, pose: 'sitTalk', dir: -1, seat: 'stool' }] }),
    ['Trenin penceresinden şehir bir film şeridi gibi aktı.', 'Raylar, sabahın en düzenli kalp atışıydı.'],
    [[[0, 'Evlat, gazete eskir; manzara eskimez.'], ['g', 'Haklısın amca, başımı kaldırayım.'], [0, 'Yolun tadı penceredendir.']],
      [['g', 'Her durak, yeni bir satır gibi.'], [0, 'Biz de satır aralarında yaşlandık.'], ['g', 'Ne güzel yaşlanmışsınız öyle.']]]);
  B('yl_carsi', 'Çarşı Uyanırken', 'yol', () => ({ set: 'carsi', view: 'front', animals: [{ k: 'guvercin', x: -104, y: 266 }, { k: 'guvercin', x: 96, y: 268, color: '#a8aebc' }] }),
    ['Çarşı yeni açılıyordu; kepenk sesleri güne selam verdi.', 'Fırından yükselen koku adımlarımı yavaşlattı.'],
    [[['g', 'Kepenkler açılıyor, umutlar da.'], ['g', 'Günaydın esnaf, bereketli olsun.']],
      [['g', 'Bu koku, sabahın en güzel davetiyesi.'], ['g', 'Selam veren, güne kazançlı başlar.']]], { dry: true });
  B('yl_park', 'Parktan Kestirme', 'yol', (c) => ({ set: 'park', view: c.way4(), walk: true, animals: [{ k: 'sincap', x: 108, y: 262 }, { k: 'guvercin', x: -126, y: 264 }] }),
    ['Parktan kestirme yaptım; kuşlar yolumu gözetledi.', 'Ağaçların altından yürümek, güne yumuşak bir giriş oldu.'],
    [[['g', 'Kestirme yol, en güzel manzaralı olan.'], ['g', 'Sincap kardeş, sen de mi geç kaldın?']],
      [['g', 'Her ağaç eski bir tanıdık gibi.'], ['g', 'Bu sabah kuşlar bana selam veriyor.']]], { dry: true });
  B('yl_durak', 'Durakta Selam', 'yol', () => ({ set: 'park', view: 'still', hero: { x: -22, pose: 'stand' }, cast: [{ look: 'komsu', x: 34 }], animals: [{ k: 'serce', x: -120, y: 262 }], props: [['busStop', 4]] }),
    ['Durakta komşu teyzeyle karşılaştım; iki cümle bir tebessüm oldu.', 'Otobüsü beklerken komşuyla sohbet, bekleyişi kısalttı.'],
    [[[0, 'Hayırlı işler oğlum, yüzün aydınlık.'], ['g', 'Sayende teyzeciğim, selamın uğurlu.'], [0, 'Akşama börek var, kapıyı çalarsın.'], ['g', 'Börek varsa işim erken biter!']],
      [[0, 'Otobüs geç, muhabbet vaktinde.'], ['g', 'Bazen gecikmek de güzelmiş.'], [0, 'Acele eden yolun güzelini kaçırır.']]]);
  B('yl_tramvay', 'Tramvay ve Keman', 'yol', () => ({ set: 'carsi', view: 'still', hero: { x: -36, pose: 'watch' }, cast: [{ look: 'muzisyen', x: 70, pose: 'violin', held: 'violin', dir: -1 }], props: [['tram', 0], ['notes', 90]] }),
    ['Nostaljik tramvay geçerken bir kemancı sokağı şiire çevirdi.', 'Tramvayın çıngırağı, kemanın sesine karıştı.'],
    [[[0, 'Bir sabah ezgisi, yolun açık olsun.'], ['g', 'Notaların cebime düştü, sağ ol.'], [0, 'Müzik paylaştıkça çoğalır dostum.']],
      [['g', 'Bu melodi hangi şehirden?'], [0, 'Kalbin şehrinden; haritada yok.'], ['g', 'O hâlde oraya sık sık uğrarım.']]], { dry: true });
  B('yl_yagmur', 'Şemsiyenin Altında', 'yagmur', (c) => ({ set: 'park', view: c.way4(), walk: true, hero: { held: 'umbrella' }, animals: [{ k: 'guvercin', x: 114, y: 264 }] }),
    ['Yağmurda yürüdüm; damlalar şemsiyeme şiir okudu.', 'İnce yağmur, yolu gümüş bir kurdeleye çevirdi.'],
    [[['g', 'Yağmur yağsın, içimdeki toz da gitsin.'], ['g', 'Şemsiyem küçük, neşem geniş.']],
      [['g', 'Her damla ayrı bir nota.'], ['g', 'Islak sokakta adımlar daha derin.']]], { wet: true });
  B('yl_kar', 'Karlı Çarşı', 'kar', (c) => ({ set: 'carsi', view: c.way(), walk: true, animals: [{ k: 'kopekSiyah', x: 104 }] }),
    ['Karlı sokakta yürümek, masalın içinden geçmek gibiydi.', 'Çarşının çatıları şeker serpilmiş gibiydi.'],
    [[['g', 'Her adım, karda bir imza.'], ['a0', 'Hav!'], ['g', 'Üşüdün mü dostum? Gel yanımdan.']],
      [['g', 'Kestaneci amca, akşam sana uğrarım.'], ['g', 'Kar, şehrin sesini pamuğa sardı.']]], { snow: true });

  /* ====================================================================== İŞ GÜNÜ · İŞ */
  B('is_dosya', 'Uçuşan Dosyalar', 'is', (c) => ({ set: 'ofis', view: 'still', hero: { x: -62, pose: 'type' }, cast: [{ look: c.col, x: 96, pose: 'type', dir: 1 }], props: [['desk', -62], ['desk', 96], ['paperPlanes', 0]] }),
    ['Dosyalar masadan masaya kuş gibi uçtu; her biri yuvasını buldu.', 'İşin yoğunluğu, sabırla çözülen bir bulmaca gibiydi.', '{col} ile omuz omuza verdik; yığın yavaş yavaş eridi.'],
    [[['g', 'Dosyalar kuş gibi, hepsi yuvasını arıyor.'], [0, 'Birini yakaladım, yerine konduruyorum!'], ['g', 'Düzenli masa, ferah zihin demek.'], [0, 'Öğlene kadar gökyüzü boşalır.']],
      [[0, 'Bu rapor bitmez sandım, bitiyor.'], ['g', 'Adım adım gidince dağ da yol olur.'], [0, 'Bunu panoya yazalım bence.']],
      [['g', 'Her imza, bir söz; dikkatli atalım.'], [0, 'Sen okurken ben sıralıyorum.'], ['g', 'İki el, bir düzen; ne güzel.']]]);
  B('is_toplanti', 'Toplantı Masası', 'is', (c) => ({ set: 'toplanti', view: 'still', hero: { x: 30, pose: 'point' }, cast: [{ look: 'mudur', x: -134, pose: 'sit', dir: 1 }, { look: c.col, x: -84, pose: 'write', held: 'pen', dir: 1 }], props: [['meetingTable', -58]] }),
    ['Toplantıda fikirler tek tek masaya kondu; en güzeli en sade olanıydı.', 'Herkes bir cümle ekledi; plan ortak bir şiire dönüştü.'],
    [[['g', 'Hedef yüksek, adımlarımız sağlam olsun.'], [0, 'Peki ilk adım ne olacak?'], ['g', 'Dinlemek; en iyi plan oradan doğar.'], [1, 'Not aldım: önce dinlemek.']],
      [[0, 'Güzel plan ama zaman dar.'], ['g', 'Dar zaman, net düşünmeyi öğretir.'], [0, 'O hâlde yola çıkıyoruz.'], [1, 'Takvimi şimdiden çiziyorum.']],
      [[1, 'Bir sorun var: ya yetişmezse?'], ['g', 'Birlikte bölersek her yük hafifler.'], [0, 'İşte ekip böyle konuşur.']]]);
  B('is_sunum', 'Sunum Zamanı', 'is', () => ({ set: 'toplanti', view: 'still', hero: { x: 22, pose: 'present' }, cast: [{ look: 'mert', x: -134, pose: 'sit', dir: 1 }, { look: 'selin', x: -84, pose: 'sit', dir: 1 }], props: [['meetingTable', -60]] }),
    ['Sunum boyunca grafikler yükseldikçe yüzler aydınlandı.', 'Heyecan ilk cümlede kaldı; gerisi su gibi aktı.'],
    [[['g', 'Bu eğri, sabrın çizdiği bir yol.'], [1, 'Rakamlar ilk kez bu kadar güzel konuştu.'], ['g', 'Arkasında herkesin emeği var.'], [0, 'Bu alkış hak edildi!']],
      [['g', 'Küçük adımlar, büyük bir tablo.'], [0, 'Bu tabloyu duvara asmalı.'], ['g', 'Yeni sayfa için hazırız.']]]);
  B('is_stajyer', 'Yeni Bir Yolcu', 'is', () => ({ set: 'ofis', view: 'still', hero: { x: 26, pose: 'point' }, cast: [{ look: 'stajyer', x: -104, pose: 'write', held: 'pen', dir: 1 }], props: [['desk', -104], ['whiteboard', 108, 'DERS']] }),
    ['Yeni stajyere işin inceliklerini anlattım; öğretirken ben de öğrendim.', 'Yeni gelen arkadaşın merakı, odaya taze hava gibi doldu.'],
    [[['g', 'Hatadan korkma, sormaktan hiç korkma.'], [0, 'Peki ya yanlış sorarsam?'], ['g', 'Yanlış soru yok, yarım kalan merak var.'], [0, 'Bunu defterimin başına yazdım.']],
      [[0, 'Her şeyi hemen öğrenebilecek miyim?'], ['g', 'Ağaç da bir günde gölge vermez.'], [0, 'O hâlde sabırla büyürüm.']]]);
  B('is_saha', 'Sahada Bir Gün', 'yol', (c) => ({ set: c.season === 'yaz' ? 'antik' : 'koy', view: c.way(), walk: true, hero: { held: 'paper' }, cast: [{ look: 'rehber', x: 54 }], animals: [{ k: 'kangal', x: -96 }] }),
    ['Saha çalışmasında toprak yol, masa başının unutturduğunu hatırlattı.', 'Dosyayı elime alıp yola düştüm; gerçek, yerinde konuşurdu.'],
    [[[0, 'Harita bir şey söyler, toprak başka.'], ['g', 'İkisini de dinlersek doğruyu buluruz.'], [0, 'Yerliye sormadan karar verme.']],
      [['g', 'Ayakkabım tozlandı ama zihnim açıldı.'], [0, 'İyi iş, temiz ayakkabıyla olmaz.']]], { dry: true });
  B('is_evden', 'Evden Çalışma', 'is', () => ({ set: 'ev', view: 'still', hero: { x: -66, pose: 'type' }, animals: [{ k: 'kedi', x: 96, color: '#d98a34' }], props: [['desk', -66]] }),
    ['Bugün evden çalıştım; kedi, toplantıların gizli üyesiydi.', 'Evde çalışmak, çayın sıcağıyla ekranın ışığını buluşturdu.'],
    [[['g', 'Klavyede patiler; yeni bir imza daha.'], ['a0', 'Miyav!'], ['g', 'Haklısın, mola vakti gelmiş.']],
      [['g', 'Bu rapor sana da okunacak hazır ol.'], ['a0', 'Mırrr…'], ['g', 'Onay geldi, gönderiyorum.']]]);
  B('is_seminer', 'Seminer Defteri', 'is', () => ({ set: 'kutuphane', view: 'still', hero: { x: -70, pose: 'write', held: 'pen' }, cast: [{ look: 'ogretmen', x: 44, pose: 'present', dir: -1 }], props: [['desk', -70]] }),
    ['Bir seminerde yeni şeyler öğrendim; zihnimde pencereler açıldı.', 'Defterimin sayfaları, yeni fikirlerle doldu.'],
    [[[0, 'Bilgi paylaşınca eksilmez, büyür.'], ['g', 'Defterim doldu, merakım arttı.'], [0, 'Öğrenmek yaşın değil, gönlün işi.']],
      [['g', 'Bir soru: bunu işe nasıl taşırız?'], [0, 'Her gün küçük bir deneyle.'], ['g', 'Yarın ilk denemeyi yapıyorum.']]]);
  B('is_seyahat', 'İş Yolculuğu', 'yol', () => ({ set: 'tren', view: 'still', hero: { x: 0, pose: 'write', held: 'pen', seat: 'none' }, cast: [{ look: 'mudur', x: 112, pose: 'sitTalk', dir: -1, seat: 'stool' }] }),
    ['İş yolculuğunda tren, tekerlek sesiyle fikirlerimi sıraya dizdi.', 'Pencereden akan manzaraya karşı raporumu yazdım.'],
    [[[0, 'Yolda yazılan rapor daha cesur olur.'], ['g', 'Manzara da bana yol gösteriyor.']],
      [[0, 'Yarınki görüşme için hazır mısın?'], ['g', 'Hazırım; sözümüz net, niyetimiz iyi.'], [0, 'Gerisi zaten gelir.']]]);
  B('is_arsiv', 'Arşivin Sessizliği', 'is', () => ({ set: 'kutuphane', view: 'still', hero: { x: -24, pose: 'arrange', held: 'book' }, cast: [{ look: 'sahaf', x: 82, held: 'book' }], props: [['books', -96], ['books', 44]] }),
    ['Arşivde eski dosyaların üstünden zamanın tozunu üfledim.', 'Raflar arasında geçmiş, usulca bugüne selam verdi.'],
    [[[0, 'Eski kâğıt sabırla konuşur.'], ['g', 'Her dosyada birinin emeği saklı.'], [0, 'Saygıyla dokun, geçmiş ince kâğıttır.']],
      [['g', 'Bu imza kimbilir hangi sabahtan.'], [0, 'O sabahın umudu hâlâ üstünde.']]]);
  B('is_gorusme', 'Çaylı Görüşme', 'mola', () => ({ set: 'ofis', view: 'still', hero: { x: -50, pose: 'sitTalk' }, cast: [{ look: 'selin', x: 50, pose: 'sitTalk', dir: -1 }], props: [['table', 0]] }),
    ['Görüşmede söz sözü açtı; güven, bir bardak çayla pekişti.', 'Masanın iki yanında iki fikir, ortada tek bir niyet vardı.'],
    [[[0, 'Sözünüze güvenebilir miyiz?'], ['g', 'Sözümüz imzamızdan önce gelir.'], [0, 'O zaman anlaştık.'], ['g', 'Hayırlı olsun, emek bizden.']],
      [['g', 'Önce sizi dinleyelim.'], [0, 'İlk kez böyle başlayan bir görüşme.'], ['g', 'İyi dinleyen yarı yolu bitirir.']]]);
  B('is_mesai', 'Uzayan Mesai', 'gece', () => ({ set: 'ofis', view: 'still', hero: { x: -44, pose: 'write', held: 'pen' }, props: [['desk', -44], ['files', 80], ['coffeeCorner', -150]] }),
    ['Mesai uzadı; şehrin ışıkları penceremde arkadaş oldu.', 'Herkes gitti; geriye lambam, kahvem ve son sayfa kaldı.'],
    [[['g', 'Son sayfa, sonra ev yolu.'], ['g', 'Karanlıkta bile emek ışık saçar.']],
      [['g', 'Şehir uyurken ben cümle topluyorum.'], ['g', 'Bitti! Yarına temiz bir masa.']]], { h: 19 });
  B('is_ekip', 'Ekip Neşesi', 'is', (c) => ({ set: 'ofis', view: 'still', hero: { x: -14, pose: 'stand', held: 'coffee' }, cast: [{ look: c.col, x: 62, held: 'paper' }, { look: 'stajyer', x: -90, pose: 'wave' }] }),
    ['Ekipçe zor bir sorunu çözdük; sevinç kahve kokusuna karıştı.', 'Birlikte düşününce düğümler kendiliğinden çözüldü.'],
    [[[0, 'Çözdük! Bu iş artık akıyor.'], ['g', 'Tek akıl yürür, birlikte akıl uçar.'], [1, 'Bugünü takvime işaretliyorum!']],
      [['g', 'Bu başarı hepimizin imzası.'], [0, 'Kutlamaya birer kahve daha?'], [1, 'Benimki köpüklü olsun!']]]);
  B('is_telefon', 'Telefonlar Susmayınca', 'is', (c) => ({ set: 'ofis', view: 'still', hero: { x: -40, pose: 'phone', held: 'phone' }, cast: [{ look: c.col, x: 96, pose: 'type', dir: 1 }], props: [['desk', 96]] }),
    ['Telefonlar üst üste geldi; her sesin ardında bir çözüm bekliyordu.', 'Gün telefon sesleriyle doldu; sabır en iyi yardımcıydı.'],
    [[['g', 'Buyurun, sizi dinliyorum.'], ['g', 'Merak etmeyin, birlikte hallederiz.'], [0, 'Sakin sesin ofisi de sakinleştirdi.']],
      [['g', 'Haklısınız, hemen ilgileniyorum.'], [0, 'Kahveni tazeledim, hak ettin.'], ['g', 'Bir yudum, sonra sıradaki ses.']]]);

  /* ====================================================================== İŞ GÜNÜ · ÖĞLE */
  B('og_cay', 'Çay Molası', 'mola', () => ({ set: 'ofis', view: 'still', hero: { x: -34, pose: 'stand', held: 'tea' }, cast: [{ look: 'cayci', x: 76, pose: 'offer', held: 'tray', dir: -1 }], props: [['teaStand', 76, 'ÇAY OCAĞI']] }),
    ['Çay molasında dertler demlendi, kahkahalar köpürdü.', 'Çaycının tepsisi ofisin en neşeli durağıydı.'],
    [[[0, 'Tavşankanı mı olsun, her zamanki gibi?'], ['g', 'Her zamanki; günün özeti bardakta.'], [0, 'Bir bardak çay, bin derde ilaç.'], ['g', 'Sen çok yaşa usta.']],
      [[0, 'Bugün yüzün biraz yorgun.'], ['g', 'Bir çayın geçiremeyeceği yorgunluk mu?'], [0, 'İki bardak yaparız o zaman.']]]);
  B('og_simit', 'Deniz Kenarında Simit', 'deniz', () => ({ set: 'sahil', view: 'still', hero: { x: -62, pose: 'sitEat', held: 'simit', seat: 'bench' }, cast: [{ look: 'simitci', x: 105, dir: -1 }], animals: [{ k: 'marti', x: -130, y: 262.5, mode: 'dur' }, { k: 'marti', x: 20, y: 100, mode: 'fly', span: 90 }], props: [['simitCart', 64]] }),
    ['Öğlen deniz kenarında simit yedim; martılar sofraya ortak oldu.', 'Bir simit, bir deniz manzarası: en zengin öğle.'],
    [[['g', 'Simit sıcak, deniz serin; mola tamam.'], ['a0', 'Gak!'], ['g', 'Peki peki, bir lokma da senin.'], [0, 'Paylaşılan simit iki kat tatlı.']],
      [[0, 'Susamı bol, hikâyesi de bol.'], ['g', 'Hikâyeni de sar, yanında yiyeyim.'], [0, 'Her sabah denize bakarım, o yeter.']]], { dry: true });
  B('og_balikci', 'Rıhtımda Sabır', 'deniz', () => ({ set: 'sahil', view: 'still', hero: { x: -50, pose: 'stand' }, cast: [{ look: 'balikci', x: 40, pose: 'fish', held: 'rod', dir: 1 }], animals: [{ k: 'kedi', x: -122, color: '#8a8f99' }, { k: 'marti', x: 90, y: 104, mode: 'fly', span: 60 }], props: [['fishBucket', 4]] }),
    ['Rıhtımda bir balıkçı sabrın en güzel dersini verdi.', 'Balıkçının yanında zaman, misina kadar ince aktı.'],
    [[[0, 'Balık gelmese de deniz gelir, o yeter.'], ['g', 'Demek sabrın da bir balığı var.'], [0, 'Bekleyen, sessizliğin tadını alır.']],
      [['g', 'Bugün kısmet nasıl usta?'], [0, 'Kovada üç balık, gönülde bin huzur.'], ['a0', 'Miyaav!'], [0, 'Tamam, biri de sana.']]], { dry: true });
  B('og_sahaf', 'Sahafta Eski Kokular', 'mola', () => ({ set: 'carsi', view: 'still', hero: { x: -42, pose: 'watch', held: 'book' }, cast: [{ look: 'sahaf', x: 60, dir: -1 }], animals: [{ k: 'kedi', x: 140, color: '#3a342c' }], props: [['bookstall', 60, 'SAHAF']] }),
    ['Öğle vakti sahafa uğradım; eski kitaplar yeni şeyler fısıldadı.', 'Sahafın tezgâhında bir hikâye beni buldu.'],
    [[[0, 'Her kitabın sahibi vardır, seni bekliyormuş.'], ['g', 'Sayfası sararmış, sözü taptaze.'], [0, 'İyi kitap eskimez evlat.']],
      [['g', 'Bu kitabın kenarında notlar var.'], [0, 'Eski okurun selamı; oku ve yaşat.'], ['g', 'Ben de bir not bırakırım.']]], { dry: true });
  B('og_muzik', 'Sokak Konseri', 'gezi', () => ({ set: 'carsi', view: 'still', hero: { x: -46, pose: 'watch' }, cast: [{ look: 'muzisyen', x: 54, pose: 'violin', held: 'violin', dir: -1 }], animals: [{ k: 'guvercin', x: -120, y: 264 }], props: [['notes', 66]] }),
    ['Bir sokak müzisyeni öğleyi konsere çevirdi.', 'Kemanın sesi kalabalığın arasında bir pencere açtı.'],
    [[[0, 'Bu ezgi yorgun yüreklere gelsin.'], ['g', 'Yüreğim alkışlıyor, sağ ol.'], [0, 'Dinleyen olunca keman daha güzel söyler.']],
      [['g', 'Bir parça da umut çalar mısın?'], [0, 'Zaten bütün parçalar onun için.']]], { dry: true });
  B('og_kestane', 'Kestane Molası', 'mola', () => ({ set: 'carsi', view: 'still', hero: { x: -44, pose: 'eat', held: 'kese' }, cast: [{ look: 'kestaneci', x: 101, dir: -1 }], props: [['kestaneCart', 60]] }),
    ['Kestane kokusu öğle vaktini sımsıcak yaptı.', 'Dumanı tüten kestaneler elimi de içimi de ısıttı.'],
    [[[0, 'Kestane kebap, gönül sıcacık!'], ['g', 'Elim ısındı, içim de.'], [0, 'Soğuğa karşı en tatlı çare bu.']],
      [['g', 'Amca, bu koku ta ofise geldi.'], [0, 'Koku davetiyedir, gelen kazanır.']]], { seasons: ['sonbahar', 'kis'] });
  B('og_dondurma', 'Külahta Yaz', 'gezi', () => ({ set: 'sahil', view: 'still', hero: { x: -46, pose: 'eat', held: 'cone' }, cast: [{ look: 'dondurmaci', x: 105, pose: 'wave', dir: -1 }], animals: [{ k: 'marti', x: -120, y: 98, mode: 'fly', span: 60 }], props: [['dondurmaCart', 64]] }),
    ['Maraş dondurması uzadıkça uzadı, yaz da onunla.', 'Dondurmacının çıngırağı öğle sıcağını güldürdü.'],
    [[[0, 'İsteyen çıngırağı yakalasın!'], ['g', 'Oyununa yenildim ustam.'], [0, 'Gülmek, dondurmanın en tatlı yanı.']],
      [['g', 'Hızlı olsun, güneş acele ediyor.'], [0, 'Yazın tadı yavaş yenir evlat.']]], { dry: true, seasons: ['yaz'] });
  B('og_cicek', 'Çiçekçinin Renkleri', 'gezi', () => ({ set: 'carsi', view: 'still', hero: { x: -38, pose: 'offer' }, cast: [{ look: 'cicekci', x: 62, dir: -1 }], animals: [{ k: 'kelebek', x: 10, y: 186 }], props: [['flowerStall', 62]] }),
    ['Çiçekçinin tezgâhında renkler yarışıyordu.', 'Bir demet çiçek bakmak bile günü aydınlattı.'],
    [[[0, 'Bir demet umut sarayım mı sana?'], ['g', 'Sar teyze, masama bahar götüreyim.'], [0, 'Çiçek veren el gül kokar.']],
      [['g', 'En çok hangisi mutlu eder?'], [0, 'İçinden gelerek vereceğin.']]], { seasons: ['ilkbahar', 'yaz'] });
  B('og_park', 'Bankta Öğle', 'mola', () => ({ set: 'park', view: 'still', hero: { x: -20, pose: 'sitEat', held: 'bread', seat: 'bench' }, animals: [{ k: 'guvercin', x: 62, y: 264 }, { k: 'guvercin', x: 98, y: 266, color: '#c9ced8' }, { k: 'sincap', x: -118, y: 262 }] }),
    ['Parkta bir bankta yemeğimi yedim; güvercinler misafirim oldu.', 'Öğle arasında parkın yeşili gözlerimi dinlendirdi.'],
    [[['g', 'Buyurun dostlar, sofra sizin.'], ['a0', 'Guuu…'], ['g', 'Küçük sofra, büyük bereket.']],
      [['g', 'Sincap, senin payın şu kırıntı.'], ['g', 'Bir mola, bir nefes, yeniden güç.']]], { dry: true });
  B('og_kutuphane', 'Sessiz Öğle', 'mola', () => ({ set: 'kutuphane', view: 'still', hero: { x: -36, pose: 'read', held: 'book', seat: 'bench' }, cast: [{ look: 'elif', x: 78, pose: 'read', held: 'book', dir: -1, seat: 'chair' }] }),
    ['Öğle arasında kütüphanenin sessizliği en iyi dinlenmeydi.', 'Raflar arasında yarım saat, bir hafta sonu kadar uzundu.'],
    [[[0, 'Dinle: “Sabır, zamanın dilidir.”'], ['g', 'Güzelmiş, altını çizelim.'], [0, 'Kütüphanede fısıltı bile şiirdir.']],
      [['g', 'Bu bölüm beni anlatıyor sanki.'], [0, 'İyi kitap herkese ayrı ayrı yazılır.']]]);
  B('og_yagmur', 'Yağmuru Dinlerken', 'yagmur', () => ({ set: 'ofis', view: 'still', hero: { x: -6, pose: 'watch', held: 'coffee' }, cast: [{ look: 'elif', x: -88, held: 'coffee', dir: 1 }] }),
    ['Yağmuru camdan seyrederek kahvemizi içtik.', 'Camdaki damlalar, öğle arasına bir sonat çaldı.'],
    [[[0, 'Cam, yağmurun nota kâğıdı gibi.'], ['g', 'Dinle, bir adagio çalıyor.']],
      [['g', 'Yağmur, düşünceleri de yıkıyor.'], [0, 'O yüzden herkes biraz daha sakin.']]], { wet: true });

  /* ====================================================================== AKŞAM */
  B('ak_gunbatimi', 'Gün Batımı Sahili', 'aksam', (c) => ({ set: 'sahil', view: c.way4(), walk: true, cast: [{ look: c.ark, x: 54 }], animals: [{ k: 'kangal', x: -96 }, { k: 'marti', x: 20, y: 94, mode: 'fly', span: 80 }] }),
    ['Akşamüstü sahilde yürüdük; gün batımı denize gül yaprağı serpti.', 'Akşamın turuncusunda yorgunluk eriyip gitti.'],
    [[[0, 'Gün batımı aynı rengi iki kez boyamıyor.'], ['g', 'O yüzden her akşam bakılası.'], [0, 'Yorgunluk ufkun ardında kaldı.']],
      [['g', 'Bak, deniz gül rengine döndü.'], [0, 'Gün, veda etmeyi biliyor.'], ['g', 'Biz de yarına gülümseyerek gidelim.']]], { dry: true, h: 18 });
  B('ak_sofra', 'Akşam Sofrası', 'aksam', () => ({ set: 'mutfak', view: 'still', hero: { x: 34, pose: 'cook', held: 'spoon' }, cast: [{ look: 'anne', x: -136, pose: 'sitEat', dir: 1 }, { look: 'baba', x: -14, pose: 'sitTalk', dir: -1 }], props: [['sofra', -76]] }),
    ['Akşam sofrasında günün hikâyeleri tabak tabak paylaşıldı.', 'Evde bir sofra, dünyanın en sıcak limanıydı.'],
    [[[0, 'Hoş geldin oğlum, otur dinlen.'], ['g', 'Sizi görünce yorgunluk uçtu.'], [1, 'Anlat bakalım, günün nasıl geçti?'], ['g', 'Güzeldi; en güzeli şimdi.']],
      [[1, 'Bu çorbanın dumanı bile tatlı.'], ['g', 'İçinde annemin sabrı var.'], [0, 'Biraz da sizin sevginiz.']]], { h: 20 });
  B('ak_ney', 'Neyin Nefesi', 'mola', () => ({ set: 'bahce', view: 'still', hero: { x: -24, pose: 'ney', held: 'ney', seat: 'stool' }, animals: [{ k: 'baykus', x: 142, y: 146 }, { k: 'oturankurt', x: 74, mode: 'look' }], props: [['notes', -6]] }),
    ['Akşam bahçede neyimi üfledim; gece sesime eşlik etti.', 'Ney ağladıkça içimdeki günün tozu kalktı.'],
    [[['g', 'Neyim ağlar, gönlüm ferahlar.'], ['a1', 'Auuuu…'], ['g', 'Sen de katıldın demek yoldaşım.'], ['a0', 'Huu huu…']],
      [['g', 'Her nefes, gökyüzüne bir mektup.'], ['a0', 'Huu…'], ['g', 'Gece bile dinliyor.']]], { dry: true, h: 21 });
  B('ak_kitap', 'Lamba ve Kitap', 'k:gymnopedie', (c) => ({ set: 'ev', view: 'still', hero: { x: -40, pose: 'read', held: 'book', seat: 'chair' }, animals: [{ k: 'kedi', x: -104, color: '#3a342c' }], props: c.season === 'kis' || c.season === 'sonbahar' ? [['stove', -168]] : [] }),
    ['Gece, lambanın altında bir kitapla kapandı.', 'Sayfalar döndükçe gün usulca uykuya hazırlandı.'],
    [[['g', 'Bir sayfa daha, sonra uyku.'], ['a0', 'Mırrr…'], ['g', 'Kitap, yorgunluğun yastığıdır.']],
      [['g', 'Bu cümle yarına da yeter.'], ['g', 'Ayracı koy, rüyada devam ederiz.']]], { h: 22 });
  B('ak_arkadas', 'Eski Dostla Çay', 'koy', (c) => ({ set: 'carsi', view: 'still', hero: { x: -52, pose: 'sitTalk', seat: 'stool' }, cast: [{ look: c.ark, x: 52, pose: 'tea', held: 'tea', dir: -1, seat: 'stool' }], props: [['lights', 0], ['table', 0]] }),
    ['Eski bir dostla çay içtik; yıllar bir yudumda kısaldı.', 'Çarşının ışıkları altında muhabbet demlendi.'],
    [[[0, 'Hâlâ aynı gülüyorsun, biliyor musun?'], ['g', 'Dostun yanında insan yaşlanmaz.'], [0, 'Çaylar benden, sohbet senden.']],
      [['g', 'Şu gün bir de seninle bitsin dedim.'], [0, 'İyi ettin; dertler paylaşınca küçülür.'], ['g', 'Sevinçler de büyür.']]], { dry: true, h: 20 });
  B('ak_yildiz', 'Yıldız Nöbeti', 'k:moonlight', () => ({ set: 'park', view: 'still', hero: { x: -12, pose: 'stars', seat: 'bench' }, animals: [{ k: 'kedi', x: 118, color: '#8a8f99' }] }),
    ['Bir bankta oturup yıldızları saydım; gece sessiz bir koro gibiydi.', 'Gökyüzü, geceye gümüş notlar serpmişti.'],
    [[['g', 'Yıldızlar, geceye yazılmış dipnotlar.'], ['a0', 'Mırr…'], ['g', 'Sen de mi göğü okuyorsun?']],
      [['g', 'Bak, biri kaydı! Dileğim saklı kalsın.'], ['g', 'Gökyüzü bu gece çok cömert.']]], { dry: true, h: 22 });
  B('ak_savasci', 'Kurt ve Savaşçı', 'orman', () => ({ set: 'park', view: 'right', walk: true, cast: [{ look: 'savasci', x: -66 }], animals: [{ k: 'wolf', x: 98 }] }),
    ['Akşam yürüyüşünde eski zamanlardan bir savaşçı ile kurdu yoldaş oldu.', 'Geçmiş, bir savaşçının adımlarında yanıma yürüdü.'],
    [[[0, 'Selam olsun bugünün yolcusu!'], ['g', 'Aleyküm selam ata yadigârı.'], [0, 'Yorulunca ufka bak, yol orada.'], ['g', 'Adımın adımımda olsun.']],
      [['g', 'Sizin zamanınızda yol nasıldı?'], [0, 'Uzundu ama yoldaş sağlamdı.'], ['a0', 'Auuuu…'], ['g', 'Yoldaşın da hâlâ yanında.']]], { h: 21 });
  B('ak_kurt', 'Ay ve Kurt', 'gece', () => ({ set: 'bahce', view: 'still', hero: { x: -34, pose: 'sit', seat: 'rock' }, animals: [{ k: 'oturankurt', x: 64, mode: 'howl' }] }),
    ['Gece bir kurt gelip yanımda nöbet tuttu; ay ikimize de ışık verdi.', 'Bozkurt aya seslendi; ben de içimden eşlik ettim.'],
    [[['a0', 'Auuuu…'], ['g', 'Aya selam söyle dostum.'], ['g', 'Birlikte susmak da bir sohbet.']],
      [['g', 'Yolun uzak mı, yoldaş?'], ['a0', 'Auuu…'], ['g', 'Benim de; bu gece dinlenelim.']]], { dry: true, h: 22 });
  B('ak_soba', 'Soba Başı Masalı', 'gece', () => ({ set: 'ev', view: 'still', hero: { x: -74, pose: 'sitTalk', seat: 'chair' }, cast: [{ look: 'nine', x: 20, pose: 'tea', held: 'tea', dir: -1, seat: 'chair' }], animals: [{ k: 'kedi', x: -122, color: '#d98a34' }], props: [['stove', -170], ['table', -26]] }),
    ['Soba başında nineyle sohbet; masalların en sıcağı oradaydı.', 'Sobanın çıtırtısına ninemin sesi karıştı.'],
    [[[0, 'Kış gecesi uzundur, masal ister.'], ['g', 'Anlat nineciğim, kulağım sende.'], [0, 'Bir varmış bir yokmuş, sabreden varmış.'], ['g', 'İşte en sevdiğim kahraman.']],
      [[0, 'Isınan yalnız eller değildir yavrum.'], ['g', 'Gönül de ısınıyor nineciğim.'], ['a0', 'Mırrr…']]], { seasons: ['kis', 'sonbahar'], h: 21 });
  B('ak_mahalle', 'Mahalle Işıkları', 'aksam', () => ({ set: 'carsi', view: 'front' }),
    ['Mahalle ışıkları yanarken eve doğru yürüdüm.', 'Pencereler tek tek aydınlandı; ev yolu şiire döndü.'],
    [[['g', 'Her pencerede bir hikâye yanıyor.'], ['g', 'Eve dönüş, günün en güzel cümlesi.']],
      [['g', 'Yorgunluk omuzda, huzur cebimde.'], ['g', 'Anahtarım hazır, kapım sıcak.']]], { dry: true, h: 19 });
  B('ak_anne_telefon', 'İyi Geceler Anne', 'gece', () => ({ set: 'ev', view: 'still', hero: { x: -34, pose: 'phone', held: 'phone' }, animals: [{ k: 'kedi', x: -110, color: '#8a8f99' }] }),
    ['Geceyi annemle konuşarak kapattım.', 'Günün son sözü yine annemindi.'],
    [[['g', 'Anneciğim, gün bitti, sesin kaldı.'], ['g', 'Duanı aldım, huzurla uyurum.'], ['a0', 'Mırr…']],
      [['g', 'Bugün seni çok andım.'], ['g', 'En yakın zamanda bir sofrada buluşalım.']]], { h: 22 });
  B('ak_yagmur', 'Yağmurlu Akşam', 'yagmur', (c) => ({ set: 'sahil', view: c.way4(), walk: true, hero: { held: 'umbrella' }, animals: [{ k: 'marti', x: 80, y: 100, mode: 'fly', span: 70 }] }),
    ['Yağmurlu akşamda sahil gümüş bir yola dönüştü.', 'Lambalar ıslak kaldırımda ikiye katlandı.'],
    [[['g', 'Yağmur, şehrin yorgunluğunu siliyor.'], ['g', 'Islansın ayaklar, ferahlasın gönül.']],
      [['g', 'Damlalar denize kavuşuyor.'], ['g', 'Her yol sonunda bir denize çıkar.']]], { wet: true, h: 19 });
  B('ak_pencere', 'Gece Penceresi', 'k:prelude', () => ({ set: 'ev', view: 'still', hero: { x: -2, pose: 'watch', held: 'tea' } }),
    ['Pencereden gece şehrini seyrederek günü uğurladım.', 'Son çayımı şehrin ışıklarına karşı içtim.'],
    [[['g', 'Işıklar tek tek uyuyor, şehir dinleniyor.'], ['g', 'Yarına selam, bu geceye huzur.']],
      [['g', 'Gün bitti ama iyiliği kaldı.'], ['g', 'Her akşam, yeni bir sabahın sözü.']]], { h: 22 });
  B('ak_pazar_donusu', 'Fileyle Eve', 'yol', (c) => ({ set: 'carsi', view: c.way4(), walk: true, hero: { held: 'bag' }, cast: [{ look: 'komsu', x: 56 }] }),
    ['İş dönüşü pazara uğradım; komşuyla yan yana yürüdük.', 'Elimde file, yanımda komşu, aklımda ev.'],
    [[[0, 'Domatesler bugün güneş kokuyor.'], ['g', 'Eve bereket, yola neşe taşıyoruz.']],
      [['g', 'Torbanı da ben alayım teyze.'], [0, 'Ömrün uzun, yolun açık olsun.']]], { h: 18 });
  B('ak_atesbocegi', 'Ateş Böcekleri', 'orman', () => ({ set: 'bahce', view: 'still', hero: { x: -12, pose: 'catch' }, cast: [{ look: 'cocukKiz', x: 62, pose: 'catch', dir: -1 }] }),
    ['Yaz akşamında ateş böcekleri bahçeye küçük fenerler astı.', 'Bahçe, yere inmiş yıldızlarla doldu.'],
    [[[0, 'Bak, yıldız yere inmiş!'], ['g', 'Usulca; ışık ürkek bir misafir.']],
      [['g', 'Avucumda bir yaz gecesi parlıyor.'], [0, 'Bırakalım, evine gitsin.'], ['g', 'En güzel ışık, özgür olandır.']]], { dry: true, seasons: ['yaz'], h: 21 });

  /* ====================================================================== CUMARTESİ */
  B('ct_uyanis', 'Acelesiz Sabah', 'sabah', () => ({ set: 'ev', view: 'still', hero: { x: -28, pose: 'think', held: 'coffee' }, animals: [{ k: 'kedi', x: -104, color: '#d98a34' }] }),
    ['{Gun} sabahı alarm sustu, güneş konuştu.', 'Bu sabah acele yoktu; zaman uzun bir nefes aldı.'],
    [[['g', 'Bugün saat bana değil, ben güne uyuyorum.'], ['a0', 'Miyav!'], ['g', 'Tamam, önce senin maman.']],
      [['g', 'Kahvenin buharı, haftanın mührü.'], ['g', 'Bugün liste kısa, keyif uzun.']]]);
  B('ct_firin', 'Fırından Sıcak Ekmek', 'sabah', () => ({ set: 'carsi', view: 'still', hero: { x: -34, pose: 'offer' }, cast: [{ look: 'firinci', x: 72, pose: 'offer', held: 'bread', dir: -1 }], animals: [{ k: 'serce', x: -122, y: 262 }], props: [['bakery', 72, 'FIRIN']] }),
    ['Fırından sıcacık ekmek aldım; kokusu sokağı uyandırdı.', 'Fırıncının güler yüzü ekmekten sıcaktı.'],
    [[[0, 'Ekmek fırından yeni çıktı, dikkat!'], ['g', 'Bu koku sabahın en güzel şiiri.'], [0, 'Bereketiyle ye, yine bekleriz.']],
      [['g', 'İki ekmek, bir de güzel söz lütfen.'], [0, 'Söz bizden: gününüz tatlı geçsin.']]]);
  B('ct_sofra', 'Uzun Kahvaltı', 'sabah', () => ({ set: 'mutfak', view: 'still', hero: { x: 34, pose: 'cook', held: 'spoon' }, cast: [{ look: 'anne', x: -136, pose: 'sitEat', dir: 1 }, { look: 'baba', x: -14, pose: 'tea', held: 'tea', dir: -1 }], props: [['sofra', -76]] }),
    ['Tatil kahvaltısı uzadı; sofrada menemen ve muhabbet vardı.', 'Aile sofrasında saatler çay bardaklarında eridi.'],
    [[[0, 'Menemenin kokusu komşuya gitti.'], ['g', 'Komşu da gelsin, sofra geniş.'], [1, 'Çaylar benden, tazeliyorum.']],
      [[1, 'Bu sofrada acele yasak.'], ['g', 'En sevdiğim yasak bu olabilir.'], [0, 'Bir dilim daha al oğlum.']]]);

  /* ====================================================================== EV İŞLERİ */
  B('ev_cam', 'Camlarda Gökyüzü', 'ev', () => ({ set: 'ev', view: 'still', hero: { x: 0, pose: 'wipe', held: 'cloth' }, props: [['bucket', -70]] }),
    ['Camları sildim; gökyüzü eve biraz daha yaklaştı.', 'Her silişte pencereden daha çok ışık girdi.'],
    [[['g', 'Cam parladıkça içim de ışıyor.'], ['g', 'Güneş artık kapıyı çalmadan giriyor.']],
      [['g', 'Köpükler bulut, bez de rüzgâr.'], ['g', 'Temiz cam, berrak bakış.']]]);
  B('ev_camasir', 'İpte Dans', 'ev', () => ({ set: 'bahce', view: 'still', hero: { x: -18, pose: 'laundry', held: 'cloth' }, animals: [{ k: 'kedi', x: -104, color: '#f0e2c8' }, { k: 'kelebek', x: 84, y: 196 }], props: [['basket', 28]] }),
    ['Çamaşırlar ipte rüzgârla dans etti.', 'Mis gibi sabun kokusu bahçeye yayıldı.'],
    [[['g', 'Rüzgâr en iyi çamaşır ustası.'], ['a0', 'Miyav!'], ['g', 'Çarşafla oyun yok küçük hanım.']],
      [['g', 'Beyazlar bayrak gibi dalgalanıyor.'], ['g', 'Güneş bu işin yarısını yapıyor.']]], { dry: true, seasons: ['ilkbahar', 'yaz', 'sonbahar'] });
  B('ev_supurge', 'Süpürgenin Şarkısı', 'ev', () => ({ set: 'ev', view: 'still', hero: { x: -30, pose: 'sweep', held: 'broom' }, animals: [{ k: 'kedi', x: 84, color: '#3a342c' }] }),
    ['Evi süpürdüm; toz gitti, ferahlık kaldı.', 'Süpürge dolaştıkça ev derin bir nefes aldı.'],
    [[['g', 'Süpürge de bir nota, ev şarkı söylüyor.'], ['a0', 'Mırrr…'], ['g', 'Kuyruğunu çek, sıra senin altında.']],
      [['g', 'Köşede unutulmuş bir bilye buldum.'], ['g', 'Çocukluğum halının altına saklanmış.']]]);
  B('ev_yemek', 'Annemin Tarifi', 'ev', () => ({ set: 'mutfak', view: 'still', hero: { x: 28, pose: 'cook', held: 'spoon' }, cast: [{ look: 'anne', x: -72, pose: 'sitTalk', dir: 1 }], props: [['table', -34]] }),
    ['Annemin tarifiyle yemek yaptım; mutfak baba ocağı gibi koktu.', 'Tencere kaynarken annem tarifin sırlarını anlattı.'],
    [[[0, 'Tuzu en sona; tat sabırla gelir.'], ['g', 'Annemin eli, tarifin gizli malzemesi.'], [0, 'Sevgiyle pişen doyurur.']],
      [['g', 'Kokusu oldu mu, sen söyle.'], [0, 'Oldu da geçti; usta olmuşsun.'], ['g', 'Ustam karşımda oturuyor.']]]);
  B('ev_hamur', 'Hamur ve Nine', 'ev', () => ({ set: 'mutfak', view: 'still', hero: { x: -70, pose: 'knead' }, cast: [{ look: 'nine', x: -136, pose: 'sitTalk', dir: 1, seat: 'chair' }], props: [['dough', -70]] }),
    ['Ninemle hamur yoğurduk; ellerimiz un, gönlümüz sevinç oldu.', 'Nine anlattı, hamur kabardı, ev ısındı.'],
    [[[0, 'Hamuru dövme oğlum, okşa; nazlanır.'], ['g', 'Peki nineciğim, sabırla seviyorum.'], [0, 'İşte şimdi ekmek sesinle pişecek.']],
      [['g', 'Elim una battı, yüzüm de.'], [0, 'Un yakışmış, güzel olmuşsun.']]]);
  B('ev_utu', 'Radyo ve Ütü', 'ev', () => ({ set: 'ev', view: 'still', hero: { x: -42, pose: 'iron', held: 'iron' }, props: [['ironing', -42], ['radio', -140]] }),
    ['Radyoda eski şarkılar çalarken gömlekler ütülendi.', 'Ütünün buharı şarkıların arasında dans etti.'],
    [[['g', 'Her kırışık açıldıkça zihnim de açılıyor.'], ['g', 'Eski şarkı, ütünün en iyi arkadaşı.']],
      [['g', 'Haftanın gömlekleri hazır olda.'], ['g', 'Radyo, bir nakarat daha!']]]);
  B('ev_tamir', 'Küçük Tamirat', 'ev', () => ({ set: 'ev', view: 'still', hero: { x: -22, pose: 'hammer', held: 'hammer' }, animals: [{ k: 'kedi', x: -106, color: '#8a8f99' }], props: [['brokenChair', 20]] }),
    ['Gıcırdayan sandalyeyi onardım; küçük zafer de zaferdir.', 'Bir çiviyle sandalye yeniden hayata döndü.'],
    [[['g', 'Bir çivi, bir sabır; sandalye ayakta.'], ['a0', 'Miyav?'], ['g', 'Önce ben denerim, sonra senin.']],
      [['g', 'Tamir eden el evin duasını alır.'], ['g', 'Tak tak… işte oldu!']]]);
  B('ev_boya', 'Yeni Renk', 'ev', (c) => ({ set: 'bahce', view: 'still', hero: { x: -36, pose: 'paint', held: 'brush' }, cast: [{ look: c.ark, x: -112, held: 'brush', dir: 1 }], props: [['paintWall', -36]] }),
    ['Duvarı yeni bir renge boyadık; ev taze bir nefes aldı.', 'Fırça gidip geldikçe bahçe duvarı gülümsedi.'],
    [[[0, 'Bu mavi sabah göğünden ödünç.'], ['g', 'Ev de bizimle yenileniyor.'], [0, 'Bir damla da burnuna düşmüş!']],
      [['g', 'İkinci kat, sabrın katı.'], [0, 'Sabrın rengi bu kadar güzelmiş.']]], { dry: true });
  B('ev_sulama', 'Bahçe Sulama', 'ev', () => ({ set: 'bahce', view: 'still', hero: { x: -42, pose: 'water', held: 'can' }, animals: [{ k: 'kelebek', x: 34, y: 196 }, { k: 'kaplumbaga', x: 106, y: 264 }], props: [['pots', -138], ['flowerbed', 24]] }),
    ['Bahçeyi suladım; her damla bir teşekkür gibi parladı.', 'Kaplumbağa bile suyun serinliğine koştu.'],
    [[['g', 'İçin güzel çiçekler, gün sıcak.'], ['g', 'Toprak suyu içer, ben huzuru.']],
      [['g', 'Kaplumbağa kardeş, acelen mi var?'], ['a1', '…'], ['g', 'Haklısın, hiç yok.']]], { dry: true, seasons: ['ilkbahar', 'yaz', 'sonbahar'] });
  B('ev_fidan', 'Bir Fidan, Bir Dua', 'koy', () => ({ set: 'bahce', view: 'still', hero: { x: -42, pose: 'dig', held: 'shovel' }, cast: [{ look: 'dede', x: 74, held: 'cane', dir: -1 }], animals: [{ k: 'serce', x: -128, y: 262 }], props: [['sapling', 4]] }),
    ['Bahçeye bir fidan diktik; geleceğe küçük bir mektup.', 'Dedem gösterdi, ben diktim; toprak kabul etti.'],
    [[[0, 'Gölgesinde torunlar oturacak.'], ['g', 'O hâlde köküne bir dua koyalım.'], [0, 'Ağaç diken, zamanı yener evlat.']],
      [['g', 'Ne zaman meyve verir dede?'], [0, 'Sen sevgini verdikçe, o da verir.']]], { dry: true, seasons: ['ilkbahar', 'sonbahar'] });
  B('ev_yaprak', 'Yaprak Toplarken', 'gezi', () => ({ set: 'bahce', view: 'still', hero: { x: -42, pose: 'sweep', held: 'broom' }, cast: [{ look: 'cocuk', x: 78, pose: 'kick', dir: -1 }], props: [['leafPile', 14]] }),
    ['Yaprakları süpürdüm; komşunun çocuğu hepsini yeniden havalandırdı.', 'Bahçede yapraklar konfeti gibi uçuştu.'],
    [[[0, 'Hışır hışır! Bir daha topla abi!'], ['g', 'Tamam ama bu sefer beraber.'], [0, 'Yapraklar en güzel konfeti!']],
      [['g', 'Altın yığınıma dokunma bakalım.'], [0, 'Bu altınlar uçuyor!'], ['g', 'Güz hazinesi böyle işte.']]], { dry: true, seasons: ['sonbahar'] });
  B('ev_karkureme', 'Kardan Nöbetçi', 'kar', () => ({ set: 'bahce', view: 'still', hero: { x: -42, pose: 'dig', held: 'shovel' }, animals: [{ k: 'serce', x: -128, y: 262 }], props: [['snowman', 52]] }),
    ['Kapının önündeki karı küredim, kardan adama atkı taktım.', 'Karı küredikçe içim ısındı.'],
    [[['g', 'Yol açık, kardan adam nöbette.'], ['g', 'Beyaz sayfaya kürekle satır açtım.']],
      [['g', 'Üşüme dostum, atkım senin olsun.'], ['g', 'Bir sıcak çorbayı hak ettik.']]], { snow: true });
  B('ev_kitaplik', 'Raflarda Hatıra', 'ev', () => ({ set: 'kutuphane', view: 'still', hero: { x: -24, pose: 'arrange', held: 'book' }, animals: [{ k: 'kedi', x: -112, color: '#d98a34' }], props: [['books', 38]] }),
    ['Kitaplığı düzenlerken eski bir not buldum; gülümsedim.', 'Her rafta bir yılın hatırası saklıydı.'],
    [[['g', 'Sayfa arasından bir hatıra düştü.'], ['g', 'Her raf, bir ömrün küçük arşivi.'], ['a0', 'Miyav!']],
      [['g', 'Bu kitabı bir daha okumalı.'], ['g', 'Bazı satırlar insanı yeniden bulur.']]]);

  /* ====================================================================== ÇARŞI VE ZİYARET */
  B('mk_pazar', 'Pazar Yeri', 'gezi', (c) => ({ set: 'carsi', view: c.way(), walk: true, hero: { held: 'bag' }, cast: [{ look: 'komsu', x: 56 }], animals: [{ k: 'kopekSiyah', x: -96 }] }),
    ['Pazarda renkler, sesler, kokular yarışıyordu.', 'Tezgâhların arasında yürümek bir bayram yeri gibiydi.'],
    [[[0, 'En güzel domates sabırlıyı bekler.'], ['g', 'O hâlde acele etmeden seçelim.'], [0, 'Pazarın da bir edebi vardır.']],
      [['g', 'Bu maydanoz bahçeden yeni gelmiş.'], [0, 'Kokusundan belli, güneş yemiş.'], ['a0', 'Hav!']]], { dry: true });
  B('mk_manav', 'Mevsim Meyveleri', 'mola', () => ({ set: 'carsi', view: 'still', hero: { x: -40, pose: 'offer' }, cast: [{ look: 'simitci', x: 66, pose: 'offer', held: 'bag', dir: -1 }], animals: [{ k: 'serce', x: -118, y: 262 }] }),
    ['Manav amcayla mevsim meyvelerini konuştuk.', 'Her meyve kendi mevsiminin hikâyesini anlattı.'],
    [[[0, 'Mevsiminde yenen meyve dua gibidir.'], ['g', 'Bir kilo da o duadan ver o zaman.'], [0, 'Afiyet olsun, bereketli olsun.']],
      [['g', 'Bugünün yıldızı hangisi?'], [0, 'Dalından yeni inen; belli etmez mi?']]], { dry: true });
  B('mk_cicek', 'Anneme Çiçek', 'gezi', () => ({ set: 'carsi', view: 'still', hero: { x: -38, pose: 'hold', held: 'bouquet' }, cast: [{ look: 'cicekci', x: 62, dir: -1 }], props: [['flowerStall', 62]] }),
    ['Eve bir demet çiçek aldım; ellerim bahar koktu.', 'Çiçekçi demeti özenle sardı, sevgi gibi.'],
    [[[0, 'Kime gidiyor bu güzel demet?'], ['g', 'Anneme, yüzündeki gülüşe.'], [0, 'En güzel adres, selam söyle.']],
      [['g', 'En taze olanlardan olsun.'], [0, 'Sevgi gibi: taze ve sade.']]], { dry: true });
  B('sc_komsu', 'Komşu Ziyareti', 'koy', () => ({ set: 'ev', view: 'still', hero: { x: -50, pose: 'tea', held: 'tea', seat: 'chair' }, cast: [{ look: 'komsu', x: 50, pose: 'sitTalk', dir: -1, seat: 'chair' }], animals: [{ k: 'kedi', x: -114, color: '#3a342c' }], props: [['table', 0]] }),
    ['Komşu teyze uğradı; çay üstüne çay, söz üstüne söz.', 'Kapı çalınınca ev bir anda şenlendi.'],
    [[[0, 'Mahalle, bir elin parmakları gibi olmalı.'], ['g', 'Kapımız size hep açık teyzem.'], [0, 'Bir tabak da börek getirdim.']],
      [['g', 'Çayı tazeleyeyim mi?'], [0, 'Dost evinde çay sayılmaz oğlum.'], ['g', 'O zaman demliği boşaltalım.']]]);
  B('sc_tavla', 'Bahçede Tavla', 'koy', () => ({ set: 'bahce', view: 'still', hero: { x: -50, pose: 'sitTalk', seat: 'stool' }, cast: [{ look: 'mert', x: 50, pose: 'sitTalk', dir: -1, seat: 'stool' }], props: [['table', 0]] }),
    ['Bahçede arkadaşımla tavla oynadık; zarlar bile neşeliydi.', 'Tavla pulları şakırdadıkça gülüşler çoğaldı.'],
    [[[0, 'Dü beş! Şans bugün benden yana.'], ['g', 'Zar senin, sabır benim; görürüz.'], ['g', 'Hep yek! İşte sabrın ödülü.'], [0, 'Rövanş isterim!']],
      [['g', 'Bu elde dost kazanıyor.'], [0, 'Dostlukta zaten kaybeden yok.']]], { dry: true });
  B('sc_tavla_ev', 'Soba Yanında Tavla', 'koy', (c) => ({ set: 'ev', view: 'still', hero: { x: -50, pose: 'sitTalk', seat: 'stool' }, cast: [{ look: c.ark, x: 50, pose: 'sitTalk', dir: -1, seat: 'stool' }], animals: [{ k: 'kedi', x: -114, color: '#d98a34' }], props: [['table', 0], ['stove', -170]] }),
    ['Dışarısı soğuktu; biz sıcacık odada tavla oynadık.', 'Zarların sesi, sobanın çıtırtısına karıştı.'],
    [[[0, 'Şeş beş! Bu el benim.'], ['g', 'Acele etme, oyun daha uzun.'], ['g', 'Düşeş! İşte sürpriz.'], [0, 'Çaylar yenilensin, rövanş var!']],
      [['g', 'Kış gecesi tavlasız geçmez.'], [0, 'Bir de dost olmadan hiç geçmez.']]], { seasons: ['sonbahar', 'kis'] });
  B('sc_resim', 'Fırçada Göl', 'k:elise', () => ({ set: 'gol', view: 'still', hero: { x: -72, pose: 'watch' }, cast: [{ look: 'ressam', x: 14, pose: 'paint', held: 'brush', dir: 1 }], animals: [{ k: 'ordek', x: -118, y: 240 }, { k: 'kugu', x: 130, y: 236 }], props: [['easel', 62]] }),
    ['Göl kıyısında bir ressamın fırçası güne renk kattı.', 'Ressamın tuvalinde göl, bir kez daha doğdu.'],
    [[[0, 'Rengi göz seçer, ışığı gönül.'], ['g', 'Tablonuzda su bile nefes alıyor.'], [0, 'Sen de bir fırça darbesi at.']],
      [['g', 'Bu maviyi nereden buldunuz?'], [0, 'Sabahın ilk saatinden ödünç aldım.']]], { dry: true });
  B('sc_top', 'Mahalle Maçı', 'gezi', () => ({ set: 'park', view: 'still', hero: { x: -40, pose: 'kick' }, cast: [{ look: 'cocuk', x: 56, pose: 'kick', dir: -1 }], animals: [{ k: 'dog', x: 122 }] }),
    ['Mahalle çocuklarıyla top oynadım; yaşım on oldu bir anda.', 'Parkta küçük bir maç büyük bir neşeye döndü.'],
    [[[0, 'Abi pas ver, gol bende!'], ['g', 'Al bakalım küçük usta.'], [0, 'Gooool!'], ['g', 'Çocukluk sahada hiç bitmez.']],
      [['g', 'Bu kaleci çok yaman!'], [0, 'Yarın yine gelirsin değil mi?'], ['a0', 'Hav!']]], { dry: true });
  B('sc_ucurtma', 'Göğe Selam', 'orman', () => ({ set: 'park', view: 'still', hero: { x: -62, pose: 'kite' }, cast: [{ look: 'cocukKiz', x: 34, pose: 'admire', dir: -1 }], animals: [{ k: 'kopekSiyah', x: 120, mode: 'look' }], props: [['kite', 0]] }),
    ['Uçurtmayı göğe saldık; ipin ucunda hayaller vardı.', 'Rüzgâr tam kıvamındaydı; uçurtma bulutlara selam verdi.'],
    [[[0, 'Daha yükseğe, bulutlara değsin!'], ['g', 'İpi bırakma, hayal de ip ister.'], [0, 'Bak, gökten bize el sallıyor!']],
      [['g', 'Rüzgâr bugün bizim takımda.'], [0, 'Kuyruğu gökkuşağı gibi!']]], { dry: true, seasons: ['ilkbahar', 'yaz', 'sonbahar'] });

  /* ====================================================================== PAZAR: HAZIRLIK VE YOL */
  B('gz_hazirlik', 'Yol Heybesi', 'sabah', () => ({ set: 'ev', view: 'still', hero: { x: -22, pose: 'arrange' }, animals: [{ k: 'kedi', x: -108, color: '#d98a34' }], props: [['suitcase', 34]] }),
    ['{Gun} sabahı çantamı hazırladım; yollar çağırıyordu.', 'Termosa çay, cebe merak koydum.'],
    [[['g', 'Termosta çay, cebimde merak.'], ['g', 'Harita bahane, yol şahane.'], ['a0', 'Miyav!']],
      [['g', 'Fazlası yük, azı özgürlük.'], ['g', 'Haydi, yollar bizi bekliyor.']]]);
  B('gz_vapur', 'Ada Vapuru', 'deniz', () => ({ set: 'vapur', view: 'still', hero: { x: -24, pose: 'wave' }, cast: [{ look: 'kaptan', x: 90 }], animals: [{ k: 'marti', x: -96, y: 108, mode: 'fly', span: 60 }, { k: 'yunus', x: -80, y: 238 }, { k: 'balik', x: 62, y: 240 }] }),
    ['Ada vapurunda rüzgâr saçlarımı, deniz hayallerimi aldı.', 'Vapur açıldıkça şehir küçüldü, gönül büyüdü.'],
    [[[0, 'Bugün adaya mı, hayale mi?'], ['g', 'İkisi de aynı iskelede kaptan.'], [0, 'Güzel cevap, çaylar benden.']],
      [['g', 'Yunuslar yine yarışta!'], [0, 'Onlar her zaman önde gider.'], ['g', 'Varsın gitsin, biz keyfine bakalım.']]]);
  B('gz_tren', 'Pazar Treni', 'yol', (c) => ({ set: 'tren', view: 'still', hero: { x: 0, pose: 'sitTalk', seat: 'none' }, cast: [{ look: c.ark, x: 112, pose: 'sitTalk', dir: -1, seat: 'stool' }] }),
    ['Trende pencere kenarı günün en güzel koltuğuydu.', 'Tren, tarlaların arasından bir şarkı gibi geçti.'],
    [[[0, 'Tarlalar yeşil bir nehir gibi akıyor.'], ['g', 'Biz de bu nehirde bir yaprağız.']],
      [['g', 'Varacağımız yer kadar yol da güzel.'], [0, 'Hatta bazen daha güzel.']]]);
  B('gz_sahilyolu', 'Kıyı Boyunca', 'deniz', (c) => ({ set: 'sahil', view: c.way4(), walk: true, cast: [{ look: c.ark, x: 54 }], animals: [{ k: 'marti', x: -60, y: 100, mode: 'fly', span: 70 }, { k: 'kangal', x: -98 }] }),
    ['Kıyı boyunca yürüdük; deniz bize yol arkadaşlığı etti.', 'Dalgaların ritmi adımlarımıza karıştı.'],
    [[[0, 'Bu kıyı bitmesin istiyorum.'], ['g', 'Bitmeyen yol, iyi sohbet ister.'], [0, 'O zaman anlatacak çok şeyim var.']],
      [['g', 'Deniz bugün çok cömert.'], [0, 'Maviyi herkese dağıtıyor.']]], { dry: true });
  B('gz_koyyolu', 'Köy Yolu', 'koy', (c) => ({ set: 'koy', view: c.way4(), walk: true, cast: [{ look: c.ark, x: 54 }], animals: [{ k: 'horoz', x: 128, y: 262 }, { k: 'koyun', x: -124, y: 262 }].concat(c.season === 'kis' ? [] : [{ k: 'leylek', x: -30, y: 96, mode: 'fly', span: 80 }]) }),
    ['Köy yolunda toprak kokusu ve horoz sesleri eşlik etti.', 'Tozlu yol bizi eski bir türküye götürdü.'],
    [[[0, 'Duyuyor musun? Köy uyanıyor.'], ['g', 'Horoz sesi, köyün çalar saati.']],
      [['g', 'Şehrin gürültüsü geride kaldı.'], [0, 'Burada sessizlik bile konuşkan.']]], { dry: true });

  /* ====================================================================== GEZİ YERLERİ */
  B('gz_orman', 'Ormanın Dili', 'orman', (c) => ({ set: 'orman', view: c.way4(), walk: true, cast: [{ look: c.ark, x: 54 }], animals: [{ k: 'sincap', x: 120, y: 262 }, { k: 'geyik', x: -110, y: 246, s: 0.72 }, { k: 'karga', x: 170, y: 263 }].concat(c.season === 'kis' ? [] : [{ k: 'kirpi', x: -150, y: 266 }]) }),
    ['Ormanda yürüdük; ağaçlar bilge bir sessizlikle bizi dinledi.', 'Dalların arasından süzülen ışık yolumuzu çizdi.'],
    [[[0, 'Burada zaman daha yavaş akıyor.'], ['g', 'Ağaçlar acele etmeyi bilmez.'], [0, 'Şşş… bir geyik bizi izliyor.'], ['g', 'Sessizlik ormanın dili.']],
      [['g', 'Her yaprak eski bir masal.'], [0, 'Dinlemeyi bilene hepsi açılır.']]], { dry: true });
  B('gz_gol', 'Göl Pikniği', 'gezi', (c) => ({ set: 'gol', view: 'still', hero: { x: -62, pose: 'sitGround' }, cast: [{ look: c.ark, x: 66, pose: 'sitGround', dir: -1 }], animals: [{ k: 'ordek', x: 128, y: 240 }, { k: 'kugu', x: -134, y: 236 }, { k: 'kelebek', x: 20, y: 184 }], props: [['picnic', 4]] }),
    ['Göl kıyısında piknik yaptık; kuğular misafirimiz oldu.', 'Sofrayı yeşilin üstüne serdik; göl aynamız oldu.'],
    [[[0, 'Karpuz çatlak, kahkaha bol.'], ['g', 'Göl bile bizimle gülüyor.'], [0, 'Bu anı bir yere saklayalım.'], ['g', 'Gönül defterine yazdım bile.']],
      [['g', 'Bulutlar göle bakıp saçını tarıyor.'], [0, 'Şair oldun yine, buyur peynir.']]], { dry: true });
  B('gz_koy', 'Köy Avlusu', 'koy', () => ({ set: 'koy', view: 'still', hero: { x: -50, pose: 'sitTalk', seat: 'stool' }, cast: [{ look: 'nine', x: 50, pose: 'tea', held: 'tea', dir: -1, seat: 'stool' }], animals: [{ k: 'at', x: -146, y: 264, mode: 'otla', s: 0.86 }, { k: 'horoz', x: 120, y: 264 }, { k: 'leylek', x: 70, y: 100, mode: 'fly', span: 70 }], props: [['table', 0]] }),
    ['Bir köy avlusunda ayran ve uzun sohbet vardı.', 'Köyde bir teyze bizi evinin gölgesine buyur etti.'],
    [[[0, 'Köyde saat güneş, takvim leylektir.'], ['g', 'Burada zaman da dinleniyor.'], [0, 'Gitmeden bir kâse yoğurt ye.']],
      [['g', 'Bu huzurun sırrı nedir teyzem?'], [0, 'Erken kalk, az konuş, çok sev.']]], { dry: true });
  B('gz_yayla', 'Yaylada Çanlar', 'koy', (c) => ({ set: 'dag', view: c.way4(), walk: true, cast: [{ look: 'coban', x: 56, held: 'cane' }], animals: [{ k: 'kangal', x: -96 }, { k: 'koyun', x: 136, y: 262 }, { k: 'koyun', x: 180, y: 258, s: 0.82 }, { k: 'koyun', x: -150, y: 260, s: 0.9 }] }),
    ['Yaylada çobanla yürüdük; çan sesleri vadiye yayıldı.', 'Yayla havası ciğerlerime dağ çiçeği doldurdu.'],
    [[[0, 'Koyunun dili sessizlik, çobanınki sabır.'], ['g', 'Bu yükseklikte dertler küçülüyor.'], [0, 'Dağ, insana ölçüsünü öğretir.']],
      [['g', 'Bulutlar ne kadar yakın.'], [0, 'Elini uzatsan sana selam verirler.']]], { dry: true, seasons: ['ilkbahar', 'yaz', 'sonbahar'] });
  B('gz_antik', 'Taşların Hafızası', 'orman', () => ({ set: 'antik', view: 'still', hero: { x: -62, pose: 'photo', held: 'camera' }, cast: [{ look: 'rehber', x: 34, pose: 'point', dir: 1 }], animals: [{ k: 'kaplumbaga', x: 118, y: 264 }, { k: 'kirpi', x: -142, y: 266 }] }),
    ['Antik kentin sütunları arasında binlerce yıl bize baktı.', 'Taşların gölgesinde eski bir şehrin nefesi vardı.'],
    [[[0, 'Bu taşlar iki bin yıldır nöbette.'], ['g', 'Dinleyince geçmişin sesi geliyor.'], [0, 'Her sütun bir cümle, biz okuyoruz.']],
      [['g', 'Burada kimler yürümüş kim bilir.'], [0, 'Bizim gibi hayal kuranlar.']]], { dry: true });
  B('gz_plaj', 'Kumdan Kale', 'deniz', (c) => ({ set: 'plaj', view: 'still', hero: { x: -64, pose: 'sitGround' }, cast: [{ look: 'cocuk', x: 20, pose: 'crouch', dir: -1 }, { look: c.ark, x: 104, pose: 'sitGround', dir: -1 }], animals: [{ k: 'yunus', x: -100, y: 232 }, { k: 'marti', x: 90, y: 100, mode: 'fly', span: 70 }, { k: 'kaplumbaga', x: -136, y: 268, s: 0.8 }] }),
    ['Plajda kumdan kaleler yaptık; deniz bize alkış tuttu.', 'Güneş, deniz ve kahkaha; yazın üç rengi.'],
    [[[0, 'Dalga kaleyi aldı, yenisini yaparız!'], ['g', 'Deniz de oyunu seviyor demek.'], [1, 'Bu sefer burcu daha yüksek olsun.']],
      [['g', 'Bak, yunus bize selam verdi!'], [1, 'Deniz bugün misafirperver.']]], { dry: true, seasons: ['yaz'] });
  B('gz_muze', 'Müzede Zaman', 'k:minuet', () => ({ set: 'kutuphane', view: 'still', hero: { x: -42, pose: 'think' }, cast: [{ look: 'rehber', x: 54, pose: 'present', dir: -1 }] }),
    ['Müzede geçmiş, vitrinlerin ardından fısıldadı.', 'Her eser bir ustanın yüzyıllar öncesinden selamıydı.'],
    [[[0, 'Her eser bir ustanın sabır mührü.'], ['g', 'Yüzyıllar sonra hâlâ konuşuyor.']],
      [['g', 'Bu çiniyi kim bu kadar sevmiş?'], [0, 'Adı unutulmuş, sevgisi kalmış.']]]);
  B('gz_sahil_bank', 'Bankta Konser', 'k:danube', () => ({ set: 'sahil', view: 'still', hero: { x: -62, pose: 'sit', seat: 'bench' }, cast: [{ look: 'muzisyen', x: 46, pose: 'violin', held: 'violin', dir: -1 }], animals: [{ k: 'guvercin', x: 118, y: 264 }], props: [['notes', 58]] }),
    ['Sahilde bir bankta müzik dinleyip ufka daldım.', 'Keman, denizin mavisine ince bir çizgi çekti.'],
    [[[0, 'Deniz de bu ezgiyi biliyor.'], ['g', 'Dalgalar tempo tutuyor, duyuyor musun?']],
      [['g', 'Bir dinleyicin daha var: güvercin.'], [0, 'En sadık dinleyicim odur.']]], { dry: true });
  B('gz_kar_dag', 'Karlı Dağ Yürüyüşü', 'kar', (c) => ({ set: 'dag', view: c.way4(), walk: true, cast: [{ look: c.ark, x: 54 }], animals: [{ k: 'fox', x: 122 }, { k: 'karga', x: -140, y: 262 }] }),
    ['Karlı dağda yürüdük; nefesimiz buluta, adımımız masala karıştı.', 'Çamların arasında kar, her sesi yumuşattı.'],
    [[[0, 'Tilki izleri! Bizden önce geçmiş.'], ['g', 'Karın defterine herkes bir satır yazar.']],
      [['g', 'Dağ susunca insan kendini duyuyor.'], [0, 'Ben de en çok bunu seviyorum.']]], { snow: true });
  B('gz_kartopu', 'Kartopu Şenliği', 'gezi', (c) => ({ set: 'dag', view: 'still', hero: { x: -72, pose: 'throw' }, cast: [{ look: c.ark, x: 82, pose: 'throw', dir: -1 }], props: [['snowman', 4]] }),
    ['Karda kartopu oynadık; kahkahalar dağda yankılandı.', 'Kardan adamın hakemliğinde büyük bir maç yaptık.'],
    [[[0, 'Al sana kartopu!'], ['g', 'İsabet yok, sıra bende!'], [0, 'Kardan adam hakemimiz olsun.']],
      [['g', 'Tam isabet! Af dilerim hakem bey.'], [0, 'Hakem şapkasını geri istiyor.']]], { snow: true });
  B('gz_cicek', 'Lale Bahçesi', 'k:spring', () => ({ set: 'bahce', view: 'still', hero: { x: -44, pose: 'photo', held: 'camera' }, animals: [{ k: 'kelebek', x: 40, y: 190 }, { k: 'kelebek', x: -112, y: 170, color: '#7fa8e8' }, { k: 'tavsan', x: 120, y: 263 }], props: [['flowerbed', 30]] }),
    ['Lale bahçesinde renkler arasında kayboldum.', 'Bahar, her renkten bir cümle kurmuştu.'],
    [[['g', 'Her lale toprağın söylediği bir kelime.'], ['g', 'Bahar bugün bana poz veriyor.']],
      [['g', 'Kelebek, kadraja sen de gir.'], ['g', 'Bu renkler fotoğrafa sığmaz.']]], { dry: true, seasons: ['ilkbahar'] });
  B('gz_bag', 'Bağbozumu', 'koy', () => ({ set: 'koy', view: 'still', hero: { x: -40, pose: 'hold', held: 'bag' }, cast: [{ look: 'komsu', x: 50, pose: 'offer', dir: -1 }], animals: [{ k: 'serce', x: 110, y: 262 }, { k: 'inek', x: -146, y: 264, s: 0.8 }], props: [['basket', 8]] }),
    ['Bağbozumunda üzüm topladık; ellerimiz mor, kalbimiz neşeliydi.', 'Salkımlar sepete, türküler göğe doldu.'],
    [[[0, 'Bir salkım sana, bir salkım kuşlara.'], ['g', 'Bereket paylaşıldıkça büyürmüş.']],
      [['g', 'Bu üzümde güneşin tadı var.'], [0, 'Yazı sakladı, şimdi ikram ediyor.']]], { dry: true, seasons: ['sonbahar'] });
  B('gz_kutuphane', 'Yağmurlu Gün', 'yagmur', () => ({ set: 'kutuphane', view: 'still', hero: { x: -36, pose: 'read', held: 'book', seat: 'chair' }, animals: [{ k: 'kedi', x: 90, color: '#8a8f99' }] }),
    ['Yağmurlu bir günde kütüphane en güzel gezi oldu.', 'Dışarıda yağmur, içeride dünya turu vardı.'],
    [[['g', 'Kitaplar arasında dünya turu.'], ['g', 'Yağmur dışarıda, ben başka kıtalarda.'], ['a0', 'Mırrr…']],
      [['g', 'Bir harita açtım, hayal başladı.'], ['g', 'Islanmadan en uzağa gitmek.']]], { wet: true });
  B('gz_yagmur_orman', 'Islak Orman', 'yagmur', (c) => ({ set: 'orman', view: c.way4(), walk: true, hero: { held: 'umbrella' }, animals: [{ k: 'kirpi', x: 118, y: 266 }, { k: 'karga', x: -130, y: 263 }] }),
    ['Yağmurlu ormanda yürüdüm; her yaprak damla damla konuştu.', 'Islak toprak kokusu ciğerlerime işledi.'],
    [[['g', 'Orman yıkanınca renkleri uyanıyor.'], ['g', 'Her damla yaprakta bir inci.']],
      [['g', 'Kirpi dostum, şemsiyem küçük ama gel.'], ['g', 'Yağmurda yürüyen toprağı duyar.']]], { wet: true });

  /* ====================================================================== KARŞILAŞMALAR */
  B('kr_savasci', 'Eski Yoldaş', 'orman', (c) => ({ set: c.season === 'kis' ? 'dag' : c.pick(['orman', 'dag', 'koy']), view: c.way(), walk: true, cast: [{ look: 'savasci', x: -66 }], animals: [{ k: 'wolf', x: 100 }] }),
    ['Yolda eski zamanların savaşçısı ve bozkurdu ile karşılaştık.', 'Bozkurdun yanında yürüyen yiğit, yolu bize destan yaptı.'],
    [[[0, 'Yol bilen yoldaşını da bilir.'], ['g', 'Bugün yoldaşım sensin yiğidim.'], [0, 'Rüzgâr ata yurdundan selam getirdi.'], ['a0', 'Auuuu…']],
      [['g', 'Cesaretin sırrı nedir?'], [0, 'Korkuyu tanıyıp yine de yürümek.'], ['g', 'Bunu kalbime yazdım.']]]);
  B('kr_coban', 'Çobanın Kavalı', 'koy', (c) => ({ set: c.season === 'kis' ? 'dag' : 'koy', view: 'still', hero: { x: -62, pose: 'sit', seat: 'rock' }, cast: [{ look: 'coban', x: 34, pose: 'ney', held: 'ney', dir: -1, seat: 'rock' }], animals: [{ k: 'koyun', x: 108, y: 264 }, { k: 'koyun', x: -134, y: 262, s: 0.85 }, { k: 'kangal', x: 146, mode: 'look' }], props: [['notes', 20]] }),
    ['Bir çoban kavalını üfledi; dağ yankıyla cevap verdi.', 'Kaval sesi, vadiyi baştan başa dolaştı.'],
    [[[0, 'Kavalım konuşur, koyunum anlar.'], ['g', 'Ben de anladım: huzur diyor.'], [0, 'Gel otur, ayranımız soğuk.']],
      [['g', 'Bu ezgiyi kimden öğrendin?'], [0, 'Rüzgârdan; en eski ustadır.']]], { dry: true });
  B('kr_ninedede', 'Elli Yıllık Sofra', 'koy', () => ({ set: 'koy', view: 'still', hero: { x: -70, pose: 'wave' }, cast: [{ look: 'nine', x: 16, pose: 'tea', held: 'tea', dir: 1, seat: 'chair' }, { look: 'dede', x: 114, pose: 'sitTalk', dir: -1, seat: 'chair' }], animals: [{ k: 'kedi', x: 156, color: '#f0e2c8' }], props: [['table', 64]] }),
    ['Yaşlı bir çift kapı önünden bizi sofralarına buyur etti.', 'Elli yıllık bir sevdanın gölgesinde çay içtik.'],
    [[[0, 'Elli yıldır aynı sofradayız.'], ['g', 'Sırrınız nedir, söyleyin.'], [1, 'Az söz, çok şefkat evlat.'], [0, 'Bir de her sabah birlikte çay.']],
      [[1, 'Gençken acele ederdik.'], [0, 'Şimdi her anı yudumluyoruz.'], ['g', 'Bu cümle bana yol gösterdi.']]], { dry: true });
  B('kr_tilki', 'Kızıl Dost', 'orman', () => ({ set: 'orman', view: 'still', hero: { x: -34, pose: 'crouch' }, animals: [{ k: 'fox', x: 58, mode: 'sniff' }, { k: 'baykus', x: 142, y: 150 }, { k: 'sincap', x: -128, y: 262 }] }),
    ['Ormanın kıyısında bir tilkiyle göz göze geldik.', 'Kızıl bir tüy, ağaçların arasından merakla baktı.'],
    [[['g', 'Merhaba kızıl dost, korkma benden.'], ['a0', 'Hıff…'], ['g', 'Selamlaştık, o ormanına döndü.'], ['a1', 'Huu…']],
      [['g', 'Sen de mi gezintidesin bugün?'], ['a1', 'Huu huu…'], ['g', 'Bilge komşu bile merak etti.']]], { dry: true });
  B('kr_leylek', 'Leylek Müjdesi', 'koy', () => ({ set: 'koy', view: 'still', hero: { x: -42, pose: 'watch' }, animals: [{ k: 'leylek', x: 44, y: 263 }, { k: 'leylek', x: -20, y: 98, mode: 'fly', span: 90 }, { k: 'inek', x: 138, y: 264, s: 0.82 }, { k: 'tavsan', x: -130, y: 264 }] }),
    ['Leylekler bize selam verdi; köy yaz müjdesiyle doldu.', 'Uzak diyarlardan gelen leylek, dama yuva kurdu.'],
    [[['g', 'Leylek gelmişse umut da gelmiştir.'], ['g', 'Hoş geldin uzak yolcu.']],
      [['g', 'Dünyanın öbür ucu nasıldı?'], ['a0', 'Tak tak tak!'], ['g', 'Anlaşıldı: ev en güzeli.']]], { dry: true, seasons: ['ilkbahar', 'yaz'] });
  B('kr_muzisyen', 'Sütunlarda Keman', 'k:canon', (c) => ({ set: 'antik', view: 'still', hero: { x: -56, pose: 'watch' }, cast: [{ look: 'muzisyen', x: 44, pose: 'violin', held: 'violin', dir: -1 }], animals: [{ k: BIRD[c.season], x: 0, y: 108, mode: 'fly', span: 90 }], props: [['notes', 56]] }),
    ['Eski sütunların arasında bir keman iki bin yılı uyandırdı.', 'Antik taşlar kemanı yankılayıp bize geri verdi.'],
    [[[0, 'Taşlar en iyi konser salonudur.'], ['g', 'Her nota sütunlarda yaşıyor.']],
      [['g', 'Bu ezgi buraya çok yakışmış.'], [0, 'Güzel müzik evini bilir.']]], { dry: true });
  B('kr_balikci', 'Gölde Balıkçı', 'deniz', () => ({ set: 'gol', view: 'still', hero: { x: -56, pose: 'sit', seat: 'rock' }, cast: [{ look: 'balikci', x: 26, pose: 'fish', held: 'rod', dir: 1 }], animals: [{ k: 'ordek', x: -120, y: 240 }, { k: 'balik', x: 120, y: 244 }], props: [['fishBucket', -12]] }),
    ['Göl kıyısında yaşlı bir balıkçının sessizliğine ortak oldum.', 'Misina suya indi; zaman da onunla yavaşladı.'],
    [[[0, 'Göl acele sevmez delikanlı.'], ['g', 'Bugün ben de onun gibiyim.'], [0, 'İşte o zaman balık gelir.']],
      [['g', 'En büyük balığınız hangisiydi?'], [0, 'Henüz tutmadığım; o bekletiyor.']]], { dry: true });

  /* ====================================================================== PAZAR AKŞAMI */
  B('ay_kamp', 'Kamp Ateşi', 'gece', (c) => ({ set: c.season === 'kis' ? 'dag' : 'orman', view: 'still', hero: { x: -46, pose: 'sit', seat: 'rock' }, cast: [{ look: c.ark, x: 76, pose: 'sitTalk', dir: -1, seat: 'rock' }], animals: [{ k: 'baykus', x: 150, y: 140 }], props: [['tent', -128], ['campfire', 16]] }),
    ['Kamp ateşinin başında yıldızların altında sohbet ettik.', 'Ateş çıtırdadıkça gece masala döndü.'],
    [[[0, 'Ateşin dili eski masalları bilir.'], ['g', 'O anlatsın, biz dinleyelim.'], [0, 'Yıldız kaydı! Dilek tut.'], ['g', 'Dileğim bu gece uzun sürsün.']],
      [['g', 'Ateş de yıldız gibi göz kırpıyor.'], ['a0', 'Huu huu…'], [0, 'Gece bekçimiz de burada.']]], { dry: true, h: 21 });
  B('ay_ufka', 'Ufka Doğru', 'aksam', () => ({ set: 'sahil', view: 'back' }),
    ['Güneş batarken ufka doğru yürüdüm; gün gönlümde kaldı.', 'Akşamın altın yolunda adımlarım ağırlaştı, güzelleşti.'],
    [[['g', 'Ufka yürüyen gölgesinden büyür.'], ['g', 'Güneş batar ama izi kalır.']],
      [['g', 'Bir gün daha; teşekkürler gökyüzü.'], ['g', 'Yarının yolu buradan başlıyor.']]], { dry: true, h: 18 });
  B('ay_tren_donus', 'Dönüş Treni', 'gece', () => ({ set: 'tren', view: 'still', hero: { x: 0, pose: 'sleepy', seat: 'none' } }),
    ['Dönüş treninde gözlerim gezdiğim yerleri yeniden gezdi.', 'Rayların ninnisinde gün usulca sona erdi.'],
    [[['g', 'Yorgunluk tatlı, anılar sıcacık.'], ['g', 'Raylar ninni söylüyor.']],
      [['g', 'Gözümü kapatsam hâlâ oradayım.'], ['g', 'Hatıralar en rahat koltukta.']]], { h: 21 });
  B('ay_vapur_donus', 'Gece Vapuru', 'k:moonlight', () => ({ set: 'vapur', view: 'still', hero: { x: -24, pose: 'watch', held: 'tea' }, cast: [{ look: 'kaptan', x: 90, pose: 'stand' }] }),
    ['Gece vapurunda şehrin ışıkları suya düştü.', 'Karşı kıyının lambaları denize altın yazılar yazdı.'],
    [[[0, 'Işıklar denize bir şeyler yazıyor.'], ['g', 'Okuyorum: “Yine bekleriz” diyor.']],
      [['g', 'Kaptan, gece denizi başka güzel.'], [0, 'Gece, denizin kendine döndüğü vakit.']]], { h: 20 });

  /* ====================================================================== TÖRENLER */
  B('tr_hazirlik', 'Tören Sabahı', 'toren', () => ({ set: 'ev', view: 'still', outfit: 'toren', hero: { x: -28, pose: 'arrange' }, cast: [{ look: 'anne', x: 28, held: 'flag', dir: -1 }] }),
    ['Sabah erkenden tören için hazırlandım; göğsümde bir kıpırtı vardı.', 'Bayrağı pencereye astık; evimiz de törene katıldı.'],
    [[[0, 'Yakan düzgün, gözlerin parlıyor.'], ['g', 'Bugün yürekler de düzgün atmalı.'], [0, 'Bayrağını unutma oğlum.']],
      [['g', 'Pencerede bayrak, içimde gurur.'], [0, 'Bu duygu nesilden nesile geçsin.']]], { h: 8 });
  B('tr_yol', 'Bayraklı Sokaklar', 'toren', () => ({ set: 'carsi', view: 'front', outfit: 'toren', hero: { held: 'flag' }, cast: [{ look: 'cocukKiz', x: -52, held: 'flag' }, { look: 'cocuk', x: 52, held: 'balloon' }] }),
    ['Meydana yürürken her balkonda bir bayrak dalgalanıyordu.', 'Sokaklar kırmızı beyaza bürünmüştü.'],
    [[['g', 'Balkonlar bayrak, sokaklar gurur.'], [1, 'Abi, ben de bayrak sallayacağım!'], ['g', 'Salla, rüzgâr sana yardım eder.']],
      [[0, 'Bayraklar bizi karşılıyor!'], ['g', 'Biz de onları gülümseyerek.']]], { h: 9 });
  const meydan = (id, banner, n, d, extra = {}) => B(id, banner === 'SAYGI' ? 'Saygı Duruşu' : 'Meydanda Tören', extra.saygi ? 'saygi' : 'toren', () => ({
    set: 'meydan', view: 'still', outfit: 'toren', yarim: !!extra.yarim,
    hero: extra.saygi ? { x: -28, pose: 'respect' } : { x: -30, pose: 'flag', held: 'flag' },
    cast: extra.saygi ? [{ look: 'ogretmen', x: 36, pose: 'respect', dir: -1 }, { look: 'cocukKiz', x: 90, pose: 'respect', dir: -1 }, { look: 'dede', x: -92, pose: 'respect', dir: 1 }]
      : [{ look: 'cocukKiz', x: 36, pose: 'flag', held: 'flag', dir: -1 }, { look: 'ogretmen', x: 92, pose: 'respect', dir: -1 }, { look: 'cocuk', x: -92, pose: 'flag', held: 'flag', dir: 1 }],
    props: extra.saygi ? [['wreath', 146]] : [['banner', -40, banner], ['wreath', 150]],
  }), n, d, { h: extra.h || 10 });
  meydan('tr_23nisan', '23 NİSAN', ['Meydan çocuk kahkahasıyla doldu; egemenlik sevinci her yüzde parladı.'],
    [[[0, 'Bugün gökyüzü de çocukların!'], ['g', 'Geleceğin sahipleri başımızın üstünde.'], [2, 'Millet egemen, çocuklar neşeli!'], ['g', 'Yaşasın 23 Nisan!']]]);
  meydan('tr_19mayis', '19 MAYIS', ['Gençlik meydanda adım adım yürüdü; umut bayraklarla yükseldi.'],
    [[['g', 'Gençlik, bir ülkenin sabah güneşi.'], [1, 'Koşan her adım yarına yazılır.'], [2, 'Biz de koşacağız!'], ['g', 'Yaşasın 19 Mayıs!']]]);
  meydan('tr_30agustos', '30 AĞUSTOS', ['Zafer gününde meydanda gurur ve minnet yan yana durdu.'],
    [[['g', 'Bu toprağın her karışında bir destan var.'], [1, 'Minnet, unutmamakla başlar.'], [0, 'Zafer Bayramımız kutlu olsun!'], ['g', 'Kutlu olsun, daim olsun!']]]);
  meydan('tr_29ekim', '29 EKİM', ['Cumhuriyetin ışığı meydanı doldurdu; her bayrak bir söz gibi dalgalandı.'],
    [[['g', 'Bayrak dalgalanıyor, göğsüm kabarıyor.'], [0, 'Yaşasın Cumhuriyet!'], [1, 'Emanet, bilginin ve emeğin elinde.'], ['g', 'Gönlümüzde ve emeğimizde yaşayacak.']]]);
  meydan('tr_15temmuz', 'BİRLİK GÜNÜ', ['Demokrasi ve Millî Birlik Günü’nde meydanda omuz omuzaydık.'],
    [[['g', 'Birlik olunca her gece sabaha çıkar.'], [1, 'Şehitlerimizi minnetle anıyoruz.'], ['g', 'Unutmadık, unutmayacağız.']]], { h: 18 });
  meydan('tr_18mart', 'SAYGI', ['Çanakkale’de can verenleri saygıyla andık; sessizlik bile minnet doluydu.'],
    [[['g', 'Adları rüzgârda, hatıraları yürekte.'], [0, 'Bu toprak onların emanetidir.'], ['g', 'Ruhları şad olsun.']]], { saygi: true });
  meydan('tr_10kasim', 'SAYGI', ['Saat dokuzu beş geçe zaman durdu; bayraklar yarıya indi, başlar eğildi.'],
    [[['g', 'Saat dokuzu beş geçe… zaman durdu.'], [0, 'Saygı, susarak da konuşur.'], ['g', 'Fikirlerin ışığında yürüyoruz.']]], { saygi: true, yarim: true, h: 9 });
  B('tr_sonrasi', 'Tören Sonrası', 'toren', (c) => ({ set: 'sahil', view: 'still', outfit: 'toren', hero: { x: -42, pose: 'wave' }, cast: [{ look: 'cocuk', x: 36, pose: 'wave', held: 'balloon', dir: -1 }, { look: c.ark, x: 102, dir: -1 }], props: [['balloons', -138], ['lights', 0]] }),
    ['Tören sonrası sahilde bayraklarla yürüyenlerin yüzü gülüyordu.', 'Sahil, balonlar ve marşlarla şenlendi.'],
    [[[1, 'Bu coşku bütün yıla yeter.'], ['g', 'Birlikte sevinmek en güzel kutlama.'], [0, 'Balonum da törene katıldı!']],
      [[0, 'Abi, yarın da bayram olsun!'], ['g', 'Sevinci kalbinde tut, her gün bayram.']]], { h: 14 });
  B('tr_aksam', 'Işıklı Gece', 'toren', () => ({ set: 'bahce', view: 'still', hero: { x: -34, pose: 'watch', held: 'tea' }, cast: [{ look: 'dede', x: 46, pose: 'sitTalk', dir: -1, seat: 'chair' }], props: [['lights', 0]] }),
    ['Akşam ışıkların altında dedemle günü konuştuk.', 'Gece, ışıklar ve hatıralarla uzadı.'],
    [[[0, 'Bu bayrak nice emekle dalgalanıyor.'], ['g', 'Kıymetini bilmek bizim görevimiz.'], [0, 'Aferin evlat, unutmayan yaşatır.']],
      [['g', 'Dede, sen ilk töreni hatırlar mısın?'], [0, 'Yüreğim o günkü gibi çarpar hâlâ.']]], { h: 20 });
  B('tr_anma_sessiz', 'Sessiz Okuma', 'saygi', () => ({ set: 'kutuphane', view: 'still', hero: { x: -34, pose: 'read', held: 'book', seat: 'chair' }, cast: [{ look: 'ogretmen', x: 70, pose: 'read', held: 'book', dir: -1, seat: 'chair' }] }),
    ['Öğlen kütüphanede tarih kitaplarına daldım.', 'Eski satırlar, bugünün kıymetini bir kez daha anlattı.'],
    [[[0, 'Tarihi bilen yarını daha iyi kurar.'], ['g', 'Okudukça minnetim artıyor.']],
      [['g', 'Her sayfada bir fedakârlık var.'], [0, 'Okumak da bir saygı duruşudur.']]], { h: 13 });

  /* ====================================================================== BAYRAM */
  B('by_temizlik', 'Bayram Temizliği', 'ev', () => ({ set: 'ev', view: 'still', hero: { x: -34, pose: 'sweep', held: 'broom' }, cast: [{ look: 'anne', x: 44, pose: 'wipe', held: 'cloth', dir: 1 }] }),
    ['Arife sabahı evde tatlı bir telaş vardı.', 'Bayram temizliği başladı; ev pırıl pırıl oldu.'],
    [[[0, 'Bayrama toz bırakmak yok.'], ['g', 'Süpürge bende, cam sende anne.'], [0, 'Elin dert görmesin oğlum.']],
      [['g', 'Ev mis gibi, bayram kapıda.'], [0, 'Misafir, temiz evde huzur bulur.']]], { h: 10 });
  B('by_baklava', 'Arife Baklavası', 'bayram', () => ({ set: 'mutfak', view: 'still', hero: { x: -70, pose: 'knead' }, cast: [{ look: 'nine', x: -136, pose: 'sitTalk', dir: 1, seat: 'chair' }], props: [['dough', -70]] }),
    ['Arife günü baklava açtık; her kat bir dua gibi inceydi.', 'Mutfakta yufkalar açıldı, hatıralar da.'],
    [[[0, 'Yufka öyle ince olsun ki ışık geçsin.'], ['g', 'Sabrın katını da bizden say.'], [0, 'Bayramda ilk dilim senin.']],
      [['g', 'Kaç kat oldu nineciğim?'], [0, 'Sayma yavrum; sevgi sayılmaz.']]], { h: 14 });
  B('by_carsi', 'Bayramlık Telaşı', 'bayram', (c) => ({ set: 'carsi', view: c.way4(), walk: true, hero: { held: 'bag' }, cast: [{ look: 'cocukKiz', x: 52, held: 'balloon' }, { look: 'baba', x: -60 }] }),
    ['Arife çarşısında çocuklar bayramlık telaşındaydı.', 'Çarşı, yeni ayakkabıların neşesiyle doluydu.'],
    [[[0, 'Yeni ayakkabımla uyuyacağım!'], ['g', 'Uyu ama rüyanda da dikkat et.'], [1, 'Bayramlık, gülüşle tamam olur.']],
      [[1, 'Şekerlerin en güzelini alalım.'], ['g', 'Komşu çocukları da düşündük.']]], { h: 16 });
  B('by_arife_aksam', 'Arife Gecesi', 'bayram', () => ({ set: 'ev', view: 'still', hero: { x: -46, pose: 'sitTalk', seat: 'chair' }, cast: [{ look: 'anne', x: 28, pose: 'tea', held: 'tea', dir: -1, seat: 'chair' }, { look: 'baba', x: -122, pose: 'sitTalk', dir: 1, seat: 'chair' }], props: [['table', -9], ['lights', 0]] }),
    ['Yarın bayram; ev mis gibi, gönüller hazırdı.', 'Arife akşamı sofrada tatlı bir bekleyiş vardı.'],
    [[[0, 'Yarın sabah erken kalkacağız.'], ['g', 'Bayram uykusu en tatlı uykudur.'], [1, 'Dargın kalmasın kimse, söz mü?'], ['g', 'Söz; kapımız herkese açık.']],
      [[1, 'Arife gecesi yıldızlar bile güler.'], ['g', 'Bu evin yıldızı da annem.']]], { h: 21 });
  B('by_sabah', 'Bayram Sabahı', 'bayram', () => ({ set: 'park', view: 'front', outfit: 'bayram', cast: [{ look: 'baba', x: 50 }] }),
    ['Bayram sabahı erkenden yola çıktık; şehir bembeyaz bir huzur içindeydi.', 'Sabahın serinliğinde bayram yolunda babamla yürüdük.'],
    [[[0, 'Bayramın bereketi sabahın serinliğinde.'], ['g', 'Seninle yürümek bile bayram baba.'], [0, 'Dargınlık kalmasın, gönül geniş olsun.']],
      [['g', 'Sokaklar bile bayramlık giymiş.'], [0, 'İnsan gülünce her yer bayram olur.']]], { h: 7 });
  B('by_elopme', 'El Öpme', 'bayram', () => ({ set: 'ev', view: 'still', outfit: 'bayram', hero: { x: -38, pose: 'bow' }, cast: [{ look: 'nine', x: 24, pose: 'sit', dir: -1, seat: 'chair' }, { look: 'dede', x: 104, pose: 'sit', dir: -1, seat: 'chair' }] }),
    ['Büyüklerin elini öptüm; her dua bir hediye gibiydi.', 'Nine ile dedenin yüzünde bayramın en güzel hali vardı.'],
    [[['g', 'Bayramınız mübarek olsun nineciğim.'], [0, 'Sağ ol yavrum, ömrün bayram olsun.'], [1, 'Al bakalım bayram harçlığın.'], ['g', 'En büyük harçlık duanız.']],
      [[1, 'Gel bakalım, ne kadar büyümüşsün.'], ['g', 'Büyüsem de dizinizin dibindeyim.'], [0, 'Çok yaşa, yüzün hep gülsün.']]], { h: 10 });
  B('by_seker', 'Şeker Toplayanlar', 'bayram', () => ({ set: 'bahce', view: 'still', outfit: 'bayram', hero: { x: -34, pose: 'offer', held: 'candy' }, cast: [{ look: 'cocuk', x: 28, pose: 'offer', dir: -1 }, { look: 'cocukKiz', x: 76, pose: 'wave', dir: -1 }], props: [['balloons', -130]] }),
    ['Kapı kapı gelen çocuklar bayramı kahkahaya çevirdi.', 'Zil durmadan çaldı; şeker tabağı neşeyle boşaldı.'],
    [[[0, 'İyi bayramlar abi!'], ['g', 'İyi bayramlar, al bakalım şekerini.'], [1, 'Ben iki tane alabilir miyim?'], ['g', 'Bayramda cömertlik serbest!']],
      [[1, 'En güzel şeker burada!'], ['g', 'En güzel gülüş de sizde.']]], { h: 12 });
  B('by_paylasma', 'Paylaşılan Sofra', 'bayram', () => ({ set: 'carsi', view: 'still', outfit: 'bayram', hero: { x: -34, pose: 'hold', held: 'tray' }, cast: [{ look: 'komsu', x: 42, pose: 'offer', dir: -1 }], animals: [{ k: 'kedi', x: 110, color: '#d98a34' }] }),
    ['Bayramda sofralar paylaşıldı; komşu kapılarını tebessümle çaldık.', 'İkramlar kapıdan kapıya, dualar gönülden gönüle gitti.'],
    [[[0, 'Paylaşılan lokma bereketlenir.'], ['g', 'Bu tabak komşuluk hatırına.'], [0, 'Eksik olmayın, gönlünüz geniş olsun.']],
      [['g', 'İhtiyacı olana da ulaştıralım.'], [0, 'Bayramın anlamı tam da bu.']]], { h: 13 });
  B('by_sofra', 'Bayram Sofrası', 'bayram', () => ({ set: 'bahce', view: 'still', outfit: 'bayram', hero: { x: -136, pose: 'sitTalk', dir: 1 }, cast: [{ look: 'anne', x: -8, pose: 'sitEat', dir: -1 }, { look: 'nine', x: 46, pose: 'tea', held: 'tea', dir: -1 }, { look: 'cocukKiz', x: 100, pose: 'wave', dir: -1 }], props: [['sofra', -72]] }),
    ['Bütün aile aynı sofrada buluştu; en güzel bayram buydu.', 'Sofra uzadı, sandalyeler çoğaldı, gönüller birleşti.'],
    [[[0, 'Bu sofra eksiksiz, şükür.'], ['g', 'Bir arada olmak en büyük ziyafet.'], [1, 'Gelecek bayramda da böyle olalım.'], [2, 'Ben tatlıyı bekliyorum!']],
      [['g', 'Baklavanın ilk dilimi kime?'], [1, 'Söz verdim, sana yavrum.']]], { dry: true, h: 13 });
  B('by_koy', 'Köyde Bayram', 'bayram', (c) => ({ set: 'koy', view: c.way4(), walk: true, outfit: 'bayram', cast: [{ look: 'dede', x: 56, held: 'cane' }, { look: 'cocuk', x: -58 }], animals: [{ k: 'horoz', x: 130, y: 262 }, { k: 'koyun', x: -134, y: 262 }] }),
    ['Bayramın ikinci günü köyde büyükleri ziyarete gittik.', 'Köy meydanında her selam bir bayram sarılışıydı.'],
    [[[0, 'Bu yoldan çocukken ben de geçtim.'], ['g', 'Şimdi hatıralarını bize anlat.'], [1, 'Dede, hangi evde saklanırdın?'], [0, 'Hangisinde saklanmadım ki!']],
      [['g', 'Köyün havası bayram gibi.'], [0, 'Köyde her gün biraz bayramdır.']]], { dry: true, h: 11 });
  B('by_aksam', 'Bayram Akşamı', 'bayram', () => ({ set: 'ev', view: 'still', outfit: 'bayram', hero: { x: -50, pose: 'tea', held: 'tea', seat: 'chair' }, cast: [{ look: 'dede', x: 40, pose: 'sitTalk', dir: -1, seat: 'chair' }], animals: [{ k: 'kedi', x: -116, color: '#8a8f99' }], props: [['table', -6]] }),
    ['Bayram günü, sevdiklerle içilen son bir çayla bitti.', 'Akşam çökerken evde tatlı bir yorgunluk kaldı.'],
    [[[0, 'Bayram bir gün değil, bir hatıradır.'], ['g', 'Bu hatırayı hiç eskitmeyeceğiz.'], ['a0', 'Mırrr…']],
      [['g', 'Bir bayram daha sevdiklerle tamam.'], [0, 'Allah nice bayramlar göstersin.']]], { h: 21 });

  /* ====================================================================== SEYAHAT */
  B('sy_hazirlik', 'Bavul Zamanı', 'sabah', () => ({ set: 'ev', view: 'still', outfit: 'yazlik', hero: { x: -24, pose: 'arrange' }, animals: [{ k: 'kedi', x: -110, color: '#d98a34' }], props: [['suitcase', 30], ['suitcase', 66]] }),
    ['Bavulu hazırladım; tatil kapıdaydı.', 'Yaz yolculuğu için son gömleği de katladım.'],
    [[['g', 'Mayo, kitap, bir de merak.'], ['a0', 'Miyav!'], ['g', 'Seni komşu teyze sevecek.']],
      [['g', 'Hafif bavul, geniş gönül.'], ['g', 'Deniz, geliyorum!']]]);
  B('sy_varis', 'Varış', 'deniz', () => ({ set: 'plaj', view: 'right', walk: true, outfit: 'yazlik', hero: { held: 'suitcase' }, animals: [{ k: 'marti', x: -80, y: 100, mode: 'fly', span: 70 }, { k: 'marti', x: 90, y: 122, mode: 'fly', span: 50, s: 0.8 }] }),
    ['Trenden inince deniz kokusu karşıladı beni.', 'Bavulumla sahile yürüdüm; ayaklarım acele etti.'],
    [[['g', 'Merhaba deniz, özlemişim.'], ['g', 'Bu koku bütün yorgunluğu aldı.']]]);
  B('sy_pencere_deniz', 'Denize Açılan Sabah', 'deniz', () => ({ set: 'plaj', view: 'still', outfit: 'yazlik', hero: { x: -28, pose: 'watch', held: 'tea' }, animals: [{ k: 'yunus', x: -70, y: 232 }, { k: 'marti', x: 80, y: 262.5, mode: 'dur' }] }),
    ['Sabah çayımı denize karşı içtim; ufuk bomboş ve sonsuzdu.', 'Tatilde ilk sabah, deniz sessizce günaydın dedi.'],
    [[['g', 'Sabahın denizi cam gibi.'], ['g', 'Bugün saatler izinli.']]], { h: 8 });
  B('kp_yuruyus', 'Peri Bacaları', 'orman', (c) => ({ set: 'kapadokya', view: c.way(), walk: true, cast: [{ look: 'rehber', x: 56 }], animals: [{ k: 'tavsan', x: -130, y: 263 }, { k: 'kirlangic', x: 20, y: 98, mode: 'fly', span: 90 }] }),
    ['Peri bacaları arasında vadiyi yürüdük; rüzgâr taşlara masal anlattı.', 'Kapadokya’nın yumuşak taşları yolumuza eşlik etti.'],
    [[[0, 'Bu taşları rüzgâr yontmuş, yıl yıl.'], ['g', 'Sabır en büyük heykeltıraş demek.']],
      [['g', 'Her peri bacasının bir masalı var.'], [0, 'Dinlemek için bir ömür yetmez.']]], { h: 11 });
  B('kp_comlek', 'Çamurun Dili', 'koy', () => ({ set: 'kapadokya', view: 'still', hero: { x: -54, pose: 'knead' }, cast: [{ look: 'ressam', x: 48, pose: 'sitTalk', dir: -1, seat: 'stool' }], props: [['pottery', -12]] }),
    ['Bir çömlek ustasının yanında çamura şekil verdim.', 'Dönen çarkta çamur, ellerimde yeni bir hayat buldu.'],
    [[[0, 'Çamur acele edene küser.'], ['g', 'Sabırla dönüyorum, ellerim öğreniyor.'], [0, 'İşte testin doğdu, hayırlı olsun.']],
      [['g', 'Biraz eğri oldu galiba.'], [0, 'Eğrisi senin imzan, sev onu.']]], { h: 14 });
  B('kp_gunbatimi', 'Vadide Gün Batımı', 'k:canon', () => ({ set: 'kapadokya', view: 'still', hero: { x: -30, pose: 'sit', seat: 'rock' }, cast: [{ look: 'elif', x: 48, pose: 'sit', dir: -1, seat: 'rock' }] }),
    ['Vadide gün batarken taşlar pembe bir şala büründü.', 'Güneş, peri bacalarının ardında usulca eridi.'],
    [[[0, 'Taşlar bile utanıp kızardı.'], ['g', 'Güneşe veda böyle güzel olur.']],
      [['g', 'Bu rengi hafızama kazıyorum.'], [0, 'Fotoğraf unutur, gönül unutmaz.']]], { h: 18 });
  B('kp_balon', 'Balonlar Sabahı', 'sabah', () => ({ set: 'kapadokya', view: 'still', hero: { x: -34, pose: 'watch' }, cast: [{ look: 'elif', x: 42, pose: 'photo', held: 'camera', dir: 1 }] }),
    ['Şafakta onlarca balon göğe renkli dilekler gibi yükseldi.', 'Gün doğarken gökyüzü balonlarla süslendi.'],
    [[[0, 'Gökyüzü bugün rengârenk uyanıyor.'], ['g', 'Her balon yerde duramayan bir hayal.']],
      [['g', 'Bu manzaraya uyanmak büyük şans.'], [0, 'Erken kalkana gök hediye veriyor.']]], { h: 6 });
  B('kp_at', 'Atlar Vadisi', 'koy', () => ({ set: 'kapadokya', view: 'still', hero: { x: -46, pose: 'offer' }, animals: [{ k: 'at', x: 34, y: 264, mode: 'bak' }, { k: 'at', x: 124, y: 262, mode: 'otla', color: '#d8c3a0', s: 0.86 }] }),
    ['Güzel atlar diyarında bir atla dost olduk.', 'Atın gözlerinde vadinin sessizliği vardı.'],
    [[['g', 'Güzel dostum, yelen rüzgâr gibi.'], ['a0', 'Hiiihi!'], ['g', 'Sen de beni sevdin galiba.']]], { h: 15 });

  /* ====================================================================== ÖZEL GÜNLER */
  B('yb_sabah', 'Yılın İlk Sabahı', 'k:morning', () => ({ set: 'ev', view: 'still', hero: { x: -4, pose: 'watch', held: 'coffee' }, animals: [{ k: 'kedi', x: -66, color: '#d98a34' }] }),
    ['Yeni yılın ilk sabahında şehir sessiz bir sayfa gibiydi.'],
    [[['g', 'Günaydın yeni yıl, hoş geldin.'], ['g', 'İlk kahve, ilk dilek: huzur.'], ['a0', 'Miyav!']]], { h: 10 });
  B('yb_defter', 'Yeni Yıl Defteri', 'gece', () => ({ set: 'ev', view: 'still', hero: { x: -62, pose: 'write', held: 'pen' }, animals: [{ k: 'kedi', x: 92, color: '#3a342c' }], props: [['desk', -62]] }),
    ['Yeni yılın ilk sayfasına dileklerimi yazdım.'],
    [[['g', 'Yeni yıl boş bir sayfa, kalemim umut.'], ['g', 'İlk üç dilek: sağlık, huzur, emek.'], ['g', 'Bir de sevdiklerim hep yanımda.']]], { h: 17 });
  B('yb_alisveris', 'Yılbaşı Işıkları', 'bayram', () => ({ set: 'carsi', view: 'still', hero: { x: -40, pose: 'hold', held: 'gift' }, cast: [{ look: 'elif', x: 48, held: 'bag', dir: -1 }], props: [['lights', 0], ['gifts', 96]] }),
    ['Yılın son akşamında çarşı ışıl ışıldı.'],
    [[[0, 'Hediyenin büyüğü küçüğü olmaz.'], ['g', 'İçine niyet koyunca hepsi büyür.']]], { h: 17 });
  B('yb_gece', 'Yeni Yıla Doğru', 'bayram', () => ({ set: 'ev', view: 'still', hero: { x: -50, pose: 'sitTalk', seat: 'chair' }, cast: [{ look: 'anne', x: 30, pose: 'tea', held: 'tea', dir: -1, seat: 'chair' }, { look: 'baba', x: -124, pose: 'sitTalk', dir: 1, seat: 'chair' }], props: [['lights', 0], ['gifts', 118], ['table', -10]] }),
    ['Gece yarısı yaklaşırken dilekler nar taneleri gibi çoğaldı.'],
    [[['g', 'Üç, iki, bir… hoş geldin yeni yıl!'], [0, 'Sağlığın da mutluluğun da bol olsun.'], [1, 'Eski yıl hatıra, yeni yıl umut.'], ['g', 'Birlikte girdik, birlikte büyürüz.']]], { h: 23 });
  B('km_cicek', 'Emeğe Bir Demet', 'k:spring', () => ({ set: 'ofis', view: 'still', hero: { x: -44, pose: 'offer', held: 'bouquet' }, cast: [{ look: 'elif', x: 36, dir: -1 }, { look: 'selin', x: 90, dir: -1 }] }),
    ['Dünya Kadınlar Günü’nde ekip arkadaşlarıma birer demet çiçek götürdüm.'],
    [[['g', 'Emeğiniz ve ışığınız için teşekkürler.'], [0, 'Ne ince bir düşünce.'], [1, 'Saygı en güzel çiçektir.'], ['g', 'Her gün saygıyla, yalnız bugün değil.']]], { h: 10 });
  B('mayis_emek', 'Emeğe Selam', 'koy', () => ({ set: 'bahce', view: 'still', hero: { x: -62, pose: 'sitGround' }, cast: [{ look: 'mert', x: 62, pose: 'sitGround', dir: -1 }, { look: 'selin', x: 120, pose: 'sitGround', dir: -1 }], props: [['picnic', 0]], animals: [{ k: 'kelebek', x: 10, y: 190 }] }),
    ['Emek ve Dayanışma Günü’nde iş arkadaşlarımla bir sofrada buluştuk.'],
    [[[0, 'Emek, ekmeğin en onurlu mayası.'], ['g', 'Dayanışma da onun sıcaklığı.'], [1, 'Emeği geçen herkese selam!']]], { dry: true, h: 13 });
  B('hd_dilek', 'Gül Dibinde Dilek', 'orman', () => ({ set: 'gol', view: 'still', hero: { x: -42, pose: 'crouch', held: 'paper' }, cast: [{ look: 'elif', x: 62, pose: 'admire', dir: -1 }], animals: [{ k: 'kelebek', x: 10, y: 180 }, { k: 'kugu', x: 130, y: 236 }], props: [['flowerbed', 6]] }),
    ['Hıdırellez akşamı bir gül dalının dibine dileğimi bıraktım.'],
    [[[0, 'Dileğini gül dibine bırak.'], ['g', 'Bıraktım, kimseye söylemeden.'], [0, 'Hızır uğrar mı dersin?'], ['g', 'Umut varsa çoktan uğramıştır.']]], { h: 18 });
  B('hd_ates', 'Bahar Ateşi', 'bayram', () => ({ set: 'koy', view: 'still', hero: { x: -50, pose: 'warm' }, cast: [{ look: 'mert', x: 60, pose: 'wave', dir: -1 }, { look: 'cocukKiz', x: 106, pose: 'wave', dir: -1 }], props: [['campfire', 4], ['lights', 0]] }),
    ['Bahar ateşinin etrafında türküler söylendi, dilekler yakıldı.'],
    [[[0, 'Ateş kışı alıp götürsün!'], ['g', 'Yerine bahar bereketi gelsin.'], [1, 'Benim dileğim de uçtu!']]], { h: 20 });
  B('nv_ates', 'Nevruz Ateşi', 'bayram', () => ({ set: 'koy', view: 'still', hero: { x: -50, pose: 'warm' }, cast: [{ look: 'dede', x: 54, held: 'cane', dir: -1 }, { look: 'cocuk', x: 100, pose: 'wave', dir: -1 }], props: [['campfire', 2]] }),
    ['Nevruz’da ateşin başında baharın gelişini kutladık.'],
    [[[0, 'Nevruz, toprağın yeniden doğuşu.'], ['g', 'Bizim de gönlümüz tazelensin.'], [1, 'Merhaba bahar!']]], { h: 19 });
  B('gn_uzun', 'En Uzun Gün', 'k:turca', () => ({ set: 'plaj', view: 'back' }),
    ['Yılın en uzun gününde güneşi sonuna kadar uğurladım.'],
    [[['g', 'Güneş bugün gitmek bilmiyor.'], ['g', 'Uzun gün, uzun sevinç demek.']]], { h: 19 });
  B('ye_carsi', 'Nar Telaşı', 'aksam', () => ({ set: 'carsi', view: 'still', hero: { x: -40, pose: 'offer', held: 'bag' }, cast: [{ look: 'simitci', x: 62, pose: 'offer', held: 'bag', dir: -1 }], props: [['lights', 0]] }),
    ['Şeb-i Yelda için çarşıdan nar, ayva ve kuruyemiş aldım.'],
    [[[0, 'En kırmızı narları ayırdım sana.'], ['g', 'Nar tanesi kadar bol olsun kazancın.']]], { h: 17 });
  B('ye_gece', 'Şeb-i Yelda', 'k:brahms', () => ({ set: 'ev', view: 'still', hero: { x: -52, pose: 'sitTalk', seat: 'chair' }, cast: [{ look: 'nine', x: 52, pose: 'tea', held: 'tea', dir: -1, seat: 'chair' }, { look: 'cocukKiz', x: 112, pose: 'sit', dir: -1, seat: 'chair' }], animals: [{ k: 'kedi', x: -118, color: '#3a342c' }], props: [['stove', -176], ['yelda', 0]] }),
    ['Yılın en uzun gecesinde nar taneleri gibi masallar dağıldı.'],
    [[[0, 'En uzun gece en uzun masalı ister.'], ['g', 'Anlat nineciğim, nar gibi dağılsın.'], [1, 'Ben de masal dinleyeceğim!'], ['g', 'Gece uzun, sevgimiz daha uzun.']]], { h: 21 });
  B('an_kahvalti', 'Anneme Kahvaltı', 'sabah', () => ({ set: 'mutfak', view: 'still', hero: { x: 28, pose: 'cook', held: 'spoon' }, cast: [{ look: 'anne', x: -80, pose: 'sitTalk', dir: 1 }], props: [['sofra', -22]] }),
    ['Anneler Günü sabahı kahvaltıyı bu kez ben hazırladım.'],
    [[[0, 'Bu sofra benim için mi?'], ['g', 'Yıllardır sen kurdun, bugün ben.'], [0, 'Gözlerim doldu yavrum.'], ['g', 'Çayın şekeri gibi hep gül.']]], { h: 9 });
  B('an_yuruyus', 'Anne ile Sahil', 'k:minuet', (c) => ({ set: 'sahil', view: c.way4(), walk: true, cast: [{ look: 'anne', x: 50 }], animals: [{ k: 'marti', x: -80, y: 98, mode: 'fly', span: 80 }] }),
    ['Annemle sahilde kol kola yürüdük.'],
    [[[0, 'Küçükken de elini böyle tutardım.'], ['g', 'Aynı güven; hiç bırakmayalım.'], [0, 'Sen yürü, ben yanındayım hep.']]], { h: 16 });
  B('an_cicek', 'Anneme Güller', 'k:elise', () => ({ set: 'ev', view: 'still', hero: { x: -34, pose: 'offer', held: 'bouquet' }, cast: [{ look: 'anne', x: 34, pose: 'admire', dir: -1 }] }),
    ['Anneme en sevdiği çiçekleri verdim; yüzü bahar oldu.'],
    [[['g', 'Her gül, bir teşekkür anneciğim.'], [0, 'En güzel hediye senin yüzün.']]], { h: 11 });
  B('bb_balik', 'Babamla Balık', 'deniz', () => ({ set: 'gol', view: 'still', hero: { x: -56, pose: 'sit', seat: 'rock' }, cast: [{ look: 'baba', x: 30, pose: 'fish', held: 'rod', dir: 1 }], animals: [{ k: 'ordek', x: -124, y: 240 }, { k: 'balik', x: 118, y: 244 }], props: [['fishBucket', -10]] }),
    ['Babalar Günü’nde babamla göl kıyısında balık tuttuk.'],
    [[[0, 'Balık sabrı, insan sabrını sınar.'], ['g', 'Senden öğrendiğim en kıymetli ders.'], [0, 'Oltan titriyor, dikkat!'], ['g', 'Yakaladık baba, ikimiz birlikte!']]], { h: 10 });
  B('bb_sohbet', 'Babadan Öğütler', 'koy', () => ({ set: 'bahce', view: 'still', hero: { x: -50, pose: 'sitTalk', seat: 'stool' }, cast: [{ look: 'baba', x: 50, pose: 'tea', held: 'tea', dir: -1, seat: 'stool' }], props: [['table', 0]] }),
    ['Babamla çay içip hayatı konuştuk.'],
    [[[0, 'Sözünü tut, gerisi kendiliğinden gelir.'], ['g', 'Bu cümleyi ömrüme yazdım.'], [0, 'Bir de sevdiğine zaman ayır.']]], { h: 15 });
  B('og_ogretmen', 'Öğretmenime Ziyaret', 'k:nachtmusik', () => ({ set: 'kutuphane', view: 'still', hero: { x: -36, pose: 'offer', held: 'bouquet' }, cast: [{ look: 'ogretmen', x: 48, pose: 'admire', dir: -1 }] }),
    ['Öğretmenler Günü’nde eski öğretmenimi ziyaret ettim.'],
    [[['g', 'Öğretmenim, ellerinizden öperim.'], [0, 'Seni büyümüş görmek en güzel ödül.'], ['g', 'Bildiğim her harfte emeğiniz var.'], [0, 'Sen de öğret, ışık çoğalsın.']]], { h: 17 });
  B('ek_gunes', 'Güz Eşiğinde', 'k:gymnopedie', () => ({ set: 'orman', view: 'back' }),
    ['Güz ekinoksunda gece ile gündüz eşitlendi; ben de yavaşladım.'],
    [[['g', 'Gündüz ile gece bugün el sıkışıyor.'], ['g', 'Güz, hoş geldin; sepetim hazır.']]], { h: 18 });

  /* kış günlerine yakışmayan açık hava bölümleri */
  for (const id of ['gz_gol', 'gz_koy', 'gz_antik', 'gz_yagmur_orman', 'kr_ninedede', 'sc_tavla', 'sc_resim', 'ak_arkadas', 'ak_ney', 'og_park', 'ev_boya']) T[id].seasons = ['ilkbahar', 'yaz', 'sonbahar'];

  return { T };
})();
