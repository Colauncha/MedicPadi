import { adminRequest } from "./client";

const id = (value) => encodeURIComponent(value);

// Auth
export const loginAdmin = (email, password) =>
  adminRequest("/api/auth/login", {
    method: "POST",
    body: { email, password },
    auth: false,
  });

/** Returns { rest: account (id, email, role, ...), profile }. */
export const retrieveSelf = () => adminRequest("/api/profile/retrieve");

// Users. Profiles are keyed by the account's user_id.
export const listProfiles = ({ role, page, limit, search }) =>
  adminRequest("/api/profile", { query: { role, page, limit, search } });

export const getProfile = (userId, role) =>
  adminRequest(`/api/profile/${id(userId)}`, { query: { role } });

export const deleteAccount = (userId) =>
  adminRequest("/api/auth/delete", { method: "POST", body: { id: userId } });

export const createAdminAccount = ({ email, password, fullName }) =>
  adminRequest("/api/admin/accounts", {
    method: "POST",
    body: { email, password, fullName: fullName || undefined },
  });

// Appointments. Omitting `id` lists every appointment on the platform.
export const listAppointments = ({ page, limit, status, paymentStatus, id: userId }) =>
  adminRequest("/api/orders/appointments", {
    query: { page, limit, status, paymentStatus, id: userId },
  });

export const cancelAppointment = (appointmentId, reason) =>
  adminRequest(`/api/orders/appointments/${id(appointmentId)}/cancel`, {
    method: "PATCH",
    body: { reason },
  });

export const rescheduleAppointment = (appointmentId, appointmentTime) =>
  adminRequest(`/api/orders/appointments/${id(appointmentId)}/reschedule`, {
    method: "PATCH",
    body: { appointment_time: appointmentTime },
  });

// Transactions. Admins see everything, or one user's with `id`.
export const listTransactions = ({ page, limit, id: userId }) =>
  adminRequest("/api/transactions", { query: { page, limit, id: userId } });

// Subscriptions
export const listPlans = () => adminRequest("/api/profile/subscriptions/plans");

export const updatePlan = (audience, code, changes) =>
  adminRequest(
    `/api/profile/subscriptions/plans/${id(audience)}/${id(code)}`,
    { method: "PATCH", body: changes },
  );

export const runSubscriptionJob = (name) =>
  adminRequest(`/api/profile/subscriptions/jobs/${id(name)}/run`, {
    method: "POST",
  });

// Reviews
export const listReviews = ({ page, limit, profile_type }) =>
  adminRequest("/api/profile/reviews", { query: { page, limit, profile_type } });

export const deleteReview = (reviewId) =>
  adminRequest(`/api/profile/reviews/${id(reviewId)}`, { method: "DELETE" });
