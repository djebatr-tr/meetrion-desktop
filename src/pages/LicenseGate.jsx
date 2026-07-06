import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "./Auth.css";

export default function LicenseGate() {
  const { profile, company, redeemLicenseKey, logout, getAccessStatus } = useAuth();
  const navigate = useNavigate();
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);

  const isAdmin = profile?.role === "admin";
  const status = getAccessStatus();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await redeemLicenseKey(key);
      setOk(true);
      setTimeout(() => navigate("/app"), 900);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <div className="auth-logo"><span className="dot" style={{ background: "var(--accent-warn)" }} /> Meetrion</div>
        <div className="auth-title">
          {status === "license_expired" ? "Lisansınızın süresi doldu" : "Deneme süreniz sona erdi"}
        </div>
        <div className="auth-sub">
          {company?.name && <>“{company.name}” şirketi için </>}
          {isAdmin
            ? "kullanmaya devam etmek için size verilen lisans anahtarını girin."
            : "yönetim ekibinizin lisans anahtarı girmesini bekleyin."}
        </div>

        {!isAdmin && (
          <div className="badge badge-orange" style={{ marginBottom: 18 }}>
            Erişim şirket yöneticinizin lisans girişine bağlı
          </div>
        )}

        {isAdmin && (
          <>
            {error && <div className="error-box">{error}</div>}
            {ok && <div className="badge badge-green" style={{ marginBottom: 14 }}>Lisans etkinleştirildi, yönlendiriliyorsunuz…</div>}
            <form onSubmit={handleSubmit}>
              <div className="field">
                <label>Lisans Anahtarı</label>
                <input
                  className="input"
                  required
                  value={key}
                  onChange={(e) => setKey(e.target.value.toUpperCase())}
                  placeholder="MTR-XXXX-XXXX-XXXX"
                />
              </div>
              <button className="btn btn-accent btn-block" disabled={busy} type="submit">
                {busy ? "Doğrulanıyor…" : "Lisansı Etkinleştir"}
              </button>
            </form>
          </>
        )}

        <div className="auth-foot">
          <a onClick={() => logout()} style={{ cursor: "pointer" }}>Oturumu kapat</a>
        </div>
      </div>
    </div>
  );
}
