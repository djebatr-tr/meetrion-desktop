import { useEffect, useState, useCallback } from "react";
import { ref, onValue, push, set, query, limitToLast } from "firebase/database";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * "Kim ne zaman ne değiştirdi" akışı (audit log). Realtime DB'ye ekstra kayıt
 * yazmaktan başka bir maliyeti yoktur. Son 300 kayıt dinlenir (performans için).
 */
export function useActivityLog() {
  const { company, profile } = useAuth();
  const companyId = company?.id;
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    if (!companyId) return;
    const r = query(ref(db, `companies/${companyId}/activityLog`), limitToLast(300));
    const unsub = onValue(r, (snap) => {
      const val = snap.val() || {};
      setLogs(Object.values(val).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });
    return () => unsub();
  }, [companyId]);

  const logActivity = useCallback(
    async ({ module, action, target = "" }) => {
      if (!companyId || !profile) return;
      const r = ref(db, `companies/${companyId}/activityLog`);
      const newRef = push(r);
      await set(newRef, {
        id: newRef.key,
        module,
        action,
        target,
        userName: profile.name || profile.email || "Bilinmeyen",
        userUid: profile.uid || null,
        createdAt: Date.now(),
      });
    },
    [companyId, profile]
  );

  return { logs, logActivity };
}

/**
 * Component dışında (örn. başka bir yardımcı fonksiyon içinde) log yazmak için
 * bağımsız kullanılabilecek fonksiyon.
 */
export async function logActivity(companyId, { module, action, target = "", userName = "Bilinmeyen", userUid = null }) {
  if (!companyId) return;
  const r = ref(db, `companies/${companyId}/activityLog`);
  const newRef = push(r);
  await set(newRef, { id: newRef.key, module, action, target, userName, userUid, createdAt: Date.now() });
}
