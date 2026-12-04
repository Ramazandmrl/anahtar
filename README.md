# RaDe — Şifre Yöneticisi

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

- **İzle:** Giriş ekranındaki ya da üst şeritteki **İzle** düğmesi sahneyi tam ekran açar. **Sesi aç** ile sahnenin ortam sesleri gelir (yere, saate ve havaya göre rüzgâr, kuşlar, dalga, çarşı uğultusu, yağmur, gece cırcır böcekleri, adımlar; tarayıcıda üretilir, müzik değildir). **Sıradaki an** başka bir ana geçer. **Günün hikâyesi** bugünün hikâyesini tam ekran açar (giriş yapmadan da). Ses tercihi hatırlanır. Uygulama, sesin iPhone sessiz moddayken de duyulmasını ister; telefonda duyulmazsa sessiz modu kapat.
- **Gece / gündüz:** Üstteki ay (🌙) ya da güneş (☀) düğmesi bütün ekranları, pencereleri ve Şirketsel'i birlikte değiştirir; seçim cihazda saklanır. Sahnenin kendi gündüzü ve gecesi saate göredir.

- **Benzetmeli tarih:** Üstte gün, mevsim ve sahnedeki hikâyenin akışına göre kısa bir ifade yazar (ör. "Güzün son cuma gecesi · yıldızlar kıvılcım gibi").

## Bölümler

Giriş yaptıktan sonra üstte beş kutu var: **Hızlı Bilgi** (girişte ilk o açılır), **Şifreler**, **Şirketsel**, **Notlar** (Not Defteri) ve **Hikâyeler**. Her kutunun kendi rengi ve harf tarzı vardır: turkuaz eğik hız harfleri, mor-pembe çıkartma harfleri, gök mavisi zıplayan harfler, fosforlu kalem üstünde mercan harfler ve Hikâyeler'in kehribar harfleri. Kaç kayıt olduğu yalnızca ilgili bölümün içinde küçük yazar.

