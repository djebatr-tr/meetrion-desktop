import { useAuth } from "../context/AuthContext.jsx";
import { useCompanyData, useCompanyMembers } from "../lib/useCompanyData.js";
import { ref, update } from "firebase/database";
import { db } from "../firebase";

const ROLES = [
  { value: "admin", label: "Admin" },
  { value: "teamlead", label: "Takım Lideri" },
  { value: "employee", label: "Çalışan" },
];

export default function Team() {
  const { profile } = useAuth();
  const members = useCompanyMembers();
  const { items: departments } = useCompanyData("departments");
  const isAdmin = profile?.role === "admin";

  async function updateMember(uid, data) {
    await update(ref(db, `users/${uid}`), data);
    // companies/{companyId}/members altındaki aynayı da güncel tut
    if (profile?.companyId) {
      await update(ref(db, `companies/${profile.companyId}/members/${uid}`), data);
    }
  }

  return (
    <div className="page-pad">
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ fontSize: 22 }}>👥 Ekip & Rol Yönetimi</h1>
        <p style={{ color: "var(--muted)", marginTop: 4, fontSize: 14 }}>Çalışan rollerini ve departmanlarını yapılandırın.</p>
      </div>

      <div className="card table-card" style={{ padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.8 }}>
          <thead>
            <tr style={{ textAlign: "left", color: "var(--muted)", background: "var(--surface-soft)" }}>
              <th style={{ padding: "12px 16px" }}>Ad Soyad</th>
              <th style={{ padding: "12px 16px" }}>E-posta</th>
              <th style={{ padding: "12px 16px" }}>Rol</th>
              <th style={{ padding: "12px 16px" }}>Departman</th>
              <th style={{ padding: "12px 16px" }}>Doğum Tarihi</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.uid} style={{ borderTop: "1px solid var(--line)" }}>
                <td style={{ padding: "12px 16px", fontWeight: 700 }}>{m.name}</td>
                <td style={{ padding: "12px 16px", color: "var(--muted)" }}>{m.email}</td>
                <td style={{ padding: "12px 16px" }}>
                  {isAdmin ? (
                    <select className="input" style={{ padding: "5px 8px", fontSize: 12.5 }} value={m.role} onChange={(e) => updateMember(m.uid, { role: e.target.value })}>
                      {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                    </select>
                  ) : (
                    <span className="badge badge-blue">{ROLES.find((r) => r.value === m.role)?.label || m.role}</span>
                  )}
                </td>
                <td style={{ padding: "12px 16px" }}>
                  {isAdmin ? (
                    <select className="input" style={{ padding: "5px 8px", fontSize: 12.5 }} value={m.department || ""} onChange={(e) => updateMember(m.uid, { department: e.target.value })}>
                      <option value="">—</option>
                      {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                  ) : (m.department || "—")}
                </td>
                <td style={{ padding: "12px 16px" }}>
                  {isAdmin ? (
                    <input className="input" style={{ padding: "5px 8px", fontSize: 12.5 }} type="date" value={m.birthDate || ""} onChange={(e) => updateMember(m.uid, { birthDate: e.target.value })} />
                  ) : (m.birthDate || "—")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
