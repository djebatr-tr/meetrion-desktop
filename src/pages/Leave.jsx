import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCompanyData } from "../lib/useCompanyData.js";
import { useActivityLog } from "../lib/useActivityLog.js";
import { createNotification } from "../lib/useNotifications.js";
import { exportToCsv } from "../lib/exportCsv.js";

export default function Leave() {
  const { profile } = useAuth();
  const { items, addItem, updateItem, removeItem, companyId } = useCompanyData("leaves");
  const { logActivity } = useActivityLog();
  const isManager = profile?.role === "admin" || profile?.role === "teamlead";
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: "Yıllık İzin", startDate: "", endDate: "", reason: "" });

  const visible = isManager ? items : items.filter((l) => l.employeeUid === profile?.uid);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.startDate || !form.endDate) return;
    await addItem({ ...form, employeeName: profile?.name, employeeUid: profile?.uid, status: "pending" });
    await logActivity({ module: "leaves", action: "izin talebi oluşturdu", target: `${form.startDate} → ${form.endDate}` });
    setForm({ type: "Yıllık İzin", startDate: "", endDate: "", reason: "" });
    setShowForm(false);
  }

  async function decide(leave, status) {
    await updateItem(leave.id, { status });
    await logActivity({
      module: "leaves",
      action: status === "approved" ? "izin talebini onayladı" : "izin talebini reddetti",
      target: `${leave.employeeName} (${leave.startDate} → ${leave.endDate})`,
    });
    if (leave.employeeUid) {
      await createNotification(companyId, {
        toUid: leave.employeeUid,
        title: status === "approved" ? "İzin talebiniz onaylandı" : "İzin talebiniz reddedildi",
        body: `${leave.startDate} → ${leave.endDate}`,
        link: "/app/izinler",
      });
    }
  }

  function handleExport() {
    exportToCsv("izinler", visible.map((l) => ({
      Çalışan: l.employeeName,
      Tür: l.type,
      Başlangıç: l.startDate,
      Bitiş: l.endDate,
      Durum: l.status,
      Açıklama: l.reason || "",
    })));
  }

  return (
    <div className="page-pad">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22 }}>🌴 İzin Yönetimi</h1>
          <p style={{ color: "var(--muted)", marginTop: 4, fontSize: 14 }}>İzin taleplerini oluşturun ve takip edin.</p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn btn-ghost" onClick={handleExport}>⬇ CSV</button>
          <button className="btn btn-accent" onClick={() => setShowForm((s) => !s)}>{showForm ? "Vazgeç" : "+ İzin Talebi"}</button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card" style={{ padding: 20, marginBottom: 22 }}>
          <div className="field">
            <label>İzin Türü</label>
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option>Yıllık İzin</option><option>Günlük İzin</option><option>Mazeret İzni</option><option>Sağlık İzni</option>
            </select>
          </div>
          <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div className="field"><label>Başlangıç</label><input className="input" required type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></div>
            <div className="field"><label>Bitiş</label><input className="input" required type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></div>
          </div>
          <div className="field"><label>Açıklama</label><textarea className="input" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></div>
          <button className="btn btn-primary" type="submit">Talebi Gönder</button>
        </form>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {visible.length === 0 && <p style={{ color: "var(--muted)" }}>İzin talebi bulunamadı.</p>}
        {visible.map((l) => (
          <div key={l.id} className="card" style={{ padding: 18, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <strong style={{ fontSize: 14.5 }}>{l.employeeName}</strong>
                <span className="badge badge-gray">{l.type}</span>
                <StatusBadge status={l.status} />
              </div>
              <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 6 }}>{l.startDate} → {l.endDate} {l.reason && `· ${l.reason}`}</p>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {isManager && l.status === "pending" && (
                <>
                  <button className="btn btn-accent btn-sm" onClick={() => decide(l, "approved")}>Onayla</button>
                  <button className="btn btn-danger btn-sm" onClick={() => decide(l, "rejected")}>Reddet</button>
                </>
              )}
              {(isManager || l.employeeUid === profile?.uid) && <button className="btn btn-ghost btn-sm" onClick={() => removeItem(l.id)}>Sil</button>}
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
