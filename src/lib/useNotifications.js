import { useEffect, useState, useCallback } from "react";
import { ref, onValue, push, set, update } from "firebase/database";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Şirket içi bildirim sistemi. Realtime Database üzerinde çalışır, ekstra
 * maliyet gerektirmez. Bildirimler companies/{companyId}/notifications altında
 * tutulur; her bildirimin toUid alanı ya belirli bir kullanıcının uid'si ya da
 * "all" (herkese açık, örn. oylamaya açılan bir karar) olabilir.
 */
export function useNotifications() {
  const { company, profile } = useAuth();
  const companyId = company?.id;
  const uid = profile?.uid;
  const [all, setAll] = useState({});

  useEffect(() => {
    if (!companyId) return;
    const r = ref(db, `companies/${companyId}/notifications`);
    const unsub = onValue(r, (snap) => setAll(snap.val() || {}));
    return () => unsub();
  }, [companyId]);

  const notifications = Object.values(all)
    .filter((n) => n.toUid === uid || n.toUid === "all")
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  const unreadCount = notifications.filter((n) => !(n.readBy && n.readBy[uid])).length;

  const markRead = useCallback(
    async (id) => {
      if (!companyId || !uid) return;
      await update(ref(db, `companies/${companyId}/notifications/${id}/readBy`), { [uid]: true });
    },
    [companyId, uid]
  );

  const markAllRead = useCallback(async () => {
    if (!companyId || !uid) return;
    await Promise.all(
      notifications
        .filter((n) => !(n.readBy && n.readBy[uid]))
        .map((n) => update(ref(db, `companies/${companyId}/notifications/${n.id}/readBy`), { [uid]: true }))
    );
  }, [companyId, uid, notifications]);

  return { notifications, unreadCount, markRead, markAllRead };
}

/**
 * Bildirim oluşturmak için bağımsız kullanılabilecek yardımcı fonksiyon.
 * toUid: belirli bir kullanıcının uid'si, ya da "all" (şirketteki herkes).
 */
export async function createNotification(companyId, { toUid, title, body = "", link = "/app" }) {
  if (!companyId || !toUid) return;
  const r = ref(db, `companies/${companyId}/notifications`);
  const newRef = push(r);
  await set(newRef, { id: newRef.key, toUid, title, body, link, readBy: {}, createdAt: Date.now() });
  return newRef.key;
}

/**
 * Bir yorum/metin içinde geçen "@İsim Soyisim" etiketlerini şirket üyeleriyle
 * eşleştirip ilgili kişilere bildirim gönderir. Kendine yazılan etiketler
 * ve kendisi hariç tutulur.
 */
export async function notifyMentions(companyId, text, members, excludeUid, { title, link = "/app" }) {
  if (!companyId || !text) return;
  const mentioned = (members || []).filter(
    (m) => m.uid && m.uid !== excludeUid && m.name && text.includes(`@${m.name}`)
  );
  await Promise.all(
    mentioned.map((m) =>
      createNotification(companyId, {
        toUid: m.uid,
        title: title || "Bir yorumda etiketlendiniz",
        body: text.length > 140 ? `${text.slice(0, 140)}…` : text,
        link,
      })
    )
  );
}
