import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ref, get } from "firebase/database";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext.jsx";
import "./GlobalSearch.css";

// Aranacak modüller: Realtime DB yolu, sonuç için ikon, başlık alanı ve gidilecek link
const SEARCHABLE = [
  { collection: "tasks", icon: "📋", label: "Görev", titleField: "title", link: "/app/gorevler" },
  { collection: "wiki", icon: "📖", label: "Wiki", titleField: "title", link: "/app/wiki" },
  { collection: "announcements", icon: "📢", label: "Duyuru", titleField: "title", link: "/app/duyurular" },
  { collection: "files", icon: "📁", label: "Dosya", titleField: "name", link: "/app/dosyalar" },
  { collection: "decisions", icon: "⚖️", label: "Karar", titleField: "title", link: "/app/kararlar" },
  { collection: "okrs", icon: "🎯", label: "OKR", titleField: "title", link: "/app/okr" },
  { collection: "meetings", icon: "📅", label: "Toplantı", titleField: "title", link: "/app/toplantilar" },
];

export default function GlobalSearch() {
  const { company } = useAuth();
  const companyId = company?.id;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState([]); // önceden yüklenmiş arama havuzu
  const [loaded, setLoaded] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const loadIndex = useCallback(async () => {
    if (!companyId || loaded) return;
    const results = [];
    await Promise.all(
      SEARCHABLE.map(async (cfg) => {
        try {
          const snap = await get(ref(db, `companies/${companyId}/${cfg.collection}`));
          const val = snap.val() || {};
          Object.values(val).forEach((item) => {
            const title = item[cfg.titleField];
            if (title) {
              results.push({
                id: item.id,
                title,
                subtitle: cfg.label,
                icon: cfg.icon,
                link: cfg.link,
              });
            }
          });
        } catch {
          // erişim izni yoksa modülü sessizce atla
        }
      })
    );
    setIndex(results);
    setLoaded(true);
  }, [companyId, loaded]);

  const openSearch = useCallback(() => {
    setOpen(true);
    loadIndex();
    setTimeout(() => inputRef.current?.focus(), 30);
  }, [loadIndex]);

  useEffect(() => {
    function onKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
      }
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [openSearch]);

  const filtered = query.trim()
    ? index.filter((r) => r.title.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 20)
    : [];

  function handleSelect(r) {
    setOpen(false);
    setQuery("");
    navigate(r.link);
  }

  return (
    <>
      <button className="gsearch-trigger" onClick={openSearch}>
        <span>🔍</span>
        <span className="gsearch-trigger-text">Ara...</span>
        <span className="gsearch-kbd">Ctrl+K</span>
      </button>

      {open && (
        <div className="gsearch-overlay" onClick={() => setOpen(false)}>
          <div className="gsearch-box" onClick={(e) => e.stopPropagation()}>
            <input
              ref={inputRef}
              className="gsearch-input"
              placeholder="Görev, wiki, duyuru, dosya, karar, OKR, toplantı ara..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="gsearch-results scrollbar-thin">
              {!loaded && <div className="gsearch-empty">Yükleniyor…</div>}
              {loaded && query.trim() && filtered.length === 0 && (
                <div className="gsearch-empty">"{query}" için sonuç bulunamadı.</div>
              )}
              {!query.trim() && loaded && <div className="gsearch-empty">Aramaya başlamak için yazın.</div>}
              {filtered.map((r, i) => (
                <div key={`${r.subtitle}-${r.id}-${i}`} className="gsearch-item" onClick={() => handleSelect(r)}>
                  <span className="gsearch-icon">{r.icon}</span>
                  <div>
                    <div className="gsearch-item-title">{r.title}</div>
                    <div className="gsearch-item-sub">{r.subtitle}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
