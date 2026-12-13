"use client";

import { useCallback, useEffect, useState } from "react";
import { FiEdit2, FiPlus, FiRefreshCw, FiUser } from "react-icons/fi";
import AddUserModal, { type AddUserForm } from "@/components/admin/AddUserModal";
import EditUserModal from "@/components/admin/EditUserModal";
import AdminPagination from "@/components/admin/AdminPagination";
import {
  createUser,
  fetchUsersPage,
  updateUser,
  type ManagedUser,
  type PaginationMeta,
} from "@/lib/adminData";
import { usePageCache } from "@/hooks/usePageCache";
import { formatShortDate } from "@/lib/format";
import { ADMIN } from "@/lib/adminTheme";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editUser, setEditUser] = useState<ManagedUser | null>(null);

  const cache = usePageCache<{ items: ManagedUser[]; pagination: PaginationMeta }>();

  const load = useCallback(
    async (p: number) => {
      const key = `users|p${p}`;
      const cached = cache.get(key);
      if (cached) {
        setUsers(cached.items);
        setMeta(cached.pagination);
        setLoading(false);
        return;
      }

      setError(null);
      setLoading(true);
      try {
        const result = await fetchUsersPage(p);
        cache.set(key, { items: result.items, pagination: result.pagination });
        setUsers(result.items);
        setMeta(result.pagination);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "Failed to load users.");
      } finally {
        setLoading(false);
      }
    },
    [cache]
  );

  useEffect(() => {
    load(page);
  }, [load, page]);

  const refresh = () => {
    cache.clear();
    load(page);
  };

  const handleCreate = async (form: AddUserForm) => {
    await createUser(form);
    cache.clear();
    setPage(1);
    load(1);
  };

  const handleUpdate = async (id: string, body: Parameters<typeof updateUser>[1]) => {
    await updateUser(id, body);
    cache.clear();
    load(page);
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <p className="text-sm text-slate-500">
          {meta ? `${meta.total} user${meta.total === 1 ? "" : "s"}` : "Users"} · 20 per page
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50 shadow-sm"
          >
            <FiRefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-semibold"
            style={{ backgroundColor: ADMIN.navy, fontFamily: ADMIN.heading }}
          >
            <FiPlus size={18} /> Add user
          </button>
        </div>
      </div>

      {error && (
        <p className="mb-4 text-sm text-rose-700 bg-rose-50 border border-rose-100 rounded-lg px-4 py-3">
          {error}
        </p>
      )}

      {loading && users.length === 0 ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dashed border-slate-300 bg-white">
          <div
            className="w-14 h-14 mx-auto mb-4 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: ADMIN.selectedBg, color: ADMIN.navy }}
          >
            <FiUser size={28} />
          </div>
          <h2 className="text-lg font-semibold text-slate-900 mb-2">No users yet</h2>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm"
            style={{ backgroundColor: ADMIN.navy, fontFamily: ADMIN.heading }}
          >
            <FiPlus size={16} /> Add user
          </button>
        </div>
      ) : (
        <>
          <motion className="hidden md:block rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Mobile</th>
                  <th className="px-5 py-3 font-medium">Accounts</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Joined</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-medium text-slate-900">{u.name}</td>
                    <td className="px-5 py-3.5 font-mono text-slate-600">{u.mobile_no}</td>
                    <td className="px-5 py-3.5 text-slate-600">{u.max_account_limit}</td>
                    <td className="px-5 py-3.5">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${u.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                        {u.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">{formatShortDate(u.created_on)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setEditUser(u)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium hover:opacity-90"
                        style={{ color: ADMIN.navy, backgroundColor: ADMIN.selectedBg }}
                      >
                        <FiEdit2 size={14} /> Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion>

          <motion className="md:hidden space-y-3">
            {users.map((u) => (
              <article key={u.id} className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm flex gap-3">
                <div
                  className="w-11 h-11 rounded-lg font-bold flex items-center justify-center shrink-0"
                  style={{ backgroundColor: ADMIN.selectedBg, color: ADMIN.navy }}
                >
                  {u.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 truncate">{u.name}</p>
                  <p className="text-sm font-mono text-slate-500">{u.mobile_no}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditUser(u)}
                  className="self-center p-2 rounded-lg"
                  style={{ color: ADMIN.navy, backgroundColor: ADMIN.selectedBg }}
                >
                  <FiEdit2 size={18} />
                </button>
              </article>
            ))}
          </motion>

          {meta && (
            <AdminPagination
              page={meta.page}
              totalPages={meta.totalPages}
              disabled={loading}
              onPageChange={(p) => {
                if (p !== page) setPage(p);
              }}
            />
          )}
        </>
      )}

      <AddUserModal open={addOpen} onClose={() => setAddOpen(false)} onSubmit={handleCreate} />
      <EditUserModal user={editUser} onClose={() => setEditUser(null)} onSubmit={handleUpdate} />
    </>
  );
}

function motion({ className, children }: { className?: string; children?: React.ReactNode }) {
  return <div className={className}>{children}</div>;
}