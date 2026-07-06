import GlobalSearch from "./GlobalSearch.jsx";
import NotificationBell from "./NotificationBell.jsx";

export default function Topbar({ onMenuClick }) {
  return (
    <div className="topbar">
      <button className="hamburger-btn" aria-label="Menüyü aç" onClick={onMenuClick}>
        ☰
      </button>
      <GlobalSearch />
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <NotificationBell />
      </div>
    </div>
  );
}
