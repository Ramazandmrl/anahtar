# Anahtar — Şifre Yöneticisi

Bilgisayarda ve telefonda çalışan, uçtan uca şifreli, cihazlar arası senkron basit bir şifre yöneticisi.
Tek bir web uygulamasıdır (PWA): tarayıcıdan "uygulama olarak yükle" deyince masaüstüne ve telefonun ana ekranına kendi simgesiyle kurulur, internetsiz de açılır.

## Güvenlik nasıl çalışıyor?

- **Giriş şifren hiçbir yere kaydedilmez.** Giriş yaparken şifreden PBKDF2-SHA256 (600.000 tur) ile bir anahtar üretilir.
- Kayıtların **AES-256-GCM** ile şifrelenir. Cihazda ve GitHub'da yalnızca şifreli veri durur, GitHub dahil kimse içeriği okuyamaz.
- GitHub token'ı da aynı anahtarla şifrelenmiş halde yalnızca o cihazda tutulur.
- Boşta kalınca otomatik kilitlenir (varsayılan 5 dk). Kopyalanan şifre 30 sn sonra panodan silinir.
- **Giriş şifreni unutursan şifrelerini açmanın bir yolu yok.** Bir kağıda yaz, güvenli bir yerde sakla.

## Açılış ekranı

Tüm ekrana yayılan canlı bir sahne; üzerinde giriş alanı ve her zaman görünen sade bir takvim. Yolda yürüyen genç, mevsime (tarih), günün saatine ve isteğe bağlı olarak havaya göre değişen manzarada yaklaşık bir dakikalık senaryolar yaşar. Her mevsimde her saatin kendi üç senaryosu vardır: kitap, çay, simitçi, kestaneci, dondurmacı, çeşme, uçurtma, yaprak yığını, kuşlar, çiçekler, kedi, köpek, sohbet, kardan adam, ateş, ateş böcekleri, şemsiye, savaşçı ve kurt. Sahnede ses yoktur ve altında yazı bulunmaz. Girişten sonra aynı sahne üst şeritte sürer. Hava için **Ayarlar → Açılış ekranı · hava durumu** bölümüne şehir yazılır (Open-Meteo, anahtar gerekmez).

## Bölümler

Giriş yaptıktan sonra üstte iki kutu var:

- **Şifreler:** Kayıtların listesi. Her satırda solda şifre (gizli; dokununca 10 sn görünür, anahtar simgesiyle kopyalanır), ortada kullanıcı adı (dokununca kopyalanır), sağda isim. İsme dokununca kayıt açılır.
- **Şirketler:** RaDe YM Programı (`ym/` klasörü). Ayrıca giriş istemez; Anahtar'a giriş yapmış olmak yeterli. Doğrudan açılmaya çalışılırsa Anahtar'ın giriş ekranına yönlendirir. İçindeki veriler şimdilik örnek veridir.

## Şifre üretici

Yeni bir kayıt eklerken şifre baştan hazır gelir: `Karemo47!` ya da `Tunavel#38` gibi 8–10 karakterlik, okunabilir hecelerden oluşan harf kısmı + 2 rakam + 1 işaret.
Beğenmezsen **Yeni şifre üret**'e bas. **− / +** ile uzunluğu (8–10 karakter) değiştirebilirsin. Beğendiğinde **Oluştur**'a bas.
Daha uzun şifre daha güvenlidir; bu yüzden varsayılan 10 karakterdir.

## 1) Uygulamayı yayınla (bir kez, ücretsiz: GitHub Pages)

Telefonun uygulamayı açabilmesi için dosyaların HTTPS ile bir adreste durması gerekiyor.

1. <https://github.com> üzerinde ücretsiz hesap aç (yoksa).
2. Sağ üstte **+ → New repository**. Ad: `anahtar`. **Public** seç (uygulamanın kodu herkese açık olur, şifrelerin değil; onlar ayrı ve şifreli bir gizli gist'te durur). **Create repository**.
3. Açılan sayfada **uploading an existing file** bağlantısına tıkla. Bu klasördeki her şeyi (`index.html`, `app.js`, `style.css`, `sw.js`, `manifest.webmanifest`, `icons`, `img` ve `ym` klasörleri) sürükle-bırak. **Commit changes**.
4. Repo'da **Settings → Pages**. *Source*: **Deploy from a branch**, *Branch*: **main**, klasör **/ (root)** → **Save**.
5. 1-2 dakika sonra adresin hazır: `https://KULLANICI-ADIN.github.io/anahtar/`

## 2) Senkron için GitHub token oluştur (bir kez)

1. <https://github.com/settings/tokens> → **Generate new token → Generate new token (classic)**.
2. *Note*: `Anahtar senkron`. *Expiration*: **No expiration** (ya da istediğin süre; dolunca yenisini girersin).
3. Yetkilerden **yalnızca `gist`** kutusunu işaretle. **Generate token**.
4. Çıkan `ghp_…` ile başlayan kodu kopyala (bir daha gösterilmez).

> Bu token yalnızca gist'lerine erişebilir; repo'larına ve hesap ayarlarına erişemez.

## 3) İlk cihaz (ör. bilgisayar)

1. Adresi Chrome ya da Edge'de aç → **İlk kurulum** → giriş şifreni belirle (istersen **Bana akılda kalan bir şifre öner**'e bas).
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

## Ayarlardaki diğer şeyler

- **Giriş şifresini değiştir:** Değiştirince diğer cihazlar bir sonraki senkronda yeni şifreyi sorar.
- **Şifreli yedeği indir / yedekten içe aktar:** Ara sıra bir yedek indirip güvenli bir yerde tutman önerilir. Yedek dosyası da şifrelidir.
- **Senkronu kapat:** Bu cihazı bağlantıdan çıkarır; GitHub'daki şifreli kopya silinmez.

## Otomatik doldurma hakkında

Bu uygulama bir web uygulaması olduğu için başka uygulamaların ya da sitelerin giriş kutularını kendiliğinden dolduramaz; telefon ve tarayıcı buna izin vermez. Bunun yerine listedeki 👤 ve 🔑 düğmeleriyle kullanıcı adını ve şifreyi tek dokunuşla kopyalayıp yapıştırabilirsin.

## Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `index.html` | Ekranlar |
| `app.js` | Şifreleme, kayıtlar, şifre üretici, senkron |
| `style.css` | Görünüm |
| `sw.js` | Çevrimdışı çalışma |
| `manifest.webmanifest`, `icons/` | Uygulama olarak kurulum ve simgeler |
| `img/` | Hareketli açılış sahnesi (savaşçı ve oturan kurt, rüzgâr ve yapraklar) ve kılıç görseli |
