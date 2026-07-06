import { useEffect, useState, useCallback } from "react";
import { ref, onValue, push, set, remove } from "firebase/database";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Herhangi bir modüldeki bir öğeye (görev, karar, wiki sayfası vb.) yorum
 * eklemek için genel amaçlı hook. Veriler
 * companies/{companyId}/comments/{module}/{itemId}/{commentId} altında tutulur.
 */
export function useComments(module, itemId) {
  const { company, profile } = useAuth();
  const companyId = company?.id;
  const [raw, setRaw] = useState({});

  useEffect(() => {
    if (!companyId || !itemId) return;
    const r = ref(db, `companies/${companyId}/comments/${module}/${itemId}`);
    const unsub = onValue(r, (snap) => setRaw(snap.val() || {}));
    return () => unsub();
  }, [companyId, module, itemId]);

  const comments = Object.values(raw).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));

  const addComment = useCallback(
    async (text) => {
      if (!companyId || !itemId || !text.trim()) return;
      const r = ref(db, `companies/${companyId}/comments/${module}/${itemId}`);
      const newRef = push(r);
      await set(newRef, {
        id: newRef.key,
        text: text.trim(),
        authorName: profile?.name || profile?.email || "Bilinmeyen",
        authorUid: profile?.uid || null,
        createdAt: Date.now(),
      });
      return newRef.key;
    },
    [companyId, module, itemId, profile]
  );

  const removeComment = useCallback(
    async (commentId) => {
      if (!companyId || !itemId) return;
      await remove(ref(db, `companies/${companyId}/comments/${module}/${itemId}/${commentId}`));
    },
    [companyId, module, itemId]
  );

  return { comments, addComment, removeComment };
}
