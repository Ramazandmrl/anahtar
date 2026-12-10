/*
 * RaDe · Beyaz At’ın Yolu: samuray hikâyeleri
 * Hasır şapkalı samuray Ren ve beyaz atı Haku. Her seferinde yeni bir hikâye kurulur:
 * açılış perdesi, yola çıkış, karşılaşma, zor an (yolu okuyan seçer), sonuç, varış ve yolun sözü.
 * Sahne tuvale çizilir; hikâyeyi anlatıcı Ramazan okur (samuray-kayit.js), yazı sesle birlikte akar.
 * Ezgi, doğa ve efekt sesleri samuray-ses.js'dedir. Kaydı olmayan yazıyı cihazın Türkçe sesi okur.
 * Deftere kaydedilen hikâyeler "hb-hk-…" kayıtlarıdır: şifrelerle birlikte şifreli durur ve eşitlenir.
 * İlham: HAKUBA（白馬）· Aether Journey (YouTube). Videodan görüntü ya da ses alınmadı.
 * Güvenlik kuralı (CSP) satır içi kod/stil kabul etmez: olaylar addEventListener ile bağlanır.
 */
'use strict';
window.AnahtarSamuray = (() => {
  const ON = 'hb-hk-', SES = 'anahtar.samuray.ses', ANLAT = 'anahtar.samuray.anlat';
  const ILHAM = 'https://www.youtube.com/watch?v=THE0c7erSLA';
  const GIRIS = 2.7; // açılış perdesinin süresi (sn)
  const MODLAR = ['yol', 'huzur', 'gerilim', 'zafer', 'huzur'];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const dugme = (cls, text, f) => { const b = el('button', cls, text); b.type = 'button'; if (f) b.addEventListener('click', f); return b; };
  const birini = (l) => l[Math.floor(Math.random() * l.length)];
  const sinirla = (v, a, b) => Math.max(a, Math.min(b, v));
  const tohum = (i) => { const v = Math.sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); };
  const acik_ = (anahtar, varsayilan) => { try { const v = localStorage.getItem(anahtar); return v === null ? varsayilan : v === '1'; } catch { return varsayilan; } };
  const yazAyar = (anahtar, v) => { try { localStorage.setItem(anahtar, v ? '1' : '0'); } catch { /* yok say */ } };
  const sesAcik = () => acik_(SES, true), anlatAcik = () => acik_(ANLAT, true); // ezgi ve sesler · anlatıcı

  /* ====================================================================== HİKÂYE PARÇALARI */
  const KIM = { ren: 'Ren', at: 'Haku', kesis: 'Keşiş', cocuk: 'Çocuk', ihtiyar: 'İhtiyar', balikci: 'Balıkçı Umi', cayci: 'Aiko', savasci: 'Genç savaşçı', tilki: 'Tilki', turna: 'Turna', yolcular: 'Yolcular', geyik: 'Geyik yavrusu', kirpi: 'Kirpi' };
  /* perde: sahne, hava, yanındaki kişi, anlatım, balonlar */
  const P = (s, h, d, a, ...b) => ({ s, h, d, a, b });
  const kilicli = (p) => ({ ...p, k: 'kilic' });
  const HEDEFLER = [
    { ad: 'Ustanın Mektubu',
      cikis: P('daglar', 'yaprak', '', 'Ustası son nefesinde tek bir şey istedi: mühürlü mektup dağların ardındaki tapınağa ulaşacaktı. Ren mektubu kalbinin üstüne koydu ve yola çıktı.', ['ren', 'Yol uzun, Haku.'], ['at', 'Hıııh!']),
      varis: P('tapinak', 'yaprak', 'kesis', 'Yaşlı keşiş mührü kırdı, okudu, uzun uzun sustu. Mektupta tek satır vardı: “Bunu sana getiren artık hazırdır.”', ['kesis', 'Ustan seni burada görmek istemiş.'], ['ren', 'Demek mektup… bendim.']) },
    { ad: 'Susan Çan',
      cikis: P('koy', 'sis', '', 'Dağ köyünün yüz yıllık çanı bir gecede kayboldu. Köy ilk kez sabaha sessiz uyandı. Ren ıslak izlere baktı ve yuları eline aldı.', ['ren', 'Sessizlik de iz bırakır.']),
      varis: P('gol', 'atesbocegi', '', 'Çan gölün sazları arasında yosuna gömülmüştü. Ren onu temizledi, bir kez vurdu. Ses vadiyi doldurdu; uzakta köyün ışıkları birer birer yandı.', ['ren', 'Duydun mu Haku?'], ['at', 'Hıhıhı!']) },
    { ad: 'Şifalı Çay',
      cikis: P('koy', 'sis', '', 'Küçük Hana üç gecedir ateşler içindeydi. Onu iyileştirecek yaprak yalnız bulutların üstündeki yamaçta yetişirdi.', ['ren', 'Şafaktan önce döneceğiz.']),
      varis: P('cayevi', 'atesbocegi', 'cocuk', 'Çayın buharı odayı doldurdu. Sabaha karşı Hana gözlerini açtı; ilk sorduğu, kapıda bekleyen beyaz atın adıydı.', ['cocuk', 'Onun adı ne?'], ['ren', 'Haku. “Beyaz” demek.']) },
    { ad: 'On Yıllık Söz',
      cikis: P('sahil', 'sis', '', 'On yıl önce Ren bir dostuna söz vermişti: “İlk kiraz çiçeği açınca döneceğim.” Bu sabah kıyıdaki yaşlı ağaç tek bir çiçek açtı.', ['ren', 'Söz, en uzun yoldur.']),
      varis: P('cayevi', 'yaprak', 'ihtiyar', 'Dostunun saçları ağarmıştı. Sofrada iki fincan hazırdı; on bahardır ikisini de doldurmuştu.', ['ihtiyar', 'Geç kaldın.'], ['ren', 'Ama geldim.']) },
    { ad: 'Kırık Kılıç',
      cikis: P('bambu', 'sis', '', 'Ustasının kırık kılıcı yıllardır Ren’in sırtındaydı. Artık onu sahibine, ustanın torununa teslim etme zamanıydı.', ['ren', 'Kırık çelik de hatıra taşır.']),
      varis: P('koy', 'yaprak', 'cocuk', 'Torun kırık kılıcı iki eliyle aldı. Uzun uzun baktı ve gülümsedi: demirciye ondan bir saban demiri yaptıracaktı.', ['cocuk', 'Artık tarlayı besleyecek.'], ['ren', 'Deden de böyle derdi.']) },
    { ad: 'Sönen Fener',
      cikis: P('gece', 'atesbocegi', '', 'Fırtına gecesi balıkçı köyünün büyük feneri söndü. Üç kayık hâlâ denizdeydi. Ren yağ küplerini Haku’ya yükledi.', ['ren', 'Işık bekletilmez.'], ['at', 'Hıııh!']),
      varis: P('sahil', 'atesbocegi', 'balikci', 'Fitil tutuşunca karanlık yarıldı. Ufukta bir, iki, üç kayık belirdi. Kıyıdakiler tek ses oldu: “Döndüler!”', ['balikci', 'Bu gece herkes evinde uyuyacak.'], ['ren', 'O zaman yolumuz tamam.']) },
  ];
  const KARSILASMALAR = [
    P('bambu', 'yaprak', 'kesis', 'Bambuların arasında bir keşiş, önünde boş bir kâseyle oturuyordu. Rüzgâr dindi; orman cevabı bekler gibiydi.', ['kesis', 'Kâsem boş. Sen ne görüyorsun?'], ['ren', 'Dolmayı bekleyen bir yer.']),
    P('koy', 'yagmur', 'cocuk', 'Yağmur bardaktan boşanıyordu. Şemsiyesini rüzgâra kaptıran bir çocuk ağlıyordu. Ren tek söz etmeden hasır şapkasını onun üstüne tuttu.', ['cocuk', 'Ya sen ıslanmaz mısın?'], ['ren', 'Yağmur beni tanır.']),
    P('daglar', 'sis', 'ihtiyar', 'Sisli yokuşta bir ihtiyar, boyundan büyük odun yüküyle tırmanıyordu. Haku kimse söylemeden sırtını uzattı.', ['ihtiyar', 'Atın senden de nazik.'], ['ren', 'Ondan öğreniyorum.']),
    P('gol', 'sis', 'turna', 'Sazların içinden acı bir ses geldi: bir turnanın ayağı eski bir ağa dolanmıştı. Ren dizine kadar çamura girdi.', ['turna', 'Kurrr! Kurrr!'], ['ren', 'Hadi. Ailen bekler.']),
    P('bambu', 'atesbocegi', 'tilki', 'Akşam çökerken bir tilki Ren’in son pirinç topunu kaptı, sonra durup omzunun üstünden baktı: sanki bir şey gösterecekti.', ['tilki', 'Hih hih!'], ['ren', 'Senin olsun. Yolu göster yeter.']),
    P('cayevi', 'yaprak', 'cayci', 'Yol üstündeki çay evinde Aiko boş masaya iki fincan koydu: biri yolcuya, biri yola.', ['cayci', 'Atına da su verelim.'], ['at', 'Hıhıhı!']),
    { ...P('kopru', 'sis', 'savasci', 'Sisin içinden bir ses yükseldi. Köprünün ortasında genç bir savaşçı duruyordu; adını bir ronini yenerek duyurmak istiyordu.', ['savasci', 'Çek kılıcını!'], ['ren', 'Kılıç en son konuşur.']), m: 'gerilim' },
    P('sahil', 'sis', 'balikci', 'Kıyıda balıkçı Umi ağlarını onarıyordu. Başını kaldırmadan konuştu: deniz bu sabah fazla sessizdi.', ['balikci', 'Dalga susunca dikkat et.'], ['ren', 'Dinliyorum.']),
  ];
  const ZORLUKLAR = [
    { ad: 'Sele Giden Köprü', ...P('kopru', 'yagmur', '', 'Gök yarıldı. Köprünün orta direği büyük bir çatırtıyla sele kapıldı; karşı kıyı bir ok atımı uzakta kaldı.', ['at', 'Hiiiiih!']), soru: 'Ren karşıya nasıl geçsin?',
      sec: [['Sığ geçidi Haku arasın', P('gol', 'yagmur', '', 'Haku başını eğdi, suyun sesini dinledi ve taşların yükseldiği yeri buldu. Omuz omuza, adım adım karşıya vardılar.', ['ren', 'Pusulam sensin, dostum.'])],
        ['Köylüleri toplayıp onarsın', P('kopru', 'atesbocegi', 'ihtiyar', 'Meşaleler yandı. Halatlar, tahtalar elden ele gezdi; gece yarısı köprü yeniden ayaktaydı.', ['ihtiyar', 'Yıllardır kimse bizi böyle toplayamadı.'], ['ren', 'Artık hepinizin köprüsü.'])]] },
    { ad: 'Kör Sis', ...P('daglar', 'sis', '', 'Sis bir duvar gibi indi. Ren kendi elini göremiyordu; ayağının dibinden yuvarlanan taşın düştüğü yer hiç duyulmadı.', ['ren', 'Bir adım yanlış olursa…']), soru: 'Sisin içinde ne yapsın?',
      sec: [['Atın adımlarına güvensin', P('daglar', 'sis', '', 'Gözlerini kapadı, yuları gevşetti. Haku adım adım yolu seçti. Sis açıldığında uçurum arkalarında kalmıştı.', ['ren', 'Güvenen, görmeden de yürür.'], ['at', 'Hıhıhı!'])],
        ['Ateş yakıp şafağı beklesin', P('gece', 'atesbocegi', '', 'Küçük bir ateş yaktı, çayını kaynattı. Gece boyunca kımıldamadı. Şafakla sis çekildi; yol sabredene açıldı.', ['ren', 'Acele, sisi koyulaştırır.'])]] },
    { ad: 'Bin Basamak', ...P('tapinak', 'yaprak', 'savasci', 'Bininci basamakta, kınından yarım çıkmış kılıcıyla bir usta bekliyordu. Rüzgâr aralarından kiraz yaprakları savurdu.', ['savasci', 'Beni geçmeden yukarı çıkamazsın!']), soru: 'Ren nasıl karşılık versin?',
      sec: [['Kılıcını yere koyup otursun', P('tapinak', 'yaprak', 'savasci', 'Ren kılıcını taşın üstüne bıraktı ve oturdu. Güneş alçaldı, gölgeler uzadı. Sonunda usta da oturdu. Yol açıldı.', ['savasci', 'Seni nasıl yenerim?'], ['ren', 'Savaşmayanı yenemezsin.'])],
        ['Kılıcını bir parmak sıyırsın', kilicli(P('tapinak', 'yaprak', 'savasci', 'Çelik güneşi tek bir çizgi gibi yakaladı. Usta gözlerini kıstı, uzun uzun baktı, sonra başını eğip yana çekildi.', ['savasci', 'Böyle durana el kalkmaz.'], ['ren', 'Konuşmadan anlaştık.']))]] },
    { ad: 'Kar Geçidi', ...P('kar', 'kar', '', 'Geçidi kar fırtınası yuttu. Haku titriyor, gece hızla iniyordu. Uzakta ya bir ışık vardı ya da gözleri onu aldatıyordu.', ['at', 'Brrr… hıh.']), soru: 'Geceyi nasıl geçirsinler?',
      sec: [['Kaya kovuğuna sığınsınlar', P('kar', 'kar', '', 'Ren pelerinini atın sırtına örttü; kovukta yan yana, nefes nefese beklediler. Sabah güneşi ikisini de sağ buldu.', ['ren', 'Sıcaklık paylaşılınca büyür.'])],
        ['Uzaktaki ışığa yürüsünler', P('koy', 'kar', 'cayci', 'Her adım bir savaştı. Titreyen ışık bir dağ kulübesiydi; kapı vurulmadan açıldı, içeride sıcak çorba vardı.', ['cayci', 'Kapım karda kapanmaz.'], ['ren', 'Atım da teşekkür ediyor.'])]] },
    { ad: 'Pusu', ...P('bambu', 'sis', 'yolcular', 'Bambular bir anda sustu. Üç gölge yolu kesti; ellerinde sopalar, gözlerinde açlık vardı.', ['yolcular', 'Heybeyi bırak!']), soru: 'Ren ne yapsın?',
      sec: [['Pirincini paylaşsın', P('bambu', 'atesbocegi', 'yolcular', 'Ren ateş yaktı, pirinci pişirdi, herkese bir kâse uzattı. Sopalar birer birer ateşe odun oldu.', ['ren', 'Aç karın kavga arar; tok karın dost.'])],
        ['Çeliğin parıltısını göstersin', kilicli(P('gece', 'sis', 'yolcular', 'Başparmağıyla kabzayı itti. Ay ışığı çelikte bir an parladı. Kimse nefes bile almadı; kılıç sessizce kınına döndü.', ['yolcular', 'Biz… sadece geçiyorduk!'], ['ren', 'Ben de.']))]] },
    { ad: 'Taşkın Dere', ...P('gol', 'yagmur', 'geyik', 'Dere kabarmış, küçücük bir geyik yavrusu karşıda tek başına kalmıştı. Su her an biraz daha yükseliyordu.', ['geyik', 'Miii…']), soru: 'Yavru için ne yapsın?',
      sec: [['Halat bağlayıp suya girsin', P('gol', 'yagmur', 'geyik', 'Halatı ulu bir çınara bağladı ve buz gibi suya daldı. Yavruyu göğsünde taşıdı. Ormanın kıyısında annesi bekliyordu.', ['ren', 'Bak, annen orada.'])],
        ['Sular çekilene dek eşlik etsin', P('gol', 'atesbocegi', 'geyik', 'Karşı kıyıya ninni gibi bir ıslık çaldı, gece boyunca susmadı. Sular çekilince yavru kendi geçti ve burnunu Haku’ya sürttü.', ['at', 'Hıhıhı!'], ['ren', 'Sabır da bir köprüdür.'])]] },
    { ad: 'İki Yol', ...P('daglar', 'yaprak', '', 'Yol ikiye ayrıldı. Biri yepyeni bir tabelayla parlıyor, öbürü yosun tutmuş taşların arasında kayboluyordu.', ['at', 'Hıh?']), soru: 'Hangi yoldan gitsin?',
      sec: [['Yosunlu eski yoldan', P('daglar', 'yaprak', 'ihtiyar', 'Eski yol uzundu ama her dönemeçte bir çeşme, her tepede bir dinlenme taşı vardı. Yorulmadan vardılar.', ['ihtiyar', 'Bu yolda acele eden olmaz.'], ['ren', 'Ne güzel.'])],
        ['Yeni tabelanın yolundan', P('koy', 'sis', 'tilki', 'Yeni yol onları dolandırıp aynı çatala getirdi. Tabelayı boyayan tilki gülmekten yerlere yuvarlandı.', ['tilki', 'Hih hih hih!'], ['ren', 'Güzel boyamışsın. Şimdi doğrusunu yaz.'])]] },
    { ad: 'Gece Gölgesi', ...P('gece', 'atesbocegi', '', 'Gece yarısı bambular inledi. Kocaman, boynuzlu bir gölge üstlerine doğru büyüdü. Haku şaha kalktı!', ['at', 'Hiiiiih!']), soru: 'Ren ne yapsın?',
      sec: [['Feneri kaldırıp baksın', P('bambu', 'atesbocegi', 'kirpi', 'Fener yükseldi, gölge küçüldü, küçüldü… Kuru bir dala takılmış küçücük bir kirpiydi.', ['kirpi', 'Pıt pıt.'], ['ren', 'Korku karanlıkta büyür.'])],
        ['Alnını Haku’nun alnına dayasın', P('gece', 'atesbocegi', '', 'Gözlerini kapadı, alnını atın alnına dayadı. İkisi birlikte nefes aldı. Gölge, rüzgârda dans eden bambulardan ibaretti.', ['ren', 'Önce kendi nefesini duy.'])]] },
  ];
  const SOZLER = [
    'Acele eden yolu kaçırır; sakin yürüyen yolu bulur.', 'En keskin kılıç, kınında kalandır.', 'Paylaşılan pirinç iki karnı da doyurur.',
    'Sis dağılmaz diye korkma; güneş her sabah yeniden dener.', 'Atını dinleyen, kendini de dinler.', 'Verilen söz, yolun yarısıdır.',
    'Kırılan şey, yeni bir biçim bekler.', 'Küçük bir fener, koca bir denizi uyandırır.', 'Yenmek kolaydır; yenmeden dost olmak ustalıktır.',
    'Yorgun yolcuya bir fincan çay, bir dağ kadar güç verir.', 'Korkunun gölgesi kendisinden büyüktür.', 'Beklemek de bir adımdır.',
    'İyilik, geldiği yolu unutmaz.', 'Bugünün kiraz çiçeği, yarının hatırasıdır.',
  ];

  let sonHikaye = '';
  /* yeni hikâye: bir hedef (istenirse listeden seçilen), ona uyan bir karşılaşma ve bir zor an; zor anın sonucu seçime göre eklenir */
  function uret(secilen) {
    let h, k, z, kimlik;
    do {
      h = secilen || birini(HEDEFLER);
      k = birini(KARSILASMALAR.filter((x) => x.d !== h.varis.d));
      z = birini(ZORLUKLAR.filter((x) => x.d !== k.d && x.s !== k.s));
      kimlik = `${h.ad}|${z.ad}`;
    } while (kimlik === sonHikaye);
    sonHikaye = kimlik;
    return { ad: `${h.ad}: ${z.ad}`, perdeler: [{ ...h.cikis, m: 'yol' }, { ...k, m: k.m || 'huzur' }, { ...z, m: 'gerilim' }], varis: { ...h.varis, m: 'huzur', varis: true }, soz: birini(SOZLER) };
  }
  const hikayeMetni = (h) => [h.ad, ...h.perdeler.map((p) => [p.secim ? `(Seçim: ${p.secim})` : '', p.a, ...p.b.map(([kim, m]) => `— ${KIM[kim] || kim}: ${m}`)].filter(Boolean).join('\n')), `Yolun sözü: ${h.soz}`].join('\n\n');

  /* ====================================================================== SES: motoru aç, kapat, sahneye uydur */
  let AC = null, motor = null, saat = 0;
  const sesOturumu = (calar) => { try { if (navigator.audioSession) navigator.audioSession.type = calar ? 'playback' : 'auto'; } catch { /* desteklenmiyor */ } };
  function sesAc() {
    if (!D || (D.ev && !EV.ses) || !(sesAcik() || anlatAcik()) || !window.AnahtarSamuraySes) return;
    try {
      if (!AC) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return;
        AC = new C();
        motor = window.AnahtarSamuraySes.kur(AC, sesAcik());
        saat = setInterval(() => { if (motor && AC && AC.state === 'running') motor.planla(); }, 90);
        sesDurumu();
      }
      if (AC.state === 'suspended') AC.resume().catch(() => {});
    } catch { sesKapat(); }
  }
  function sesKapat() {
    clearInterval(saat);
    motor = null;
    if (AC) { const x = AC; AC = null; x.close().catch(() => {}); }
  }
  /* ezgi ve doğa sesleri o anki sahneye göre */
  function sesDurumu() {
    if (!motor || !D || !D.sahne) return;
    motor.muzik(D.bitti ? 'son' : D.mod);
    motor.ortam(D.bitti ? 'daglar' : D.sahne, D.bitti ? 'yaprak' : D.hava);
    motor.planla();
  }
  const cal = (ad) => { if (motor) motor.efekt(ad); };

  /* ====================================================================== ANLATICI */
  const HAYVAN = new Set(['at', 'tilki', 'turna', 'geyik', 'kirpi']); // bunların sesi kayıtta yoktur
  const KAYIT = () => window.AnahtarSamurayKayit || null;
  /* perdenin kaydı: { dosya, anlatim: [baş, son], balonlar: her balonun satırı (hayvanda boş) } */
  function perdeKaydi(p) {
    const k = KAYIT() && KAYIT().perde[p.a];
    if (!k) return null;
    const [dosya, ...satirlar] = k;
    let i = 1;
    const balonlar = p.b.map(([kim]) => (HAYVAN.has(kim) ? null : satirlar[i++] || null));
    return i === satirlar.length ? { dosya, anlatim: satirlar[0], balonlar } : null;
  }
  const guc = (dosya) => (KAYIT() && KAYIT().guc[dosya]) || 2;
  /* hikâyenin bütün sesleri baştan indirilmeye başlar; sırası gelen satır beklemez */
  function hazirlik() {
    if (!motor || !D) return;
    const dosyalar = new Set(['e-davul', 'e-can', 'e-kisne', 'e-pofur', 'e-nal', 'e-kilic', 'e-gok']);
    if (anlatAcik() && KAYIT()) {
      const perdeler = [...D.perdeler, ...(D.varis ? [D.varis] : [])];
      for (const p of [...perdeler, ...perdeler.flatMap((x) => (x.sec ? x.sec.map(([, sonuc]) => sonuc) : []))]) {
        const k = perdeKaydi(p);
        if (k) dosyalar.add(k.dosya);
      }
      const s = KAYIT().soz[D.soz];
      if (s) dosyalar.add(s[0]);
    }
    motor.hazirla([...dosyalar]);
  }
  function cihazlaOku(metin) {
    const S = window.AnahtarSeslendir, m = motor;
    if (!S || (D && D.ev && !EV.ses)) return; // ana ekranda ses kapalıyken okunmaz
    if (m) m.anlatim(true);
    if (S.oku(metin, { hiz: 0.93, bitti: () => { if (m === motor && m) m.anlatim(false); } })) return;
    if (m) m.anlatim(false);
    api.bildir('Bu cihazda Türkçe okuma sesi bulunamadı; yazı ekranda.', 5000);
  }
  function sustur() {
    if (window.AnahtarSeslendir) window.AnahtarSeslendir.dur();
    if (motor) { motor.anlatim(false); motor.sus(); }
  }
  /* yazının sırası gelince kayıttaki satırı söyletir; yazı sesin hızına uyar */
  function soylet(is) {
    if (!is.satir || !anlatAcik() || !motor) return;
    const durum = motor.durumu(D.kayit.dosya);
    if (durum === 'yok') { if (!D.yedek) { D.yedek = true; cihazlaOku(perdeMetni(D.perdeler[D.i])); } return; }
    const s = durum === 'hazir' && motor.anlat(D.kayit.dosya, is.satir, guc(D.kayit.dosya));
    if (!s) return;
    is.bitis = s.bitis;
    is.hiz = is.metin.length / Math.max(0.6, s.sure * 0.9);
  }
  /* zor anın sorusu ve seçenekleri */
  function soruyuSoyle(p) {
    if (!anlatAcik() || !D.kayit) return; // kaydı olmayan perdede cihaz sesi soruyu zaten okur
    const k = KAYIT() && KAYIT().soru[p.a];
    if (!k || !motor || motor.durumu(k[0]) !== 'hazir') { if (!D.yedek) cihazlaOku(`${p.soru} ${p.sec.map(([e]) => e).join('. Ya da ')}.`); return; }
    motor.anlat(k[0], k[1], guc(k[0]), 0.4);
  }
  /* yolun sözü: son çandan sonra */
  function sozuSoyle(deneme = 0) {
    if (!D || !D.bitti || !anlatAcik()) return;
    const k = KAYIT() && KAYIT().soz[D.soz], durum = k && motor ? motor.durumu(k[0]) : 'yok';
    if (durum === 'hazir') { motor.anlat(k[0], k[1], guc(k[0]), 1.1); return; }
    if (durum === 'yukleniyor' && deneme < 15) { const bu = D; setTimeout(() => { if (D === bu) sozuSoyle(deneme + 1); }, 300); return; }
    cihazlaOku(`Yolun sözü: ${D.soz}`);
  }

  /* ====================================================================== ÇİZİM */
  const GOK = {
    daglar: ['#7f8ba2', '#ece2d4'], bambu: ['#79948a', '#e2e8d6'], kopru: ['#7c8794', '#d9dcd9'], koy: ['#847f9e', '#efd0b6'],
    tapinak: ['#9d889b', '#f5ddd2'], sahil: ['#6f89a4', '#e9ded0'], kar: ['#9aa9bd', '#eef2f5'], cayevi: ['#5b5675', '#dfb498'],
    gece: ['#0b0f26', '#3b4372'], gol: ['#7f95a9', '#e0e7e9'],
  };
  function elips(c, x, y, rx, ry, dolgu, cizgi, kalin = 1.4, don = 0) {
    c.beginPath(); c.ellipse(x, y, rx, ry, don, 0, Math.PI * 2);
    if (dolgu) { c.fillStyle = dolgu; c.fill(); }
    if (cizgi) { c.strokeStyle = cizgi; c.lineWidth = kalin; c.stroke(); }
  }
  function cokgen(c, n, dolgu, cizgi, kalin = 1.4) {
    c.beginPath(); n.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
    if (dolgu) { c.fillStyle = dolgu; c.fill(); }
    if (cizgi) { c.strokeStyle = cizgi; c.lineWidth = kalin; c.lineJoin = 'round'; c.stroke(); }
  }
  function hat(c, n, renk, kalin) {
    c.beginPath(); n.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.strokeStyle = renk; c.lineWidth = kalin; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  }
  /* sıra dağlar: kaydıkça tekrar etmeyen tepeler */
  function sirt(c, W, taban, kay, aralik, yuk, renk, tuz) {
    const ilk = Math.floor(kay / aralik) - 1;
    c.beginPath(); c.moveTo(-aralik, taban + 2);
    for (let i = ilk; i * aralik - kay < W + aralik; i++) {
      const x = i * aralik - kay;
      c.quadraticCurveTo(x + aralik * 0.18, taban - yuk * 0.16, x + aralik * 0.5, taban - yuk * (0.5 + tohum(i + tuz) * 0.5));
      c.quadraticCurveTo(x + aralik * 0.74, taban - yuk * 0.3, x + aralik, taban - yuk * tohum(i * 3 + tuz) * 0.28);
    }
    c.lineTo(W + aralik, taban + 2); c.closePath();
    c.fillStyle = renk; c.fill();
  }
  function sisBandi(c, W, y, kalin, t, guc) {
    for (let i = 0; i < 3; i++) {
      const x = ((i * 190 + t * (7 + i * 3)) % (W + 280)) - 140;
      const g = c.createRadialGradient(x, y + i * 7, 4, x, y + i * 7, 135);
      g.addColorStop(0, `rgba(238,238,236,${guc})`); g.addColorStop(1, 'rgba(238,238,236,0)');
      c.save(); c.translate(x, y + i * 7); c.scale(1, kalin / 135); c.translate(-x, -(y + i * 7));
      c.fillStyle = g; c.fillRect(x - 140, y + i * 7 - 140, 280, 280); c.restore();
    }
  }
  function tekrarla(W, kay, aralik, f) {
    const ilk = Math.floor(kay / aralik) - 1;
    for (let i = ilk; i * aralik - kay < W + aralik; i++) f(i * aralik - kay, i);
  }
  function cam(c, x, y, s, kar) {
    hat(c, [[x, y], [x, y - 14 * s]], '#4b3d33', 3 * s);
    for (let i = 0; i < 3; i++) {
      const ust = y - (22 + i * 13) * s, en = (19 - i * 4.4) * s;
      cokgen(c, [[x - en, ust + 14 * s], [x, ust - 8 * s], [x + en, ust + 14 * s]], '#3f5249');
      if (kar) cokgen(c, [[x - en * 0.5, ust + 3 * s], [x, ust - 8 * s], [x + en * 0.5, ust + 3 * s]], '#eef3f7');
    }
  }
  function bambu(c, x, yer, boy, i) {
    const egim = (tohum(i) - 0.5) * 14;
    hat(c, [[x, yer], [x + egim, yer - boy]], i % 2 ? '#6c8963' : '#85a076', 4.5);
    for (let y = 26; y < boy; y += 31) { const px = x + egim * (y / boy); hat(c, [[px - 3.5, yer - y], [px + 3.5, yer - y]], '#4a6644', 1.4); }
    for (let k = 0; k < 4; k++) {
      const y = yer - boy * (0.55 + k * 0.13), px = x + egim * ((yer - y) / boy), yon = (k + i) % 2 ? 1 : -1;
      elips(c, px + yon * 11, y - 3, 11, 2.6, '#6a8b5e', null, 0, yon * 0.38);
    }
  }
  function ev(c, x, yer, s, isik) {
    cokgen(c, [[x - 30 * s, yer], [x - 30 * s, yer - 34 * s], [x + 30 * s, yer - 34 * s], [x + 30 * s, yer]], '#c7b8a2', '#665849');
    c.beginPath(); c.moveTo(x - 46 * s, yer - 31 * s); c.quadraticCurveTo(x - 26 * s, yer - 38 * s, x - 18 * s, yer - 58 * s);
    c.lineTo(x + 18 * s, yer - 58 * s); c.quadraticCurveTo(x + 26 * s, yer - 38 * s, x + 46 * s, yer - 31 * s); c.closePath();
    c.fillStyle = '#3b3945'; c.fill();
    cokgen(c, [[x - 9 * s, yer], [x - 9 * s, yer - 22 * s], [x + 9 * s, yer - 22 * s], [x + 9 * s, yer]], isik ? '#ffd68a' : '#8f7f6d', '#5d5044', 1);
    hat(c, [[x, yer - 22 * s], [x, yer]], '#5d5044', 1);
  }
  function fener(c, x, y, t, i) {
    const s = Math.sin(t * 1.6 + i) * 1.6;
    const g = c.createRadialGradient(x + s, y, 1, x + s, y, 24);
    g.addColorStop(0, 'rgba(255,190,104,.6)'); g.addColorStop(1, 'rgba(255,196,110,0)');
    c.fillStyle = g; c.fillRect(x - 26, y - 26, 52, 52);
    hat(c, [[x, y - 14], [x + s, y - 6]], '#4a3b30', 1);
    elips(c, x + s, y, 5.5, 7, '#c4493c', '#6e2a22', 1);
  }
  function torii(c, x, yer, s, soluk) {
    const r = soluk ? 'rgba(160,60,48,.72)' : '#a43b34';
    hat(c, [[x - 24 * s, yer], [x - 21 * s, yer - 70 * s]], r, 6 * s);
    hat(c, [[x + 24 * s, yer], [x + 21 * s, yer - 70 * s]], r, 6 * s);
    hat(c, [[x - 28 * s, yer - 56 * s], [x + 28 * s, yer - 56 * s]], r, 4 * s);
    c.beginPath(); c.moveTo(x - 38 * s, yer - 76 * s); c.quadraticCurveTo(x, yer - 67 * s, x + 38 * s, yer - 76 * s);
    c.strokeStyle = r; c.lineWidth = 6.5 * s; c.lineCap = 'round'; c.stroke();
  }
  function pagoda(c, x, yer) {
    for (let k = 0; k < 4; k++) {
      const y = yer - k * 22, en = 30 - k * 5;
      c.fillStyle = 'rgba(68,60,86,.66)';
      c.fillRect(x - en * 0.45, y - 18, en * 0.9, 18);
      cokgen(c, [[x - en - 5, y - 15], [x - en * 0.5, y - 24], [x + en * 0.5, y - 24], [x + en + 5, y - 15]], 'rgba(52,46,70,.82)');
    }
    hat(c, [[x, yer - 90], [x, yer - 108]], 'rgba(52,46,70,.82)', 2);
  }
  function su(c, W, y, yuk, t, renk) {
    c.fillStyle = renk; c.fillRect(0, y, W, yuk);
    for (let k = 0; k < 4; k++) {
      for (let x = ((t * (9 + k * 4) + k * 37) % 62) - 62; x < W; x += 62) hat(c, [[x, y + 6 + k * (yuk / 4.4)], [x + 20, y + 4.5 + k * (yuk / 4.4)]], 'rgba(255,255,255,.52)', 1.3);
    }
  }
  function sahneCiz(c, W, H, yer, s, kay, t) {
    const gok = GOK[s] || GOK.daglar, gece = s === 'gece';
    const zemin = c.createLinearGradient(0, 0, 0, yer);
    zemin.addColorStop(0, gok[0]); zemin.addColorStop(1, gok[1]);
    c.fillStyle = zemin; c.fillRect(0, 0, W, H);
    const ax = W * 0.77, ay = Math.max(44, yer * 0.26);
    const hale = c.createRadialGradient(ax, ay, 6, ax, ay, 70);
    hale.addColorStop(0, gece ? 'rgba(246,241,214,.5)' : 'rgba(255,244,224,.8)'); hale.addColorStop(1, 'rgba(255,246,230,0)');
    c.fillStyle = hale; c.fillRect(ax - 72, ay - 72, 144, 144);
    elips(c, ax, ay, 20, 20, gece ? '#f4efd6' : '#fff4e2');
    if (gece) for (let i = 0; i < 46; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + 0.45 * Math.abs(Math.sin(t * 0.8 + i))})`; c.fillRect(tohum(i) * W, tohum(i + 50) * yer * 0.62, 1.4, 1.4); }
    sirt(c, W, yer - 30, kay * 0.1, 160, Math.min(150, yer * 0.62), gece ? '#272d54' : s === 'kar' ? '#bcc6d5' : 'rgba(104,112,134,.55)', 3);
    sisBandi(c, W, yer - 66, 30, t, gece ? 0.16 : 0.62);
    sirt(c, W, yer - 8, kay * 0.22, 128, Math.min(96, yer * 0.42), gece ? '#1d2342' : s === 'kar' ? '#d2dbe6' : 'rgba(76,88,98,.7)', 11);
    sisBandi(c, W, yer - 26, 22, t * 1.35 + 60, gece ? 0.12 : 0.55);
    const k = kay * 0.62;
    if (s === 'daglar') tekrarla(W, k, 118, (x, i) => { cam(c, x + tohum(i) * 50, yer - 1, 0.7 + tohum(i + 4) * 0.55, false); });
    else if (s === 'kar') tekrarla(W, k, 104, (x, i) => { cam(c, x + tohum(i) * 46, yer - 1, 0.68 + tohum(i + 4) * 0.6, true); });
    else if (s === 'bambu') tekrarla(W, k, 34, (x, i) => bambu(c, x + tohum(i) * 16, yer + 2, yer * (0.62 + tohum(i + 2) * 0.36), i));
    else if (s === 'koy') tekrarla(W, k, 132, (x, i) => { ev(c, x + 40, yer, 0.9 + tohum(i) * 0.28, true); fener(c, x + 98, yer - 40, t, i); });
    else if (s === 'tapinak') { tekrarla(W, k * 0.5, 250, (x) => pagoda(c, x + 70, yer - 4)); tekrarla(W, k, 230, (x) => torii(c, x + 180, yer, 1.15, false)); }
    else if (s === 'sahil') { su(c, W, yer - 40, 40, t, 'rgba(82,116,142,.85)'); tekrarla(W, k * 0.4, 300, (x) => torii(c, x + 74, yer - 20, 0.62, true)); }
    else if (s === 'gol') { su(c, W, yer - 28, 28, t * 0.6, 'rgba(118,146,164,.82)'); tekrarla(W, k, 23, (x, i) => { if (tohum(i) < 0.55) return; const b = 14 + tohum(i + 8) * 26; hat(c, [[x, yer + 1], [x + (tohum(i + 1) - 0.5) * 9, yer - b]], '#6f7254', 1.5); elips(c, x + (tohum(i + 1) - 0.5) * 9, yer - b, 1.8, 5, '#85653f'); }); }
    else if (s === 'kopru') {
      su(c, W, yer - 22, 22, t * 1.6, 'rgba(96,122,142,.9)');
      tekrarla(W, k, 270, (x) => {
        c.beginPath(); c.moveTo(x + 20, yer - 4); c.quadraticCurveTo(x + 110, yer - 66, x + 200, yer - 4); c.strokeStyle = '#73533a'; c.lineWidth = 6; c.stroke();
        for (let n = 1; n < 8; n++) { const q = n / 8, px = x + 20 + 180 * q, py = yer - 4 - 124 * q * (1 - q); hat(c, [[px, py], [px, py - 14]], '#73533a', 2.4); }
        c.beginPath(); c.moveTo(x + 20, yer - 18); c.quadraticCurveTo(x + 110, yer - 80, x + 200, yer - 18); c.strokeStyle = '#866446'; c.lineWidth = 2.6; c.stroke();
      });
    } else if (s === 'cayevi') {
      tekrarla(W, k, 320, (x) => {
        ev(c, x + 84, yer, 1.55, true);
        for (let n = 0; n < 4; n++) cokgen(c, [[x + 63 + n * 11, yer - 38], [x + 73 + n * 11, yer - 38], [x + 73 + n * 11, yer - 23 + Math.sin(t * 2 + n) * 1.2], [x + 63 + n * 11, yer - 23 + Math.sin(t * 2 + n) * 1.2]], '#2f4264');
        fener(c, x + 28, yer - 56, t, 1); fener(c, x + 140, yer - 56, t, 3); cam(c, x + 236, yer - 1, 0.9, false);
      });
    } else if (gece) tekrarla(W, k, 40, (x, i) => { if (tohum(i + 20) < 0.45) return; bambu(c, x + tohum(i) * 18, yer + 2, yer * (0.4 + tohum(i + 2) * 0.3), i); });
    /* zemin ve patika */
    c.fillStyle = s === 'kar' ? '#e9eef3' : gece ? '#1f2238' : '#878a7c';
    c.fillRect(0, yer, W, H - yer);
    c.fillStyle = s === 'kar' ? '#d5dde6' : gece ? '#303048' : '#b6ad9c';
    c.fillRect(0, yer + 5, W, 13);
    tekrarla(W, kay, 29, (x, i) => elips(c, x + tohum(i) * 20, yer + 8 + tohum(i + 6) * 8, 2.4, 1.1, s === 'kar' ? '#c3ccd8' : 'rgba(80,72,62,.32)'));
    tekrarla(W, kay, 21, (x, i) => { const y = yer + 25 + tohum(i + 11) * Math.max(6, H - yer - 28); hat(c, [[x, y], [x + 1.6, y - 5 - tohum(i) * 4]], s === 'kar' ? '#bfc9d6' : gece ? '#3d4260' : '#666d5b', 1.2); });
  }

  /* ---------------- Ren: geniş hasır şapkalı, uzun haorili samuray */
  const REN = Object.freeze({
    haori: '#272d52', haoriIc: '#6a6fa6', govde: '#3a4072', govdeKoyu: '#23274a', yaka: '#efe9db', yakaIc: '#b9453a', mon: '#e9e2d0',
    hakamaArka: '#17182a', hakama: '#282a46', pli: 'rgba(255,255,255,.1)', obi: '#922f2a', kin: '#140f1a', sargi: '#bb473b', kabza: '#1f1a25', desen: '#e2cf9c', tsuba: '#d6af58', celik: '#f2f8ff',
    ten: '#e4b993', tenKoyu: '#b48564', golge: 'rgba(22,14,26,.55)', sakal: 'rgba(70,44,40,.34)', goz: '#fff3d4', agiz: '#6e3a32', sac: '#151218', sapka: '#cfab6d', sapkaIsik: '#e6c98e', sapkaKoyu: '#86663a', hasir: 'rgba(80,58,28,.6)',
    atki: '#cd372e', atkiKoyu: '#8f221d', tabi: '#ded7c9', sandal: '#35291c', isik: 'rgba(255,226,176,.85)',
  });
  /* tek renk gölge görünüşü (gün batımı ve açılış) */
  const golgeRen = (renk, ek) => Object.freeze({ ...Object.fromEntries(Object.keys(REN).map((k) => [k, renk])), ...ek });
  const REN_AKSAM = golgeRen('#160f20', { golge: 'rgba(0,0,0,0)', sakal: 'rgba(0,0,0,0)', goz: '#ffd48a', atki: '#a8282f', atkiKoyu: '#6d1b22', obi: '#34131f', celik: '#ffe9c2', pli: 'rgba(255,186,122,.16)', hasir: 'rgba(255,176,104,.16)', isik: 'rgba(255,188,108,.98)' });
  const REN_GIRIS = golgeRen('#e8e0cf', { golge: 'rgba(0,0,0,0)', sakal: 'rgba(0,0,0,0)', goz: '#13101a', atki: '#c4362f', atkiKoyu: '#8f221d', pli: 'rgba(20,14,26,.2)', hasir: 'rgba(70,48,24,.35)', sapkaKoyu: '#c9bfa6', isik: 'rgba(255,255,255,0)' });

  function parilti(c, x, y, r, renk) {
    c.save(); c.globalAlpha = 0.96;
    const k = r * 0.15;
    cokgen(c, [[x - r, y], [x - k, y - k], [x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k]], renk);
    c.restore();
  }
  /* geniş pileli hakama paçası ve ayak */
  function bacak(c, p, kalca, ayakX, yukari, cok, renk, yon) {
    const dizX = (kalca + ayakX) / 2 + yon * (cok ? 5.5 : 1), dizY = -27 + cok * 0.7, dip = -5 + yukari;
    c.beginPath();
    c.moveTo(kalca - 7, -49 + cok);
    c.quadraticCurveTo(dizX - 10, dizY, ayakX - 9, dip);
    c.lineTo(ayakX + 8, dip);
    c.quadraticCurveTo(dizX + 8, dizY, kalca + 7, -47 + cok);
    c.closePath(); c.fillStyle = renk; c.fill();
    hat(c, [[kalca - 1, -45 + cok], [dizX - 2, dizY], [ayakX - 3, dip - 1]], p.pli, 1.2);
    hat(c, [[kalca + 4, -45 + cok], [dizX + 3, dizY], [ayakX + 3, dip - 1]], p.pli, 1.2);
    hat(c, [[ayakX - 3, dip + 2.4], [ayakX + 8, dip + 2.8]], p.tabi, 3.6);
    hat(c, [[ayakX - 4.5, dip + 4.4], [ayakX + 10, dip + 4.6]], p.sandal, 1.8);
  }
  /* geniş yenli kol */
  function kol(c, omuz, dirsek, bilek, renk, ten) {
    cokgen(c, [[omuz[0] - 4, omuz[1] - 1], [omuz[0] + 4.5, omuz[1] + 1], [dirsek[0] + 3.5, dirsek[1] + 2], [dirsek[0] - 4, dirsek[1] + 8], [dirsek[0] - 5.5, dirsek[1] - 2]], renk);
    hat(c, [dirsek, bilek], renk, 6);
    elips(c, bilek[0], bilek[1], 3, 3, ten);
  }
  /** o: { t, faz, yurur, konusur, poz: 'dur' | 'hazir' | 'kilic' | 'veda', ruzgar, p: palet } */
  function renCiz(c, x, yer, o) {
    const p = o.p || REN, t = o.t || 0, yurur = !!o.yurur, w = o.ruzgar || 1;
    const veda = o.poz === 'veda', cekik = !yurur && o.poz === 'kilic', hazir = !yurur && (o.poz === 'hazir' || cekik);
    const adim = yurur ? Math.sin(o.faz) : 0;
    const kalk = yurur ? Math.abs(Math.cos(o.faz)) * 1.7 : Math.sin(t * 1.7) * 0.45;
    const cok = hazir ? 5.5 : 0; // ağırlığını verir, hafif çöker
    const geri = yurur ? 4 : 0;
    const esinti = (hiz, genlik, kay = 0) => Math.sin(t * hiz + kay) * genlik * w;
    c.save();
    c.translate(x, yer - kalk);
    c.scale(1.1, 1.1);
    if (!veda) elips(c, 0, kalk + 1, 28, 4, 'rgba(14,12,24,.3)');
    /* atkı: rüzgârda iki kuyruk */
    for (const [renk, y0, boy, kay] of [[p.atkiKoyu, 4, 33, 1.9], [p.atki, 0, veda ? 52 : 43, 0]]) {
      c.beginPath(); c.moveTo(0, -80 + cok + y0);
      c.bezierCurveTo(-13, -87 + cok + y0 + esinti(5.2, 2.4, kay), -26, -75 + cok + y0 + esinti(5.2, 4.2, kay + 1.4), -boy - geri, -81 + cok + y0 + esinti(5.2, 6, kay + 2.6));
      c.lineTo(-boy + 3.5 - geri, -74.5 + cok + y0 + esinti(5.2, 6, kay + 3.1));
      c.bezierCurveTo(-26, -68.5 + cok + y0 + esinti(5.2, 3.4, kay + 1.8), -13, -78 + cok + y0 + esinti(5.2, 1.8, kay + 0.6), 1, -74.5 + cok + y0);
      c.closePath(); c.fillStyle = renk; c.fill();
    }
    /* haori eteği: arkada dalgalanır */
    const etek = esinti(3.6, 3.2) - geri - (hazir ? 4 : 0) - (veda ? 5 : 0);
    const uc = [-30 + etek, -21 + esinti(4.5, 2.2)], orta = [-20 + etek * 0.6, -23.5], ic = [-11 + etek * 0.4, -16 + esinti(5.1, 1.8, 2)];
    c.beginPath(); c.moveTo(-9, -76 + cok);
    c.bezierCurveTo(-20, -62 + cok, -19, -45 + cok, uc[0], uc[1]);
    c.quadraticCurveTo(orta[0], orta[1] - 3, ic[0], ic[1]);
    c.quadraticCurveTo(-5, -34 + cok, -1, -48 + cok);
    c.closePath(); c.fillStyle = p.haori; c.fill();
    hat(c, [uc, orta, ic], p.haoriIc, 1.5);
    /* kınlar: uzun katana ve kısa wakizashi */
    hat(c, [[7, -48 + cok], [-14, -37 + cok], [-38, -21.5 + cok]], p.kin, 4.4);
    hat(c, [[5, -43.5 + cok], [-26, -31 + cok]], p.kin, 3.4);
    hat(c, [[-5, -42.5 + cok], [-8.6, -40.5 + cok]], p.sargi, 5);
    /* bacaklar */
    const onX = yurur ? adim * 15 : hazir ? 19 : veda ? 13 : 11;
    const arkaX = yurur ? -adim * 15 : hazir ? -20 : veda ? -13 : -11;
    const onK = kalk - (yurur ? Math.max(0, Math.cos(o.faz)) * 6 : 0);
    const arkaK = kalk - (yurur ? Math.max(0, -Math.cos(o.faz)) * 6 : 0);
    bacak(c, p, -4, arkaX, arkaK, cok, p.hakamaArka, -1);
    bacak(c, p, 4, onX, onK, cok, p.hakama, 1);
    /* gövde: geniş omuzlu haori */
    c.beginPath();
    c.moveTo(-15, -73 + cok);
    c.quadraticCurveTo(-11, -82 + cok, 0, -81 + cok);
    c.quadraticCurveTo(12, -82 + cok, 16, -73.5 + cok);
    c.lineTo(10.5, -47 + cok); c.lineTo(-11, -47 + cok); c.closePath();
    if (p === REN) { const g = c.createLinearGradient(-15, 0, 16, 0); g.addColorStop(0, p.govdeKoyu); g.addColorStop(1, p.govde); c.fillStyle = g; } else c.fillStyle = p.govde;
    c.fill();
    hat(c, [[-5, -80 + cok], [3.5, -63 + cok], [11, -79.5 + cok]], p.yaka, 2.6);
    hat(c, [[-2.6, -79.5 + cok], [3.6, -67 + cok], [9, -79.5 + cok]], p.yakaIc, 1.4);
    hat(c, [[3.5, -63 + cok], [1, -49 + cok]], p.pli, 1.3);
    elips(c, -8, -70 + cok, 2.2, 2.2, null, p.mon, 0.9);
    /* kuşak ve sarkan uçları */
    cokgen(c, [[-11.5, -52 + cok], [11, -52 + cok], [10.5, -45.5 + cok], [-11.5, -45.5 + cok]], p.obi);
    hat(c, [[-9, -47 + cok], [-13 - geri * 0.5 + esinti(3.1, 1.5), -35 + cok]], p.obi, 2.6);
    hat(c, [[-7, -47 + cok], [-8 + esinti(3.4, 1.2, 1), -37 + cok]], p.obi, 2.2);
    /* arka kol: yuları tutar */
    kol(c, [-9, -74 + cok], [-20, -63 + cok], [-24.5, -51 + cok * 0.5], p.haori, p.ten);
    /* baş: şapkanın gölgesinde yalnız gözün parıltısı */
    const bx = 5.5, by = -88 + cok;
    hat(c, [[2, -80 + cok], [3.5, -85 + cok]], p.tenKoyu, 6);
    cokgen(c, [[bx - 6.5, by - 4], [bx + 6, by - 5], [bx + 8.8, by + 1.5], [bx + 7, by + 6.6], [bx + 1, by + 8.8], [bx - 4.5, by + 5.5], [bx - 7, by + 1]], p.ten);
    cokgen(c, [[bx - 2, by + 3.6], [bx + 7.6, by + 4.6], [bx + 6.4, by + 6.8], [bx + 1, by + 8.6], [bx - 3.6, by + 5.8]], p.sakal); // kirli sakal
    cokgen(c, [[bx - 8, by - 6], [bx + 9, by - 6], [bx + 9.4, by - 0.2], [bx - 7.6, by + 0.6]], p.golge);
    hat(c, [[bx + 3.8, by - 1], [bx + 6.8, by - 1.4]], p.goz, 1.1);
    if (o.konusur) elips(c, bx + 6, by + 3.8, 1.5, 0.4 + 1.7 * Math.abs(Math.sin(t * 17)), p === REN ? '#5e2323' : p.goz);
    else if (p === REN) hat(c, [[bx + 4.4, by + 3.7], [bx + 7.8, by + 3.3]], p.agiz, 1);
    /* arkaya savrulan perçemler */
    for (const [y0, boy, kay] of [[-1, 18, 0], [3, 12, 1.7]]) {
      c.beginPath(); c.moveTo(bx - 6, by + y0);
      c.quadraticCurveTo(bx - 13, by + y0 - 1 + esinti(4.2, 1.8, kay), bx - boy - geri, by + y0 + 5 + esinti(4.2, 3.2, kay + 1));
      c.strokeStyle = p.sac; c.lineWidth = 3; c.lineCap = 'round'; c.stroke();
    }
    /* geniş hasır şapka */
    const egik = hazir ? 2 : 0;
    c.beginPath();
    c.moveTo(-23, -90.5 + cok);
    c.quadraticCurveTo(-6, -96 + cok, 4.5, -113 + cok);
    c.quadraticCurveTo(17, -98 + cok, 37, -90 + cok + egik);
    c.quadraticCurveTo(7, -97 + cok, -23, -90.5 + cok);
    c.closePath();
    if (p === REN) { const g = c.createLinearGradient(-12, -111, 26, -88); g.addColorStop(0, p.sapkaIsik); g.addColorStop(1, p.sapkaKoyu); c.fillStyle = g; } else c.fillStyle = p.sapka;
    c.fill(); c.strokeStyle = p.sapkaKoyu; c.lineWidth = 1.1; c.stroke();
    for (const [px, py] of [[-14, -92.2], [-5, -94.2], [6, -95.4], [17, -94.4], [27, -92.4]]) hat(c, [[4.8, -111.6 + cok], [px, py + cok]], p.hasir, 0.8);
    hat(c, [[-3, -93.6 + cok], [4.6, -80 + cok]], p.hasir, 0.9);
    /* kabza ve ön el: eli her an kılıcında */
    const cekis = cekik ? 9 : 0, kx = 7.5, ky = -49 + cok, ux = 0.87, uy = -0.5;
    const gx = kx + ux * cekis, gy = ky + uy * cekis;
    if (cekis) hat(c, [[kx, ky], [gx, gy]], p.celik, 2.8);
    hat(c, [[gx, gy], [gx + ux * 17, gy + uy * 17]], p.kabza, 4.6);
    for (let i = 1; i < 5; i++) elips(c, gx + ux * i * 3.4, gy + uy * i * 3.4, 0.9, 0.9, p.desen);
    hat(c, [[gx - uy * 3.6, gy + ux * 3.6], [gx + uy * 3.6, gy - ux * 3.6]], p.tsuba, 2.4);
    kol(c, [9, -73 + cok], [18, -61 + cok], [gx + ux * 6.8, gy + uy * 6.8 - 0.6], p.govde, p.ten);
    if (cekis) parilti(c, kx + ux * 4.5, ky + uy * 4.5, 4 + Math.abs(Math.sin(t * 3.1)) * 6, p.celik);
    /* kenar ışığı: karşı ışıkta duruşu belli eder */
    c.beginPath(); c.moveTo(4.5, -113 + cok); c.quadraticCurveTo(17, -98 + cok, 37, -90 + cok + egik);
    c.strokeStyle = p.isik; c.lineWidth = 1.1; c.stroke();
    if (p === REN_AKSAM) { // gün batımında güneş vuran kenarlar
      hat(c, [[15.5, -73 + cok], [11, -50 + cok]], p.isik, 1);
      hat(c, [[(onX + 4) / 2 + 9, -27 + cok * 0.7], [onX + 8, -6 + onK]], p.isik, 0.9);
    }
    c.restore();
  }
  /* ---------------- Haku: beyaz at */
  function at(c, x, yer, faz, yurur, t, konusur, saha) {
    const kalk = yurur ? Math.abs(Math.sin(faz)) * 1.5 : 0, bas = yurur ? Math.sin(faz * 2) * 1.6 : Math.sin(t * 1.5) * 1.2, s = 1.07;
    c.save(); c.translate(x, yer - kalk); c.scale(s, s);
    elips(c, 6, kalk + 1, 42, 4.4, 'rgba(20,18,30,.22)');
    if (saha) { c.translate(-18, -4); c.rotate(-0.3); }
    const bacak_ = (bx, kayma, onde) => {
      const f = faz + kayma, ax = yurur ? Math.sin(f) * 9 : 0, ay = yurur ? -Math.max(0, Math.cos(f)) * 5 : 0;
      const n = [[bx, -38], [bx + ax * 0.45 + (bx > 0 ? 1 : -3), -20 + ay * 0.6], [bx + ax, -3 + ay + kalk]];
      hat(c, n, '#8a857e', 7.4); hat(c, n, onde ? '#f8f5ef' : '#dcd7cf', 5);
      hat(c, [[n[2][0] - 2.4, n[2][1] + 1.4], [n[2][0] + 3.6, n[2][1] + 1.4]], '#4f4a45', 3.6);
    };
    bacak_(-14, Math.PI, false); bacak_(23, 0, false);
    /* kuyruk */
    for (let i = 0; i < 5; i++) {
      c.beginPath(); c.moveTo(-28, -54 + i); c.bezierCurveTo(-46 - i * 2, -57 + i * 4, -37 - i * 3 + Math.sin(t * 2.4 + i) * 5, -32 + i * 4, -52 - i * 2 + Math.sin(t * 2 + i) * 7, -18 + i * 4);
      c.strokeStyle = i % 2 ? '#ebe7df' : '#cdc7bc'; c.lineWidth = 3; c.lineCap = 'round'; c.stroke();
    }
    /* boyun, gövde */
    cokgen(c, [[13, -61], [33, -84 + bas], [47, -76 + bas], [32, -40]], '#f8f5ef', '#8a857e');
    elips(c, 0, -48, 31, 17.5, '#f9f7f2', '#8a857e', 1.4);
    cokgen(c, [[16, -60], [31, -75 + bas], [35, -60], [26, -45], [14, -47]], '#f9f7f2');
    bacak_(-20, 0, true); bacak_(16, Math.PI, true);
    /* baş */
    c.save(); c.translate(46, -79 + bas); c.rotate(0.52);
    elips(c, 3, 0, 15, 8, '#fbf9f5', '#8a857e', 1.4);
    elips(c, 14, 1.4, 5.4, 5.6, '#e7dfd5');
    elips(c, 15.6, 0, 1, 1.2, '#675b52');
    if (konusur) hat(c, [[9, 5], [17, 7.4 + Math.abs(Math.sin(t * 15)) * 2]], '#675b52', 1.5); else hat(c, [[10, 5], [17, 4.8]], '#867c74', 1);
    c.restore();
    cokgen(c, [[36, -87 + bas], [38, -100 + bas], [44, -87 + bas]], '#f4f1ea', '#8a857e', 1.2);
    cokgen(c, [[42, -86 + bas], [47, -97 + bas], [49, -84 + bas]], '#fbf9f5', '#8a857e', 1.2);
    elips(c, 46.4, -81.5 + bas, 1.5, 1.7, '#1e1a18');
    /* yele */
    for (let i = 0; i < 7; i++) {
      const q = i / 6, mx = 38 - 23 * q, my = -88 + 29 * q + bas * (1 - q);
      c.beginPath(); c.moveTo(mx, my); c.quadraticCurveTo(mx - 11, my + Math.sin(t * 3 + i) * 3, mx - 15 - Math.sin(t * 2 + i) * 3, my + 12);
      c.strokeStyle = i % 2 ? '#dbd5cb' : '#c3bcb0'; c.lineWidth = 3.1; c.lineCap = 'round'; c.stroke();
    }
    /* yular ve eyer örtüsü */
    cokgen(c, [[-13, -64], [11, -65], [9, -47], [-11, -47]], '#8f433d', '#592927', 1);
    hat(c, [[-11, -53], [9, -53]], '#dcba74', 1.6);
    hat(c, [[44, -88 + bas], [52, -72 + bas]], '#774632', 1.5);
    c.restore();
    return [x + 56 * s, yer - kalk + (-71 + bas) * s]; // dizginin bağlandığı yer
  }
  function dizgin(c, a, b, gergin) {
    c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + (gergin ? 4 : 14), b[0], b[1]);
    c.strokeStyle = '#774632'; c.lineWidth = 1.5; c.stroke();
  }
  /* ---------------- yolda rastlananlar (sola, Ren’e dönük) */
  const GIYSI = {
    kesis: { r: '#b8703a', kafa: 'kel', asa: true }, ihtiyar: { r: '#756250', kafa: 'ak', asa: true, egik: 8, yuk: true }, cocuk: { r: '#bd4c45', kafa: 'tuy', olcek: 0.68 },
    balikci: { r: '#43708f', kafa: 'topuz', sapka: true, sepet: true }, cayci: { r: '#b96f84', kafa: 'topuz', tepsi: true }, savasci: { r: '#72303a', kafa: 'bant', sopa: true },
    yolcu: { r: '#5f5d4a', kafa: 'duz', sopa: true },
  };
  function kisi(c, x, yer, tur, t, konusur) {
    const g = GIYSI[tur] || GIYSI.yolcu, eg = g.egik || 0, nf = Math.sin(t * 2.1 + x) * 0.6;
    c.save(); c.translate(x, yer); c.scale((g.olcek || 1) * 1.06, (g.olcek || 1) * 1.06);
    elips(c, 0, 1, 15, 3, 'rgba(20,18,30,.2)');
    hat(c, [[-2, -34], [-6, -2]], '#2f2d39', 6); hat(c, [[3, -34], [6, -2]], '#403d4b', 6);
    if (g.yuk) { for (let i = 0; i < 4; i++) hat(c, [[2, -66 + i * 6], [19, -62 + i * 6]], i % 2 ? '#7d5a3c' : '#936c49', 5); }
    cokgen(c, [[-eg - 8, -64], [-eg + 9, -64], [10, -30], [-11, -30]], g.r, 'rgba(30,24,36,.35)', 1);
    cokgen(c, [[-eg * 0.4 - 10, -44], [-eg * 0.4 + 9, -44], [9.5, -39], [-10, -39]], 'rgba(30,26,40,.62)');
    const kx = -eg - 3, ky = -74 + nf;
    elips(c, kx, ky, 8.4, 8.6, '#e6bf9a', '#3a2f2a', 1);
    elips(c, kx - 4.4, ky - 0.6, 1, 1.1, '#1c1a20');
    if (konusur) elips(c, kx - 4.6, ky + 4.4, 1.7, 2 * Math.abs(Math.sin(t * 16)) + 0.4, '#6d2b2b'); else hat(c, [[kx - 6.2, ky + 4.4], [kx - 2.6, ky + 4.6]], '#7a3f36', 1);
    if (g.kafa === 'topuz') { c.beginPath(); c.arc(kx + 1, ky - 1.5, 9, Math.PI * 1.02, Math.PI * 2.12); c.fillStyle = '#2a2024'; c.fill(); elips(c, kx + 5, ky - 10.5, 4.4, 4.2, '#2a2024'); hat(c, [[kx + 1, ky - 14], [kx + 11, ky - 9]], '#d9a441', 1.4); }
    else if (g.kafa === 'bant') { c.beginPath(); c.arc(kx, ky - 1.5, 9, Math.PI * 1.05, Math.PI * 1.98); c.fillStyle = '#221b1b'; c.fill(); hat(c, [[kx - 8.4, ky - 4], [kx + 8.4, ky - 4]], '#d0342c', 2.6); hat(c, [[kx + 8, ky - 4], [kx + 16, ky - 1 + Math.sin(t * 5) * 2]], '#d0342c', 2); }
    else if (g.kafa === 'tuy') { hat(c, [[kx, ky - 8], [kx + 2, ky - 15]], '#2a2024', 3.4); c.beginPath(); c.arc(kx, ky - 2, 8.8, Math.PI * 1.1, Math.PI * 1.95); c.fillStyle = '#2a2024'; c.fill(); }
    else if (g.kafa === 'ak') { c.beginPath(); c.arc(kx + 1, ky - 1, 8.8, Math.PI * 1.15, Math.PI * 2.1); c.fillStyle = '#dcd8d2'; c.fill(); cokgen(c, [[kx - 8, ky + 4], [kx - 1, ky + 6], [kx - 7, ky + 17]], '#e8e5df', '#a9a49c', 0.8); }
    else if (g.kafa !== 'kel') { c.beginPath(); c.arc(kx, ky - 2, 8.8, Math.PI * 1.08, Math.PI * 2); c.fillStyle = '#2f2926'; c.fill(); }
    if (g.sapka) cokgen(c, [[kx - 17, ky - 5], [kx, ky - 17], [kx + 17, ky - 5]], '#d2b57a', '#77603a', 1);
    const elx = -eg - 17;
    hat(c, [[-eg - 3, -60], [-eg - 11, -48], [elx, -46]], g.r, 6); elips(c, elx - 0.6, -45.6, 2.6, 2.6, '#e6bf9a');
    if (g.asa) { hat(c, [[elx - 1, -66], [elx - 3, 0]], '#6b4a30', 2.8); if (tur === 'kesis') elips(c, elx - 1, -69, 4, 4.4, null, '#c59a45', 1.6); }
    if (g.sopa) hat(c, [[elx + 6, -42], [elx - 19, -62]], '#9a6f44', 3.2);
    if (g.tepsi) { hat(c, [[elx - 11, -48], [elx + 8, -48]], '#6b4030', 2.6); for (const dx of [-7, 2]) { c.fillStyle = '#e8e2d2'; c.fillRect(elx + dx, -55, 6, 6); hat(c, [[elx + dx + 3, -57], [elx + dx + 3 + Math.sin(t * 3 + dx) * 2, -64]], 'rgba(255,255,255,.65)', 1.2); } }
    if (g.sepet) { cokgen(c, [[elx - 8, -44], [elx + 6, -44], [elx + 3, -31], [elx - 5, -31]], '#9c7647', '#5d4526', 1); elips(c, elx - 1, -46, 6, 2.6, '#9fb8c8'); }
    c.restore();
  }
  function hayvan(c, x, yer, tur, t, konusur) {
    const zip = konusur ? Math.abs(Math.sin(t * 9)) * 2.4 : 0;
    c.save(); c.translate(x, yer - zip);
    elips(c, 0, zip + 1, 17, 3, 'rgba(20,18,30,.2)');
    if (tur === 'tilki') {
      c.beginPath(); c.moveTo(9, -13); c.bezierCurveTo(34, -9, 36, -33 + Math.sin(t * 3) * 3, 25, -35); c.strokeStyle = '#d8782c'; c.lineWidth = 8; c.lineCap = 'round'; c.stroke(); elips(c, 25, -35, 4.4, 4.4, '#f6ece0');
      elips(c, 3, -13, 13, 9, '#e0822f'); for (const dx of [-6, -1, 8, 12]) hat(c, [[dx, -9], [dx, -1]], '#5a3420', 2.6);
      cokgen(c, [[-21, -19], [-8, -29], [-2, -18], [-9, -13]], '#e68a35'); cokgen(c, [[-11, -28], [-9, -38], [-5, -27]], '#c96d25'); cokgen(c, [[-5, -26], [-1, -35], [0, -23]], '#c96d25');
      elips(c, -11, -22, 1.2, 1.4, '#1c1a20'); elips(c, -21, -19, 1.8, 1.6, '#2a1d18');
    } else if (tur === 'turna') {
      hat(c, [[-2, -26], [-5, -1]], '#4a4a4e', 1.8); hat(c, [[5, -26], [6, -1]], '#4a4a4e', 1.8);
      elips(c, 3, -31, 14, 8, '#f6f5f1', '#8f8a83', 1); cokgen(c, [[13, -35], [27, -29], [14, -26]], '#2c2a30');
      c.beginPath(); c.moveTo(-8, -33); c.bezierCurveTo(-20, -38, -7, -50, -16, -57 + Math.sin(t * 2) * 1.5); c.strokeStyle = '#f6f5f1'; c.lineWidth = 4.2; c.lineCap = 'round'; c.stroke();
      elips(c, -17, -58, 4.6, 4, '#f6f5f1', '#8f8a83', 0.8); elips(c, -16, -61.4, 2.4, 1.8, '#c83b32'); hat(c, [[-21, -57.5], [-31, -55 + (konusur ? Math.abs(Math.sin(t * 14)) * 2 : 0)]], '#8a7a3c', 2); elips(c, -18, -58.6, 0.9, 0.9, '#1c1a20');
    } else if (tur === 'geyik') {
      for (const dx of [-7, -2, 8, 12]) hat(c, [[dx, -18], [dx + (dx < 0 ? -1 : 1), -1]], '#8a5f3d', 2.4);
      elips(c, 3, -22, 13.5, 8.4, '#b98253'); for (const [px, py] of [[0, -26], [7, -24], [11, -19], [3, -20]]) elips(c, px, py, 1.3, 1.3, '#f3e6d2');
      cokgen(c, [[-10, -27], [-8, -19], [-14, -37], [-18, -34]], '#b98253'); elips(c, -18, -38, 7, 5.4, '#c28d5e', null, 0, 0.35);
      elips(c, -13, -45, 2.4, 5, '#a8724a', null, 0, 0.55); elips(c, -18, -40, 1.2, 1.4, '#1c1a20'); elips(c, -24.4, -36, 1.5, 1.3, '#2a1d18');
    } else {
      for (let i = 0; i < 15; i++) { const a = Math.PI * (1.02 + i * 0.068); hat(c, [[3 + Math.cos(a) * 8, -7 + Math.sin(a) * 6], [3 + Math.cos(a) * 15, -7 + Math.sin(a) * 13]], '#5c4636', 2.2); }
      elips(c, 3, -7, 10.5, 7.4, '#6d5442'); elips(c, -7, -6, 6.4, 4.8, '#d9b48c'); elips(c, -8, -8, 1.1, 1.2, '#1c1a20'); elips(c, -13.4, -5.4, 1.5, 1.4, '#2a1d18');
    }
    c.restore();
  }
  function digerCiz(c, x, yer, d, t, konusur) {
    if (d === 'tilki' || d === 'turna' || d === 'geyik' || d === 'kirpi') hayvan(c, x, yer, d, t, konusur);
    else if (d === 'yolcular') { kisi(c, x + 25, yer - 3, 'yolcu', t + 1, false); kisi(c, x + 4, yer + 1, 'yolcu', t, konusur); kisi(c, x + 45, yer + 2, 'yolcu', t + 2.2, false); }
    else kisi(c, x, yer, d, t, konusur);
  }

  /* ---------------- hava: yaprak, yağmur, kar, ateş böceği */
  const SAYI = { yaprak: 34, yagmur: 92, kar: 88, atesbocegi: 26 };
  function tane(h, W, H, bastan) {
    const p = { x: Math.random() * (W + 40) - 20, y: bastan ? Math.random() * H : -12, f: Math.random() * 6.28, b: 0.7 + Math.random() * 0.8 };
    if (h === 'yaprak') { p.vx = -14 - Math.random() * 18; p.vy = 16 + Math.random() * 18; }
    else if (h === 'yagmur') { p.vx = -46; p.vy = 300 + Math.random() * 110; }
    else if (h === 'kar') { p.vx = -9 - Math.random() * 12; p.vy = 24 + Math.random() * 30; }
    else { p.y = H * (0.34 + Math.random() * 0.6); p.vx = (Math.random() - 0.5) * 15; p.vy = (Math.random() - 0.5) * 9; }
    return p;
  }
  function havaCiz(c, W, H, yer, durum, dt) {
    const h = durum.hava, n = SAYI[h] || 0;
    if (durum.taneHava !== h) { durum.tane = []; durum.taneHava = h; for (let i = 0; i < n; i++) durum.tane.push(tane(h, W, H, true)); }
    const hiz = durum.gerginlik ? 1 + durum.gerginlik * 1.4 : 1; // gerilimde rüzgâr sertleşir
    for (const p of durum.tane) {
      p.x += (p.vx * hiz + (h === 'yaprak' || h === 'kar' ? Math.sin(durum.t * 1.7 + p.f) * 14 : 0)) * dt;
      p.y += p.vy * dt;
      if (h === 'atesbocegi') { if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < H * 0.28 || p.y > H - 8) p.vy *= -1; }
      else if (p.y > H + 10 || p.x < -30) Object.assign(p, tane(h, W, H, false), p.x < -30 ? { x: W + 15, y: Math.random() * H } : {});
      if (h === 'yaprak') elips(c, p.x, p.y, 3.4 * p.b, 1.9 * p.b, 'rgba(244,176,190,.92)', null, 0, durum.t * 1.9 * p.b + p.f);
      else if (h === 'yagmur') hat(c, [[p.x, p.y], [p.x - 2.4, p.y + 11 * p.b]], 'rgba(226,236,248,.5)', 1);
      else if (h === 'kar') elips(c, p.x, p.y, 1.7 * p.b, 1.7 * p.b, 'rgba(255,255,255,.93)');
      else { const q = 0.35 + 0.65 * Math.abs(Math.sin(durum.t * 2.1 + p.f)); elips(c, p.x, p.y, 4.6, 4.6, `rgba(255,224,120,${0.2 * q})`); elips(c, p.x, p.y, 1.5, 1.5, `rgba(255,240,170,${q})`); }
    }
    if (h === 'sis') sisBandi(c, W, yer - 6, 38, durum.t * 2.4, 0.5);
  }
  function vinyet(c, W, H, guc) {
    const g = c.createRadialGradient(W / 2, H * 0.56, Math.min(W, H) * 0.44, W / 2, H * 0.56, Math.max(W, H) * 0.8);
    g.addColorStop(0, 'rgba(14,9,26,0)'); g.addColorStop(1, `rgba(14,9,26,${guc})`);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  /* bir kare: sahne, at, samuray, yoldaki kişi, hava; gerilimde kamera yaklaşır, kararır */
  function kare(c, W, H, d, dt) {
    const yer = Math.round(H - Math.max(40, H * (d.taban || 0.15))), ayak = yer + 11; // taban: ana ekranda yazıya ayrılan alt pay
    if (d.bitti) { sonSahne(c, W, H, yer, d, dt); return; }
    const rx = d.diger ? W * 0.55 : W * 0.6, ax = rx - 106, kisneyen = d.konusan === 'at';
    const yakin = Math.max(d.yakin || 1, d.sarsinti > 0.02 ? 1.05 : 1);
    c.save();
    if (yakin > 1.001) {
      const ox = rx + 10, oy = ayak - 72, s = d.sarsinti || 0;
      c.translate(ox + (Math.random() - 0.5) * s * 6, oy + (Math.random() - 0.5) * s * 5);
      c.scale(yakin, yakin);
      c.translate(-ox, -oy);
    }
    sahneCiz(c, W, H, yer, d.sahne, d.kay, d.t);
    const burun = at(c, ax, ayak - 2, d.faz, d.yurur, d.t, kisneyen, kisneyen && d.saha);
    renCiz(c, rx, ayak, { t: d.t, faz: d.faz + 1.2, yurur: d.yurur, konusur: d.konusan === 'ren', poz: d.poz, ruzgar: d.mod === 'gerilim' || d.hava === 'kar' ? 1.7 : 1 });
    dizgin(c, kisneyen && d.saha ? [burun[0] - 43, burun[1] - 18] : burun, [rx - 27, ayak - 56], d.yurur); // şaha kalkınca baş geriye gider
    if (d.diger) {
      const hedef = Math.min(W - (d.diger === 'yolcular' ? 56 : 32), rx + 86), q = 1 - (1 - d.gir) ** 3;
      digerCiz(c, hedef + (1 - q) * (W - hedef + 60), ayak, d.diger, d.t, d.konusan === d.diger);
    }
    havaCiz(c, W, H, yer, d, dt);
    c.restore();
    const g = d.gerginlik || 0;
    if (g > 0.01) {
      c.fillStyle = `rgba(52,10,40,${0.2 * g})`; c.fillRect(0, 0, W, H);
      const bant = H * 0.045 * g;
      c.fillStyle = '#0d0a13'; c.fillRect(0, 0, W, bant); c.fillRect(0, H - bant, W, bant);
    }
    vinyet(c, W, H, 0.34);
  }
  /* yolun sonu: dev güneşin önünde tepede duran samuray ve beyaz atı */
  function sonSahne(c, W, H, yer, d, dt) {
    const gecen = d.sonSure === undefined ? 9 : d.sonSure;
    const yakin = 1 + 0.22 * (1 - Math.min(1, gecen / 6)) ** 2;
    const rx = W * 0.6, ayak = yer + 6, gx = rx + 4, gy = ayak - 86, gr = Math.min(W * 0.31, 94);
    c.save();
    c.translate(rx, ayak - 70); c.scale(yakin, yakin); c.translate(-rx, -(ayak - 70));
    const gok = c.createLinearGradient(0, 0, 0, ayak + 10);
    gok.addColorStop(0, '#141031'); gok.addColorStop(0.46, '#572a55'); gok.addColorStop(0.77, '#c05369'); gok.addColorStop(1, '#f5b46a');
    c.fillStyle = gok; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(255,244,226,${0.18 + 0.4 * Math.abs(Math.sin(d.t * 0.7 + i))})`; c.fillRect(tohum(i + 7) * W, tohum(i + 77) * ayak * 0.38, 1.2, 1.2); }
    const hale = c.createRadialGradient(gx, gy, gr * 0.7, gx, gy, gr * 2.2);
    hale.addColorStop(0, 'rgba(255,190,116,.6)'); hale.addColorStop(1, 'rgba(255,190,116,0)');
    c.fillStyle = hale; c.fillRect(gx - gr * 2.2, gy - gr * 2.2, gr * 4.4, gr * 4.4);
    const gunes = c.createLinearGradient(0, gy - gr, 0, gy + gr);
    gunes.addColorStop(0, '#fff2cd'); gunes.addColorStop(1, '#ff8f52');
    elips(c, gx, gy, gr, gr, gunes);
    for (const [oy, en, kay, a] of [[-0.12, 1.45, 0, 0.5], [0.33, 1.9, 40, 0.62], [0.6, 1.25, 90, 0.5]]) {
      const x = gx + (kay - 45) * 0.8 + Math.sin(d.t * 0.16 + kay) * 14;
      elips(c, x, gy + oy * gr, gr * en * 0.6, 3, `rgba(94,38,76,${a})`);
    }
    sirt(c, W, ayak - 4, 40, 150, 64, 'rgba(74,34,76,.78)', 5);
    sirt(c, W, ayak + 8, 90, 112, 42, 'rgba(44,22,52,.94)', 17);
    c.beginPath(); c.moveTo(-20, H + 20); c.lineTo(-20, ayak + 17);
    c.bezierCurveTo(W * 0.18, ayak + 11, rx - 130, ayak - 1, rx - 40, ayak);
    c.bezierCurveTo(rx + 40, ayak + 1, W * 0.88, ayak + 13, W + 20, ayak + 34);
    c.lineTo(W + 20, H + 20); c.closePath(); c.fillStyle = '#150e1f'; c.fill();
    tekrarla(W, 0, 13, (x, i) => { const y = ayak + 3 + tohum(i + 3) * 3 + Math.max(0, Math.abs(x - (rx - 50)) - 80) * 0.11; hat(c, [[x, y + 3], [x + Math.sin(d.t * 2.2 + i) * 1.7 + 1.5, y - 3 - tohum(i) * 6]], '#150e1f', 1.3); });
    const burun = at(c, rx - 108, ayak + 1, 0, false, d.t, false, false);
    renCiz(c, rx, ayak + 1, { t: d.t, poz: 'veda', ruzgar: 1.7, p: REN_AKSAM });
    dizgin(c, burun, [rx - 27, ayak - 55], false);
    havaCiz(c, W, H, ayak, d, dt);
    c.restore();
    vinyet(c, W, H, 0.5);
  }
  /* açılış perdesi: mürekkep çemberi, içinde samurayın gölgesi ve hikâyenin adı */
  function girisCiz(c, W, H, gecen, d) {
    const cx = W / 2, cy = H * 0.45, r = Math.min(W * 0.31, H * 0.25);
    c.fillStyle = '#12101b'; c.fillRect(0, 0, W, H);
    const isik = c.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 2.1);
    isik.addColorStop(0, 'rgba(150,52,52,.42)'); isik.addColorStop(1, 'rgba(150,52,52,0)');
    c.fillStyle = isik; c.fillRect(0, 0, W, H);
    const firca = 1 - (1 - Math.min(1, gecen / 1.2)) ** 3, bas = -Math.PI * 0.36;
    for (let k = 0; k < 5; k++) {
      c.beginPath(); c.arc(cx + k * 0.7, cy - k * 0.5, r - k * 1.8, bas + k * 0.07, bas + k * 0.07 + firca * Math.PI * (1.84 - k * 0.07));
      c.strokeStyle = `rgba(238,230,214,${0.86 - k * 0.15})`; c.lineWidth = Math.max(1, 6.6 - k * 1.25); c.lineCap = 'round'; c.stroke();
    }
    c.save();
    c.globalAlpha = sinirla((gecen - 0.35) / 0.7, 0, 1);
    c.translate(cx + 3, cy + r * 0.68); c.scale(r / 88, r / 88);
    renCiz(c, 0, 0, { t: d.t, poz: 'veda', ruzgar: 1.5, p: REN_GIRIS });
    c.restore();
    const [ad] = d.ad.split(': ');
    c.save();
    c.textAlign = 'center';
    c.globalAlpha = sinirla((gecen - 0.15) / 0.5, 0, 1);
    c.fillStyle = '#dcbb7a'; c.font = '800 9px system-ui, "Segoe UI", sans-serif';
    c.fillText('B E Y A Z   A T ’ I N   Y O L U', cx, cy - r - 17);
    c.globalAlpha = sinirla((gecen - 0.75) / 0.55, 0, 1);
    c.fillStyle = '#f6efe1';
    let boy = 25;
    do { c.font = `700 ${boy}px Georgia, "Palatino Linotype", serif`; boy -= 1; } while (c.measureText(ad).width > W - 40 && boy > 12);
    c.fillText(ad, cx, cy + r + 33);
    c.globalAlpha *= 0.65;
    c.font = 'italic 11px Georgia, serif';
    c.fillText('bir yol hikâyesi', cx, cy + r + 51);
    c.restore();
    if (gecen > GIRIS - 0.35) { c.fillStyle = `rgba(236,232,224,${sinirla((gecen - GIRIS + 0.35) / 0.35, 0, 1)})`; c.fillRect(0, 0, W, H); }
  }

  /* ====================================================================== OYNATICI */
  /* R: o an çizilen oynatıcının parçaları. RT tam ekran penceresi, RE ana ekrandaki gömülü oynatıcı (v37).
     EV: ana ekran oynatıcısının ayarı (yuva, düğmeler, ses, bekleme). D.ev ana ekranda oynayan hikâyedir. */
  let api = null, R = null, D = null, RT = null, RE = null, EV = null;
  function kur() {
    const v = el('div', 'sm');
    v.hidden = true;
    v.setAttribute('role', 'dialog');
    v.setAttribute('aria-modal', 'true');
    v.setAttribute('aria-label', 'Beyaz At’ın Yolu: samuray hikâyesi');
    const ust = el('div', 'sm-ust'), ad = el('div', 'sm-ad'), baslik = el('b'), adim = el('small');
    ad.append(baslik, adim);
    const geri = dugme('sm-geri', '‹ Kapat', () => geriDon());
    const anlat = dugme('sm-ik', '📣', () => {
      const yeni = !anlatAcik();
      yazAyar(ANLAT, yeni); sesDugmeleri(); sesOturumu(yeni || sesAcik());
      if (!yeni) { sustur(); if (!sesAcik()) sesKapat(); return; }
      sesAc(); hazirlik();
      if (D) { if (D.bitti) { sustur(); sozuSoyle(); } else perdeAc(); } // bölüm baştan, sesle
    });
    const ses = dugme('sm-ik', '🎵', () => {
      const yeni = !sesAcik();
      yazAyar(SES, yeni); sesDugmeleri(); sesOturumu(yeni || anlatAcik());
      if (yeni) { sesAc(); if (motor) motor.muzikAcik(true); } else if (anlatAcik()) { if (motor) motor.muzikAcik(false); } else sesKapat();
    });
    ust.append(geri, ad, anlat, ses);
    const sahne = el('div', 'sm-sahne'), tuval = el('canvas'), balonlar = el('div', 'sm-balonlar');
    tuval.setAttribute('aria-hidden', 'true');
    balonlar.setAttribute('aria-live', 'polite');
    sahne.append(tuval, balonlar);
    sahne.addEventListener('click', () => { if (D && !D.ev && (D.giris > 0 || D.kuyruk)) ileri(); });
    const alt = el('div', 'sm-alt'), anlatim = el('p', 'sm-anlatim'), secim = el('div', 'sm-secim'), devam = dugme('sm-devam', 'Devam ›', () => ileri()), son = el('div', 'sm-son');
    anlatim.setAttribute('aria-live', 'polite');
    alt.append(anlatim, secim, devam, son);
    v.append(ust, sahne, alt);
    document.body.appendChild(v);
    RT = { v, sahne, tuval, c: tuval.getContext('2d'), balonlar, baslik, adim, anlat, ses, anlatim, secim, devam, son };
  }
  function sesDugmeleri() {
    if (!RT) return;
    const R = RT, s = sesAcik(), a = anlatAcik();
    R.ses.setAttribute('aria-pressed', String(s)); R.ses.title = R.ses.ariaLabel = s ? 'Ezgi ve sesler açık' : 'Ezgi ve sesler kapalı';
    R.anlat.setAttribute('aria-pressed', String(a)); R.anlat.title = R.anlat.ariaLabel = a ? 'Anlatıcı Ramazan açık' : 'Anlatıcı kapalı';
  }
  const perdeMetni = (p) => [p.a, ...p.b.map(([kim, m]) => `${KIM[kim] || ''}: ${m}`), p.soru && D && !p.secildi && p.sec ? `${p.soru} ${p.sec.map(([e]) => e).join('. Ya da ')}.` : ''].filter(Boolean).join(' ');
  function perdeAc() {
    const p = D.perdeler[D.i], mod = p.m || MODLAR[D.i] || 'yol';
    Object.assign(D, { sahne: p.s, hava: p.h, diger: p.d || '', mod, poz: p.k === 'kilic' ? 'kilic' : mod === 'gerilim' ? 'hazir' : 'dur', gir: 0, yuruSure: p.d ? 1.5 : 2.4, gecen: 0, konusan: '', saha: false, bitti: false, solma: 1, yakin: 1.08, adimNo: -1, sarsinti: 0, cekildi: false });
    R.adim.textContent = `${D.i + 1}. perde`;
    R.balonlar.replaceChildren();
    R.secim.replaceChildren(); R.secim.hidden = true;
    R.son.replaceChildren(); R.son.hidden = true;
    R.anlatim.hidden = false; R.devam.hidden = false;
    R.devam.textContent = 'Geç ›';
    R.anlatim.textContent = '';
    if (p.secim) R.anlatim.appendChild(el('span', 'sm-secilen', `✓ ${p.secim}`));
    const yazi = el('span');
    R.anlatim.appendChild(yazi);
    sustur();
    const kayit = perdeKaydi(p);
    Object.assign(D, { kayit, yedek: false, oto: null });
    D.kuyruk = [{ yer: yazi, metin: p.a, hiz: 44, kim: '', satir: kayit && kayit.anlatim }, ...p.b.map(([kim, metin], i) => ({ kim, metin, hiz: 28, satir: kayit && kayit.balonlar[i] }))];
    D.sira = 0; D.harf = 0; D.bekle = 0.3;
    sesDurumu();
    if (!D.giris) perdeVurgusu();
    if (anlatAcik() && !kayit) cihazlaOku(perdeMetni(p));
  }
  /* perdenin açılış vurgusu: zor anda davul ve gök gürültüsü, varışta zil */
  function perdeVurgusu() {
    const p = D.perdeler[D.i];
    if (D.mod === 'gerilim') { cal('vurus'); D.sarsinti = 1; if (p.h === 'yagmur') cal('gok'); }
    if (p.varis) cal('zil');
  }
  function balon(kim) {
    const b = el('div', `sm-balon ${kim === 'at' ? 'sol' : kim === 'ren' ? 'orta' : 'sag'}`);
    const p = el('p');
    b.append(el('small', '', KIM[kim] || ''), p);
    R.balonlar.appendChild(b);
    return p;
  }
  /* yazı harf harf akar; anlatıcı varsa satırıyla birlikte, yoksa balonlarda her hecede mırıltı */
  function yazdir(dt) {
    if (!D.kuyruk) return;
    if (D.bekle > 0) { D.bekle -= dt; return; }
    const is = D.kuyruk[D.sira];
    if (!is) { yaziBitti(); return; }
    if (!is.basladi) {
      // kayıt henüz geliyorsa yazı biraz bekler
      if (is.satir && anlatAcik() && motor && motor.calisiyor() && motor.durumu(D.kayit.dosya) === 'yukleniyor' && (is.bekledi = (is.bekledi || 0) + dt) < 5) return;
      is.basladi = true;
      if (!is.yer) is.yer = balon(is.kim);
      D.konusan = is.kim; D.saha = /Hiii/.test(is.metin);
      if (is.kim === 'at') cal(/Brr/.test(is.metin) ? 'pofur' : D.saha ? 'kisne' : 'kisneKisa');
      soylet(is);
    }
    const once = Math.floor(D.harf);
    D.harf = Math.min(is.metin.length, D.harf + is.hiz * dt);
    const n = Math.floor(D.harf);
    if (n !== once) {
      is.yer.textContent = is.metin.slice(0, n);
      if (motor && is.kim && is.kim !== 'at' && (!anlatAcik() || HAYVAN.has(is.kim)) && n % 3 === 1 && /[a-zçğıöşü]/i.test(is.metin[n - 1] || '')) motor.soz(is.kim, is.metin[n - 1]);
    }
    if (n >= is.metin.length) {
      if (is.bitis && motor && motor.calisiyor() && motor.simdi() < is.bitis) return; // ses bitene kadar
      D.sira++; D.harf = 0; D.bekle = is.bitis ? 0.1 : is.kim ? 0.8 : 0.35; D.konusan = '';
    }
  }
  /* yazı hemen tamamlanır; anlatıcı kalan satırları okumayı sürdürür */
  function tamamla() {
    if (!D || !D.kuyruk) return;
    for (let i = D.sira; i < D.kuyruk.length; i++) {
      const is = D.kuyruk[i];
      (is.yer || (is.yer = balon(is.kim))).textContent = is.metin;
      if (!is.basladi) { is.basladi = true; soylet(is); }
    }
    yaziBitti();
  }
  function yaziBitti() {
    D.kuyruk = null; D.konusan = ''; D.saha = false;
    const p = D.perdeler[D.i];
    if (p.sec && !p.secildi) {
      R.devam.hidden = true;
      R.secim.replaceChildren(el('p', 'sm-soru', p.soru), ...p.sec.map(([etiket], k) => dugme(`sm-sec s${k}`, etiket, () => sec(k))));
      R.secim.hidden = false;
      soruyuSoyle(p);
      if (D.ev) D.oto = { kalan: 11, is: () => sec(Math.floor(Math.random() * p.sec.length), true) }; // ana ekranda: dokunulmazsa yol kendi seçilir
      return;
    }
    R.devam.textContent = D.i < D.perdeler.length - 1 ? 'Devam ›' : 'Yolun sözü ›';
    /* ana ekranda hikâye kendiliğinden ilerler: kayıtlı ses yazıyla birlikte biter; yoksa okumaya yetecek kadar beklenir */
    if (D.ev) D.oto = { kalan: EV.ses && anlatAcik() && D.kayit && !D.yedek ? 2.6 : Math.max(4, perdeMetni(p).length / 14 - D.gecen + 2), is: () => ileri(true) };
  }
  /* oto: ana ekrandaki kendiliğinden ilerleme (dokunuş sayılmaz: kilit süresini uzatmaz, sesi açmaz) */
  function ileri(oto) {
    if (!D) return;
    if (oto !== true) { if (api && api.acik()) api.dokun(); sesAc(); }
    D.oto = null;
    if (D.giris > 0) { D.giris = 0.001; return; }
    if (D.kuyruk) { tamamla(); return; }
    if (D.i < D.perdeler.length - 1) { D.i++; perdeAc(); } else sonAc();
  }
  function sec(k, oto) {
    if (!D) return;
    if (oto !== true) { if (api && api.acik()) api.dokun(); sesAc(); }
    const p = D.perdeler[D.i], [etiket, sonuc] = p.sec[k];
    D.perdeler[D.i] = { ...p, secildi: true };
    D.perdeler.splice(D.i + 1, D.perdeler.length, { ...sonuc, secim: etiket, m: sonuc.m || 'zafer' }, D.varis);
    cal('secim');
    D.i++; perdeAc();
  }
  function sonAc() {
    Object.assign(D, { bitti: true, sonSure: 0, konusan: '', kuyruk: null, diger: '', saha: false, solma: 1, hava: 'yaprak', gerginlik: 0 });
    R.balonlar.replaceChildren(); R.secim.hidden = true; R.devam.hidden = true; R.anlatim.hidden = true;
    R.adim.textContent = 'Yolun sonu';
    const soz = el('blockquote', 'sm-soz', D.soz);
    const dugmeler = el('div', 'sm-son-d');
    dugmeler.appendChild(dugme('sm-devam', '✦ Yeni hikâye', () => { api.dokun(); ac(uret()); }));
    const kaydet = dugme('sm-ikinci', D.kayitli ? '✓ Defterde' : 'Deftere kaydet', () => deftereYaz(kaydet));
    kaydet.disabled = D.kayitli;
    const paylas = dugme('sm-ikinci', 'Paylaş', () => paylasMetni(hikayeMetni(D)));
    dugmeler.append(kaydet, paylas);
    if (D.ev) { R.son.replaceChildren(el('small', 'sm-son-ust', 'Yolun sözü'), soz); D.oto = { kalan: 14, is: () => evAc(uret()) }; } // ana ekranda sıradaki hikâye kendiliğinden başlar
    else R.son.replaceChildren(el('small', 'sm-son-ust', 'Yolun sözü'), soz, dugmeler);
    R.son.hidden = false;
    sustur();
    sesDurumu();
    sozuSoyle();
  }
  async function paylasMetni(metin) {
    api.dokun();
    if (typeof navigator.share === 'function') {
      try { await navigator.share({ text: metin }); } catch (e) { if (!e || e.name !== 'AbortError') api.bildir('Paylaşım açılamadı.'); }
      return;
    }
    api.kopyala(metin, 'Hikâye');
  }
  /* saklanan perde: yalnız görünen şeyler (seçenekler saklanmaz) */
  const sade = (p) => ({ s: p.s, h: p.h, d: p.d || undefined, a: p.a, b: p.b, secim: p.secim || undefined, m: p.m || undefined, k: p.k || undefined, varis: p.varis || undefined });
  async function deftereYaz(dugme_) {
    if (!D || D.kayitli || !api.acik()) return;
    const bu = D;
    dugme_.disabled = true;
    try {
      await api.yaz({ id: ON + crypto.randomUUID(), title: bu.ad, username: '', password: '', url: '', notes: JSON.stringify({ hk: 1, ad: bu.ad, p: bu.perdeler.map(sade), soz: bu.soz }) });
      bu.kayitli = true;
      dugme_.textContent = '✓ Defterde';
      api.bildir('Hikâye defterine kaydedildi');
      yenile();
    } catch { dugme_.disabled = false; api.bildir('Kaydedilemedi.'); }
  }
  /* sahne her boyda en az 304 × 232 birim görünür; balonlar şapkaların üstünde kalır */
  function olcule() {
    if (!D || !R) return;
    const w = R.sahne.clientWidth, h = R.sahne.clientHeight;
    if (!w || !h) return;
    /* ana ekranda sahne büyükken: balonlara yer kalsın diye en az 300 birim yükseklik, altta yazı için boş zemin */
    const buyuk = !!(D.ev && h > 220);
    const dpr = Math.min(2, window.devicePixelRatio || 1), o = Math.min(w / 304, h / (buyuk ? 300 : 232));
    /* giriş ekranında sahne tüm ekrana yayılır: giriş kartı ve üstündeki yazı kutusu kadar zemin boş bırakılır */
    const giris = !!(D.ev && EV && EV.giris), alt = giris ? girisAlt() : 0;
    const dar = giris && alt > h * 0.45; // kart ekranın yarısına yaklaşınca (ilk kurulum, açık klavye) yazı kutusu gizlenir, sahne görünür kalır
    D.alt = alt;
    D.taban = !buyuk ? 0 : giris ? Math.min(0.7, (alt + (dar ? 6 : 186)) / h) : Math.min(0.42, 236 / h);
    if (giris) R.v.style.setProperty('--giris-alt', `${alt}px`); else R.v.style.removeProperty('--giris-alt');
    R.v.classList.toggle('sm-giris', giris);
    R.v.classList.toggle('sm-dar', dar);
    R.tuval.width = Math.round(w * dpr); R.tuval.height = Math.round(h * dpr);
    D.W = w / o; D.H = h / o;
    R.c.setTransform(o * dpr, 0, 0, o * dpr, 0, 0);
    const ayak = Math.round(D.H - Math.max(40, D.H * (D.taban || 0.15))) + 11;
    R.balonlar.style.height = `${Math.max(96, Math.round((ayak - 128) * o))}px`;
  }
  function dongu(simdi) {
    if (!D) return;
    const bu = D, durgun = !!(D.ev && D.dur); // ana ekranda bir bölüm açıkken hikâye bekler; sahne üstteki şeritte canlı kalır
    const dt = sinirla((simdi - (D.once || simdi)) / 1000, 0, 0.05);
    D.once = simdi; D.t += dt;
    if (R.sahne.clientWidth !== D.sw || R.sahne.clientHeight !== D.sh || (D.ev && EV.giris ? girisAlt() : 0) !== (D.alt || 0)) { D.sw = R.sahne.clientWidth; D.sh = R.sahne.clientHeight; olcule(); }
    if (D.giris > 0) {
      D.giris = Math.max(0, D.giris - dt);
      if (D.W) girisCiz(R.c, D.W, D.H, GIRIS - D.giris, D);
      if (!D.giris) { D.solma = 1; perdeVurgusu(); }
    } else {
      if (!durgun) D.gecen += dt;
      D.yurur = !D.bitti && D.gecen < D.yuruSure;
      if (D.yurur) {
        D.kay += dt * 46; D.faz += dt * 7;
        const n = Math.floor(D.faz / (Math.PI / 2));
        if (n !== D.adimNo) { D.adimNo = n; if (motor && !(n % 2)) motor.nal(n % 4 ? 0.19 : 0.28); } // nal sesi yürüyüşle birlikte
      } else if (!D.bitti && D.poz === 'kilic' && !D.cekildi) { D.cekildi = true; D.sarsinti = 0.8; cal('kilic'); }
      D.gir = sinirla((D.gecen - 0.2) / 1.35, 0, 1);
      const gergin = D.mod === 'gerilim' && !D.bitti;
      D.gerginlik += ((gergin ? 1 : 0) - D.gerginlik) * Math.min(1, dt * 2.2);
      D.yakin += ((gergin && !D.yurur ? 1.13 : 1) - D.yakin) * Math.min(1, dt * (gergin ? 0.55 : 1.3));
      D.sarsinti = Math.max(0, D.sarsinti - dt * 2.4);
      if (D.bitti) D.sonSure += dt;
      if (D.W) {
        kare(R.c, D.W, D.H, D, dt);
        if (D.solma > 0) { R.c.fillStyle = `rgba(236,232,224,${D.solma})`; R.c.fillRect(0, 0, D.W, D.H); D.solma = Math.max(0, D.solma - dt * 2.4); }
      }
      if (!durgun) yazdir(dt);
    }
    if (!durgun && D === bu && D.oto && !D.giris) {
      D.oto.kalan -= dt;
      if (D.oto.kalan <= 0) { const is = D.oto.is; D.oto = null; is(); }
    }
    if (D === bu) D.raf = requestAnimationFrame(dongu); // yeni hikâye başladıysa onun döngüsü sürer
  }
  /** hikâyeyi tam ekran oynatır; yeni hikâye ya da defterden bir kayıt */
  function ac(h) {
    if (!api || !api.acik()) return;
    if (window.AnahtarHikaye) window.AnahtarHikaye.close();
    if (!RT) kur();
    if (D) { cancelAnimationFrame(D.raf); if (D.ev) { sustur(); evBosalt(); } } // ana ekrandaki hikâye yerini tam ekrana bırakır
    R = RT;
    D = { ad: h.ad, perdeler: h.perdeler.slice(), varis: h.varis || null, soz: h.soz, kayitli: !!h.kayitli, i: 0, t: 0, kay: Math.random() * 600, faz: 0, tane: [], taneHava: null, giris: GIRIS, gerginlik: 0 };
    R.v.hidden = false;
    document.body.classList.add('sm-acik');
    R.baslik.textContent = D.ad;
    sesDugmeleri();
    try { if (!(history.state && history.state.samuray)) history.pushState({ samuray: true }, ''); } catch { /* yok say */ }
    sesOturumu(sesAcik() || anlatAcik());
    sesAc();
    hazirlik();
    perdeAc();
    cal('giris');
    D.raf = requestAnimationFrame(dongu);
    R.devam.focus({ preventScroll: true });
  }
  function kapat() {
    if (!D) return;
    const evdi = !!D.ev;
    cancelAnimationFrame(D.raf);
    D = null;
    sesKapat();
    sesOturumu(false);
    if (window.AnahtarSeslendir) window.AnahtarSeslendir.dur();
    if (evdi) { evBosalt(); return; }
    RT.v.hidden = true;
    document.body.classList.remove('sm-acik');
    for (const x of [RT.balonlar, RT.anlatim, RT.secim, RT.son]) x.replaceChildren();
    RT.baslik.textContent = '';
    if (EV && EV.istek) evAc(uret()); // tam ekran kapanınca ana ekranda yeni bir hikâye başlar
  }

  /* ====================================================================== ANA EKRAN (v37)
     Girişten sonra ana ekranda bir samuray hikâyesi kendiliğinden oynar: düğmeye basmak gerekmez, yazı sahnenin
     üstünde akar, zor anda dokunulmazsa yol kendi seçilir, hikâye bitince yenisi başlar. Ses kapalı başlar.
     Bir bölüm açılınca sahne üstteki ince şeritte kalır ve hikâye bekler. */
  function evKur() {
    const v = el('div', 'sm-ev');
    const sahne = el('div', 'sm-sahne'), tuval = el('canvas'), balonlar = el('div', 'sm-balonlar');
    tuval.setAttribute('aria-hidden', 'true');
    balonlar.setAttribute('aria-live', 'off');
    sahne.append(tuval, balonlar);
    sahne.addEventListener('click', () => { if (D && D.ev && !D.dur && (D.giris > 0 || D.kuyruk)) ileri(); });
    const alt = el('div', 'sm-ev-alt'), ad = el('div', 'sm-ev-ad'), baslik = el('b'), adim = el('small');
    const anlatim = el('p', 'sm-anlatim'), secim = el('div', 'sm-secim'), son = el('div', 'sm-son');
    ad.append(baslik, adim);
    alt.append(ad, anlatim, secim, son);
    v.append(sahne, alt);
    EV.yuva.replaceChildren(v);
    /* tam ekrandaki Devam ve ses düğmelerinin burada karşılığı yok; kod aynı kalsın diye boşta dururlar */
    RE = { v, sahne, tuval, c: tuval.getContext('2d'), balonlar, baslik, adim, anlat: el('button'), ses: el('button'), anlatim, secim, devam: el('button'), son };
  }
  function evBosalt() {
    if (!RE) return;
    for (const x of [RE.balonlar, RE.anlatim, RE.secim, RE.son]) x.replaceChildren();
    RE.baslik.textContent = ''; RE.adim.textContent = '';
    RE.c.setTransform(1, 0, 0, 1, 0, 0); RE.c.clearRect(0, 0, RE.tuval.width, RE.tuval.height);
  }
  /* giriş ekranında sahnenin altında boş kalacak yer (px): giriş kartının üst kenarından ekranın altına */
  function girisAlt() {
    if (!EV || !EV.alt) return 0;
    try { return Math.max(0, Math.round(EV.alt())); } catch { return 0; }
  }
  function evAc(h) {
    if (!EV || !EV.yuva || !EV.istek) return;
    if (!EV.giris && !(api && api.acik())) return; // giriş ekranındaki hikâye kilitliyken de oynar: kasadan hiçbir şey kullanmaz
    if (D && !D.ev) return; // tam ekran açıkken beklenir; kapanınca başlar
    if (!RE) evKur(); else if (RE.v.parentNode !== EV.yuva) EV.yuva.replaceChildren(RE.v); // tek oynatıcı: giriş ekranı ile ana ekran arasında taşınır
    if (D) cancelAnimationFrame(D.raf);
    R = RE;
    sustur();
    EV.son = h;
    D = { ev: true, dur: !!(EV.dur || EV.ort), ad: h.ad, perdeler: h.perdeler.slice(), varis: h.varis || null, soz: h.soz, kayitli: true, i: 0, t: 0, kay: Math.random() * 600, faz: 0, tane: [], taneHava: null, giris: GIRIS, gerginlik: 0 };
    R.baslik.textContent = D.ad;
    if (EV.ses) { sesAc(); hazirlik(); }
    perdeAc();
    if (EV.ses && !D.dur) cal('giris');
    D.raf = requestAnimationFrame(dongu);
  }
  function evDugme() {
    const b = EV && EV.sesDugme;
    if (!b) return;
    b.setAttribute('aria-pressed', String(!!EV.ses));
    const y = b.querySelector('span');
    if (y) y.textContent = EV.ses ? 'Sesi kapat' : 'Sesi aç';
  }
  function evSesDegistir() {
    if (!EV || !api.acik()) return;
    api.dokun();
    EV.ses = !EV.ses;
    evDugme();
    if (!D || !D.ev) return;
    if (!EV.ses) { sustur(); sesKapat(); sesOturumu(false); return; }
    if (!sesAcik() && !anlatAcik()) { yazAyar(SES, true); yazAyar(ANLAT, true); } // ikisi de kapatılmışsa bu düğme ikisini de açar
    sesOturumu(true); sesAc(); hazirlik();
    if (D.bitti) { sesDurumu(); sozuSoyle(); } else perdeAc(); // perde baştan, sesle
  }
  /* “Sonraki perde”: yazı akıyorsa tamamlar, bittiyse sıradaki perdeye geçer; zor anda yolu kendi seçer */
  function evIleri() {
    if (!D || !D.ev || D.dur) return;
    api.dokun();
    if (D.bitti) { evAc(uret()); return; }
    const p = D.perdeler[D.i];
    if (!D.giris && !D.kuyruk && p.sec && !p.secildi) { sec(Math.floor(Math.random() * p.sec.length), true); return; }
    ileri(true);
  }
  /* bekleme: bir bölüm açıkken (dur) ya da üstünde başka bir oynatıcı varken (ort) */
  function evBekleme() {
    if (!EV || !D || !D.ev) return;
    const dur = !!(EV.dur || EV.ort);
    if (D.dur === dur) return;
    D.dur = dur;
    if (!EV.ses) return;
    if (dur) { sustur(); if (AC) AC.suspend().catch(() => {}); }
    else { if (AC) AC.resume().catch(() => {}); if (D.bitti) sozuSoyle(); else if (!D.giris) perdeAc(); }
  }
  /** Ana ekrandaki hikâyeyi başlatır (bir kez kurulur). o: { yuva, ses, ileri, tam } · yuva sahnenin çizileceği kutu, ötekiler düğmeler */
  function evBasla(o) {
    if (!api || !api.acik() || !o || !o.yuva) return;
    if (!EV) EV = { ses: false, dur: false, ort: false, son: null };
    if (!EV.bagli) {
      EV.bagli = true;
      if (o.ses) o.ses.addEventListener('click', evSesDegistir);
      if (o.ileri) o.ileri.addEventListener('click', evIleri);
      if (o.tam) o.tam.addEventListener('click', () => { if (EV.istek && api.acik()) { api.dokun(); ac(EV.son || uret()); } });
    }
    Object.assign(EV, { yuva: o.yuva, sesDugme: o.ses || null, istek: true, giris: false, alt: null });
    evDugme();
    /* giriş ekranında başlayan hikâye girişten sonra ana ekranda kaldığı yerden sürer */
    if (D && D.ev && RE && RE.v.parentNode !== o.yuva) o.yuva.replaceChildren(RE.v);
    if (!D) evAc(uret());
  }
  /** Giriş (şifre) ekranındaki açılış: aynı samuray hikâyesi kilitliyken de kendiliğinden oynar. Sessizdir, kasadan
      hiçbir şey okumaz ve yazmaz. o: { yuva, alt } · yuva tüm ekranı kaplayan kutu, alt() giriş kartının kapladığı yükseklik (px) */
  function girisBasla(o) {
    if (!o || !o.yuva || (api && api.acik())) return;
    if (!EV) EV = { ses: false, dur: false, ort: false, son: null };
    if (D && !D.ev) kapat();
    Object.assign(EV, { yuva: o.yuva, alt: o.alt || null, giris: true, istek: true, ses: false, dur: false, ort: false });
    evDugme();
    if (D && D.ev) { if (RE && RE.v.parentNode !== o.yuva) o.yuva.replaceChildren(RE.v); return; }
    evAc(uret());
  }
  function evDuraklat(b) { if (!EV) return; EV.dur = !!b; evBekleme(); }
  function evOrt(b) { if (!EV) return; EV.ort = !!b; evBekleme(); }
  function geriDon() { if (history.state && history.state.samuray) history.back(); else kapat(); }

  /* ====================================================================== VİTRİN VE HİKÂYE DEFTERİ */
  function oku_(e) {
    if (!e.id.startsWith(ON)) return null;
    try {
      const d = JSON.parse(e.notes);
      if (!d || d.hk !== 1 || !Array.isArray(d.p) || !d.p.length) return null;
      const perdeler = d.p.map((p) => ({ s: String(p.s || 'daglar'), h: String(p.h || ''), d: String(p.d || ''), a: String(p.a || ''), b: Array.isArray(p.b) ? p.b.filter((x) => Array.isArray(x) && x.length === 2).map(([k, m]) => [String(k), String(m)]) : [], secim: p.secim ? String(p.secim) : '', m: p.m ? String(p.m) : '', k: p.k === 'kilic' ? 'kilic' : '', varis: !!p.varis }));
      return { id: e.id, ad: String(d.ad || 'Hikâye'), perdeler, soz: String(d.soz || ''), an: e.createdAt || 0 };
    } catch { return null; }
  }
  const defter = () => (api && api.acik() ? api.kayitlar().map(oku_).filter(Boolean).sort((a, b) => b.an - a.an) : []);
  let defterKutusu = null;
  async function defterdenSil(r) {
    if (!confirm(`“${r.ad}” defterden silinsin mi?`)) return;
    if (!api.acik()) return;
    await api.sil(r.id);
    yenile();
    api.bildir('Hikâye silindi');
  }
  function yenile() {
    if (!defterKutusu || !defterKutusu.isConnected) return;
    const liste = defter();
    if (!liste.length) { defterKutusu.replaceChildren(); return; }
    const ul = el('ul', 'sm-defter');
    for (const r of liste) {
      const li = el('li');
      const aca = dugme('sm-defter-ac', undefined, () => { api.dokun(); ac({ ...r, kayitli: true }); });
      aca.append(el('b', '', r.ad), el('small', '', new Date(r.an).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })));
      const sil = dugme('sm-defter-sil', '✕', () => defterdenSil(r));
      sil.setAttribute('aria-label', `${r.ad}: sil`);
      li.append(aca, sil);
      li.metinAl = () => hikayeMetni(r);
      ul.appendChild(li);
    }
    defterKutusu.replaceChildren(el('h4', 'sm-defter-bas', `Hikâye defterim · ${liste.length}`), ul);
  }
  function kapakCiz(tuval) {
    const c = tuval.getContext('2d'), W = 360, H = 250;
    c.setTransform(tuval.width / W, 0, 0, tuval.height / H, 0, 0);
    kare(c, W, H, { bitti: true, sonSure: 9, t: 2.1, hava: 'yaprak', tane: [], taneHava: null }, 0);
  }
  /* yolculuk listesi: her biri kendi açılışı ve varışıyla; karşılaşma ve zor an her seferinde değişir */
  const ilkCumle = (m) => (m.match(/^.*?[.!?]”?(?=\s|$)/) || [m])[0];
  function yolListesi() {
    const bas = el('div', 'hk-alt-bas');
    bas.append(el('h4', '', `${HEDEFLER.length} yolculuk`), el('small', '', `${KARSILASMALAR.length} karşılaşma · ${ZORLUKLAR.length} zor an`));
    const ol = el('ol', 'sm-yollar');
    HEDEFLER.forEach((h, i) => {
      const d = dugme('sm-yol', undefined, () => { api.dokun(); ac(uret(h)); });
      const m = el('span', 'sm-yol-m');
      m.append(el('b', '', h.ad), el('small', '', ilkCumle(h.cikis.a)));
      d.append(el('span', 'sm-yol-no', String(i + 1)), m);
      const li = el('li');
      li.appendChild(d);
      ol.appendChild(li);
    });
    return [bas, ol];
  }
  const ozet = () => ({ yolculuk: HEDEFLER.length, karsilasma: KARSILASMALAR.length, zor: ZORLUKLAR.length });
  /** Samuray sekmesi: kapak, yeni hikâye düğmesi, yolculuklar ve defter */
  function vitrin() {
    const kok = el('section', 'sm-vitrin');
    const kapak = dugme('sm-kapak', undefined, () => { api.dokun(); ac(uret()); });
    const tuval = el('canvas');
    tuval.width = 720; tuval.height = 500;
    tuval.setAttribute('aria-hidden', 'true');
    kapakCiz(tuval);
    const yazi = el('span', 'sm-kapak-y');
    yazi.append(el('small', '', 'Samuray hikâyeleri · Ramazan anlatıyor'), el('b', '', 'Beyaz At’ın Yolu'), el('i', '', 'Her seferinde yeni bir yol; zor anda kaderi sen seç.'));
    kapak.append(tuval, yazi);
    const basla = dugme('sm-basla', '✦ Yeni hikâye', () => { api.dokun(); ac(uret()); });
    const ilham = el('a', 'sm-ilham', 'İlham: HAKUBA（白馬）· Aether Journey ↗');
    ilham.href = ILHAM; ilham.target = '_blank'; ilham.rel = 'noopener noreferrer';
    defterKutusu = el('div', 'sm-defter-kutu');
    kok.append(kapak, basla, ...yolListesi(), defterKutusu, ilham);
    queueMicrotask(yenile);
    return kok;
  }
  function temizle() {
    if (EV) { EV.istek = false; EV.ses = false; EV.son = null; evDugme(); } // kilitlenince ana ekrandaki hikâye de durur
    kapat();
    if (defterKutusu) defterKutusu.replaceChildren();
  }
  function baslat(verilen) { api = verilen; }

  window.addEventListener('popstate', () => { if (D && !D.ev) kapat(); }); // geri tuşu yalnız tam ekran oynatıcıyı kapatır
  document.addEventListener('visibilitychange', () => {
    if (!D || !AC) return;
    if (document.visibilityState === 'hidden') { AC.suspend().catch(() => {}); if (window.AnahtarSeslendir) window.AnahtarSeslendir.dur(); }
    else if (!(D.ev && D.dur)) AC.resume().catch(() => {});
  });
  document.addEventListener('keydown', (e) => {
    if (!D || D.ev) return; // klavye yalnız tam ekran oynatıcıyı yönetir
    if (e.key === 'Escape') { e.preventDefault(); geriDon(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!R.secim.hidden && /^[12]$/.test(e.key)) { sec(Number(e.key) - 1); return; }
    if (e.target.closest && e.target.closest('button, a')) return;
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); if (!R.devam.hidden) ileri(); else if (D.kuyruk) tamamla(); }
  });

  return Object.freeze({ baslat, vitrin, yenile, temizle, kapat, uret, ozet, evBasla, evDuraklat, evOrt, girisBasla });
})();
