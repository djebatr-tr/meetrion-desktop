import { useEffect, useState } from "react";
import { ref, onValue, set, update } from "firebase/database";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext.jsx";
import { generateLicenseKey } from "../lib/ids";

function fmtDate(ts) {
  if (!ts) return "—";
  return new Date(ts).toLocaleDateString("tr-TR", { day: "2-digit", month: "short", year: "numeric" });
}

function daysLeft(ts) {
  if (!ts) return null;
  const diff = ts - Date.now();
  return Math.ceil(diff / (24 * 60 * 60 * 1000));
}

function companyStatusBadge(c) {
  const now = Date.now();
  if (c.licenseStatus === "active") {
    if (c.licenseExpiresAt && now > c.licenseExpiresAt) {
      return <span className="badge badge-red">Lisans süresi doldu</span>;
    }
    return <span className="badge badge-green">Aktif lisans</span>;
  }
  if (c.licenseStatus === "trial") {
    if (now > c.trialEndsAt) return <span className="badge badge-red">Deneme bitti</span>;
    return <span className="badge badge-blue">Deneme · {daysLeft(c.trialEndsAt)} gün kaldı</span>;
  }
  return <span className="badge badge-gray">Bilinmiyor</span>;
}

export default function SuperAdmin() {
  const { profile, logout } = useAuth();
  const [companies, setCompanies] = useState({});
  const [licenses, setLicenses] = useState({});
  const [duration, setDuration] = useState(30);
  const [assignTo, setAssignTo] = useState({}); // companyId per new key input, not required
  const [lastGenerated, setLastGenerated] = useState(null);

  useEffect(() => {
    const unsub1 = onValue(ref(db, "companies"), (snap) => setCompanies(snap.val() || {}));
    const unsub2 = onValue(ref(db, "licenses"), (snap) => setLicenses(snap.val() || {}));
    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  async function handleGenerateKey() {
    const key = generateLicenseKey();
    await set(ref(db, `licenses/${key}`), {
      status: "unused",
      durationDays: Number(duration),
      createdAt: Date.now(),
      createdBy: profile?.email || "superadmin",
    });
    setLastGenerated(key);
  }

  async function extendTrial(companyId) {
    const extra = 15 * 24 * 60 * 60 * 1000;
    const current = companies[companyId];
    const base = Math.max(current.trialEndsAt || Date.now(), Date.now());
    await update(ref(db, `companies/${companyId}`), { trialEndsAt: base + extra });
  }

  async function forceExpire(companyId) {
    await update(ref(db, `companies/${companyId}`), { trialEndsAt: Date.now() - 1000 });
  }

  const companyList = Object.entries(companies).sort((a, b) => (b[1].createdAt || 0) - (a[1].createdAt || 0));
  const licenseList = Object.entries(licenses).sort((a, b) => (b[1].createdAt || 0) - (a[1].createdAt || 0));

  const stats = {
    total: companyList.length,
    active: companyList.filter(([, c]) => c.licenseStatus === "active" && (!c.licenseExpiresAt || c.licenseExpiresAt > Date.now())).length,
    trial: companyList.filter(([, c]) => c.licenseStatus === "trial" && c.trialEndsAt > Date.now()).length,
    expired: companyList.filter(([, c]) => {
      const now = Date.now();
      if (c.licenseStatus === "active") return c.licenseExpiresAt && now > c.licenseExpiresAt;
      return now > c.trialEndsAt;
    }).length,
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <div style={{ background: "var(--ink)", color: "white", padding: "22px 32px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 9, height: 9, borderRadius: "50%", background: "var(--accent-2)" }} />
          <strong style={{ fontFamily: "Sora, sans-serif", fontSize: 17 }}>Meetrion — Süper Admin</strong>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 14 }}>
          <span style={{ color: "#B7BCCB" }}>{profile?.email}</span>
          <button className="btn btn-ghost btn-sm" style={{ color: "white", borderColor: "rgba(255,255,255,0.25)" }} onClick={logout}>
            Çıkış Yap
          </button>
        </div>
      </div>

      <div className="superadmin-body" style={{ padding: "32px", maxWidth: 1180, margin: "0 auto" }}>
        <div className="grid-4" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 }}>
          <StatCard label="Toplam Şirket" value={stats.total} />
          <StatCard label="Aktif Lisans" value={stats.active} accent="var(--accent-2)" />
          <StatCard label="Denemede" value={stats.trial} accent="var(--accent)" />
          <StatCard label="Süresi Dolan" value={stats.expired} accent="var(--accent-danger)" />
        </div>

        <div className="grid-2-wide" style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 20, alignItems: "start" }}>
          <div className="card table-card" style={{ padding: 22 }}>
            <h3 style={{ fontSize: 16, marginBottom: 16 }}>Şirketler</h3>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
                <thead>
                  <tr style={{ textAlign: "left", color: "var(--muted)", borderBottom: "1px solid var(--line)" }}>
                    <th style={{ padding: "8px 6px" }}>Şirket</th>
                    <th style={{ padding: "8px 6px" }}>Durum</th>
                    <th style={{ padding: "8px 6px" }}>Kayıt</th>
                    <th style={{ padding: "8px 6px" }}>Davetiye</th>
                    <th style={{ padding: "8px 6px" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {companyList.length === 0 && (
                    <tr><td colSpan={5} style={{ padding: "18px 6px", color: "var(--muted)" }}>Henüz kayıtlı şirket yok.</td></tr>
                  )}
                  {companyList.map(([id, c]) => (
                    <tr key={id} style={{ borderBottom: "1px solid var(--line)" }}>
                      <td style={{ padding: "10px 6px", fontWeight: 700 }}>{c.name}</td>
                      <td style={{ padding: "10px 6px" }}>{companyStatusBadge(c)}</td>
                      <td style={{ padding: "10px 6px", color: "var(--muted)" }}>{fmtDate(c.createdAt)}</td>
                      <td style={{ padding: "10px 6px", fontFamily: "monospace" }}>{c.inviteCode}</td>
                      <td style={{ padding: "10px 6px", display: "flex", gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => extendTrial(id)}>+15 gün</button>
                        <button className="btn btn-ghost btn-sm" onClick={() => forceExpire(id)}>Sonlandır</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card" style={{ padding: 22 }}>
            <h3 style={{ fontSize: 16, marginBottom: 6 }}>Lisans Anahtarı Üret</h3>
            <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 16 }}>
              Üretilen anahtarı şirket sahibine iletin; onlar "/lisans" ekranından girecek.
            </p>
            <div className="field">
              <label>Süre (gün)</label>
              <select className="input" value={duration} onChange={(e) => setDuration(e.target.value)}>
                <option value={30}>30 gün</option>
                <option value={90}>90 gün</option>
                <option value={180}>180 gün</option>
                <option value={365}>365 gün</option>
              </select>
            </div>
            <button className="btn btn-primary btn-block" onClick={handleGenerateKey}>Yeni Anahtar Üret</button>

            {lastGenerated && (
              <div style={{ marginTop: 14, padding: 12, background: "rgba(34,211,180,0.12)", border: "1px solid var(--accent-2)", borderRadius: 10, fontFamily: "monospace", fontSize: 14, textAlign: "center" }}>
                {lastGenerated}
              </div>
            )}

            <h4 style={{ fontSize: 14, marginTop: 26, marginBottom: 10 }}>Son Üretilen Anahtarlar</h4>
            <div className="scrollbar-thin" style={{ maxHeight: 260, overflowY: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
              {licenseList.length === 0 && <p style={{ fontSize: 13, color: "var(--muted)" }}>Henüz anahtar üretilmedi.</p>}
              {licenseList.map(([key, l]) => (
                <div key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5, padding: "8px 10px", background: "var(--surface-soft)", borderRadius: 8 }}>
                  <span style={{ fontFamily: "monospace" }}>{key}</span>
                  <span className={`badge ${l.status === "used" ? "badge-gray" : "badge-green"}`}>{l.status === "used" ? "Kullanıldı" : `${l.durationDays}g · Boşta`}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, accent = "var(--ink)" }) {
  return (
    <div className="card" style={{ padding: "18px 20px" }}>
      <div style={{ fontSize: 12.5, color: "var(--muted)", fontWeight: 600, marginBottom: 8 }}>{label}</div>
      <div style={{ fontFamily: "Sora, sans-serif", fontSize: 28, fontWeight: 800, color: accent }}>{value}</div>
    </div>
  );
}
