import { useState } from "react";
import { useCompanyData } from "../lib/useCompanyData.js";
import Comments from "../components/Comments.jsx";

export default function Wiki() {
  const { items, addItem, updateItem, removeItem } = useCompanyData("wiki");
  const [activeId, setActiveId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editing, setEditing] = useState(false);

  const active = items.find((p) => p.id === activeId);

  async function handleCreate(e) {
    e.preventDefault();
    if (!title.trim()) return;
    const id = await addItem({ title, content });
    setTitle("");
    setContent("");
    setShowForm(false);
    setActiveId(id);
  }

  function startEdit() {
    setTitle(active.title);
    setContent(active.content);
    setEditing(true);
  }

  async function saveEdit(e) {
    e.preventDefault();
    await updateItem(active.id, { title, content });
    setEditing(false);
  }

  return (
    <div className="page-pad" style={{ maxWidth: 1180 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22 }}>📖 Wiki & Bilgi Bankası</h1>
          <p style={{ color: "var(--muted)", marginTop: 4, fontSize: 14 }}>Kurumsal hafızanızı koruyun.</p>
        </div>
        <button className="btn btn-accent" onClick={() => { setShowForm((s) => !s); setEditing(false); setTitle(""); setContent(""); }}>
          {showForm ? "Vazgeç" : "+ Sayfa Ekle"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card" style={{ padding: 20, marginBottom: 22 }}>
          <div className="field"><label>Sayfa Başlığı</label><input className="input" required value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <div className="field"><label>İçerik</label><textarea className="input" style={{ minHeight: 160 }} value={content} onChange={(e) => setContent(e.target.value)} /></div>
          <button className="btn btn-primary" type="submit">Sayfayı Kaydet</button>
        </form>
      )}

      <div className="grid-sidebar-280" style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 18 }}>
        <div className="card scrollbar-thin" style={{ padding: 10, maxHeight: 600, overflowY: "auto" }}>
          {items.length === 0 && <p style={{ padding: 10, fontSize: 13, color: "var(--muted)" }}>Henüz sayfa yok.</p>}
          {items.map((p) => (
            <div key={p.id} onClick={() => { setActiveId(p.id); setEditing(false); }} style={{ padding: "10px 12px", borderRadius: 9, cursor: "pointer", marginBottom: 3, background: activeId === p.id ? "rgba(91,91,246,0.09)" : "transparent", fontSize: 13.8, fontWeight: 600 }}>
              {p.title}
            </div>
          ))}
        </div>

        {active ? (
          <div className="card" style={{ padding: 24 }}>
            {editing ? (
              <form onSubmit={saveEdit}>
                <div className="field"><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
                <div className="field"><textarea className="input" style={{ minHeight: 220 }} value={content} onChange={(e) => setContent(e.target.value)} /></div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn btn-primary btn-sm" type="submit">Kaydet</button>
                  <button className="btn btn-ghost btn-sm" type="button" onClick={() => setEditing(false)}>Vazgeç</button>
                </div>
              </form>
            ) : (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
                  <h2 style={{ fontSize: 19 }}>{active.title}</h2>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="btn btn-ghost btn-sm" onClick={startEdit}>Düzenle</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => { removeItem(active.id); setActiveId(null); }}>Sil</button>
                  </div>
                </div>
                <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 16, whiteSpace: "pre-wrap" }}>{active.content}</p>
                <div style={{ marginTop: 22, borderTop: "1px solid var(--line)", paddingTop: 16 }}>
                  <h4 style={{ fontSize: 13.5, marginBottom: 12, color: "var(--muted)" }}>💬 Yorumlar</h4>
                  <Comments module="wiki" itemId={active.id} notifyTitle={`"${active.title}" wiki sayfasında etiketlendiniz`} notifyLink="/app/wiki" />
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="card" style={{ padding: 40, textAlign: "center", color: "var(--muted)" }}>Bir wiki sayfası seçin.</div>
        )}
      </div>
    </div>
  );
}
