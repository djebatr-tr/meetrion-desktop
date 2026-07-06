import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCompanyData } from "../lib/useCompanyData.js";
import { useActivityLog } from "../lib/useActivityLog.js";
import { createNotification } from "../lib/useNotifications.js";
import { ref, push, set } from "firebase/database";
import { db } from "../firebase";
import Comments from "../components/Comments.jsx";

export default function Decisions() {
  const { profile, company } = useAuth();
  const { items, addItem, updateItem, removeItem } = useCompanyData("decisions");
  const { logActivity } = useActivityLog();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [openComments, setOpenComments] = useState(null);

  async function handleCreate(e) {
    e.preventDefault();
    if (!title.trim()) return;
    await addItem({ title, description, votes: {}, status: "open", authorName: profile?.name });
    await logActivity({ module: "decisions", action: "yeni karar açtı", target: title });
    // Şirketteki herkese bildirim gönder
    await createNotification(company?.id, {
      toUid: "all",
      title: "Yeni karar oylamaya açıldı",
      body: title,
      link: "/app/kararlar",
    });
    setTitle("");
    setDescription("");
    setShowForm(false);
  }

  async function vote(decision, choice) {
    const votes = { ...(decision.votes || {}), [profile.uid || profile.email]: choice };
    await updateItem(decision.id, { votes });
  }

  async function archive(decision, status) {
    await updateItem(decision.id, { status });
    await logActivity({ module: "decisions", action: status === "approved" ? "kararı onaylandı olarak arşivledi" : "kararı reddedildi olarak arşivledi", target: decision.title });
  }

  async function convertToTask(decision) {
    const taskRef = push(ref(db, `companies/${company.id}/tasks`));
    await set(taskRef, {
      id: taskRef.key,
      title: `[Karardan] ${decision.title}`,
      description: decision.description || "",
      status: "todo",
      createdAt: Date.now(),
      fromDecision: decision.id,
    });
    await updateItem(decision.id, { status: "converted", convertedTaskId: taskRef.key });
    await logActivity({ module: "decisions", action: "kararı göreve dönüştürdü", target: decision.title });
  }

  function tally(votes) {
    const values = Object.values(votes || {});
    return {
      approve: values.filter((v) => v === "approve").length,
      reject: values.filter((v) => v === "reject").length,
      total: values.length,
    };
  }

  return (
    <div className="page-pad">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22 }}>⚖️ Karar Oylama & Takibi</h1>
          <p style={{ color: "var(--muted)", marginTop: 4, fontSize: 14 }}>Kararları anlık oylamaya sunun, onaylayın veya göreve dönüştürün.</p>
        </div>
        <button className="btn btn-accent" onClick={() => setShowForm((s) => !s)}>
          {showForm ? "Vazgeç" : "+ Yeni Karar"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card" style={{ padding: 20, marginBottom: 22 }}>
          <div className="field">
            <label>Karar Başlığı</label>
            <input className="input" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Örn. Uzaktan çalışma politikası" />
          </div>
          <div className="field">
            <label>Açıklama</label>
            <textarea className="input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Karar detayları..." />
          </div>
          <button className="btn btn-primary" type="submit">Oylamaya Aç</button>
        </form>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {items.length === 0 && <p style={{ color: "var(--muted)" }}>Henüz karar oluşturulmadı.</p>}
        {items.map((d) => {
          const t = tally(d.votes);
          const myVote = d.votes?.[profile.uid || profile.email];
          return (
            <div key={d.id} className="card" style={{ padding: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <h3 style={{ fontSize: 15.5 }}>{d.title}</h3>
                    <StatusBadge status={d.status} />
                  </div>
                  {d.description && <p style={{ fontSize: 13.8, color: "var(--muted)", marginTop: 6 }}>{d.description}</p>}
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => removeItem(d.id)}>Sil</button>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 16 }}>
                {d.status === "open" ? (
                  <>
                    <button className={`btn btn-sm ${myVote === "approve" ? "btn-accent" : "btn-ghost"}`} onClick={() => vote(d, "approve")}>👍 Onayla ({t.approve})</button>
                    <button className={`btn btn-sm ${myVote === "reject" ? "btn-danger" : "btn-ghost"}`} onClick={() => vote(d, "reject")}>👎 Reddet ({t.reject})</button>
                    <span style={{ fontSize: 12.5, color: "var(--muted)" }}>{t.total} oy kullanıldı</span>
                  </>
                ) : (
                  <span style={{ fontSize: 12.5, color: "var(--muted)" }}>{t.approve} onay · {t.reject} red · {t.total} toplam oy</span>
                )}
              </div>

              {d.status === "open" && (
                <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => archive(d, "approved")}>Onaylandı olarak arşivle</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => archive(d, "rejected")}>Reddedildi olarak arşivle</button>
                </div>
              )}
              {d.status === "approved" && (
                <div style={{ marginTop: 14 }}>
                  <button className="btn btn-primary btn-sm" onClick={() => convertToTask(d)}>Göreve Dönüştür →</button>
                </div>
              )}
              {d.status === "converted" && (
                <div style={{ marginTop: 10 }}>
                  <span className="badge badge-blue">Görev olarak aktarıldı</span>
                </div>
              )}

              <div style={{ marginTop: 14, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => setOpenComments(openComments === d.id ? null : d.id)}>
                  💬 Yorumlar {openComments === d.id ? "▲" : "▼"}
                </button>
                {openComments === d.id && (
                  <div style={{ marginTop: 12 }}>
                    <Comments module="decisions" itemId={d.id} notifyTitle={`"${d.title}" kararında etiketlendiniz`} notifyLink="/app/kararlar" />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    open: <span className="badge badge-blue">Oylamada</span>,
    approved: <span className="badge badge-green">Onaylandı</span>,
    rejected: <span className="badge badge-red">Reddedildi</span>,
    converted: <span className="badge badge-gray">Göreve Dönüştü</span>,
  };
  return map[status] || null;
}
