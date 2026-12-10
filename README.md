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
- **Hızlı Bilgi:** Üç kutuyla açılır: **Diğer Şifreler** (şifre listesine gider), **Şirket Kartvizitleri** ve **Benim**; altında **Yasal Rakamlar**. **Şirket Kartvizitleri** ve **Benim** kutuların altına açılır, aynı kutuya yeniden dokununca kapanır. **Benim**'de kartvizitin ve **IBAN'ların** durur; altındaki **Kişiler** satırı aile bireylerinin kimlik bilgilerine götürür. Kartvizitin **açık** gelir: bilgilerin, gönderme düğmeleri ve IBAN'ların tek bakışta görünür; hızlı paylaşmak için ek dokunuş gerekmez. Şirket satırları **tek satırdır**; dokununca olduğu yerde **aşağıya** karta açılır, **×** yine tek satıra indirir. Karttaki her bilgi satırına dokununca o bilgi kopyalanır. Telefonda sayfa kaydırılınca üstteki hava ve RaDe satırları yukarıda kalır; bölüm kutuları ve arama sabit durur.
  - **Takvim:** Hızlı Bilgi'de takvim kartı yoktur; takvim, hatırlatmalar, toplantı notları ve yaklaşanlar ikon sırasındaki **takvim** simgesinden açılır.
  - **Şahsi kartvizitim:** Tepedeki **Önizle** (ya da ada dokunmak) gidecek görseli gösterir. Altında **Paylaş**, **WhatsApp**, **E-posta** ve **Görsel kopyala**. **IBAN'larım** açık gelir (başlığına dokununca kapanır): Şirketsel'deki gibi her hesabın solunda işaret yuvarlağı, en üstte **Tümünü seç** durur. Kartvizitle yalnız işaretlediğin hesaplar gider (hiçbiri işaretlenmezse kartvizit IBAN'sız gider); seçim hatırlanır ve eşitlenir. Alttaki çubuk yalnızca işaretli IBAN'ları gönderir. Her paylaşımda (mesaj, görsel, PDF) **banka** ve **şube** adı da yazar. **Yeni IBAN kaydet** şahsi hesap ekler.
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
  - **Toplantı notu:** Takvimde bir güne dokunup **Toplantı notu** deyince **tam ekran toplantı sayfası** açılır: tarih, saat, yer, katılımcılar, **Kişisel/Tüzel**, **Bekliyor/Tamamlandı**, **+ Gündem**, **+ Karar**, **+ Yapılacak** (işaretlenebilir madde), ses kaydı, fotoğraftan yazı, takip hatırlatması, **Paylaş** ve **Telefon takvimine ekle**. Sayfanın üstündeki **yazım dili**: **Normal** (yazdığın yer), **Düz**, **Tutanak**, **Resmî**. Son üçü toplantıyı o dilde gönderime hazır gösterir (**WhatsApp**, **E-posta**, **PDF**, **Kopyala**); **Normal**'e dönünce yazmaya devam edilir. Paylaşım penceresinde de **Normal** (yalnız yazdığın gibi) seçilebilir. Takvim satırındaki paylaş düğmesi sayfayı açmadan gönderir. Toplantı notları Not Defteri'nde de durur; hepsi **Toplantı notlarım** altında toplanır. Takvimde eskiden kaydedilmiş toplantılar da aynı sayfada açılır ve ilk değişiklikte Not Defteri'ne taşınır.
  - **Ne yedin?:** Gelmiş bir günde **Ne yedin?**'e dokununca altında küçük bir alan açılır: **Yemedim** tek dokunuşla yemek günlüğüne yazılır; yedikse kısa bir not (istenirse fotoğraf) yazıp **Kaydet**. **Yemek günlüğüm** günleri sırayla gösterir; eski sürümde seçilmiş öğün işaretleri adlarıyla okunur. Yazı ve küçük resim şifreli dosyada eşitlenir; büyük fotoğraf yalnızca çekildiği cihazda kalır.
  - **Telefon ve bilgisayar:** Takvime yazdıkların iki cihazda da görünsün diye ikisinde de **senkron açık** olmalıdır. Takvimin altındaki **Eşitleme ve uyarılar** satırı durumu gösterir; dokununca **Şimdi eşitle** ya da **Eşitlemeyi aç** çıkar.
  - **Ana ekran simgesinde sayı:** o satırın içinde **Simgede sayı göster** ile izin verilir (iPhone'da uygulama ana ekrandan açılmalı). Sayı, uygulamayı son kullandığın andaki sayıdır.
  - **Kapalıyken:** uygulama kapalıyken kendiliğinden yeni uyarı gelemez. Saatinde uyarılmak istediğin hatırlatmayı yanındaki takvim düğmesiyle telefon takvimine ekle.
  - Takvim hatırlatmaları şifrelerle birlikte şifreli saklanır ve eşitlenir. Güncellenmemiş eski bir cihaz bunları göstermez ama silmez.
- **Not Defteri:** Tek bir yazma kutusu vardır: yaz, **mikrofonla** konuş ya da **kamerayla** fotoğraftan yazı al; üçü de **aynı nota** eklenir. Kutunun üstünde **Kişisel / Tüzel** seçilir, altında solda Ses ve Foto, sağda **Kaydet** durur. **Kaydet** deyince not alttaki listeye küçük bir satır olarak geçer.
  - **Liste:** **Tümü**, **Kişisel**, **Tüzel** süzgeci; notlar **aylara göre** toplanır, her ayın başlığında not sayısı ve bekleyenler yazar. Satırın başında durum işareti durur: **kırmızı soru** (bekliyor), dokununca **yeşil tik**; altındaki **Aktar** işaretlenince yeşile döner ve notu arşive gönderir. Notun içine girmeden **Kopyala** ve **Paylaş** simgeleri yandadır. Satıra dokununca not **doğrudan düzenlenebilir** açılır. Beş ya da daha çok not olunca arama kutusu çıkar.
  - **Kişisel ↔ Tüzel taşıma:** Satırdaki **Kişisel ⇄** / **Tüzel ⇄** düğmesi notu öbür tarafa geçirir. **Seç ve taşı** ile birkaç not işaretlenip birlikte **Kişisel'e** ya da **Tüzel'e** taşınır veya **arşivlenir**. İşlemden sonra altta bir süre **Geri al** durur.
  - **Arşiv:** İşaretlenen not **Aktar** ile (not penceresinde de vardır; birkaç işaretli not için **İşaretli … notu arşive aktar**) arşive gider; yanlışlıkla olduysa **Geri al**. Arşivde aktarılan notların **üstü yeşil çizilidir**; işaretsiz bir arşiv notu işaretine dokunularak yeşile boyanır. Arşivdeki notlar **arşive girdikleri tarihe göre** aylarla sıralanır ve **kilitlidir**: değiştirmek için nota dokunup **Kilidi aç ve değiştir** denir. **Arşivden çıkar** notu yeniden bekleyene alır. Aramada arşivdeki eşleşmeler ayrıca gösterilir.
  - **Kaydetmeden önce:** **Kaydet**'e basana kadar yazılan yalnızca **o cihazda, şifreli** durur: listeye girmez, öbür cihaza gitmez; uygulama kilitlense ya da kapansa da yazı alanında geri gelir. **Tamamını sil**, hiçbir şeyi kaydetmeden yazıyı, ses kayıtlarını ve fotoğraftan okunan yazıyı siler.
  - **Yazı:** Konuşarak yazmak için telefonda klavyedeki 🎤 simgesine, bilgisayarda **Win+H** tuşlarına basılır.
  - **Ses:** **Ses**'e dokununca kayıt başlar ve düğme **Durdur** olur; durdurunca kayıt yazı alanının altına eklenir (tek kayıt en çok 15 dakika). Kayıt sürerken **Kaydet**'e basılırsa kayıt durdurulup nota eklenir; uygulama arka plana geçerse o ana kadarki ses saklanır. Kayıtlar dinlenir, paylaşılır, silinir. **Ses kayıtları yalnızca kaydedildiği cihazda, şifreli durur;** öbür cihazda notun yazısı ve kaydın nerede olduğu görünür. Şifreli yedekte ses yoktur; önemli kayıtları **Paylaş** ile ayrıca sakla.
  - **Yazıya çevir:** Her ses kaydının altındaki düğme, kayıttaki konuşmayı yazıya çevirip nota ekler. **Çevirme cihazın içinde yapılır; ses hiçbir yere gönderilmez.** Açık kaynaklı Whisper (küçük "base" modeli) uygulamanın kendi dosyalarındadır: ilk kullanımda bir kez yaklaşık 90 MB iner (Wi-Fi'de yapmak iyi olur), sonra internetsiz de çalışır. Küçük bir model olduğu için Türkçede hata yapar: temiz yapay sesle denemede kabaca her on sözcükten biri yanlıştı; gerçek, gürültülü ya da hızlı konuşmada hata artabilir. Sayıları ve isimleri mutlaka kontrol et. Belleği az ya da eski telefonlarda yavaş olabilir ya da çalışmayabilir.
  - **Foto:** Dokununca küçük simgelerle **Kamera** mı **Ekran görüntüsü** mü diye sorar. Telefonda Kamera kamerayı açar, Ekran görüntüsü telefonun görsellerinden seçtirir; bilgisayarda web kamerası, ekran ya da pencere alıntısı veya **Dosya** seçilir (ekran alıntısı yazı alanına **Ctrl+V** ile de yapıştırılabilir). Yalnızca **net okunan** yazı eklenir; okunamayan yerler atlanır (…), anlamsız harf yığını yazılmaz. Gölgeli ya da tek yandan ışık alan çekimlerde ışık okumadan önce dengelenir. **Okuma cihazın içinde yapılır; fotoğraf hiçbir yere gönderilmez ve saklanmaz.** Okuma motoru (açık kaynaklı Tesseract) uygulamanın kendi dosyalarındadır; ilk kullanımda en çok 6 MB iner, sonra yeniden inmez. Rakamları ve isimleri mutlaka kontrol et: eğik ya da bulanık fotoğrafta hata artar, el yazısını iyi okuyamaz.
  - **Not penceresi:** Başlık, Kişisel/Tüzel, **Bekliyor/Tamamlandı** ve **Aktar**, **Ses kaydet**, **Fotoğraf oku**, **Listeye çevir**, **Hatırlatma**, **Üste sabitle** (not en üstte durur), **Claude’a sor** ve **Paylaş**. Altta **Kaydet** ve pencere açıldığındaki hâle döndüren **Geri al** vardır.
  - **Yapılacaklar:** **Listeye çevir** notun satırlarını işaretlenebilir maddelere çevirir (**Yazıya çevir** geri döndürür).
  - **Hatırlatma:** Tarih ve istenirse saat seçip **Takvime ekle** deyince takvim dosyası (.ics) hazırlanır; telefonun ya da bilgisayarın takvimi hatırlatır (takvimde notun yazısı da görünür).
  - **Paylaşım:** Satırın yanındaki paylaşım simgesi ya da not penceresindeki **Paylaş**, **Düz not, Toplantı tutanağı, Resmî yazı, Bilgi talebi** kalıplarının seçildiği pencereyi açar. Giden yazıda **yalnızca notun bilgisi** vardır; altına imza ya da kartvizit eklenmez. Yazı gönderilmeden önce düzeltilebilir; WhatsApp, e-posta, antetli ve kopyalanabilir PDF ya da kopyalama ile gider, istenirse yeni not olarak saklanır. Bu cihazdaki ses kayıtları da buradan gönderilir.
  - Yazı notları şifrelerle aynı **şifreli** dosyada durur ve eşitlenir. Önceki sürümde nota verilen sınıf artık gösterilmez ama notla birlikte saklanır. Güncellenmemiş eski bir cihaz notları göstermese de silmez.
- **Claude’a sor:** Uygulamada bir kelime, cümle ya da satır **seçince** altta **Claude’a sor** düğmesi çıkar (Şirketsel'de de). Bir alana **uzun basınca** (telefonda parmakla, bilgisayarda fareyle) alan işaretlenir ve **Kopyala / Claude’a sor** çıkar; telefonda ayrıca **Metni seç** ile yalnız bir parçası seçilir. Üst şeridin ortasındaki **Claude** simgesi küçük bir soru alanı açar; seçili yazı oraya kendiliğinden gelir. Not penceresindeki **Claude’a sor** seçili parçayı, seçim yoksa notun yazısını alır. Açılan pencerede **Araştır, Açıkla, Çevir, Özetle, Düzelt** seçilebilir; gidecek yazı görülür, düzeltilir, istenirse soru eklenir. Uygulama Claude'da gönder düğmesine basamaz; göndermeyi sen yaparsın.
  - **Claude uygulamasında sor**, Claude uygulamasını soru yazılı olarak açar. Bu bağlantı bilgisayardaki Claude uygulaması için belgelenmiştir; telefonda açılmazsa ya da soru boş gelirse soruyu yapıştır ya da öbür düğmeyi kullan. **Tarayıcıda sor**, claude.ai'yi açar (bilgisayarda ayrı küçük bir pencerede); soruyu oraya yapıştırıp gönder. İki yolda da soru önce **panoya kopyalanır**; hiçbir internet adresine yazılmaz. Cevap Claude tarafında, ayrı pencerede görünür; Claude hesabı gerekir.
  - Gönderdiğin yazı Claude'a (Anthropic) gider. Yazıda TC kimlik numarasına benzeyen bir sayı, IBAN, kart numarası ya da şifre gibi bir bilgi varsa uyarır ve göndermek için ikinci dokunuş ister. **Kişiler** ve **Diğer Şifreler** listelerinde, giriş, parola ve ayar pencerelerinde düğme hiç çıkmaz.
- **Hikâyeler:** Üstte beş başlık kutusu: en üstte **Kısa Hikâyeler** stüdyosu; altında **Günlük Hikâyeler**, **Samuray Hikâyeleri**, **Çöp Adam Oyunu** ve **Özdeyişler**. Her kutuda kaç eser, hikâye, bölüm ya da oyun olduğu yazar.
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

### Hikâyeler nasıl kuruluyor?

- **Güne göre:** Hafta içi iş (yol, ofis, toplantı, saha, evden çalışma…), cumartesi ev işleri, çarşı ve komşu, pazar gezi. 23 Nisan, 19 Mayıs, 30 Ağustos ve 29 Ekim tören günleri; 18 Mart ve 10 Kasım anma günleri (10 Kasım'da bayrak yarıya iner, süs yoktur). Dini bayramlar ve arifeleri, Anneler ve Babalar Günü, Nevruz, Hıdırellez, Şeb-i Yelda, yılbaşı gibi özel günler; ağustosun ikinci haftasında yaz yolculuğu, nisan sonunda Kapadokya, şubatta dağ, kasım başında orman gezisi. Mevsime ve havaya uymayan bölümler seçilmez (kışın leylek, yağmurda piknik yok).
- **Nasıl üretiliyor:** Elle yazılmış 160'tan fazla bölüm (sahne, anlatım, konuşmalar) bir kurguyla gün gün birleştirilir; mevsim cümleleri ve gencin iç sesi eklenir. Aynı bölümler yıl içinde farklı günlerde yeniden geçebilir; başlıkların her biri farklıdır. Aynı yıl her açılışta aynı hikâyeler gelir.
- **Dinî bayram tarihleri** şimdilik 2025–2027 için tanımlı (takvimdeki listeyle aynı: `journal.js` ve `gunluk.js`).
- **Müzik:** Her bölüm için kod, o anın havasına göre kısa bir ezgi besteler (ney, santur, saz, flüt, yaylı, darbuka… hicaz ve uşşak gibi makamlar dahil). Bazı sakin bölümlerde kamu malı klasik eserlerin kısa, sadeleştirilmiş pasajları çalar. Müzik tarayıcıda üretilir; hoparlör düğmesiyle kapatılabilir. Müzik yalnızca bu bölümde vardır.
- **Düğmeler:** Dalga düğmesi ortam sesini, hoparlör düğmesi müziği, anlatımlı hikâyede mikrofon düğmesi Ramazan'ın sesini açıp kapatır; her biri ayrı hatırlanır. Daha önce müziği kapatmış olmak Ramazan'ı susturmaz.
- **Anlatıcı Ramazan:** Bazı günlerin hikâyesini Ramazan okur; şimdilik 28, 29, 30 Kasım ve 1, 3, 9, 14 Aralık 2026. Bu günler listede mikrofon simgesiyle işaretlidir. Her sahnede o bölümün sözü okunur, bu sırada müzik kısılır; söz bitince sahne müzikle sürer. Kayıtlar `ses/` klasöründedir (zamanları `ses.js`). Öbür günlerin anlatımı henüz yoktur; yazı ekranda akar, ortam sesi ve müzik çalar. Anlatımlı günde internet yoksa hikâye anlatıcısız akar. Bu günlerin seslendirmesi [ElevenLabs](https://elevenlabs.io) ile, ücretsiz paketle üretildi; ticari kullanım için uygun değildir.

## Simge

Akşam karanlığında hikâyedeki genç ayakta, boz kurt yanında oturuyor; ikisi de bize bakıyor. Ana ekran simgesinde üstlerinde ışık saçan **Bayat boyu damgası** vardır. Uygulamanın içinde damga simgenin hemen yanında, dışarıda durur. Damga, Yazıcıoğlu'na göre (XV. yüzyıl) çizilen biçimden uyarlanmıştır; kaynak: [TDV İslâm Ansiklopedisi, "Bayat"](https://islamansiklopedisi.org.tr/bayat). Aynı maddede Kâşgarlı Mahmud ve Reşîdüddin'e göre farklı biçimler de gösterilir.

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
| `hikaye.js` | Hikâyeler ekranı (beş başlık, bugünün afişi, kaldığın yer, süzülen tek liste), oynatıcı ve benzetmeli tarih |
| `kisa.js`, `kisa-video.js` | Kısa Hikâyeler stüdyosu: kütüphane ve beş üretim adımı; videonun cihazda birleştirilmesi |
| `kisa-tarih.js`, `kisa-ask.js`, `kisa-roman.js`, `kisa-siir.js`, `kisa-ozgun.js` | 25 başlangıç eseri: metinler, şiirler, arka plan, üretim komutları ve telif notları |
| `ozdeyis.js`, `seslendir.js` | Kendi özdeyiş arşivin ve cihaz sesiyle okuma |
| `oyun.js` | Çöp Adam’ın Günü oyunu |
| `samuray.js`, `samuray-ses.js` | Beyaz At’ın Yolu: samuray hikâye üreticisi, sahne ve defter; ses motoru |
| `samuray-kayit.js`, `ses/samuray/` | Samuray hikâyelerinin anlatım, ezgi ve ses kayıtları; satır zamanları |
| `muzik.js`, `besteci.js` | Çalgı sesleri, klasik pasajlar ve besteci |
| `ses.js`, `ses/` | Anlatıcı Ramazan'ın kayıtları ve bölüm zamanları |
| `journal.js` | Açılış başlığı ve hikâye takvimi |
| `takvim.js` | Takvim penceresi, hatırlatmalar, uyarılar ve simgedeki sayı |
| `hizli.js` | Hızlı Bilgi: kartvizitler, fatura bilgileri, IBAN, seçim ve paylaşım |
| `liste.js` | Şirket bilgileri ve IBAN'ların Excel görünümünde önizlemesi, kopyalama ve `.xlsx` çıktısı |
| `post.js` | Kartvizit görselleri (tuvalde, cihazda çizilir) ve e-postaya yapışan renkli kartvizit |
| `pdf.js` | Görselle aynı görünen, yazısı seçilip kopyalanabilen PDF (dış kütüphane yok) |
| `yasal.js` | Yasal Rakamlar: hazır rakamlar, yıllara göre tablo, konu ayrıntısı, güncelleme ve paylaşım görseli |
| `aktar.js` | Excel'den yapıştırılan ya da dosyadan gelen şirket tablosunu okuma |
| `tema.js` | Gece / gündüz görünümü |
| `doga.js` | Ortam sesleri: sahnenin yerine ve havasına göre tarayıcıda üretilir (İzle ve Hikâyeler) |
| `xlsx.js` | Excel ve CSV okuyucu (dış kütüphane yok) |
| `dosya.js` | Yüklenen Excel'lerin şifreli saklanması, özeti ve araması |
| `not.js` | Not Defteri: tek yazı alanı (yazı, ses, fotoğraftan yazı), liste ve ayrıntı, yapılacaklar, hatırlatma, taşıma ve arşiv, toplantı sayfası ve nottan paylaşım |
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
| `manifest.webmanifest`, `icons/` | Uygulama olarak kurulum ve simgeler (`dost-*`, `portre`) |
| `img/` | RaDe el yazısı imzası, bölümlerin süslü yazıları, Bayat damgası ve gün batımı başlık resmi (özgün çizim) |
