# Meetrion — PC Uygulaması Kurulumu (Tauri)

Bu projeye **Tauri** ile bir masaüstü uygulama kabuğu eklendi. Web sürümü ile
**tamamen aynı Firebase projesine** bağlandığı için hiçbir ekstra senkronizasyon
kodu gerekmez: web'den girdiğin veri anında masaüstü uygulamasında da görünür,
tam tersi de geçerlidir. Hepsi ücretsiz açık kaynak araçlarla yapılır.

Not: Bu kurulumu yapay zeka bir sanal ortamda hazırladı; o ortamın internet
erişimi ve Rust derleyicisi olmadığı için burada gerçek bir derleme/test
yapılamadı. Aşağıdaki adımları **kendi bilgisayarında** çalıştırman gerekiyor
— hepsi standart, ücretsiz araçlar ve toplam 10-15 dakika sürer.

## 1) Gerekli programları kur (tek seferlik)

1. **Node.js** (zaten kuruluysa atla): https://nodejs.org (LTS sürüm)
2. **Rust**: https://www.rust-lang.org/tools/install
   - Windows'ta ayrıca "Microsoft C++ Build Tools" istenebilir, kurulum
     sırasında link verilir, onu da kurman yeterli (o da ücretsiz).
3. (Windows) **WebView2** genelde Windows 10/11'de zaten yüklüdür, eksikse
   Tauri kurulum sırasında sana indirme linkini gösterir.

## 2) Bağımlılıkları kur

Proje klasöründe (bu `company-hub` klasörünün içinde) bir terminal aç:

```bash
npm install
```

## 3) Uygulama ikonunu oluştur

Şimdilik `src-tauri/icon-source.png` adında düz renkli bir yer tutucu ikon var.
Gerçek ikonları (ico/icns/png, tüm boyutlar) otomatik üretmek için:

```bash
npx tauri icon src-tauri/icon-source.png
```

İstersen bu komuttan önce `icon-source.png` dosyasını kendi logonla (tercihen
1024x1024 kare PNG) değiştirebilirsin.

## 4) Geliştirme modunda çalıştır (canlı önizleme)

```bash
npm run tauri dev
```

Bu komut hem Vite dev sunucusunu hem de masaüstü penceresini açar. Web
sürümünde yaptığın gibi giriş yapıp test edebilirsin.

## 5) Gerçek kurulum dosyasını (installer) üret

```bash
npm run tauri build
```

İşlem bitince kurulum dosyasını şurada bulursun:

- **Windows:** `src-tauri/target/release/bundle/msi/` veya `.../nsis/` (`.msi` / `.exe`)
- **macOS:** `src-tauri/target/release/bundle/dmg/` (`.dmg`)
- **Linux:** `src-tauri/target/release/bundle/deb/` veya `/appimage/`

Bu dosyayı çalıştırdığında Meetrion normal bir PC programı gibi kurulur ve
Başlat menüsünde/Uygulamalar'da görünür.

## Bilmen gereken küçük noktalar (hepsi ücretsiz çözülebilir)

- **Windows SmartScreen uyarısı:** İmzasız .exe/.msi ilk açılışta "Bilinmeyen
  yayımcı" uyarısı verebilir. Bu sadece bir uyarı, engel değil — "Yine de
  çalıştır" ile geçilir. Bu uyarıyı tamamen kaldırmak için ücretli bir kod
  imzalama sertifikası gerekir ama zorunlu değildir.
- **macOS Gatekeeper:** Benzer şekilde imzasız uygulamalarda "geliştirici
  doğrulanamadı" uyarısı çıkar; sağ tık > Aç ile geçilir. Tam notarization
  için Apple Developer hesabı (yıllık ücretli) gerekir, zorunlu değil.
- **Otomatik güncelleme:** Şu an dahil değil, istersen ileride Tauri'nin
  ücretsiz "updater" eklentisiyle eklenebilir.

## Senkronizasyon nasıl çalışıyor?

Hiçbir ekstra ayar gerekmiyor. Uygulama içindeki `src/firebase.js` dosyasındaki
Firebase projesi hem web hem masaüstü sürümünde birebir aynı. Masaüstü
uygulaması sadece React arayüzünü yerel bir pencerede gösteriyor; tüm veri
okuma/yazma işlemleri doğrudan internet üzerinden aynı Firebase Realtime
Database'e gidiyor. Yani "web ile senkron" zaten mimarinin bir parçası.
