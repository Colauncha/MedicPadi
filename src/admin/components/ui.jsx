import { AlertCircle, Loader2 } from "lucide-react";
import { humanize } from "../lib/format";

const BUTTON_TONES = {
  primary: "bg-primary text-white hover:bg-[#1f1580] focus-visible:ring-primary",
  secondary:
    "bg-white text-[#121212] border border-[#D9D9E3] hover:bg-[#f0f2f8] focus-visible:ring-primary",
  danger: "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600",
  ghost: "text-primary hover:bg-[#f0f2f8] focus-visible:ring-primary",
};

export function Button({
  tone = "primary",
  size = "md",
  busy = false,
  disabled,
  className = "",
  children,
  type = "button",
  ...props
}) {
  const sizing = size === "sm" ? "h-8 px-3 text-sm" : "h-10 px-4 text-sm";
  return (
    <button
      type={type}
      disabled={disabled || busy}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${sizing} ${BUTTON_TONES[tone]} ${className}`}
      {...props}
    >
      {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function Spinner({ className = "h-5 w-5" }) {
  return <Loader2 className={`animate-spin text-primary ${className}`} aria-hidden="true" />;
}

export function FullPageSpinner({ label = "Loading…" }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#f8f9fc] text-sm text-[#5B5B6B]">
      <Spinner className="h-8 w-8" />
      <span role="status">{label}</span>
    </div>
  );
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-[#121212]">{title}</h1>
        {description && <p className="mt-1 text-sm text-[#5B5B6B]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function ErrorBanner({ error, onRetry }) {
  if (!error) return null;
  return (
    <div
      role="alert"
      className="mb-4 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="flex-1">{error.message || String(error)}</div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="font-medium underline underline-offset-2 hover:no-underline"
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function Card({ className = "", children }) {
  return (
    <div className={`rounded-xl border border-[#E6E6EF] bg-white ${className}`}>{children}</div>
  );
}

const BADGE_TONES = {
  green: "bg-green-50 text-green-700 ring-green-600/20",
  amber: "bg-amber-50 text-amber-800 ring-amber-600/20",
  blue: "bg-blue-50 text-blue-700 ring-blue-600/20",
  indigo: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  red: "bg-red-50 text-red-700 ring-red-600/20",
  gray: "bg-gray-100 text-gray-700 ring-gray-500/20",
};

const STATUS_TONE = {
  // Appointments
  pending: "amber",
  scheduled: "blue",
  confirmed: "indigo",
  completed: "green",
  cancelled: "gray",
  // Appointment payments
  payment_pending: "amber",
  payment_confirmed: "blue",
  payment_completed: "green",
  payment_failed: "red",
  payment_cancelled: "gray",
  // Transactions
  escrow: "blue",
  paid: "green",
  failed: "red",
  refunded: "gray",
  // Plans
  active: "green",
  inactive: "gray",
};

export function StatusBadge({ status, label }) {
  const tone = BADGE_TONES[STATUS_TONE[status] || "gray"];
  const text = label || humanize(String(status || "").replace(/^payment_/, ""));
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${tone}`}
    >
      {text}
    </span>
  );
}

export function Field({ label, htmlFor, hint, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-[#121212]">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-[#5B5B6B]">{hint}</p>}
    </div>
  );
}

export const inputClass =
  "h-10 w-full rounded-lg border border-[#D9D9E3] bg-white px-3 text-sm text-[#121212] placeholder:text-[#9A9AAB] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:bg-[#f0f2f8]";

export function Select({ value, onChange, options, label, id }) {
  return (
    <label htmlFor={id} className="flex items-center gap-2 text-sm text-[#5B5B6B]">
      <span className="whitespace-nowrap">{label}</span>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputClass} h-9 w-auto pr-8`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function DetailList({ items }) {
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
      {items.map(({ label, value }) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs font-medium uppercase tracking-wide text-[#5B5B6B]">{label}</dt>
          <dd className="mt-1 break-words text-sm text-[#121212]">{value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
