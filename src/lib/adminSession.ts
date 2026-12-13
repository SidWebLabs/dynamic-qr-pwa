import type { AdminUser } from "@/context/AdminAuthContext";

export const ADMIN_TOKEN_KEY = "qr_admin_token";
export const ADMIN_SESSION_KEY = "qr_admin_session";

export const ADMIN_SESSION_EVENT = "qr-admin-session";

export function saveAdminSession(user: AdminUser, token: string) {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
  localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event(ADMIN_SESSION_EVENT));
}

export function clearAdminSession() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_SESSION_KEY);
  window.dispatchEvent(new Event(ADMIN_SESSION_EVENT));
}

export function readAdminSession(): { user: AdminUser; token: string } | null {
  try {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    if (!token || !raw) return null;
    return { user: JSON.parse(raw) as AdminUser, token };
  } catch {
    return null;
  }
}

export function isAdminUser(user: { role?: string; role_id?: number }): boolean {
  return user.role === "admin" || user.role_id === 1;
}