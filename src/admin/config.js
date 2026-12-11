// The admin portal lives at a path that nothing in the public UI links to.
// Set VITE_ADMIN_PATH at build time (e.g. "/ops-7f3k") to keep it unguessable.
// This hides the portal; it does not secure it. Every admin API call is
// still checked for the `admin` role by the backend.
function normalizeBase(raw) {
  const trimmed = String(raw || "").trim().replace(/^\/+|\/+$/g, "");
  return trimmed ? `/${trimmed}` : "/admin";
}

export const ADMIN_BASE = normalizeBase(import.meta.env.VITE_ADMIN_PATH);

export const adminPath = (sub = "") => {
  const clean = String(sub).replace(/^\/+/, "");
  return clean ? `${ADMIN_BASE}/${clean}` : ADMIN_BASE;
};
