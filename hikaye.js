/*
 * Anahtar · Hikâyeler
 * Sesli Hikâyeler (sesli.js: hikâyeler ve şiirler, Ramazan'ın sesiyle) ile başlıklar, sayılarıyla:
 * Günlük Hikâyeler (yılın her gününe bir hikâye, gunluk.js), Samuray Hikâyeleri
 * (samuray.js), Çöp Adam Oyunu (oyun.js) ve Özdeyişler (ozdeyis.js). Her bölüme doğrudan dokunulup girilir.
 * Günlük hikâyeler türlerine, aylara ve mevsimlere göre bulunur; her biri bölüm bölüm oynayan sahne ve müzikle açılır.
 * Ayrıca açılış takvimindeki sahne simgeleri ile tarih yerine kullanılan kısa benzetmeli ifadeler burada üretilir.
 * Güvenlik kuralı (CSP) satır içi kod/stil kabul etmez: olaylar addEventListener ile bağlanır.
 */
'use strict';
window.AnahtarHikaye = (() => {
  const $ = (id) => document.getElementById(id);

  /* ======================================================================
     HİKÂYELER: sahne adı, başlık, geçtiği mevsim ve saat, müzik, metin, simge
     ====================================================================== */
  const S = (id, title, season, hour, piece, bg, text, art) => ({ id, title, season, hour, piece, bg, text, art });
  const LIST = [
    S('simit', 'Sabah Simidi', 'sonbahar', 8, 'turca', '#3b6f8e', 'Camlı arabada altın halkalar dizili. “Taze simit!” sesi sabahı uyandırır.',
      '<circle cx="24" cy="24" r="11.5" fill="none" stroke="#8e4a12" stroke-width="10"/><circle cx="24" cy="24" r="11.5" fill="none" stroke="#c9772a" stroke-width="7"/><circle cx="24" cy="24" r="11.5" fill="none" stroke="#ffe9b8" stroke-width="2.6" stroke-dasharray=".9 3.6" stroke-linecap="round"/>'),
    S('talk', 'Yoldaki Selam', 'sonbahar', 8, 'nachtmusik', '#46688c', 'Karşıdan tanıdık bir yüz gelir. Hâl hatır sorulur, hava konuşulur; kısa bir sohbet bütün günü ısıtır.',
      '<path d="M11 11h18a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H19l-6 5v-5h-2a4 4 0 0 1-4-4v-6a4 4 0 0 1 4-4Z" fill="#fffaf0"/><path d="M24 24h13a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4h-1v4.5L30.5 36H24a4 4 0 0 1-4-4v-4a4 4 0 0 1 4-4Z" fill="#f2af44"/><g fill="#46688c"><circle cx="14" cy="18" r="1.7"/><circle cx="20" cy="18" r="1.7"/><circle cx="26" cy="18" r="1.7"/></g>'),
    S('kus', 'Güvercin Sofrası', 'sonbahar', 10, 'morning', '#8ba1ba', 'Cebinde kalan ekmek kırıntıları güvercinlere bayram olur. Genç kalkınca hepsi birden havalanır; gök kanat sesiyle dolar.',
      '<path d="M10 25l7 1.5c2-5 7-7.5 12-6.5.5-3.5 3-5.5 5.8-5.5 2.6 0 4.4 1.8 4.6 4l3.1 1.2-3.2 1.3c-.6 8.5-6.3 13.5-13.3 13.5-5 0-9-2-11-5.5Z" fill="#59657a"/><path d="M19 27c3-4 9-4.5 13-1-3 4.5-9 5.5-13 1Z" fill="#aab3c4"/><circle cx="35.5" cy="18.5" r="1.3" fill="#fff"/><path d="M22 33v5M28 33v5" stroke="#c96a55" stroke-width="1.8" stroke-linecap="round"/><circle cx="36" cy="38" r="1.5" fill="#f0cf8a"/><circle cx="40" cy="35.5" r="1.1" fill="#f0cf8a"/><circle cx="14" cy="38" r="1.2" fill="#f0cf8a"/>'),
    S('read', 'Banktaki Kitap', 'ilkbahar', 10, 'elise', '#56643f', 'Kitabın arasına bir yaprak düşer; genç onu ayraç yapar. Sayfalar döndükçe yol uzar, hikâye hikâyeye karışır.',
      '<path d="M9 14.5C14 12.5 19.5 13.5 24 17v20c-4.5-3-10-4-15-2Z" fill="#fff6e0"/><path d="M39 14.5C34 12.5 28.5 13.5 24 17v20c4.5-3 10-4 15-2Z" fill="#f1e3c4"/><path d="M12.5 19.5c3-.6 6 0 8 1.2M12.5 24c3-.6 6 0 8 1.2M12.5 28.5c3-.6 6 0 8 1.2M27.5 20.7c2-1.2 5-1.8 8-1.2M27.5 25.2c2-1.2 5-1.8 8-1.2" stroke="#9a8a6a" stroke-width="1.3" fill="none"/><path d="M30 14v14.5l2.8-2.4 2.8 2.4V13.2Z" fill="#b8332c"/>'),
    S('cat', 'Mırıltı', 'ilkbahar', 7, 'minuet', '#c98a22', 'Kaldırımda bir kedi yolunu keser. Genç diz çöker; mırıltı, günün en güzel selamı olur.',
      '<path d="M12 12l8.5 5.5a14 14 0 0 1 7 0L36 12l-.8 12.5c1 2 1.3 3.5 1.3 5C36.5 36 31 39.500 24 39.500S11.5 36 11.5 29.5c0-1.5.3-3 1.3-5Z" fill="#3a332c"/><path d="M14 15.5l4.5 3-4 3ZM34 15.5l-4.5 3 4 3Z" fill="#e9a59c"/><path d="M15.5 27q3-3.2 6 0-3 2.4-6 0ZM26.5 27q3-3.2 6 0-3 2.4-6 0Z" fill="#cfe06a"/><path d="M18.5 25.6v2.8M29.5 25.6v2.8" stroke="#14100a" stroke-width="1.4"/><path d="M22.4 31.2h3.2L24 33Z" fill="#e48b86"/><path d="M17 31.5 7 30M17 33.5 8 36M31 31.5 41 30M31 33.5l9 2.5" stroke="#fff3df" stroke-width=".9"/>'),
    S('cicek', 'Bahar Tarhı', 'ilkbahar', 11, 'spring', '#6a9a4c', 'Kelebekler tarhın üstünde dans eder. Genç bir çiçeği koklar; bahar cebinde taşınacak kadar yakındır.',
      '<path d="M24 25v15" stroke="#2f5a22" stroke-width="2.4" stroke-linecap="round"/><path d="M24 35c-5 .5-8-2-9-5.5 4.5-1 8 1 9 5.5ZM24 32c4 .3 7-1.8 8-5-4-.8-7 1-8 5Z" fill="#3f7a2c"/><g fill="#f07a9a"><circle cx="24" cy="12.5" r="5.6"/><circle cx="31" cy="17.5" r="5.6"/><circle cx="28.4" cy="25" r="5.6"/><circle cx="19.6" cy="25" r="5.6"/><circle cx="17" cy="17.5" r="5.6"/></g><circle cx="24" cy="19.5" r="4.5" fill="#ffd54a"/>'),
    S('ucurtma', 'Göğe Selam', 'ilkbahar', 14, 'danube', '#5f9fd6', 'Rüzgâr tam kıvamında. Kırmızı sarı uçurtma yükseldikçe gencin yüreği de hafifler.',
      '<path d="M28 7l10 12-12 16-10-17Z" fill="#b8332c"/><path d="M28 7l10 12H28ZM26 35 16 18h12Z" fill="#f2af44"/><path d="M28 7l-2 28M16 18l22 1" stroke="#4a2f1c" stroke-width="1"/><path d="M26 35c-4 3-9 0-12 4s-5 2-6 3" stroke="#fffaf0" stroke-width="1.3" fill="none"/><path d="M20 34.5l4 4M24 35.5l-4 4M12 38.5l3.5 3.5M15.5 38 12 42" stroke="#b8332c" stroke-width="1.6" stroke-linecap="round"/>'),
    S('ball', 'Top Sektirme', 'ilkbahar', 13, 'ode', '#59913c', 'Yolda unutulmuş bir top… Bir, iki, üç. Yirmiye varınca genç çocukluğuna gülümser.',
      '<circle cx="24" cy="24" r="13.5" fill="#fbfbf6" stroke="#23222c" stroke-width="1.6"/><path d="M24 17.5l6 4.4-2.3 7h-7.4l-2.3-7Z" fill="#23222c"/><path d="M24 17.5v-6.7M30 21.9l6.4-2.2M27.7 28.9l4 5.6M20.3 28.9l-4 5.6M18 21.9l-6.4-2.2" stroke="#23222c" stroke-width="1.5"/>'),
    S('cesme', 'Eski Çeşme', 'yaz', 9, 'prelude', '#5f8ea2', 'Taş kemerin altından buz gibi su akar. Yıllardır nice yolcu içmiştir bu sudan; şimdi sıra gençte.',
      '<path d="M12 40V17a12 12 0 0 1 24 0v23Z" fill="#d7ccb0"/><path d="M17 36V19a7 7 0 0 1 14 0v17Z" fill="#a8996f"/><path d="M24 20h-4.5v3" stroke="#f2c14e" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M19.5 24.5c-.6 3-.9 6-.9 8" stroke="#e0f6ff" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M10 34h24l-3 6H13Z" fill="#c6b994"/><ellipse cx="22" cy="34" rx="12" ry="1.8" fill="#8fd0e6"/><path d="M39 21c2 3 3.2 4.6 3.2 6.4a3.2 3.2 0 0 1-6.4 0c0-1.8 1.2-3.4 3.2-6.4Z" fill="#d5f3ff"/>'),
    S('dondurma', 'Külahta Yaz', 'yaz', 14, 'danube', '#e49db3', 'Kırmızı şemsiyeli arabada Maraş dondurması uzar da uzar. Yaz, külahın içinde erimeye başlar.',
      '<path d="M15.5 23h17L24 43Z" fill="#d69a48"/><path d="M18 26.5l9.5 9M30.5 26.5l-9.5 9M22 24l8 7.5M26 24l-8 7.5" stroke="#a96e2a" stroke-width="1.1"/><circle cx="24" cy="20.5" r="8.6" fill="#fff3da"/><circle cx="24" cy="12" r="6.4" fill="#d9486a"/><circle cx="21.5" cy="10" r="1.6" fill="#fff" opacity=".65"/><circle cx="27" cy="6.8" r="2" fill="#8e2a26"/>'),
    S('atesbocegi', 'Ateş Böcekleri', 'yaz', 21, 'prelude', '#151d45', 'Yaz gecesi küçük ışıklar uyanır. Genç elini uzatır; bir ışık parmaklarının arasından süzülüp gider.',
      '<circle cx="25" cy="29" r="11" fill="#e9ff7a" opacity=".2"/><circle cx="25" cy="30" r="6.4" fill="#e9ff7a" opacity=".5"/><ellipse cx="25" cy="30" rx="3.6" ry="4.6" fill="#f6ffb0"/><path d="M23 21c-6-6-11-5-11-1.5s6 5 11 3ZM27 21c6-6 11-5 11-1.5s-6 5-11 3Z" fill="#dfe8ff" opacity=".8"/><ellipse cx="25" cy="22.5" rx="3.4" ry="4.2" fill="#6a5330"/><circle cx="25" cy="17.5" r="2.4" fill="#8a6f44"/><path d="M23.5 15.5 21 12M26.500 15.500 29 12" stroke="#cdd5ff" stroke-width="1"/><circle cx="12" cy="35" r="1.6" fill="#f6ffb0"/><circle cx="37" cy="37" r="1.3" fill="#f6ffb0"/><circle cx="36" cy="10" r="1" fill="#f6ffb0"/>'),
    S('stars', 'Yıldız Nöbeti', 'yaz', 23, 'moonlight', '#1c2352', 'Gece olunca parkta tek bir bank uyanık kalır. Genç oturup başını göğe kaldırır. Bir yıldız kayar; dileğini kimseye söylemez, yalnızca gülümser.',
      '<path d="M22 12l3.2 8.8L34 24l-8.8 3.2L22 36l-3.2-8.8L10 24l8.8-3.2Z" fill="#ffd866"/><path d="M35 9l1.3 3.7L40 14l-3.7 1.3L35 19l-1.3-3.7L30 14l3.7-1.3Z" fill="#fff4c9"/><circle cx="13" cy="12" r="1.4" fill="#fff"/><circle cx="36" cy="34" r="1.6" fill="#cfd6ff"/><circle cx="14" cy="37" r="1" fill="#fff"/>'),
    S('yaprak', 'Yaprak Hışırtısı', 'sonbahar', 13, 'danube', '#59381f', 'Süpürülmüş yaprak yığını davet eder. Bir tekme, bin altın pul… Genç çocuk gibi güler.',
      '<path d="M24 6l3.5 8 5.5-2.5-1.8 9 7.8-2.2-3.2 7.4 4.2 2.6-9.6 5.2 1.4 5-6.6-1.6L24 42l-1.2-5.1-6.6 1.6 1.4-5-9.6-5.2 4.2-2.6-3.2-7.4 7.8 2.2-1.8-9 5.5 2.5Z" fill="#ee8a2c"/><path d="M24 14v28M24 26l7-6M24 26l-7-6M24 32l8-3M24 32l-8-3" stroke="#a9541a" stroke-width="1.3" fill="none" stroke-linecap="round"/>'),
    S('semsiye', 'Yağmur Yürüyüşü', 'sonbahar', 9, 'gymnopedie', '#4b566b', 'İlk damlalarla kırmızı şemsiye açılır. Genç acele etmez; yağmurda yürümenin de ayrı bir tadı vardır.',
      '<path d="M8 25c1-10 7.5-15.5 16-15.5S39 15 40 25c-2.6-2-5.4-2-8 0-2.6-2-5.4-2-8 0-2.6-2-5.4-2-8 0-2.6-2-5.4-2-8 0Z" fill="#d0443a"/><path d="M24 9.5v-3M24 23v13.5a3.4 3.4 0 0 1-6.8 0" stroke="#f3e7d0" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M12 31l-1.8 4.5M34 30l-1.8 4.5M39 34l-1.4 3.5M30 37l-1.4 3.5" stroke="#bfe2ff" stroke-width="1.8" stroke-linecap="round"/>'),
    S('dog', 'Hadi Getir!', 'sonbahar', 15, 'variations', '#a9724a', 'Sarı tüylü dost topu görünce kulaklarını diker. Top uçar, köpek koşar; neşe her seferinde geri döner.',
      '<path d="M13 17c-5 1-6.5 8-4.5 13 2.5 1.5 5 .5 6.5-2ZM35 17c5 1 6.5 8 4.5 13-2.5 1.5-5 .5-6.5-2Z" fill="#5e381e"/><path d="M13.5 23c0-7 4.5-12 10.5-12s10.5 5 10.5 12c0 8-4 15-10.5 15S13.5 31 13.5 23Z" fill="#e8b271"/><ellipse cx="24" cy="30.5" rx="7.5" ry="6" fill="#f8e4c2"/><circle cx="19" cy="21.5" r="2" fill="#2a1a0c"/><circle cx="29" cy="21.5" r="2" fill="#2a1a0c"/><ellipse cx="24" cy="27.2" rx="3.2" ry="2.3" fill="#241610"/><path d="M24 29.5v3M20.5 32.5q3.5 2.5 7 0" stroke="#5a3418" stroke-width="1.2" fill="none"/><path d="M22 33.8q2 7 4 0Z" fill="#e66e74"/>'),
    S('kestane', 'Kestane Kokusu', 'kis', 16, 'canon', '#8c4a22', 'Köşedeki tezgâhtan ince bir duman yükselir. Bir kese sıcak kestane hem elleri hem gönlü ısıtır.',
      '<path d="M18 17c.8-2.5 1.8-4 3-5 .6 2 1.8 3.5 3.5 4.8 4.5 2.2 7 6 7 10.2 0 6-5 10-10.5 10S10.5 33 10.5 27c0-4.2 3-8.2 7.5-10Z" fill="#4d230f"/><path d="M12.5 31c2 3.8 5 6 8.5 6s6.5-2.2 8.5-6c-5 2.2-12 2.2-17 0Z" fill="#e7c391"/><path d="M15 23c1.5-2.5 3.5-3.6 5.5-4" stroke="#c67a45" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M32 22.5c.5-1.7 1.2-2.8 2.2-3.5.4 1.4 1.2 2.4 2.4 3.3 3 1.5 4.7 4 4.7 6.9 0 4-3.3 6.7-7 6.7-2 0-3.8-.7-5-2 1.8-1.900 2.900-4.300 2.900-7Z" fill="#6e3316"/><path d="M22 9c-1.5-2 1-3 0-5M34 15c-1.5-2 1-3 0-5" stroke="#fff3df" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".75"/>'),
    S('window', 'Sahaf Vitrini', 'kis', 18, 'prelude', '#3a3866', 'Eski kitapların arasında kara bir kedi uyuklar. Genç camdan içeri bakar: yarın uğramaya söz verir.',
      '<rect x="11" y="15" width="26" height="23" rx="2" fill="#ffd98a" stroke="#6e4630" stroke-width="2.4"/><path d="M24 15v23M11 26h26" stroke="#6e4630" stroke-width="1.8"/><path d="M10 9h28l2 6H8Z" fill="#b8332c"/><path d="M16 9l-1 6M22 9v6M29 9l1 6M34 9l1.5 6" stroke="#f6efdd" stroke-width="2.6"/><path d="M27 37.5c0-5 1.6-7 4-7.2l-1-3.6 2.4 1.8 2.2-1.8-.8 3.8c2 .8 3.2 2.8 3.2 7Z" fill="#221e18"/><path d="M13 24v-5h2.5v5M16.5 24v-6.5H19V24" fill="#5d6b4a"/>'),
    S('snowman', 'Kardan Adam', 'kis', 11, 'variations', '#6f90ba', 'Kardan adamın şapkası biraz yana kaymış. Genç bir kartopu yuvarlar, nişan alır: tam isabet!',
      '<circle cx="24" cy="32" r="9.5" fill="#fff"/><circle cx="24" cy="18.5" r="6.8" fill="#fff"/><path d="M18 12.5h12M20.5 12V6.500h7V12" stroke="#23222c" stroke-width="2.4" fill="#23222c"/><circle cx="21.7" cy="17" r="1.1" fill="#222"/><circle cx="26.3" cy="17" r="1.1" fill="#222"/><path d="M23.5 19.5l7 1.5-7 1.3Z" fill="#e8761e"/><path d="M18 23.5q6 2.8 12 0v3q-6 2.8-12 0Z" fill="#b8332c"/><circle cx="24" cy="31" r="1.2" fill="#2b2b33"/><circle cx="24" cy="35.5" r="1.2" fill="#2b2b33"/><path d="M15 28 8 23M33 28l7-5" stroke="#4a3020" stroke-width="1.8" stroke-linecap="round"/>'),
    S('ates', 'Kış Ateşi', 'kis', 0, 'canon', '#2c2142', 'Soğuk gecede küçük bir ateş çıtırdar. Genç ellerini uzatır; kıvılcımlar yıldızlara karışır.',
      '<path d="M13 39l22-6M13 33l22 6" stroke="#8a5a34" stroke-width="3.6" stroke-linecap="round"/><path d="M24 7c1.5 6 10 10 10 19 0 6-4.5 10-10 10s-10-4-10-10c0-5 3-7 4-11 2 2 2.5 3.5 2.5 5.5C23 18 25 13 24 7Z" fill="#ee5a22"/><path d="M24.5 18c1 4 5.5 6.5 5.5 11.5 0 3.6-2.7 6-6 6s-6-2.4-6-6c0-3 2-4.5 3-7 1 1 1.5 2 1.5 3.5 1.5-2 2.5-5 2-8Z" fill="#fc9425"/><path d="M24 26c.8 2.8 3.3 3.8 3.3 6.3a3.3 3.3 0 1 1-6.6 0c0-2.2 2.3-3.2 3.3-6.3Z" fill="#ffd650"/>'),
    S('cay', 'Tavşankanı Çay', 'sonbahar', 21, 'gymnopedie', '#6e3425', 'İnce belli bardakta sıcacık bir akşam. İlk yudumda günün yorgunluğu buharla birlikte uçup gider.',
      '<ellipse cx="24" cy="37" rx="13" ry="3.2" fill="#f3ead8"/><path d="M17 18h14c-.6 5-4 7.5-3.4 11.5.5 3 2.6 4.5 1.9 7h-11c-.7-2.5 1.4-4 1.9-7C21 25.5 17.600 23 17 18Z" fill="#c8431f" stroke="#fff4e4" stroke-width="1.6" stroke-linejoin="round"/><path d="M18.2 18h11.6" stroke="#fff4e4" stroke-width="2.6"/><path d="M21 13.5c-2-2.2 1.5-3.8 0-6.2M27 13.5c-2-2.2 1.5-3.8 0-6.2" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".75"/>'),
    S('sleepy', 'Gece Yorgunluğu', 'sonbahar', 2, 'brahms', '#2d2a5a', 'Uzun yürüyüşün sonunda bank yumuşak bir yastık gibi gelir. Genç gözlerini kapatır; şehir fısıltıyla ninni söyler.',
      '<path d="M23 12.5a13 13 0 1 0 9.5 21.5A11 11 0 0 1 23 12.5Z" fill="#f6efd2"/><path d="M27.5 11h7l-7 7h7" stroke="#cdd5ff" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M35.5 21.5H40L35.5 26H40" stroke="#cdd5ff" stroke-width="1.7" fill="none" stroke-linejoin="round" stroke-linecap="round"/>'),
    S('warrior', 'Eski Zamandan Yolcu', 'sonbahar', 17, 'turca', '#4d2a2c', 'Alacakaranlıkta bir savaşçı ile boz bir kurt yolun karşısından gelir. Selamlaşırlar; geçmiş, bugüne “Yolun açık olsun” der.',
      '<path d="M17 21c-1-6-1.5-12 .5-15 3.5-2.5 10-2 12.5 1 1.5 4 1.5 9 1 14Z" fill="#f4eede"/><path d="M29.5 8c6 1.5 9 6 9 13-3-3-6-4-8.5-4Z" fill="#ddd2b6"/><path d="M16 20.5c5.5-1.5 11-1.5 16 0v4c-5-1.5-10.5-1.5-16 0Z" fill="#c29a42"/><path d="M17 24h14c.5 6-2 11-7 11s-7.5-5-7-11Z" fill="#d7a077"/><path d="M17.5 28c2 1 4 1 6.5-.5 2.5 1.5 4.5 1.5 6.5.5.5 7-2 12.5-6.5 13.5C19.500 40.500 17 35 17.5 28Z" fill="#211a14"/><circle cx="20.8" cy="26" r="1.2" fill="#1a120c"/><circle cx="27.2" cy="26" r="1.2" fill="#1a120c"/><circle cx="24" cy="21.5" r="1.8" fill="#b8332c"/>'),
    S('companions', 'Üç Yoldaş', 'sonbahar', 20, 'ode', '#232349', 'Ay doğarken savaşçı ile kurt gencin yanına katılır. Üç gölge tek yolda yürür; yol kısalır.',
      '<circle cx="35" cy="11" r="5" fill="#fff1c2"/><circle cx="37.2" cy="9.6" r="4.4" fill="#232349"/><path d="M5 39h38" stroke="#c9b99a" stroke-width="2.4" stroke-linecap="round"/><path d="M8.5 19c-.4-4-.4-7 .4-9 1.6-1.2 4-1.2 5.4 0 .8 2 .8 5 .4 9Z" fill="#f4eede"/><circle cx="11.6" cy="21.5" r="3.2" fill="#c58f68"/><path d="M6.5 38c.5-9 2-14 5-14s4.500 5 5 14Z" fill="#8a2a26"/><circle cx="22.500" cy="21" r="3.4" fill="#f2c9a0"/><path d="M19 33c0-6 1.200-8.600 3.500-8.600S26 27 26 33Z" fill="#b07a4f"/><path d="M21 33l-1.500 5M24 33l1.8 5" stroke="#e9dcc3" stroke-width="1.700" stroke-linecap="round"/><path d="M20 25.500c-3 .5-4-1-6-.200" stroke="#e0513b" stroke-width="1.700" fill="none" stroke-linecap="round"/><path d="M28.500 32c1-2.500 3.500-3.500 6-3l1.500-4 1.800 3.200 2.400-.6-.4 3.400 2.200 1.600-3.800.9c-.4 1.400-1 2.400-2 3.100l.6 3.400H35l-1.200-3h-4l-1 3H27l.2-4.200c-1.8.6-3.400.2-4-1 1.800.2 3-.8 5.3-2.8Z" fill="#b9b2a2"/>'),
  ];
  const BY = Object.fromEntries(LIST.map((s) => [s.id, s]));

  const icon = (id) => {
    const s = BY[id];
    return s ? `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="23.5" fill="${s.bg}"/>${s.art}</svg>` : '';
  };

  /* ======================================================================
     BENZETMELİ TARİH: "48. hafta · 4. çeyrek" yerine güne, mevsime ve hikâyenin akışına göre
     ====================================================================== */
  const seasonOf = (d) => { const m = d.getMonth(); return m === 11 || m <= 1 ? 'kis' : m <= 4 ? 'ilkbahar' : m <= 7 ? 'yaz' : 'sonbahar'; };
  const NAME = { sonbahar: 'Güz', kis: 'Kış', ilkbahar: 'Bahar', yaz: 'Yaz' };
  const GEN = { sonbahar: 'Güzün', kis: 'Kışın', ilkbahar: 'Baharın', yaz: 'Yazın' };
  const WEEKDAY = ['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'];
  const WEEKDAY_OF = ['pazarı', 'pazartesisi', 'salısı', 'çarşambası', 'perşembesi', 'cuması', 'cumartesisi'];
  const timeOf = (h) => (h < 5 ? 'gecesi' : h < 12 ? 'sabahı' : h < 14 ? 'öğlesi' : h < 17 ? 'ikindisi' : h < 21 ? 'akşamı' : 'gecesi');
  const plusDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  /** Mevsim içindeki yeri: ilk/son hafta günü ya da mevsim başı/ortası/sonu */
  function place(d) {
    const season = seasonOf(d);
    const edge = seasonOf(plusDays(d, 7)) !== season ? 'son' : seasonOf(plusDays(d, -7)) !== season ? 'ilk' : null;
    const part = [11, 2, 5, 8].includes(d.getMonth()) ? 'başı' : [0, 3, 6, 9].includes(d.getMonth()) ? 'ortası' : 'sonu';
    return { season, edge, part };
  }
  /** Şu an için: "Güzün son cuma gecesi" / "Kış ortası, pazar sabahı". Gece yarısından sonrası bir önceki güne sayılır. */
  function tarih(now = new Date()) {
    const h = now.getHours(), d = plusDays(now, h < 5 ? -1 : 0), p = place(d);
    return p.edge ? `${GEN[p.season]} ${p.edge} ${WEEKDAY[d.getDay()]} ${timeOf(h)}` : `${NAME[p.season]} ${p.part}, ${WEEKDAY[d.getDay()]} ${timeOf(h)}`;
  }
  /** Takvimde seçilen gün için: "Güzün son cuması" / "Güz sonu, bir salı" */
  function gunTarihi(d) {
    const p = place(d);
    return p.edge ? `${GEN[p.season]} ${p.edge} ${WEEKDAY_OF[d.getDay()]}` : `${NAME[p.season]} ${p.part}, bir ${WEEKDAY[d.getDay()]}`;
  }
  /** Hikâyenin kendi zamanı: "Bir güz akşamı" */
  const hikayeTarihi = (season, hour) => `Bir ${NAME[season].toLocaleLowerCase('tr')} ${timeOf(hour)}`;

  const WALK = {
    sonbahar: ['yapraklar mektup gibi', 'lambalar nöbetçi gibi'],
    kis: ['kar, boş bir sayfa gibi', 'gece, yün bir atkı gibi'],
    ilkbahar: ['dallar yeni uyanmış gibi', 'bahar kokusu ninni gibi'],
    yaz: ['güneş, süzme bal gibi', 'yıldızlar tuz taneleri gibi'],
  };
  const SIMILE = {
    stars: 'yıldızlar kıvılcım gibi', read: 'sayfalar yaprak gibi', sleepy: 'uyku, yorgan gibi iner', cay: 'buhar, ince bir mektup gibi',
    kus: 'kanatlar sayfa sesi gibi', window: 'camdaki ışık davet gibi', cat: 'mırıltı, ılık türkü gibi', cicek: 'çiçekler renkli harf gibi',
    dog: 'neşe, zıplayan top gibi', talk: 'selam, sıcak ekmek gibi', snowman: 'kardan adam bekçi gibi', ball: 'top, küçük güneş gibi',
    ates: 'alevler dans eder gibi', cesme: 'su, eski bir masal gibi', ucurtma: 'uçurtma, göğe selam gibi', yaprak: 'yapraklar altın pul gibi',
    semsiye: 'yağmur ince bir ney gibi', atesbocegi: 'ışıklar cepte yıldız gibi', kestane: 'kestane, sıcak anı gibi', simit: 'simit, sabah halkası gibi',
    dondurma: 'yaz, külahta erir gibi', warrior: 'geçmiş yoldan selam verir gibi', companions: 'üç gölge, tek yol gibi',
  };
  /** Hikâyenin o anki akışına göre kısa benzetme (yürürken mevsime, durunca etkinliğe göre) */
  function benzetme(name, season, part) {
    return SIMILE[name] || WALK[season || seasonOf(new Date())][part === 'gece' || part === 'aksam' ? 1 : 0];
  }

  /* ======================================================================
     HİKÂYELER BÖLÜMÜ ve bölüm bölüm oynatıcı
     ====================================================================== */
  const G = () => window.AnahtarGunluk, SC = () => window.AnahtarSahne, MU = () => window.AnahtarMuzik, BE = () => window.AnahtarBesteci;
  const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const CHAPTER_SECONDS = 24, SOUND_KEY = 'anahtar.muzik';
  const cap = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const iconEl = (gun, cls) => { const s = el('span', cls); s.innerHTML = G().ikon(gun); return s; };
  const button = (cls, text) => { const b = el('button', cls, text); b.type = 'button'; return b; };
  const dateOf = (gun) => { const [y, m, d] = gun.key.split('-').map(Number); return new Date(y, m - 1, d); };
  const longDay = (gun) => `${gun.gunNo} ${MONTHS[gun.ay]} ${cap(gun.hafta)}`;

  /* ---------------------------------------------------------------- anlatıcı (ses.js)
     Her bölümde yalnız o bölümün sesi çalar; konuşurken müzik kısılır, söz bitince sahne müzikle sürer. */
  const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true" class="mic-ic"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.500 6.500 0 0 0 13 0M12 17.500V21M8.500 21h7"/></svg>';
  const DUCK = 0.22, AFTER_VOICE = 0.7;
  /* anlatıcının sesi müzikten ayrı açılıp kapanır: daha önce müziği kapatmış olmak onu susturmaz */
  const VOICE_KEY = 'anahtar.anlatim';
  const voiceOn = () => { try { return localStorage.getItem(VOICE_KEY) !== '0'; } catch { return true; } };
  const narrator = () => (window.AnahtarSesler ? window.AnahtarSesler.anlatici : '');
  /* o günün kaydı; hikâye metni sonradan değiştiyse (başlık uyuşmuyorsa) ses çalınmaz */
  function recordingFor(gun) {
    const r = window.AnahtarSesler && window.AnahtarSesler.gunler[gun.key];
    return r && r.baslik === gun.baslik && r.bas.length === gun.bolumler.length ? r : null;
  }
  const chapterLength = (rec, i) => (rec ? Math.max(14, Math.ceil(rec.son[i] - rec.bas[i]) + 5) : CHAPTER_SECONDS);
  let speech = null, speechWatch = null; // tek ses öğesi: ilk dokunuşla açılır, sonraki günlerde yeniden kullanılır
  function speechEl() {
    if (!speech) {
      speech = new Audio();
      speech.preload = 'auto';
      speech.addEventListener('ended', () => { if (state) kisik(AFTER_VOICE); }); // son sahnede de müzik yükselir
      // ses yüklenemezse (ör. internet yok) hikâye sessizce eski akışıyla sürer
      speech.addEventListener('error', () => { if (state && state.rec) { state.rec = null; state.length = CHAPTER_SECONDS; showNarrator(); kisik(1); updateButtons(); } });
    }
    return speech;
  }
  const voiceDone = () => !state || !state.rec || speech.ended || speech.currentTime >= state.rec.son[state.i] - 0.03;
  function resumeVoice() {
    if (!state || !state.rec) return;
    if (voiceDone()) { kisik(AFTER_VOICE); return; }
    kisik(voiceOn() ? DUCK : AFTER_VOICE);
    const started = speech.play();
    if (started) started.catch((err) => { if (state && err && err.name === 'NotAllowedError') { state.playing = false; kisik(AFTER_VOICE); updateButtons(); } });
  }
  /* bölümün sesini başlatır (iPhone için dokunuşla aynı anda çağrılır). Sırayla akarken ses zaten bu
     bölümün başında beklediği için ileri sarılmaz; yalnızca bölüm atlanınca sarılır. */
  function startVoice() {
    if (!state || !state.rec) return;
    speechEl().muted = !voiceOn();
    const from = state.rec.bas[state.i], at = speech.currentTime;
    const ready = state.i > 0 ? at > state.rec.son[state.i - 1] - 0.5 && at < from + 0.3 : at < 0.3;
    if (!ready) speech.currentTime = from;
    if (!ready && from > 0 && speech.readyState < 1) { // ortadaki bölümden açılışta ses yüklenince yeniden sarılır
      const gun = state.gun.key, i = state.i;
      speech.addEventListener('loadedmetadata', () => { if (state && state.rec && state.gun.key === gun && state.i === i && speech.currentTime < from - 0.5) speech.currentTime = from; }, { once: true });
    }
    if (state.playing) resumeVoice(); else { speech.pause(); kisik(AFTER_VOICE); }
  }
  function stopVoice() {
    if (speech) { speech.pause(); speech.removeAttribute('src'); speech.load(); }
    kisik(1);
  }
  /* bölümün sözü bitince ses durur; sıradaki bölümün sözü kendi sahnesinde başlar */
  function watchVoice() {
    if (!state || !state.rec || !speech || speech.paused || speech.seeking || speech.readyState < 1) return;
    if (speech.currentTime >= state.rec.son[state.i]) { speech.pause(); kisik(AFTER_VOICE); return; }
    // ileri sarılamadıysa (ses baştan çalıyorsa) yanlış bölüm okunmasın diye anlatım kapatılır
    if (speech.currentTime < state.rec.bas[state.i] - 3) { state.rec = null; stopVoice(); state.length = CHAPTER_SECONDS; showNarrator(); updateButtons(); }
  }
  function showNarrator() {
    const v = $('stVoice');
    v.hidden = !(state && state.rec);
    v.textContent = state && state.rec ? `Anlatan: ${narrator()}${voiceOn() ? '' : ' (sesi kapalı)'} · Ses: ElevenLabs` : '';
  }
  function toggleVoice() {
    if (!state || !state.rec) return;
    try { localStorage.setItem(VOICE_KEY, voiceOn() ? '0' : '1'); } catch { /* yok say */ }
    if (speech) { speech.muted = !voiceOn(); if (!speech.paused) kisik(voiceOn() ? DUCK : AFTER_VOICE); }
    showNarrator();
    updateButtons();
  }

  /* ---------------------------------------------------------------- bölüm: beş başlık
     Sesli Hikâyeler · Günlük Hikâyeler (bugünün hikâyesi, raflar, aylar) · Samuray Hikâyeleri · Çöp Adam Oyunu · Özdeyişler */
  /* mevsim simgesi: kar tanesi, çiçek, güneş, yaprak */
  const GLIF = {
    kis: '<path d="M8 1.500v13M2.400 4.750l11.200 6.500M2.400 11.250l11.200-6.500M6.200 2.300 8 4l1.800-1.700M6.200 13.700 8 12l1.800 1.700" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round"/>',
    ilkbahar: '<g fill="currentColor"><circle cx="8" cy="3.600" r="2.800"/><circle cx="12.200" cy="6.700" r="2.800"/><circle cx="10.600" cy="11.600" r="2.800"/><circle cx="5.400" cy="11.600" r="2.800"/><circle cx="3.800" cy="6.700" r="2.800"/></g><circle cx="8" cy="8" r="2.200" fill="#fff4c4"/>',
    yaz: '<circle cx="8" cy="8" r="3.600" fill="currentColor"/><path d="M8 .800v2.200M8 13v2.200M.800 8H3M13 8h2.200M2.900 2.900l1.600 1.600M11.500 11.500l1.600 1.600M13.100 2.900l-1.600 1.600M4.500 11.500l-1.600 1.600" stroke="currentColor" stroke-width="1.500" stroke-linecap="round"/>',
    sonbahar: '<path d="M1.800 14.200C1.600 6.400 6.600 2 14.400 1.600c-.2 7.900-4.600 12.800-12.600 12.600Z" fill="currentColor"/><path d="M2 14 10.500 5.500" stroke="#fff4e0" stroke-width="1.200" stroke-linecap="round"/>',
  };
  const sec = (cls, html) => { const s = el('span', cls); s.innerHTML = html; return s; };
  /* bugünün afişi: gün batımı zemini, bölümler ve "Oynat" ile "Tam ekran"; afişin her yeri hikâyeyi açar */
  function dayCard(gun, today) {
    const kart = el('div', `day-today ${gun.season}`);
    kart.dataset.day = gun.key;
    kart.dataset.card = '1';
    const t = el('span', 'day-today-t');
    t.append(el('small', 'day-today-k', gun.key === today ? `Bugünün hikâyesi · ${longDay(gun)}` : `${longDay(gun)} · ${gun.ozel || gun.turAdi}`), el('b', 'day-today-b', gun.baslik));
    const ust = el('div', 'day-today-ust');
    ust.append(iconEl(gun, 'day-today-ic'), t);
    const serit = el('ol', 'day-today-s');
    gun.bolumler.forEach((c, i) => {
      const li = el('li'), b = button('day-today-bolum', c.baslik);
      b.dataset.bolum = String(i); // bölüme dokununca hikâye oradan başlar
      b.setAttribute('aria-label', `${i + 1}. bölüm: ${c.baslik}`);
      li.appendChild(b);
      serit.appendChild(li);
    });
    const ozet = el('p', 'day-today-o', gun.giris);
    const say = el('small', 'day-today-n', `${gun.bolumler.length} bölüm · dokun, oradan başlasın`);
    const alt = el('div', 'day-today-alt');
    const oynat = button('day-today-play');
    oynat.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg><span>Oynat</span>';
    oynat.setAttribute('aria-label', `${longDay(gun)} hikâyesini aç: ${gun.baslik}`);
    const tam = button('day-today-tam');
    tam.dataset.tam = '1';
    tam.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg><span>Tam ekran</span>';
    tam.setAttribute('aria-label', `${gun.baslik}: tam ekran oynat`);
    alt.append(oynat, tam);
    if (recordingFor(gun)) {
      const v = el('span', 'day-today-v');
      v.innerHTML = MIC;
      v.appendChild(el('span', '', `${narrator()} anlatıyor`));
      alt.appendChild(v);
    }
    kart.append(ust, ozet, say, serit, alt);
    return kart;
  }
  const SEKME_ANAHTARI = 'anahtar.hikaye.sekme';
  const SEKMELER = [
    ['sesli', 'Sesli Hikâyeler', 'Sesli', '<path d="M4 13v-1a8 8 0 0 1 16 0v1M4 13h2.500v6H5a1 1 0 0 1-1-1ZM20 13h-2.500v6H19a1 1 0 0 0 1-1Z"/>'],
    ['hikaye', 'Günlük Hikâyeler', 'Günlük', '<path d="M3 5.500c3-1.500 6-1 9 1.500v13c-3-2.500-6-3-9-1.500ZM21 5.500c-3-1.500-6-1-9 1.500v13c3-2.500 6-3 9-1.500Z"/>'],
    ['samuray', 'Samuray Hikâyeleri', 'Samuray', '<path d="M2.500 13.500 12 5.500l9.500 8c-5 1.800-14 1.800-19 0ZM4 20.500l15-3.500M16.500 15.500l1.200 3.800"/>'],
    ['oyun', 'Çöp Adam Oyunu', 'Oyun', '<path d="M7 7h10a5 5 0 0 1 5 5v1.500a3.500 3.500 0 0 1-6.300 2.100L15 14.500H9l-.7 1.100A3.500 3.500 0 0 1 2 13.500V12a5 5 0 0 1 5-5ZM7 9.500v4M5 11.500h4M16 10.500h.01M18 12.500h.01"/>'],
    ['ozdeyis', 'Özdeyişler', 'Özdeyiş', '<path d="M5 6h6v6c0 4-2 6-5 6.500M13 6h6v6c0 4-2 6-5 6.500"/>'],
  ];
  /* raflar: günlerin türüne göre */
  const KUMELER = [
    { id: 'ozel', ad: 'Bayramlar ve özel günler', kisa: 'Özel günler', turler: ['bayram', 'arife', 'toren', 'anma', 'ozel'] },
    { id: 'seyahat', ad: 'Yolculuklar', kisa: 'Yolculuklar', turler: ['seyahat'] },
    { id: 'gezi', ad: 'Pazar gezileri', kisa: 'Geziler', turler: ['gezi'] },
    { id: 'ev', ad: 'Cumartesi · ev hâli', kisa: 'Ev hâli', turler: ['ev'] },
    { id: 'is', ad: 'Hafta içi · iş günleri', kisa: 'İş günleri', turler: ['is'] },
  ];
  const okunanSekme = () => { try { const s = localStorage.getItem(SEKME_ANAHTARI); return SEKMELER.some(([id]) => id === s) ? s : 'hikaye'; } catch { return 'hikaye'; } };
  const pano = { gun: '', sekme: okunanSekme(), mevsim: '', ara: '', kume: '', ay: -1, adet: 12 };
  const kutu = (s) => $('story-grid').querySelector(s);
  const gunler = () => G().yil(Number(pano.gun.slice(0, 4)));
  const bolumSayisi = (liste) => liste.reduce((t, d) => t + d.bolumler.length, 0);
  const sayi = (n) => n.toLocaleString('tr-TR');
  /* aramada Türkçe harf farkı gözetilmez */
  const sade = (m) => String(m || '').toLocaleLowerCase('tr').replace(/[ıîİ]/g, 'i').replace(/ğ/g, 'g').replace(/[üû]/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/â/g, 'a').replace(/[’'.]/g, '').replace(/\s+/g, ' ').trim();
  const aramaYazisi = new WeakMap();
  function araMetni(d) {
    if (!aramaYazisi.has(d)) aramaYazisi.set(d, sade(`${d.baslik} ${d.gunNo} ${MONTHS[d.ay]} ${d.hafta} ${d.ozel} ${d.turAdi} ${NAME[d.season]}`));
    return aramaYazisi.get(d);
  }

  function sekmeCubugu() {
    const c = el('div', 'hk-sekme');
    c.setAttribute('role', 'tablist');
    c.setAttribute('aria-label', 'Hikâyeler bölümü');
    for (const [id, ad, kisa, yol] of SEKMELER) {
      const b = button(`hk-sekme-b s-${id}`);
      b.dataset.sekme = id;
      b.setAttribute('role', 'tab');
      const m = el('span', 'hk-sekme-t');
      m.append(el('b', '', ad), el('small'));
      const k = el('span', 'hk-sekme-kisa', kisa); // telefonda: simge ve kısa ad
      k.setAttribute('aria-hidden', 'true');
      b.append(sec('hk-sekme-ic', `<svg viewBox="0 0 24 24" aria-hidden="true">${yol}</svg>`), k, m);
      c.appendChild(b);
    }
    return c;
  }
  /** başlık kutucuklarında kaç hikâye, bölüm ve oyun olduğu */
  function sayilar() {
    const grid = $('story-grid');
    if (!grid || !grid.querySelector('.hk-sekme')) return;
    const yaz = (id, m) => { const s = grid.querySelector(`[data-sekme="${id}"] small`); if (s && s.textContent !== m) s.textContent = m; };
    const liste = gunler();
    const sh = window.AnahtarSesli && window.AnahtarSesli.ozet();
    if (sh) yaz('sesli', `Ramazan anlatıyor · ${sh.hikaye} hikâye ve şiir · ${sh.dakika} dakika`);
    yaz('hikaye', `${liste.length} hikâye · ${sayi(bolumSayisi(liste))} bölüm`);
    const sm = window.AnahtarSamuray && window.AnahtarSamuray.ozet();
    if (sm) yaz('samuray', `${sm.yolculuk} yolculuk · ${sm.zor} zor an`);
    const oy = window.AnahtarOyun && window.AnahtarOyun.ozet();
    if (oy) yaz('oyun', `${oy.bolum} bölüm · ${oy.mini} mini oyun`);
    const n = window.AnahtarOzdeyis ? window.AnahtarOzdeyis.sayi() : 0;
    yaz('ozdeyis', n ? `${n} söz` : 'Kendi sözlerin');
    sekmeAltYazi();
  }
  const bolumBasligi = (ad) => el('h3', 'hk-h', ad);

  /* ---------------------------------------------------------------- kaldığın yer: son açılan hikâye ve bölümü (yalnızca bu cihazda) */
  const KALDI_ANAHTARI = 'anahtar.hikaye.kaldi';
  const kaldiOku = () => { try { const k = JSON.parse(localStorage.getItem(KALDI_ANAHTARI) || 'null'); return k && typeof k.g === 'string' && Number.isInteger(k.i) ? k : null; } catch { return null; } };
  const kaldiYaz = (k) => { try { if (k) localStorage.setItem(KALDI_ANAHTARI, JSON.stringify(k)); else localStorage.removeItem(KALDI_ANAHTARI); } catch { /* yok say */ } };
  function devamCiz() {
    const yuva = $('story-grid') && kutu('.hk-devam-yuva');
    if (!yuva) return;
    yuva.textContent = '';
    const k = kaldiOku();
    const gun = k && G().yil(Number(k.g.slice(0, 4))).find((d) => d.key === k.g);
    /* bugünün hikâyesinin başı zaten afişte durur */
    if (!gun || k.i < 0 || k.i >= gun.bolumler.length || (k.i === 0 && k.g === pano.gun)) return;
    const b = button(`hk-devam ${gun.season}`);
    b.dataset.day = gun.key;
    b.dataset.bolum = String(k.i);
    const t = el('span', 'hk-devam-t');
    t.append(el('small', '', 'Kaldığın yerden'), el('b', '', gun.baslik), el('small', 'hk-devam-k', `${k.i + 1}/${gun.bolumler.length} · ${gun.bolumler[k.i].baslik}`));
    const cubuk = el('span', 'hk-devam-cubuk'), dolu = el('i');
    dolu.style.width = `${Math.round(((k.i + 1) / gun.bolumler.length) * 100)}%`;
    cubuk.appendChild(dolu);
    t.appendChild(cubuk);
    b.append(iconEl(gun, 'hk-devam-ic'), t, sec('hk-devam-git', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>'));
    b.setAttribute('aria-label', `Kaldığın yerden sürdür: ${gun.baslik}, ${k.i + 1}. bölüm`);
    yuva.appendChild(b);
  }

  /* ---------------------------------------------------------------- yılın hikâyeleri: tek liste; tür, zaman ve arama birlikte süzer */
  const ILK_ADET = 12, EK_ADET = 24;
  function satir(d, today) {
    const b = button(`hk-satir ${d.season}` + (d.key === today ? ' bugun' : ''));
    b.dataset.day = d.key;
    const tarihKutusu = el('span', 'hk-satir-tarih');
    tarihKutusu.append(el('b', '', String(d.gunNo)), el('small', '', MONTHS[d.ay].slice(0, 3)));
    const m = el('span', 'hk-satir-t');
    const sesli = !!recordingFor(d);
    const alt = el('small', '', [d.key === today ? 'Bugün' : cap(d.hafta), d.ozel || NAME[d.season], `${d.bolumler.length} bölüm`].join(' · '));
    m.append(el('b', '', d.baslik), el('i', '', d.giris), alt); // başlık, hikâyenin özeti, gün bilgisi
    b.append(tarihKutusu, m);
    if (sesli) b.appendChild(sec('hk-satir-ses', MIC));
    b.appendChild(iconEl(d, 'hk-satir-ic'));
    b.setAttribute('aria-label', `${longDay(d)}: ${d.baslik}, ${d.bolumler.length} bölüm${d.key === today ? ', bugün' : ''}${sesli ? `, ${narrator()} anlatıyor` : ''}`);
    return b;
  }
  function rafCiz(hedef = kutu('.hk-sonuc')) {
    if (!hedef) return;
    hedef.textContent = '';
    const today = pano.gun, tum = gunler(), bas = Math.max(0, tum.findIndex((d) => d.key === today));
    const k = KUMELER.find((x) => x.id === pano.kume);
    const sozler = sade(pano.ara).split(' ').filter(Boolean);
    /* bugünden başlanır: sıradaki günler önde; bir ay seçiliyse ayın başından */
    const kaynak = pano.ay >= 0 ? tum : tum.slice(bas).concat(tum.slice(0, bas));
    const liste = kaynak.filter((d) => (!k || k.turler.includes(d.tur)) && (pano.ay < 0 || d.ay === pano.ay) && (!pano.mevsim || d.season === pano.mevsim) && sozler.every((s) => araMetni(d).includes(s)));
    const suzuldu = !!(k || pano.ay >= 0 || pano.mevsim || sozler.length);
    hedef.appendChild(el('p', 'hk-say', liste.length ? `${suzuldu ? '' : 'Bugünden başlayarak · '}${liste.length} hikâye · ${sayi(bolumSayisi(liste))} bölüm` : 'Bulunamadı: başka bir söz ya da süzgeç dene.'));
    const kap = el('div', 'hk-liste');
    liste.slice(0, pano.adet).forEach((d) => kap.appendChild(satir(d, today)));
    hedef.appendChild(kap);
    if (liste.length > pano.adet) {
      const f = button('hk-fazla-b', `Daha fazla göster · ${liste.length - pano.adet} hikâye daha`);
      f.dataset.fazla = '1';
      hedef.appendChild(f);
    }
  }
  /* tür: bayramlar, yolculuklar, geziler, ev, iş */
  function turCipleri() {
    const c = el('div', 'hk-cipler hk-turler');
    c.setAttribute('role', 'group');
    c.setAttribute('aria-label', 'Tür');
    for (const k of [{ id: '', kisa: 'Tümü' }, ...KUMELER]) {
      const b = button(`hk-cip r-${k.id || 'tum'}` + (pano.kume === k.id ? ' on' : ''), k.kisa);
      b.dataset.kume = k.id;
      b.setAttribute('aria-pressed', String(pano.kume === k.id));
      if (k.ad) b.setAttribute('aria-label', k.ad);
      c.appendChild(b);
    }
    return c;
  }
  /* zaman: tüm yıl, dört mevsim, on iki ay; tek sıra, yana kayar */
  function zamanCipleri() {
    const c = el('div', 'hk-cipler hk-zaman');
    c.setAttribute('role', 'group');
    c.setAttribute('aria-label', 'Mevsim ya da ay');
    const hepsi = !pano.mevsim && pano.ay < 0;
    for (const m of ['', 'kis', 'ilkbahar', 'yaz', 'sonbahar']) {
      const on = m ? pano.mevsim === m : hepsi;
      const b = button(`hk-cip ${m}` + (on ? ' on' : ''));
      b.dataset.mevsim = m;
      b.setAttribute('aria-pressed', String(on));
      if (m) b.appendChild(sec('hk-cip-ic', `<svg viewBox="0 0 16 16" aria-hidden="true">${GLIF[m]}</svg>`));
      b.appendChild(el('span', '', m ? NAME[m] : 'Tüm yıl'));
      c.appendChild(b);
    }
    const buAy = Number(pano.gun.slice(5, 7)) - 1;
    MONTHS.forEach((ad, i) => {
      const b = button('hk-cip hk-ay-c' + (pano.ay === i ? ' on' : '') + (i === buAy ? ' simdi' : ''), ad);
      b.dataset.ay = String(i);
      b.setAttribute('aria-pressed', String(pano.ay === i));
      c.appendChild(b);
    });
    return c;
  }
  /* çipler seçime göre yeniden çizilir; yana kaydırılmış sıra yerinde kalır */
  const cipleriYenile = () => {
    for (const [s, ciz] of [['.hk-turler', turCipleri], ['.hk-zaman', zamanCipleri]]) {
      const eski = kutu(s);
      if (!eski) continue;
      const x = eski.scrollLeft, yeni = ciz();
      eski.replaceWith(yeni);
      yeni.scrollLeft = x;
    }
  };
  function rafAlani() {
    const s = el('section', 'hk-raflar');
    const bas = el('div', 'hk-baslik'), surpriz = button('hk-mini', 'Sürpriz hikâye');
    surpriz.dataset.surpriz = '1';
    bas.append(bolumBasligi(`Yılın ${gunler().length} hikâyesi`), surpriz);
    const ara = el('input', 'hk-ara');
    ara.type = 'search';
    ara.placeholder = 'Ara: vapur, bayram, 29 Ekim…';
    ara.autocomplete = 'off';
    ara.setAttribute('aria-label', 'Hikâye ara');
    ara.value = pano.ara;
    ara.addEventListener('input', () => { pano.ara = ara.value; pano.adet = ILK_ADET; rafCiz(); });
    const sonuc = el('div', 'hk-sonuc');
    s.append(bas, ara, turCipleri(), zamanCipleri(), sonuc);
    rafCiz(sonuc);
    return s;
  }
  /* üstteki bölüm düğmelerinin altındaki tek satır: seçili bölümün adı ve sayıları */
  function sekmeAltYazi() {
    const alt = kutu('.hk-sekme-alt'), on = kutu('.hk-sekme-b.on');
    if (!alt || !on) return;
    const m = [on.querySelector('.hk-sekme-t b').textContent, on.querySelector('.hk-sekme-t small').textContent].filter(Boolean).join(' · ');
    if (alt.textContent !== m) alt.textContent = m;
  }
  function bolumCiz() {
    const hedef = kutu('.hk-bolum');
    if (!hedef) return;
    for (const b of $('story-grid').querySelectorAll('[data-sekme]')) {
      const on = b.dataset.sekme === pano.sekme;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
    }
    hedef.className = `hk-bolum b-${pano.sekme}`;
    hedef.textContent = '';
    sayilar();
    if (pano.sekme === 'ozdeyis') { if (window.AnahtarOzdeyis) window.AnahtarOzdeyis.ciz(hedef); return; }
    if (pano.sekme === 'sesli' || pano.sekme === 'samuray' || pano.sekme === 'oyun') {
      const m = { sesli: window.AnahtarSesli, samuray: window.AnahtarSamuray, oyun: window.AnahtarOyun }[pano.sekme];
      hedef.appendChild(m ? m.vitrin() : el('p', 'hk-say', 'Hazırlanıyor…'));
      return;
    }
    /* önce bugünün hikâyesi, sonra kaldığın yer, en altta yılın tamamı */
    const bugun = gunler().find((d) => d.key === pano.gun);
    if (bugun) hedef.appendChild(dayCard(bugun, pano.gun));
    hedef.appendChild(el('div', 'hk-devam-yuva'));
    devamCiz();
    hedef.appendChild(rafAlani());
  }
  /** Hikâyeler bölümü açıldığında; gün değişmediyse ekran olduğu gibi kalır */
  function render(grid) {
    if (!grid) return;
    const bugun = G().keyOf(new Date());
    if (grid.childElementCount && pano.gun === bugun) { sayilar(); return; }
    pano.gun = bugun;
    $('story-count').textContent = '';
    grid.textContent = '';
    grid.append(sekmeCubugu(), el('p', 'hk-sekme-alt'), el('div', 'hk-bolum'));
    bolumCiz();
  }
  function sekmeAc(id) {
    if (!SEKMELER.some(([s]) => s === id)) return;
    pano.sekme = id;
    try { localStorage.setItem(SEKME_ANAHTARI, id); } catch { /* yok say */ }
    bolumCiz();
  }
  function panoTiklandi(e) {
    const b = (s) => e.target.closest(s);
    let x;
    if ((x = b('[data-sekme]'))) {
      sekmeAc(x.dataset.sekme);
    } else if ((x = b('[data-day]'))) {
      const bol = b('[data-bolum]');
      open(x.dataset.day, { tam: !!b('[data-tam]'), bolum: bol ? Number(bol.dataset.bolum) : 0 });
    } else if ((x = b('[data-mevsim]'))) {
      pano.mevsim = pano.mevsim === x.dataset.mevsim ? '' : x.dataset.mevsim;
      pano.ay = -1;
      pano.adet = ILK_ADET;
      cipleriYenile();
      rafCiz();
    } else if ((x = b('[data-ay]'))) {
      const i = Number(x.dataset.ay);
      pano.ay = pano.ay === i ? -1 : i;
      pano.mevsim = '';
      pano.adet = ILK_ADET;
      cipleriYenile();
      rafCiz();
    } else if ((x = b('[data-kume]'))) {
      pano.kume = pano.kume === x.dataset.kume ? '' : x.dataset.kume;
      pano.adet = ILK_ADET;
      cipleriYenile();
      rafCiz();
    } else if (b('[data-fazla]')) {
      pano.adet += EK_ADET;
      rafCiz();
    } else if (b('[data-surpriz]')) {
      const d = gunler();
      open(d[Math.floor(Math.random() * d.length)].key);
    }
  }

  /* ---------------------------------------------------------------- oynatıcı */
  let state = null, timer = null;
  const soundOn = () => { try { return localStorage.getItem(SOUND_KEY) !== '0'; } catch { return true; } };
  /* her bölümün müziği: kendi bestesi ya da bazı sakin anlarda klasik bir parça */
  function musicFor(gun, i) {
    const m = gun.bolumler[i].muzik;
    if (m.startsWith('k:')) { const id = m.slice(2); return { piece: id, label: MU().PIECES[id].title }; }
    const piece = BE().compose(gun.n * 10 + i, m);
    return { piece, label: `Özgün beste · ${piece.title}` };
  }
  function updateButtons() {
    if (!state) return;
    const view = $('story-view');
    view.classList.toggle('flowing', state.playing);
    view.classList.toggle('playing', MU().isOn());
    $('stPlay').setAttribute('aria-pressed', String(state.playing));
    $('stPlay').setAttribute('aria-label', state.playing ? 'Hikâyeyi duraklat' : 'Hikâyeyi oynat');
    $('stMute').setAttribute('aria-pressed', String(!soundOn()));
    $('stMute').setAttribute('aria-label', soundOn() ? 'Müziği kapat' : 'Müziği aç');
    $('stOrtam').setAttribute('aria-pressed', String(!ortamAcik()));
    $('stOrtam').setAttribute('aria-label', ortamAcik() ? 'Ortam sesini kapat' : 'Ortam sesini aç');
    $('stOrtam').title = $('stOrtam').getAttribute('aria-label');
    const mic = $('stVoiceBtn');
    mic.hidden = !state.rec;
    mic.setAttribute('aria-pressed', String(!voiceOn()));
    mic.setAttribute('aria-label', `${narrator()}’ın sesini ${voiceOn() ? 'kapat' : 'aç'}`);
    mic.title = mic.getAttribute('aria-label');
  }
  function playMusic() {
    const x = musicFor(state.gun, state.i);
    $('stPiece').textContent = x.label;
    if (soundOn()) MU().play(x.piece); else MU().stop();
    updateButtons();
  }
  const progress = () => { $('stBar').style.width = `${Math.min(100, (state.elapsed / state.length) * 100)}%`; };
  function show(i) {
    const gun = state.gun, last = gun.bolumler.length - 1;
    state.i = Math.max(0, Math.min(last, i));
    state.elapsed = 0;
    state.length = chapterLength(state.rec, state.i);
    kaldiYaz({ g: gun.key, i: state.i });
    const ch = gun.bolumler[state.i];
    $('stChapter').textContent = `${state.i + 1}/${last + 1} · ${ch.ad} · ${ch.baslik}`;
    $('stIntro').textContent = state.i === 0 ? gun.giris : '';
    $('stText').textContent = ch.metin;
    $('stOutro').textContent = state.i === last ? gun.son : '';
    $('stSimile').textContent = hikayeTarihi(gun.season, ch.saat);
    Array.from($('stDots').children).forEach((d, k) => {
      d.classList.toggle('on', k === state.i);
      d.classList.toggle('done', k < state.i);
      d.setAttribute('aria-selected', String(k === state.i));
    });
    $('stChPrev').disabled = state.i === 0;
    $('stChNext').disabled = state.i === last;
    SC().story(ch.sahne);
    ortamiUydur();
    playMusic();
    startVoice();
    progress();
  }

  /* ---------------------------------------------------------------- ortam sesi (doga.js): sahnenin yerine göre */
  const ORTAM_KEY = 'anahtar.ortam', ORTAM_DUZEYI = 0.85;
  const ortamAcik = () => { try { return localStorage.getItem(ORTAM_KEY) !== '0'; } catch { return true; } };
  const D = () => window.AnahtarDoga;
  /* müzik ve ortam sesi birlikte geri çekilir (anlatıcı konuşurken) */
  function kisik(x) {
    MU().duck(x);
    if (D()) D().kis(x === DUCK ? 0.35 : x === AFTER_VOICE ? 0.85 : 1);
  }
  function ortamiUydur() { if (D() && D().acikMi()) D().ayarla(SC().ortam()); }
  function ortamiAc() { if (D() && ortamAcik()) D().ac({ ...SC().ortam(), taban: ORTAM_DUZEYI }); } // dokunuşla aynı anda
  /* iPhone sessiz moddayken de sesler duyulsun (destekleyen tarayıcıda); kapanınca eski hâline döner */
  const sesOturumu = (calar) => { try { if (navigator.audioSession) navigator.audioSession.type = calar ? 'playback' : 'auto'; } catch { /* desteklenmiyor */ } };
  function toggleOrtam() {
    if (!state || !D()) return;
    try { localStorage.setItem(ORTAM_KEY, ortamAcik() ? '0' : '1'); } catch { /* yok say */ }
    if (ortamAcik()) { ortamiAc(); if (state.rec && speech && !speech.paused) D().kis(voiceOn() ? 0.35 : 0.85); } else D().kapat();
    updateButtons();
  }

  /* ---------------------------------------------------------------- tam ekran: sahne bütün ekranı kaplar, yazı altyazı olur;
     düğmeler birkaç saniye dokunulmayınca gizlenir, dokununca geri gelir */
  let sadeZaman = 0, tarayiciTam = false;
  const tamMi = () => $('story-view').classList.contains('tam');
  function sadeZamanla() {
    const view = $('story-view');
    clearTimeout(sadeZaman);
    view.classList.remove('sade');
    if (tamMi()) sadeZaman = setTimeout(() => { if (tamMi() && state && state.playing) view.classList.add('sade'); }, 4000);
  }
  function tamEkran(ac) {
    const view = $('story-view');
    if (ac === tamMi()) return;
    view.classList.toggle('tam', ac);
    /* iPhone'da sayfalar için tam ekran yoktur: dik tutulan telefonda hikâye yan çevrilir, yatay sahne ekranı doldurur */
    view.classList.toggle('yan', ac && window.innerWidth < window.innerHeight && window.matchMedia('(pointer: coarse)').matches);
    $('stTam').setAttribute('aria-pressed', String(ac));
    $('stTam').querySelector('span').textContent = ac ? 'Küçült' : 'Tam ekran';
    sadeZamanla();
    const iste = view.requestFullscreen || view.webkitRequestFullscreen;
    const suan = document.fullscreenElement || document.webkitFullscreenElement;
    try {
      if (ac && iste && !suan) { const s = iste.call(view); if (s && s.catch) s.catch(() => {}); }
      else if (!ac && suan === view) { const s = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (s && s.catch) s.catch(() => {}); }
    } catch { /* tarayıcı izin vermezse sayfa içinde tam ekran sürer */ }
  }
  function tarayiciTamDegisti() {
    const suan = (document.fullscreenElement || document.webkitFullscreenElement) === $('story-view');
    if (tarayiciTam && !suan && tamMi()) tamEkran(false); // tarayıcının tam ekranından çıkıldı (ör. Esc)
    tarayiciTam = suan;
  }
  /* akış açıkken bölümler sırayla ilerler */
  function tick() {
    if (!state || !state.playing || document.visibilityState === 'hidden') return;
    state.elapsed += 0.25;
    progress();
    if (state.elapsed < state.length) return;
    if (!voiceDone() && state.elapsed < state.length + 20) return; // yavaş yüklenen sözün bitmesi beklenir
    if (state.i < state.gun.bolumler.length - 1) show(state.i + 1);
    else { state.playing = false; kaldiYaz(null); updateButtons(); } // hikâye bitti: kalınan yer silinir
  }

  /** Bir günün hikâyesini açar: sahne o günün ilk bölümünde kurulur, ortam sesi ve müziği başlar. */
  function open(key, secenek = {}) {
    const gun = G().yil(Number(String(key).slice(0, 4))).find((d) => d.key === key);
    if (!gun) return;
    const view = $('story-view'), first = view.hidden;
    view.hidden = false;
    view.scrollTop = 0;
    document.body.classList.add('story-open');
    sesOturumu(true);
    if (secenek.tam) tamEkran(true); // tarayıcı tam ekranı yalnızca dokunuşla aynı anda açılır
    $('stTitle').textContent = gun.baslik;
    $('stDay').textContent = `${longDay(gun)} · ${gun.ozel || gun.turAdi}`;
    $('stIcon').innerHTML = G().ikon(gun);
    $('stDate').textContent = gunTarihi(dateOf(gun));
    $('stDots').textContent = '';
    gun.bolumler.forEach((c, k) => {
      const d = button('st-dot', c.ad);
      d.dataset.ch = String(k);
      d.setAttribute('role', 'tab');
      d.setAttribute('aria-label', `${k + 1}. bölüm: ${c.baslik}`);
      $('stDots').appendChild(d);
    });
    const rec = recordingFor(gun);
    stopVoice();
    state = { gun, i: 0, playing: true, elapsed: 0, rec, length: chapterLength(rec, 0) };
    if (rec) speechEl().src = `ses/${gun.key}.mp3`;
    showNarrator();
    showText();
    if (window.AnahtarSamuray) window.AnahtarSamuray.evOrt(true); // ana ekrandaki samuray hikâyesi bekler
    SC().mount($('sceneSlotStory'), { stage: $('stStage'), host: view });
    ortamiAc();
    show(secenek.bolum || 0);
    clearInterval(timer);
    timer = setInterval(tick, 250);
    clearInterval(speechWatch);
    speechWatch = rec ? setInterval(watchVoice, 60) : null;
    if (first) {
      try { history.pushState({ hikaye: true }, ''); } catch { /* yok say */ }
      $('stClose').focus();
    }
  }
  /** Oynatıcıyı kapatır; sahne üst şeride döner, müzik durur. */
  function close() {
    const view = $('story-view');
    if (view.hidden) return;
    view.hidden = true;
    state = null;
    clearInterval(timer);
    timer = null;
    clearInterval(speechWatch);
    speechWatch = null;
    stopVoice();
    tamEkran(false);
    clearTimeout(sadeZaman);
    if (D()) D().kapat();
    sesOturumu(false);
    document.body.classList.remove('story-open');
    MU().stop();
    SC().endStory();
    SC().pause(); // v37: ana ekranda samuray hikâyesi oynar; gencin sahnesi yalnız giriş ekranında ve hikâyede çalışır
    if (window.AnahtarSamuray) window.AnahtarSamuray.evOrt(false);
    devamCiz();
  }
  /* Telefonun geri tuşu da hikâyeyi kapatır */
  function userClose() {
    if (history.state && history.state.hikaye) history.back(); else close();
  }
  function stepDay(d) {
    if (!state) return;
    const days = G().yil(Number(state.gun.key.slice(0, 4)));
    open(days[(state.gun.n - 1 + d + days.length) % days.length].key);
  }
  function togglePlay() {
    if (!state) return;
    const finished = state.i === state.gun.bolumler.length - 1 && state.elapsed >= state.length && voiceDone();
    state.playing = !state.playing;
    if (finished && state.playing) { show(0); return; }
    if (state.rec) { if (state.playing) resumeVoice(); else { speech.pause(); kisik(AFTER_VOICE); } }
    updateButtons();
    sadeZamanla();
  }
  function toggleSound() {
    if (!state) return;
    try { localStorage.setItem(SOUND_KEY, soundOn() ? '0' : '1'); } catch { /* yok say */ }
    if (soundOn()) playMusic(); else { MU().stop(); updateButtons(); }
  }

  /* büyük görünüm: sahne ekranı kaplar, yazı küçüktür; istenirse tamamen gizlenir */
  const TEXT_KEY = 'anahtar.yazi';
  const textOn = () => { try { return localStorage.getItem(TEXT_KEY) !== '0'; } catch { return true; } };
  function showText() {
    const on = textOn();
    $('story-view').classList.toggle('yazisiz', !on);
    $('stYazi').setAttribute('aria-pressed', String(!on));
    $('stYazi').textContent = on ? 'Yazıyı gizle' : 'Yazıyı göster';
  }
  function toggleText() {
    try { localStorage.setItem(TEXT_KEY, textOn() ? '0' : '1'); } catch { /* yok say */ }
    showText();
  }

  function bind() {
    $('story-grid').addEventListener('click', panoTiklandi);
    $('stYazi').addEventListener('click', toggleText);
    $('stClose').addEventListener('click', userClose);
    $('stPrev').addEventListener('click', () => stepDay(-1));
    $('stNext').addEventListener('click', () => stepDay(1));
    $('stChPrev').addEventListener('click', () => { if (state) show(state.i - 1); });
    $('stChNext').addEventListener('click', () => { if (state) show(state.i + 1); });
    $('stDots').addEventListener('click', (e) => { const d = e.target.closest('[data-ch]'); if (d && state) show(Number(d.dataset.ch)); });
    $('stPlay').addEventListener('click', togglePlay);
    $('stMute').addEventListener('click', toggleSound);
    $('stVoiceBtn').addEventListener('click', toggleVoice);
    $('stOrtam').addEventListener('click', toggleOrtam);
    $('stTam').addEventListener('click', () => tamEkran(!tamMi()));
    for (const olay of ['pointerdown', 'keydown']) $('story-view').addEventListener(olay, () => { if (tamMi()) sadeZamanla(); }, { passive: true });
    for (const olay of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(olay, tarayiciTamDegisti);
    window.addEventListener('popstate', () => close());
    window.addEventListener('resize', () => { if (window.innerWidth > window.innerHeight) $('story-view').classList.remove('yan'); }); // telefon gerçekten yan çevrildi
    document.addEventListener('visibilitychange', () => {
      if (!state || !state.rec || !speech) return;
      if (document.visibilityState === 'hidden') speech.pause();
      else if (state.playing) resumeVoice();
    });
    document.addEventListener('keydown', (e) => {
      if ($('story-view').hidden || !state) return;
      if (e.key === 'Escape') { if (tamMi()) tamEkran(false); else userClose(); }
      else if (e.key === 'ArrowRight') show(state.i + 1);
      else if (e.key === 'ArrowLeft') show(state.i - 1);
    });
  }
  bind();

  return { LIST, icon, render, sekmeAc, open, close, sayilar, tarih, gunTarihi, hikayeTarihi, benzetme, seasonOf };
})();
