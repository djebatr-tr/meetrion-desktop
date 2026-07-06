import { useEffect, useState, useCallback } from "react";
import { ref, onValue, push, set, update, remove } from "firebase/database";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Bir şirketin belirli bir alt koleksiyonunu (örn. "announcements") gerçek zamanlı
 * dinler ve CRUD fonksiyonları döner. Her şirketin verisi companies/{companyId}/{collection}
 * altında izole şekilde tutulur.
 */
export function useCompanyData(collection) {
  const { company } = useAuth();
  const companyId = company?.id;
  const [items, setItems] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!companyId) return;
    const r = ref(db, `companies/${companyId}/${collection}`);
    const unsub = onValue(r, (snap) => {
      setItems(snap.val() || {});
      setLoading(false);
    });
    return () => unsub();
  }, [companyId, collection]);

  const addItem = useCallback(
    async (data) => {
      const r = ref(db, `companies/${companyId}/${collection}`);
      const newRef = push(r);
      await set(newRef, { ...data, id: newRef.key, createdAt: Date.now() });
      return newRef.key;
    },
    [companyId, collection]
  );

  const updateItem = useCallback(
    async (id, data) => {
      await update(ref(db, `companies/${companyId}/${collection}/${id}`), data);
    },
    [companyId, collection]
  );

  const removeItem = useCallback(
    async (id) => {
      await remove(ref(db, `companies/${companyId}/${collection}/${id}`));
    },
    [companyId, collection]
  );

  const list = Object.values(items).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  return { items: list, rawItems: items, loading, addItem, updateItem, removeItem, companyId };
}

/**
 * Şirketin tüm üyelerini gerçek zamanlı dinler.
 * Not: companies/{companyId}/members altındaki izole aynadan (mirror) okunur;
 * böylece bir çalışan başka şirketlerin kullanıcı verisine erişemez
 * (bkz. database.rules.json — "users" düğümünün artık genel okuma izni yoktur).
 */
export function useCompanyMembers() {
  const { company } = useAuth();
  const [members, setMembers] = useState([]);

  useEffect(() => {
    if (!company?.id) {
      setMembers([]);
      return;
    }
    const r = ref(db, `companies/${company.id}/members`);
    const unsub = onValue(r, (snap) => {
      const all = snap.val() || {};
      setMembers(Object.values(all));
    });
    return () => unsub();
  }, [company?.id]);

  return members;
}
