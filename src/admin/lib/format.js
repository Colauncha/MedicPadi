const EMPTY = "—";

function toDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateTime(value) {
  const date = toDate(value);
  return date
    ? date.toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })
    : EMPTY;
}

export function formatDate(value) {
  const date = toDate(value);
  return date ? date.toLocaleDateString("en-NG", { dateStyle: "medium" }) : EMPTY;
}

/** Amounts are stored in naira (the backend converts to kobo only for Paystack). */
export function formatMoney(amount, currency = "NGN") {
  if (amount === null || amount === undefined || amount === "") return EMPTY;
  const value = Number(amount);
  if (!Number.isFinite(value)) return EMPTY;
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: currency || "NGN",
    }).format(value);
  } catch {
    return `${currency} ${value.toLocaleString("en-NG")}`;
  }
}

export function profileName(profile) {
  if (!profile) return EMPTY;
  const full = [profile.firstName, profile.lastName].filter(Boolean).join(" ");
  return profile.name || full || EMPTY;
}

export function shortId(value) {
  return value ? String(value).slice(0, 8) : EMPTY;
}

export function humanize(value) {
  if (value === null || value === undefined || value === "") return EMPTY;
  const text = String(value).replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Lists come back as { data, meta } from buildPaginationResponse; tolerate bare arrays too. */
export function rowsOf(result) {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  return [];
}

export function metaOf(result) {
  return result && !Array.isArray(result) ? result.meta || null : null;
}

export function totalOf(result) {
  const meta = metaOf(result);
  if (meta && typeof meta.total === "number") return meta.total;
  return Array.isArray(result) ? result.length : null;
}
