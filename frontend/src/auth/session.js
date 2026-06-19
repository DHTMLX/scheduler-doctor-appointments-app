// Single source of truth for the (demo) auth session.
//
// The whole session lives under one serialized key so it can be read, written,
// and cleared atomically — avoiding the half-stale state that arises when
// `token`, `user_id`, and `role` are managed as separate localStorage entries.
const STORAGE_KEY = 'auth';

// Keys written by older versions of the app (and the booking-form prefill).
// Cleared alongside the session so stale values can't linger across deploys.
const LEGACY_KEYS = ['token', 'user_id', 'role', 'name', 'phone'];

export function getSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    // Corrupted/non-JSON value — treat as no session.
    return null;
  }
}

export function setSession({ token, userId, role }) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, userId, role }));
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
  LEGACY_KEYS.forEach(key => localStorage.removeItem(key));
}

export const getToken = () => getSession()?.token ?? null;
export const getUserId = () => getSession()?.userId ?? null;
export const getRole = () => getSession()?.role ?? null;
