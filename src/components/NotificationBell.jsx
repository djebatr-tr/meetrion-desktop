import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "../lib/useNotifications.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./NotificationBell.css";

function timeAgo(ts) {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return "az önce";
  if (diff < 3600) return `${Math.floor(diff / 60)} dk önce`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} sa önce`;
  return `${Math.floor(diff / 86400)} gün önce`;
}

export default function NotificationBell() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const { profile } = useAuth();
  const uid = profile?.uid;
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const boxRef = useRef(null);

  useEffect(() => {
    function onClickOutside(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  async function handleClick(n) {
    await markRead(n.id);
    setOpen(false);
    if (n.link) navigate(n.link);
  }

  return (
    <div className="notif-wrap" ref={boxRef}>
      <button className="notif-bell" onClick={() => setOpen((o) => !o)} aria-label="Bildirimler">
        🔔
        {unreadCount > 0 && <span className="notif-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>}
      </button>
      {open && (
        <div className="notif-dropdown">
          <div className="notif-head">
            <strong>Bildirimler</strong>
            {unreadCount > 0 && (
              <button className="notif-markall" onClick={markAllRead}>
                Tümünü okundu işaretle
              </button>
            )}
          </div>
          <div className="notif-list scrollbar-thin">
            {notifications.length === 0 && <div className="notif-empty">Henüz bildirim yok.</div>}
            {notifications.slice(0, 30).map((n) => {
              const isUnread = !(n.readBy && n.readBy[uid]);
              return (
                <div
                  key={n.id}
                  className={`notif-item ${isUnread ? "unread" : ""}`}
                  onClick={() => handleClick(n)}
                >
                  <div className="notif-title">{isUnread && <span className="notif-dot" />}{n.title}</div>
                  {n.body && <div className="notif-body">{n.body}</div>}
                  <div className="notif-time">{timeAgo(n.createdAt)}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
