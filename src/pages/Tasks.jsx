import { useState } from "react";
import { useCompanyData, useCompanyMembers } from "../lib/useCompanyData.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useActivityLog } from "../lib/useActivityLog.js";
import { createNotification } from "../lib/useNotifications.js";
import { exportToCsv } from "../lib/exportCsv.js";
import Comments from "../components/Comments.jsx";
import Modal from "../components/Modal.jsx";

const COLUMNS = [
  { key: "todo", label: "Yapılacak", color: "var(--muted)" },
  { key: "in_progress", label: "Devam Ediyor", color: "var(--accent)" },
  { key: "done", label: "Tamamlandı", color: "var(--accent-2)" },
];

export default function Tasks() {
  const { items, addItem, updateItem, removeItem, companyId } = useCompanyData("tasks");
  const members = useCompanyMembers();
  const { profile } = useAuth();
  const { logActivity } = useActivityLog();
  const [view, setView] = useState("kanban");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", assignee: "", dueDate: "" });
  const [commentTask, setCommentTask] = useState(null);

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    await addItem({ ...form, status: "todo" });
    await logActivity({ module: "tasks", action: "yeni görev oluşturdu", target: form.title });

    // Atanan kişiye bildirim gönder
    if (form.assignee) {
      const assignedMember = members.find((m) => m.name === form.assignee);
      if (assignedMember?.uid) {
        await createNotification(companyId, {
          toUid: assignedMember.uid,
          title: "Yeni görev atandı",
          body: form.title,
          link: "/app/gorevler",
        });
      }
    }

    setForm({ title: "", description: "", assignee: "", dueDate: "" });
    setShowForm(false);
  }

  function move(task, status) {
    updateItem(task.id, { status });
    logActivity({ module: "tasks", action: `görev durumunu "${COLUMNS.find((c) => c.key === status)?.label}" yaptı`, target: task.title });
  }

  function handleRemove(task) {
    removeItem(task.id);
    logActivity({ module: "tasks", action: "görevi sildi", target: task.title });
  }

  function handleExport() {
    exportToCsv("gorevler", items.map((t) => ({
      Başlık: t.title,
      Açıklama: t.description || "",
      Durum: COLUMNS.find((c) => c.key === t.status)?.label || t.status,
      Atanan: t.assignee || "",
      "Teslim Tarihi": t.dueDate || "",
    })));
  }

  return (
    <div className="page-pad" style={{ maxWidth: 1180 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22 }}>📋 Görev & Proje Yönetimi</h1>
          <p style={{ color: "var(--muted)", marginTop: 4, fontSize: 14 }}>Kanban panosu ve liste görünümüyle görevleri yönetin.</p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <div className="auth-tabs" style={{ background: "var(--surface-soft)", margin: 0 }}>
            <div className={`auth-tab ${view === "kanban" ? "active" : ""}`} onClick={() => setView("kanban")}>Kanban</div>
            <div className={`auth-tab ${view === "list" ? "active" : ""}`} onClick={() => setView("list")}>Liste</div>
          </div>
          <button className="btn btn-ghost" onClick={handleExport}>⬇ CSV</button>
          <button className="btn btn-accent" onClick={() => setShowForm((s) => !s)}>{showForm ? "Vazgeç" : "+ Görev Ekle"}</button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card" style={{ padding: 20, marginBottom: 22 }}>
          <div className="field">
            <label>Görev Başlığı</label>
            <input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="field">
            <label>Açıklama</label>
            <textarea className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div className="field">
              <label>Atanan Kişi</label>
              <select className="input" value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })}>
                <option value="">Atanmadı</option>
                {members.map((m) => <option key={m.uid} value={m.name}>{m.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Teslim Tarihi</label>
              <input className="input" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
          </div>
          <button className="btn btn-primary" type="submit">Görevi Oluştur</button>
        </form>
      )}

      {view === "kanban" ? (
        <div className="grid-3" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {COLUMNS.map((col) => (
            <div key={col.key} className="card" style={{ padding: 14, background: "var(--surface-soft)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, padding: "0 4px" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: col.color }} />
                <strong style={{ fontSize: 13.5 }}>{col.label}</strong>
                <span style={{ fontSize: 12, color: "var(--muted)" }}>({items.filter((t) => t.status === col.key).length})</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, minHeight: 60 }}>
                {items.filter((t) => t.status === col.key).map((t) => (
                  <div key={t.id} className="card" style={{ padding: 12 }}>
                    <div style={{ fontSize: 13.8, fontWeight: 700 }}>{t.title}</div>
                    {t.description && <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 4 }}>{t.description}</p>}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
                      <span style={{ fontSize: 11.5, color: "var(--muted-dark)" }}>{t.assignee || "Atanmadı"}{t.dueDate ? ` · ${t.dueDate}` : ""}</span>
                    </div>
                    <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                      {COLUMNS.filter((c) => c.key !== t.status).map((c) => (
                        <button key={c.key} className="btn btn-ghost btn-sm" style={{ padding: "4px 8px", fontSize: 11 }} onClick={() => move(t, c.key)}>→ {c.label}</button>
                      ))}
                      <button className="btn btn-ghost btn-sm" style={{ padding: "4px 8px", fontSize: 11 }} onClick={() => setCommentTask(t)}>💬</button>
                      <button className="btn btn-ghost btn-sm" style={{ padding: "4px 8px", fontSize: 11 }} onClick={() => handleRemove(t)}>Sil</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card table-card" style={{ padding: 0, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.8 }}>
            <thead>
              <tr style={{ textAlign: "left", color: "var(--muted)", background: "var(--surface-soft)" }}>
                <th style={{ padding: "12px 16px" }}>Görev</th>
                <th style={{ padding: "12px 16px" }}>Durum</th>
                <th style={{ padding: "12px 16px" }}>Atanan</th>
                <th style={{ padding: "12px 16px" }}>Teslim</th>
                <th style={{ padding: "12px 16px" }}></th>
              </tr>
            </thead>
            <tbody>
              {items.map((t) => (
                <tr key={t.id} style={{ borderTop: "1px solid var(--line)" }}>
                  <td style={{ padding: "12px 16px", fontWeight: 600 }}>{t.title}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <select className="input" style={{ padding: "5px 8px", fontSize: 12.5 }} value={t.status} onChange={(e) => move(t, e.target.value)}>
                      {COLUMNS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                    </select>
                  </td>
                  <td style={{ padding: "12px 16px" }}>{t.assignee || "—"}</td>
                  <td style={{ padding: "12px 16px" }}>{t.dueDate || "—"}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setCommentTask(t)}>💬</button>{" "}
                    <button className="btn btn-ghost btn-sm" onClick={() => handleRemove(t)}>Sil</button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && <tr><td colSpan={5} style={{ padding: 20, color: "var(--muted)" }}>Henüz görev yok.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {commentTask && (
        <Modal title={`💬 ${commentTask.title}`} onClose={() => setCommentTask(null)}>
          <Comments module="tasks" itemId={commentTask.id} notifyTitle={`"${commentTask.title}" görevinde etiketlendiniz`} notifyLink="/app/gorevler" />
        </Modal>
      )}
    </div>
  );
}
