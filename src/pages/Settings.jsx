import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

function daysLeft(ts) {
  if (!ts) return null;
  return Math.ceil((ts - Date.now()) / (24 * 60 * 60 * 1000));
}

function StatusCard({ company, status }) {
  if (status === "active") {
    return (
      <div className="badge badge-green" style={{ fontSize: 13 }}>
        ✅ Lisans aktif{company?.licenseExpiresAt ? ` · ${daysLeft(company.licenseExpiresAt)} gün kaldı` : ""}
      </div>
    );
  }
  if (status === "trial") {
    return (
      <div className="badge badge-blue" style={{ fontSize: 13 }}>
        🕒 Deneme sürümü · {daysLeft(company?.trialEndsAt)} gün kaldı
      </div>
    );
  }
  if (status === "license_expired") {
    return <div className="badge badge-red" style={{ fontSize: 13 }}>⛔ Lisans süresi doldu</div>;
  }
  return <div className="badge badge-red" style={{ fontSize: 13 }}>⛔ Deneme süresi doldu</div>;
}

export default function Settings() {
  const { profile, company, getAccessStatus, redeemLicenseKey, regenerateInviteCode, updateOwnProfile, changeOwnPassword } = useAuth();
  const isAdmin = profile?.role === "admin";
  const status = getAccessStatus();

  const [key, setKey] = useState("");
  const [licenseError, setLicenseError] = useState("");
  const [licenseOk, setLicenseOk] = useState(false);
  const [busy, setBusy] = useState(false);

  const [copied, setCopied] = useState(false);
  const [regenBusy, setRegenBusy] = useState(false);
  const [regenConfirm, setRegenConfirm] = useState(false);

  const [nameInput, setNameInput] = useState(profile?.name || "");
  const [nameBusy, setNameBusy] = useState(false);
  const [nameOk, setNameOk] = useState(false);
  const [nameError, setNameError] = useState("");

  const [pw1, setPw1] = useState("");
  const [pw2, setPw2] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [pwOk, setPwOk] = useState(false);
  const [pwError, setPwError] = useState("");

  async function handleSaveName(e) {
    e.preventDefault();
    setNameError("");
    setNameOk(false);
    setNameBusy(true);
    try {
      await updateOwnProfile({ name: nameInput });
      setNameOk(true);
      setTimeout(() => setNameOk(false), 2000);
    } catch (err) {
      setNameError(err.message);
    } finally {
      setNameBusy(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setPwError("");
    setPwOk(false);
    if (pw1 !== pw2) {
      setPwError("Şifreler eşleşmiyor.");
      return;
    }
    setPwBusy(true);
    try {
      await changeOwnPassword(pw1);
      setPwOk(true);
      setPw1("");
      setPw2("");
      setTimeout(() => setPwOk(false), 2500);
    } catch (err) {
      setPwError(err.message);
    } finally {
      setPwBusy(false);
    }
  }

  async function handleRedeem(e) {
    e.preventDefault();
    setLicenseError("");
    setBusy(true);
    try {
      await redeemLicenseKey(key);
      setLicenseOk(true);
      setKey("");
    } catch (err) {
      setLicenseError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function copyInvite() {
    navigator.clipboard.writeText(company?.inviteCode || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  async function handleRegenerate() {
    setRegenBusy(true);
    try {
      await regenerateInviteCode();
      setRegenConfirm(false);
    } finally {
      setRegenBusy(false);
    }
  }

  return (
    <div className="page-pad" style={{ maxWidth: 760 }}>
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ fontSize: 22 }}>⚙️ Ayarlar</h1>
        <p style={{ color: "var(--muted)", marginTop: 4, fontSize: 14 }}>Profil bilgilerin{isAdmin ? ", şirket ve lisans ayarları" : ""}.</p>
      </div>

      {/* Profilim — herkes görür */}
      <div className="card" style={{ padding: 20, marginBottom: 20 }}>
        <h3 style={{ fontSize: 15, marginBottom: 14 }}>👤 Profilim</h3>

        <form onSubmit={handleSaveName} style={{ marginBottom: 22 }}>
          <div className="field">
            <label>Ad Soyad</label>
            <input className="input" value={nameInput} onChange={(e) => setNameInput(e.target.value)} />
          </div>
          {nameError && <div className="error-box" style={{ marginBottom: 10 }}>{nameError}</div>}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button className="btn btn-primary btn-sm" disabled={nameBusy} type="submit">
              {nameBusy ? "Kaydediliyor…" : "Adı Kaydet"}
            </button>
            {nameOk && <span className="badge badge-green">Kaydedildi ✓</span>}
          </div>
        </form>

        <div style={{ borderTop: "1px solid var(--line)", paddingTop: 18 }}>
          <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 10 }}>E-posta: <strong>{profile?.email}</strong></div>
          <form onSubmit={handleChangePassword}>
            <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div className="field">
                <label>Yeni Şifre</label>
                <input className="input" type="password" required minLength={6} value={pw1} onChange={(e) => setPw1(e.target.value)} />
              </div>
              <div className="field">
                <label>Yeni Şifre (Tekrar)</label>
                <input className="input" type="password" required minLength={6} value={pw2} onChange={(e) => setPw2(e.target.value)} />
              </div>
            </div>
            {pwError && <div className="error-box" style={{ marginBottom: 10 }}>{pwError}</div>}
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button className="btn btn-ghost btn-sm" disabled={pwBusy} type="submit">
                {pwBusy ? "Değiştiriliyor…" : "Şifreyi Değiştir"}
              </button>
              {pwOk && <span className="badge badge-green">Şifre güncellendi ✓</span>}
            </div>
          </form>
        </div>
      </div>

      {!isAdmin && (
        <p style={{ color: "var(--muted)", fontSize: 13 }}>
          Şirket geneli ayarlar (davetiye kodu, lisans) yalnızca Admin rolündeki kullanıcılar tarafından görüntülenebilir.
        </p>
      )}

      {isAdmin && (
        <>
          {/* Şirket Bilgileri */}
          <div className="card" style={{ padding: 20, marginBottom: 20 }}>
            <h3 style={{ fontSize: 15, marginBottom: 14 }}>🏢 Şirket Bilgileri</h3>
            <div style={{ fontSize: 13, color: "var(--muted)" }}>Şirket Adı</div>
            <div style={{ fontWeight: 700, fontSize: 15, marginTop: 3 }}>{company?.name}</div>
          </div>

          {/* Davetiye Kodu */}
          <div className="card" style={{ padding: 20, marginBottom: 20 }}>
            <h3 style={{ fontSize: 15, marginBottom: 6 }}>Ekip Davetiye Kodu</h3>
            <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 14 }}>
              Bu kodu çalışanlarınızla paylaşın; kayıt sayfasında "Davetiye ile Katıl" sekmesinden bu kodla
              hesap açan herkes otomatik olarak şirketinize ve "Çalışan" rolüne bağlanır.
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <div style={{ fontFamily: "monospace", fontSize: 20, fontWeight: 700, padding: "8px 14px", background: "var(--surface-soft)", borderRadius: 8, border: "1px solid var(--line)" }}>
                {company?.inviteCode}
              </div>
              <button className="btn btn-ghost btn-sm" onClick={copyInvite}>{copied ? "Kopyalandı ✓" : "Kodu Kopyala"}</button>

              {!regenConfirm ? (
                <button className="btn btn-ghost btn-sm" onClick={() => setRegenConfirm(true)}>Kodu Yenile</button>
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 12.5, color: "var(--muted)" }}>Emin misin? Eski kod artık çalışmaz.</span>
                  <button className="btn btn-danger btn-sm" disabled={regenBusy} onClick={handleRegenerate}>
                    {regenBusy ? "Yenileniyor…" : "Evet, Yenile"}
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setRegenConfirm(false)}>Vazgeç</button>
                </div>
              )}
            </div>
          </div>

          {/* Lisans */}
          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 15, marginBottom: 6 }}>Lisans</h3>
            <div style={{ marginBottom: 14 }}>
              <StatusCard company={company} status={status} />
            </div>

            {status === "active" ? (
              <p style={{ fontSize: 13, color: "var(--muted)" }}>
                Şu anki lisans anahtarı: <span style={{ fontFamily: "monospace", fontWeight: 700 }}>{company?.licenseKey}</span>
              </p>
            ) : (
              <>
                <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 12 }}>
                  Deneme süreniz bitmeden lisans anahtarınızı girerek kesintisiz kullanıma geçebilirsiniz.
                </p>
                {licenseError && <div className="error-box" style={{ marginBottom: 12 }}>{licenseError}</div>}
                {licenseOk && <div className="badge badge-green" style={{ marginBottom: 12 }}>Lisans etkinleştirildi ✓</div>}
                <form onSubmit={handleRedeem} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <input
                    className="input"
                    style={{ maxWidth: 260 }}
                    required
                    value={key}
                    onChange={(e) => setKey(e.target.value.toUpperCase())}
                    placeholder="MTR-XXXX-XXXX-XXXX"
                  />
                  <button className="btn btn-accent" disabled={busy} type="submit">
                    {busy ? "Doğrulanıyor…" : "Lisansı Etkinleştir"}
                  </button>
                </form>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
