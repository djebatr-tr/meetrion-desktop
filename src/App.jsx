import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";

import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import LicenseGate from "./pages/LicenseGate.jsx";
import SuperAdmin from "./pages/SuperAdmin.jsx";
import AppLayout from "./components/AppLayout.jsx";

import Dashboard from "./pages/Dashboard.jsx";
import Meetings from "./pages/Meetings.jsx";
import Messages from "./pages/Messages.jsx";
import Tasks from "./pages/Tasks.jsx";
import Organization from "./pages/Organization.jsx";
import Team from "./pages/Team.jsx";
import Wiki from "./pages/Wiki.jsx";
import Files from "./pages/Files.jsx";
import Announcements from "./pages/Announcements.jsx";
import Leave from "./pages/Leave.jsx";
import Expenses from "./pages/Expenses.jsx";
import OKR from "./pages/OKR.jsx";
import Decisions from "./pages/Decisions.jsx";
import ActivityLog from "./pages/ActivityLog.jsx";
import Settings from "./pages/Settings.jsx";

function FullScreenLoader() {
  return (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#8A93A8", fontFamily: "Manrope, sans-serif" }}>
      Yükleniyor…
    </div>
  );
}

function RequireAuth({ children }) {
  const { firebaseUser, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (!firebaseUser) return <Navigate to="/giris" replace />;
  return children;
}

function RequireSuperAdmin({ children }) {
  const { firebaseUser, isSuperAdmin, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (!firebaseUser) return <Navigate to="/giris" replace />;
  if (!isSuperAdmin) return <Navigate to="/" replace />;
  return children;
}

function RequireCompanyAccess({ children }) {
  const { firebaseUser, profile, company, isSuperAdmin, loading, getAccessStatus } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (!firebaseUser) return <Navigate to="/giris" replace />;
  if (isSuperAdmin) return <Navigate to="/superadmin" replace />;
  if (!profile || !company) return <FullScreenLoader />;

  const status = getAccessStatus();
  if (status === "trial_expired" || status === "license_expired") {
    return <Navigate to="/lisans" replace />;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/giris" element={<Login />} />
      <Route path="/kayit" element={<Register />} />

      <Route
        path="/lisans"
        element={
          <RequireAuth>
            <LicenseGate />
          </RequireAuth>
        }
      />

      <Route
        path="/superadmin"
        element={
          <RequireSuperAdmin>
            <SuperAdmin />
          </RequireSuperAdmin>
        }
      />

      <Route
        path="/app"
        element={
          <RequireCompanyAccess>
            <AppLayout />
          </RequireCompanyAccess>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="toplantilar" element={<Meetings />} />
        <Route path="mesajlar" element={<Messages />} />
        <Route path="kararlar" element={<Decisions />} />
        <Route path="gorevler" element={<Tasks />} />
        <Route path="organizasyon" element={<Organization />} />
        <Route path="ekip" element={<Team />} />
        <Route path="wiki" element={<Wiki />} />
        <Route path="dosyalar" element={<Files />} />
        <Route path="duyurular" element={<Announcements />} />
        <Route path="izinler" element={<Leave />} />
        <Route path="masraflar" element={<Expenses />} />
        <Route path="okr" element={<OKR />} />
        <Route path="aktivite" element={<ActivityLog />} />
        <Route path="ayarlar" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
