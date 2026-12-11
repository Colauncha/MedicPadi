import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router";
import { ADMIN_BASE } from "./config";
import AdminAuthProvider from "./auth/AdminAuthProvider";
import RequireAdmin from "./auth/RequireAdmin";
import AdminLayout from "./components/AdminLayout";
import AdminLogin from "./pages/AdminLogin";
import Overview from "./pages/Overview";
import Users from "./pages/Users";
import UserDetail from "./pages/UserDetail";
import Appointments from "./pages/Appointments";
import Transactions from "./pages/Transactions";
import Subscriptions from "./pages/Subscriptions";
import Reviews from "./pages/Reviews";

// Loaded lazily from App.jsx, so none of this ships to people who never open
// the admin URL.
export default function AdminApp() {
  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    document.head.appendChild(robots);
    const previousTitle = document.title;
    document.title = "MedicPadi Admin";
    return () => {
      robots.remove();
      document.title = previousTitle;
    };
  }, []);

  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="login" element={<AdminLogin />} />
        <Route
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<Overview />} />
          <Route path="users" element={<Users />} />
          <Route path="users/:role/:userId" element={<UserDetail />} />
          <Route path="appointments" element={<Appointments />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="subscriptions" element={<Subscriptions />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="*" element={<Navigate to={ADMIN_BASE} replace />} />
        </Route>
      </Routes>
    </AdminAuthProvider>
  );
}
