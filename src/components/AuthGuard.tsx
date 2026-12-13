"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useAdminAuth } from "@/context/AdminAuthContext";

// Public routes — never redirect these, Google bot must reach them freely
const PUBLIC_ROUTES = ["/", "/login", "/privacy", "/admin/login"];

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const { admin, isLoading: adminLoading } = useAdminAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isAdminArea = pathname.startsWith("/admin");
  const isPublic = PUBLIC_ROUTES.includes(pathname) || isAdminArea;

  // Logged-in admin uses only /admin — not home, payment QR, etc.
  useEffect(() => {
    if (adminLoading) return;
    if (admin && !isAdminArea) {
      router.replace("/admin");
    }
  }, [admin, adminLoading, isAdminArea, router]);

  useEffect(() => {
    if (isLoading || isAdminArea || admin) return;
    if (!user && !isPublic) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [user, isLoading, isPublic, isAdminArea, admin, pathname, router]);

  if (isAdminArea) return <>{children}</>;

  if (admin && !adminLoading) return null;

  // Always render public routes immediately — no loading gate
  if (isPublic) return <>{children}</>;

  // Protected route — show nothing while auth loads or redirect fires
  if (isLoading || !user) return null;

  return <>{children}</>;
}