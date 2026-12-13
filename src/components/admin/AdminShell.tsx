"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FiMenu,
  FiX,
  FiUsers,
  FiLogOut,
  FiPieChart,
  FiShield,
} from "react-icons/fi";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { ADMIN } from "@/lib/adminTheme";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: FiPieChart, exact: true },
  { href: "/admin/users", label: "Users", icon: FiUsers, exact: false },
];

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  "/admin": {
    title: "Analytics",
    subtitle: "Revenue, QR volume, and performance",
  },
  "/admin/users": {
    title: "Users",
    subtitle: "Create, edit, and manage app users",
  },
};

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { admin, logout } = useAdminAuth();
  const pathname = usePathname();
  const router = useRouter();

  const meta = PAGE_TITLES[pathname] ?? PAGE_TITLES["/admin"];

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const handleLogout = () => {
    logout();
    router.replace("/admin/login");
  };

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <nav className="flex flex-col gap-0.5 p-3">
      {NAV.map(({ href, label, icon: Icon, exact }) => {
        const active = isActive(href, exact);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={`flex mb-2 items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              active ? "text-white" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
            style={
              active
                ? { backgroundColor: ADMIN.navy, fontFamily: ADMIN.heading }
                : { fontFamily: ADMIN.body }
            }
          >
            <Icon size={18} className={active ? "text-white" : "text-slate-400"} />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  const sidebarBody = (
    <>
      <div className="p-5 border-b border-slate-200 shrink-0">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shadow-sm"
            style={{ background: `linear-gradient(135deg, ${ADMIN.navyDeep} 0%, ${ADMIN.navy} 100%)` }}
          >
            <FiShield size={20} className="text-white" />
          </div>
          <div>
            <p className="font-semibold text-sm" style={{ fontFamily: ADMIN.heading, color: ADMIN.navy }}>
              QR Pay Admin
            </p>
            <p className="text-[11px] text-slate-500 uppercase tracking-wider">Dashboard</p>
          </div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto min-h-0">
        <NavLinks onNavigate={() => setSidebarOpen(false)} />
      </div>
      <div className="p-4 border-t border-slate-200 shrink-0 bg-slate-50/80">
        <div className="px-2 mb-3">
          <p className="text-sm font-medium text-slate-900 truncate" style={{ fontFamily: ADMIN.heading }}>
            {admin?.name}
          </p>
          <p className="text-xs text-slate-500 font-mono">{admin?.mobile_no}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm text-rose-700 bg-rose-50 border border-rose-100 hover:bg-rose-100 transition-colors"
        >
          <FiLogOut size={16} /> Sign out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#f4f6fb] text-slate-900 flex">
      <aside className="hidden lg:flex w-[260px] shrink-0 flex-col sticky top-0 h-screen border-r border-slate-200 bg-white">
        {sidebarBody}
      </aside>

      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-slate-900/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-[min(280px,88vw)] flex flex-col bg-white border-r border-slate-200 shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-slate-200 shrink-0">
              <span className="font-semibold" style={{ fontFamily: ADMIN.heading, color: ADMIN.navy }}>
                Menu
              </span>
              <button type="button" onClick={() => setSidebarOpen(false)} className="p-2 text-slate-500">
                <FiX size={22} />
              </button>
            </div>
            {sidebarBody}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <header className="sticky top-0 z-40 flex items-center gap-3 px-4 py-4 lg:px-8 border-b border-slate-200 bg-white/95 backdrop-blur-md">
          <button
            type="button"
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            onClick={() => setSidebarOpen(true)}
          >
            <FiMenu size={22} />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-semibold truncate" style={{ fontFamily: ADMIN.heading, color: ADMIN.navy }}>
              {meta.title}
            </h1>
            <p className="text-sm text-slate-500 hidden sm:block">{meta.subtitle}</p>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}