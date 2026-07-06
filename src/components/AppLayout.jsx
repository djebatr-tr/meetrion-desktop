import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Topbar from "./Topbar.jsx";
import "./AppLayout.css";

const NAV = [
  { to: "/app", end: true, ico: "🏠", label: "Panel" },
  { to: "/app/toplantilar", ico: "📅", label: "Toplantılar" },
  { to: "/app/mesajlar", ico: "💬", label: "Mesajlar" },
  { to: "/app/kararlar", ico: "⚖️", label: "Kararlar" },
  { to: "/app/gorevler", ico: "📋", label: "Görevler" },
  { to: "/app/organizasyon", ico: "🌐", label: "Organizasyon" },
  { to: "/app/ekip", ico: "👥", label: "Ekip & Roller" },
  { to: "/app/wiki", ico: "📖", label: "Wiki" },
  { to: "/app/dosyalar", ico: "📁", label: "Dosyalar" },
  { to: "/app/duyurular", ico: "📢", label: "Duyurular" },
  { to: "/app/izinler", ico: "🌴", label: "İzinler" },
  { to: "/app/masraflar", ico: "💳", label: "Masraflar" },
  { to: "/app/okr", ico: "🎯", label: "OKR" },
  { to: "/app/aktivite", ico: "🕘", label: "Aktivite Geçmişi" },
  { to: "/app/ayarlar", ico: "⚙️", label: "Ayarlar" },
];

const ROLE_LABEL = { admin: "Admin", employee: "Çalışan", teamlead: "Takım Lideri" };

export default function AppLayout() {
  const { profile, company, logout, getAccessStatus } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const status = getAccessStatus();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Sayfa değiştiğinde mobil menüyü otomatik kapat
  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="shell">
      {mobileNavOpen && <div className="sidebar-backdrop" onClick={() => setMobileNavOpen(false)} />}

      <aside className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-logo">
          <span className="dot" /> Meetrion
          <button
            className="sidebar-close-btn"
            aria-label="Menüyü kapat"
            onClick={() => setMobileNavOpen(false)}
          >
            ✕
          </button>
        </div>
        <div className="sidebar-company">
          <div style={{ fontWeight: 700, color: "white", marginBottom: 3 }}>{company?.name}</div>
          {status === "trial" && <span className="badge badge-blue">Deneme sürümü</span>}
          {status === "active" && <span className="badge badge-green">Lisanslı</span>}
        </div>
        <nav className="sidebar-nav scrollbar-thin">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
            >
              <span>{item.ico}</span> {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div style={{ fontSize: 12.5, color: "#9299AD", marginBottom: 8 }}>
            {profile?.name} · {ROLE_LABEL[profile?.role] || profile?.role}
          </div>
          <button className="btn btn-ghost btn-sm btn-block" style={{ color: "white", borderColor: "rgba(255,255,255,0.22)" }} onClick={handleLogout}>
            Çıkış Yap
          </button>
        </div>
      </aside>

      <div className="main-content">
        <Topbar onMenuClick={() => setMobileNavOpen(true)} />
        <Outlet />
      </div>
    </div>
  );
}
