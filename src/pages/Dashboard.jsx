import { useAuth } from "../context/AuthContext.jsx";
import { useCompanyData, useCompanyMembers } from "../lib/useCompanyData.js";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const CHART_COLORS = { todo: "#8A93A8", in_progress: "#5B5BF6", done: "#22D3B4" };

function startOfWeek() {
  const d = new Date();
  const day = d.getDay() === 0 ? 7 : d.getDay(); // Pazartesi=1 ... Pazar=7
  d.setDate(d.getDate() - (day - 1));
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function overallOkrProgress(okr) {
  if (!okr.keyResults?.length) return 0;
  return Math.round(okr.keyResults.reduce((s, k) => s + Number(k.progress || 0), 0) / okr.keyResults.length);
}

function isToday(dateStr) {
  if (!dateStr) return false;
  const today = new Date().toISOString().slice(0, 10);
  return dateStr === today;
}

function isOnLeaveToday(item) {
  if (item.status !== "approved") return false;
  const today = new Date().toISOString().slice(0, 10);
  return item.startDate <= today && item.endDate >= today;
}

function isBirthdayToday(birthDate) {
  if (!birthDate) return false;
  // birthDate "YYYY-MM-DD" formatında saklanır; ayın-günün karşılaştırmasını
  // Date parse/timezone farkına düşmeden doğrudan string üzerinden yapıyoruz.
  const todayMonthDay = new Date().toISOString().slice(5, 10);
  return birthDate.slice(5, 10) === todayMonthDay;
}

function timeAgo(ts) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "az önce";
  if (mins < 60) return `${mins} dk önce`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} sa önce`;
  return `${Math.floor(hrs / 24)} gün önce`;
}

export default function Dashboard() {
  const { profile, company } = useAuth();
  const { items: announcements } = useCompanyData("announcements");
  const { items: meetings } = useCompanyData("meetings");
  const { items: leaves } = useCompanyData("leaves");
  const { items: tasks } = useCompanyData("tasks");
  const { items: decisions } = useCompanyData("decisions");
  const { items: expenses } = useCompanyData("expenses");
  const { items: okrs } = useCompanyData("okrs");
  const members = useCompanyMembers();

  const todaysMeetings = meetings.filter((m) => isToday(m.date));
  const onLeaveToday = leaves.filter(isOnLeaveToday);
  const birthdaysToday = members.filter((m) => isBirthdayToday(m.birthDate));

  const weekStart = startOfWeek();
  const newTasksThisWeek = tasks.filter((t) => (t.createdAt || 0) >= weekStart).length;
  const doneTasksThisWeek = tasks.filter((t) => t.status === "done" && (t.createdAt || 0) >= weekStart).length;
  const pendingApprovals = leaves.filter((l) => l.status === "pending").length + expenses.filter((e) => e.status === "pending").length;
  const activeDecisions = decisions.filter((d) => d.status === "open").length;

  const taskStatusData = [
    { key: "todo", name: "Yapılacak", value: tasks.filter((t) => t.status === "todo").length },
    { key: "in_progress", name: "Devam Ediyor", value: tasks.filter((t) => t.status === "in_progress").length },
    { key: "done", name: "Tamamlandı", value: tasks.filter((t) => t.status === "done").length },
  ];
  const hasTaskData = taskStatusData.some((d) => d.value > 0);

  const okrChartData = okrs.slice(0, 6).map((o) => ({
    name: o.objective.length > 16 ? `${o.objective.slice(0, 16)}…` : o.objective,
    ilerleme: overallOkrProgress(o),
  }));

  const activity = [
    ...announcements.map((a) => ({ ts: a.createdAt, text: `📢 Duyuru: “${a.title}”` })),
    ...tasks.map((t) => ({ ts: t.createdAt, text: `📋 Yeni görev: “${t.title}”` })),
    ...decisions.map((d) => ({ ts: d.createdAt, text: `⚖️ Yeni karar oylaması: “${d.title}”` })),
    ...meetings.map((m) => ({ ts: m.createdAt, text: `📅 Toplantı planlandı: “${m.title}”` })),
  ]
    .sort((a, b) => b.ts - a.ts)
    .slice(0, 8);

  return (
    <div className="page-pad">
      <div style={{ marginBottom: 26 }}>
        <h1 style={{ fontSize: 24 }}>Merhaba, {profile?.name?.split(" ")[0] || ""} 👋</h1>
        <p style={{ color: "var(--muted)", marginTop: 6, fontSize: 14.5 }}>
          {company?.name} şirket panosuna hoş geldiniz.
        </p>
      </div>

      {profile?.role === "admin" && (
        <div className="card" style={{ padding: "16px 20px", marginBottom: 22, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div>
            <div style={{ fontSize: 12.5, color: "var(--muted)", fontWeight: 600 }}>Ekip Davetiye Kodu</div>
            <div style={{ fontFamily: "monospace", fontSize: 18, fontWeight: 700, marginTop: 2 }}>{company?.inviteCode}</div>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => navigator.clipboard.writeText(company?.inviteCode || "")}
          >
            Kodu Kopyala
          </button>
        </div>
      )}

      <div className="grid-4" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 22 }}>
        <StatCard label="Bu Hafta Yeni Görev" value={newTasksThisWeek} icon="📋" />
        <StatCard label="Bu Hafta Tamamlanan" value={doneTasksThisWeek} icon="✅" />
        <StatCard label="Bekleyen Onaylar" value={pendingApprovals} icon="⏳" />
        <StatCard label="Aktif Kararlar" value={activeDecisions} icon="⚖️" />
      </div>

      <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginBottom: 18 }}>
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, marginBottom: 10 }}>📋 Görev Durumu Dağılımı</h3>
          {hasTaskData ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={taskStatusData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={2}>
                  {taskStatusData.map((d) => (
                    <Cell key={d.key} fill={CHART_COLORS[d.key]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <Empty text="Henüz görev verisi yok." />
          )}
          <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 4, fontSize: 12 }}>
            {taskStatusData.map((d) => (
              <span key={d.key} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: CHART_COLORS[d.key] }} /> {d.name} ({d.value})
              </span>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, marginBottom: 10 }}>🎯 OKR İlerlemesi</h3>
          {okrChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={okrChartData} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => `%${v}`} />
                <Bar dataKey="ilerleme" fill="#5B5BF6" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <Empty text="Henüz OKR tanımlanmadı." />
          )}
        </div>
      </div>

      <div className="grid-2-wide" style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 18 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <Panel title="📢 Son Duyurular">
            {announcements.length === 0 && <Empty text="Henüz duyuru yok." />}
            {announcements.slice(0, 5).map((a) => (
              <Row key={a.id} title={a.title} sub={a.body?.slice(0, 90)} tag={timeAgo(a.createdAt)} />
            ))}
          </Panel>

          <Panel title="🕒 Son Aktiviteler">
            {activity.length === 0 && <Empty text="Henüz aktivite yok." />}
            {activity.map((a, i) => (
              <Row key={i} title={a.text} tag={timeAgo(a.ts)} />
            ))}
          </Panel>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <Panel title="📅 Bugünkü Toplantılar">
            {todaysMeetings.length === 0 && <Empty text="Bugün planlı toplantı yok." />}
            {todaysMeetings.map((m) => (
              <Row key={m.id} title={m.title} sub={m.time} tag="Bugün" />
            ))}
          </Panel>

          <Panel title="🌴 Bugün İzinli">
            {onLeaveToday.length === 0 && <Empty text="Bugün izinli çalışan yok." />}
            {onLeaveToday.map((l) => (
              <Row key={l.id} title={l.employeeName} sub={l.type} />
            ))}
          </Panel>

          <Panel title="🎂 Bugün Doğum Günü">
            {birthdaysToday.length === 0 && <Empty text="Bugün doğum günü olan yok." />}
            {birthdaysToday.map((m) => (
              <Row key={m.uid} title={m.name} sub="🎉 Kutlamayı unutmayın!" />
            ))}
          </Panel>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <div className="card" style={{ padding: "16px 18px" }}>
      <div style={{ fontSize: 12.5, color: "var(--muted)", fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
        <span>{icon}</span> {label}
      </div>
      <div style={{ fontFamily: "Sora, sans-serif", fontSize: 26, fontWeight: 800, marginTop: 6 }}>{value}</div>
    </div>
  );
}

function Panel({ title, children }) {
  return (
    <div className="card" style={{ padding: 20 }}>
      <h3 style={{ fontSize: 15, marginBottom: 14 }}>{title}</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>{children}</div>
    </div>
  );
}

function Row({ title, sub, tag }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, padding: "9px 0", borderBottom: "1px solid var(--line)" }}>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 13.8, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</div>
        {sub && <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 2 }}>{sub}</div>}
      </div>
      {tag && <span style={{ fontSize: 11.5, color: "var(--muted-dark)", whiteSpace: "nowrap" }}>{tag}</span>}
    </div>
  );
}

function Empty({ text }) {
  return <p style={{ fontSize: 13, color: "var(--muted)", padding: "6px 0" }}>{text}</p>;
}
