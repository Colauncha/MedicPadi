import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminAuthContext } from "./adminAuthContext";
import { AdminApiError, adminToken, setUnauthorizedHandler } from "../api/client";
import { loginAdmin, retrieveSelf } from "../api/admin.api";

const NOT_ADMIN = "This account doesn't have admin access.";

// The login token only carries the user id and email, so the role has to be
// read from the account record.
async function fetchAdmin() {
  const data = await retrieveSelf();
  const account = data?.rest;
  if (account?.role !== "admin") throw new AdminApiError(NOT_ADMIN, 403);
  return { ...account, profile: data?.profile ?? null };
}

const signedOut = (sessionEnded = false) => ({
  status: "anon",
  admin: null,
  sessionEnded,
});

export default function AdminAuthProvider({ children }) {
  const [session, setSession] = useState(() =>
    adminToken.get()
      ? { status: "checking", admin: null, sessionEnded: false }
      : signedOut(),
  );

  useEffect(
    () =>
      setUnauthorizedHandler(() => {
        adminToken.clear();
        setSession(signedOut(true));
      }),
    [],
  );

  // A stored token (same tab, after a reload) is re-checked before use.
  useEffect(() => {
    if (session.status !== "checking") return undefined;
    let active = true;
    fetchAdmin().then(
      (admin) => {
        if (active) setSession({ status: "authed", admin, sessionEnded: false });
      },
      () => {
        if (!active) return;
        adminToken.clear();
        setSession(signedOut(true));
      },
    );
    return () => {
      active = false;
    };
  }, [session.status]);

  const login = useCallback(async (email, password) => {
    const response = await loginAdmin(email.trim(), password);
    const token = response?.token?.access_token;
    if (!token) {
      throw new AdminApiError("The server sent an unexpected login response.", 500);
    }
    adminToken.set(token);
    try {
      const admin = await fetchAdmin();
      setSession({ status: "authed", admin, sessionEnded: false });
    } catch (error) {
      adminToken.clear();
      throw error;
    }
  }, []);

  // The admin client never stores the auth cookie, so there is nothing to
  // clear on the server.
  const logout = useCallback(() => {
    adminToken.clear();
    setSession(signedOut());
  }, []);

  const value = useMemo(
    () => ({ ...session, login, logout }),
    [session, login, logout],
  );

  return (
    <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
  );
}
