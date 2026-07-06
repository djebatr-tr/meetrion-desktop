import { useState } from "react";
import { useCompanyData } from "../lib/useCompanyData.js";

export default function OKR() {
  const { items, addItem, updateItem, removeItem } = useCompanyData("okrs");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ objective: "", quarter: "", keyResults: "" });

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.objective.trim()) return;
    const krs = form.keyResults.split("\n").filter(Boolean).map((t) => ({ text: t, progress: 0 }));
    await addItem({ objective: form.objective, quarter: form.quarter, keyResults: krs });
    setForm({ objective: "", quarter: "", keyResults: "" });
    setShowForm(false);
  }

  function updateProgress(okr, idx, value) {
    const keyResults = [...okr.keyResults];
    keyResults[idx] = { ...keyResults[idx], progress: Number(value) };
    updateItem(okr.id, { keyResults });
  }

  function overallProgress(okr) {
    if (!okr.keyResults?.length) return 0;
    return Math.round(okr.keyResults.reduce((s, k) => s + Number(k.progress || 0), 0) / okr.keyResults.length);
  }

  return (
    <div className="page-pad">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22 }}>🎯 OKR & Hedef Takibi</h1>
          <p style={{ color: "var(--muted)", marginTop: 4, fontSize: 14 }}>Çeyreklik hedefler belirleyin, ilerlemeyi şeffafça takip edin.</p>
        </div>
        <button className="btn btn-accent" onClick={() => setShowForm((s) => !s)}>{showForm ? "Vazgeç" : "+ Hedef Ekle"}</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card" style={{ padding: 20, marginBottom: 22 }}>
          <div className="field"><label>Hedef (Objective)</label><input className="input" required value={form.objective} onChange={(e) => setForm({ ...form, objective: e.target.value })} placeholder="Örn. Müşteri memnuniyetini artırmak" /></div>
          <div className="field"><label>Dönem</label><input className="input" value={form.quarter} onChange={(e) => setForm({ ...form, quarter: e.target.value })} placeholder="Örn. 2026 Q3" /></div>
          <div className="field"><label>Anahtar Sonuçlar (her satır bir tane)</label><textarea className="input" value={form.keyResults} onChange={(e) => setForm({ ...form, keyResults: e.target.value })} placeholder={"NPS puanını 40'tan 60'a çıkar\nDestek yanıt süresini %30 azalt"} /></div>
          <button className="btn btn-primary" type="submit">Hedefi Oluştur</button>
        </form>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {items.length === 0 && <p style={{ color: "var(--muted)" }}>Henüz hedef tanımlanmadı.</p>}
        {items.map((okr) => (
          <div key={okr.id} className="card" style={{ padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <h3 style={{ fontSize: 16 }}>{okr.objective}</h3>
                  {okr.quarter && <span className="badge badge-blue">{okr.quarter}</span>}
                </div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => removeItem(okr.id)}>Sil</button>
            </div>

            <div style={{ margin: "14px 0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, color: "var(--muted)", marginBottom: 6 }}>
                <span>Genel İlerleme</span><span>%{overallProgress(okr)}</span>
              </div>
              <div style={{ height: 9, background: "var(--line)", borderRadius: 8, overflow: "hidden" }}>
                <div style={{ width: `${overallProgress(okr)}%`, height: "100%", background: "var(--accent)" }} />
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {(okr.keyResults || []).map((kr, idx) => (
                <div key={idx}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, marginBottom: 6 }}>
                    <span>{kr.text}</span><span style={{ color: "var(--muted)" }}>%{kr.progress}</span>
                  </div>
                  <input type="range" min="0" max="100" value={kr.progress} onChange={(e) => updateProgress(okr, idx, e.target.value)} style={{ width: "100%" }} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
