import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import logo from "../../assets/mediclogo2.svg";
import { useAdminAuth } from "../auth/adminAuthContext";
import { ADMIN_BASE, adminPath } from "../config";
import { Button, ErrorBanner, Field, inputClass } from "../components/ui";

function returnPath(location) {
  const from = location.state?.from;
  if (!from?.pathname?.startsWith(ADMIN_BASE) || from.pathname === adminPath("login")) {
    return ADMIN_BASE;
  }
  return `${from.pathname}${from.search || ""}`;
}

export default function AdminLogin() {
  const { status, sessionEnded, login } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  if (status === "authed") return <Navigate to={returnPath(location)} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError(new Error("Enter your email and password."));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
      navigate(returnPath(location), { replace: true });
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#E6E2F2] p-4 font-roboto">
      <div className="w-full max-w-[420px] rounded-2xl border border-[#D9D3EA] bg-white p-8 shadow-sm sm:p-10">
        <div className="mb-8 flex flex-col items-center text-center">
          <img src={logo} alt="MedicPadi" className="mb-6 h-10 w-auto" />
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#F3F4FF] text-primary">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-medium text-[#121212]">Admin sign in</h1>
          <p className="mt-1 text-sm text-[#5B5B6B]">Restricted to MedicPadi administrators.</p>
        </div>

        {sessionEnded && !error && (
          <p className="mb-4 rounded-lg bg-[#F3F4FF] px-4 py-3 text-sm text-primary">
            Your session ended. Sign in again to continue.
          </p>
        )}
        <ErrorBanner error={error} />

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Field label="Email" htmlFor="admin-email">
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              autoFocus
            />
          </Field>
          <Field label="Password" htmlFor="admin-password">
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-[#5B5B6B] hover:text-primary"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>
          <Button type="submit" busy={busy} className="mt-2 h-11 w-full">
            Sign in
          </Button>
        </form>
      </div>
    </div>
  );
}
