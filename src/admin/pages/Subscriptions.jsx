import { useState } from "react";
import { BellRing, Pencil, Wallet } from "lucide-react";
import { listPlans, runSubscriptionJob, updatePlan } from "../api/admin.api";
import { useAdminQuery } from "../lib/useAdminQuery";
import { formatMoney, humanize, rowsOf } from "../lib/format";
import { Button, Card, ErrorBanner, Field, PageHeader, Spinner, StatusBadge, inputClass } from "../components/ui";
import { ConfirmDialog, Modal } from "../components/Modal";

const AUDIENCES = [
  { value: "patient", label: "Patient plans" },
  { value: "provider", label: "Provider plans", hint: "Doctors, laboratories and pharmacies." },
];

const JOBS = [
  {
    name: "reminder",
    label: "Send renewal reminders",
    icon: BellRing,
    description: "Emails subscribers whose plan renews soon. Normally runs on a schedule.",
  },
  {
    name: "charge",
    label: "Charge due renewals",
    icon: Wallet,
    description: "Charges every subscription that is due now. Normally runs on a schedule; running it again early can charge real cards.",
    requireText: "charge",
  },
];

export default function Subscriptions() {
  const query = useAdminQuery(listPlans, "plans");
  const [editing, setEditing] = useState(null);
  const [runningJob, setRunningJob] = useState(null);
  const [notice, setNotice] = useState(null);
  const plans = rowsOf(query.data);

  return (
    <>
      <PageHeader title="Subscriptions" description="Plan pricing and features, and the renewal jobs." />

      {notice && (
        <p role="status" className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">
          {notice}
        </p>
      )}
      <ErrorBanner error={query.error} onRetry={query.reload} />

      {query.loading && !query.data ? (
        <div className="flex justify-center py-16">
          <Spinner className="h-7 w-7" />
        </div>
      ) : (
        AUDIENCES.map((audience) => {
          const group = plans
            .filter((p) => p.audience === audience.value)
            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
          if (!group.length) return null;
          return (
            <section key={audience.value} className="mb-8">
              <h2 className="text-lg font-semibold text-[#121212]">{audience.label}</h2>
              {audience.hint && <p className="mb-3 text-sm text-[#5B5B6B]">{audience.hint}</p>}
              <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {group.map((plan) => (
                  <PlanCard key={`${plan.audience}-${plan.code}`} plan={plan} onEdit={() => setEditing(plan)} />
                ))}
              </div>
            </section>
          );
        })
      )}
      {!query.loading && !query.error && plans.length === 0 && (
        <Card className="p-8 text-center text-sm text-[#5B5B6B]">No plans are set up yet.</Card>
      )}

      <section>
        <h2 className="mb-3 text-lg font-semibold text-[#121212]">Renewal jobs</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {JOBS.map((job) => (
            <Card key={job.name} className="flex flex-col p-5">
              <div className="mb-2 flex items-center gap-2">
                <job.icon className="h-4 w-4 text-primary" aria-hidden="true" />
                <h3 className="font-medium text-[#121212]">{job.label}</h3>
              </div>
              <p className="mb-4 flex-1 text-sm text-[#5B5B6B]">{job.description}</p>
              <Button tone="secondary" className="self-start" onClick={() => setRunningJob(job)}>
                Run now
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {editing && (
        <EditPlanModal
          plan={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setNotice(`Saved “${editing.name}”.`);
            setEditing(null);
            query.reload();
          }}
        />
      )}

      {runningJob && (
        <ConfirmDialog
          title={`${runningJob.label}?`}
          confirmLabel="Run job"
          tone={runningJob.requireText ? "danger" : "primary"}
          requireText={runningJob.requireText}
          onClose={() => setRunningJob(null)}
          onConfirm={async () => {
            await runSubscriptionJob(runningJob.name);
            setNotice(`Queued “${runningJob.label}”.`);
          }}
        >
          <p>{runningJob.description}</p>
        </ConfirmDialog>
      )}
    </>
  );
}

function PlanCard({ plan, onEdit }) {
  return (
    <Card className="flex flex-col p-5">
      <div className="mb-1 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-[#121212]">{plan.name}</h3>
          <p className="text-xs uppercase tracking-wide text-[#9A9AAB]">{plan.code}</p>
        </div>
        <StatusBadge status={plan.is_active ? "active" : "inactive"} />
      </div>
      <p className="mt-2 text-2xl font-semibold text-[#121212]">
        {formatMoney(plan.price, plan.currency)}
        <span className="ml-1 text-sm font-normal text-[#5B5B6B]">/ {humanize(plan.interval).toLowerCase()}</span>
      </p>
      {plan.description && <p className="mt-2 text-sm text-[#5B5B6B]">{plan.description}</p>}
      {plan.features?.length > 0 && (
        <ul className="mt-3 flex-1 list-disc space-y-1 pl-5 text-sm text-[#3A3A4A]">
          {plan.features.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      )}
      <Button tone="ghost" size="sm" className="mt-4 self-start" onClick={onEdit}>
        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        Edit
      </Button>
    </Card>
  );
}

function EditPlanModal({ plan, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: plan.name || "",
    description: plan.description || "",
    price: String(plan.price ?? ""),
    is_active: Boolean(plan.is_active),
    features: (plan.features || []).join("\n"),
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const price = Number(form.price);
    if (!form.name.trim() || form.price === "" || !Number.isFinite(price) || price < 0) {
      setError(new Error("Give the plan a name and a price of 0 or more."));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await updatePlan(plan.audience, plan.code, {
        name: form.name.trim(),
        description: form.description.trim(),
        price,
        is_active: form.is_active,
        features: form.features.split("\n").map((f) => f.trim()).filter(Boolean),
      });
      onSaved();
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <Modal
      title={`Edit ${plan.name}`}
      onClose={busy ? () => {} : onClose}
      wide
      footer={
        <>
          <Button tone="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="submit" form="edit-plan-form" busy={busy}>Save plan</Button>
        </>
      }
    >
      <ErrorBanner error={error} />
      <form id="edit-plan-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="plan-name">
            <input id="plan-name" value={form.name} onChange={set("name")} className={inputClass} />
          </Field>
          <Field label={`Price (${plan.currency || "NGN"} per ${humanize(plan.interval).toLowerCase()})`} htmlFor="plan-price">
            <input id="plan-price" type="number" min="0" step="0.01" inputMode="decimal" value={form.price} onChange={set("price")} className={inputClass} />
          </Field>
        </div>
        <Field label="Description" htmlFor="plan-description">
          <textarea id="plan-description" rows={2} value={form.description} onChange={set("description")} className={`${inputClass} h-auto py-2`} />
        </Field>
        <Field label="Features" htmlFor="plan-features" hint="One per line.">
          <textarea id="plan-features" rows={5} value={form.features} onChange={set("features")} className={`${inputClass} h-auto py-2`} />
        </Field>
        <label className="flex items-center gap-2 text-sm text-[#121212]">
          <input type="checkbox" checked={form.is_active} onChange={set("is_active")} className="h-4 w-4 rounded border-[#D9D9E3] text-primary focus:ring-primary" />
          On sale (new subscribers can choose this plan)
        </label>
      </form>
    </Modal>
  );
}
