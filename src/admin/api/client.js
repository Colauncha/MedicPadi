import { apiUrl } from "../../api/apiUrl";

// Kept apart from the providers' localStorage "token" so an admin session and
// a doctor/lab/pharmacy session in the same browser never mix. sessionStorage
// also ends the admin session when the tab closes.
const TOKEN_KEY = "mp_admin_token";

export const adminToken = {
  get: () => sessionStorage.getItem(TOKEN_KEY),
  set: (token) => sessionStorage.setItem(TOKEN_KEY, token),
  clear: () => sessionStorage.removeItem(TOKEN_KEY),
};

export class AdminApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
    this.data = data;
  }
}

let unauthorizedHandler = null;

/** Registers what to do when the backend rejects the admin token. Returns an unregister function. */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) unauthorizedHandler = null;
  };
}

function buildQuery(query) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query || {})) {
    if (value === undefined || value === null || value === "") continue;
    params.append(key, String(value));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

function messageFrom(data, status) {
  const message = data?.message;
  if (Array.isArray(message)) return message.join(", ");
  if (typeof message === "string" && message) return message;
  return `Request failed (${status}).`;
}

// The gateway's guards answer a missing, expired or non-admin token with
// 401, or with 403 "Forbidden resource". Either way the session is over.
function isSessionRejection(status, data) {
  if (status === 401) return true;
  return status === 403 && /forbidden resource/i.test(data?.message || "");
}

/**
 * Calls the API as the signed-in admin.
 *
 * credentials: "omit" matters: the gateway reads the `auth_token` cookie
 * before the Authorization header, so a provider's cookie in the same browser
 * would otherwise override the admin's Bearer token.
 */
export async function adminRequest(
  path,
  { method = "GET", query, body, auth = true } = {},
) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = adminToken.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${apiUrl(path)}${buildQuery(query)}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      credentials: "omit",
    });
  } catch {
    throw new AdminApiError(
      "Can't reach the server. Check your connection and try again.",
      0,
    );
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    if (auth && isSessionRejection(response.status, data)) {
      unauthorizedHandler?.();
    }
    throw new AdminApiError(
      messageFrom(data, response.status),
      response.status,
      data,
    );
  }

  return data;
}
