import { Link } from "react-router-dom";
import "./Landing.css";

const FEATURES = [
  { ico: "📅", t: "Toplantı Yönetimi", d: "Gündem, canlı zamanlayıcı, katılım oranları, kronolojik notlar ve tek tıkla açılan ücretsiz görüntülü görüşme ile toplantılarınız artık dağınık değil, tam bir düzen içinde." },
  { ico: "⚖️", t: "Karar Oylama & Takibi", d: "Kararları ekibinize anında oylatın, onaylananları otomatik arşivleyin, dilerseniz tek tıkla göreve dönüştürün. Artık hiçbir karar unutulmuyor." },
  { ico: "📋", t: "Görev & Proje Yönetimi", d: "Kanban panosu ve liste görünümüyle görev atayın, teslim tarihlerini takip edin, CSV olarak dışa aktarın. Sprint'ler artık şeffaf ve kontrol altında." },
  { ico: "🌐", t: "Organizasyon Yönetimi", d: "Çoklu şirket, workspace ve departman desteğiyle tüm operasyonunuzu tek panelden, tam bir bütünlük içinde yönetin." },
  { ico: "👥", t: "Ekip & Rol Yönetimi", d: "Admin, Takım Lideri ve Çalışan rollerini, departmanları ve izin yetkilerini saniyeler içinde yapılandırın." },
  { ico: "📖", t: "Wiki & Bilgi Bankası", d: "Kurumsal hafızanızı asla kaybetmeyin; yorum özellikli, zengin içerikli wiki sayfalarıyla bilgiyi kalıcı hale getirin." },
  { ico: "📁", t: "Dosya Yöneticisi", d: "Projelere, toplantılara ve duyurulara eklenen tüm kurumsal dosyalarınız tek, güvenli ve düzenli bir arşivde." },
  { ico: "📢", t: "Duyurular & Haberler", d: "Şirket içi gelişmeleri ve acil bildirimleri tüm ekibe saniyeler içinde, tek bir yerden ulaştırın." },
  { ico: "🌴", t: "İzin Yönetimi", d: "Yıllık, günlük ve mazeret izin taleplerini tek onay akışında toplayın, takvime otomatik işleyin." },
  { ico: "💳", t: "Masraf Yönetimi", d: "Harcamaları, çalışan masraf taleplerini ve onay mekanizmasını uçtan uca, tam bir şeffaflıkla kontrol edin." },
  { ico: "🎯", t: "OKR & Hedef Takibi", d: "Çeyreklik hedefler belirleyin, ilerlemeleri gerçek zamanlı ve şeffafça izleyin; ekibiniz her zaman hedefe kilitli kalsın." },
  { ico: "💬", t: "Anlık Mesajlaşma", d: "Grup ve birebir mesajlaşmayla ekip iletişimi artık dağınık uygulamalarda değil, doğrudan iş akışınızın içinde." },
  { ico: "📊", t: "Canlı Gösterge Paneli", d: "Görevler, OKR ilerlemesi, izinler ve daha fazlası; tek bakışta okunabilen, gerçek zamanlı grafiklerle özetlenir." },
  { ico: "🕓", t: "Aktivite Günlüğü", d: "Kim, ne zaman, hangi modülde ne değiştirdi? Tam şeffaflık için eksiksiz bir denetim izi sunuyoruz." },
  { ico: "🔎", t: "Akıllı Global Arama", d: "Görev, wiki sayfası, dosya, karar, OKR — ne arıyorsanız tüm modüllerde tek arama kutusundan saniyeler içinde bulun." },
  { ico: "🔔", t: "Gerçek Zamanlı Bildirimler", d: "Size atanan görevler, yeni yorumlar ve önemli değişiklikler anında bildirim olarak önünüze düşer, hiçbir şeyi kaçırmazsınız." },
];

const DECK_POSITIONS = [
  { top: "2%", left: "8%", delay: "0s", dur: "7.5s" },
  { top: "28%", left: "42%", delay: "1.1s", dur: "6.5s" },
  { top: "12%", left: "58%", delay: "2.3s", dur: "8s" },
  { top: "56%", left: "18%", delay: "0.6s", dur: "7s" },
  { top: "62%", left: "56%", delay: "1.8s", dur: "6.8s" },
];

const DECK_CARDS = [
  { ico: "📅", t: "Haftalık Sync", d: "12 katılımcı · Canlı" },
  { ico: "🎯", t: "Q3 OKR", d: "İlerleme %68" },
  { ico: "⚖️", t: "Bütçe Kararı", d: "9/11 oy · Onaylandı" },
  { ico: "📋", t: "Kanban", d: "Sprint 14 · 6 görev" },
  { ico: "🌴", t: "İzin Talebi", d: "Onay bekliyor" },
];

