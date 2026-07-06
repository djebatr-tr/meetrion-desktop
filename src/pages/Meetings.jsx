import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCompanyData, useCompanyMembers } from "../lib/useCompanyData.js";

function useTicker(running) {
  const [seconds, setSeconds] = useState(0);
  const startRef = useRef(null);

  useEffect(() => {
    if (!running) return;
    startRef.current = Date.now() - seconds * 1000;
    const id = setInterval(() => {
      setSeconds(Math.floor((Date.now() - startRef.current) / 1000));
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  return [seconds, setSeconds];
}

function fmt(sec) {
  const m = Math.floor(sec / 60).toString().padStart(2, "0");
  const s = (sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export default function Meetings() {
  const { profile, company } = useAuth();
  const { items, addItem, updateItem, removeItem } = useCompanyData("meetings");
  const members = useCompanyMembers();
  const [showForm, setShowForm] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const [form, setForm] = useState({ title: "", date: "", time: "", agenda: "" });

  const active = items.find((m) => m.id === activeId) || items[0];

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    const agendaItems = form.agenda.split("\n").filter(Boolean).map((t) => ({ text: t, done: false }));
    const id = await addItem({
      title: form.title,
      date: form.date,
      time: form.time,
      agenda: agendaItems,
      attendance: {},
      notes: [],
      timerSeconds: 0,
      timerRunning: false,
      ownerName: profile?.name,
    });
    setForm({ title: "", date: "", time: "", agenda: "" });
    setShowForm(false);
    setActiveId(id);
  }

  return (
    <div className="page-pad" style={{ maxWidth: 1180 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22 }}>📅 Toplantı Yönetimi</h1>
          <p style={{ color: "var(--muted)", marginTop: 4, fontSize: 14 }}>Gündem, canlı zamanlayıcı, katılım ve notlar.</p>
        </div>
        <button className="btn btn-accent" onClick={() => setShowForm((s) => !s)}>
          {showForm ? "Vazgeç" : "+ Toplantı Planla"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card" style={{ padding: 20, marginBottom: 22 }}>
          <div className="field">
            <label>Toplantı Başlığı</label>
            <input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div className="field">
              <label>Tarih</label>
              <input className="input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div className="field">
              <label>Saat</label>
              <input className="input" type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
            </div>
          </div>
          <div className="field">
            <label>Gündem (her satır bir madde)</label>
            <textarea className="input" value={form.agenda} onChange={(e) => setForm({ ...form, agenda: e.target.value })} placeholder={"Bütçe görüşmesi\nYeni proje planı\nSoru & cevap"} />
          </div>
          <button className="btn btn-primary" type="submit">Toplantıyı Oluştur</button>
        </form>
      )}

      <div className="grid-sidebar-300" style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 18 }}>
        <div className="card scrollbar-thin" style={{ padding: 12, maxHeight: 640, overflowY: "auto" }}>
          {items.length === 0 && <p style={{ padding: 10, color: "var(--muted)", fontSize: 13 }}>Henüz toplantı yok.</p>}
          {items.map((m) => (
            <div
              key={m.id}
              onClick={() => setActiveId(m.id)}
              style={{
                padding: "12px 12px",
                borderRadius: 10,
                cursor: "pointer",
                marginBottom: 4,
                background: active?.id === m.id ? "rgba(91,91,246,0.09)" : "transparent",
                border: active?.id === m.id ? "1px solid rgba(91,91,246,0.35)" : "1px solid transparent",
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 700 }}>{m.title}</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>{m.date || "Tarih yok"} {m.time}</div>
            </div>
          ))}
        </div>

        {active ? (
          <MeetingDetail
            key={active.id}
            meeting={active}
            members={members}
            companyId={company?.id}
            onUpdate={(data) => updateItem(active.id, data)}
            onDelete={() => {
              removeItem(active.id);
              setActiveId(null);
            }}
          />
        ) : (
          <div className="card" style={{ padding: 40, textAlign: "center", color: "var(--muted)" }}>
            Görüntülemek için bir toplantı seçin veya yeni bir toplantı oluşturun.
          </div>
        )}
      </div>
    </div>
  );
}

function MeetingDetail({ meeting, members, companyId, onUpdate, onDelete }) {
  const [running, setRunning] = useState(meeting.timerRunning || false);
  const [seconds, setSeconds] = useTicker(running);
  const [noteText, setNoteText] = useState("");
  const [showVideo, setShowVideo] = useState(false);

  // Jitsi Meet ücretsiz genel sunucusu (meet.jit.si) kullanılır: hesap, API anahtarı
  // veya ödeme gerektirmez. Oda adı şirket + toplantı id'sinden türetilir, böylece
  // tahmin edilmesi zor, fiilen o toplantıya özel bir oda oluşur.
  const roomName = `meetrion-${(companyId || "co").replace(/[^a-zA-Z0-9]/g, "")}-${meeting.id}`;

  useEffect(() => {
    setSeconds(meeting.timerSeconds || 0);
    setRunning(meeting.timerRunning || false);
    setShowVideo(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meeting.id]);

  function toggleTimer() {
    const next = !running;
    setRunning(next);
    onUpdate({ timerRunning: next, timerSeconds: seconds });
  }

  function toggleAgenda(idx) {
    const agenda = [...(meeting.agenda || [])];
    agenda[idx] = { ...agenda[idx], done: !agenda[idx].done };
    onUpdate({ agenda });
  }

  function toggleAttendance(uid) {
    const attendance = { ...(meeting.attendance || {}) };
    attendance[uid] = !attendance[uid];
    onUpdate({ attendance });
  }

  function addNote(e) {
    e.preventDefault();
    if (!noteText.trim()) return;
    const notes = [...(meeting.notes || []), { text: noteText, ts: Date.now() }];
    onUpdate({ notes });
    setNoteText("");
  }

  const attendedCount = Object.values(meeting.attendance || {}).filter(Boolean).length;
  const attendanceRate = members.length ? Math.round((attendedCount / members.length) * 100) : 0;

  return (
    <div className="card" style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}>
        <div>
          <h2 style={{ fontSize: 19 }}>{meeting.title}</h2>
          <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>{meeting.date} {meeting.time} · Oluşturan: {meeting.ownerName}</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={onDelete}>Toplantıyı Sil</button>
      </div>

      <div className="card" style={{ padding: 18, marginBottom: 22, background: showVideo ? "#0F1115" : undefined }}>
        {!showVideo ? (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 700 }}>🎥 Görüntülü Toplantı</div>
              <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 3 }}>
                Ücretsiz — hesap veya kredi kartı gerekmez. Bu toplantıya özel bir oda açılır.
              </div>
            </div>
            <button className="btn btn-accent btn-sm" onClick={() => setShowVideo(true)}>Görüntülü Toplantıyı Başlat</button>
          </div>
        ) : (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div style={{ fontSize: 13, color: "#C7CAD6" }}>🎥 Canlı — yalnızca bu odanın linkine sahip olanlar katılabilir.</div>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ color: "white", borderColor: "rgba(255,255,255,0.3)" }}
                  onClick={() => navigator.clipboard.writeText(`https://meet.jit.si/${roomName}`)}
                >
                  Bağlantıyı Kopyala
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => setShowVideo(false)}>Görüşmeyi Kapat</button>
              </div>
            </div>
            <iframe
              title="Görüntülü Toplantı"
              src={`https://meet.jit.si/${roomName}#config.prejoinPageEnabled=true`}
              allow="camera; microphone; fullscreen; display-capture; autoplay"
              style={{ width: "100%", height: 520, border: 0, borderRadius: 10 }}
            />
          </div>
        )}
      </div>

      <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 22 }}>
        <div style={{ padding: 18, borderRadius: 12, background: "var(--ink)", color: "white", textAlign: "center" }}>
          <div style={{ fontSize: 12, color: "#9299AD", fontWeight: 700, letterSpacing: 0.04, marginBottom: 8 }}>CANLI ZAMANLAYICI</div>
          <div style={{ fontFamily: "Sora, sans-serif", fontSize: 40, fontWeight: 800 }}>{fmt(seconds)}</div>
          <button className={`btn ${running ? "btn-danger" : "btn-accent"} btn-sm`} style={{ marginTop: 12 }} onClick={toggleTimer}>
            {running ? "Durdur" : "Başlat"}
          </button>
        </div>

        <div style={{ padding: 18, borderRadius: 12, border: "1px solid var(--line)" }}>
          <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 700, marginBottom: 8 }}>KATILIM ORANI</div>
          <div style={{ fontFamily: "Sora, sans-serif", fontSize: 32, fontWeight: 800 }}>%{attendanceRate}</div>
          <div style={{ height: 8, background: "var(--line)", borderRadius: 8, marginTop: 10, overflow: "hidden" }}>
            <div style={{ width: `${attendanceRate}%`, height: "100%", background: "var(--accent-2)" }} />
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12 }}>
            {members.map((m) => (
              <button
                key={m.uid}
                className={`badge ${meeting.attendance?.[m.uid] ? "badge-green" : "badge-gray"}`}
                style={{ border: "none" }}
                onClick={() => toggleAttendance(m.uid)}
              >
                {m.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div>
          <h3 style={{ fontSize: 14.5, marginBottom: 10 }}>Gündem</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {(meeting.agenda || []).length === 0 && <p style={{ fontSize: 13, color: "var(--muted)" }}>Gündem maddesi eklenmedi.</p>}
            {(meeting.agenda || []).map((item, idx) => (
              <label key={idx} style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 13.8, padding: "7px 0", borderBottom: "1px solid var(--line)", textDecoration: item.done ? "line-through" : "none", color: item.done ? "var(--muted)" : "inherit" }}>
                <input type="checkbox" checked={item.done} onChange={() => toggleAgenda(idx)} /> {item.text}
              </label>
            ))}
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: 14.5, marginBottom: 10 }}>Kronolojik Notlar</h3>
          <form onSubmit={addNote} style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            <input className="input" style={{ flex: 1 }} value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Not ekle..." />
            <button className="btn btn-primary btn-sm" type="submit">Ekle</button>
          </form>
          <div className="scrollbar-thin" style={{ maxHeight: 220, overflowY: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
            {(meeting.notes || []).slice().reverse().map((n, i) => (
              <div key={i} style={{ fontSize: 13, padding: "8px 10px", background: "var(--surface-soft)", borderRadius: 8 }}>
                <span style={{ color: "var(--muted)", fontSize: 11.5 }}>{new Date(n.ts).toLocaleTimeString("tr-TR")}</span>
                <div>{n.text}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
