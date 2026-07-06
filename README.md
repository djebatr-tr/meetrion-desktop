# Meetrion — Şirket Portalı

React + Firebase (Authentication + Realtime Database) ile kurulmuş, çok kiracılı
(multi-tenant) bir kurumsal portal. Sunucu tarafı kod (Cloud Functions) kullanılmaz;
tüm mantık istemci tarafında ve Realtime Database Rules ile yürütülür.

## Kurulum

```bash
cd meetrion
npm install
npm run dev
```

Tarayıcıda `http://localhost:5173` açılır.

### Firebase Console ayarları
1. **Authentication → Sign-in method → Email/Password** aktif olmalı.
2. **Realtime Database** oluşturulmuş olmalı (region: europe-west1 — config'te tanımlı).
3. **Realtime Database → Rules** sekmesine `database.rules.json` içeriğini yapıştırıp yayınlayın.
   Bu kurallar olmadan varsayılan "test mode" kuralları güvenli değildir ve şirketler
   birbirinin verisine erişebilir.

### İlk Süper Admin hesabı
`djebatr@gmail.com` adresiyle `/kayit` sayfasından (herhangi bir sekme seçerek) kayıt
olduğunuzda sistem bu e-postayı otomatik tanır ve hesabı **Süper Admin** rolüyle açar.
Süper Admin girişten sonra otomatik olarak `/superadmin` paneline yönlendirilir.

## Mimari Özeti

- **Şirket kaydı** → `companies/{companyId}` altında oluşturulur, 15 günlük deneme
  (`trialEndsAt`) otomatik başlar.
- **Davetiye kodu** → her şirkete özel bir kod üretilir (`inviteCodes/{code}`); yeni
  çalışanlar bu kodla `/kayit` → "Davetiye ile Katıl" sekmesinden kaydolur ve otomatik
  olarak doğru şirkete + "Çalışan" rolüyle bağlanır.
- **Lisans anahtarı** → Süper Admin panelinden üretilir (`licenses/{key}`). Deneme
  süresi dolan şirketin Admin'i `/lisans` ekranından anahtarı girer, şirket
  `licenseStatus: "active"` olur.
- **Veri izolasyonu** → Her modülün verisi `companies/{companyId}/...` altında tutulur.
  `database.rules.json`, bir kullanıcının yalnızca kendi `companyId`'sine ait veriye
  erişebilmesini zorunlu kılar.
- **Roller** → `admin` (şirket sahibi), `teamlead` (Takım Lideri), `employee` (Çalışan).
  Rol ataması **Ekip & Rol Yönetimi** sayfasından Admin tarafından yapılır.

## Modüller

Panel (Dashboard), Toplantılar (gündem + canlı zamanlayıcı + katılım + notlar), Kararlar
(anlık oylama + göreve dönüştürme), Görevler (Kanban + liste), Organizasyon
(departmanlar), Ekip & Roller, Wiki, Dosyalar, Duyurular, İzinler, Masraflar, OKR.

## Bilinen Kapsam Sınırları (bilerek yapılan tercihler)

- **Sadece Realtime Database + Authentication kullanıldığı için**: Dosya Yöneticisi
  gerçek dosya yükleme (binary storage) yapmaz; harici bağlantı (Drive/OneDrive vb.)
  metadata'sını saklar. Gerçek dosya yükleme için Firebase Storage eklenmesi gerekir.
- **Görüntülü toplantı** bu sürümde yok — WebRTC/üçüncü parti bir SFU (örn. Daily,
  LiveKit, Jitsi) entegrasyonu gerektirir.
- **Lisans/rol güvenliği**: Cloud Functions kullanılmadığından, tüm doğrulama
  istemci + Database Rules seviyesinde yapılır. Bu, çoğu senaryo için yeterlidir ancak
  çok yetkili/kötü niyetli bir kullanıcı tarayıcı geliştirici araçlarıyla bazı
  sınırları zorlayabilir. Üretim için kritik akışlarda (lisans doğrulama gibi)
  ileride bir Cloud Function eklenmesi önerilir.
- Doğum günü alanı, Ekip sayfasından Admin tarafından manuel girilir.

## Dağıtım (Deploy)

```bash
npm run build
```

Oluşan `dist/` klasörünü Firebase Hosting, Vercel veya Netlify'a yükleyebilirsiniz.
