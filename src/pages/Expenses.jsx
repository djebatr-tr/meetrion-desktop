import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCompanyData } from "../lib/useCompanyData.js";
import { useActivityLog } from "../lib/useActivityLog.js";
import { createNotification } from "../lib/useNotifications.js";
import { exportToCsv } from "../lib/exportCsv.js";

export default function Expenses() {
  const { profile } = useAuth();
  const { items, addItem, updateItem, removeItem, companyId } = useCompanyData("expenses");
  const { logActivity } = useActivityLog();
  const isManager = profile?.role === "admin" || profile?.role === "teamlead";
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", amount: "", category: "Ulaşım", date: "" });

  const visible = isManager ? items : items.filter((e) => e.employeeUid === profile?.uid);
  const totalApproved = items.filter((e) => e.status === "approved").reduce((s, e) => s + Number(e.amount || 0), 0);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.amount) return;
    await addItem({ ...form, employeeName: profile?.name, employeeUid: profile?.uid, status: "pending" });
    await logActivity({ module: "expenses", action: "masraf talebi oluşturdu", target: `${form.title} (₺${form.amount})` });
    setForm({ title: "", amount: "", category: "Ulaşım", date: "" });
    setShowForm(false);
  }

  async function decide(expense, status) {
    await updateItem(expense.id, { status });
    await logActivity({
      module: "expenses",
      action: status === "approved" ? "masrafı onayladı" : "masrafı reddetti",
      target: `${expense.employeeName} · ${expense.title} (₺${expense.amount})`,
    });
    if (expense.employeeUid) {
      await createNotification(companyId, {
        toUid: expense.employeeUid,
        title: status === "approved" ? "Masraf talebiniz onaylandı" : "Masraf talebiniz reddedildi",
        body: `${expense.title} · ₺${expense.amount}`,
        link: "/app/masraflar",
      });
    }
  }

  function handleExport() {
    exportToCsv("masraflar", visible.map((e) => ({
      Çalışan: e.employeeName,
      Başlık: e.title,
      Kategori: e.category,
      "Tutar (₺)": e.amount,
      Tarih: e.date || "",
      Durum: e.status,
    })));
  }

  return (
    <div className="page-pad">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22 }}>💳 Masraf Yönetimi</h1>
          <p style={{ color: "var(--muted)", marginTop: 4, fontSize: 14 }}>Harcamaları ve onay sürecini yönetin.</p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn btn-ghost" onClick={handleExport}>⬇ CSV</button>
          <button className="btn btn-accent" onClick={() => setShowForm((s) => !s)}>{showForm ? "Vazgeç" : "+ Masraf Talebi"}</button>
        </div>
      </div>

      {isManager && (
        <div className="card" style={{ padding: "16px 20px", marginBottom: 22 }}>
          <div style={{ fontSize: 12.5, color: "var(--muted)", fontWeight: 600 }}>Onaylanan Toplam Tutar</div>
          <div style={{ fontFamily: "Sora, sans-serif", fontSize: 26, fontWeight: 800, marginTop: 4 }}>₺{totalApproved.toLocaleString("tr-TR")}</div>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="card" style={{ padding: 20, marginBottom: 22 }}>
          <div className="field"><label>Masraf Başlığı</label><input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Örn. Müşteri ziyareti taksi ücreti" /></div>
          <div className="grid-3" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
            <div className="field"><label>Tutar (₺)</label><input className="input" required type="number" min="0" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></div>
            <div className="field">
              <label>Kategori</label>
              <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option>Ulaşım</option><option>Konaklama</option><option>Yemek</option><option>Ofis Malzemesi</option><option>Diğer</option>
              </select>
            </div>
            <div className="field"><label>Tarih</label><input className="input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
          </div>
          <button className="btn btn-primary" type="submit">Talebi Gönder</button>
        </form>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {visible.length === 0 && <p style={{ color: "var(--muted)" }}>Masraf talebi bulunamadı.</p>}
        {visible.map((e) => (
          <div key={e.id} className="card" style={{ padding: 18, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <strong style={{ fontSize: 14.5 }}>{e.title}</strong>
                <span className="badge badge-gray">{e.category}</span>
                <StatusBadge status={e.status} />
              </div>
              <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 6 }}>{e.employeeName} · ₺{Number(e.amount).toLocaleString("tr-TR")} {e.date && `· ${e.date}`}</p>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {isManager && e.status === "pending" && (
                <>
                  <button className="btn btn-accent btn-sm" onClick={() => decide(e, "approved")}>Onayla</button>
                  <button className="btn btn-danger btn-sm" onClick={() => decide(e, "rejected")}>Reddet</button>
                </>
              )}
              {(isManager || e.employeeUid === profile?.uid) && <button className="btn btn-ghost btn-sm" onClick={() => removeItem(e.id)}>Sil</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    pending: <span className="badge badge-orange">Onay Bekliyor</span>,
    approved: <span className="badge badge-green">Onaylandı</span>,
    rejected: <span className="badge badge-red">Reddedildi</span>,
  };
  return map[status] || null;
}