- **Üst şerit:** Takvim simgesinin üstünde **hava sıcaklığı, saat ve günün tarihi** durur (telefonda tarih saatin altında). Dokununca hava yenilenir; şehir yazılmamışsa **Ayarlar**'daki şehir alanı açılır. Sağda eşitleme durumu, **Spotify** simgesi ve **Kilitle**'nin üstünde **kapasite pili** vardır. Pile dokununca ne kadarının boş olduğu yüzdeyle ve hangi kayıtların ne kadar yer tuttuğu yazar. Ölçü, şifreli dosyanın tarayıcıda yaklaşık 5 MB'lık yerine göredir; ses kayıtları ve fotoğraflar ayrı, geniş bir alandadır.
- **Spotify:** Üst şeritteki yeşil simge, Spotify uygulamasını ya da sitesini açar. Spotify'da **Paylaş → Bağlantıyı kopyala** ile alınan liste, albüm ya da şarkı adresi buraya eklenir; **Burada çal** Spotify'ın kendi oynatıcısını uygulamanın altında açar ve uygulamada gezerken çalmaya devam eder. Spotify hesabı ve şifresi RaDe'ye girilmez. Tarayıcıda Spotify'a giriş yapılmamışsa (özellikle iPhone ana ekran uygulamasında) parçaların yalnızca kısa önizlemesi çalabilir; tamamı için **Spotify'da aç**.
- **Hızlı Bilgi:** Üstte şahsi kartvizit satırı, altında dokununca açılan iki başlık: **Şirket Kartvizitleri** ve **IBAN'lar**. Aynı anda yalnızca **biri** açık kalır: bir başlığı, bir şirket kartvizitini ya da şahsi kartviziti açınca öbür başlıklar kapanır. Açılan listede her satırın solunda başlığın renginde sağa bakan küçük bir ok, sağında da **›** işareti vardır.
  - **IBAN'lar:** Başlığın altında önce **Benim**, sonra her şirket için ayrı bir başlık vardır. Başlığa dokununca o hesaplar açılır: satıra dokununca ayrıntı ve paylaşım, yandaki düğme IBAN'ı kopyalar. **IBAN ekle** sahibi hazır seçili açılır. Şirketi silinen hesaplar **Diğer** başlığında kalır. Açılan başlığın altında **Tüm IBAN'ları paylaş**, listenin başında (birden çok şirket varsa) **Tüm şirketlerin IBAN listesi** çubuğu vardır: **Paylaş**, **WhatsApp**, **E-posta**, **Kopyala**. Giden bilgi sadedir: ad soyad ya da unvan ve her hesapta banka, şube, para birimi ve IBAN (TL, USD, EUR hep birlikte). Yazı, görsel (kare kart; hesap çoksa uzar) ya da PDF olarak gidebilir.
  - **Kartlar:** Şahsi kartvizit ve her şirket **tek satırdır**. Satıra dokununca olduğu yerde **aşağıya** karta açılır: **Detay** çizgisi ve altında **Paylaş**, **WhatsApp**, **E-posta**, **Kopyala** (şirkette **Görsel kopyala**). Karta ya da çizgiye tekrar dokununca bütün bilgiler iner; her satıra dokununca o bilgi kopyalanır. **×** kartı yine tek satıra indirir.
  - **Gönderme:** Paylaş, WhatsApp ve E-posta önce **Nasıl gönderilsin?** diye sorar. Karttaki dördüncü düğme (**Kopyala / Görsel kopyala**) görseli (PNG) doğrudan kopyalar.
    - **Mesaj olarak:** bilgiler çerçeveli, simgeli ve başlıkları kalın düzenli bir yazı olarak gider; karşı taraf iletinin içinden kopyalar. Telefonda WhatsApp için paylaşım menüsü, e-posta için konusu ve yazısı hazır posta uygulaması açılır. Bilgisayarda **WhatsApp** uygulaması mesaj hazır olarak doğrudan açılır. Bilgisayarda **E-posta**'da renkli, çerçeveli kartvizit panoya kopyalanır ve posta uygulaması açılır: iletinin içine **Ctrl+V**. Yazı bağlantıya sığmayacak kadar uzunsa kopyalanır; açılan sohbete yapıştırılır.
    - **Kartvizit görseli:** kartın resmi gider. Telefonda paylaşım menüsüyle fotoğraf olarak; bilgisayarda görsel kopyalanır, WhatsApp ya da posta açılır: **Ctrl+V**.
    - **PDF olarak:** kartvizitle aynı görünen, yazısı seçilip kopyalanabilen PDF gider. Telefonda paylaşım menüsüyle (WhatsApp'ta yazısı ayrıca panoya alınır, e-postada iletiye de eklenir). Bilgisayarda PDF **İndirilenler**'e iner ve uygulama açılır: dosyayı sohbete sürükle ya da e-postaya ekle.
    - Bilgisayarda WhatsApp'ın doğrudan açılması için **WhatsApp masaüstü uygulaması** kurulu olmalıdır.
  - **Kartvizitin görünümü:** Mor başlık bandı, altında beş renkli şerit (mavi, lavanta, sarı, turuncu, zeytin) ve beyaz gövde; her bilgi renkli simge kutusunun yanında. İletişim kişisi ayrı bir kutu değil, kartvizitin son satırıdır: ince bir çizginin altında küçük **İletişim** başlığı, ad, telefon ve e-posta. Asıl öne çıkan şirkettir. Ekrandaki kartlar, paylaşılan görsel, PDF ve e-postaya yapışan kartvizit aynı tasarımdadır. Şirket kartvizitlerinde **RaDe** imzası yoktur; yalnızca şahsi kartvizitte vardır.
  - **Paylaşılan şirket kartviziti (Kısa):** Unvan, vergi dairesi, vergi no, adres, telefon, web ve **iletişim kişisi**. Karttaki dört düğme, **Seç** ve **Tümünü seç** bunu kullanır. **Tümü** düğmesi bütün bilgileri (MERSİS, sicil, KEP, SAP…) gönderir. Ayrıntıdaki **Önizle** penceresinde **Kısa / Tümü** arasında geçilir. Penceredeki **Mesaj olarak** satırı bilgileri iletinin içinde, **Dosya olarak** satırı PDF ya da görsel verir. **Beni de ekle → İletişim** ile adın ve numaran, unvanınla (boşsa Muhasebe Müdürü) **İletişim** başlığıyla eklenir; **Ekleme** seçilirse eklenmez.
  - **Birden çok şirket:** **Seç** ile istediklerini işaretle. Birden çok şirkette **İletişim** **en sonda bir kez**, son kartvizitin altında görünür (istenirse eklenmez). **Ayrı ayrı görseller** her şirketi PDF'in ayrı bir sayfasına, **Tek görselde liste** hepsini tek sayfaya koyar.
  - PDF telefonda ya da bilgisayarda hazırlanır; indirilen PDF'ler **İndirilenler** klasöründe kalır.
  - **Excel'den ekle:** Excel'de tabloyu başlık satırıyla kopyalayıp yapıştır ya da `.xlsx` / `.csv` dosyasını seç. Tanınan sütunlar: SAP, Şirket, V.Dairesi, V.D., V.No, Adres, V.Kod, Kısa İsmi, Ticaret Odası, Ticaret Sicil, Mersis, KEP, Nace, Kuruluş Tarihi, Tel, E-posta, Web; öbürleri ek satır olur. Kaydetmeden önce kontrol listesi çıkar: eksik V.D. kodu, 10 haneli olmayan vergi numarası, vergi numarasıyla uyuşmayan MERSİS. Excel'in sildiği baştaki sıfırlar geri eklenir. Aynı vergi numarası varsa yeni kart açılmaz, eskisi güncellenir.
  - Kartlar şifrelerle aynı **şifreli** dosyada saklanır ve eşitlenir; **uygulamanın koduna ya da bu herkese açık klasöre hiçbir şirket bilgisi yazılmaz**.
- **Şifreler:** Dokununca üç büyük kutu gelir: **Şifreler**, **Bankalar**, **Kişiler**. Bir kutuya girince üstteki renkli düğme hangi bölümde olduğunu gösterir; oradan öteki bölümlere geçebilir, **Geri** ile (ya da telefonun geri tuşuyla) üç kutuya dönebilirsin. Üç kutunun üstündeki arama üç bölümde birden arar.
  - **Kişiler:** Her kayıtta **ad soyad**, **TC kimlik numarası**, **doğum tarihi**, **telefon**, **kan grubu** ve not vardır; yalnızca ad soyad zorunludur. İsimler yaşa göre renklenir (doğum tarihi yoksa gri). İsmin altında TC **3-3-2-3** boşluklu; satırın sağında yaş, altında doğum tarihi yazar. **Sıra:** kayıttaki **Listede yeri** alanından 1, 2, 3… verdiklerin en üstte durur; diğerleri yaşa göre büyükten küçüğe, doğum tarihi olmayanlar en sonda sıralanır. Soldaki iki düğme TC numarasını (boşluksuz) ve ismi kopyalar. Arama isim, TC, telefon, kan grubu, doğum tarihi ve notta arar. Doğum tarihi yazılırken noktalar kendiliğinden gelir ve yaş hemen görünür. Uygulama numaranın TC denetim kuralına uyup uymadığını söyler. Bu yalnızca yazım hatasını yakalar, numaranın kime ait olduğunu doğrulamaz. Kurala uymayan ya da zaten kayıtlı bir numara ikinci basışta yine de kaydedilir. Güncellenmemiş bir cihaz bir kişiyi düzenlese de doğum tarihi, telefon ve kan grubu silinmez.
  - **Şifreler** ve **Bankalar:** Satırda solda büyük kopyalama düğmeleri (🔑 şifre, 👤 kullanıcı adı), sonra harf rozeti ve isim. İsme dokununca kayıt açılır; formun üstündeki seçimle kayıt iki bölüm arasında taşınır. Bankalar'da banka adı listeden seçilebilir. Bölümler gelmeden önce eklenen kayıtlar **Şifreler** kutusundadır (eski adı Diğer Şifreler).
  - **Aile** ve **Diğer:** **Şifreler** kutusu ikiye ayrılır. Aileye alınacak kayıtlar **Aile'ye kayıt seç** ile toplu işaretlenir ya da kayıt formunda seçilir; işaretlenmeyenler **Diğer** başlığındadır. Aramada iki başlık birlikte aranır; arama büyük-küçük harfe ve I/İ farkına takılmaz (ör. “gmail”, “GMAIL” kaydını bulur).
- **Şirketsel:** Şirket programı (`ym/` klasörü). Ayrıca giriş istemez; RaDe'ye giriş yapmış olmak yeterli. Doğrudan açılmaya çalışılırsa RaDe'nin giriş ekranına yönlendirir. **Şirketler → Şirketler ve Kimlik Bilgileri** sayfası Hızlı Bilgi'deki şirket satırlarını ve kartlarını aynı mantıkla gösterir (kayıtlar tektir; burada eklenen ya da düzenlenen orada da görünür; sayfa yalnızca giriş açıkken okur). **IBAN Listesi**, **Personel Listesi** ve **Yasal Rakamlar** dışındaki öteki sayfaların verileri örnek veridir. Menüde **sağ oklu** kutuya dokununca alt başlıklar onun sağında hep birlikte açılır. Menünün üstündeki arama, sayfaları ve yüklenen dosyaların içindeki satırları bulur.
  - **IBAN Listesi:** Bütün şirketlerin hesapları tek sayfada; satıra dokununca IBAN kopyalanır. **Tüm şirketlerin IBAN listesi** hepsini tek seferde paylaşır; her şirket kartında da **Tüm IBAN'ları paylaş** vardır.
  - **Personel Listesi:** Ad, şirket, birim, görev, doğum tarihi, işe giriş, telefon, e-posta ve özel not. **★** ile işaretlediğin kişilerin doğum günü bir gün önce ve o gün uyarı penceresinde, takvimde ve bekleyenlerde notuyla birlikte çıkar; uyarı uygulama açıkken ya da girişte gelir. **Excel'den aktar** yalnızca tanınan sütunları alır; TC kimlik numarası alınmaz. Kayıtlar şifreli dosyada durur ve eşitlenir.
  - **Yasal Rakamlar:** Asgari ücret, SGK taban ve tavanı, kıdem tazminatı tavanı ve gelir vergisi dilimleri; 2020–2026 yıl yıl ve **Karşılaştır**. Rakamlar çoğunlukla ikincil kaynaklardan derlendi (kaynaklar sayfanın altında); resmî işlemde Resmî Gazete, SGK ve Gelir İdaresi duyurularını esas al. 2027 rakamları 4 Aralık 2026'da henüz açıklanmamıştı.
  - **Excel yükle:** Her alt sayfada `.xlsx` ya da `.csv` (en çok 10 MB; eski `.xls` değil) yüklenebilir. Dosya cihazda okunur, cihaza özel bir anahtarla **şifrelenir ve yalnızca o cihazda saklanır**: GitHub'a yüklenmez, başka cihaza gitmez. Açınca satır sayısı ve sayı sütunlarının toplamları (dosyada TOPLAM satırı varsa onunki), arama, satır ayrıntısı ve paylaşma gelir.
  - Uygulama silinir ya da **Bu cihazdaki şifreleri sil** denirse bu dosyalar da silinir; asıllarını sakla. Gerçek şirket verisi yüklemeden önce şirketinin bilgi güvenliği kurallarına bak.
- **Takvim ve hatırlatmalar:** Giriş yaptıktan sonra üst çubukta **RaDe** yazısının hemen yanında küçük bir takvim simgesi durur; üzerindeki amber sayı bekleyen uyarıları gösterir. Dokununca takvim **tam ekran** açılır.
  - **Hikâye takvimi:** Pencerenin üstündeki "ayın yolu"nda genç ayın günlerinde yürür; hafta sonlarında sokak feneri, tatil ve önemli günlerde bayrak vardır. Yandaki takvim yaprağında bugün için o anın hikâyesi, başka bir gün seçilince o gecenin ay evresi görünür. Günlerin altındaki işaretler: kırmızı nokta bekleyen hatırlatma, mavi nokta toplantı notu, turuncu çizgi öğle yemeği, pasta doğum günü.
  - Bir güne dokunup **Hatırlatma ekle** (tarih, istenirse saat). Yuvarlak ✓ ile “yapıldı” işaretlenir; satıra dokununca düzenlenir ya da silinir. Form açıkken güne dokunmak formdaki tarihi değiştirir.
  - Not Defteri hatırlatmaları (satırdan notu açılır) ile **resmî tatil ve önemli günler** de takvimde görünür ve uyarır.
  - **Uyarılar:** girişte bekleyen varsa **Hatırlatman var** penceresi açılır (aynı uyarı girişte günde bir kez); uygulama açıkken saati gelince yeniden açılır. Pencerede ve takvimde bekleyenlerin hepsi renkli başlıklarla listelenir: **Saati geldi**, **Gecikenler**, **Bugün**, **7 gün içinde**, **Daha sonra** ve doğum günleri. Giriş ve kilit ekranında yalnızca **Hatırlatman var** ve sayısı görünür. Hatırlatma yazıları şifreli kalır; kilitliyken uyarabilmek için cihazda yalnızca tarih ve saatler tutulur.
  - **Toplantı notu:** Takvimde bir güne dokunup **Toplantı notu** ile o güne not yazılır; hepsi **Toplantı notlarım** altında toplanır.
  - **Öğlen ne yedin?:** Seçili güne yemek yazısı ve fotoğrafı eklenir; **Yemek günlüğüm** günleri sırayla gösterir. Yazı ve küçük resim şifreli dosyada eşitlenir; büyük fotoğraf yalnızca çekildiği cihazda kalır.
  - **Telefon ve bilgisayar:** Takvime yazdıkların iki cihazda da görünsün diye ikisinde de **senkron açık** olmalıdır. Takvimin altındaki satır eşitleme durumunu yazar; **Şimdi eşitle** ya da **Eşitlemeyi aç** buradadır.
  - **Ana ekran simgesinde sayı:** takvimde **Simgede sayı göster** ile izin verilir (iPhone'da uygulama ana ekrandan açılmalı). Sayı, uygulamayı son kullandığın andaki sayıdır.
  - **Kapalıyken:** uygulama kapalıyken kendiliğinden yeni uyarı gelemez. Saatinde uyarılmak istediğin hatırlatmayı yanındaki takvim düğmesiyle telefon takvimine ekle.
  - Takvim hatırlatmaları şifrelerle birlikte şifreli saklanır ve eşitlenir. Güncellenmemiş eski bir cihaz bunları göstermez ama silmez.
- **Not Defteri:** Üstte **Yazı**, **Ses** ve **Foto** düğmeleri, hemen altında not yazma alanı vardır. Üçü de **aynı nota** eklenir: yazdığın yazı, ses kaydı ve fotoğraftan okunan yazı. Yazarken **Kişisel** ya da **Tüzel** seçilir. **Kaydet** deyince not alttaki listeye küçük bir satır olarak geçer.
  - **Liste:** **Tümü**, **Kişisel**, **Tüzel** süzgeci; notlar **aylara göre** toplanır, her ayın başlığında not sayısı ve bekleyenler yazar. Satırın başında **yeşil tik** (tamamlandı) ya da **kırmızı soru** (bekliyor) durur; dokununca değişir. Notun içine girmeden **Kopyala** ve **Paylaş** simgeleri yandadır. Satıra dokununca not **doğrudan düzenlenebilir** açılır. Beş ya da daha çok not olunca arama kutusu çıkar.
  - **Kaydetmeden önce:** **Kaydet**'e basana kadar yazılan yalnızca **o cihazda, şifreli** durur: listeye girmez, öbür cihaza gitmez; uygulama kilitlense ya da kapansa da yazı alanında geri gelir. **Tamamını sil**, hiçbir şeyi kaydetmeden yazıyı, ses kayıtlarını ve fotoğraftan okunan yazıyı siler.
  - **Yazı:** Konuşarak yazmak için telefonda klavyedeki 🎤 simgesine, bilgisayarda **Win+H** tuşlarına basılır.
  - **Ses:** **Ses**'e dokununca kayıt başlar ve düğme **Durdur** olur; durdurunca kayıt yazı alanının altına eklenir (tek kayıt en çok 15 dakika). Kayıt sürerken **Kaydet**'e basılırsa kayıt durdurulup nota eklenir; uygulama arka plana geçerse o ana kadarki ses saklanır. Kayıtlar dinlenir, paylaşılır, silinir. **Ses kayıtları yalnızca kaydedildiği cihazda, şifreli durur;** öbür cihazda notun yazısı ve kaydın nerede olduğu görünür. Şifreli yedekte ses yoktur; önemli kayıtları **Paylaş** ile ayrıca sakla.
  - **Yazıya çevir:** Her ses kaydının altındaki düğme, kayıttaki konuşmayı yazıya çevirip nota ekler. **Çevirme cihazın içinde yapılır; ses hiçbir yere gönderilmez.** Açık kaynaklı Whisper (küçük "base" modeli) uygulamanın kendi dosyalarındadır: ilk kullanımda bir kez yaklaşık 90 MB iner (Wi-Fi'de yapmak iyi olur), sonra internetsiz de çalışır. Küçük bir model olduğu için Türkçede hata yapar: temiz yapay sesle denemede kabaca her on sözcükten biri yanlıştı; gerçek, gürültülü ya da hızlı konuşmada hata artabilir. Sayıları ve isimleri mutlaka kontrol et. Belleği az ya da eski telefonlarda yavaş olabilir ya da çalışmayabilir.
  - **Foto:** Dokununca küçük simgelerle **Kamera** mı **Ekran görüntüsü** mü diye sorar. Telefonda Kamera kamerayı açar, Ekran görüntüsü telefonun görsellerinden seçtirir; bilgisayarda web kamerası, ekran ya da pencere alıntısı veya **Dosya** seçilir (ekran alıntısı yazı alanına **Ctrl+V** ile de yapıştırılabilir). Yalnızca **net okunan** yazı eklenir; okunamayan yerler atlanır (…), anlamsız harf yığını yazılmaz. Gölgeli ya da tek yandan ışık alan çekimlerde ışık okumadan önce dengelenir. **Okuma cihazın içinde yapılır; fotoğraf hiçbir yere gönderilmez ve saklanmaz.** Okuma motoru (açık kaynaklı Tesseract) uygulamanın kendi dosyalarındadır; ilk kullanımda en çok 6 MB iner, sonra yeniden inmez. Rakamları ve isimleri mutlaka kontrol et: eğik ya da bulanık fotoğrafta hata artar, el yazısını iyi okuyamaz.
  - **Not penceresi:** Başlık, Kişisel/Tüzel, **Bekliyor/Tamamlandı**, **Ses kaydet**, **Fotoğraf oku**, **Listeye çevir**, **Hatırlatma**, **Üste sabitle** (not en üstte durur), **Claude’a sor** ve **Paylaş**. Altta **Kaydet** ve pencere açıldığındaki hâle döndüren **Geri al** vardır.
  - **Yapılacaklar:** **Listeye çevir** notun satırlarını işaretlenebilir maddelere çevirir (**Yazıya çevir** geri döndürür).
  - **Hatırlatma:** Tarih ve istenirse saat seçip **Takvime ekle** deyince takvim dosyası (.ics) hazırlanır; telefonun ya da bilgisayarın takvimi hatırlatır (takvimde notun yazısı da görünür).
  - **Paylaşım:** Satırın yanındaki paylaşım simgesi ya da not penceresindeki **Paylaş**, **Düz not, Toplantı tutanağı, Resmî yazı, Bilgi talebi** kalıplarının seçildiği pencereyi açar. Giden yazıda **yalnızca notun bilgisi** vardır; altına imza ya da kartvizit eklenmez. Yazı gönderilmeden önce düzeltilebilir; WhatsApp, e-posta, antetli ve kopyalanabilir PDF ya da kopyalama ile gider, istenirse yeni not olarak saklanır. Bu cihazdaki ses kayıtları da buradan gönderilir.
  - Yazı notları şifrelerle aynı **şifreli** dosyada durur ve eşitlenir. Önceki sürümde nota verilen sınıf artık gösterilmez ama notla birlikte saklanır. Güncellenmemiş eski bir cihaz notları göstermese de silmez.
- **Claude’a sor:** Uygulamada bir kelime, cümle ya da satır **seçince** altta **Claude’a sor** düğmesi çıkar (Şirketsel'de de). Bir alana **uzun basınca** (telefonda parmakla, bilgisayarda fareyle) alan işaretlenir ve **Kopyala / Claude’a sor** çıkar; telefonda ayrıca **Metni seç** ile yalnız bir parçası seçilir. Üstte takvimin yanındaki **Claude** simgesi küçük bir soru alanı açar; seçili yazı oraya kendiliğinden gelir. Not penceresindeki **Claude’a sor** seçili parçayı, seçim yoksa notun yazısını alır. Açılan pencerede **Araştır, Açıkla, Çevir, Özetle, Düzelt** seçilebilir; gidecek yazı görülür, düzeltilir, istenirse soru eklenir. Uygulama Claude'da gönder düğmesine basamaz; göndermeyi sen yaparsın.
  - **Claude uygulamasında sor**, Claude uygulamasını soru yazılı olarak açar. Bu bağlantı bilgisayardaki Claude uygulaması için belgelenmiştir; telefonda açılmazsa ya da soru boş gelirse soruyu yapıştır ya da öbür düğmeyi kullan. **Tarayıcıda sor**, claude.ai'yi açar (bilgisayarda ayrı küçük bir pencerede); soruyu oraya yapıştırıp gönder. İki yolda da soru önce **panoya kopyalanır**; hiçbir internet adresine yazılmaz. Cevap Claude tarafında, ayrı pencerede görünür; Claude hesabı gerekir.
  - Gönderdiğin yazı Claude'a (Anthropic) gider. Yazıda TC kimlik numarasına benzeyen bir sayı, IBAN, kart numarası ya da şifre gibi bir bilgi varsa uyarır ve göndermek için ikinci dokunuş ister. **Şifreler** bölümünde, giriş, parola ve ayar pencerelerinde düğme hiç çıkmaz.
- **Hikâyeler:** Üstte üç sekme: **Özdeyişler**, **Hikâyeler** ve **Oyunlar**.
  - **Özdeyişler:** Günün özdeyişi ve atasözleri, Atatürk, Mevlâna, Yunus Emre, Hacı Bektaş ve dünyadan sözler; **Dinle**, **Kopyala**, **Paylaş**, **Başkası**.
  - **Kibrit Kız:** Saçının ucunda küçük bir alev yanan kız ve dostu Mavi Kuş: sesli, çizgi film gibi kısa bölümler; tam ekran ve yatay ekranda da izlenir. **Dinle** ve Kibrit Kız cihazın kendi Türkçe sesiyle okur; cihazda Türkçe ses yoksa yazı ekranda kalır.
  - **Yılın hikâyeleri:** Yılın her gününe bir hikâye (365, artık yılda 366). **Bugünün hikâyesi** büyük kartta; öbürleri mevsimlere göre raflarda ve **Ara** kutusunda. Belirli bir güne gitmek için üstteki takvimde o güne dokunup **Hikâye** düğmesine bas. Oynatıcıda sahne ekranı kaplar, yazı küçük bir panelde durur, **Yazıyı gizle** ile yalnız oynatma düğmeleri kalır. Her gün beş bölümdür; her bölümün kısa anlatımı, sahnedeki insanların konuşmaları, ortam sesi ve müziği vardır.
  - **Oyunlar · Çöp Adam’ın Günü:** Parmakla ya da fareyle oynanır. Karanlık odada lamba ipini aşağı çekince sahne açılır; sabah yorgan üstünden çekilir. Çöp Adam baloncuklarla konuşur; ses açılınca konuşmayla birlikte cızırtı sesi çıkar. Mevsim ve kıyafet gün gün değişir; yolda karşısına kar, nehir, dağ, arı gibi engeller çıkar ve nasıl aşacağını sana sorar. İşte ve evde küçük oyunlar vardır; evde eşi ve iki kızıyla konuşurlar, **Ne konuşuyorlar?** ile konuşma yazıyla görülür. **Napıyorsun?** diye sorunca o ana göre cevap verir; **Anlamadım** denince söylediği yazıyla açılır. İlerleme her günün sonunda cihazda saklanır.
  - **Tam ekran:** sahne bütün ekranı kaplar, anlatım altyazı olur; düğmeler birkaç saniye sonra gizlenir, dokununca geri gelir. **Yazıyı gizle** altyazıyı kapatır, **Küçült** çıkar. Tarayıcı izin verirse (ör. bilgisayarda) gerçek tam ekran açılır; vermezse sayfanın tamamını kaplar. Takvimdeki yaprağın **Hikâye** düğmesi ve **İzle** penceresindeki **Günün hikâyesi** de tam ekran açar.
  - **Ortam sesi:** her bölümde sahnenin yerine, saatine, mevsimine, havasına, hayvanlarına ve eşyalarına göre ses çalar: sahilde dalga ve martı, köyde horoz ve koyun çanı, ormanda kuşlar ve ağaçkakan, çarşıda uğultu, trende tıkırtı, vapurda düdük, ofiste klavye, mutfakta cızırtı, kamp ateşinde çıtırtı, yağmur ve gök gürültüsü… Dalga işaretli düğmeyle kapatılır. Sesler tarayıcıda üretilir; hazır ses kaydı kullanılmaz. Anlatıcı konuşurken kısılır.

### Hikâyeler nasıl kuruluyor?

- **Güne göre:** Hafta içi iş (yol, ofis, toplantı, saha, evden çalışma…), cumartesi ev işleri, çarşı ve komşu, pazar gezi. 23 Nisan, 19 Mayıs, 30 Ağustos ve 29 Ekim tören günleri; 18 Mart ve 10 Kasım anma günleri (10 Kasım'da bayrak yarıya iner, süs yoktur). Dini bayramlar ve arifeleri, Anneler ve Babalar Günü, Nevruz, Hıdırellez, Şeb-i Yelda, yılbaşı gibi özel günler; ağustosun ikinci haftasında yaz yolculuğu, nisan sonunda Kapadokya, şubatta dağ, kasım başında orman gezisi. Mevsime ve havaya uymayan bölümler seçilmez (kışın leylek, yağmurda piknik yok).
- **Nasıl üretiliyor:** Elle yazılmış 160'tan fazla bölüm (sahne, anlatım, konuşmalar) bir kurguyla gün gün birleştirilir; mevsim cümleleri ve gencin iç sesi eklenir. Aynı bölümler yıl içinde farklı günlerde yeniden geçebilir; başlıkların her biri farklıdır. Aynı yıl her açılışta aynı hikâyeler gelir.
- **Dinî bayram tarihleri** şimdilik 2025–2027 için tanımlı (takvimdeki listeyle aynı: `journal.js` ve `gunluk.js`).
- **Müzik:** Her bölüm için kod, o anın havasına göre kısa bir ezgi besteler (ney, santur, saz, flüt, yaylı, darbuka… hicaz ve uşşak gibi makamlar dahil). Bazı sakin bölümlerde kamu malı klasik eserlerin kısa, sadeleştirilmiş pasajları çalar. Müzik tarayıcıda üretilir; hoparlör düğmesiyle kapatılabilir. Müzik yalnızca bu bölümde vardır.
- **Düğmeler:** Dalga düğmesi ortam sesini, hoparlör düğmesi müziği, anlatımlı hikâyede mikrofon düğmesi Ramazan'ın sesini açıp kapatır; her biri ayrı hatırlanır. Daha önce müziği kapatmış olmak Ramazan'ı susturmaz.
- **Anlatıcı Ramazan:** Bazı günlerin hikâyesini Ramazan okur; şimdilik 28, 29, 30 Kasım ve 1, 3, 9, 14 Aralık 2026. Bu günler listede mikrofon simgesiyle işaretlidir. Her sahnede o bölümün sözü okunur, bu sırada müzik kısılır; söz bitince sahne müzikle sürer. Kayıtlar `ses/` klasöründedir (zamanları `ses.js`). Öbür günlerin anlatımı henüz yoktur; yazı ekranda akar, ortam sesi ve müzik çalar. Anlatımlı günde internet yoksa hikâye anlatıcısız akar. Seslendirme [ElevenLabs](https://elevenlabs.io) ile, ücretsiz paketle üretildi; ticari kullanım için uygun değildir.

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
3. Açılan sayfada **uploading an existing file** bağlantısına tıkla. Bu klasördeki her şeyi sürükle-bırak (`icons`, `img` ve `ym` klasörleriyle birlikte). **Commit changes**.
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
| `app.js` | Şifreleme, PIN, üç bölümlü kayıtlar, şifre üretici, senkron |
| `style.css` | Görünüm |
| `sahne.js` | Canlı sahne: manzara akışı, yürüyüş yönleri, senaryolar ve hikâye bölümlerinin oynatılması |
| `karakter.js`, `onyuz.js` | Eklemli karakterler (yandan; önden ve arkadan yürüyüş) |
| `dekor.js`, `hayvanlar.js`, `esyalar.js` | Mekânlar, hayvanlar, eşyalar ve hikâye insanları |
| `bolumler.js`, `gunluk.js` | Hikâye bölümleri ve yılın günlerine göre kurgu |
| `hikaye.js` | Hikâyeler ekranı (üç sekme, raflar), oynatıcı ve benzetmeli tarih |
| `ozdeyis.js`, `kibrit.js`, `seslendir.js` | Özdeyişler, Kibrit Kız çizgi dizisi ve cihaz sesiyle okuma |
| `oyun.js` | Çöp Adam’ın Günü oyunu |
| `muzik.js`, `besteci.js` | Çalgı sesleri, klasik pasajlar ve besteci |
| `ses.js`, `ses/` | Anlatıcı Ramazan'ın kayıtları ve bölüm zamanları |
| `journal.js` | Açılış başlığı ve hikâye takvimi |
| `takvim.js` | Girişten sonraki takvim penceresi, hatırlatmalar, uyarılar ve simgedeki sayı |
| `hizli.js` | Hızlı Bilgi: kartvizitler, fatura bilgileri, IBAN, seçim ve paylaşım |
| `post.js` | Kartvizit görselleri (tuvalde, cihazda çizilir) ve e-postaya yapışan renkli kartvizit |
| `pdf.js` | Görselle aynı görünen, yazısı seçilip kopyalanabilen PDF (dış kütüphane yok) |
| `aktar.js` | Excel'den yapıştırılan ya da dosyadan gelen şirket tablosunu okuma |
| `tema.js` | Gece / gündüz görünümü |
| `doga.js` | Ortam sesleri: sahnenin yerine ve havasına göre tarayıcıda üretilir (İzle ve Hikâyeler) |
| `xlsx.js` | Excel ve CSV okuyucu (dış kütüphane yok) |
| `dosya.js` | Yüklenen Excel'lerin şifreli saklanması, özeti ve araması |
| `not.js` | Not Defteri: tek yazı alanı (yazı, ses, fotoğraftan yazı), liste ve ayrıntı, yapılacaklar, hatırlatma ve nottan paylaşım |
| `ocr.js`, `ocr/` | Fotoğraftan yazı: ışık dengeleme, okuma motoru ve Türkçe dil dosyası (Tesseract, Apache 2.0; ayrıntı `ocr/NOTICE.txt`) |
| `sor.js` | Claude’a sor ve uzun basma menüsü |
| `foto.js` | Foto seçimi: kamera, ekran görüntüsü ya da dosya |
| `serit.js` | Üst şerit: hava, saat, tarih ve kapasite pili |
| `spotify.js` | Spotify simgesi, bağlantı listesi ve oynatıcı |
| `ogle.js` | Öğle yemeği günlüğü |
| `personel.js` | Personel listesi ve doğum günü hatırlatması |
| `yazi.js`, `yazi-isci.js`, `yazi/` | Ses kaydını cihazda yazıya çevirme: Whisper base modeli, transformers.js ve ONNX Runtime (Apache 2.0 / MIT; ayrıntı `yazi/NOTICE.txt`). Büyük model dosyası 25 MB sınırı için üç parçadır |
| `ym/` | Şirketsel programı |
| `sw.js` | Çevrimdışı çalışma |
| `manifest.webmanifest`, `icons/` | Uygulama olarak kurulum ve simgeler (`dost-*`, `portre`) |
| `img/` | RaDe el yazısı imzası, beş bölümün süslü yazıları, Bayat damgası ve gün batımı başlık resmi (özgün çizim) |
