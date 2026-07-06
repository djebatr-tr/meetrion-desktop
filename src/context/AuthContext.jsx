import { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  updatePassword,
} from "firebase/auth";
import { ref, get, set, update, serverTimestamp } from "firebase/database";
import { auth, db, SUPER_ADMIN_EMAIL, TRIAL_DAYS } from "../firebase";
import { generateInviteCode } from "../lib/ids";

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [profile, setProfile] = useState(null); // users/{uid}
  const [company, setCompany] = useState(null); // companies/{companyId}
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadProfileAndCompany = useCallback(async (fbUser) => {
    if (!fbUser) {
      setProfile(null);
      setCompany(null);
      return;
    }

    const userSnap = await get(ref(db, `users/${fbUser.uid}`));

    if (!userSnap.exists()) {
      // Kayıt akışı sırasında profil zaten oluşturulmuş olmalı.
      // Beklenmedik durumda (örn. eski oturum) boş bırak.
      setProfile(null);
      setCompany(null);
      return;
    }

    const userProfile = userSnap.val();
    setProfile(userProfile);

    if (userProfile.role === "superadmin") {
      setCompany(null);
      return;
    }

    if (userProfile.companyId) {
      const companySnap = await get(ref(db, `companies/${userProfile.companyId}`));
      if (companySnap.exists()) {
        setCompany({ id: userProfile.companyId, ...companySnap.val() });
      }
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setLoading(true);
      setFirebaseUser(fbUser);
      try {
        await loadProfileAndCompany(fbUser);
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    });
    return unsub;
  }, [loadProfileAndCompany]);

  const refreshCompany = useCallback(async () => {
    if (profile?.companyId) {
      const companySnap = await get(ref(db, `companies/${profile.companyId}`));
      if (companySnap.exists()) {
        setCompany({ id: profile.companyId, ...companySnap.val() });
      }
    }
  }, [profile]);

  // ---- Süper admin kaydı / girişi ----
  async function registerSuperAdmin(name, email, password) {
    setError(null);
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    await set(ref(db, `users/${cred.user.uid}`), {
      uid: cred.user.uid,
      name,
      email,
      role: "superadmin",
      createdAt: Date.now(),
    });
    await loadProfileAndCompany(cred.user);
  }

  // ---- Yeni şirket kaydı (şirket sahibi / Admin) ----
  async function registerCompany({ companyName, name, email, password }) {
    setError(null);

    if (email.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
      return registerSuperAdmin(name, email, password);
    }

    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });

    const companyRef = ref(db, `companies/${cred.user.uid}_co`);
    const companyId = `${cred.user.uid}_co`;
    const now = Date.now();
    const trialEndsAt = now + TRIAL_DAYS * 24 * 60 * 60 * 1000;
    const inviteCode = generateInviteCode();

    await set(companyRef, {
      name: companyName,
      ownerUid: cred.user.uid,
      createdAt: now,
      trialEndsAt,
      licenseStatus: "trial", // trial | active | expired
      licenseKey: null,
      inviteCode,
    });

    // Davetiye kodu -> şirket eşlemesi (hızlı arama için)
    await set(ref(db, `inviteCodes/${inviteCode}`), { companyId });

    const ownerProfile = {
      uid: cred.user.uid,
      name,
      email,
      role: "admin",
      companyId,
      createdAt: now,
    };
    await set(ref(db, `users/${cred.user.uid}`), ownerProfile);
    // Şirket içi üye listesi diğer şirketlerden izole tutulur; bkz. database.rules.json
    await set(ref(db, `companies/${companyId}/members/${cred.user.uid}`), ownerProfile);

    await loadProfileAndCompany(cred.user);
    return companyId;
  }

  // ---- Davetiye koduyla çalışan kaydı ----
  async function registerEmployee({ inviteCode, name, email, password }) {
    setError(null);

    if (email.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
      return registerSuperAdmin(name, email, password);
    }

    const codeSnap = await get(ref(db, `inviteCodes/${inviteCode.trim().toUpperCase()}`));
    if (!codeSnap.exists()) {
      throw new Error("Davetiye kodu geçersiz. Şirketinizden doğru kodu aldığınızdan emin olun.");
    }
    const { companyId } = codeSnap.val();

    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });

    const employeeProfile = {
      uid: cred.user.uid,
      name,
      email,
      role: "employee",
      companyId,
      createdAt: Date.now(),
    };
    await set(ref(db, `users/${cred.user.uid}`), employeeProfile);
    // Şirket içi üye listesi diğer şirketlerden izole tutulur; bkz. database.rules.json
    await set(ref(db, `companies/${companyId}/members/${cred.user.uid}`), employeeProfile);

    await loadProfileAndCompany(cred.user);
    return companyId;
  }

  async function login(email, password) {
    setError(null);
    await signInWithEmailAndPassword(auth, email, password);
  }

  async function logout() {
    await signOut(auth);
  }

  // ---- Lisans anahtarı doğrulama (şirket admini tarafından girilir) ----
  async function redeemLicenseKey(key) {
    if (!company) throw new Error("Şirket bulunamadı.");
    const cleanKey = key.trim().toUpperCase();
    const licenseSnap = await get(ref(db, `licenses/${cleanKey}`));
    if (!licenseSnap.exists()) {
      throw new Error("Lisans anahtarı geçersiz.");
    }
    const license = licenseSnap.val();
    if (license.status === "used") {
      throw new Error("Bu lisans anahtarı daha önce kullanılmış.");
    }

    const durationDays = license.durationDays || 30;
    const now = Date.now();

    await update(ref(db, `companies/${company.id}`), {
      licenseStatus: "active",
      licenseKey: cleanKey,
      licenseActivatedAt: now,
      licenseExpiresAt: now + durationDays * 24 * 60 * 60 * 1000,
    });

    await update(ref(db, `licenses/${cleanKey}`), {
      status: "used",
      usedByCompanyId: company.id,
      usedAt: now,
    });

    await refreshCompany();
  }

  // Davetiye kodunu yenile (eski kod artık geçersiz olur; admin Ayarlar'dan tetikler)
  async function regenerateInviteCode() {
    if (!company) throw new Error("Şirket bulunamadı.");
    const oldCode = company.inviteCode;
    const newCode = generateInviteCode();
    await update(ref(db, `companies/${company.id}`), { inviteCode: newCode });
    await set(ref(db, `inviteCodes/${newCode}`), { companyId: company.id });
    if (oldCode) {
      await set(ref(db, `inviteCodes/${oldCode}`), null);
    }
    await refreshCompany();
    return newCode;
  }

  // Şirketin erişim durumu: trial aktif mi, süresi dolmuş mu, lisanslı mı?
  function getAccessStatus() {
    if (!company) return "unknown";
    const now = Date.now();

    if (company.licenseStatus === "active") {
      if (company.licenseExpiresAt && now > company.licenseExpiresAt) {
        return "license_expired";
      }
      return "active";
    }

    if (company.licenseStatus === "trial") {
      if (now > company.trialEndsAt) {
        return "trial_expired";
      }
      return "trial";
    }

    return "trial_expired";
  }

  // ---- Herkes için: kendi ad-soyadını güncelle ----
  async function updateOwnProfile({ name }) {
    if (!firebaseUser) throw new Error("Oturum bulunamadı.");
    const trimmed = (name || "").trim();
    if (!trimmed) throw new Error("İsim boş olamaz.");

    await updateProfile(firebaseUser, { displayName: trimmed });
    await update(ref(db, `users/${firebaseUser.uid}`), { name: trimmed });
    if (profile?.companyId) {
      await update(ref(db, `companies/${profile.companyId}/members/${firebaseUser.uid}`), { name: trimmed });
    }
    setProfile((p) => (p ? { ...p, name: trimmed } : p));
  }

  // ---- Herkes için: kendi şifresini değiştir ----
  async function changeOwnPassword(newPassword) {
    if (!firebaseUser) throw new Error("Oturum bulunamadı.");
    if (!newPassword || newPassword.length < 6) throw new Error("Şifre en az 6 karakter olmalı.");
    try {
      await updatePassword(firebaseUser, newPassword);
    } catch (err) {
      if (err.code === "auth/requires-recent-login") {
        throw new Error("Güvenlik nedeniyle şifre değiştirmeden önce tekrar giriş yapmanız gerekiyor. Lütfen çıkış yapıp yeniden giriş yapın.");
      }
      throw err;
    }
  }

  const value = {
    firebaseUser,
    profile,
    company,
    loading,
    error,
    isSuperAdmin: profile?.role === "superadmin",
    isAdmin: profile?.role === "admin",
    registerCompany,
    registerEmployee,
    registerSuperAdmin,
    login,
    logout,
    redeemLicenseKey,
    regenerateInviteCode,
    updateOwnProfile,
    changeOwnPassword,
    refreshCompany,
    getAccessStatus,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
