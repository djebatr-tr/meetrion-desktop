import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCompanyData } from "../lib/useCompanyData.js";

export default function Files() {
  const { profile } = useAuth();
  const { items, addItem, removeItem } = useCompanyData("files");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", url: "", category: "Genel" });

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.url.trim()) return;
    await addItem({ ...form, uploaderName: profile?.name });
    setForm({ name: "", url: "", category: "Genel" });
    setShowForm(false);
  }

  return (
    <div className="page-pad">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22 }}>📁 Dosya Yöneticisi</h1>
          <p style={{ color: "var(--muted)", marginTop: 4, fontSize: 14 }}>
            Kurumsal dosyalarınıza bağlantı ekleyin (Google Drive, OneDrive vb.).
          </p>
        </div>
        <button className="btn btn-accent" onClick={() => setShowForm((s) => !s)}>{showForm ? "Vazgeç" : "+ Dosya Bağlantısı Ekle"}</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card" style={{ padding: 20, marginBottom: 22 }}>
          <div className="field"><label>Dosya Adı</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="field"><label>Bağlantı (URL)</label><input className="input" required type="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://drive.google.com/..." /></div>
          <div className="field">
            <label>Kategori</label>
            <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option>Genel</option><option>Toplantı</option><option>Proje</option><option>Duyuru</option><option>Sözleşme</option>
            </select>
          </div>
          <button className="btn btn-primary" type="submit">Ekle</button>
        </form>
      )}

      <div className="card table-card" style={{ padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.8 }}>
          <thead>
            <tr style={{ textAlign: "left", color: "var(--muted)", background: "var(--surface-soft)" }}>
              <th style={{ padding: "12px 16px" }}>Dosya</th>
              <th style={{ padding: "12px 16px" }}>Kategori</th>
              <th style={{ padding: "12px 16px" }}>Ekleyen</th>
              <th style={{ padding: "12px 16px" }}></th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && <tr><td colSpan={4} style={{ padding: 20, color: "var(--muted)" }}>Henüz dosya eklenmedi.</td></tr>}
            {items.map((f) => (
              <tr key={f.id} style={{ borderTop: "1px solid var(--line)" }}>
                <td style={{ padding: "12px 16px" }}><a href={f.url} target="_blank" rel="noreferrer" style={{ color: "var(--accent)", fontWeight: 700 }}>{f.name} ↗</a></td>
                <td style={{ padding: "12px 16px" }}><span className="badge badge-gray">{f.category}</span></td>
                <td style={{ padding: "12px 16px", color: "var(--muted)" }}>{f.uploaderName}</td>
                <td style={{ padding: "12px 16px" }}><button className="btn btn-ghost btn-sm" onClick={() => removeItem(f.id)}>Sil</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
