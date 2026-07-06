import { useEffect, useState, useCallback } from "react";
import { ref, push, set, onValue, update } from "firebase/database";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext.jsx";

/** İki kullanıcı arasında her zaman aynı, tahmin edilebilir DM oda id'si üretir. */
export function dmThreadId(uidA, uidB) {
  return [uidA, uidB].sort().join("__");
}

/**
 * Şirketin tüm üyelerinin görebildiği, tek bir toplu sohbet.
 * companies/{companyId}/groupChat altında tutulur (mevcut şirket-izolasyon
 * kuralları zaten bu yolu korur — bkz. database.rules.json "companies").
 */
export function useGroupChat() {
  const { company, profile } = useAuth();
  const [messages, setMessages] = useState([]);
  const companyId = company?.id;

  useEffect(() => {
    if (!companyId) {
      setMessages([]);
      return;
    }
    const r = ref(db, `companies/${companyId}/groupChat`);
    const unsub = onValue(r, (snap) => {
      const all = snap.val() || {};
      setMessages(Object.values(all).sort((a, b) => a.ts - b.ts));
    });
    return () => unsub();
  }, [companyId]);

  const sendMessage = useCallback(
    async (text) => {
      if (!companyId || !text.trim()) return;
      const r = ref(db, `companies/${companyId}/groupChat`);
      const newRef = push(r);
      await set(newRef, {
        id: newRef.key,
        senderUid: profile?.uid,
        senderName: profile?.name,
        text: text.trim(),
        ts: Date.now(),
      });
    },
    [companyId, profile]
  );

  return { messages, sendMessage };
}

/**
 * İki kullanıcı arasındaki özel (1-1) sohbet.
 * dms/{threadId} altında tutulur; sadece "participants" içinde ismi geçen
 * iki kişi okuyup yazabilir (bkz. database.rules.json "dms").
 */
export function useDirectMessages(otherUid) {
  const { profile } = useAuth();
  const myUid = profile?.uid;
  const threadId = myUid && otherUid ? dmThreadId(myUid, otherUid) : null;
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    if (!threadId) {
      setMessages([]);
      return;
    }
    const r = ref(db, `dms/${threadId}/messages`);
    const unsub = onValue(r, (snap) => {
      const all = snap.val() || {};
      setMessages(Object.values(all).sort((a, b) => a.ts - b.ts));
    });
    return () => unsub();
  }, [threadId]);

  const sendMessage = useCallback(
    async (text, otherName) => {
      if (!threadId || !text.trim()) return;
      // Katılımcı bilgisini her mesajda tazelemek zararsız ve ilk mesajda
      // "participants" alanının oluşmasını garanti eder (bkz. .write kuralı).
      await update(ref(db, `dms/${threadId}`), {
        participants: { [myUid]: true, [otherUid]: true },
      });
      const msgRef = push(ref(db, `dms/${threadId}/messages`));
      await set(msgRef, {
        id: msgRef.key,
        senderUid: myUid,
        senderName: profile?.name,
        text: text.trim(),
        ts: Date.now(),
      });
    },
    [threadId, myUid, otherUid, profile]
  );

  return { messages, sendMessage, threadId };
}
