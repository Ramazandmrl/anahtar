# RaDe — Şifre Yöneticisi

> **Uygulamanın adresi:** [ramazandmrl.github.io/anahtar](https://ramazandmrl.github.io/anahtar/). Cihazlardaki kayıtlar bu adrese bağlıdır. Ücretsiz GitHub hesabında depo gizli (private) yapılırsa bu site kapanır; bu yüzden depo herkese açık kalmalıdır. `anahtar.pages.dev` ayrı bir kopyadır: kayıtları ayrı tutar ve bazı ağlarda açılmaz.

Bilgisayarda ve telefonda çalışan, uçtan uca şifreli, cihazlar arası senkron basit bir şifre yöneticisi.
Tek bir web uygulamasıdır (PWA): tarayıcıdan "uygulama olarak yükle" deyince masaüstüne ve telefonun ana ekranına kendi simgesiyle kurulur, internetsiz de açılır.

## Güvenlik nasıl çalışıyor?

- **Giriş şifren hiçbir yere kaydedilmez.** Giriş yaparken şifreden PBKDF2-SHA256 (600.000 tur) ile bir anahtar üretilir.
- Kayıtların **AES-256-GCM** ile şifrelenir. Cihazda ve GitHub'da yalnızca şifreli veri durur.
- GitHub token'ı da aynı anahtarla şifrelenmiş halde yalnızca o cihazda tutulur.
- Boşta kalınca otomatik kilitlenir (varsayılan 5 dk). Kopyalanan şifre 30 sn sonra panodan silinir.
- **Giriş şifreni unutursan şifrelerini açmanın bir yolu yok.** Bir kağıda yaz, güvenli bir yerde sakla.

### Giriş PIN'i (4–10 rakam)

Yeni kurulumda ve şifre değiştirirken giriş şifresi 4–10 rakamdır. Daha önce belirlenmiş harfli şifreler girişte aynen çalışmaya devam eder.
Üst üste 5 yanlış denemeden sonra bekleme süresi başlar (30 saniyeden 15 dakikaya kadar uzar).

> **Dikkat:** Kısa PIN çok daha zayıftır. Bekleme süresi yalnızca cihaz başında tahmin etmeyi yavaşlatır; şifreli dosyayı (GitHub'daki kopyayı, yedeği ya da cihazın tarayıcı verisini) ele geçiren biri PIN'leri uygulamanın dışında deneyebilir. Güçlü bir bilgisayarla 4 rakam saniyeler, 6 rakam dakikalar, 8 rakam da saatler içinde bulunabilir. PIN kullanacaksan **10 rakam** seç; harf, rakam ve işaret karışık, rastgele uzun bir şifre ise her PIN'den çok daha güvenlidir.

## Açılış ekranı

**v40 · samuray açılışı:** Şifre girilmeden önce de ana ekrandaki samuray hikâyesi oynar. Sahne tüm ekrana yayılır; hikâyenin yazı kutusu giriş kartının hemen üstünde durur (geniş ekranda altta ortada). Hikâye kendiliğinden ilerler, sessizdir, kasadan hiçbir şey okumaz ve yazmaz; yol seçimine dokunulabilir. Giriş yapınca aynı hikâye ana ekranda kaldığı yerden sürer; kilitlenince giriş ekranında yeni bir hikâye başlar. İlk kurulumda (kart büyükken) yazı kutusu gizlenir, sahne görünür kalır. Giriş ekranında **İzle** düğmesi artık yoktur. `samuray.js` yüklenemezse eski genç sahnesi kurulur; aşağıdaki anlatım o sahneye aittir.

Tüm ekrana yayılan canlı bir sahne; üzerinde yalnızca sade bir giriş alanı: **Şifre** kutusu (içinde göz ve küçük **ABC** düğmesi) ve **Giriş** düğmesi. Takvim açılış ekranında görünmez; giriş yaptıktan sonra üst çubuktaki takvim simgesiyle açılır. Genç, mevsime (tarih), günün saatine ve isteğe bağlı olarak havaya göre değişen manzarada yürür. Yürüyüş sırayla yön değiştirir: sağa, sola, arada bize doğru ya da ufka (bu sırada şairane bir cümle söyler). Manzara da değişir: park, sahil, orman, köy, çarşı, dağ, göl, antik kent, Kapadokya, plaj. Her mevsimde her saatin kendi üç senaryosu vardır. Açılışta kendiliğinden ses çalmaz ve altında yazı bulunmaz. Girişten sonra aynı sahne üst şeritte sürer. Hava için **Ayarlar → Açılış ekranı · hava durumu** bölümüne şehir yazılır (Open-Meteo, anahtar gerekmez).

- **İzle:** Giriş ekranındaki **İzle** düğmesi sahneyi tam ekran açar. **Sesi aç** ile sahnenin ortam sesleri gelir (yere, saate ve havaya göre rüzgâr, kuşlar, dalga, çarşı uğultusu, yağmur, gece cırcır böcekleri, adımlar; tarayıcıda üretilir, müzik değildir). **Sıradaki an** başka bir ana geçer. **Günün hikâyesi** bugünün hikâyesini tam ekran açar (giriş yapmadan da). Ses tercihi hatırlanır. Uygulama, sesin iPhone sessiz moddayken de duyulmasını ister; telefonda duyulmazsa sessiz modu kapat.
- **Gece / gündüz:** Üstteki ay (🌙) ya da güneş (☀) düğmesi bütün ekranları, pencereleri ve Şirketsel'i birlikte değiştirir; seçim cihazda saklanır. Sahnenin kendi gündüzü ve gecesi saate göredir.

- **Benzetmeli tarih:** Üstte gün, mevsim ve sahnedeki hikâyenin akışına göre kısa bir ifade yazar (ör. "Güzün son cuma gecesi · yıldızlar kıvılcım gibi").

## Bölümler

**Ana ekran (v37):** Giriş yapınca hiçbir bölüm açık değildir; ekranı bir **samuray hikâyesi** (Beyaz At'ın Yolu) doldurur ve hiçbir düğmeye basmadan kendiliğinden oynar: konuşmalar başların üstünde balonlarda, anlatım sahnenin altındaki kutuda akar; perde bitince sıradakine geçer, hikâye bitince yenisi başlar. Zor anda iki yol çıkar: birine dokunursan yolu sen seçersin, dokunmazsan birkaç saniye sonra yol kendi seçilir. Ayrı bir hikâye özeti kartı yoktur. Sahnenin üstünde hava, saat, tarih, Claude'a sor ve kapasite pili; sağ altında **Sesi aç** (anlatıcı ve müzik; kapalı başlar), **Sonraki perde** ve **Tam ekran** durur. Onun altında ikon sırası (RaDe, eşitleme bulutu, takvim, Spotify, Gmail, görünüm, ayarlar, kilit), en altta dört bölüm düğmesi sabit durur. Bir düğmeye basınca bölüm yukarı doğru açılır, sahne üstte ince bir şeride küçülür, hikâye bekler ve ikon sırası onun altına çıkar; **aynı düğmeye yeniden basınca** bölüm kapanır, hikâye kaldığı yerden sürer. **Eşitleme bulutu** durumunu çevresinin rengiyle gösterir: **yeşil** eşit, **sarı** kapalı ya da eşitleniyor (eşitlenirken yanıp söner), **kırmızı** hata. Buluta dokununca durum yazısı (ör. "Senkron açık · son: 14:02") birkaç saniye üstünde görünür; senkron açıksa aynı dokunuş hemen eşitler, kapalıysa Ayarlar'ı açar. Şirketsel'in kendi çubuğu (Merkez, Şirketler, IBAN, Personel, Menü) telefonda bölümün üstünde durur.

Ekranın altında dört bölüm düğmesi var: **Hızlı Bilgi**, **Şirketsel**, **Notlar** (Not Defteri) ve **Hikâyeler**. Her kutunun kendi rengi ve harf tarzı vardır: turkuaz eğik hız harfleri, gök mavisi zıplayan harfler, fosforlu kalem üstünde mercan harfler ve Hikâyeler'in kehribar harfleri. Kaç kayıt olduğu yalnızca ilgili bölümün içinde küçük yazar.

- **Üst şerit:** Sol üstte **hava sıcaklığı, saat ve günün tarihi** durur (telefonda tarih saatin altında). Dokununca hava yenilenir; şehir yazılmamışsa **Ayarlar**'daki şehir alanı açılır. Ortada **Claude'a sor**, sağda eşitleme durumu ve **kapasite pili** vardır. Altında **RaDe** yazısının yanında **takvim**, kendi renkleriyle **Spotify** ve **Gmail** yan yana; sağda görünüm, ayarlar ve **Kilitle** durur. Pile dokununca ne kadarının boş olduğu yüzdeyle ve hangi kayıtların ne kadar yer tuttuğu yazar. Penceredeki **Güncelle**, senkron açıksa önce eşitler, sonra yeniden ölçer ve güncellendiği saati yazar. Ölçü, şifreli dosyanın tarayıcıda yaklaşık 5 MB'lık yerine göredir; ses kayıtları ve fotoğraflar ayrı, geniş bir alandadır.
- **Gmail:** iPhone ve iPad'de Gmail uygulamasını açar (açılmazsa simgeye bir daha dokununca tarayıcıda açılır); bilgisayarda ve Android'de Gmail yeni sekmede açılır. Gmail şifresi RaDe'ye girilmez, RaDe'den Gmail'e bilgi gönderilmez.
- **Spotify:** Takvimin yanındaki yeşil Spotify simgesi, Spotify uygulamasını ya da sitesini açar. Spotify'da **Paylaş → Bağlantıyı kopyala** ile alınan liste, albüm ya da şarkı adresi buraya eklenir; **Burada çal** Spotify'ın kendi oynatıcısını uygulamanın altında açar ve uygulamada gezerken çalmaya devam eder. Spotify hesabı ve şifresi RaDe'ye girilmez. Tarayıcıda Spotify'a giriş yapılmamışsa (özellikle iPhone ana ekran uygulamasında) parçaların yalnızca kısa önizlemesi çalabilir; tamamı için **Spotify'da aç**.
- **Hızlı Bilgi:** Üç kutuyla açılır: **Diğer Şifreler** (şifre listesine gider), **Şirket Kartvizitleri** ve **Benim**; altında **Yasal Rakamlar**. **Şirket Kartvizitleri** ve **Benim** kutuların altına açılır, aynı kutuya yeniden dokununca kapanır; bir kutu açıkken altında başka bir şey (Yasal Rakamlar dahil) görünmez (v38). **Şirket Kartvizitleri**'nde önce yalnız iki düğme gelir: **Kartvizitler** ve **IBAN'lar**; birine dokununca listesi altında açılır, yeniden dokununca kapanır. **Excel listesi** ve **Excel'den ekle** şirket listesinin en sonundadır. **Benim**'de üç kapalı satır durur: **adın** (dokununca kartvizitin açılır), **IBAN'larım** (dokununca hesapların açılır) ve **Kişiler** (aile bireylerinin kimlik bilgilerine götürür). Açılan kartvizitte: bilgilerin, gönderme düğmeleri ve IBAN'ların tek bakışta görünür; hızlı paylaşmak için ek dokunuş gerekmez. Şirket satırları **tek satırdır**; dokununca olduğu yerde **aşağıya** karta açılır, **×** yine tek satıra indirir. Karttaki her bilgi satırına dokununca o bilgi kopyalanır. Telefonda sayfa kaydırılınca üstteki hava ve RaDe satırları yukarıda kalır; bölüm kutuları ve arama sabit durur.
  - **Takvim:** Hızlı Bilgi'de takvim kartı yoktur; takvim, hatırlatmalar, toplantı notları ve yaklaşanlar ikon sırasındaki **takvim** simgesinden açılır.
  - **Şahsi kartvizitim:** Tepedeki **Önizle** (ya da ada dokunmak) gidecek görseli gösterir. Altında **Paylaş**, **WhatsApp**, **E-posta** ve **Görsel kopyala**. **IBAN'larım** ayrı bir satırdır, kapalı gelir (başlığına dokununca açılır): Şirketsel'deki gibi her hesabın solunda işaret yuvarlağı, en üstte **Tümünü seç** durur. Kartvizitle yalnız işaretlediğin hesaplar gider (hiçbiri işaretlenmezse kartvizit IBAN'sız gider); seçim hatırlanır ve eşitlenir. Alttaki çubuk yalnızca işaretli IBAN'ları gönderir. Her paylaşımda (mesaj, görsel, PDF) **banka** ve **şube** adı da yazar. **Yeni IBAN kaydet** şahsi hesap ekler.
  - **Şirket Kartvizitleri:** Başlığın altında iki sekme: **Kartvizitler** ve **IBAN'lar**.
    - **Kartvizitler:** Satırın sağındaki **göz**, kartı açmadan fatura özetini önizler. Satıra dokununca kartta önce **fatura özeti** (unvan, vergi dairesi, vergi no, fatura adresi; varsa e-fatura e-postası ve fatura notu) ve **İletişim** görünür; tepede **Önizle**, altında **Paylaş**, **WhatsApp**, **E-posta**, **Görsel kopyala** (fatura özetinin görseli). **Detay** çizgisine dokununca öbür bilgiler (MERSİS, sicil, KEP, SAP…) ve IBAN'lar aşağıya iner: **Fatura bilgilerini kopyala**, **Tüm bilgileri gönder**, **Düzenle**.
    - **IBAN'lar:** Bütün şirket hesapları alt alta. En üstte ve her şirketin başında **Tümünü seç**; her şirketin başındaki **göz**, şirkete girmeden fatura özetini, İletişim'i ve IBAN'ları önizler. Alttaki çubuk **seçilenleri**, hiçbiri işaretli değilse **hepsini** tek özette gönderir: **Paylaş**, **WhatsApp**, **E-posta**, **Kopyala**. Satıra dokununca ayrıntı, yandaki düğme IBAN'ı kopyalar. **IBAN ekle** sahibi hazır seçili açılır. Şirketi silinen hesaplar **Diğer** başlığında kalır. Giden bilgi sadedir: ad soyad ya da unvan ve her hesapta banka, şube, para birimi ve IBAN (TL, USD, EUR hep birlikte). Yazı, görsel (kare kart; hesap çoksa uzar) ya da PDF olarak gidebilir.
    - **Excel listesi:** Sekmelerin altındaki yeşil düğme, bilgileri **şirket şirket, Excel görünümünde** önizler: altta **Fatura özeti**, **Tüm bilgiler** ve **IBAN tablosu** sayfaları; üstte listeye girecek şirketler, **IBAN'lar** ve **İletişim (ben)** seçilir. Hücreye dokununca o bilgi, satır numarasına dokununca satır, şirket başlığındaki düğmeyle o şirket kopyalanır. **Kopyala** tabloyu Excel'e ve e-postaya yapışacak biçimde kopyalar; **Excel indir**, **Paylaş**, **WhatsApp** ve **E-posta** da vardır. Liste ayrıca kaydedilmez; indirilen Excel dosyası **şifresizdir**.
  - **Gönderme:** Paylaş, WhatsApp ve E-posta önce **Nasıl gönderilsin?** diye sorar. Karttaki dördüncü düğme (**Görsel kopyala**) görseli (PNG) doğrudan kopyalar.
    - **Mesaj olarak:** bilgiler çerçeveli, simgeli ve başlıkları kalın düzenli bir yazı olarak gider; karşı taraf iletinin içinden kopyalar. Telefonda WhatsApp için paylaşım menüsü, e-posta için konusu ve yazısı hazır posta uygulaması açılır. Bilgisayarda **WhatsApp** uygulaması mesaj hazır olarak doğrudan açılır. Bilgisayarda **E-posta**'da renkli, çerçeveli kartvizit panoya kopyalanır ve posta uygulaması açılır: iletinin içine **Ctrl+V**. Yazı bağlantıya sığmayacak kadar uzunsa kopyalanır; açılan sohbete yapıştırılır.
    - **Kartvizit görseli:** kartın resmi gider. Telefonda paylaşım menüsüyle fotoğraf olarak; bilgisayarda görsel kopyalanır, WhatsApp ya da posta açılır: **Ctrl+V**.
    - **PDF olarak:** kartvizitle aynı görünen, yazısı seçilip kopyalanabilen PDF gider. Telefonda paylaşım menüsüyle (WhatsApp'ta yazısı ayrıca panoya alınır, e-postada iletiye de eklenir). Bilgisayarda PDF **İndirilenler**'e iner ve uygulama açılır: dosyayı sohbete sürükle ya da e-postaya ekle.
    - Bilgisayarda WhatsApp'ın doğrudan açılması için **WhatsApp masaüstü uygulaması** kurulu olmalıdır.
  - **Kartvizitin görünümü:** Mor başlık bandı, altında beş renkli şerit (mavi, lavanta, sarı, turuncu, zeytin) ve beyaz gövde; her bilgi renkli simge kutusunun yanında. İletişim kişisi ayrı bir kutu değil, kartvizitin son satırıdır: ince bir çizginin altında küçük **İletişim** başlığı, ad, telefon ve e-posta. Asıl öne çıkan şirkettir. Ekrandaki kartlar, paylaşılan görsel, PDF ve e-postaya yapışan kartvizit aynı tasarımdadır. Şirket kartvizitlerinde **RaDe** imzası yoktur; yalnızca şahsi kartvizitte vardır.
  - **Paylaşılan şirket bilgisi (fatura özeti):** Fatura unvanı, vergi dairesi, vergi no, fatura adresi, varsa e-fatura e-postası ve fatura notu, altında **İletişim** kişisi. Karttaki dört düğme, **göz**, **Önizle**, **Seç** ve **Tümü** bunu kullanır. Önizleme penceresinde **İçerik: Fatura özeti / Tümü** arasında geçilir; **Tümü** bütün bilgileri (MERSİS, sicil, KEP, SAP, telefon, web…) verir. Penceredeki **Mesaj olarak** satırı bilgileri iletinin içinde, **Dosya olarak** satırı PDF ya da görsel verir. **Beni de ekle → İletişim** ile adın ve numaran, unvanınla (boşsa Muhasebe Müdürü) **İletişim** başlığıyla eklenir; **Ekleme** seçilirse eklenmez.
  - **Birden çok şirket:** **Seç** ile istediklerini işaretle. Birden çok şirkette **İletişim** **en sonda bir kez**, son kartvizitin altında görünür (istenirse eklenmez). **Ayrı ayrı görseller** her şirketi PDF'in ayrı bir sayfasına, **Tek görselde liste** hepsini tek sayfaya koyar.
  - PDF telefonda ya da bilgisayarda hazırlanır; indirilen PDF'ler **İndirilenler** klasöründe kalır.
  - **Excel'den ekle:** Excel'de tabloyu başlık satırıyla kopyalayıp yapıştır ya da `.xlsx` / `.csv` dosyasını seç. Tanınan sütunlar: SAP, Şirket, V.Dairesi, V.D., V.No, Adres, V.Kod, Kısa İsmi, Ticaret Odası, Ticaret Sicil, Mersis, KEP, Nace, Kuruluş Tarihi, Tel, E-posta, Web; öbürleri ek satır olur. Kaydetmeden önce kontrol listesi çıkar: eksik V.D. kodu, 10 haneli olmayan vergi numarası, vergi numarasıyla uyuşmayan MERSİS. Excel'in sildiği baştaki sıfırlar geri eklenir. Aynı vergi numarası varsa yeni kart açılmaz, eskisi güncellenir.
  - Kartlar şifrelerle aynı **şifreli** dosyada saklanır ve eşitlenir; **uygulamanın koduna ya da bu herkese açık klasöre hiçbir şirket bilgisi yazılmaz**.
  - **Yasal Rakamlar:** Hızlı Bilgi'nin en altındaki başlık. Açınca dört konu alt alta, şu anki değerleri ve bir önceki döneme göre artışıyla durur: **Asgari ücret**, **SGK taban / tavan**, **Kıdem tazminatı tavanı**, **Gelir vergisi dilimleri**.
    - **Tüm yıllar tablosu:** konular alt alta, yıllar üstte (en yeni solda); tablo yana kayar, konu adları sabit durur. Yılda iki dönem olan hücrede üstte ikinci yarı yazılıdır. Konu adına ya da bir rakama dokununca ayrıntı açılır.
    - **Konu ayrıntısı:** yıl ve dönem seçilir; büyük rakam, **brütten nete döküm** (SGK ve işsizlik payı, vergi), 2025–2026 için **işverene maliyet** (2026'da teşvikli iki seçenekle), SGK'da günlük tutarlar, kıdemde damga vergisi sonrası net, vergide ücret / ücret dışı dilimler ve **yıllara göre değişim** çubukları (Net/Brüt, Tavan/Taban, dilim seçilir). Bir satıra dokununca rakam kopyalanır.
    - **Paylaşım:** **Kopyala**, **WhatsApp**, **E-posta** ve **Görsel** (lacivert kart: döküm ve yıllara göre grafik; tablonun görselinde son dört yıl). Telefonda görsel paylaşım menüsüyle gider, bilgisayarda panoya kopyalanır.
    - **Güncelle:** yıl seçilir ya da **＋ yeni yıl** eklenir; yalnızca bildiklerin yazılır. Asgari ücret brütü yazılınca net, SGK taban ve tavanı kendiliğinden hesaplanır (sarı çerçeveliler kontrol edilir). **Güncel rakamları Claude'a sor** hazır soruyu açar. Değiştirilen rakamlar şifreli dosyada durur ve eşitlenir; tabloda altın nokta ile işaretlenir, **Hazır rakamlara dön** ile geri alınır. Uygulama rakamları internetten kendiliğinden çekmez.
    - Hazır rakamlar 4 Aralık 2026'da çoğunlukla ikincil kaynaklardan derlendi (kaynaklar pencerenin altında); resmî işlemde Resmî Gazete, SGK ve Gelir İdaresi duyurularını esas al. 2027 rakamları o tarihte henüz açıklanmamıştı.
- **Diğer Şifreler ve Kişiler:** Hızlı Bilgi'nin üstündeki iki kısa yoldan açılır. Her görünümde **yalnız o bölümün kayıtları** durur; başka bölüme **Geri** (ya da telefonun geri tuşu) ile Hızlı Bilgi'ye dönüp geçilir. Hızlı Bilgi'deki arama kutusu ikisinde birden arar; yazı silinince Hızlı Bilgi geri gelir.
  - **Kişiler:** Her kayıtta **ad soyad**, **TC kimlik numarası**, **doğum tarihi**, **telefon**, **kan grubu** ve not vardır; yalnızca ad soyad zorunludur. İsimler yaşa göre renklenir (doğum tarihi yoksa gri). İsmin altında TC **3-3-2-3** boşluklu; satırın sağında yaş, altında doğum tarihi yazar. **Sıra:** kayıttaki **Listede yeri** alanından 1, 2, 3… verdiklerin en üstte durur; diğerleri yaşa göre büyükten küçüğe, doğum tarihi olmayanlar en sonda sıralanır. Soldaki iki düğme TC numarasını (boşluksuz) ve ismi kopyalar. Arama isim, TC, telefon, kan grubu, doğum tarihi ve notta arar. Doğum tarihi yazılırken noktalar kendiliğinden gelir ve yaş hemen görünür. Uygulama numaranın TC denetim kuralına uyup uymadığını söyler. Bu yalnızca yazım hatasını yakalar, numaranın kime ait olduğunu doğrulamaz. Kurala uymayan ya da zaten kayıtlı bir numara ikinci basışta yine de kaydedilir. Güncellenmemiş bir cihaz bir kişiyi düzenlese de doğum tarihi, telefon ve kan grubu silinmez.
  - **Diğer Şifreler:** Satırda solda büyük kopyalama düğmeleri (🔑 şifre, 👤 kullanıcı adı), sonra harf rozeti ve isim. İsme dokununca kayıt açılır. Ayrı bir Bankalar bölümü artık yok; eskiden **Bankalar**'a eklenen kayıtlar silinmedi, burada görünür.
  - **Aile Şifreleri** bölümü kaldırıldı: eskiden Aile'ye alınan şifreler silinmedi, **Diğer Şifreler**'de görünür. Arama büyük-küçük harfe ve I/İ farkına takılmaz (ör. “gmail”, “GMAIL” kaydını bulur).
- **Şirketsel:** Kurumsal şirket programı (`ym/` klasörü), resmî ve sade bir tasarımla. Ayrıca giriş istemez; RaDe'ye giriş yapmış olmak yeterli (doğrudan açılmaya çalışılırsa RaDe'nin giriş ekranına yönlendirir). Yer açmak için Şirketsel'de hareketli sahne şeridi gizlenir. Telefonda altta **Merkez · Şirketler · IBAN · Personel · Menü** çubuğu, bilgisayarda solda menü (orta genişlikte yalnızca simgeler) vardır. Şirketler, IBAN'lar, personel, toplantılar ve yasal rakamlar uygulamanın aynı **şifreli** kayıtlarından, yalnızca giriş açıkken okunur; burada eklenen ya da düzenlenen Hızlı Bilgi'de de görünür. Menüde **örnek** etiketli modüllerin rakamları örnek veridir.
  - **Kurumsal Merkez:** selamlama, her yerde arama, **Sunum**, **Dışa aktar** ve **Toplantı notu**; şirket, banka hesabı, personel ve en yakın yasal süre sayıları; şirket kartlarında tek dokunuşla **Fatura** (kopyala), **Paylaş** ve **IBAN**; **Yeni içerik ekle** kutusu (Şirket, IBAN, Personel, Dosya, Toplantı notu, Excel'den toplu aktarma: her biri tek dokunuş); altında yaklaşan yasal süreler, toplantılar, yasal rakamlar, doğum günleri ve son dosyalar.
  - **Her yerde ara:** büyüteç düğmesi (bilgisayarda **Ctrl+K**). Şirket, vergi no, IBAN (rakamlarıyla da), kişi, yasal rakam, sayfa ve yüklenen dosyaların satırları bulunur; sonuca dokununca açılır, yanındaki düğme kopyalar. Zil, önümüzdeki 7 günün toplantılarını, ★ doğum günlerini ve yasal sürelerini gösterir.
  - **Şirketler ve Kimlik Bilgileri:** Kartta önce **fatura özeti** ve **İletişim**, altında **Paylaş**, **WhatsApp**, **E-posta**, **Görsel kopyala**; **Detay** ile öbür bilgiler ve IBAN'lar iner. Geniş ekranda solda şirket listesi, sağda seçilen şirketin bütün bilgileri durur. **Excel çıktısı**, **Excel’den** ve **Şirket ekle** üsttedir.
  - **IBAN Listesi:** Bütün şirketlerin hesapları tek sayfada; satıra dokununca IBAN kopyalanır. **TL / USD / EUR** süzgeci seçiliyken yalnızca o para birimi paylaşılır. **Tüm şirketlerin IBAN listesi** hepsini tek seferde gönderir.
  - **Personel Listesi:** Ad, şirket, birim, görev, doğum tarihi, işe giriş, telefon, e-posta ve özel not; şirketlere göre dağılım. **★** ile işaretlediğin kişilerin doğum günü bir gün önce ve o gün uyarı penceresinde, takvimde ve bekleyenlerde notuyla birlikte çıkar; uyarı uygulama açıkken ya da girişte gelir. **Excel'den aktar** yalnızca tanınan sütunları alır; TC kimlik numarası alınmaz. Kayıtlar şifreli dosyada durur ve eşitlenir.
  - **Yasal Rakamlar:** Konuların şu anki değeri kutularda durur; kutuya, **Tüm yıllar tablosu** ya da **Güncelle** düğmesine dokununca Hızlı Bilgi'deki aynı pencere açılır. **Excel çıktısı** bütün yılları dosya yapar.
  - **Yasal Takvim:** Aylık görünümde vergi ve SGK son günleri, resmî tatiller, toplantı notları ve ★ doğum günleri. Güne dokununca altında ayrıntısı çıkar; **Toplantı notu** tam ekran toplantı sayfasını o günle açar. **Takvime aktar** önümüzdeki 12 ayın son günlerini takvim dosyası (`.ics`) yapar. Son günler kurala göre hesaplanır (hafta sonu ve resmî tatilde ertesi iş gününe kayar); süre uzatımlarını GİB ve SGK duyurularından kontrol et.
  - **Sunum:** Slaytlar (kapak, şirketlerimiz, fatura bilgileri, ayrıntılı kimlik, banka hesapları, yasal rakamlar, yaklaşan süreler, personel özeti, kapanış ve iletişim) ve şirketler seçilir. **Sunumu başlat** tam ekran açar: telefonda dikey, bilgisayarda yatay; kaydırarak ya da ok tuşlarıyla gezilir, **Görseli kopyala** slaydı panoya alır, **Kapat** ya da **Esc** çıkar. **PDF hazırla** aynı slaytları PDF yapar. Uygulama kilitlenince sunum da kapanır.
  - **Dışa aktar:** **Excel** (seçilen bölümler ayrı sayfalar: şirketler, IBAN, personel, yasal rakamlar, yasal takvim), **takvim** (`.ics`), **sunum** (PDF) ve **hazır mesaj** (şirket bilgileri ya da IBAN listesi). **Dışa aktarılan dosyalar şifrelenmez;** yalnızca güvendiğin yere gönder, işin bitince sil.
  - **Dosyalar ve Excel yükle:** `.xlsx` ya da `.csv` (en çok 10 MB; eski `.xls` değil) yüklenebilir; hepsi **Dosyalar** sayfasında ad ve satır aramasıyla durur. Dosya cihazda okunur, cihaza özel bir anahtarla **şifrelenir ve yalnızca o cihazda saklanır**: GitHub'a yüklenmez, başka cihaza gitmez. Açınca satır sayısı ve sayı sütunlarının toplamları (dosyada TOPLAM satırı varsa onunki), arama, satır ayrıntısı ve paylaşma gelir.
  - Uygulama silinir ya da **Bu cihazdaki şifreleri sil** denirse bu dosyalar da silinir; asıllarını sakla. Gerçek şirket verisi yüklemeden önce şirketinin bilgi güvenliği kurallarına bak.
- **Takvim ve hatırlatmalar:** Giriş yaptıktan sonra üst çubukta **RaDe** yazısının hemen yanında küçük bir takvim simgesi durur; üzerindeki amber sayı bekleyen uyarıları gösterir. Dokununca takvim **tam ekran** açılır.
  - **Sade takvim:** Pencerede küçük bir ay görünümü, o ayın tatilleri ve seçili günün işleri vardır; seçili günün altında **Hatırlatma**, **📝 Toplantı notu** ve **Ne yedin?** yan yana durur. Günlerdeki işaretler: kırmızı nokta bekleyen hatırlatma, sarı nokta geçmiş hatırlatma (uyarısı silindiyse gri), mavi nokta toplantı notu, alttaki turuncu nokta öğle yemeği, pasta doğum günü.
  - **Hatırlatma:** yalnız hatırlatma penceresi açılır (tarih, istenirse saat). Yuvarlak ✓ ile “yapıldı” işaretlenir; satıra dokununca düzenlenir ya da silinir.
  - **Geçmiş hatırlatmalar:** vakti geçen hatırlatma ekrana ve uyarıya gelmez, sayıya katılmaz; kendi gününde durur. O güne gidince **Uyarıyı sil** (kayıt kalır) ya da **Tamamen sil** seçilir.
  - Not Defteri hatırlatmaları (satırdan notu açılır) ile **resmî tatil ve önemli günler** de takvimde görünür ve uyarır.
  - **Uyarılar:** girişte bekleyen varsa **Hatırlatman var** penceresi açılır (aynı uyarı girişte günde bir kez); uygulama açıkken saati gelince yeniden açılır. Saati yazılı hatırlatma vaktinden 10 dakikadan fazla geçince, saatsiz olan ise ertesi gün geçmiş sayılır. Pencerede ve takvimde bekleyenler renkli başlıklarla listelenir: **Saati geldi**, **Bugün**, **7 gün içinde**, **Daha sonra** ve doğum günleri. Giriş ve kilit ekranında yalnızca **Hatırlatman var** ve sayısı görünür. Hatırlatma yazıları şifreli kalır; kilitliyken uyarabilmek için cihazda yalnızca tarih ve saatler tutulur.
  - **Toplantı notu:** Takvimde bir güne dokunup **Toplantı notu** deyince **tam ekran toplantı sayfası** açılır: tarih, saat, yer, katılımcılar, **Arşive taşı**, **+ Gündem**, **+ Karar**, **+ Yapılacak** (işaretlenebilir madde), ses kaydı, fotoğraftan yazı, takip hatırlatması, **Paylaş** ve **Telefon takvimine ekle**. Sayfanın üstündeki **yazım dili**: **Normal** (yazdığın yer), **Düz**, **Tutanak**, **Resmî**. Son üçü toplantıyı o dilde gönderime hazır gösterir (**WhatsApp**, **E-posta**, **PDF**, **Kopyala**); **Normal**'e dönünce yazmaya devam edilir. Paylaşım penceresinde de **Normal** (yalnız yazdığın gibi) seçilebilir. Takvim satırındaki paylaş düğmesi sayfayı açmadan gönderir. Toplantı notları Not Defteri'nde de durur; hepsi **Toplantı notlarım** altında toplanır. Takvimde eskiden kaydedilmiş toplantılar da aynı sayfada açılır ve ilk değişiklikte Not Defteri'ne taşınır.
  - **Ne yedin?:** Gelmiş bir günde **Ne yedin?**'e dokununca altında küçük bir alan açılır: **Yemedim** tek dokunuşla yemek günlüğüne yazılır; yedikse kısa bir not (istenirse fotoğraf) yazıp **Kaydet**. **Yemek günlüğüm** günleri sırayla gösterir; eski sürümde seçilmiş öğün işaretleri adlarıyla okunur. Yazı ve küçük resim şifreli dosyada eşitlenir; büyük fotoğraf yalnızca çekildiği cihazda kalır.
  - **Telefon ve bilgisayar:** Takvime yazdıkların iki cihazda da görünsün diye ikisinde de **senkron açık** olmalıdır. Takvimin altındaki **Eşitleme ve uyarılar** satırı durumu gösterir; dokununca **Şimdi eşitle** ya da **Eşitlemeyi aç** çıkar.
  - **Ana ekran simgesinde sayı:** o satırın içinde **Simgede sayı göster** ile izin verilir (iPhone'da uygulama ana ekrandan açılmalı). Sayı, uygulamayı son kullandığın andaki sayıdır.
  - **Kapalıyken:** uygulama kapalıyken kendiliğinden yeni uyarı gelemez. Saatinde uyarılmak istediğin hatırlatmayı yanındaki takvim düğmesiyle telefon takvimine ekle.
  - Takvim hatırlatmaları şifrelerle birlikte şifreli saklanır ve eşitlenir. Güncellenmemiş eski bir cihaz bunları göstermez ama silmez.
- **Not Defteri:** Tek bir yazma kutusu vardır: yaz, **mikrofonla** konuş ya da **kamerayla** fotoğraftan yazı al; üçü de **aynı nota** eklenir. Kutunun altında solda Ses ve Foto, sağda **Kaydet** durur. **Kaydet** deyince not alttaki listeye küçük bir satır olarak geçer. Not Defteri'nde yazılar ince ve diktir (kalın, eğik yazı yoktur).
  - **Liste:** Notlar **aylara göre** toplanır, her ayın başlığında not sayısı yazar. Her satırda tek düğme vardır: **Arşive taşı**. Satıra dokununca not **doğrudan düzenlenebilir** açılır; **Paylaş** notun içindedir. Beş ya da daha çok not olunca arama kutusu çıkar. (Eski sürümlerdeki Kişisel / Tüzel ayrımı, durum işareti, satırdaki Kopyala ve Paylaş simgeleri ile "Seç ve taşı" kaldırıldı; notların kendisi yerinde durur.)
  - **Arşiv:** **Arşive taşı** (not penceresinde de vardır) notu arşive gönderir; yanlışlıkla olduysa altta bir süre **Geri al** durur. Arşiv, listenin sonunda **tek düğmedir** ve kaç not olduğunu yazar ("Arşiv · 3 not"); dokununca notlar altında **taşındıkları tarihe göre sıralı** (en yenisi üstte, sıra numaralı) ve **soluk** açılır, üstleri çizili değildir. Arşivdeki notlar **kilitlidir**: değiştirmek için nota dokunup **Kilidi aç ve değiştir** denir. **Arşivden çıkar** notu yeniden listeye alır. Aramada arşivdeki eşleşmelerin sayısı düğmede yazar.
  - **Kaydetmeden önce:** **Kaydet**'e basana kadar yazılan yalnızca **o cihazda, şifreli** durur: listeye girmez, öbür cihaza gitmez; uygulama kilitlense ya da kapansa da yazı alanında geri gelir. **Tamamını sil**, hiçbir şeyi kaydetmeden yazıyı, ses kayıtlarını ve fotoğraftan okunan yazıyı siler.
  - **Yazı:** Konuşarak yazmak için telefonda klavyedeki 🎤 simgesine, bilgisayarda **Win+H** tuşlarına basılır.
  - **Ses:** **Ses**'e dokununca kayıt başlar ve düğme **Durdur** olur; durdurunca kayıt yazı alanının altına eklenir (tek kayıt en çok 15 dakika). Kayıt sürerken **Kaydet**'e basılırsa kayıt durdurulup nota eklenir; uygulama arka plana geçerse o ana kadarki ses saklanır. Kayıtlar dinlenir, paylaşılır, silinir. **Ses kayıtları yalnızca kaydedildiği cihazda, şifreli durur;** öbür cihazda notun yazısı ve kaydın nerede olduğu görünür. Şifreli yedekte ses yoktur; önemli kayıtları **Paylaş** ile ayrıca sakla.
  - **Yazıya çevir:** Her ses kaydının altındaki düğme, kayıttaki konuşmayı yazıya çevirip nota ekler. **Çevirme cihazın içinde yapılır; ses hiçbir yere gönderilmez.** Açık kaynaklı Whisper (küçük "base" modeli) uygulamanın kendi dosyalarındadır: ilk kullanımda bir kez yaklaşık 90 MB iner (Wi-Fi'de yapmak iyi olur), sonra internetsiz de çalışır. Küçük bir model olduğu için Türkçede hata yapar: temiz yapay sesle denemede kabaca her on sözcükten biri yanlıştı; gerçek, gürültülü ya da hızlı konuşmada hata artabilir. Sayıları ve isimleri mutlaka kontrol et. Belleği az ya da eski telefonlarda yavaş olabilir ya da çalışmayabilir.
  - **Foto:** Dokununca küçük simgelerle **Kamera** mı **Ekran görüntüsü** mü diye sorar. Telefonda Kamera kamerayı açar, Ekran görüntüsü telefonun görsellerinden seçtirir; bilgisayarda web kamerası, ekran ya da pencere alıntısı veya **Dosya** seçilir (ekran alıntısı yazı alanına **Ctrl+V** ile de yapıştırılabilir). Yalnızca **net okunan** yazı eklenir; okunamayan yerler atlanır (…), anlamsız harf yığını yazılmaz. Gölgeli ya da tek yandan ışık alan çekimlerde ışık okumadan önce dengelenir. **Okuma cihazın içinde yapılır; fotoğraf hiçbir yere gönderilmez ve saklanmaz.** Okuma motoru (açık kaynaklı Tesseract) uygulamanın kendi dosyalarındadır; ilk kullanımda en çok 6 MB iner, sonra yeniden inmez. Rakamları ve isimleri mutlaka kontrol et: eğik ya da bulanık fotoğrafta hata artar, el yazısını iyi okuyamaz.
  - **Not penceresi:** Başlık, **Arşive taşı**, **Ses kaydet**, **Fotoğraf oku**, **Listeye çevir**, **Hatırlatma**, **Üste sabitle** (not en üstte durur), **Claude’a sor** ve **Paylaş**. Altta **Kaydet** ve pencere açıldığındaki hâle döndüren **Geri al** vardır.
  - **Yapılacaklar:** **Listeye çevir** notun satırlarını işaretlenebilir maddelere çevirir (**Yazıya çevir** geri döndürür).
  - **Hatırlatma:** Tarih ve istenirse saat seçip **Takvime ekle** deyince takvim dosyası (.ics) hazırlanır; telefonun ya da bilgisayarın takvimi hatırlatır (takvimde notun yazısı da görünür).
  - **Paylaşım:** Satırın yanındaki paylaşım simgesi ya da not penceresindeki **Paylaş**, **Düz not, Toplantı tutanağı, Resmî yazı, Bilgi talebi** kalıplarının seçildiği pencereyi açar. Giden yazıda **yalnızca notun bilgisi** vardır; altına imza ya da kartvizit eklenmez. Yazı gönderilmeden önce düzeltilebilir; WhatsApp, e-posta, antetli ve kopyalanabilir PDF ya da kopyalama ile gider, istenirse yeni not olarak saklanır. Bu cihazdaki ses kayıtları da buradan gönderilir.
  - Yazı notları şifrelerle aynı **şifreli** dosyada durur ve eşitlenir. Önceki sürümde nota verilen sınıf artık gösterilmez ama notla birlikte saklanır. Güncellenmemiş eski bir cihaz notları göstermese de silmez.
- **Claude’a sor:** Uygulamada bir kelime, cümle ya da satır **seçince** altta **Claude’a sor** düğmesi çıkar (Şirketsel'de de). Bir alana **uzun basınca** (telefonda parmakla, bilgisayarda fareyle) alan işaretlenir ve **Kopyala / Claude’a sor** çıkar; telefonda ayrıca **Metni seç** ile yalnız bir parçası seçilir. Üst şeridin ortasındaki **Claude** simgesi küçük bir soru alanı açar; seçili yazı oraya kendiliğinden gelir. Not penceresindeki **Claude’a sor** seçili parçayı, seçim yoksa notun yazısını alır. Açılan pencerede **Araştır, Açıkla, Çevir, Özetle, Düzelt** seçilebilir; gidecek yazı görülür, düzeltilir, istenirse soru eklenir. Uygulama Claude'da gönder düğmesine basamaz; göndermeyi sen yaparsın.
  - **Claude uygulamasında sor**, Claude uygulamasını soru yazılı olarak açar. Bu bağlantı bilgisayardaki Claude uygulaması için belgelenmiştir; telefonda açılmazsa ya da soru boş gelirse soruyu yapıştır ya da öbür düğmeyi kullan. **Tarayıcıda sor**, claude.ai'yi açar (bilgisayarda ayrı küçük bir pencerede); soruyu oraya yapıştırıp gönder. İki yolda da soru önce **panoya kopyalanır**; hiçbir internet adresine yazılmaz. Cevap Claude tarafında, ayrı pencerede görünür; Claude hesabı gerekir.
  - Gönderdiğin yazı Claude'a (Anthropic) gider. Yazıda TC kimlik numarasına benzeyen bir sayı, IBAN, kart numarası ya da şifre gibi bir bilgi varsa uyarır ve göndermek için ikinci dokunuş ister. **Kişiler** ve **Diğer Şifreler** listelerinde, giriş, parola ve ayar pencerelerinde düğme hiç çıkmaz.
- **Hikâyeler:** Üstte altı başlık kutusu: en üstte **Kısa Hikâyeler** stüdyosu ve **Sesli Hikâyeler**; altında **Günlük Hikâyeler**, **Samuray Hikâyeleri**, **Çöp Adam Oyunu** ve **Özdeyişler**. Her kutuda kaç eser, hikâye, bölüm ya da oyun olduğu yazar.
  - **Sesli Hikâyeler** (v52): “KISA HİKÂYELER – Ramazan Demirel” kanalının **25 hikâyesi**, Ramazan'ın kendi sesiyle (toplam yaklaşık 59 dakika). Üstte öne çıkan hikâye (ya da **Kaldığın yerden**), **Hepsini art arda**, sonra **İlk yayın sırası** ve beş kategori yana kayan raflarda; dinlenenlerde **✓ Dinlendi** yazar. Hikâyeye dokununca tam ekran oynatıcı açılır: sahne görselleri yavaş kamera hareketiyle değişir, açılış kartı, sese oturan altyazı, özgün şiir dize dize ve sonda **künye** (kaynak, şiir, anlatım, müzik ve lisansı). İlerleme çubuğunda sahne çentikleri, önceki/sonraki sahne, hız (0,85×–1,3×) ve müzik düğmesi var; düğmeler birkaç saniye sonra söner, dokununca gelir. Arka plan müziği 20 hikâyede Wikimedia Commons'tan lisanslı bir kayıttır (kamu malı, CC0, CC BY), kalan 5'inde hikâyenin duygusuna göre tarayıcıda üretilir; anlatım sürerken kısılır. Telefonun kilit ekranından da oynatılır/duraklatılır. Kaldığın yer ve dinlenenler yalnızca o cihazda tutulur.
  - **Kısa Hikâyeler · içerik stüdyosu** (“KISA HİKÂYELER – Ramazan Demirel”, Edisyon 01): Tarihi Şahsiyetler, Büyük Aşklar, Roman Kahramanları, Şiirlerin Hikâyeleri ve Özgün Kısa Hikâyeler; her birinde 5, toplam **25 eser**. Yarım kalan eser **Kaldığın yerden devam et** kartında durur. Bir eser seçilince beş adım açılır:
    - **Senaryo:** beş sahnelik hikâye (düzenlenebilir), eserin özgün şiiri, varsa kamu malı asıl metin, tarihî ve edebî arka plan, kurgu ve telif notu, özel not; hikâyeyi ya da bütün paketi kopyalama.
    - **Görsel:** dikey 9:16 ya da yatay 16:9; her sahne için görsel komutu ve hareket-kamera komutu (İngilizce; görsel ya da video üreten uygulamalara yapıştırılır). Üretilen görseller sahnelere eklenir, kamera hareketi seçilir.
    - **Ses:** her sahneyi ve şiiri burada kendi sesinle kaydet ya da dosya yükle; ses klonlama uygulamasından indirilen tek parça anlatım da yüklenebilir.
    - **Video:** görseller (yavaş kamera hareketiyle), ses, fon müziği ve altyazı **bu cihazda** birleşir: 720p, 1080p ya da 4K (deneme). Video gerçek zamanlı oluşur. Fon müziği uygulamanın kendi ezgileri, tarayıcıda seslendirilen kamu malı klasikler ya da izinli kendi dosyan olabilir.
    - **Yayın:** hazır videoyu izle, paylaş ya da indir; yayın künyesi ve paylaşım açıklaması hazır gelir ve düzenlenir; son kontrol listesi ve **Yayınlandı** işareti.
    - Uygulama kendisi ses klonlamaz, görsel üretmez ve sosyal medyaya göndermez. Metin değişiklikleri ve ilerleme şifreli dosyada durur ve eşitlenir. **Görseller, ses kayıtları, müzik ve videolar yalnızca eklendikleri cihazda** şifreli saklanır; yedeğe ve senkrona girmez.
  - **Özdeyişler:** Kendi sözlerinin arşivi; hazır söz yoktur. Boş kutuya yaz, istersen **Kimden** ekle, **Kaydet**: söz tarihiyle arşive girer. **Kopyala**, **Paylaş**, **Düzenle**, **Sil**. Sözler şifreli dosyada durur ve eşitlenir.
  - **Günlük Hikâyeler:** Yılın her gününe bir hikâye (365, artık yılda 366), her biri beş bölüm. Üstte beş başlık tek sıradır (Kısa, Günlük, Samuray, Oyun, Özdeyiş). **Bugünün hikâyesi** büyük kartta; bölüm adına dokununca hikâye o bölümden başlar. Altında **Kaldığın yerden** satırı son açtığın hikâyeyi kaldığın bölümden sürdürür (yalnızca o cihazda tutulur; hikâye bitince silinir). Yılın hikâyeleri **tek listedir**, bugünden başlar: **Ara** kutusu (ör. “29 Ekim”), tür çipleri (Özel günler, Yolculuklar, Geziler, Ev hâli, İş günleri) ve zaman çipleri (dört mevsim, on iki ay) birlikte süzer; **Daha fazla göster** listeyi uzatır. Oynatıcıda sahne ekranı kaplar, yazı küçük bir panelde durur, **Yazıyı gizle** ile yalnız oynatma düğmeleri kalır. Her gün beş bölümdür; her bölümün kısa anlatımı, sahnedeki insanların konuşmaları, ortam sesi ve müziği vardır.
  - **Samuray Hikâyeleri · Beyaz At’ın Yolu:** Geniş hasır şapkalı, atkısı rüzgârda savrulan samuray Ren ve beyaz atı Haku'nun hikâyeleri. **6 yolculuk** adıyla listelenir; birine dokununca o yolda yeni bir hikâye başlar. **✦ Yeni hikâye** her seferinde yeni bir yol kurar: mürekkep çemberli açılış perdesi, yola çıkış, bir karşılaşma, zor bir an (yolu sen seçersin), sonuç, varış ve **Yolun sözü**. Sahne tam ekran oynar; sisli dağ, bambu, köprü, köy, sahil, kar ve gece sahneleri vardır. Zor anda kamera yaklaşır, görüntü kararır, davul vurur; sonda gün batımında dev güneşin önünde duran samuray ve atı görünür. Hikâyeyi **anlatıcı Ramazan** okur; yazı sesle birlikte akar, zor anda soruyu ve seçenekleri, sonda yolun sözünü söyler. Müzik hikâyenin anına göre değişir (yol, huzur, gerilim, zafer, son); orman, yağmur, kar, deniz ve gece sesleri, nal, kişneme, kılıç, davul, tapınak çanı ve gök gürültüsü eklenir. 🎵 ezgi ve sesleri, 📣 anlatıcıyı açıp kapar (anlatıcı konuşurken ezgi kısılır). Anlatım, ezgi ve sesler [ElevenLabs](https://elevenlabs.io) ile ücretli pakette üretildi (ezgiler de ses efekti modeliyle) ve `ses/samuray/` klasöründedir. İlk dinlemede indirilip saklanır, sonra internetsiz de çalar; açılamazsa cihazda üretilen sesler ve cihazın Türkçe sesi devreye girer. Beğendiğini **Deftere kaydet** ile saklar (şifreli, eşitlenir), **Paylaş** ile metin olarak gönderirsin. İlham: *HAKUBA（白馬）* (YouTube); videodan görüntü ya da ses alınmadı.
  - **Çöp Adam Oyunu · Çöp Adam’ın Günü:** Günün **8 bölümü** ve **5 mini oyun** (saklambaç, balon patlatma, top yakalama, elma toplama, evrak damgalama) listelenir: bir bölüme dokununca gün oradan sürer; mini oyunlar kayıtlı günü ve yıldızları değiştirmez. **Nasıl oynanır?** açılır kapanır. Parmakla ya da fareyle oynanır. Karanlık odada lamba ipini aşağı çekince sahne açılır; sabah yorgan üstünden çekilir. Çöp Adam baloncuklarla konuşur; ses açılınca konuşmayla birlikte cızırtı sesi çıkar. Mevsim ve kıyafet gün gün değişir; yolda karşısına kar, nehir, dağ, arı gibi engeller çıkar ve nasıl aşacağını sana sorar. İşte ve evde küçük oyunlar vardır; evde eşi ve iki kızıyla konuşurlar, **Ne konuşuyorlar?** ile konuşma yazıyla görülür. **Napıyorsun?** diye sorunca o ana göre cevap verir; **Anlamadım** denince söylediği yazıyla açılır. İlerleme her günün sonunda cihazda saklanır.
  - **Tam ekran:** sahne bütün ekranı kaplar, anlatım altyazı olur; düğmeler birkaç saniye sonra gizlenir, dokununca geri gelir. **Yazıyı gizle** altyazıyı kapatır, **Küçült** çıkar. Tarayıcı izin verirse (ör. bilgisayarda) gerçek tam ekran açılır; vermezse sayfanın tamamını kaplar. **İzle** penceresindeki **Günün hikâyesi** de tam ekran açar.
  - **Ortam sesi:** her bölümde sahnenin yerine, saatine, mevsimine, havasına, hayvanlarına ve eşyalarına göre ses çalar: sahilde dalga ve martı, köyde horoz ve koyun çanı, ormanda kuşlar ve ağaçkakan, çarşıda uğultu, trende tıkırtı, vapurda düdük, ofiste klavye, mutfakta cızırtı, kamp ateşinde çıtırtı, yağmur ve gök gürültüsü… Dalga işaretli düğmeyle kapatılır. Sesler tarayıcıda üretilir; hazır ses kaydı kullanılmaz. Anlatıcı konuşurken kısılır.

### v41: Soyağacı, Kişisel Bütçe ve Şirketsel raporları

- **Soyağacı:** Ana ekranda portrenin yanındaki altın **Bayat damgası** bir düğmedir; dokununca soyağacı büyük bir pencerede açılır. Ağaç üç boyutludur: sürükleyince döner, iki parmakla ya da **+ / −** ile yaklaşır ve uzaklaşır, kişiye dokununca kartı açılır. Altta anne ve baba (kökler), ortada kişinin kendisi, üstte çocukları dallanır; her kişi ve ailesi bir daldır. Kişi kartında **Ayrıntı** (doğum tarihi ve yeri, yaşadığı yer, mesleği, eşi, çocukları, annesi, babası, kardeşleri), **Yakın ekle** (annesi, babası, eşi, çocuğu, kardeşi) ve **Düzenle** vardır. Her kişiye fotoğraf eklenebilir; fotoğraf küçültülerek kaydın içinde saklanır ve yaklaştıkça madalyonda görünür. Ağaç, kişi ve bilgi girildikçe yeşillenir (başlıkta yüzdesi yazar). Zemin, Şambayat (Besni · Adıyaman) çevresinin gerçek yükseklik verisinden çizilmiş bir kabartma haritadır; gündüz gökyüzü ve bulutlar, gece görünümünde yıldızlar ve hilal vardır. Kişiler şifrelerle birlikte **şifreli saklanır ve eşitlenir**; kodun içinde hiçbir aile üyesinin adı yoktur. Giriş ekranındaki damga yalnız süstür, dokunulmaz. Kilitlenince adlar, fotoğraflar ve çizim ekrandan ve bellekten silinir.
- **Kişisel Bütçe:** **Hızlı Bilgi › Benim** altında, IBAN'larım ile Kişiler arasında durur; satırda bu ayın gideri ve geliri yazar. Dokununca bütçe penceresi açılır: üstte **ay** (‹ ›) ve **Ay / Yıl** seçimi, üç kutuda **Gelir**, **Gider** ve **Kalan** (gider geliri aşarsa **Açık**), altında son altı ayın (yıl görünümünde on iki ayın) gelir-gider sütunları. **Giderler** kalem kalem gelir (Doğalgaz, Elektrik, Su, Telefon, İnternet, Kira · Aidat, Market, Akaryakıt, Ulaşım, Yeme · İçme, Sağlık, Eğitim, Giyim, Kredi · Kart, Sigorta · Vergi, Eğlence, Diğer): her kalemin tutarı, payı ve çubuğu görünür; kaleme dokununca o kalemin son altı aydaki tutarları ve kayıtları açılır. En altta üç düğme sabit durur: **Fotoğraf çek**, **Gider yaz**, **Gelir yaz**. **Fotoğraf çek** kamerayı açar; fatura ya da fişin fotoğrafı cihazda okunur (Not Defteri'ndeki okuma motoruyla), **tutar, tarih ve kalem forma yazılır**, kontrol edip **Kaydet**'e dokunmak yeter. Form fotoğraf okunurken de açıktır; elle yazılan alanın üstüne yazılmaz. Fotoğrafın kendisi saklanmaz ve cihazdan çıkmaz. Kayda dokununca düzenlenir; silme iki dokunuşladır. Kayıtlar şifrelerle birlikte şifreli saklanır ve eşitlenir; kilitlenince tutarlar ekrandan ve bellekten silinir.
- **Şirketsel kutuları ve Raporlar:** Telefonda Şirketsel yalnız kutularla açılır (Şirket, Banka hesabı, Personel, Yasal süre, Yasal rakamlar, Raporlar, Toplantılar, Dosyalar, Dışa aktar, Diğer modüller); her kutu bir ana başlıktır. **Raporlar** altında üç rapor kutusu vardır: **Vergi Ödeme İcmali**, **Teminat Mektupları** ve **Kullanılan Araçlar**. Her rapor, ilgili Excel dosyası uygulamanın içinden bir kez yüklenince çizilir (**Excel yükle**); dosya cihazda şifreli saklanır, hiçbir yere gönderilmez ve her cihaza ayrı yüklenir. Görünümler: **Tümü**, **Şirket** (araçlarda **Lokasyon**), **Karşılaştır** ve teminatta **Vadeler**, araçlarda **Süreler**. Her görünüm rakam kutuları, çubuklar, halka ve sütun grafikleri ile renkli tablolardan oluşur. **Paylaş**: görünümün görseli (paylaş, indir, kopyala), bütün görünümlerin PDF'i ve tabloların Excel'i. Vergi icmalinde ölçü **VERGİ** sütunudur (gecikme zammı ayrıca gösterilir), yıllar aynı aylar üzerinden karşılaştırılır; teminatta para birimleri birbirine çevrilmez.

### v43: Soyağacı maket görünümü

Soyağacının görünümü ve kullanımı yenilendi (v41'deki anlatımın yerini alır); kayıtlar ve form aynıdır.

- **Herkes yerinde durur:** Ağaç artık dokunulan kişiye göre yeniden dizilmez. Soyun en eski atası gövdenin tepesindedir; her çift bir dalın ucunda yan yana durur, çocukları o daldan yukarı dallanır. Evlilikle gelen kişinin kendi ailesi kayıtlıysa yanına ayrı bir ağaç dikilir ve iki ağaç **altın bir dalla** birleşir.
- **Maket:** Düşük poligonlu ağaçlar Şambayat kabartma haritasının üstünde, yuvarlak bir kaidede durur. Her kuşağın bir rengi vardır; aynı renk zemindeki halkada, kişinin rozetinde ve kartında görünür. Bilgi girildikçe dallar yapraklanır; vefat edenlerin yaprağı soluk, rozeti içi boş çizilir.
- **Etiketler:** Kişiler dalların ucunda birer düğmedir. Uzaktan yalnız rozet (fotoğraf ya da baş harfler), yaklaştıkça ad, yakından tam ad ve yıllar görünür; arkada kalan etiket küçülür, adlar üst üste binmez.
- **Kart:** Kişiye dokununca bakış ona kayar ve kartı açılır (geniş ekranda sağda, telefonda alttan). Kartta kaçıncı kuşak olduğu, **bana göre yakınlığı** (Annem, Dedem, Halam, Yeğenim, Kayınpederim…), bilgileri, yakınları (dokununca o kişiye gidilir), **Bilgileri düzenle** ve her zaman görünen **Akraba ekle** düğmeleri (Anne, Baba, Eş, Kardeş, Çocuk) vardır.
- **Gezinme:** Sürükleyince döner; tekerlek, iki parmak ya da **+ / −** ile yaklaşır; **Bütün ağaç** hepsini ekrana sığdırır, **Ben** kendi kartını açar, **Herkes** listede arar. Bir süre dokunulmazsa maket yavaşça döner.
- Çizim cihazın ekran kartıyla (WebGL) yapılır; dışarıdan hiçbir kitaplık yüklenmez. Üç boyut açılamayan cihazda aynı etiketler kuşak kuşak düz bir listede gelir.

### v44: Soyağacında tablo ve harita, raporlarda icmal tabloları

- **Soyağacı üç görünümle açılır:** **Tablo**, **3B maket** (v43) ve **Harita**. Son seçilen görünüm cihazda hatırlanır. Sağ altta küçük bir rakam ağaçtaki kişi sayısını gösterir.
- **Tablo:** Kuşaklar yatay şeritlerdir, soy yukarıdan aşağıya dallanır; eşler yan yana, çocuklar bir alt şeritte durur. Evlilikle bağlanan öbür soy yanda ayrı durur ve kesikli altın bir çizgiyle bağlanır. Sürükleyince kayar, tekerlek ya da iki parmakla yakınlaşır.
- **Kişinin kendi soyu:** Kişiye dokununca ana tablo buğulanır, kartta o kişinin **kendi soy ağacı** (anne babası, eşi, çocukları, torunları) açılır ve ışıklı bir yol kartı tablodaki yerine bağlar. Küçük ağaçtaki kişilere dokunarak ilerlenir; kartın başındaki **gelinen yol** (Ana tablo › … › kişi) ile geri dönülür. Bilgi düzenleme ve akraba ekleme buradan yapılır.
- **Harita:** Türkiye'nin elle sadeleştirilmiş iki boyutlu çizimi (dışarıdan harita verisi yüklenmez). Ağacın kökü Şambayat'tadır; dallar kişilerin **yaşadığı yere** (yazılmamışsa doğduğu yere) uzanır, yer adındaki rakam orada yaşayanların sayısıdır. Yere dokununca orada yaşayanlar ve orada doğanlar, kişiye dokununca Şambayat'tan o kişiye giden dal ve **doğduğu yerden yaşadığı yere** kesikli bağ görünür. Yer, kişinin formundaki "Doğum yeri" ve "Yaşadığı yer" alanlarındaki il (Adıyaman için ilçe) adından bulunur; bulunamayan yerler "Harita dışı" altında toplanır.
- **Ayarlar:** En altta bu cihazda çalışan **sürüm numarası** yazar.
- **Raporlarda icmal tablosu:** Lacivert başlıklı, koyu grup satırlı, noktalı alt satırlı ve toplam satırlı tablo; satıra dokununca alt kırılımı açılır.
  - **Vergi Ödeme İcmali › İcmal:** beyanname türü › şirket › ay (ya da şirket › tür › ay); vergi, damga vergisi, pay, önceki yılın aynı dönemi ve değişim. İkinci tablo **aylık seyir**dir: her ay bir önceki aya göre ▲▼ yüzdesiyle, en yeni ay sarı sütunda.
  - **Teminat Mektupları › İcmal:** şirket › banka (ya da tür, muhatap) › mektup; alınan ve verilen adet ve tutarlar. **Vadesi geçen mektuplar** şirket bazında listelenir; şirkete dokununca müşteriler (muhatap), müşteriye dokununca mektupları ve ayrıntısı açılır (Vadeler görünümünde de vardır).
  - **Kullanılan Araçlar › Özet:** şirket (dosyada yoksa lokasyon) × kullanım amacı tablosu (makam, acil… kaç araç) ve **hangi araca kim biniyor** listesi. Aracı kullanan kişi ve şirket, dosyada KULLANICI / ARACI KULLANAN / ZİMMETLİ / SÜRÜCÜ ve ŞİRKET başlıklı sütunlar varsa okunur.
  - İcmal tabloları paylaşım görseline, PDF'e ve Excel çıktısına da girer (grup satırları ve ilk alt kırılım).

### v45: Soyağacında yeni görünüş, akrabalık, Kişiler listesi ve harita yolculuğu

- **Üst sıra:** Tablo · 3B maket · Harita · **Kişiler** · **Tüm** · **Ben** · **Renk** · **Tam sayfa**. Soldaki + − düğmeleri kaldırıldı; yakınlaştırma tekerlekle ya da iki parmakla yapılır. **Tam sayfa** başlığı gizler, pencere bütün ekranı kaplar; tablo ve harita çok daha uzağa ve yakına gidebilir.
- **Tablo:** Kutular yenilendi (solda yuvarlak rozet, adlar kitap yazısıyla). **Erkek** kutuları serin mavi, **kadın** kutuları sıcak gül tonundadır. Kardeşler tam doğum tarihine göre soldan sağa, kuşaklar yukarıdan aşağıya dizilir; çiftte erkek solda, kadın sağdadır ve aralarında iç içe iki halka durur. Arkada Bayat damgası vardır. **Renk** düğmesi üç artalan arasında gezer: **Gün** (güneş ve altın), **Gök** (gök mavisi ve yıldızlar), **Kilim** (turkuaz ve toprak kırmızısı dokuma). Bayat adı kaynaklarda "devletli, nimeti bol" diye geçer; renkler belgelenmiş bir boy rengi değil, bu anlamdan ve Gün Han soyundan yola çıkan bir yorumdur.
- **3B maket:** Dal bir ailedir, yaprak bir kişidir. Kendi ailesi olmayan çocuk ana babasının dalında bir yapraktır; ailesi olan çocuk o daldan çıkan yeni bir daldır. Bilgi girildikçe yaprak büyür ve koyulaşır, vefat edenin yaprağı sararır. Eşlerin dalını altın bir halka sarar. En yaşlı kuşak en alttadır.
- **Kişi kartı:** Doğum tarihi gün ay yıl olarak (12 Haziran 1987), yaşadığı **il ve ilçe** ("Yaşadığı yer" alanına "Bornova, İzmir" gibi yazılır), **eşinin** doğum tarihi, doğum yeri ve mesleği, **akrabalık** (bana göre ve bir önce bakılan kişiye göre).
- **Akrabalık:** Adlar artık kişinin cinsiyetine göre seçilir (erkek büyükbaba "anne" hanesine yazılmış olsa bile dede olarak görünür; cinsiyet yazılmamışsa eşinin cinsiyetinden çıkarılır). Kişi kartındaki "Akrabalık karşılaştır" ya da Kişiler listesindeki **Çoklu seç** ile en çok 6 kişi seçilir; aralarındaki akrabalık iki yönden yazılır ("A, B'nin dedesi" / "B, A'nın torunu").
- **Kişiler:** Yaş sırasıyla (en yaşlıdan gence) yukarıdan aşağıya açılan saydam liste. Kişiye dokununca tabloda yeri gösterilir, haritada yolculuğu başlar.
- **Harita:** Yedi coğrafi bölge ayrı renktedir. Yaklaşınca il sınırları, il adları, ana nehirler, göller, dağlar ve Adıyaman ilçeleri belirir (il sınırları il merkezlerine göre yaklaşık bir bölmedir; nehirler ve dağlar kabaca çizilmiştir, harita verisi yüklenmez). Kişi seçilince harita **doğduğu yere** odaklanır, sonra büyüyerek **yaşadığı yere** gider; kişinin işareti aynı yolu izler.
- **Bayat damgası:** Giriş yapıldıktan sonra damganın sağ altında ağaçtaki kişi sayısı yazar; kilitlenince silinir.

### v46: Soyağacında aile renkleri, sesli özet, yavaş yolculuk, il / ilçe / not

- **Üst sıra:** Telefonda iki düzgün satırdır, düğmeler taşmaz. **Tam sayfa / Küçült** düğmelerin yerini değiştirmez; o an ortada ne görünüyorsa ve ne kadar yakınsa öyle kalır. Yeni **Ses** düğmesi sesi açıp kapatır (seçim hatırlanır).
- **Tarih:** Her yerde aynı biçimde yazılır: **gg.aa.yyyy** (12.06.1987). Formda yalnız rakam yazmak yeter (12061987), noktalar kendiliğinden konur; yalnız yıl (1987) da yazılabilir. Olmayan bir tarih (31.02) kaydedilmez.
- **Form:** "Yaşadığı yer" ikiye ayrıldı: **Yaşadığı il** (81 ilden öneri gelir) ve **İlçe**. Yeni **Not** alanı vardır (600 harfe kadar). Eski kayıtlardaki "Bornova, İzmir" yazısı kendiliğinden il ve ilçeye ayrılır.
- **Çekirdek aile renkleri:** Anne, baba ve çocukları aynı renk tonundadır. Kendi ailesini kuran kişinin kutusu, geldiği ailenin renginden kurduğu ailenin rengine geçer; çizgiler de ailenin rengindedir. Kadın-erkek ayrımı kutunun çerçevesinde kalır. Yedi renk Bayat renklerinden seçilmiştir (al, turkuaz, kehribar, gök mavisi, altın, çimen, mor).
- **Kişi kartı:** Başlık gök mavisinden ailenin rengine geçer; yazılar kitap yazısıyla, ara başlıklar eğik yazıyla. "Kendi soy ağacı" artık yalnız anne babayı değil, kayıtlı **bütün ataları** gösterir. Not, kartın altında ayrı bir kutuda durur.
- **Kişiler listesi:** Ad kısaltmaları kaldırıldı; satırın başında ailenin renginde ince bir şerit vardır.
- **Harita:** Bölge renkleri Bayat tonlarına çekildi. Kıyıda köpük, akan nehirler, süzülen bulutlar, salınan yapraklar ve kökte atan bir ışık vardır (saniyede yaklaşık 20 kare; cihazda "hareketi azalt" açıksa hiçbiri oynamaz). **Yolculuk** yavaşladı: yol beyaz zemin üstünde al kesiklerle çizilir, gidilen kısım altın rengiyle parlar; işaretin üstünde kişinin **adı** ve "nereden → nereye" yazar. Kişi kartından "Haritada göster" denince kart küçülür, harita Şambayat'a yaklaşır, sonra yükselip doğum yerine, oradan yaşadığı yere gider; varınca kart geri açılır.
- **Ses:** Kişi kartındaki **Dinle** kişiyi özetler (doğum tarihi ve yeri, yaşı, yaşadığı yer, mesleği, anne babası, eşi, çocukları, notu). **Çoklu seç** ile birden çok kişi seçilince aralarındaki akrabalık sesli söylenir. Yolculukta hafif bir rüzgâr ve varışta iki notalık bir çıngırak duyulur (ses dosyası yoktur, tarayıcıda üretilir). Konuşma **yalnız cihazın kendi Türkçe sesiyle** yapılır; internet üzerinden çalışan sesler, adlar cihazdan çıkmasın diye kullanılmaz (cihazda yerel Türkçe ses yoksa bir uyarı görünür).
- **Bayat damgası:** Kişi sayısı artık kırmızı değil, koyu zemin üstünde altın rengiyle, göze batmadan durur.

### v47: Soyağacında kendinden sonra gelenler, çekirdek aile kutuları, dikey tablo, yeni anlatım, hızlı giriş

- **Kişi kartı:** Başlığın altında **"Kendisinden sonra N kişi"** yazar: çocukları, torunları, torunlarının çocukları… hepsinin toplamı (evlilikle gelenler sayılmaz). Dokununca kuşak kuşak kimler olduğu açılır; adlara dokununca o kişinin kartına geçilir.
- **Kişiler listesi:** Her satırın sağında iki sayı vardır; başlıkları **Yaş** ve **Çocuğu**. İkincisi, o kişiden sonra gelenlerin (çocuk, torun…) toplamıdır.
- **Çekirdek aile:** Listenin üstündeki düğme herkesi çekirdek ailelere ayırır. Her aile (anne, baba, çocukları) kendi renginde bir çerçevenin içindedir; başlığında çocuk sayısı ve "kendilerinden sonra N kişi" yazar. Kendi ailesini kuran çocuk iki kutuda da görünür. Aile renkleri artık yedi aileye kadar birbirinden ayrıdır.
- **Tablo: Yatay / Dikey:** Tablo görünümünde iki seçenek vardır (seçim hatırlanır). **Yatay** eski düzendir: kardeşler yan yana, kuşaklar aşağıya doğru. **Dikey**de her aile bir satırdır, çocuklar ana babalarının altında bir basamak içeride durur; ağaç dar ve uzundur, telefonda yana kaydırmadan yukarıdan aşağıya okunur.
- **Sesli anlatım:** Kişinin özeti artık kısa bir yaşam öyküsü gibi kurulur ("1930 yılında Adıyaman'da doğdu…"). Yaşayanlar için şimdiki zaman ("yaşıyor", "evli"), vefat edenler için geçmiş zaman ("yaşadı", "evliydi", "çocuğu oldu") kullanılır. Kişi için yazılan **not** öykünün sonuna eklenir. Metin cümle cümle okunur; cihazda birden çok Türkçe ses varsa en iyisi seçilir. Ses yine yalnız cihazın kendi sesidir, adlar dışarı gitmez.
- **Hızlı giriş:** Soyağacı'nın üst sırasında yeni bir başlıktır. Üç kısa adımla kişi eklenir: **adı** yazılır, **kiminle ilişkili** olduğu açılır listeden seçilir, **yakınlığı** (annesi, babası, eşi, oğlu, kızı, kardeşi) seçilir. Kişi bu kadarıyla ağaca eklenir, pencere sıradaki kişi için açık kalır. Doğum tarihi, yer, not gibi ayrıntılar sonra kişinin kartındaki "Düzenle" ile doldurulur.

### v48: Soyağacında ince dallı 3B ağaç, haritada yer ayrıntıları, anne ve babanın birlikte görünmesi

- **Kendi soy ağacı (kişi kartı):** Yukarı doğru dallanmada bir atanın yalnız kendisi değil **eşi de** görünür: kişiye yalnız babası bağlıysa babasının eşi (annesi), yalnız annesi bağlıysa annesinin eşi de çizilir.
- **Anne ya da baba bağlama:** Kişinin annesi (ya da babası) boşsa ve kayıtlı ebeveyninin eşi ağaçta varsa, kartın altında **"… annesi olarak bağla"** düğmesi çıkar; tek dokunuşla bağlanır, yeni kişi açılmaz. Bağlanınca akrabalık adı, anlatım ve "kendisinden sonra" sayıları da düzelir.
- **Kardeşler birlikte bağlanır:** Bir kişinin kartından annesi (ya da babası) eklendiğinde, öbür ebeveynin o hanesi boş öbür çocukları da aynı kişiye bağlanır (ebeveynin ilk eşi ise).
- **3B maket:** Gövde ve dallar inceldi, yapraklar kaldırıldı. Kişiye dokununca ondan sonra gelenlere uzanan dallar ailesinin renginde öne çıkar, ötekiler solar; bakış kişinin dallanmasını kartın boş bıraktığı alana sığdırır. Üstteki "ağaç %N yeşil" yazısı "kayıtlar %N dolu" oldu.
- **Harita:** Yere dokununca açılan kart ayrıntılıdır: bölge ve Şambayat'a kuş uçuşu uzaklık; kaç kişi yaşıyor, kaçı orada doğdu, kaçı vefat etti; en büyük ve en küçük; ilçelere göre yaşayanlar; orada doğup başka yerde yaşayanlar; soyadları ve meslekler.

### v49: Soyağacında sağa dallanan dikey tablo, eksikleri tamamla, eşlerde bağlanmamış çocuklar, il kartında akrabalık sırası

- **Tablo · Dikey:** Dikey görünüm artık sağa doğru dallanır: kök solda durur, her kuşak bir sütun sağa açılır, kardeşler alt alta sıralanır.
- **Eksikleri tamamla:** Soyadı, doğum tarihi ya da cinsiyeti yazılmamış kişiler tabloda turuncu bir nokta, Kişiler listesinde "eksik" etiketi, kartlarında "Eksik bilgi" satırı taşır. Kişiler listesindeki **Eksikleri tamamla** düğmesi yalnız bu kişileri gösterir; kişiye dokununca bilgi formu açılır, kaydedince sıradaki eksiğe dönülür. Hızlı girişle eklenen kişi kendiliğinden bu listeye girer; Hızlı giriş penceresinde de aynı düğme vardır.
- **Eşlerde bağlanmamış çocuklar:** Eşlerin "kendisinden sonra" sayıları tutmuyorsa nedeni kartta yazar: eşlerden birine bağlı olup öbürüne bağlanmamış çocuklar adlarıyla gösterilir ve tek düğmeyle hepsi bağlanır (yalnız tek eşli çiftlerde önerilir).
- **Harita · yer kartı:** İl ya da ilçe kartında orada yaşayanlar **akrabalık sırasıyla** görünür: en büyükler üstte, eşleri yanında, çocukları ve torunları içeri girintili; her kişinin yanında bana göre yakınlığı yazar.

### v50: Soyağacında Şambayat’ın hikâyesi, tam ekran kişi kartı, Ayar ve anahtar roller

- **Şambayat’ın hikâyesi:** Haritadaki düğmeden ya da kök yerin kartından açılır. Sekiz kısa durak vardır; her dokunuşta bir durak ilerler ve her durağın kendi çizimi görünür. Çizimler kodla çizilir, indirilen görsel yoktur. "Dinle" cihazın kendi Türkçe sesiyle okur. Metin Vikipedi ve DergiPark'taki yayınlardan özetlenmiştir; adın Şam Bayadı obasından geldiği eski yer adı kayıtlarına dayanır, kesin bir belge değildir ve son durakta böyle yazar.
- **Kişi kartı:** Kart kaydırılırken ad ve künye üstte sabit kalır. "Tam ekran" kartı bütün ekrana açar; orada yaş, çocuk, soyundan gelen ve kardeş sayıları, yaşam öyküsü ve kendisinden sonra gelenler açık görünür.
- **Ayar:** Araç çubuğundaki "Ben" düğmesinin yerini "Ayar" aldı; "Beni göster" artık oradadır.
- **Anahtar roller:** Ayar penceresinde seçilen kişiye anahtar rol verilir (kayıt şifreli kasada durur). Anahtar kişinin kendi ağacı ayrıca açılır: tablo, maket ve yakınlıklar onun gözünden kurulur; evlilikle gelen birinin anne, baba ve kardeşleri böylece onun ağacı olarak görünür. Üstteki şerit kimin ağacına bakıldığını gösterir, "Kendi ağacıma dön" geri getirir.

- **Soy Ağacım uygulamasına taşıma.** Soyağacı › Ayar içinde “Soy Ağacım uygulamasına taşı” bölümü var. Soyağacındaki bütün kişiler, o anda belirlenen parolayla şifrelenmiş tek bir dosyaya yazılır (PBKDF2-SHA256 310 000 tur, AES-GCM 256). Dosya bağımsız Soy Ağacım uygulamasında “Yedekten yükle” ile açılır. Parola hiçbir yere kaydedilmez; kasadaki kayıtlar silinmez. Bu sürümden sonra soyağacı geliştirmeleri bağımsız uygulamada sürer.

### v51: Samuray hikâyelerinde Ramazan'ın kendi sesi

- **Anlatım:** Beyaz At’ın Yolu'nun bütün anlatımı (altı hedef, sekiz karşılaşma, sekiz zor an ve on dört yolun sözü) yeniden kaydedildi. Kayıtlar [ElevenLabs](https://elevenlabs.io) ile, Ramazan'ın kendi ses klonuyla üretildi; yapay zekâ ile üretilmiştir ve MP3'lerin açıklamasında böyle yazar. Ezgiler, doğa sesleri ve efektler değişmedi.
- **Telefonda:** Samuray sesleri yeniden indirilir (ilk dinlemede internet gerekir), sonra yine internetsiz çalar.
- **Düzeltme:** Güncelleme sırasında yalnızca bu uygulamanın eski önbellekleri silinir; aynı adresteki başka bir uygulamanın saklanmış dosyalarına dokunulmaz.

### v52: Sesli Hikâyeler

- **Yeni kutu:** Hikâyeler bölümünde **Sesli Hikâyeler**: Kısa Hikâyeler kanalının hikâyeleri (v52’de 25, v57’den beri şiirlerle birlikte daha fazla); görsel, Ramazan'ın anlatımı, altyazı, özgün şiir ve müzikle tam ekran izlenir (ayrıntı yukarıda, Bölümler › Hikâyeler).
- **Anlatım:** 25 hikâyenin tamamı [ElevenLabs](https://elevenlabs.io) ile, Ramazan'ın kendi ses klonuyla üretildi; yapay zekâ ile üretilmiştir ve künyede böyle yazar. Ses düzeyleri eşitlendi (anlatım −18, müzik −24 LUFS).
- **Altyazı zamanları:** Her cümle ve dize, kayıttaki duraklamalara oturtuldu (`hikaye-sesleri/kisa-hikayeler/kur.js`, ffmpeg ile; sonuç `sesli-veri.js`).
- **Dosyalar:** `sesli/ses/` (anlatımlar, 54 MB), `sesli/muzik/` (20 kayıt, anlatım süresine kısaltılmış, 32 MB), `sesli/gorsel/` (129 sahne görseli, 1280 piksel) ve `sesli/kapak/`. Sesler dinlerken internetten gelir; görseller görüldükçe saklanır.
- Kısa Hikâyeler stüdyosu (`kisa*.js`) değişmedi; Sesli Hikâyeler'in hikâyeleri ayrı bir settir.

### v53: Telefonda arama ve dikey Sesli Hikâyeler

- **Arama:** Telefonda arama kutusuna yazarken RaDe düğme sırası kutunun üstüne biniyordu. Artık arama ekranın en üstünde sabit durur, düğme sırası hemen altındadır.
- **Sesli Hikâyeler dikey:** Dik tutulan telefonda sahneler ekranı boydan dolduruyordu (v55’te değişti). Vitrinde öne çıkan hikâye 4:5, kartlar 9:16 afiştir. Telefon yan çevrilince ve bilgisayarda görseller eskisi gibi yatay görünür. Görsel dosyaları değişmedi.

### v54: Yeni sürüm telefona hemen gelir

- GitHub Pages dosyaları tarayıcıda 10 dakika saklatır; yeni sürüm yayınlandıktan sonra açılan uygulama bu yüzden bir süre eski dosyaları gösterebiliyordu. Servis çalışanı artık sayfa ve kod dosyalarını her açılışta siteye sorar, değişmeyen dosya yeniden inmez.
- Yeni sürüm arka planda inince giriş ekranı kendini yeniler; kasa açıksa dokunulmaz, kilitlenince yenilenir.

### v55: Dik ekranda sahnenin tamamı

- Sesli Hikâyeler'de telefon dik tutulurken sahne artık kesilmez: görselin tamamı ekran genişliğinde durur, üstü ve altı aynı sahnenin bulanık haliyle dolar, altyazı, hikâye adı ve şiirler görselin altına gelir.
- Tam ekran düğmesi dik tutulan telefonda oynatıcıyı yan çevirir (iPhone sayfalara tam ekran izni vermez); yeniden basınca eski haline döner. Bilgisayarda tarayıcının tam ekranı açılır.
- Bir hikâyeden ötekine geçince önceki hikâyenin altyazısı artık ekranda kalmaz.

### v56: Açılışta “Sonbaharda Bir Akşam”

- Giriş ekranında ve ana ekranda samuray hikâyesinin yerini “Sonbaharda Bir Akşam” aldı: beş sahnesi sessizce sırayla geçer, görseller kesilmez. Resme ya da “Dinle”ye dokununca hikâye oynatıcıda açılır. Şifre girmeden de dinlenir; kasadan hiçbir şey okunmaz.
- Hikâye bitince künyede “Diğer hikâyeler” düğmesi vardır: Hikâyeler › Sesli bölümünü açar. Uygulama kilitliyse önce şifre istenir, girince oraya gider.
- Açılıştaki hikâye `sesli.js` › `AFIS` içinde seçilir. Samuray hikâyeleri Hikâyeler › Samuray bölümünde durur.
- Hikâye dinlenirken gelen yeni sürüm ekranı yenilemez, hikâye kapanınca yenilenir.

### v57: Sesli hikâyelerde sırayla ve seçerek izleme

- Hikâyeler › Sesli: bütün hikâyeler küçük kartlarla tek ekranda (telefonda üçlü sıra; sağ üstteki düğme liste görünümüne çevirir). Üstte “Hepsini sırayla izle”, her bölümün başında “Sırayla”, “Seç” ile birkaç hikâyeyi dokunma sırasıyla seçip “Bunları izle”.
- Oynatıcının üstünde “Sonraki”: sıradaki hikâyeye geçer. Sırayla izlerken hikâye bitince sıradaki kendiliğinden başlar.
- Giriş ekranında Bayat damgasına dokununca küçük pencere açılır: bu hikâyeyi izle · hepsini sırayla izle · hikâye seç. Hepsi şifre girmeden çalışır; kasadan hiçbir şey okunmaz. Kilitliyken “Diğer hikâyeler” de bu listeyi açar.
- “Kısa Hikâyeler” (eser stüdyosu) bölümü kaldırıldı: `kisa*.js` artık yüklenmez. Cihazdaki eski stüdyo kayıtlarına dokunulmaz.
- **Yeni hikâyeler:** Roman Kahramanları bölümüne beş hikâye eklendi: Edmond Dantès, Don Kişot, Sydney Carton, Jane Eyre ve Muhsin Çelebi (Pembe İncili Kaftan). Her birinde beş sahne ve hikâye için yazılmış özgün bir şiir var.
- **Yeni bölüm, Şiirler:** Sevilen şiirler şairinin dizeleriyle, değiştirilmeden ve sakin bir sesle okunur: Yunus Emre, Karacaoğlan, Pir Sultan Abdal, Dadaloğlu, Fuzûlî, Mehmet Âkif Ersoy (Çanakkale Şehitlerine, son bölüm), Ahmet Haşim ve Orhan Veli (İstanbul’u Dinliyorum). Şairlerin hepsi 70 yıldan uzun süre önce ölmüştür. Künyede şair, “Sunuş” ve anlatım yazar; bu şiirler “özgün şiir” diye gösterilmez. Metinlerin kaynakları `hikaye-sesleri/siirler/KAYNAKLAR.md` dosyasındadır (depoda yoktur).
- **Sahne görselleri 1920 piksel:** Bilgisayarda tam ekranda net görünür (önce 1280 pikseldi).
- **Tüm eserler sayfası:** `izle.html` şifre istemeden açılır; en yeni çalışmalar, videolar (kodla çizilmiş kısa filmler) ve bütün sesli hikâyelerle şiirler tek sayfadadır. Uygulamada Gmail simgesinin yanındaki turuncu ▶ aynı içeriği tam ekran açar (sayfa değişmez, kasa açık kalır); oradaki “Bağlantı” sayfanın kendisini yeni sekmede açar. Liste `izle-veri.js` dosyasındadır: yeni bir çalışma eklenince “Yeni eklenenler” sırasının başına yazılır. Videolar `sesli/video/` klasöründedir ve çevrimdışı önbelleğe alınmaz.
- Günlük Hikâyeler: liste aşağı kaydırılmışken açılan hikâyede sahnenin ekran dışına kayması düzeltildi. Dik tutulan telefonda “Tam ekran” hikâyeyi yan çevirir, yatay sahne ekranı doldurur. Listede ve bugünün afişinde başlıklar büyüdü, her hikâyenin özeti görünür.

### v58: Şiirlerde dar yazı şeridi, sinema görünümlü tüm eserler sayfası, eklenme tarihleri

- **Şiirler:** Dizeler artık resmin üstüne kart olarak binmez. Resmin altında dar bir şeritte, en çok iki dize birden görünür; şiirin adı ve şairi de aynı şeritte açılır. Hikâyelerin içindeki özgün şiirler de böyle gösterilir.
- **Tüm eserler sayfası (`izle.html`) ve uygulamadaki ▶ penceresi:** Koyu, sıcak “sinema” görünümü. En son eklenen çalışma büyük afiştedir; altında numaralı şeritler sırayla gelir: Yeni eklenenler, Filmler, Şiirler, Roman Kahramanları, Şiirlerin Hikâyeleri, Büyük Aşklar, Tarihî Şahsiyetler, Özgün Kısa Hikâyeler. Telefonda şeritler yana kayar, geniş ekranda alt alta dizilir.
- Sayfada “Hepsini sırayla izle”, her şeritte “Sırayla”, “Seç” ile dokunma sırasına göre “Bunları izle”, yarıda kalan hikâye için “Sürdür” ve dinlenenlerde ✓ işareti vardır. Filmler ayrı açılır; sırayla izlemeye ve seçime girmez.
- **Eklenme tarihi:** Her çalışmanın eklendiği gün (gg.aa.yyyy) sayfadaki kartlarda, uygulamadaki Sesli Hikâyeler kartlarında ve hikâye sonundaki künyede yazar. Tarihler `izle-veri.js` › `eklenme` listesinden gelir; yeni çalışma eklenince en üste yeni bir tarih satırı açılır.
- Bilgisayarda tüm eserler sayfasından açılan oynatıcının dar kalması düzeltildi; ekranın tamamını kaplar.

### v59: Başlık düğmeli tüm eserler sayfası, filmler, on üç yeni şiir

- **Tüm eserler sayfası (`izle.html`) ve uygulamadaki ▶ penceresi:** Büyük afiş ve yana kayan şeritler kalktı. Üstte başlık düğmeleri durur: Tümü, Yeni eklenenler, Filmler, Şiirler, Hikâyeler. Bir düğmeye basınca o başlığın bütün çalışmaları alt başlıklarıyla, numaralı ve alt alta gelir; “Tümü” hepsini gösterir. Bir çalışmadan dönünce ya da sayfa yenilenince son açılan başlık açık kalır. Telefonda kartlar iki, geniş ekranda üç ya da dört sütundur.
- **Filmler:** Sayfa bir yapıt geçmişi gibi çalışır. Filmler `izle-veri.js` › `videolar` listesindeki `grup` adına göre alt başlıklara ayrılır (Kodla çizilen filmler, Ra dizisi, Dikey kısa filmler). Filmlerde görünen tarih, filmin yapıldığı gündür.
- **Yeni şiirler:** On üç şiir daha anlatımıyla eklendi; hepsi Şiirler başlığında ve Sesli Hikâyeler’in Şiirler rafındadır.

### v60: Yeni simge

- Uygulamanın simgesi değişti: mavi zeminde altın Bayat damgası ve her harfi farklı renkte RaDe yazısı. Ana ekran, tarayıcı sekmesi, giriş ekranı ve ana ekranın üst köşesi aynı simgeyi gösterir. Eski simge dosyaları (`icons/dost*`, `icons/portre.svg`) klasörde durur, artık kullanılmaz.

### v61: Damganın yerinde simge

- Simgenin yanında ayrı duran Bayat damgası kalktı. Damganın yaptığı işi artık simgenin kendisi yapar: giriş ekranında dokununca sesli hikâyelerin izleme penceresi açılır, ana ekranda dokununca Soyağacı açılır (kişi sayısı simgenin köşesinde durur).
- RaDe yazısının durduğu yerlerde de aynı simge durur: alttaki düğme sırasının başı, giriş ve ilk kurulum kartı, boş liste, kartvizit satırı, paylaşılan kartvizit görseli, Soyağacı penceresinin başlığı ve tüm eserler sayfasının başlığı.
- Soyağacının kendi çizimindeki damga (ağacın kökü ve tablonun arka planı) yerinde durur; o, simge değil ağacın parçasıdır.

### v62: Tek üst sıra

- Ekranın üstündeki arka plan resmi, onun üstündeki simge ve hava çubuğu kalktı. Bütün düğmeler ekranın en üstünde tek sırada durur: RaDe simgesi, eşitleme, takvim, Spotify, Gmail, ▶; sağda sıcaklık, Claude’a sor, kapasite pili, görünüm, ayarlar, kilit.
- Hava durumu yalnızca derece olarak görünür; dokununca şehir, hava, tarih ve saat yazısı açılır. Şehir seçilmemişse termometre görünür, dokununca Ayarlar açılır.
- Ana ekranda hikâye ön izlemesi yoktur; bütün hikâyelere, şiirlere ve filmlere ▶ düğmesi götürür. ▶ simgenin renklerindedir (mavi zemin, altın üçgen). Ön izlemeyi geri getirmek için `app.js` içindeki `EV_HIKAYE` açılır.
- Soyağacının ana ekrandaki bağlantısı ve kişi sayısı şimdilik kaldırıldı; pencere ve kayıtlar yerinde durur.

### v63: Tüm eserler beyaz zeminde, ▶ sarı-kırmızı

- ▶ düğmesi RaDe sarı-kırmızısında: sarıdan kırmızıya zemin, beyaz üçgen.
- Tüm eserler penceresi ve izle.html beyaz zeminde açılır. Üstte ayrıntı yok: yalnız başlık adları (Tümü, Yeni eklenenler, Filmler, Şiirler, Hikâyeler); telefonda sığmayanlar ikinci satıra geçer.
- İzleme seçenekleri büyüdü: Hepsini sırayla izle, Filmleri sırayla izle (biten film kendiliğinden sonrakine geçer), Karışık izle, Seçerek izle.
- Film penceresinde Önceki/Sonraki film düğmeleri; hikâye oynatıcısında Sonraki'nin yanında Önceki hikâye düğmesi.
- Yeni filmler: "Açık Kapı" (Montaigne, Denemeler III.12, İstanbul'a uyarlama), Canva'da yapılan "Eve Giden Yol" (4.–7. bölüm) ve "Emanet" (dört bölüm) dizileri. Canva klipleri bölüm bölüm birleştirildi; her film 10 MB'ın altındadır.

### v64: Tüm eserler yeniden koyu, sayılar ve küçük ekran

- Tüm eserler penceresi ve izle.html yeniden koyu, sıcak zeminde açılır (v63'ün beyaz zemini kalktı). Başlığın altında toplam eser sayısı ve süresi yazar.
- Başlıklar tek sırada sayı kutularıdır: üstte eser sayısı, altında ad (Tümü, Yeni, Filmler, Şiirler, Hikâyeler).
- Üst kısım derli toplu: tek büyük "Hepsini sırayla izle", altında üç küçük düğme (Filmler, Karışık, Seçerek) ve sıralama.
- Sıralama: Konuya göre (alt başlıklar), En yeni ya da En eski (eklenme gününe göre gruplar). Seçim bu cihazda hatırlanır; "sırayla izle" sayfadaki sırayı izler.
- Küçük ekran: film penceresinde ve hikâye oynatıcısında "küçük ekranda oynat" düğmesi. Film ya da hikâye köşede küçük pencerede sürer, sayfa kullanılmaya devam eder; büyüt düğmesiyle tam ekrana döner. Tercih sekme açık kaldıkça hatırlanır. Aynı anda tek ses çalar: hikâye açılınca film susar, film açılınca hikâye susar.
- Uygulamadaki Sesli Hikâyeler bölümünün başında en son yapılan film durur ("Son eser"); dokununca film penceresinde açılır. Bu, izle-veri.js'teki en yeni filmdir; yeni film eklenince kendiliğinden değişir.

### v65: Açılışta "Sahnenin nefesi"

- Giriş ekranının zemini canlı: o an gösterilen hikâye sahnesinin bulanık hali renkleri doygun olarak yavaşça yaklaşır ve kayar, altın ışık zerreleri aşağıdan yükselir, kenarlar hafifçe kararır. Sahne değişince zemin de değişir. Üç örnek arasından seçildi.
- Cihazda "hareketi azalt" ayarı açıksa zemin durur.

### v66: Şirketsel › Notlarım

- Şirketsel'in en başında, Merkez'in solunda "Notlarım" sayfası: takip edilen işlerin kısa notları. Sayfanın tamamı kullanılır.
- Üstteki kutuya yazıp Enter'a basınca not yeni madde olarak en üste eklenir. "Satır başı" kipinde Enter alt satıra geçer, iki kez Enter notu ekler (kutunun altındaki yazıya dokunarak kip değişir). Çok satırlı yapıştırılan yazı satır satır (satır başı kipinde paragraf paragraf) ayrı notlar olur.
- Her notun solunda yazıldığı gün durur. Tarihe göre (en yeni üstte) ya da önemine göre (Çok önemli, Önemli, Diğer) sıralanır. Sağdaki düğmeyle önem değişir.
- Notlar işaretlenince alttaki çubuk: Temize çek (işaretliler yeni bir sayfada numaralı, sade liste olarak açılır; orada düzeltilip kopyalanır), Kopyala, önem ver, Arşive at. Arşivde: takibe geri al ya da kalıcı sil.
- Nota dokununca yerinde düzenlenir; dışarı dokununca kaydedilir, Esc vazgeçer.
- Notlar "hb-tn-…" kayıtları olarak şifrelerle aynı şifreli dosyada durur ve cihazlar arasında eşitlenir (`takip.js`).

### v67: Notlarım düzeni

- Notlar alt alta daha sıkı durur. Nota dokununca yazı alanı satırın bütün genişliğine açılır; altında yazıldığı gün görünür.
- "Tarihe göre · Önem sırası" listenin hemen üstünde, soluk ve küçük yazıyla durur; aynı satırın sağında "Temize çek" (işaretli notlar ya da listenin tamamı).
- Önem sırası: notların solunda boş daireler çıkar. İlk dokunulan 1, ikinci 2… olur. Numaraya dokununca sıradan çıkar, sonrakiler bir yukarı kayar. Sıra kaydedilir ve eşitlenir; arşive giden ya da silinen notun yerini sonraki alır.
- Üstteki "… not takipte" yazısı kalktı; Takipte · N ve Arşiv · N yeterli.
- Takipte işaretlenen notların çubuğu: Kopyala, Önemli (bir dokunuş önemli, ikincisi çok önemli, üçüncüsü önemi kaldırır), Arşive at, Sil (onaylı, kalıcı).

### v68: Önem sırası kaydet

- Yazı kutusunda soluk örnek yazı yok; kutu boş açılır.
- Önem sırasında numaralar verilirken liste yerinden oynamaz. Sıralama değişince yanında küçük "Kaydet" ve "Vazgeç" çıkar; Kaydet'e dokununca sıra kaydedilir ve liste o sıraya geçer.
- Seçilen sıralama (Tarihe göre ya da Önem sırası) cihazda hatırlanır; yeni not eklemek sıralamayı değiştirmez.
- "Tarihe göre" ve "Önem sırası" ikisi de soluk durur; seçili olanın önünde küçük bir nokta vardır.

### v69: Kalıcı önem sırası

- Yazı kutusunda yalnızca soluk "Notunuzu yazın" ve Ekle düğmesi var. Enter yeni not ekler, Shift+Enter alt satıra geçer; Enter kipi düğmesi kalktı.
- Önem sırasına dokununca numaralama açılır; Kaydet'ten sonra liste o sırada kalır, numaralar notların başında soluk görünür ve işaretleme kutuları geri gelir. Yeniden sıralamak için Önem sırasına tekrar dokunulur.
- Kaydedilmiş bir önem sırası varken "Tarihe göre"ye dokununca küçük bir soru çıkar: "Sıralama tarihe göre değişsin mi?" Hayır denirse son durum kalır.
- Silme soruları da tarayıcının büyük kutusu yerine dokunulan yerin yanında küçük bir kartla sorulur.

### v70: Notlar ekranda

- Bilgisayarda (Chrome ya da Edge) Notlarım'ın üstünde "Ekranda tut" düğmesi var. Notlar, diğer programların da üstünde duran küçük bir pencerede açılır; pencere sürüklenip ekranın sağına konabilir.
- Pencerede yeni not yazılabilir (Enter) ve ✓ ile tamamlanan not arşive atılır. Değişiklikler ana sayfayla aynı anda güncellenir.
- Pencere RaDe sekmesi açık kaldıkça durur. RaDe kilitlenince notlar pencereden silinir, yalnızca "kilitli" yazısı kalır.
- Telefonda bu düğme görünmez.

### v71: Sağ kenarda Notlarım kulakçığı

- Kilit açıkken her ekranın sağ kenarında küçük bir "Notlarım" kulakçığı durur; üstünde takipteki not sayısı yazar. Dokununca notlar sağdan kayan bir çekmecede açılır, yeniden dokununca (ya da ✕, Esc) kapanır.
- Çekmecede yeni not yazılır (Enter) ve ✓ ile biten not arşive atılır. Telefonda da bilgisayarda da çalışır; kilitlenince kulakçık ve notlar kaybolur.
- "Ekranda tut" penceresine "–" (Küçült) düğmesi geldi: pencere yalnızca "Notlarım · N not" yazan ince bir şeride iner, şeride tıklayınca eski boyuna döner.

### v72: Ayrı "RaDe Notlarım" penceresi

- `?pencere=notlar` adresiyle açılan RaDe yalnızca Notlarım'ı gösterir; Şirketsel › Notlarım'ın bütün özellikleri (ekle, düzenle, önem, önem sırası, arşiv, temize çek, kopyala, sil) içindedir.
- Pencere ekranın sağ kenarına tam boy yerleşir. Üstte RaDe simgesi ve yazısı var; simgeye ya da "Kapat"a dokununca sağ kenarda küçük bir karta iner, karta dokununca yeniden açılır.
- Pencere büyütülüp eski boyuna döndürülünce ya da elle kaydırılınca kendiliğinden yine sağ kenara oturur.
- Bilgisayardaki başlatıcı (depoda değil) bu adresi Chrome uygulama penceresi olarak açar ve her zaman üstte tutar. Notlar şifreli kasadan okunur: pencere kilitliyse şifre sorar.

### v73: Not penceresi Gizle / Kapat, sürükleme, anlık eşitleme

- Not penceresi ilk açılışta ekranın sağ alt köşesine, görev çubuğunun üstüne yerleşir. Sürüklenince bırakıldığı yerde kalır (açıkken ve gizliyken ayrı ayrı hatırlanır); boyu sabittir.
- Üstte "Gizle ›" ve "Kapat ✕" var. Gizle (ya da RaDe simgesi) pencereyi sağ kenarda dikey bir "Notlarım" kulakçığına indirir, kulakçığa dokununca yeniden açılır. Kapat pencereyi kapatır.
- Başlatıcı arkada bekler: pencereyi her zaman üstte tutar, gizliyken yalnızca kulakçık görünecek kadar sağ kenarın dışına kaydırır.
- Aynı bilgisayarda açık iki RaDe penceresi (ana uygulama ve not penceresi) birinin kaydettiğini hemen birleştirir; birinde yazılan ötekinde de görünür, eski kopya yeniyi silmez.
- Not penceresinde tarayıcı eklentilerinin sayfaya eklediği yüzen düğmeler gizlenir.

### v74: Yıldızlı notlar, tarih sağda, RaDe yazısı

- Her notun başında küçük, soluk bir yıldız var; dokununca altın olur ve not açık sarı zeminle öne çıkar (`y` alanı, eşitlenir).
- Not satırında sıra: işaret kutusu, yıldız, sıra numarası ve not, en sağda tarih ve önem.
- Şirketsel › Notlarım tam sayfada yazı iki boy büyük, not penceresinde bir boy küçük; telefonda aynı kaldı.
- Not penceresi %40 daha uzun açılır. Başlıkta "RaDe" ikondaki harflerle yazılır (`icons/rade-yazi.svg`, ikondan kesildi). Gizlenince sağ kenarda daha ince, küçük RaDe ikonlu ve not sayılı bir kulakçık kalır.

### v75: Gizlenince yalnızca küçük RaDe ikonu

- Masaüstü başlatıcısıyla açılan not penceresi gizlenince ekranın tamamen dışına çekilir; sağ kenarda yalnızca küçük RaDe ikonu kalır (başlatıcının kendi küçük penceresi, her zaman üstte).
- İkona tıklanınca başlatıcı pencereyi yeniden açık boyuna getirir; sayfa bunu görüp açılır ve en son bırakıldığı yere oturur. İkon yukarı aşağı sürüklenebilir.
- Sağda ikinci bir ekran varsa pencere dışarı çekilmez, küçük kart görünür kalır.

### v76: Sade başlık, Kaydet düğmesi, tam ekran

- Not penceresinin üstünde yalnızca RaDe simgesi, "Notlarım" ve not sayısı var. Simgeye dokununca pencere gizlenir; ayrı "Gizle" ve "Kapat" düğmeleri kaldırıldı, kapatmak için pencerenin kendi çarpısı kullanılır.
- Pencere tam ekranken gizlenirse başlatıcı onu eski boyuna döndürür ve pencere küçülür (gizliyken sayfa başlığının sonuna "· gizli" eklenir, başlatıcı bunu okur).
- Not penceresi büyütülünce notlar tam sayfadaki büyük yazıyla görünür.
- Bir not düzeltilirken yazıda değişiklik olunca küçük bir "Kaydet" düğmesi çıkar (dışarı tıklamak da kaydeder, Esc vazgeçer).

### v77: 2027 yasal rakamları

- Yasal Rakamlar'a 2027 eklendi: asgari ücret brüt 42.966 TL, net 36.521,10 TL; SGK prime esas kazanç tabanı 42.966 TL, tavanı 386.694 TL (brüt asgari ücretin 9 katı); işveren primi %21,75 ve işsizlik %2 ile maliyet satırları.
- 2027 kıdem tazminatı tavanı ve gelir vergisi dilimleri derlendiği gün (23 Aralık 2026) resmî olarak açıklanmamıştı. "Güncelle" formu bunları sarı bir kutuda listeler, sayfanın altındaki notta da yazar; elle girilince listeden düşer. Açıklanana kadar 2026 Temmuz kıdem tavanı ve 2026 vergi dilimleri geçerli sayılır.

### v78: Filmler ve hikâyeler tek sırada

- Tüm eserler'de başlıktaki sayı ile "sırayla" düğmesindeki sayı artık aynı: "Tüm eserleri sırayla izle ve dinle" 68 eserin hepsini (17 film, 21 şiir, 30 hikâye) tek sırada oynatır.
- Her başlığın (Filmler, Şiirler, Hikâyeler, Yeni) ve her alt başlığın kendi "Sırayla izle" (film) ya da "Sırayla dinle" (hikâye ve şiir) düğmesi var; Karışık ve Seçerek oynatma da filmleri alır.
- Bir esere dokununca o eserden başlar, gösterilen listenin sonuna kadar sırayla sürer. Film bitince sıradaki film ya da hikâye kendiliğinden başlar; hikâyenin sonunda "Sıradaki film · birazdan başlar" yazar. Önceki/Sonraki iki oynatıcı arasında da çalışır, üstte sıra numarası (ör. 18/68) görünür.
- Uygulamadaki Sesli Hikâyeler bölümü: "Hepsini sırayla dinle · 51 hikâye ve şiir"; altında "Filmlerle birlikte tüm eserler · 68 eser" Tüm eserler'i açar. Bir karta dokununca o bölümün sonuna kadar sırayla sürer.

### v79: Kulaklıkla geçiş, hikâye bitince kendiliğinden sıradaki

- Telefonda kulaklıkla dinlerken çift dokunuş (sonraki) sıradaki hikâyeye, şiire ya da filme geçer; üç dokunuş (önceki) önce eserin başına, ilk saniyelerde ise önceki esere döner. Eskiden çift dokunuş yalnızca hikâyenin içinde bir sonraki bölüme atlıyordu.
- Filmler de kulaklık ve kilit ekranı düğmelerine bağlandı (oynat/duraklat, sonraki, önceki, ileri/geri sarma).
- Hikâye bitince sıradaki her zaman kendiliğinden başlar; tek başına açılan hikâyede de (sırada bütün hikâyeler vardır). Ekran açıkken künye 9 saniye görünür; ekran kapalıysa ya da künyede beklerken ekran kapanırsa beklemeden geçer, çünkü telefon sessiz kalan sayfayı uyutur. Ekran kapalıyken sıradaki film atlanır, sonraki hikâye ya da şiir çalar.

### v80: Üretim arşivindeki eksik eserler

- Tüm eserler'e iki dikey film eklendi: **Hayat Hikâyem** ve **Bir Gün** (Dikey kısa filmler).
- Uygulamanın içinde yalnız kendi oynatıcısında dinlenen anlatımlar, sırayla dinlenen eserler hâline getirildi ve hem Tüm eserler'de hem Hikâyeler › Sesli Hikâyeler'de yer aldı:
  - **Beyaz At'ın Yolu** (6 hikâye): her yolculuk bir karşılaşma, bir zor an, seçimin sonucu, varış ve yolun sözüyle tek parça; kendi ses klonuyla yapılan kayıtlar birleştirildi, sahneler uygulamadaki çizimlerden alındı.
  - **Günlük Hikâyeler** (7 gün): kaydı olan günlerin beş bölümlük anlatımı, o günün sahneleriyle.
  - **Şambayat'ın Hikâyesi**: yedi durak, her durak için çizilmiş bir harita.
- Yeni eserler `sesli-veri-ek.js` dosyasındadır (`hikaye-sesleri/ek/kur-ek.js` üretir; `sesli-veri.js`'ten sonra yüklenir). Sayılar her yerde kendiliğinden güncellenir: 84 eser · 19 film, 21 şiir, 44 hikâye.

### Hikâyeler nasıl kuruluyor?

- **Güne göre:** Hafta içi iş (yol, ofis, toplantı, saha, evden çalışma…), cumartesi ev işleri, çarşı ve komşu, pazar gezi. 23 Nisan, 19 Mayıs, 30 Ağustos ve 29 Ekim tören günleri; 18 Mart ve 10 Kasım anma günleri (10 Kasım'da bayrak yarıya iner, süs yoktur). Dini bayramlar ve arifeleri, Anneler ve Babalar Günü, Nevruz, Hıdırellez, Şeb-i Yelda, yılbaşı gibi özel günler; ağustosun ikinci haftasında yaz yolculuğu, nisan sonunda Kapadokya, şubatta dağ, kasım başında orman gezisi. Mevsime ve havaya uymayan bölümler seçilmez (kışın leylek, yağmurda piknik yok).
- **Nasıl üretiliyor:** Elle yazılmış 160'tan fazla bölüm (sahne, anlatım, konuşmalar) bir kurguyla gün gün birleştirilir; mevsim cümleleri ve gencin iç sesi eklenir. Aynı bölümler yıl içinde farklı günlerde yeniden geçebilir; başlıkların her biri farklıdır. Aynı yıl her açılışta aynı hikâyeler gelir.
- **Dinî bayram tarihleri** şimdilik 2025–2027 için tanımlı (takvimdeki listeyle aynı: `journal.js` ve `gunluk.js`).
- **Müzik:** Her bölüm için kod, o anın havasına göre kısa bir ezgi besteler (ney, santur, saz, flüt, yaylı, darbuka… hicaz ve uşşak gibi makamlar dahil). Bazı sakin bölümlerde kamu malı klasik eserlerin kısa, sadeleştirilmiş pasajları çalar. Müzik tarayıcıda üretilir; hoparlör düğmesiyle kapatılabilir. Müzik yalnızca bu bölümde vardır.
- **Düğmeler:** Dalga düğmesi ortam sesini, hoparlör düğmesi müziği, anlatımlı hikâyede mikrofon düğmesi Ramazan'ın sesini açıp kapatır; her biri ayrı hatırlanır. Daha önce müziği kapatmış olmak Ramazan'ı susturmaz.
- **Anlatıcı Ramazan:** Bazı günlerin hikâyesini Ramazan okur; şimdilik 28, 29, 30 Kasım ve 1, 3, 9, 14 Aralık 2026. Bu günler listede mikrofon simgesiyle işaretlidir. Her sahnede o bölümün sözü okunur, bu sırada müzik kısılır; söz bitince sahne müzikle sürer. Kayıtlar `ses/` klasöründedir (zamanları `ses.js`). Öbür günlerin anlatımı henüz yoktur; yazı ekranda akar, ortam sesi ve müzik çalar. Anlatımlı günde internet yoksa hikâye anlatıcısız akar. Bu günlerin seslendirmesi [ElevenLabs](https://elevenlabs.io) ile, ücretsiz paketle üretildi; ticari kullanım için uygun değildir.

## Simge

v60’tan beri simge `icons/rade-mavi*` dosyalarıdır: mavi zeminde altın Bayat damgası ve renkli RaDe yazısı. Önceki simge şöyleydi: Akşam karanlığında hikâyedeki genç ayakta, boz kurt yanında oturuyor; ikisi de bize bakıyor. Ana ekran simgesinde üstlerinde ışık saçan **Bayat boyu damgası** vardır. Uygulamanın içinde damga simgenin hemen yanında, dışarıda durur. Damga, Yazıcıoğlu'na göre (XV. yüzyıl) çizilen biçimden uyarlanmıştır; kaynak: [TDV İslâm Ansiklopedisi, "Bayat"](https://islamansiklopedisi.org.tr/bayat). Aynı maddede Kâşgarlı Mahmud ve Reşîdüddin'e göre farklı biçimler de gösterilir.

## Şifre üretici

Yeni bir kayıt eklerken şifre baştan hazır gelir: `Karemo47!` ya da `Tunavel#38` gibi 8–10 karakterlik, okunabilir hecelerden oluşan harf kısmı + 2 rakam + 1 işaret.
Beğenmezsen **Yeni şifre üret**'e bas. **− / +** ile uzunluğu (8–10 karakter) değiştirebilirsin. Beğendiğinde **Oluştur**'a bas.
Daha uzun şifre daha güvenlidir; bu yüzden varsayılan 10 karakterdir.

## 1) Uygulamayı yayınla (bir kez, ücretsiz: GitHub Pages)

Telefonun uygulamayı açabilmesi için dosyaların HTTPS ile bir adreste durması gerekiyor.

1. <https://github.com> üzerinde ücretsiz hesap aç (yoksa).
2. Sağ üstte **+ → New repository**. Ad: `anahtar`. **Public** seç (uygulamanın kodu herkese açık olur, şifrelerin değil; onlar ayrı ve şifreli bir gizli gist'te durur). **Create repository**.
3. Açılan sayfada **uploading an existing file** bağlantısına tıkla. Bu klasördeki her şeyi sürükle-bırak (bütün alt klasörleriyle birlikte). **Commit changes**.
4. Repo'da **Settings → Pages**. *Source*: **Deploy from a branch**, *Branch*: **main**, klasör **/ (root)** → **Save**.
5. 1-2 dakika sonra adresin hazır: `https://KULLANICI-ADIN.github.io/anahtar/`

## 2) Senkron için GitHub token oluştur (bir kez)

1. <https://github.com/settings/tokens> → **Generate new token → Generate new token (classic)**.
2. *Note*: `RaDe senkron`. *Expiration*: **No expiration** (ya da istediğin süre; dolunca yenisini girersin).
3. Yetkilerden **yalnızca `gist`** kutusunu işaretle. **Generate token**.
4. Çıkan `ghp_…` ile başlayan kodu kopyala (bir daha gösterilmez).

> Bu token yalnızca gist'lerine erişebilir; repo'larına ve hesap ayarlarına erişemez.

## 3) İlk cihaz (ör. bilgisayar)

1. Adresi Chrome ya da Edge'de aç → **İlk kurulum** → giriş PIN'ini belirle (istersen **Bana rastgele bir PIN öner**'e bas).
2. Adres çubuğundaki **Yükle** simgesine tıkla → masaüstü uygulaması olarak kurulur.
3. **⚙ Ayarlar → Senkronizasyon**: token'ı yapıştır, *Gist ID*'yi boş bırak → **Kaydet ve bağlan**.
4. Kutuda beliren **Gist ID**'yi kopyala; diğer cihazlarda lazım.

## 4) Diğer cihazlar (ör. telefon)

1. Adresi telefonda aç (Android: Chrome, iPhone: Safari).
2. **Diğer cihazdan bağlan** → Gist ID, token ve giriş şifreni gir.
3. Ana ekrana ekle:
   - **Android / Chrome:** ⋮ menü → **Uygulamayı yükle** (ya da *Ana ekrana ekle*).
   - **iPhone / Safari:** Paylaş ⬆ → **Ana Ekrana Ekle**.

Bundan sonra bir cihazda yaptığın her değişiklik birkaç saniye içinde GitHub'a yüklenir; diğer cihaz uygulamayı açtığında (ya da üstteki **✓ Senkron** düğmesine bastığında) çeker.
İki cihazda aynı anda farklı kayıtlar değişirse ikisi de korunur; aynı kayıt iki yerde değişirse en son kaydedilen kazanır.

> Ana ekrandaki simgeyi yenilemek için uygulamayı silmeden önce Gist ID ve token'ın elinde olduğundan emin ol: uygulama silinince o cihazdaki kayıtlar ve senkron bağlantısı da silinebilir.

## Bir cihaz açılmıyorsa

Yanlış bir denemeden sonra (ya da cihazdaki dosya bozuksa) giriş ekranında **“Açamıyorum”** görünür. Ona dokunup **çalışan cihazdaki** giriş şifresini yazınca uygulama GitHub'daki şifreli kopyadan açılır. Token gerekmez; şifre olmadan o kopya yine açılamaz.

- Cihazdaki eski şifre dosyası silinmez, cihazda ayrıca saklanır.
- Eski dosya aynı şifreyle yazılmışsa (yalnızca bozulmuşsa) içindeki kayıtlar ve senkron ayarı da kurtarılır.
- Kurtarılamazsa şifreler yine açılır; eşitlemek için Ayarlar'a bir GitHub token girilir.
- Bu yol yalnızca senkronu açık cihazlarda vardır.

## Ayarlardaki diğer şeyler

- **Giriş şifresini (PIN) değiştir:** Değiştirdikten sonra diğer cihazlar **önce eski şifreyle** açılır, sonra yenisini sorar.
- **Şifreli yedeği indir / yedekten içe aktar:** Ara sıra bir yedek indirip güvenli bir yerde tutman önerilir. Yedek dosyası da şifrelidir.
- **Senkronu kapat:** Bu cihazı bağlantıdan çıkarır; GitHub'daki şifreli kopya silinmez.

## Otomatik doldurma hakkında

Bu uygulama bir web uygulaması olduğu için başka uygulamaların ya da sitelerin giriş kutularını kendiliğinden dolduramaz; telefon ve tarayıcı buna izin vermez. Bunun yerine listedeki 👤 ve 🔑 düğmeleriyle kullanıcı adını ve şifreyi (Kişiler'de TC numarasını ve ismi) tek dokunuşla kopyalayıp yapıştırabilirsin.

## Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `index.html` | Ekranlar |
| `app.js` | Şifreleme, PIN, Kişiler ve Diğer şifre kayıtları, şifre üretici, senkron |
| `style.css` | Görünüm |
| `sade.css` | v35 sade düzen (yumuşatılmış renkler, Not Defteri ve Hikâyeler), v37 ana ekrandaki samuray hikâyesi, Hızlı Bilgi'nin üç kutusu, renkli eşitleme bulutu ve v36 ana ekran düzeni: sahne ortada, ikon sırası ve bölüm düğmeleri altta (style.css'ten sonra yüklenir) |
| `sahne.js` | Canlı sahne: manzara akışı, yürüyüş yönleri, senaryolar ve hikâye bölümlerinin oynatılması |
| `karakter.js`, `onyuz.js` | Eklemli karakterler (yandan; önden ve arkadan yürüyüş) |
| `dekor.js`, `hayvanlar.js`, `esyalar.js` | Mekânlar, hayvanlar, eşyalar ve hikâye insanları |
| `bolumler.js`, `gunluk.js` | Hikâye bölümleri ve yılın günlerine göre kurgu |
| `izle.html`, `izle.js`, `izle-veri.js` | Tüm eserler sayfası (v57, v58’de sinema görünümü): şifresiz tek sayfa ve uygulamadaki ▶ penceresi; videoların listesi ve eklenme tarihleri |
| `sesli.js`, `sesli-veri.js`, `sesli/` | Sesli Hikâyeler (v52): vitrin ve tam ekran oynatıcı; hikâye ve şiirlerin altyazı zamanları ve künyeleri; anlatım, müzik, sahne görselleri ve kapaklar |
| `hikaye.js` | Hikâyeler ekranı (altı başlık, bugünün afişi, kaldığın yer, süzülen tek liste), oynatıcı ve benzetmeli tarih |
| `kisa.js`, `kisa-video.js` | Kısa Hikâyeler stüdyosu: kütüphane ve beş üretim adımı; videonun cihazda birleştirilmesi |
| `kisa-tarih.js`, `kisa-ask.js`, `kisa-roman.js`, `kisa-siir.js`, `kisa-ozgun.js` | 25 başlangıç eseri: metinler, şiirler, arka plan, üretim komutları ve telif notları |
| `ozdeyis.js`, `seslendir.js` | Kendi özdeyiş arşivin ve cihaz sesiyle okuma |
| `oyun.js` | Çöp Adam’ın Günü oyunu |
| `samuray.js`, `samuray-ses.js` | Beyaz At’ın Yolu: samuray hikâye üreticisi, sahne ve defter; ses motoru |
| `samuray-kayit.js`, `ses/samuray/` | Samuray hikâyelerinin anlatım, ezgi ve ses kayıtları; satır zamanları |
| `muzik.js`, `besteci.js` | Çalgı sesleri, klasik pasajlar ve besteci |
| `ses.js`, `ses/` | Anlatıcı Ramazan'ın kayıtları ve bölüm zamanları |
| `journal.js` | Açılış başlığı, giriş ekranındaki samuray açılışı (v40) ve hikâye takvimi |
| `takvim.js` | Takvim penceresi, hatırlatmalar, uyarılar ve simgedeki sayı |
| `hizli.js` | Hızlı Bilgi: kartvizitler, fatura bilgileri, IBAN, seçim ve paylaşım |
| `soy.js` | Soyağacı (v41; v43'te maket görünümü; v44'te kuşak tablosu, kişinin kendi soyu ve Türkiye haritası; v45'te akrabalık, Kişiler listesi, bölge renkli harita ve yolculuk; v46'da aile renkleri, sesli özet, il / ilçe / not; v47'de kendinden sonra gelenler, çekirdek aile kutuları, dikey tablo, hızlı giriş; v48'de ince dallı 3B ağaç ve haritada yer ayrıntıları): üç boyutlu ağaç, kabartma harita zemini, ad etiketleri, kişi kartı ve formu |
| `butce.js` | Kişisel Bütçe (v41): gelir, gider, kalemler ve fatura fotoğrafından hızlı gider |
| `liste.js` | Şirket bilgileri ve IBAN'ların Excel görünümünde önizlemesi, kopyalama ve `.xlsx` çıktısı |
| `post.js` | Kartvizit görselleri (tuvalde, cihazda çizilir) ve e-postaya yapışan renkli kartvizit |
| `pdf.js` | Görselle aynı görünen, yazısı seçilip kopyalanabilen PDF (dış kütüphane yok) |
| `yasal.js` | Yasal Rakamlar: hazır rakamlar, yıllara göre tablo, konu ayrıntısı, güncelleme ve paylaşım görseli |
| `aktar.js` | Excel'den yapıştırılan ya da dosyadan gelen şirket tablosunu okuma |
| `tema.js` | Gece / gündüz görünümü |
| `doga.js` | Ortam sesleri: sahnenin yerine ve havasına göre tarayıcıda üretilir (İzle ve Hikâyeler) |
| `xlsx.js` | Excel ve CSV okuyucu (dış kütüphane yok) |
| `dosya.js` | Yüklenen Excel'lerin şifreli saklanması, özeti ve araması |
| `not.js` | Not Defteri: tek yazı alanı (yazı, ses, fotoğraftan yazı), liste ve ayrıntı, yapılacaklar, hatırlatma, arşiv, toplantı sayfası ve nottan paylaşım |
| `ocr.js`, `ocr/` | Fotoğraftan yazı: ışık dengeleme, okuma motoru ve Türkçe dil dosyası (Tesseract, Apache 2.0; ayrıntı `ocr/NOTICE.txt`) |
| `sor.js` | Claude’a sor ve uzun basma menüsü |
| `foto.js` | Foto seçimi: kamera, ekran görüntüsü ya da dosya |
| `serit.js` | Üst şerit: hava, saat, tarih ve kapasite pili |
| `spotify.js` | Spotify simgesi, bağlantı listesi ve oynatıcı |
| `ogle.js` | Öğle yemeği günlüğü |
| `personel.js` | Personel listesi ve doğum günü hatırlatması |
| `yazi.js`, `yazi-isci.js`, `yazi/` | Ses kaydını cihazda yazıya çevirme: Whisper base modeli, transformers.js ve ONNX Runtime (Apache 2.0 / MIT; ayrıntı `yazi/NOTICE.txt`). Büyük model dosyası 25 MB sınırı için üç parçadır |
| `ym/` | Şirketsel programı (tek dosya): Kurumsal Merkez, arama, yasal takvim, sunum ve dışa aktarma |
| `sw.js` | Çevrimdışı çalışma; site dosya veremezse (404, 5xx) kurulu uygulama kayıtlı kopyasıyla açılır |
| `manifest.webmanifest`, `icons/` | Uygulama olarak kurulum ve simgeler (`rade-mavi*`; eski `dost-*`, `portre` kullanılmaz) |
| `img/` | RaDe el yazısı imzası, bölümlerin süslü yazıları, Bayat damgası ve gün batımı başlık resmi (özgün çizim) |
