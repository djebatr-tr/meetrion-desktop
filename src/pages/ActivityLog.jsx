import { useState } from "react";
import { useActivityLog } from "../lib/useActivityLog.js";

const MODULE_LABEL = {
  tasks: "📋 Görevler",
  decisions: "⚖️ Kararlar",
  leaves: "🌴 İzinler",
  expenses: "💳 Masraflar",
  announcements: "📢 Duyurular",
  wiki: "📖 Wiki",
  meetings: "📅 Toplantılar",
  okrs: "🎯 OKR",
  files: "📁 Dosyalar",
  team: "👥 Ekip",
};

function formatDate(ts) {
  if (!ts) return "";
  return new Date(ts).toLocaleString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function ActivityLog() {
  const { logs } = useActivityLog();
  const [moduleFilter, setModuleFilter] = useState("all");

  const modules = Array.from(new Set(logs.map((l) => l.module))).filter(Boolean);
  const visible = moduleFilter === "all" ? logs : logs.filter((l) => l.module === moduleFilter);

  return (
    <div className="page-pad" style={{ maxWidth: 900 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22 }}>🕘 Aktivite Geçmişi</h1>
          <p style={{ color: "var(--muted)", marginTop: 4, fontSize: 14 }}>Kim, ne zaman, neyi değiştirdi — şirket içi denetim kaydı.</p>
        </div>
        <select className="input" style={{ width: 220 }} value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)}>
          <option value="all">Tüm modüller</option>
          {modules.map((m) => (
            <option key={m} value={m}>{MODULE_LABEL[m] || m}</option>
          ))}
        </select>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {visible.length === 0 && <p style={{ padding: 24, color: "var(--muted)" }}>Henüz aktivite kaydı yok.</p>}
        <div style={{ display: "flex", flexDirection: "column" }}>
          {visible.slice(0, 200).map((log, i) => (
            <div
              key={log.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                padding: "14px 20px",
                borderTop: i === 0 ? "none" : "1px solid var(--line)",
                flexWrap: "wrap",
              }}
            >
              <div style={{ fontSize: 13.8 }}>
                <strong>{log.userName}</strong>{" "}
                <span style={{ color: "var(--muted)" }}>{log.action}</span>{" "}
                {log.target && <span style={{ fontWeight: 600 }}>"{log.target}"</span>}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span className="badge badge-gray">{MODULE_LABEL[log.module] || log.module}</span>
                <span style={{ fontSize: 12, color: "var(--muted-dark)" }}>{formatDate(log.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
