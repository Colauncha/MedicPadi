import { Navigate, useLocation } from "react-router";
import { useAdminAuth } from "./adminAuthContext";
import { adminPath } from "../config";
import { FullPageSpinner } from "../components/ui";

export default function RequireAdmin({ children }) {
  const { status } = useAdminAuth();
  const location = useLocation();

  if (status === "checking") return <FullPageSpinner label="Checking your session…" />;
  if (status !== "authed") {
    return <Navigate to={adminPath("login")} replace state={{ from: location }} />;
  }
  return children;
}
