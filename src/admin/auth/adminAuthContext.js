import { createContext, useContext } from "react";

export const AdminAuthContext = createContext(null);

/** { status: "checking" | "authed" | "anon", admin, sessionEnded, login, logout } */
export function useAdminAuth() {
  const value = useContext(AdminAuthContext);
  if (!value) throw new Error("useAdminAuth must be used inside AdminAuthProvider.");
  return value;
}
