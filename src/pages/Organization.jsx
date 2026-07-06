import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCompanyData, useCompanyMembers } from "../lib/useCompanyData.js";

export default function Organization() {
  const { company, profile } = useAuth();
  const { items, addItem, removeItem } = useCompanyData("departments");
  const members = useCompanyMembers();
  const [name, setName] = useState("");
  const isAdmin = profile?.role === "admin";

  async function handleAdd(e) {
    e.preventDefault();
    if (!name.trim()) return;
    await addItem({ name });
    setName("");
  }

  function memberCount(deptName) {
    return members.filter((m) => m.department === deptName).length;
  }

  return (
    <div className="page-pad">
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ fontSize: 22 }}>🌐 Organizasyon Yönetimi</h1>
        <p style={{ color: "var(--muted)", marginTop: 4, fontSize: 14 }}>Şirketiniz, workspace ve departman yapınız.</p>
      </div>

      <div className="card" style={{ padding: 20, marginBottom: 22 }}>
        <h3 style={{ fontSize: 15, marginBottom: 12 }}>Şirket Bilgileri</h3>
        <div className="grid-3" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, fontSize: 13.8 }}>
          <div><div style={{ color: "var(--muted)", fontSize: 12 }}>Şirket Adı</div><div style={{ fontWeight: 700, marginTop: 3 }}>{company?.name}</div></div>
          <div><div style={{ color: "var(--muted)", fontSize: 12 }}>Toplam Üye</div><div style={{ fontWeight: 700, marginTop: 3 }}>{members.length}</div></div>
          <div><div style={{ color: "var(--muted)", fontSize: 12 }}>Davetiye Kodu</div><div style={{ fontWeight: 700, marginTop: 3, fontFamily: "monospace" }}>{company?.inviteCode}</div></div>
        </div>
      </div>

      {isAdmin && (
        <form onSubmit={handleAdd} className="card" style={{ padding: 18, marginBottom: 22, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input className="input" style={{ flex: 1, minWidth: 200 }} value={name} onChange={(e) => setName(e.target.value)} placeholder="Yeni departman adı (örn. Pazarlama)" />
          <button className="btn btn-primary" type="submit">Departman Ekle</button>
        </form>
      )}

      <div className="grid-3" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {items.length === 0 && <p style={{ color: "var(--muted)" }}>Henüz departman tanımlanmadı.</p>}
        {items.map((d) => (
          <div key={d.id} className="card" style={{ padding: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ fontSize: 15 }}>{d.name}</h3>
              {isAdmin && <button className="btn btn-ghost btn-sm" onClick={() => removeItem(d.id)}>Sil</button>}
            </div>
            <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 8 }}>{memberCount(d.name)} çalışan</p>
          </div>
        ))}
      </div>
    </div>
  );
}
