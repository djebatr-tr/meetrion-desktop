import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCompanyMembers } from "../lib/useCompanyData.js";
import { useComments } from "../lib/useComments.js";
import { notifyMentions } from "../lib/useNotifications.js";
import "./Comments.css";

function timeFmt(ts) {
  return new Date(ts).toLocaleString("tr-TR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function renderWithMentions(text, memberNames) {
  if (!memberNames.length) return text;
  const escaped = memberNames.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp(`@(${escaped.join("|")})`, "g");
  const parts = [];
  let lastIndex = 0;
  let match;
  while ((match = pattern.exec(text))) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    parts.push(
      <span key={match.index} className="mention-tag">@{match[1]}</span>
    );
    lastIndex = match.index + match[0].length;
  }
  parts.push(text.slice(lastIndex));
  return parts;
}

/**
 * Herhangi bir sayfaya gömülebilen yorum + @etiketleme bileşeni.
 * module: "tasks" | "decisions" | "wiki" gibi bir anahtar
 * itemId: ilgili kaydın id'si
 * notifyTitle / notifyLink: @etiketlenen kişiye giden bildirimde kullanılır
 */
export default function Comments({ module, itemId, notifyTitle, notifyLink }) {
  const { profile, company } = useAuth();
  const { comments, addComment, removeComment } = useComments(module, itemId);
  const members = useCompanyMembers();
  const [text, setText] = useState("");
  const [showMentionList, setShowMentionList] = useState(false);
  const memberNames = members.map((m) => m.name).filter(Boolean);

  async function handleSubmit(e) {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    await addComment(value);
    await notifyMentions(company?.id, value, members, profile?.uid, {
      title: notifyTitle || "Bir yorumda etiketlendiniz",
      link: notifyLink,
    });
    setText("");
    setShowMentionList(false);
  }

  function insertMention(name) {
    setText((t) => `${t.replace(/@$/, "")}@${name} `);
    setShowMentionList(false);
  }

  return (
    <div className="comments-block">
      <div className="comments-list scrollbar-thin">
        {comments.length === 0 && <p className="comments-empty">Henüz yorum yok. İlk yorumu sen yaz.</p>}
        {comments.map((c) => (
          <div key={c.id} className="comment-item">
            <div className="comment-head">
              <strong>{c.authorName}</strong>
              <span>{timeFmt(c.createdAt)}</span>
              {(c.authorUid === profile?.uid || profile?.role === "admin") && (
                <button className="comment-del" onClick={() => removeComment(c.id)} title="Yorumu sil">✕</button>
              )}
            </div>
            <div className="comment-text">{renderWithMentions(c.text, memberNames)}</div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="comment-form">
        <div style={{ position: "relative", flex: 1 }}>
          <input
            className="input"
            placeholder="Yorum yaz... @isim ile birini etiketleyebilirsin"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setShowMentionList(e.target.value.endsWith("@"));
            }}
          />
          {showMentionList && members.length > 0 && (
            <div className="mention-suggest">
              {members.map((m) => (
                <div key={m.uid} className="mention-suggest-item" onClick={() => insertMention(m.name)}>
                  {m.name}
                </div>
              ))}
            </div>
          )}
        </div>
        <button className="btn btn-accent btn-sm" type="submit">Gönder</button>
      </form>
    </div>
  );
}
