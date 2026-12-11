import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, CalendarDays, CreditCard, Trash2 } from "lucide-react";
import { adminPath } from "../config";
import { deleteAccount, getProfile } from "../api/admin.api";
import { useAdminAuth } from "../auth/adminAuthContext";
import { useAdminQuery } from "../lib/useAdminQuery";
import { roleInfo } from "../lib/roles";
import { formatDateTime, humanize, profileName } from "../lib/format";
import { Button, Card, DetailList, ErrorBanner, Spinner } from "../components/ui";
import { ConfirmDialog } from "../components/Modal";

const HIDDEN = new Set(["id", "user_id", "settings", "password", "passwordhash", "deletedAt"]);
const DATE_KEYS = new Set(["createdAt", "updatedAt", "dateOfBirth"]);

function labelFor(key) {
  return humanize(key.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase());
}

function valueFor(key, value) {
  if (value === null || value === undefined || value === "") return "—";
  if (DATE_KEYS.has(key)) return formatDateTime(value);
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "—";
  if (typeof value === "object") {
    return Object.entries(value)
      .filter(([, v]) => v !== null && v !== undefined && typeof v !== "object")
      .map(([k, v]) => `${labelFor(k)}: ${v}`)
      .join(" · ") || "—";
  }
  return String(value);
}

// Show every simple field the profile has, since each role's profile differs.
function profileItems(profile) {
  return Object.entries(profile)
    .filter(([key, value]) => {
      if (HIDDEN.has(key)) return false;
      if (Array.isArray(value)) return value.every((v) => typeof v !== "object");
      return true;
    })
    .map(([key, value]) => ({ label: labelFor(key), value: valueFor(key, value) }));
}

export default function UserDetail() {
  const { role, userId } = useParams();
  const navigate = useNavigate();
  const { admin } = useAdminAuth();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const info = roleInfo(role);

  const query = useAdminQuery(() => getProfile(userId, role), `${role}|${userId}`);
  const profile = query.data?.profile ?? null;
  const isSelf = admin?.id === userId;
  const hasAppointments = role === "patient" || role === "consultant";

  return (
    <>
      <Link
        to={adminPath(`users?role=${role}`)}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#5B5B6B] hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {info?.label || "Users"}
      </Link>

      {query.loading && !query.data ? (
        <div className="flex justify-center py-20">
          <Spinner className="h-7 w-7" />
        </div>
      ) : query.error && !query.data ? (
        <ErrorBanner error={query.error} onRetry={query.reload} />
      ) : (
        <>
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm text-[#5B5B6B]">{info?.singular || humanize(role)}</p>
              <h1 className="text-2xl font-semibold text-[#121212]">
                {profile ? profileName(profile) : "Unnamed account"}
              </h1>
              <p className="mt-1 font-mono text-xs text-[#5B5B6B]">{userId}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {hasAppointments && (
                <Button tone="secondary" onClick={() => navigate(adminPath(`appointments?user=${userId}`))}>
                  <CalendarDays className="h-4 w-4" aria-hidden="true" />
                  Appointments
                </Button>
              )}
              <Button tone="secondary" onClick={() => navigate(adminPath(`transactions?user=${userId}`))}>
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                Transactions
              </Button>
            </div>
          </div>

          <Card className="mb-6 p-5">
            {profile ? (
              <DetailList items={profileItems(profile)} />
            ) : (
              <p className="text-sm text-[#5B5B6B]">
                This account has no {info?.singular.toLowerCase() || "profile"} profile yet.
              </p>
            )}
          </Card>

          <Card className="border-red-200 p-5">
            <h2 className="text-base font-semibold text-red-700">Delete account</h2>
            <p className="mt-1 text-sm text-[#5B5B6B]">
              Permanently removes the login for this account. It can't be undone.
            </p>
            <Button
              tone="danger"
              className="mt-4"
              onClick={() => setConfirmingDelete(true)}
              disabled={isSelf}
              title={isSelf ? "You can't delete your own account." : undefined}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Delete account
            </Button>
          </Card>
        </>
      )}

      {confirmingDelete && (
        <ConfirmDialog
          title="Delete this account?"
          confirmLabel="Delete account"
          requireText="DELETE"
          onClose={() => setConfirmingDelete(false)}
          onConfirm={async () => {
            await deleteAccount(userId);
            navigate(adminPath(`users?role=${role}`), { replace: true });
          }}
        >
          <p>
            <strong>{profile ? profileName(profile) : userId}</strong> will no longer be able to sign in.
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}
