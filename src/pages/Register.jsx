import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { mapAuthError } from "./Login.jsx";
import { SUPER_ADMIN_EMAIL } from "../firebase";
import "./Auth.css";

export default function Register() {
  const { registerCompany, registerEmployee } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("company"); // company | employee
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [companyName, setCompanyName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const isSuperAdminEmail = email.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
      if (mode === "company" || isSuperAdminEmail) {
        await registerCompany({ companyName: companyName || "Yönetici Hesabı", name, email, password });
      } else {
        await registerEmployee({ inviteCode, name, email, password });
      }
      navigate("/app");
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <div className="auth-logo"><span className="dot" /> Meetrion</div>
        <div className="auth-title">Hesap oluşturun</div>
        <div className="auth-sub">15 günlük ücretsiz deneme ile hemen başlayın.</div>

        <div className="auth-tabs">
          <div className={`auth-tab ${mode === "company" ? "active" : ""}`} onClick={() => setMode("company")}>
            Şirket Kur
          </div>
          <div className={`auth-tab ${mode === "employee" ? "active" : ""}`} onClick={() => setMode("employee")}>
            Davetiye ile Katıl
          </div>
        </div>

        {error && <div className="error-box">{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === "company" ? (
            <div className="field">
              <label>Şirket Adı</label>
              <input className="input" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Örn. Acme A.Ş." />
            </div>
          ) : (
            <div className="field">
              <label>Davetiye Kodu</label>
              <input className="input" required value={inviteCode} onChange={(e) => setInviteCode(e.target.value.toUpperCase())} placeholder="ABCD-1234" />
            </div>
          )}

          <div className="field">
            <label>Ad Soyad</label>
            <input className="input" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Adınız Soyadınız" />
          </div>
          <div className="field">
            <label>E-posta</label>
            <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ornek@sirket.com" />
          </div>
          <div className="field">
            <label>Şifre</label>
            <input className="input" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="En az 6 karakter" />
          </div>

          <button className="btn btn-accent btn-block" disabled={busy} type="submit">
            {busy ? "Hesap oluşturuluyor…" : mode === "company" ? "Şirketimi Kaydet" : "Katıl"}
          </button>
        </form>

        <div className="auth-foot">
          Zaten üye misiniz? <Link to="/giris">Giriş yapın</Link>
        </div>
      </div>
    </div>
  );
}
