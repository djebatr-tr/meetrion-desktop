import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "./Auth.css";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email, password);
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
        <div className="auth-title">Tekrar hoş geldiniz</div>
        <div className="auth-sub">Hesabınıza giriş yaparak devam edin.</div>

        {error && <div className="error-box">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>E-posta</label>
            <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ornek@sirket.com" />
          </div>
          <div className="field">
            <label>Şifre</label>
            <input className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <button className="btn btn-accent btn-block" disabled={busy} type="submit">
            {busy ? "Giriş yapılıyor…" : "Giriş Yap"}
          </button>
        </form>

        <div className="auth-foot">
          Hesabınız yok mu? <Link to="/kayit">Kaydolun</Link>
        </div>
      </div>
    </div>
  );
}

export function mapAuthError(err) {
  const code = err?.code || "";
  if (code.includes("user-not-found") || code.includes("invalid-credential") || code.includes("wrong-password")) {
    return "E-posta veya şifre hatalı.";
  }
  if (code.includes("email-already-in-use")) {
    return "Bu e-posta ile zaten bir hesap var.";
  }
  if (code.includes("weak-password")) {
    return "Şifre en az 6 karakter olmalı.";
  }
  if (code.includes("invalid-email")) {
    return "Geçerli bir e-posta adresi girin.";
  }
  return err?.message || "Bir şeyler ters gitti, tekrar deneyin.";
}
