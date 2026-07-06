import { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCompanyMembers } from "../lib/useCompanyData.js";
import { useGroupChat, useDirectMessages } from "../lib/useChat.js";

function timeFmt(ts) {
  return new Date(ts).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
}

function ChatThread({ messages, myUid, onSend, placeholder }) {
  const [text, setText] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text);
    setText("");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div className="scrollbar-thin" style={{ flex: 1, overflowY: "auto", padding: "6px 4px", display: "flex", flexDirection: "column", gap: 10 }}>
        {messages.length === 0 && (
          <p style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", marginTop: 30 }}>
            Henüz mesaj yok. İlk mesajı sen gönder 👋
          </p>
        )}
        {messages.map((m) => {
          const mine = m.senderUid === myUid;
          return (
            <div key={m.id} style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start" }}>
              <div
                style={{
                  maxWidth: "72%",
                  padding: "8px 12px",
                  borderRadius: 12,
                  background: mine ? "var(--accent)" : "#F1F1EC",
                  color: mine ? "white" : "inherit",
                }}
              >
                {!mine && <div style={{ fontSize: 11.5, fontWeight: 700, marginBottom: 3, opacity: 0.7 }}>{m.senderName}</div>}
                <div style={{ fontSize: 14, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{m.text}</div>
                <div style={{ fontSize: 10.5, marginTop: 4, opacity: 0.65, textAlign: "right" }}>{timeFmt(m.ts)}</div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={handleSubmit} style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <input
          className="input"
          style={{ flex: 1 }}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
        />
        <button className="btn btn-primary btn-sm" type="submit">Gönder</button>
      </form>
    </div>
  );
}

function GroupChatPanel() {
  const { profile } = useAuth();
  const { messages, sendMessage } = useGroupChat();
  return (
    <ChatThread
      messages={messages}
      myUid={profile?.uid}
      onSend={(text) => sendMessage(text)}
      placeholder="Tüm ekibe mesaj yaz..."
    />
  );
}

function DirectChatPanel({ otherMember }) {
  const { profile } = useAuth();
  const { messages, sendMessage } = useDirectMessages(otherMember.uid);
  return (
    <ChatThread
      messages={messages}
      myUid={profile?.uid}
      onSend={(text) => sendMessage(text, otherMember.name)}
      placeholder={`${otherMember.name} kişisine yaz...`}
    />
  );
}

function useIsMobile(breakpoint = 800) {
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth <= breakpoint : false
  );
  useEffect(() => {
    function onResize() {
      setIsMobile(window.innerWidth <= breakpoint);
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [breakpoint]);
  return isMobile;
}

export default function Messages() {
  const { profile } = useAuth();
  const members = useCompanyMembers();
  const others = members.filter((m) => m.uid !== profile?.uid);
  const [selected, setSelected] = useState("group"); // "group" | uid
  const isMobile = useIsMobile();
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const selectedMember = selected !== "group" ? others.find((m) => m.uid === selected) : null;
  const showList = !isMobile || !mobileShowChat;
  const showChat = !isMobile || mobileShowChat;

  function selectThread(id) {
    setSelected(id);
    if (isMobile) setMobileShowChat(true);
  }

  return (
    <div className="page-pad" style={{ maxWidth: 1100 }}>
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ fontSize: 22 }}>💬 Mesajlar</h1>
        <p style={{ color: "var(--muted)", marginTop: 4, fontSize: 14 }}>Ekip geneli toplu sohbet veya kişiye özel birebir mesajlaşma.</p>
      </div>

      <div className="card grid-sidebar-260" style={{ padding: 0, overflow: "hidden", display: "grid", gridTemplateColumns: "260px 1fr", height: isMobile ? "72vh" : 620 }}>
        {showList && (
        <div className="scrollbar-thin" style={{ borderRight: isMobile ? "none" : "1px solid var(--line)", overflowY: "auto", padding: 10 }}>
          <div
            onClick={() => selectThread("group")}
            style={{
              padding: "10px 12px",
              borderRadius: 9,
              cursor: "pointer",
              marginBottom: 8,
              background: selected === "group" ? "rgba(91,91,246,0.09)" : "transparent",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span style={{ fontSize: 16 }}>🌐</span>
            <div>
              <div style={{ fontSize: 13.8, fontWeight: 700 }}>Genel Sohbet</div>
              <div style={{ fontSize: 11.5, color: "var(--muted)" }}>Tüm ekip</div>
            </div>
          </div>

          <div style={{ fontSize: 11, color: "var(--muted)", fontWeight: 700, letterSpacing: 0.04, padding: "10px 8px 6px" }}>
            BİREBİR MESAJLAR
          </div>
          {others.length === 0 && (
            <p style={{ fontSize: 12.5, color: "var(--muted)", padding: "0 8px" }}>Ekipte başka üye yok.</p>
          )}
          {others.map((m) => (
            <div
              key={m.uid}
              onClick={() => selectThread(m.uid)}
              style={{
                padding: "10px 12px",
                borderRadius: 9,
                cursor: "pointer",
                marginBottom: 3,
                background: selected === m.uid ? "rgba(91,91,246,0.09)" : "transparent",
              }}
            >
              <div style={{ fontSize: 13.8, fontWeight: 600 }}>{m.name}</div>
              <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{m.email}</div>
            </div>
          ))}
        </div>
        )}

        {showChat && (
        <div style={{ padding: 16, display: "flex", flexDirection: "column", minHeight: 0 }}>
          {isMobile && (
            <button
              className="btn btn-ghost btn-sm"
              style={{ alignSelf: "flex-start", marginBottom: 10 }}
              onClick={() => setMobileShowChat(false)}
            >
              ← Sohbetler
            </button>
          )}
          {selected === "group" ? (
            <GroupChatPanel />
          ) : selectedMember ? (
            <DirectChatPanel key={selectedMember.uid} otherMember={selectedMember} />
          ) : (
            <p style={{ color: "var(--muted)", margin: "auto" }}>Bir sohbet seçin.</p>
          )}
        </div>
        )}
      </div>
    </div>
  );
}
