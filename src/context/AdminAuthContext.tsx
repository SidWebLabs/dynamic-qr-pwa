"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { adminApi } from "@/lib/adminApi";
import { api } from "@/lib/api";
import {
  ADMIN_SESSION_EVENT,
  readAdminSession,
  saveAdminSession,
  clearAdminSession,
} from "@/lib/adminSession";

export interface AdminUser {
  id: string;
  name: string;
  mobile_no: string;
  role: "admin" | "user";
  role_id: number;
  max_account_limit?: number;
  is_active: boolean;
  created_on?: string;
}

interface LoginPayload {
  mobile_no: string;
  pin: string;
}

interface AdminAuthContextType {
  admin: AdminUser | null;
  token: string | null;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setLoading] = useState(true);

  const hydrate = useCallback(() => {
    const saved = readAdminSession();
    if (saved) {
      setToken(saved.token);
      setAdmin(saved.user);
    } else {
      setToken(null);
      setAdmin(null);
    }
  }, []);

  useEffect(() => {
    hydrate();
    setLoading(false);
    const onUpdate = () => hydrate();
    window.addEventListener(ADMIN_SESSION_EVENT, onUpdate);
    return () => window.removeEventListener(ADMIN_SESSION_EVENT, onUpdate);
  }, [hydrate]);

  const login = useCallback(
    async (payload: LoginPayload): Promise<{ success: boolean; error?: string }> => {
      const { mobile_no, pin } = payload;

      if (!/^\d{10}$/.test(mobile_no.trim()))
        return { success: false, error: "Enter a valid 10-digit mobile number." };
      if (!/^\d{5}$/.test(pin))
        return { success: false, error: "PIN must be exactly 5 digits." };

      try {
        const res = await api.post<{ user: AdminUser; token: string }>("/auth/login", {
          mobile_no: mobile_no.trim(),
          pin,
        });

        if (!res.success || !res.data) {
          return { success: false, error: res.message || "Login failed." };
        }

        const { user, token: apiToken } = res.data;

        if (user.role !== "admin") {
          return {
            success: false,
            error: "This account is not an admin. Use the regular app login.",
          };
        }

        saveAdminSession(user, apiToken);
        setToken(apiToken);
        setAdmin(user);

        return { success: true };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Login failed.";
        return { success: false, error: msg };
      }
    },
    []
  );

  const logout = useCallback(() => {
    clearAdminSession();
    setToken(null);
    setAdmin(null);
  }, []);

  return (
    <AdminAuthContext.Provider value={{ admin, token, isLoading, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  return ctx;
}

export type { ManagedUser } from "@/lib/adminData";
export {
  fetchUsersPage,
  createUser as createManagedUser,
  fetchAnalytics,
} from "@/lib/adminData";