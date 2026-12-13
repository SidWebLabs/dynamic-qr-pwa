"use client";

import { usePathname } from "next/navigation";
import AdminAuthGuard from "@/components/admin/AdminAuthGuard";
import AdminShell from "@/components/admin/AdminShell";
import "./admin.css";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLogin = pathname === "/admin/login";

  return (
    <div className="admin-app">
      <AdminAuthGuard>
        {isLogin ? <div className="min-h-screen">{children}</div> : <AdminShell>{children}</AdminShell>}
      </AdminAuthGuard>
    </div>
  );
}