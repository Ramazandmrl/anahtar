/*
 * RaDe · Kibrit Kız
 * Saçının ucunda küçük bir alev yanan Kibrit Kız ile dostu Mavi Kuş: kısa, sesli bir çizgi dizi.
 * Her sayfanın sahnesi burada SVG ile çizilir; yazıyı cihazın Türkçe sesi okur, arkada özgün müzik ve ortam sesi.
 * Güvenlik kuralı (CSP) satır içi kod/stil kabul etmez: hareketler style.css sınıflarıyla yapılır.
 */
'use strict';
window.AnahtarKibrit = (() => {
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

  /* ====================================================================== BÖLÜMLER
     her sayfa: gökyüzü, yer, sahnedeki ek şeyler ve okunacak yazı */
  const P = (gok, yer, ek, metin) => ({ gok, yer, ek, metin });
  const BOLUMLER = [
    { id: 'posta', ad: 'Gökyüzü Postası', ozet: 'Rüzgârın kaçırdığı mektuplar', muzik: 'yol', sayfalar: [
      P('sabah', 'kasaba', ['gunes'], 'Kibrit Kız küçücüktü; saçının ucunda sıcacık bir alev yanardı. Her sabah dostu Mavi Kuş’un sırtına biner, kasabaya günaydın derdi.'),
      P('gunduz', 'kasaba', ['zarflar'], 'O sabah haylaz bir rüzgâr, postacının çantasını kaptı. Mektuplar göğe savruldu. “Eyvah! Onları bekleyenler var,” dedi Kibrit Kız.'),
      P('gunduz', 'tarla', ['gunes', 'zarflar'], 'Mavi Kuş kanatlarını açtı. Bir mektup buğdayların arasında, biri çınarın dalındaydı. Hepsini birer birer topladılar.'),
      P('gunduz', 'orman', ['zarf', 'tutenev'], 'Son mektubun üstünde yalnız “Nineme” yazıyordu. Kibrit Kız havayı kokladı: “Reçel kokusu! Nine, bacası tüten şu evde.”'),
      P('aksam', 'kasaba', ['zarf', 'resim'], 'Zarfın içinden torunun çizdiği kocaman bir güneş çıktı. Ninenin gözleri parladı. Kibrit Kız o ışığı kalbine koydu ve evine uçtu.'),
    ] },
    { id: 'bulut', ad: 'Üzgün Bulut', ozet: 'Herkesin bir zamanı vardır', muzik: 'yagmur', sayfalar: [
      P('yagmur', 'tarla', ['uzgunbulut'], 'O gün gökte tek bir bulut durmadan ağlıyordu. Altındaki papatyalar bağırdı: “Yeter! Biz yüzme bilmiyoruz!”'),
      P('yagmur', 'bulut', ['uzgunbulut'], '“Neden üzgünsün?” diye sordu Kibrit Kız. Bulut burnunu çekti: “Herkes güneşi seviyor. Beni kimse istemiyor.”'),
      P('gunduz', 'tarla', ['gunes', 'yagarbulut'], 'Kibrit Kız ona susamış bir köy gösterdi. Toprak çatlamıştı. Bulut usulca yağdı; tarlalar derin bir “oh” çekti.'),
      P('gunduz', 'tarla', ['gokkusagi', 'gunes', 'gulenbulut'], 'Güneş de işe karıştı. Gökyüzüne kocaman bir gökkuşağı gerildi. “Bakın!” dedi köylüler, “Bulut bize renk getirdi!”'),
      P('aksam', 'kasaba', ['gulenbulut'], 'Bulut ilk kez güldü: “Demek benim de bir zamanım varmış.” Kibrit Kız göz kırptı: “Seninki tam bugündü.”'),
    ] },
    { id: 'yildiz', ad: 'Kayıp Yıldız', ozet: 'Gece yolunu arayan küçük dost', muzik: 'gece', sayfalar: [
      P('gece', 'kasaba', ['yildiz'], 'Gece yarısı pencereye tık tık vuruldu. Küçük bir yıldız, gökteki evinin yolunu kaybetmişti. Kibrit Kız hemen atkısını sardı.'),
      P('gece', 'deniz', ['yildiz', 'fener'], 'Denizin üstünden uçtular. Fenerci kedi tüylerini kabarttı: “Yolunu kaybeden önce yukarı bakar,” dedi ve kuyruğuyla dağı gösterdi.'),
      P('gece', 'dag', ['yildiz'], 'Dağa çıktıkça hava buz kesti. Yıldız titremeye başladı. Kibrit Kız ona sokuldu; alevinin sıcaklığı yıldızı yeniden parlattı.'),
      P('gece', 'bulut', ['yildiz', 'ay'], 'Ay Dede gözlüğünü düzeltti: “Sen Samanyolu’nun en meraklısı değil misin?” Bulutlar yan yana dizilip merdiven oldu.'),
      P('gece', 'kasaba', ['gozkirpan'], 'Dönüşte gökte bir yıldız iki kez göz kırptı. Kibrit Kız yastığına başını koydu: “İyi geceler, küçük dostum.”'),
    ] },
    { id: 'firin', ad: 'Bulut Fırını', ozet: 'Hasta martıya yardım', muzik: 'sabah', sayfalar: [
      P('sabah', 'bulut', ['firin', 'marti'], 'Yükseklerde, pamuk gibi bir bulutun üstünde küçücük bir fırın vardı. Ama o sabah fırıncı martı durmadan hapşırıyordu: Hapşu!'),
      P('sabah', 'bulut', ['firin', 'marti'], '“Simitlerim ne olacak?” diye üzüldü martı. Kibrit Kız önlüğünü taktı: “Sıcaklık lazımsa o iş bende!”'),
      P('gunduz', 'kasaba', ['gunes', 'simitler'], 'Altın renkli simitler mis gibi pişti. Mavi Kuş damların üstünden süzüldü; her pencereye sıcacık bir halka bıraktılar.'),
      P('gunduz', 'tarla', ['simitler', 'cocuk'], 'Küçük bir çocuk simidini ikiye böldü, yarısını kuşlara verdi. Paylaşılınca simit sanki daha da büyüdü, daha da tatlandı.'),
      P('aksam', 'bulut', ['firin', 'marti', 'simit'], 'İyileşen martı onlar için en küçük, en çıtır simidi saklamıştı. “Yardım eden de acıkır,” dedi gülerek.'),
    ] },
    { id: 'ucurtma', ad: 'Uçurtma Şenliği', ozet: 'Kısa kalan bir kuyruk', muzik: 'gezi', sayfalar: [
      P('gunduz', 'tarla', ['gunes', 'ucurtmalar', 'cocuk'], 'Bahar rüzgârı esince tepe rengârenk uçurtmalarla doldu. Yalnız küçük bir çocuğun uçurtması yerden kalkamıyordu.'),
      P('gunduz', 'tarla', ['cocuk', 'ucurtmayer'], 'Kibrit Kız eğilip baktı: “Kuyruğu kısa kalmış.” Atkısından ince bir şerit ayırıp uçurtmanın kuyruğuna bağladı.'),
      P('gunduz', 'tarla', ['gunes', 'ucurtma', 'cocuk'], 'Uçurtma bir hopladı, iki hopladı ve göğe tırmandı. Mavi Kuş sevinçle takla attı; Kibrit Kız sımsıkı tutundu!'),
      P('aksam', 'tarla', ['ucurtma', 'cocuk'], 'Akşam olurken ipin iki ucunda iki gülümseme kaldı: biri yerde, biri gökte.'),
    ] },
    { id: 'kar', ad: 'İlk Kar', ozet: 'Bir kar tanesi nereye konar?', muzik: 'kar', sayfalar: [
      P('karli', 'dag', ['kartanesi'], 'İlk kar yağarken minik bir kar tanesi Kibrit Kız’ın burnuna kondu. “Ben nereye ineceğim?” diye fısıldadı.'),
      P('karli', 'orman', ['kartanesi', 'kirpi'], 'Ormanda kirpi yorganına sarılmış horluyordu. Kar tanesi kıkırdayınca kirpi “Şşşt!” dedi. Burası olmazdı.'),
      P('karli', 'kasaba', ['kartanesi', 'kardanadam'], 'Kasabada bir kardan adam bekliyordu. Her şeyi tamamdı; yalnız yüzünde bir gülümseme eksikti.'),
      P('kisaksam', 'kasaba', ['gulenkardanadam'], 'Kar tanesi tam gülümsemenin olacağı yere kondu. O an lambalar yandı ve kardan adam pırıl pırıl güldü.'),
    ] },
  ];

  /* ====================================================================== ÇİZİM (viewBox 400×400, yer altta) */
  const GOK = { sabah: ['#86c8fb', '#ffe0b8'], gunduz: ['#5cb8f0', '#daf2ff'], aksam: ['#55398c', '#ffa46a'], gece: ['#14163b', '#453a84'], yagmur: ['#6f7d9a', '#c2cbdc'], karli: ['#8da6cd', '#eef3ff'], kisaksam: ['#3b3a78', '#e9a7a0'] };
  const KIS = (gok) => gok === 'karli' || gok === 'kisaksam';
  const AKSAM = (gok) => gok === 'aksam' || gok === 'kisaksam';
  const tekrar = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

  /* Mavi Kuş ve sırtındaki Kibrit Kız */
  const KUS = `<g class="kk-bob">
    <g class="kk-kanat k2"><path d="M114 84C112 56 130 36 158 28C148 44 150 62 140 86Z" fill="#3b8fb2"/></g>
    <path d="M32 92L2 73L18 93L0 100L19 103L5 119L40 108Z" fill="#3b8fb2"/>
    <path d="M22 98C34 74 76 66 112 74C130 60 168 56 180 72C190 86 178 102 160 102C146 128 100 140 62 126C44 120 28 112 22 98Z" fill="#56bad1"/>
    <path d="M60 119C86 131 128 126 152 105C136 134 94 142 60 119Z" fill="#fff1d6"/>
    <circle cx="163" cy="76" r="22" fill="#56bad1"/>
    <path d="M152 56C153 45 163 39 171 42C164 46 162 51 165 55Z" fill="#3b8fb2"/>
    <circle cx="170" cy="71" r="5.8" fill="#fff"/><circle cx="171.8" cy="71.4" r="3.2" fill="#2a2140"/><circle cx="173" cy="70" r="1.1" fill="#fff"/>
    <path d="M182 74L201 81L182 88Z" fill="#f8a532"/><path d="M183 81h15" stroke="#d98415" stroke-width="1.2"/>
    <circle cx="163" cy="86" r="4.6" fill="#ff9db1" opacity=".75"/>
    <path d="M96 74q14 10 18 22M86 76q6 14 14 22" stroke="#c9915a" stroke-width="3.6" fill="none" stroke-linecap="round"/>
    <ellipse cx="116" cy="98" rx="4.8" ry="3.2" fill="#d9453b"/><ellipse cx="102" cy="100" rx="4.8" ry="3.2" fill="#d9453b"/>
    <path class="kk-atki" d="M86 50C72 45 59 56 42 45C50 61 70 68 88 58Z" fill="#e8543f"/>
    <rect x="87.5" y="42" width="6.5" height="15" rx="3" fill="#e9bf83"/>
    <path d="M82 52C86 49 96 49 100 52L111 79C99 84 82 84 71 79Z" fill="#ffcc00"/>
    <circle cx="87" cy="65" r="2.2" fill="#8b4fae"/><circle cx="98" cy="70" r="2.2" fill="#8b4fae"/><circle cx="83" cy="75" r="1.8" fill="#8b4fae"/>
    <path class="kk-el" d="M84 57C73 52 69 43 68 33" stroke="#e9bf83" stroke-width="3.8" fill="none" stroke-linecap="round"/>
    <path d="M98 58C108 67 124 68 144 70" stroke="#e9bf83" stroke-width="3.8" fill="none" stroke-linecap="round"/>
    <circle cx="91" cy="31" r="17.5" fill="#ffdcbb"/>
    <path d="M73.5 33C69 15 81 7 93 8C107 9 113 19 108.5 33C103 21 90 19 82 23C77.500 26 75.500 29 73.500 33Z" fill="#d9453b"/>
    <g class="kk-alev"><path d="M92 10C83 2 92-5 96-12C96-3 106-1 102.500 6C100 11 95 12 92 10Z" fill="#ff972c"/><path d="M94.5 8C91 3 95-1 97.500-4.500C97.500 0 102 2 100 6C98.500 8 96.500 9 94.500 8Z" fill="#ffe46d"/></g>
    <circle cx="89" cy="32" r="2.5" fill="#2a2140"/><circle cx="100.500" cy="32" r="2.5" fill="#2a2140"/>
    <circle cx="89.9" cy="31" r=".9" fill="#fff"/><circle cx="101.400" cy="31" r=".9" fill="#fff"/>
    <path class="kk-agiz" d="M91 39.5Q95 44.500 99.500 39.500Z" fill="#a4332c" stroke="#8e2a26" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="83.500" cy="38.500" r="3.200" fill="#ff8fa8" opacity=".7"/><circle cx="106" cy="38.500" r="2.800" fill="#ff8fa8" opacity=".7"/>
    <g class="kk-kanat"><path d="M92 106C72 118 44 108 34 78C50 88 66 86 82 84C94 86 100 96 92 106Z" fill="#8ed6e5"/><path d="M48 90C60 98 72 99 84 96M58 104C66 108 76 108 84 104" stroke="#5db7cf" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>
  </g>`;

  const bulutcuk = (x, y, s, renk = '#fff', sinif = '') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="kk-surukle ${sinif}" fill="${renk}"><ellipse cx="0" cy="0" rx="36" ry="14"/><circle cx="-13" cy="-8" r="14"/><circle cx="10" cy="-11" r="18"/></g></g>`;
  /* dik ekranda sahnenin üstünde de gök görünür: yıldızlar ve yağış yukarıya doğru da serpilir */
  const yildizlar = () => tekrar(56, (i) => { const x = ((i * 97) % 640) - 120, y = ((i * 61) % 440) - 200; return `<circle class="kk-pirilti d${i % 4}" cx="${x}" cy="${y}" r="${i % 7 === 0 ? 2.2 : 1.3}" fill="#fff"/>`; });
  const yagisi = (kar) => tekrar(68, (i) => { const x = ((i * 83) % 700) - 150, y = ((i * 47) % 490) - 200; return kar
    ? `<circle class="kk-kar d${i % 4}" cx="${x}" cy="${y}" r="${i % 3 === 0 ? 3.4 : 2.2}" fill="#fff" opacity=".9"/>`
    : `<path class="kk-yagmur d${i % 4}" d="M${x} ${y}l-4 13" stroke="#e8f4ff" stroke-width="2" stroke-linecap="round" opacity=".75"/>`; });

  const agac = (x, y, s, yaprak = '#4f9a58') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0h8v34h-8Z" fill="#8a5a34"/><circle cx="0" cy="-8" r="21" fill="${yaprak}"/><circle cx="-14" cy="4" r="13" fill="${yaprak}"/><circle cx="15" cy="3" r="12" fill="${yaprak}"/></g>`;
  const cam = (x, y, s, renk) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-52L16-24H8L24 2H12L28 26H4V40H-4V26H-28L-12 2H-24L-8-24H-16Z" fill="${renk}"/>`;
  const ev = (x, y, g, h, duvar, cati) => ({
    z: `<rect x="${x + g * 0.66}" y="${y - 20}" width="8" height="16" fill="${cati}"/><rect x="${x}" y="${y}" width="${g}" height="${h}" fill="${duvar}"/><path d="M${x - 7} ${y + 2}L${x + g / 2} ${y - 23}L${x + g + 7} ${y + 2}Z" fill="${cati}"/><path d="M${x + g / 2 - 6} ${y + h}v-12a6 6 0 0 1 12 0v12Z" fill="#8a5a3a"/>`,
    i: `<rect x="${x + 6}" y="${y + 9}" width="11" height="11" rx="2"/><rect x="${x + g - 17}" y="${y + 9}" width="11" height="11" rx="2"/>`,
  });

  /* yer çizimleri: z zemin, i geceleri ışıyan pencereler */
  const YER = {
    kasaba: (gok) => {
      const kis = KIS(gok);
      const evler = [[-190, 320, 46, 52, '#ffd9a8', '#c8553d'], [-96, 332, 40, 46, '#f6efe0', '#7a5a9e'], [26, 316, 48, 56, '#fbe3c0', '#d9453b'], [98, 336, 38, 40, '#d7ecf5', '#3f7fa8'], [262, 326, 44, 48, '#ffe7b5', '#a4503a'], [328, 310, 50, 62, '#f4d3d8', '#8e3f6b'], [432, 332, 42, 46, '#e9f2d6', '#5d8a4a'], [516, 318, 46, 56, '#ffd9a8', '#c8553d']]
        .map(([x, y, g, h, d, c]) => ev(x, y, g, h, d, kis ? '#f4f7ff' : c));
      return {
        z: `<path d="M-700 338Q-420 292-150 332T200 324T560 330T1100 320V800H-700Z" fill="${kis ? '#dfe8fb' : '#9ed08e'}"/>${agac(-20, 322, 0.9, kis ? '#cfdcf4' : '#58a35c')}${agac(236, 330, 0.8, kis ? '#cfdcf4' : '#6cb263')}${agac(400, 322, 1, kis ? '#cfdcf4' : '#4f9a58')}${evler.map((e) => e.z).join('')}<path d="M-700 372Q-200 358 200 371T1100 364V800H-700Z" fill="${kis ? '#f6f9ff' : '#6fae67'}"/>`,
        i: evler.map((e) => e.i).join(''),
      };
    },
    tarla: (gok) => ({
      z: `<path d="M-700 330Q-300 296 0 322T400 314T1100 318V800H-700Z" fill="${KIS(gok) ? '#e4ecfb' : '#f0cd63'}"/>${agac(44, 296, 1.25)}${agac(362, 304, 1, '#6cb263')}<path d="M-700 354Q-260 334 80 351T460 346T1100 350V800H-700Z" fill="#a9cc5c"/><path d="M-700 378Q-200 366 200 379T1100 372V800H-700Z" fill="#83b24d"/>${tekrar(26, (i) => `<g transform="translate(${-250 + i * 36} ${362 + ((i * 7) % 28)})"><circle r="3.6" fill="${['#fff', '#ff8fa8', '#fff', '#ffd23e'][i % 4]}"/><circle r="1.4" fill="#f2a11d"/></g>`)}`,
      i: '',
    }),
    orman: (gok) => {
      const kis = KIS(gok);
      return {
        z: `${tekrar(42, (i) => cam(-690 + i * 44, 306 + ((i * 13) % 18), 0.95, kis ? '#8fa9c9' : '#3f7d5a'))}<path d="M-700 336Q-300 318 100 336T700 330T1100 334V800H-700Z" fill="${kis ? '#e9f0fd' : '#5e9a55'}"/>${[-120, -30, 38, 352, 430, 520].map((x, i) => cam(x, 338 + (i % 2) * 10, 1.35, kis ? '#6f8fb4' : '#2f6446')).join('')}<path d="M-700 382Q-200 370 200 383T1100 376V800H-700Z" fill="${kis ? '#f8fbff' : '#497f43'}"/>`,
        i: '',
      };
    },
    deniz: () => {
      const dalga = (y, renk, sinif) => `<path class="kk-dalga ${sinif}" d="M-700 ${y}${tekrar(46, () => 'q11 -9 22 0t22 0')}V800H-700Z" fill="${renk}"/>`;
      return { z: `${dalga(320, '#2f7fae', '')}${dalga(344, '#3a95c2', 'k2')}${dalga(372, '#2a6f9f', '')}`, i: '' };
    },
    dag: (gok) => ({
      z: `<path d="M-700 400L-330 232L-190 330L-50 214L96 338L214 196L332 322L428 232L570 352L760 240L1100 380V800H-700Z" fill="#8992c4"/><path d="M-360 246L-330 232L-297 255L-318 252L-330 262L-343 251ZM-76 236L-50 214L-22 239L-40 235L-52 247L-63 236ZM186 221L214 196L242 223L224 219L212 232L200 220ZM402 254L428 232L456 253L440 251L428 262L417 252ZM728 261L760 240L796 255L777 256L763 268L750 257Z" fill="#fff"/><path d="M-700 356Q-300 318 60 352T520 340T1100 352V800H-700Z" fill="${KIS(gok) ? '#e6edfc' : '#5f719f'}"/><path d="M-700 384Q-200 368 200 386T1100 378V800H-700Z" fill="${KIS(gok) ? '#f8fbff' : '#4b5c88'}"/>`,
      i: '',
    }),
    bulut: (gok) => {
      const [a, b] = gok === 'gece' ? ['#8d86c9', '#a7a1de'] : gok === 'yagmur' ? ['#c3ccde', '#dde3ef'] : gok === 'aksam' ? ['#f2b8c6', '#ffe0d2'] : ['#dcecff', '#ffffff'];
      const sira = (y, r, renk, kay) => `<g fill="${renk}">${tekrar(34, (i) => `<circle cx="${-690 + i * 55 + kay}" cy="${y + ((i * 11) % 17)}" r="${r + ((i * 7) % 13)}"/>`)}<rect x="-720" y="${y + 16}" width="1860" height="440"/></g>`;
      return { z: `${sira(350, 30, a, 0)}${sira(380, 34, b, 26)}`, i: '' };
    },
  };

  const zarf = (x, y, r, s, sinif) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><g class="kk-suz ${sinif}"><rect x="-18" y="-12" width="36" height="24" rx="3" fill="#fff8ec" stroke="#b9824a" stroke-width="1.6"/><path d="M-18-11L0 3L18-11" stroke="#b9824a" fill="none" stroke-width="1.6"/><circle cx="9" cy="5" r="3.4" fill="#d9453b"/></g></g>`;
  const simit = (x, y, s, sinif) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="kk-suz ${sinif}"><circle r="13" fill="none" stroke="#9a5217" stroke-width="10"/><circle r="13" fill="none" stroke="#d2802d" stroke-width="7"/><circle r="13" fill="none" stroke="#ffe8b2" stroke-width="2.4" stroke-dasharray="1 4.2" stroke-linecap="round"/></g></g>`;
  const bulutKisi = (x, y, mutlu, yagiyor) => `<g transform="translate(${x} ${y})"><g class="kk-suz"><g fill="${mutlu ? '#fff' : '#9aa5bc'}"><ellipse cx="0" cy="8" rx="50" ry="22"/><circle cx="-24" cy="-4" r="22"/><circle cx="8" cy="-14" r="28"/><circle cx="32" cy="2" r="19"/></g>${mutlu
    ? '<path d="M-16-4q5-7 10 0M10-4q5-7 10 0" stroke="#3a3f66" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M-9 8q11 13 22 0Z" fill="#c4566a"/><circle cx="-24" cy="8" r="5" fill="#ff9db1" opacity=".8"/><circle cx="28" cy="8" r="5" fill="#ff9db1" opacity=".8"/>'
    : '<circle cx="-11" cy="-2" r="3.4" fill="#2a2f50"/><circle cx="15" cy="-2" r="3.4" fill="#2a2f50"/><path d="M-19-12l13 4M23-12l-13 4" stroke="#2a2f50" stroke-width="2.4" stroke-linecap="round"/><path d="M-8 16q10-9 20 0" stroke="#2a2f50" stroke-width="2.6" fill="none" stroke-linecap="round"/>'}</g>${yagiyor || !mutlu ? tekrar(9, (i) => `<path class="kk-yagmur d${i % 4}" d="M${-34 + i * 9} ${34 + (i % 3) * 7}l-3 10" stroke="#cfe9ff" stroke-width="3" stroke-linecap="round"/>`) : ''}</g>`;
  const ucurtma = (x, y, a, b, s, sinif, ipX, ipY) => `<path d="M${x} ${y + 26 * s}Q${(x + ipX) / 2 + 30} ${(y + ipY) / 2 + 40} ${ipX} ${ipY}" stroke="#fffaf0" stroke-width="1.3" fill="none" opacity=".85"/><g transform="translate(${x} ${y}) scale(${s})"><g class="kk-salin ${sinif}"><path d="M0-30L20 0L0 30L-20 0Z" fill="${a}"/><path d="M0-30L20 0H0ZM0 30L-20 0H0Z" fill="${b}"/><path d="M0 30q-14 14 2 26t-4 28" stroke="#fffaf0" stroke-width="1.8" fill="none"/><path d="M-9 40l10 5-10 5ZM11 38l-10 5 10 5ZM-8 62l10 5-10 5ZM10 60l-10 5 10 5Z" fill="${a}"/></g></g>`;
  const cocuk = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-5 20l-4 22M5 20l5 22" stroke="#5a4a7a" stroke-width="5" stroke-linecap="round"/><path d="M-10 22L-7-2Q0-8 7-2L10 22Z" fill="#e8543f"/><path d="M-7 2l-12 12M7 1l13-12" stroke="#ffd4ae" stroke-width="4.4" stroke-linecap="round"/><circle cx="0" cy="-16" r="13" fill="#ffd4ae"/><path d="M-13-18c0-12 8-17 15-15 9 1 13 8 11 17-5-7-10-8-15-7-4 1-8 2-11 5Z" fill="#5a3b24"/><circle cx="-4" cy="-15" r="1.8" fill="#2a2140"/><circle cx="5" cy="-15" r="1.8" fill="#2a2140"/><path d="M-4-9q4.5 4 9 0" stroke="#8e2a26" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>`;
  const kardan = (x, y, gulen) => `<g transform="translate(${x} ${y})"><circle cx="0" cy="22" r="28" fill="#fff" stroke="#cdd9f2" stroke-width="2"/><circle cx="0" cy="-18" r="19" fill="#fff" stroke="#cdd9f2" stroke-width="2"/><path d="M-17-33h34M-10-34v-17h20v17Z" stroke="#2c2c44" stroke-width="5" fill="#2c2c44"/><circle cx="-7" cy="-22" r="2.6" fill="#222"/><circle cx="7" cy="-22" r="2.6" fill="#222"/><path d="M0-17l17 3-17 4Z" fill="#ee7b1f"/>${gulen ? '<path d="M-10-9q10 10 20 0" stroke="#2c2c44" stroke-width="3" fill="none" stroke-linecap="round"/><g class="kk-pirilti d1" stroke="#ffd94f" stroke-width="3" stroke-linecap="round"><path d="M-36-34l-8-8M36-34l8-8M0-60v-11M-40-6h-12M40-6h12"/></g>' : ''}<path d="M-17-2q17 8 34 0v8q-17 8-34 0Z" fill="#d9453b"/><circle cx="0" cy="18" r="3" fill="#2c2c44"/><circle cx="0" cy="31" r="3" fill="#2c2c44"/><path d="M-24 8l-20-13M24 8l20-13" stroke="#6a4630" stroke-width="3.6" stroke-linecap="round"/></g>`;

  /* gökte duranlar (kuşun arkasında), yerdekiler (kuşun arkasında, yerin önünde), havada süzülenler (önde) */
  const ARKA = {
    gunes: () => `<g transform="translate(318 62)"><g class="kk-don">${tekrar(10, (i) => `<path transform="rotate(${i * 36})" d="M0-31v-11" stroke="#ffd24a" stroke-width="5" stroke-linecap="round"/>`)}</g><circle r="23" fill="#ffd24a"/><circle r="15" fill="#ffe47e"/></g>`,
    gokkusagi: () => ['#ff5a5f', '#ff9f43', '#ffd93d', '#6bcb77', '#4d96ff', '#8e6bd8'].map((c, i) => { const r = 214 - i * 13; return `<path d="M${200 - r} 344A${r} ${r} 0 0 1 ${200 + r} 344" fill="none" stroke="${c}" stroke-width="13" opacity=".82"/>`; }).join(''),
    ay: () => '<g transform="translate(76 70)"><path d="M6-40a40 40 0 1 0 28 66a33 33 0 1 1-28-66Z" fill="#ffedb4"/><circle cx="-20" cy="-4" r="9" fill="none" stroke="#7a5a2a" stroke-width="2.4"/><circle cx="2" cy="2" r="9" fill="none" stroke="#7a5a2a" stroke-width="2.4"/><path d="M-11-2l4 1M-29-7l-7-5" stroke="#7a5a2a" stroke-width="2.4"/><circle cx="-20" cy="-4" r="2.6" fill="#3a2c18"/><circle cx="2" cy="2" r="2.6" fill="#3a2c18"/><path d="M-20 15q8 8 18 4" stroke="#7a5a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>',
    gozkirpan: () => '<g transform="translate(312 66)"><circle class="kk-hale" r="25" fill="#fff3a6" opacity=".3"/><g class="kk-goz"><path d="M0-20L5.500-6.500L20-5.500L9 4.500L12.500 19L0 11L-12.500 19L-9 4.500L-20-5.500L-5.500-6.500Z" fill="#ffd94f"/><circle cx="-4.500" cy="-1" r="2" fill="#2a2140"/><path d="M2-1h7" stroke="#2a2140" stroke-width="2" stroke-linecap="round"/><path d="M-4 5q4 4 8 0" stroke="#8e4a12" stroke-width="1.600" fill="none" stroke-linecap="round"/></g></g>',
  };
  const YERDE = {
    tutenev: () => { const e = ev(300, 300, 62, 58, '#ffe2bd', '#c8553d'); return `${e.z}<g fill="#ffd96b">${e.i}</g><g class="kk-duman" fill="#fff"><circle cx="345" cy="268" r="6" opacity=".8"/><circle cx="352" cy="252" r="8" opacity=".6"/><circle cx="346" cy="234" r="10" opacity=".4"/></g>`; },
    resim: () => '<g transform="translate(70 288)"><g class="kk-suz k2"><rect x="-34" y="-30" width="68" height="60" rx="4" fill="#fffdf4" stroke="#b9824a" stroke-width="2"/><circle r="13" fill="#ffcc00"/><path d="M0-17v-8M0 17v8M-17 0h-8M17 0h8M-12-12l-6-6M12 12l6 6M12-12l6-6M-12 12l-6 6" stroke="#f07e00" stroke-width="3" stroke-linecap="round"/><circle cx="-4" cy="-3" r="1.8" fill="#5a3418"/><circle cx="4" cy="-3" r="1.8" fill="#5a3418"/><path d="M-5 4q5 5 10 0" stroke="#5a3418" stroke-width="1.8" fill="none"/></g></g>',
    firin: () => '<g transform="translate(78 372)"><path d="M-42 0V-52a42 42 0 0 1 84 0V0Z" fill="#c8714b"/><path d="M-42-26h84M-36-52h72M-20-26v26M16-26v26M0-52v26M-30-78h60M-14-92v14M12-78v26" stroke="#a9583a" stroke-width="2"/><rect x="18" y="-112" width="13" height="30" fill="#a9583a"/><path d="M-23 0V-22a23 23 0 0 1 46 0V0Z" fill="#3a1d12"/><path class="kk-alev" d="M-14 0c2-12 10-14 14-28 4 12 14 15 14 28Z" fill="#ff9a2e"/><path class="kk-alev" d="M-6 0c1-7 5-9 7-16 3 7 7 9 7 16Z" fill="#ffe46d"/><g class="kk-duman" fill="#fff"><circle cx="25" cy="-120" r="6" opacity=".9"/><circle cx="32" cy="-135" r="8" opacity=".7"/></g></g>',
    marti: () => '<g transform="translate(312 338)"><path d="M-6 26v10M8 26v10M-11 36h10M3 36h10" stroke="#f0a03a" stroke-width="3" stroke-linecap="round"/><ellipse cx="2" cy="12" rx="23" ry="17" fill="#fff" stroke="#c9d6ea" stroke-width="1.6"/><path d="M0 6q20-4 27 10-17 8-29 0Z" fill="#aeb9cc"/><circle cx="-13" cy="-9" r="13" fill="#fff" stroke="#c9d6ea" stroke-width="1.6"/><circle cx="-17" cy="-11" r="2.300" fill="#2a2140"/><path d="M-25-8l-14 4 14 4Z" fill="#f0a03a"/><circle cx="-12" cy="-4" r="3.200" fill="#ff9db1" opacity=".8"/><path d="M-24-20q-4-12 6-12q4-9 12-3q10-3 8 8q0 5-3 7Z" fill="#fff" stroke="#c9d6ea" stroke-width="1.600"/></g>',
    fener: () => '<path class="kk-isik" d="M330 222L110 168V268Z" fill="#fff3a6" opacity=".22"/><g transform="translate(330 346)"><ellipse cx="0" cy="6" rx="52" ry="13" fill="#5b5470"/><path d="M-18 2L-11-110H11L18 2Z" fill="#fbf4e6"/><path d="M-15.500-36h31l2 22h-35ZM-12.500-84h25l1.500 22h-28Z" fill="#d9453b"/><rect x="-14" y="-134" width="28" height="24" rx="3" fill="#ffe36b"/><path d="M-19-134L0-154L19-134Z" fill="#8e2a26"/><path d="M-18-110h36" stroke="#4a3a5a" stroke-width="5"/><g transform="translate(-34 -8)"><path d="M-11 8c0-13 4-18 10-18s10 5 10 18Z" fill="#2b2436"/><path d="M-9-20l1-12 6 7h4l6-7 1 12c0 6-4 10-9 10s-9-4-9-10Z" fill="#2b2436"/><path d="M-6-19q2.500-3 5 0M3-19q2.500-3 5 0" stroke="#d8f06a" stroke-width="2" fill="none"/><path d="M9 6q13 0 9-14" stroke="#2b2436" stroke-width="4" fill="none" stroke-linecap="round"/></g></g>',
    cocuk: () => cocuk(92, 334),
    ucurtmayer: () => '<g transform="translate(300 366) rotate(62)"><path d="M0-30L20 0L0 30L-20 0Z" fill="#e8543f"/><path d="M0-30L20 0H0ZM0 30L-20 0H0Z" fill="#ffcc00"/><path d="M0 30q-8 8 2 16" stroke="#fffaf0" stroke-width="2" fill="none"/></g>',
    kirpi: () => '<g transform="translate(86 356)"><path d="M-40 14L-38-2L-28-4L-30-18L-16-16L-12-31L0-21L12-32L17-18L31-20L29-6L42-2L40 14Z" fill="#7a5236"/><path d="M14 14q0-24 24-22q16 3 18 22Z" fill="#e9c39a"/><path d="M32 0q4 3 8 0" stroke="#2a1a0c" stroke-width="2.200" fill="none" stroke-linecap="round"/><circle cx="55" cy="9" r="4" fill="#2a1a0c"/><path d="M-44 18q4-16 46-14q26 2 26 14Z" fill="#d9486a"/><path d="M-30 14q22-8 44-1" stroke="#ffd0dc" stroke-width="3" fill="none" stroke-dasharray="6 6"/><text class="kk-zz" x="44" y="-18" font-size="19" font-weight="800" fill="#34407a">z z</text></g>',
    kardanadam: () => kardan(86, 330, false),
    gulenkardanadam: () => kardan(86, 330, true),
  };
  const ONDE = {
    zarflar: () => `${zarf(62, 118, -18, 1, '')}${zarf(338, 190, 15, 1.1, 'k2')}${zarf(300, 62, -9, 0.85, 'k3')}${zarf(96, 276, 11, 0.9, 'k2')}`,
    zarf: () => zarf(298, 150, -8, 1.05, ''),
    uzgunbulut: () => bulutKisi(300, 72, false, true),
    yagarbulut: () => bulutKisi(92, 84, true, true),
    gulenbulut: () => bulutKisi(88, 84, true, false),
    yildiz: () => '<g transform="translate(326 116)"><g class="kk-suz k2"><circle class="kk-hale" r="29" fill="#fff3a6" opacity=".28"/><path d="M0-23L6.500-7.500L23-6.500L10.500 5L14.500 22L0 12.500L-14.500 22L-10.500 5L-23-6.500L-6.500-7.500Z" fill="#ffd94f" stroke="#fff4bd" stroke-width="2" stroke-linejoin="round"/><circle cx="-5" cy="-1" r="2.200" fill="#2a2140"/><circle cx="5" cy="-1" r="2.200" fill="#2a2140"/><path d="M-4.500 6q4.500 4 9 0" stroke="#8e4a12" stroke-width="1.800" fill="none" stroke-linecap="round"/></g></g>',
    simitler: () => `${simit(66, 138, 1, '')}${simit(336, 196, 0.9, 'k2')}${simit(304, 64, 0.8, 'k3')}`,
    simit: () => simit(318, 150, 1, 'k2'),
    ucurtmalar: () => `${ucurtma(66, 74, '#e8543f', '#ffcc00', 0.85, '', 40, 330)}${ucurtma(318, 96, '#8b4fae', '#7fd0df', 0.75, 'k2', 372, 344)}${ucurtma(236, 40, '#2f9e6b', '#fff0a8', 0.55, 'k3', 300, 344)}`,
    ucurtma: () => ucurtma(66, 84, '#e8543f', '#ffcc00', 1, '', 112, 322),
    kartanesi: () => '<g transform="translate(300 108)"><g class="kk-suz"><g stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"><path d="M0-30V30M-26-15L26 15M-26 15L26-15"/><path d="M-7-26L0-19L7-26M-7 26L0 19L7 26M-27-6L-17-10L-19-20M27 6L17 10L19 20M-27 6L-17 10L-19 20M27-6L17-10L19-20"/></g><circle r="13" fill="#eaf4ff" stroke="#fff" stroke-width="2"/><circle cx="-4.500" cy="-2" r="2" fill="#2a3a70"/><circle cx="4.500" cy="-2" r="2" fill="#2a3a70"/><path d="M-4 4q4 4 8 0" stroke="#2a3a70" stroke-width="1.700" fill="none" stroke-linecap="round"/></g></g>',
  };

  let gradyan = 0;
  /** Bir sayfanın sahnesi (SVG yazısı) */
  function sahne(s, { vb = '0 0 400 400', oran = 'xMidYMax meet', kus = 'translate(80 90) scale(1.18)' } = {}) {
    const id = `kkg${++gradyan}`;
    const [ust, alt] = GOK[s.gok];
    const gece = s.gok === 'gece', aksam = AKSAM(s.gok), var_ = (k) => s.ek.includes(k);
    const yer = YER[s.yer](s.gok);
    let g = `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="360"><stop offset="0" stop-color="${ust}"/><stop offset="1" stop-color="${alt}"/></linearGradient></defs><rect x="-900" y="-800" width="2200" height="1700" fill="url(#${id})"/>`;
    if (gece) g += yildizlar() + (var_('ay') ? '' : '<path d="M62 34a26 26 0 1 0 19 43a22 22 0 1 1-19-43Z" fill="#ffedb4"/>');
    if (aksam) g += `<circle cx="326" cy="300" r="44" fill="#ffd36e" opacity=".9"/>${bulutcuk(70, 90, 1.1, '#ffc2b4')}${bulutcuk(330, 140, 0.8, '#ff9fb0', 'k2')}${bulutcuk(250, -84, 1.25, '#e89ab8', 'k3')}`;
    if (s.gok === 'gunduz' || s.gok === 'sabah') g += `${bulutcuk(66, 66, 1)}${bulutcuk(356, 228, 0.75, '#fff', 'k2')}${bulutcuk(-90, 170, 1.1, '#fff', 'k3')}${bulutcuk(500, 100, 1, '#fff')}${bulutcuk(262, -92, 1.2, '#fff', 'k2')}${bulutcuk(54, -146, 0.8, '#fff', 'k3')}`;
    if (s.gok === 'yagmur') g += `${bulutcuk(60, 48, 1.8, '#a7b2c8')}${bulutcuk(200, 20, 2, '#9aa5bd', 'k2')}${bulutcuk(360, 54, 1.6, '#a7b2c8', 'k3')}${bulutcuk(96, -96, 2.1, '#9aa5bd', 'k3')}${bulutcuk(322, -130, 1.8, '#a7b2c8')}${yagisi(false)}`;
    for (const k of s.ek) if (ARKA[k]) g += ARKA[k]();
    g += yer.z;
    if (gece || aksam) g += `<rect x="-900" y="292" width="2200" height="700" fill="${gece ? '#140f40' : '#4c1d56'}" opacity="${gece ? 0.42 : 0.2}"/>`;
    if (yer.i) g += `<g fill="${gece || aksam || s.gok === 'karli' ? '#ffd96b' : '#bfe0f5'}">${yer.i}</g>`;
    for (const k of s.ek) if (YERDE[k]) g += YERDE[k]();
    g += `<g transform="${kus}">${KUS}</g>`;
    for (const k of s.ek) if (ONDE[k]) g += ONDE[k]();
    if (KIS(s.gok)) g += yagisi(true);
    return `<svg viewBox="${vb}" preserveAspectRatio="${oran}" aria-hidden="true" focusable="false">${g}</svg>`;
  }

  /* ====================================================================== VİTRİN: kapak ve bölüm kartları */
  const IZLENEN = 'anahtar.kibrit.izlenen';
  const izlenenler = () => { try { return JSON.parse(localStorage.getItem(IZLENEN)) || []; } catch { return []; } };
  function izlendi(id) {
    const l = izlenenler();
    if (!l.includes(id)) { try { localStorage.setItem(IZLENEN, JSON.stringify([...l, id])); } catch { /* yok say */ } }
  }
  const KAPAK = P('gunduz', 'kasaba', ['gunes'], '');
  function vitrin() {
    const kok = el('section', 'kk-vitrin');
    const izl = izlenenler();
    const sira = Math.max(0, BOLUMLER.findIndex((b) => !izl.includes(b.id)));
    const kapak = el('button', 'kk-kapak');
    kapak.type = 'button';
    kapak.innerHTML = sahne(KAPAK, { vb: '0 30 400 320', kus: 'translate(158 76) scale(1.05)' });
    const yazi = el('span', 'kk-kapak-y');
    yazi.append(el('small', '', 'Çizgi dizi · sesli'), el('b', '', 'Kibrit Kız'), el('i', '', 'Mavi Kuş’un sırtında küçük serüvenler'));
    const izle = el('span', 'kk-izle');
    izle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';
    izle.appendChild(el('span', '', `İzle: ${BOLUMLER[sira].ad}`));
    yazi.appendChild(izle);
    kapak.appendChild(yazi);
    kapak.setAttribute('aria-label', `Kibrit Kız, ${sira + 1}. bölümü izle: ${BOLUMLER[sira].ad}`);
    kapak.addEventListener('click', () => ac(sira));

    const serit = el('ol', 'kk-serit');
    BOLUMLER.forEach((b, k) => {
      const li = el('li');
      const d = el('button', 'kk-bolum' + (izl.includes(b.id) ? ' izlendi' : ''));
      d.type = 'button';
      const resim = el('span', 'kk-minik');
      resim.innerHTML = sahne(b.sayfalar[Math.min(1, b.sayfalar.length - 1)], { vb: '20 30 360 340', oran: 'xMidYMid slice' });
      d.append(resim, el('b', '', `${k + 1}. ${b.ad}`), el('small', '', izl.includes(b.id) ? '✓ İzlendi' : b.ozet));
      d.addEventListener('click', () => ac(k));
      li.appendChild(d);
      serit.appendChild(li);
    });
    kok.append(kapak, serit);
    return kok;
  }

  /* ====================================================================== OYNATICI */
  const MU = () => window.AnahtarMuzik, BE = () => window.AnahtarBesteci, DG = () => window.AnahtarDoga, SS = () => window.AnahtarSeslendir;
  const acikMi = (anahtar) => { try { return localStorage.getItem(anahtar) !== '0'; } catch { return true; } };
  const cevir = (anahtar) => { try { localStorage.setItem(anahtar, acikMi(anahtar) ? '0' : '1'); } catch { /* yok say */ } };
  const MUZIK = 'anahtar.muzik', ANLATIM = 'anahtar.kibrit.anlatim';
  const sesOturumu = (calar) => { try { if (navigator.audioSession) navigator.audioSession.type = calar ? 'playback' : 'auto'; } catch { /* desteklenmiyor */ } };
  let durum = null, sadeZaman = 0;

  const YER_SESI = { kasaba: 'park', tarla: 'koy', orman: 'orman', deniz: 'sahil', dag: 'dag', bulut: 'kapadokya' };
  const ortamOf = (s) => ({
    set: YER_SESI[s.yer], part: s.gok === 'gece' ? 'gece' : AKSAM(s.gok) ? 'aksam' : 'gun',
    season: KIS(s.gok) ? 'kis' : 'ilkbahar', wx: s.gok === 'yagmur' ? 'yagmur' : KIS(s.gok) ? 'kar' : 'acik',
    indoor: false, hayvanlar: s.ek.includes('marti') ? ['marti'] : [], esyalar: s.ek.includes('firin') ? ['campfire'] : s.ek.some((k) => k.startsWith('ucurtma')) ? ['kite'] : [],
  });

  function kur() {
    const v = el('section', 'kk');
    v.id = 'kk-view';
    v.hidden = true;
    v.dataset.uzun = 'yok';
    v.setAttribute('role', 'dialog');
    v.setAttribute('aria-modal', 'true');
    v.setAttribute('aria-labelledby', 'kk-baslik');
    v.innerHTML = `
      <header class="kk-ust">
        <button type="button" class="kk-geri" data-is="kapat"><span aria-hidden="true">‹</span> Geri</button>
        <div class="kk-ad"><b id="kk-baslik"></b><small id="kk-no"></small></div>
        <button type="button" class="kk-geri" data-is="tam" id="kk-tam" aria-pressed="false">Tam ekran</button>
      </header>
      <div class="kk-sahne" id="kk-sahne"></div>
      <div class="kk-alt">
        <p class="kk-yazi" id="kk-yazi" aria-live="polite"></p>
        <p class="kk-uyari" id="kk-uyari" hidden>Bu cihazda Türkçe okuma sesi bulunamadı; yazıyı okuyarak izleyebilirsin.</p>
        <div class="kk-sonraki" id="kk-sonraki" hidden>
          <button type="button" class="kk-uzun" data-is="bastan">Baştan izle</button>
          <button type="button" class="kk-uzun ana" data-is="sonbolum" id="kk-sonbolum">Sonraki bölüm ›</button>
        </div>
        <div class="kk-noktalar" id="kk-noktalar" aria-hidden="true"></div>
        <div class="kk-kumanda">
          <button type="button" class="kk-d kk-sec" data-is="anlat" id="kk-anlat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4Z"/><path class="kk-cizik" d="M3 3l18 18"/></svg><span>Anlatım</span></button>
          <button type="button" class="kk-d" data-is="geri" id="kk-geri" aria-label="Önceki sayfa"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="kk-ok" d="M14.500 6l-6 6 6 6"/></svg></button>
          <button type="button" class="kk-d kk-oynat" data-is="oynat" id="kk-oynat"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="p-dur" d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/><path class="p-oyna" d="M8 5l11 7-11 7z"/></svg></button>
          <button type="button" class="kk-d" data-is="ileri" id="kk-ileri" aria-label="Sonraki sayfa"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="kk-ok" d="M9.500 6l6 6-6 6"/></svg></button>
          <button type="button" class="kk-d kk-sec" data-is="muzik" id="kk-muzik"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l11-2v12M9 18a3 2.600 0 1 1-6 0a3 2.600 0 0 1 6 0ZM20 16a3 2.600 0 1 1-6 0a3 2.600 0 0 1 6 0Z"/><path class="kk-cizik" d="M3 3l18 18"/></svg><span>Müzik</span></button>
        </div>
      </div>`;
    document.body.appendChild(v);
    /* sahnede: dokununca duraklat/oynat, parmakla kaydırınca sayfa çevir; gizlenmiş düğmeler ilk dokunuşta yalnızca geri gelir */
    let basX = null, gizliydi = false, kaydi = 0;
    v.addEventListener('pointerdown', (e) => {
      gizliydi = v.classList.contains('sade');
      basX = e.target.closest('.kk-sahne') ? e.clientX : null;
      sadeZamanla();
    });
    v.addEventListener('pointerup', (e) => {
      if (basX === null || !durum) return;
      const fark = e.clientX - basX;
      basX = null;
      if (Math.abs(fark) < 48) return;
      kaydi = Date.now();
      sayfaGoster(durum.i + (fark < 0 ? 1 : -1));
    });
    v.addEventListener('click', (e) => {
      const b = e.target.closest('[data-is]');
      if (b) { is(b.dataset.is); sadeZamanla(); return; }
      if (e.target.closest('.kk-sahne') && !gizliydi && Date.now() - kaydi > 400) is('oynat');
    });
    return v;
  }

  const bolum = () => BOLUMLER[durum.b];
  const sayfa = () => bolum().sayfalar[durum.i];
  function dugmeler() {
    if (!durum) return;
    const v = $('kk-view');
    v.classList.toggle('oynuyor', durum.oynuyor);
    $('kk-oynat').setAttribute('aria-label', durum.oynuyor ? 'Duraklat' : 'Oynat');
    $('kk-anlat').setAttribute('aria-pressed', String(!acikMi(ANLATIM)));
    $('kk-anlat').setAttribute('aria-label', acikMi(ANLATIM) ? 'Anlatımı kapat' : 'Anlatımı aç');
    $('kk-muzik').setAttribute('aria-pressed', String(!acikMi(MUZIK)));
    $('kk-muzik').setAttribute('aria-label', acikMi(MUZIK) ? 'Müziği kapat' : 'Müziği aç');
    $('kk-geri').disabled = durum.i === 0;
    $('kk-ileri').disabled = durum.i === bolum().sayfalar.length - 1;
  }
  const konusuyor = (evet) => { const v = $('kk-view'); if (v) v.classList.toggle('konusuyor', !!evet); };
  function kisik(evet) { if (MU()) MU().duck(evet ? 0.25 : 0.8); if (DG()) DG().kis(evet ? 0.4 : 0.9); }
  function muzikCal() {
    if (!MU() || !BE()) return;
    if (acikMi(MUZIK)) MU().play(BE().compose(311 + durum.b * 17, bolum().muzik)); else MU().stop();
  }
  function zamanla(ms) { clearTimeout(durum.zaman); durum.zaman = setTimeout(ilerle, ms); }
  /* yazı okunur (dokunuşla aynı anda), okuma bitince sıradaki sayfaya geçilir */
  function anlat() {
    const s = sayfa(), kim = durum;
    clearTimeout(kim.zaman);
    if (SS()) SS().dur();
    konusuyor(false);
    $('kk-uyari').hidden = !(acikMi(ANLATIM) && !(SS() && SS().mumkun()));
    const okunuyor = acikMi(ANLATIM) && !!SS() && SS().oku(s.metin, {
      perde: 1.15,
      bitti: () => { if (durum === kim && kim.oynuyor) { konusuyor(false); kisik(false); zamanla(1400); } },
    });
    kisik(okunuyor);
    konusuyor(okunuyor);
    zamanla(okunuyor ? s.metin.length * 140 + 7000 : Math.min(17000, Math.max(6500, s.metin.length * 75 + 2500)));
  }
  function sus() {
    clearTimeout(durum.zaman);
    if (SS()) SS().dur();
    konusuyor(false);
    kisik(false);
  }
  function ilerle() {
    if (!durum || !durum.oynuyor) return;
    if (document.visibilityState === 'hidden') { zamanla(1000); return; }
    if (durum.i < bolum().sayfalar.length - 1) sayfaGoster(durum.i + 1);
    else bitir();
  }
  function bitir() {
    durum.oynuyor = false;
    sus();
    izlendi(bolum().id);
    $('kk-sonraki').hidden = false;
    $('kk-view').classList.remove('sade');
    dugmeler();
  }
  function sayfaGoster(i) {
    const son = bolum().sayfalar.length - 1;
    durum.i = Math.max(0, Math.min(son, i));
    const s = sayfa();
    $('kk-sahne').innerHTML = sahne(s);
    $('kk-yazi').textContent = s.metin;
    $('kk-sonraki').hidden = true;
    $('kk-noktalar').textContent = '';
    for (let k = 0; k <= son; k++) $('kk-noktalar').appendChild(el('i', k === durum.i ? 'on' : k < durum.i ? 'once' : ''));
    if (DG() && acikMi(MUZIK)) DG().ayarla(ortamOf(s));
    if (durum.oynuyor) anlat(); else sus();
    dugmeler();
  }
  function ortamAc() { if (DG() && acikMi(MUZIK)) DG().ac({ ...ortamOf(sayfa()), taban: 0.6 }); }

  /** Bir bölümü açar ve oynatır (dokunuşla aynı anda çağrılır) */
  function ac(b) {
    if (window.AnahtarHikaye) window.AnahtarHikaye.close();
    const v = $('kk-view') || kur(), ilk = v.hidden;
    if (durum) clearTimeout(durum.zaman);
    durum = { b: (b + BOLUMLER.length) % BOLUMLER.length, i: 0, oynuyor: true, zaman: 0 };
    v.hidden = false;
    document.body.classList.add('kk-acik');
    sesOturumu(true);
    $('kk-baslik').textContent = bolum().ad;
    $('kk-no').textContent = `Kibrit Kız · ${durum.b + 1}. bölüm`;
    $('kk-sonbolum').textContent = durum.b === BOLUMLER.length - 1 ? 'İlk bölüme dön' : 'Sonraki bölüm ›';
    ortamAc();
    muzikCal();
    sayfaGoster(0);
    sadeZamanla();
    if (ilk) {
      try { history.pushState({ kibrit: true }, ''); } catch { /* yok say */ }
      v.querySelector('[data-is="kapat"]').focus();
    }
  }
  function is(ne) {
    if (!durum) return;
    if (ne === 'kapat') { geriDon(); return; }
    if (ne === 'tam') { tam(!$('kk-view').classList.contains('tam')); return; }
    if (ne === 'geri') sayfaGoster(durum.i - 1);
    else if (ne === 'ileri') sayfaGoster(durum.i + 1);
    else if (ne === 'bastan') { durum.oynuyor = true; sayfaGoster(0); }
    else if (ne === 'sonbolum') ac(durum.b + 1);
    else if (ne === 'oynat') {
      if (!$('kk-sonraki').hidden) { durum.oynuyor = true; sayfaGoster(0); return; }
      durum.oynuyor = !durum.oynuyor;
      if (durum.oynuyor) anlat(); else sus();
      dugmeler();
    } else if (ne === 'anlat') {
      cevir(ANLATIM);
      if (durum.oynuyor) anlat(); else { sus(); $('kk-uyari').hidden = true; }
      dugmeler();
    } else if (ne === 'muzik') {
      cevir(MUZIK);
      muzikCal();
      if (DG()) { if (acikMi(MUZIK)) ortamAc(); else DG().kapat(); }
      dugmeler();
    }
  }
  /* tam ekran: düğmeler birkaç saniye dokunulmayınca gizlenir */
  function sadeZamanla() {
    const v = $('kk-view');
    if (!v) return;
    clearTimeout(sadeZaman);
    v.classList.remove('sade');
    if (v.classList.contains('tam')) sadeZaman = setTimeout(() => { if (durum && durum.oynuyor) v.classList.add('sade'); }, 4000);
  }
  function tam(ac_) {
    const v = $('kk-view');
    if (!v) return;
    v.classList.toggle('tam', ac_);
    $('kk-tam').setAttribute('aria-pressed', String(ac_));
    $('kk-tam').textContent = ac_ ? 'Küçült' : 'Tam ekran';
    const iste = v.requestFullscreen || v.webkitRequestFullscreen, suan = document.fullscreenElement || document.webkitFullscreenElement;
    try {
      if (ac_ && iste && !suan) { const p = iste.call(v); if (p && p.catch) p.catch(() => {}); }
      else if (!ac_ && suan === v) { const p = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (p && p.catch) p.catch(() => {}); }
    } catch { /* tarayıcı izin vermezse sayfa içinde tam ekran sürer */ }
    sadeZamanla();
  }
  function kapat() {
    const v = $('kk-view');
    if (!v || v.hidden) return;
    if (durum) sus();
    tam(false);
    clearTimeout(sadeZaman);
    durum = null;
    v.hidden = true;
    $('kk-sahne').textContent = '';
    if (MU()) { MU().stop(); MU().duck(1); }
    if (DG()) DG().kapat();
    sesOturumu(false);
    document.body.classList.remove('kk-acik');
    const eski = document.querySelector('#story-grid .kk-vitrin');
    if (eski) eski.replaceWith(vitrin());
  }
  function geriDon() { if (history.state && history.state.kibrit) history.back(); else kapat(); }

  window.addEventListener('popstate', () => kapat());
  document.addEventListener('visibilitychange', () => {
    if (!durum || !durum.oynuyor || document.visibilityState !== 'hidden') return;
    durum.oynuyor = false;
    sus();
    dugmeler();
  });
  document.addEventListener('keydown', (e) => {
    if (!durum) return;
    if (e.key === 'Escape') { if ($('kk-view').classList.contains('tam')) tam(false); else geriDon(); }
    else if (e.key === 'ArrowRight') sayfaGoster(durum.i + 1);
    else if (e.key === 'ArrowLeft') sayfaGoster(durum.i - 1);
    else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); is('oynat'); }
  });

  return Object.freeze({ vitrin, ac, kapat, BOLUMLER, sahne });
})();
