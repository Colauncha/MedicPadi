import { useState } from "react";
import { useNavigate } from "react-router";
import { Search, UserPlus } from "lucide-react";
import { adminPath } from "../config";
import { createAdminAccount, listProfiles } from "../api/admin.api";
import { useAdminQuery } from "../lib/useAdminQuery";
import { useUrlFilters } from "../lib/useUrlFilters";
import { formatDate, humanize, metaOf, profileName, rowsOf } from "../lib/format";
import { Button, ErrorBanner, Field, PageHeader, inputClass } from "../components/ui";
import DataTable from "../components/DataTable";
import { Modal } from "../components/Modal";
import { ROLES, roleInfo } from "../lib/roles";


const name = { key: "name", header: "Name", render: (p) => <span className="font-medium">{profileName(p)}</span> };
const phone = { key: "phoneNumber", header: "Phone" };
const joined = { key: "createdAt", header: "Joined", render: (p) => formatDate(p.createdAt) };

const COLUMNS = {
  consultant: [
    name,
    { key: "speciality", header: "Speciality", render: (p) => humanize(p.speciality) },
    phone,
    { key: "rating", header: "Rating", render: (p) => (p.totalReviews ? `${Number(p.rating).toFixed(1)} (${p.totalReviews})` : "—") },
    joined,
  ],
  lab: [name, { key: "registrationNumber", header: "Reg. number" }, phone, { key: "address", header: "Address", className: "max-w-xs truncate" }, joined],
  pharmacy: [name, { key: "registrationNumber", header: "Reg. number" }, phone, { key: "address", header: "Address", className: "max-w-xs truncate" }, joined],
  patient: [name, { key: "gender", header: "Gender", render: (p) => humanize(p.gender) }, phone, joined],
  admin: [name, { key: "permissions", header: "Permissions", render: (p) => (p.permissions?.length ? p.permissions.join(", ") : "—") }, joined],
};

export default function Users() {
  const navigate = useNavigate();
  const [filters, setFilters] = useUrlFilters({ role: "consultant", q: "", page: 1 });
  const [creating, setCreating] = useState(false);
  const role = COLUMNS[filters.role] ? filters.role : "consultant";

  const query = useAdminQuery(
    () => listProfiles({ role, page: filters.page, limit: 20, search: filters.q }),
    `${role}|${filters.q}|${filters.page}`,
  );

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters({ q: new FormData(e.currentTarget).get("q")?.toString().trim() });
  };

  return (
    <>
      <PageHeader
        title="Users"
        description="Every provider, patient and admin account on MedicPadi."
        actions={
          <Button onClick={() => setCreating(true)}>
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Create admin
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-lg bg-white p-1 ring-1 ring-[#E6E6EF]" role="tablist">
          {ROLES.map((r) => (
            <button
              key={r.value}
              type="button"
              role="tab"
              aria-selected={role === r.value}
              onClick={() => setFilters({ role: r.value, q: "" })}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium ${
                role === r.value ? "bg-primary text-white" : "text-[#3A3A4A] hover:bg-[#f0f2f8]"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
        <form onSubmit={handleSearch} className="relative w-full lg:w-72" role="search">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A9AAB]" aria-hidden="true" />
          <input
            key={`${role}|${filters.q}`}
            name="q"
            defaultValue={filters.q}
            placeholder="Search by name, then press Enter"
            aria-label="Search users by name"
            className={`${inputClass} pl-9`}
          />
        </form>
      </div>

      <DataTable
        columns={COLUMNS[role]}
        rows={rowsOf(query.data)}
        rowKey={(p) => p.user_id || p.id}
        loading={query.loading}
        error={query.error}
        onRetry={query.reload}
        emptyMessage={filters.q ? `No ${roleInfo(role).label.toLowerCase()} match “${filters.q}”.` : "No accounts yet."}
        onRowClick={(p) => navigate(adminPath(`users/${role}/${p.user_id}`))}
        meta={metaOf(query.data)}
        onPageChange={(page) => setFilters({ page })}
      />

      {creating && (
        <CreateAdminModal
          onClose={() => setCreating(false)}
          onCreated={() => {
            setCreating(false);
            if (role === "admin") query.reload();
            else setFilters({ role: "admin", q: "" });
          }}
        />
      )}
    </>
  );
}

function CreateAdminModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || form.password.length < 8) {
      setError(new Error("Enter an email and a password of at least 8 characters."));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await createAdminAccount({ ...form, email: form.email.trim(), fullName: form.fullName.trim() });
      onCreated();
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <Modal
      title="Create admin account"
      onClose={busy ? () => {} : onClose}
      footer={
        <>
          <Button tone="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form="create-admin-form" busy={busy}>
            Create admin
          </Button>
        </>
      }
    >
      <p className="mb-4 text-sm text-[#5B5B6B]">
        The new admin gets full access to this portal. Share the password with them securely.
      </p>
      <ErrorBanner error={error} />
      <form id="create-admin-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Field label="Full name" htmlFor="new-admin-name">
          <input id="new-admin-name" value={form.fullName} onChange={set("fullName")} className={inputClass} autoFocus />
        </Field>
        <Field label="Email" htmlFor="new-admin-email">
          <input id="new-admin-email" type="email" autoComplete="off" value={form.email} onChange={set("email")} className={inputClass} />
        </Field>
        <Field label="Temporary password" htmlFor="new-admin-password" hint="At least 8 characters.">
          <input id="new-admin-password" type="password" autoComplete="new-password" value={form.password} onChange={set("password")} className={inputClass} />
        </Field>
      </form>
    </Modal>
  );
}
