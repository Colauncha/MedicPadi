import { useState } from "react";
import { Link } from "react-router";
import { X } from "lucide-react";
import { adminPath } from "../config";
import { cancelAppointment, listAppointments, rescheduleAppointment } from "../api/admin.api";
import { useAdminQuery } from "../lib/useAdminQuery";
import { useUrlFilters } from "../lib/useUrlFilters";
import { formatDateTime, formatMoney, metaOf, rowsOf, shortId } from "../lib/format";
import { Button, DetailList, ErrorBanner, Field, PageHeader, Select, StatusBadge, inputClass } from "../components/ui";
import DataTable from "../components/DataTable";
import { Modal } from "../components/Modal";

const STATUS_OPTIONS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "scheduled", label: "Scheduled" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const PAYMENT_OPTIONS = [
  { value: "", label: "All" },
  { value: "payment_pending", label: "Pending" },
  { value: "payment_confirmed", label: "Confirmed" },
  { value: "payment_completed", label: "Completed" },
  { value: "payment_failed", label: "Failed" },
  { value: "payment_cancelled", label: "Cancelled" },
];

function PersonLink({ role, id }) {
  if (!id) return "—";
  return (
    <Link
      to={adminPath(`users/${role}/${id}`)}
      onClick={(e) => e.stopPropagation()}
      className="font-mono text-xs text-primary hover:underline"
    >
      {shortId(id)}
    </Link>
  );
}

export default function Appointments() {
  const [filters, setFilters] = useUrlFilters({ status: "", payment: "", user: "", page: 1 });
  const [selected, setSelected] = useState(null);

  const query = useAdminQuery(
    () =>
      listAppointments({
        page: filters.page,
        limit: 20,
        status: filters.status,
        paymentStatus: filters.payment,
        id: filters.user,
      }),
    `${filters.status}|${filters.payment}|${filters.user}|${filters.page}`,
  );

  return (
    <>
      <PageHeader title="Appointments" description="Every consultation booked on MedicPadi." />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Select id="appt-status" label="Status" value={filters.status} options={STATUS_OPTIONS} onChange={(status) => setFilters({ status })} />
        <Select id="appt-payment" label="Payment" value={filters.payment} options={PAYMENT_OPTIONS} onChange={(payment) => setFilters({ payment })} />
        {filters.user && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F4FF] py-1 pl-3 pr-1.5 text-sm text-primary">
            User <span className="font-mono text-xs">{shortId(filters.user)}</span>
            <button type="button" onClick={() => setFilters({ user: "" })} className="rounded-full p-0.5 hover:bg-white" aria-label="Clear user filter">
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        )}
      </div>

      <DataTable
        rows={rowsOf(query.data)}
        loading={query.loading}
        error={query.error}
        onRetry={query.reload}
        emptyMessage="No appointments match these filters."
        onRowClick={setSelected}
        meta={metaOf(query.data)}
        onPageChange={(page) => setFilters({ page })}
        columns={[
          { key: "time", header: "When", render: (a) => formatDateTime(a.appointment_time) },
          { key: "patient", header: "Patient", render: (a) => <PersonLink role="patient" id={a.patient_id} /> },
          { key: "provider", header: "Doctor", render: (a) => <PersonLink role="consultant" id={a.provider_id} /> },
          { key: "status", header: "Status", render: (a) => <StatusBadge status={a.status} /> },
          { key: "payment", header: "Payment", render: (a) => <StatusBadge status={a.paymentStatus} /> },
          { key: "cost", header: "Cost", render: (a) => formatMoney(a.sessionCost) },
        ]}
      />

      {selected && (
        <AppointmentModal
          appointment={selected}
          onClose={() => setSelected(null)}
          onChanged={() => {
            setSelected(null);
            query.reload();
          }}
        />
      )}
    </>
  );
}

const CLOSED = new Set(["cancelled", "completed"]);

function toLocalInputValue(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function AppointmentModal({ appointment: a, onClose, onChanged }) {
  const [mode, setMode] = useState("view");
  const [reason, setReason] = useState("");
  const [newTime, setNewTime] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const closed = CLOSED.has(a.status);

  const run = async (action) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      onChanged();
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  const footer =
    mode === "cancel" ? (
      <>
        <Button tone="secondary" onClick={() => setMode("view")} disabled={busy}>Back</Button>
        <Button tone="danger" busy={busy} disabled={!reason.trim()} onClick={() => run(() => cancelAppointment(a.id, reason.trim()))}>
          Cancel appointment
        </Button>
      </>
    ) : mode === "reschedule" ? (
      <>
        <Button tone="secondary" onClick={() => setMode("view")} disabled={busy}>Back</Button>
        <Button busy={busy} disabled={!newTime} onClick={() => run(() => rescheduleAppointment(a.id, new Date(newTime).toISOString()))}>
          Save new time
        </Button>
      </>
    ) : (
      <>
        <Button tone="secondary" onClick={() => setMode("reschedule")} disabled={closed}>Reschedule</Button>
        <Button tone="danger" onClick={() => setMode("cancel")} disabled={closed}>Cancel appointment</Button>
      </>
    );

  return (
    <Modal title="Appointment" onClose={busy ? () => {} : onClose} footer={footer} wide>
      <ErrorBanner error={error} />
      {mode === "view" && (
        <>
          <DetailList
            items={[
              { label: "When", value: formatDateTime(a.appointment_time) },
              { label: "Status", value: <StatusBadge status={a.status} /> },
              { label: "Payment", value: <StatusBadge status={a.paymentStatus} /> },
              { label: "Cost", value: formatMoney(a.sessionCost) },
              { label: "Patient", value: <PersonLink role="patient" id={a.patient_id} /> },
              { label: "Doctor", value: <PersonLink role="consultant" id={a.provider_id} /> },
              { label: "Sessions", value: a.sessions ? `${a.sessions} × ${a.sessionLen || "?"} min` : "—" },
              { label: "Booked", value: formatDateTime(a.createdAt) },
              { label: "Description", value: a.description || "—" },
              { label: "Doctor's note", value: a.doctorsNote || "—" },
            ]}
          />
          <p className="mt-4 font-mono text-xs text-[#9A9AAB]">{a.id}</p>
          {closed && (
            <p className="mt-3 text-sm text-[#5B5B6B]">This appointment is {a.status} and can't be changed.</p>
          )}
        </>
      )}
      {mode === "cancel" && (
        <Field label="Reason for cancelling" htmlFor="cancel-reason" hint="Shared with the patient and doctor.">
          <textarea id="cancel-reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} className={`${inputClass} h-auto py-2`} autoFocus />
        </Field>
      )}
      {mode === "reschedule" && (
        <Field label="New date and time" htmlFor="reschedule-time" hint={`Currently ${formatDateTime(a.appointment_time)}. Your local time zone.`}>
          <input
            id="reschedule-time"
            type="datetime-local"
            min={toLocalInputValue(new Date())}
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
            className={inputClass}
            autoFocus
          />
        </Field>
      )}
    </Modal>
  );
}
