import { useState, useEffect } from "react";
import { ref, update } from "firebase/database";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext.jsx";
import { useCompanyData, useCompanyMembers } from "../lib/useCompanyData.js";
import { useActivityLog } from "../lib/useActivityLog.js";

export default function Announcements() {
  const { profile } = useAuth();
  const { items, addItem, updateItem, removeItem, companyId } = useCompanyData("announcements");
  const { logActivity } = useActivityLog();
  const members = useCompanyMembers();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [urgent, setUrgent] = useState(false);
  const [openReaders, setOpenReaders] = useState(null);
  const canPost = profile?.role === "admin" || profile?.role === "teamlead";

  // Görüntülenen duyuruları otomatik "okundu" olarak işaretle
  useEffect(() => {
    if (!profile?.uid || !companyId) return;
    items.forEach((a) => {
      if (!(a.readBy && a.readBy[profile.uid])) {
        update(ref(db, `companies/${companyId}/announcements/${a.id}/readBy`), { [profile.uid]: true });
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length, profile?.uid, companyId]);

  const sorted = [...items].sort((a, b) => {
    if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  function togglePin(a) {
    updateItem(a.id, { pinned: !a.pinned });
    logActivity({ module: "announcements", action: a.pinned ? "duyuruyu sabitlemeyi kaldırdı" : "duyuruyu sabitledi", target: a.title });
  }

  function readerNames(a) {
    const uids = Object.keys(a.readBy || {});
    return uids.map((uid) => members.find((m) => m.uid === uid)?.name).filter(Boolean);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    await addItem({ title, body, urgent, authorName: profile?.name });
    await logActivity({ module: "announcements", action: "duyuru yayınladı", target: title });
    setTitle("");
    setBody("");
    setUrgent(false);
    setShowForm(false);
  }

  return (
    <div className="page-pad">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22 }}>📢 Duyurular & Haberler</h1>
          <p style={{ color: "var(--muted)", marginTop: 4, fontSize: 14 }}>Şirket içi gelişmeler ve acil bildirimler.</p>
        </div>
        {canPost && (
          <button className="btn btn-accent" onClick={() => setShowForm((s) => !s)}>
            {showForm ? "Vazgeç" : "+ Duyuru Ekle"}
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card" style={{ padding: 20, marginBottom: 22 }}>
          <div className="field">
            <label>Başlık</label>
            <input className="input" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Duyuru başlığı" />
          </div>
          <div className="field">
            <label>İçerik</label>
            <textarea className="input" value={body} onChange={(e) => setBody(e.target.value)} placeholder="Duyuru detayı..." />
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, marginBottom: 16 }}>
            <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} /> Acil bildirim olarak işaretle
          </label>
          <button className="btn btn-primary" type="submit">Yayınla</button>
        </form>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {sorted.length === 0 && <p style={{ color: "var(--muted)" }}>Henüz duyuru yayınlanmadı.</p>}
        {sorted.map((a) => {
          const readCount = Object.keys(a.readBy || {}).length;
          return (
            <div key={a.id} className="card" style={{ padding: 18, border: a.pinned ? "1.5px solid var(--accent)" : undefined }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    {a.pinned && <span title="Sabitlenmiş">📌</span>}
                    <h3 style={{ fontSize: 15.5 }}>{a.title}</h3>
                    {a.urgent && <span className="badge badge-red">Acil</span>}
                  </div>
                  <p style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 4 }}>{a.authorName} · {new Date(a.createdAt).toLocaleString("tr-TR")}</p>
                </div>
                {canPost && (
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => togglePin(a)}>{a.pinned ? "Sabitlemeyi Kaldır" : "📌 Sabitle"}</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => removeItem(a.id)}>Sil</button>
                  </div>
                )}
              </div>
              {a.body && <p style={{ fontSize: 14, marginTop: 12, lineHeight: 1.6 }}>{a.body}</p>}

              {canPost && (
                <div style={{ marginTop: 12, position: "relative" }}>
                  <button className="btn btn-ghost btn-sm" style={{ fontSize: 12 }} onClick={() => setOpenReaders(openReaders === a.id ? null : a.id)}>
                    👁 {readCount} kişi gördü
                  </button>
                  {openReaders === a.id && (
                    <div style={{ marginTop: 8, background: "var(--paper)", border: "1px solid var(--line)", borderRadius: "var(--radius-sm)", padding: 12, fontSize: 12.5 }}>
                      {readerNames(a).length === 0 && <span style={{ color: "var(--muted)" }}>Henüz kimse görmedi.</span>}
                      {readerNames(a).map((n) => (
                        <div key={n} style={{ padding: "3px 0" }}>✓ {n}</div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
