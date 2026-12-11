import { Link, useNavigate } from "react-router";
import {
  CalendarClock,
  CalendarDays,
  CreditCard,
  FlaskConical,
  Pill,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { adminPath } from "../config";
import { listAppointments, listProfiles, listTransactions } from "../api/admin.api";
import { useAdminQuery } from "../lib/useAdminQuery";
import { formatDateTime, formatMoney, rowsOf, shortId, totalOf } from "../lib/format";
import { Card, ErrorBanner, PageHeader, Spinner, StatusBadge } from "../components/ui";
import DataTable from "../components/DataTable";

// No dedicated stats endpoint exists, so each count is the `meta.total` of a
// one-row page.
const COUNTS = [
  { label: "Doctors", icon: Stethoscope, to: "users?role=consultant", load: () => listProfiles({ role: "consultant", page: 1, limit: 1 }) },
  { label: "Laboratories", icon: FlaskConical, to: "users?role=lab", load: () => listProfiles({ role: "lab", page: 1, limit: 1 }) },
  { label: "Pharmacies", icon: Pill, to: "users?role=pharmacy", load: () => listProfiles({ role: "pharmacy", page: 1, limit: 1 }) },
  { label: "Patients", icon: UserRound, to: "users?role=patient", load: () => listProfiles({ role: "patient", page: 1, limit: 1 }) },
  { label: "Appointments", icon: CalendarDays, to: "appointments", load: () => listAppointments({ page: 1, limit: 1 }) },
  { label: "Pending appointments", icon: CalendarClock, to: "appointments?status=pending", load: () => listAppointments({ page: 1, limit: 1, status: "pending" }) },
  { label: "Transactions", icon: CreditCard, to: "transactions", load: () => listTransactions({ page: 1, limit: 1 }) },
];

async function loadCounts() {
  const settled = await Promise.allSettled(COUNTS.map((c) => c.load()));
  return settled.map((s) => (s.status === "fulfilled" ? totalOf(s.value) : null));
}

export default function Overview() {
  const navigate = useNavigate();
  const counts = useAdminQuery(loadCounts, "counts");
  const recent = useAdminQuery(() => listAppointments({ page: 1, limit: 6 }), "recent");
  const failedCount = counts.data?.filter((c) => c === null).length || 0;

  return (
    <>
      <PageHeader title="Overview" description="Platform activity at a glance." />

      {failedCount > 0 && !counts.loading && (
        <ErrorBanner
          error={new Error(`${failedCount} of ${COUNTS.length} figures couldn't be loaded.`)}
          onRetry={counts.reload}
        />
      )}

      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {COUNTS.map((item, i) => {
          const value = counts.data?.[i];
          return (
            <Link
              key={item.label}
              to={adminPath(item.to)}
              className="group rounded-xl border border-[#E6E6EF] bg-white p-4 transition-colors hover:border-primary/40"
            >
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#F3F4FF] text-primary">
                <item.icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="text-sm text-[#5B5B6B]">{item.label}</p>
              <p className="mt-1 text-2xl font-semibold text-[#121212]">
                {counts.loading && counts.data === null ? (
                  <Spinner className="h-5 w-5" />
                ) : value === null || value === undefined ? (
                  "—"
                ) : (
                  value.toLocaleString("en-NG")
                )}
              </p>
            </Link>
          );
        })}
      </div>

      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-[#121212]">Latest appointments</h2>
        <Link to={adminPath("appointments")} className="text-sm font-medium text-primary hover:underline">
          View all
        </Link>
      </div>
      {recent.data === null && recent.error ? (
        <Card className="p-4">
          <ErrorBanner error={recent.error} onRetry={recent.reload} />
        </Card>
      ) : (
        <DataTable
          rows={rowsOf(recent.data)}
          loading={recent.loading}
          error={recent.error}
          onRetry={recent.reload}
          emptyMessage="No appointments yet."
          onRowClick={() => navigate(adminPath("appointments"))}
          columns={[
            { key: "time", header: "When", render: (a) => formatDateTime(a.appointment_time) },
            { key: "patient", header: "Patient", render: (a) => <span className="font-mono text-xs">{shortId(a.patient_id)}</span> },
            { key: "provider", header: "Doctor", render: (a) => <span className="font-mono text-xs">{shortId(a.provider_id)}</span> },
            { key: "status", header: "Status", render: (a) => <StatusBadge status={a.status} /> },
            { key: "cost", header: "Cost", render: (a) => formatMoney(a.sessionCost) },
          ]}
        />
      )}
    </>
  );
}
