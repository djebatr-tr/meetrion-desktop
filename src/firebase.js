import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

// Bu bilgiler kullanıcı tarafından sağlanmıştır (public/client-side config).
// Gerçek güvenlik Realtime Database Rules üzerinden sağlanır (bkz. database.rules.json).
const firebaseConfig = {
  apiKey: "AIzaSyAT10IgaoaOa0DQXlnmpgEpaop3v6H_CJU",
  authDomain: "meetrion-cf004.firebaseapp.com",
  databaseURL: "https://meetrion-cf004-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "meetrion-cf004",
  storageBucket: "meetrion-cf004.firebasestorage.app",
  messagingSenderId: "921573536156",
  appId: "1:921573536156:web:c8ce4ce3bcb724a4c55859",
  measurementId: "G-QHFWPHXSJS",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);

// Süper admin e-postası: bu e-posta ile kayıt olan/giriş yapan kişi otomatik
// olarak Süper Admin rolü alır ve tüm şirketleri yönetebilir.
export const SUPER_ADMIN_EMAIL = "djebatr@gmail.com";

// Deneme süresi (gün)
export const TRIAL_DAYS = 15;