const OTHERS = [
  "Toplantı notları bir yerde, görevler başka bir yerde, izinler Excel'de kaybolur.",
  "Ekip mesajlaşması, dosya paylaşımı ve karar takibi için 5-6 farklı abonelik ödersiniz.",
  "Kim neyi ne zaman değiştirdi kimse bilmez; hesap verebilirlik yok.",
  "Her araç ayrı giriş, ayrı arayüz, ayrı öğrenme eğrisi ister.",
  "Şirket verileriniz onlarca farklı sunucuda, kontrolünüz dışında dağılır.",
];

const US = [
  "Toplantı, görev, karar, izin, masraf, wiki, dosya — hepsi tek panelde ve birbirine bağlı.",
  "Tek abonelik, tek lisans anahtarı; ekstra araç, ekstra fatura yok.",
  "Eksiksiz aktivite günlüğüyle her değişiklik kayıt altında ve şeffaf.",
  "Tek arayüz, tek öğrenme eğrisi — ekibiniz aynı gün içinde adapte olur.",
  "Her şirketin verisi diğerlerinden tamamen izole; kendi kurumsal alanınızda güvende.",
];

export default function Landing() {
  const waHref = `https://wa.me/905352569039?text=${encodeURIComponent("Merhaba, Meetrion lisansı ve fiyatlandırması hakkında bilgi almak istiyorum.")}`;

  return (
    <div className="lp">
      <a href={waHref} target="_blank" rel="noopener noreferrer" className="lp-wa-float" aria-label="WhatsApp'tan yazın" title="Fiyat ve lisans için WhatsApp'tan yazın">
        💬
      </a>

      <nav className="lp-nav">
        <div>
          <div className="lp-logo"><span className="dot" /> Meetrion</div>
          <div className="lp-by">bir NeemGroups ürünü</div>
        </div>
        <div className="lp-nav-links">
          <a href="#ozellikler">Özellikler</a>
          <a href="#neden-biz">Neden Meetrion</a>
          <a href="#nasil-calisir">Nasıl Çalışır</a>
          <a href="#lisans">Lisans</a>
          <Link to="/giris">Giriş Yap</Link>
          <Link to="/kayit" className="btn btn-accent btn-sm">Ücretsiz Dene</Link>
        </div>
        <div className="lp-nav-mobile-actions">
          <Link to="/giris" className="btn btn-ghost btn-sm" style={{ color: "white", borderColor: "rgba(255,255,255,0.25)" }}>Giriş</Link>
          <Link to="/kayit" className="btn btn-accent btn-sm">Kayıt Ol</Link>
        </div>
      </nav>

      <header className="lp-hero">
        <div>
          <div className="lp-eyebrow">15 gün ücretsiz deneme</div>
          <h1 className="lp-h1">
            Şirketinizin tüm operasyonu, <span className="grad">tek ekranda</span>. Gerçekten hepsi.
          </h1>
          <p className="lp-sub">
            Toplantılardan karar takibine, görevlerden izin ve masraf yönetimine, anlık
            mesajlaşmadan canlı gösterge paneline kadar — kurumunuzu yöneten <strong>16 güçlü modül</strong>,
            tek bir portalda, şirketinize özel ve diğer firmalardan tamamen izole. Dağınık
            araçlara, birbirini tutmayan Excel dosyalarına ve onlarca ayrı aboneliğe artık
            veda edin.
          </p>
          <div className="lp-cta-row">
            <Link to="/kayit" className="btn btn-accent">Şirketini Ücretsiz Kaydet</Link>
            <Link to="/giris" className="btn btn-ghost" style={{ borderColor: "rgba(255,255,255,0.25)", color: "white" }}>
              Zaten üye misin? Giriş yap
            </Link>
          </div>
          <p className="lp-trust">Kredi kartı gerekmez · 15 gün sonunda lisans anahtarınızla devam edin</p>
        </div>

        <div className="lp-deck">
          {DECK_CARDS.map((c, i) => (
            <div
              key={c.t}
              className="lp-card-float"
              style={{ top: DECK_POSITIONS[i].top, left: DECK_POSITIONS[i].left, animationDelay: DECK_POSITIONS[i].delay, animationDuration: DECK_POSITIONS[i].dur }}
            >
              <div className="ico">{c.ico}</div>
              <div className="t">{c.t}</div>
              <div className="d">{c.d}</div>
              <div className="live"><span className="d2" /> Canlı güncelleniyor</div>
            </div>
          ))}
        </div>
      </header>

      <section className="lp-section" id="ozellikler">
        <div className="lp-section-head">
          <div className="lp-kicker">Modüller</div>
          <h2 className="lp-h2">Ekibinizin ihtiyaç duyduğu her araç, hazır.</h2>
          <p className="lp-section-sub">Ayrı ayrı araçlar satın almayın — hepsi birbirine bağlı, tek bir kurumsal hafızada.</p>
        </div>
        <div className="lp-grid">
          {FEATURES.map((f) => (
            <div className="lp-feature" key={f.t}>
              <div className="ico">{f.ico}</div>
              <h3>{f.t}</h3>
              <p>{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="lp-section" id="neden-biz">
        <div className="lp-section-head">
          <div className="lp-kicker">Neden Meetrion</div>
          <h2 className="lp-h2">Parça parça araçlarla değil, tek ve güçlü bir platformla yönetin.</h2>
          <p className="lp-section-sub">
            Piyasadaki dağınık çözümler ekibinizi yoruyor. Meetrion, hepsini tek çatı altında
            toplayarak zamandan, paradan ve kafa karışıklığından kurtarır.
          </p>
        </div>
        <div className="lp-compare">
          <div className="lp-compare-col bad">
            <h4>😩 Dağınık araçlarla çalışmak</h4>
            <div className="lp-compare-list">
              {OTHERS.map((o) => (
                <div className="lp-compare-item" key={o}>
                  <span className="x">✕</span> <span>{o}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="lp-compare-col good">
            <h4>🚀 Meetrion ile çalışmak</h4>
            <div className="lp-compare-list">
              {US.map((u) => (
                <div className="lp-compare-item" key={u}>
                  <span className="ok">✓</span> <span>{u}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="lp-section" id="nasil-calisir">
        <div className="lp-section-head">
          <div className="lp-kicker">Kurulum</div>
          <h2 className="lp-h2">Üç adımda çalışır hale gelin.</h2>
        </div>
        <div className="lp-steps">
          <div className="lp-step">
            <div className="num">1</div>
            <h4>Şirketinizi kaydedin</h4>
            <p>15 günlük deneme otomatik başlar, kredi kartı istenmez.</p>
          </div>
          <div className="lp-step">
            <div className="num">2</div>
            <h4>Ekibinizi davet edin</h4>
            <p>Şirketinize özel davetiye kodunu paylaşın, çalışanlarınız kendi hesaplarını açsın.</p>
          </div>
          <div className="lp-step">
            <div className="num">3</div>
            <h4>Yönetmeye başlayın</h4>
            <p>Toplantı, görev, izin ve daha fazlasını aynı gün içinde kullanmaya başlayın.</p>
          </div>
        </div>
      </section>

      <section className="lp-section" id="lisans">
        <div className="lp-license">
          <div>
            <div className="lp-kicker">Lisanslama</div>
            <h2 className="lp-h2" style={{ fontSize: 28 }}>15 gün deneyin, sonra lisans anahtarınızla devam edin.</h2>
            <p className="lp-section-sub">
              Deneme süreniz dolduğunda, size verilen lisans anahtarını girerek kesintisiz
              kullanmaya devam edersiniz. Her şirketin verisi diğerlerinden tamamen izoledir.
            </p>
            <div className="lp-license-badges">
              <span className="lp-pill">🔒 Şirket verisi izole</span>
              <span className="lp-pill">🔑 Lisans anahtarı ile aktivasyon</span>
              <span className="lp-pill">✉️ Davetiye koduyla katılım</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Link to="/kayit" className="btn btn-primary btn-block" style={{ background: "white", color: "var(--ink)" }}>
              Hemen Ücretsiz Başla
            </Link>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-block btn-whatsapp"
            >
              💬 Fiyat & Lisans İçin WhatsApp'tan Yazın
            </a>
            <p style={{ fontSize: 12.5, color: "#8A93A8", textAlign: "center" }}>
              Fiyatlandırma şirket büyüklüğünüze göre değişir — en uygun teklifi almak için hemen yazın.
            </p>
          </div>
        </div>
      </section>

      <footer className="lp-footer">
        <div>
          <div className="lp-logo"><span className="dot" /> Meetrion</div>
          <div className="lp-by">bir NeemGroups ürünü</div>
        </div>
        <div>© {new Date().getFullYear()} Meetrion — Tüm hakları saklıdır. Meetrion, NeemGroups tarafından geliştirilmiştir.</div>
      </footer>
    </div>
  );
}
