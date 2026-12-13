"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAdminAuth } from "@/context/AdminAuthContext";

export default function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const { admin, isLoading } = useAdminAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isLogin = pathname === "/admin/login";

  useEffect(() => {
    if (isLoading) return;
    if (!admin && !isLogin) {
      router.replace("/admin/login");
    }
    if (admin && isLogin) {
      router.replace("/admin");
    }
  }, [admin, isLoading, isLogin, router]);

  if (isLogin) return <>{children}</>;

  if (isLoading || !admin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f6fb]">
        <span className="w-8 h-8 border-2 border-[#c7d2fe] border-t-[#0e2060] rounded-full animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}