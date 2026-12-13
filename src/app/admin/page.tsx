"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FiActivity, FiTrendingUp, FiUsers, FiZap, FiRefreshCw } from "react-icons/fi";
import AdminPagination from "@/components/admin/AdminPagination";
import DateFilterDropdown from "@/components/admin/DateFilterDropdown";
import {
  fetchAnalytics,
  fetchPaymentsPage,
  type AdminAnalytics,
  type PaymentRow,
  type PaginationMeta,
} from "@/lib/adminData";
import { filterCacheKey, type AdminDateFilterState } from "@/lib/adminDateFilter";
import { usePageCache } from "@/hooks/usePageCache";
import { formatDateTime, formatINR, formatShortDate } from "@/lib/format";
import { ADMIN } from "@/lib/adminTheme";

const DEFAULT_FILTER: AdminDateFilterState = { period: "today" };

export default function AdminAnalyticsPage() {
  const [filter, setFilter] = useState<AdminDateFilterState>(DEFAULT_FILTER);
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [payMeta, setPayMeta] = useState<PaginationMeta | null>(null);
  const [payPage, setPayPage] = useState(1);

  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [loadingPayments, setLoadingPayments] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const analyticsCache = usePageCache<AdminAnalytics>();
  const paymentsCache = usePageCache<{ items: PaymentRow[]; pagination: PaginationMeta }>();

  const filterKey = filterCacheKey(filter);
  const prevFilterKey = useRef(filterKey);

  useEffect(() => {
    if (prevFilterKey.current !== filterKey) {
      prevFilterKey.current = filterKey;
      setPayPage(1);
      paymentsCache.clear();
    }
  }, [filterKey, paymentsCache]);

  const loadAnalytics = useCallback(async () => {
    const key = `analytics|${filterKey}`;
    const cached = analyticsCache.get(key);
    if (cached) {
      setData(cached);
      setLoadingAnalytics(false);
      return;
    }

    setError(null);
    setLoadingAnalytics(true);
    try {
      const result = await fetchAnalytics(filter);
      analyticsCache.set(key, result);
      setData(result);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load analytics.");
    } finally {
      setLoadingAnalytics(false);
    }
  }, [filter, filterKey, analyticsCache]);

  const loadPayments = useCallback(
    async (page: number) => {
      const key = `payments|${filterKey}|p${page}`;
      const cached = paymentsCache.get(key);
      if (cached) {
        setPayments(cached.items);
        setPayMeta(cached.pagination);
        setLoadingPayments(false);
        return;
      }

      setLoadingPayments(true);
      try {
        const result = await fetchPaymentsPage(filter, page);
        const pack = { items: result.items, pagination: result.pagination };
        paymentsCache.set(key, pack);
        setPayments(result.items);
        setPayMeta(result.pagination);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "Failed to load payments.");
      } finally {
        setLoadingPayments(false);
      }
    },
    [filter, filterKey, paymentsCache]
  );

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  useEffect(() => {
    loadPayments(payPage);
  }, [loadPayments, payPage]);

  const refreshAll = () => {
    analyticsCache.clear();
    paymentsCache.clear();
    loadAnalytics();
    loadPayments(payPage);
  };

  const maxBar = useMemo(() => {
    if (!data?.revenueByDay?.length) return 1;
    return Math.max(...data.revenueByDay.map((d) => d.revenue), 1);
  }, [data]);

  const o = data?.overview;
  const busy = loadingAnalytics || loadingPayments;

  return (
    <div className="space-y-6">
      <motion className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <DateFilterDropdown value={filter} onChange={setFilter} />
        <button
          type="button"
          onClick={refreshAll}
          disabled={busy}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50 shadow-sm h-11"
        >
          <FiRefreshCw size={16} className={busy ? "animate-spin" : ""} />
          Refresh
        </button>
      </motion>

      {error && (
        <p className="text-sm text-rose-700 bg-rose-50 border border-rose-100 rounded-lg px-4 py-3">
          {error}
        </p>
      )}

      {data?.range && (
        <p className="text-xs text-slate-500">
          Period (IST): {data.range.from}
          {data.range.from !== data.range.to && ` → ${data.range.to}`}
        </p>
      )}

      <motion className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Kpi icon={FiTrendingUp} label="Period revenue" value={o ? formatINR(o.periodRevenue) : "—"} loading={loadingAnalytics && !o} />
        <Kpi icon={FiZap} label="QR payments" value={o ? String(o.periodQrCount) : "—"} loading={loadingAnalytics && !o} />
        <Kpi icon={FiUsers} label="Total users" value={o ? String(o.totalUsers) : "—"} loading={loadingAnalytics && !o} />
        <Kpi icon={FiActivity} label="New users" value={o ? String(o.newUsersInPeriod) : "—"} sub="In range" loading={loadingAnalytics && !o} />
      </motion>

      <motion className="grid lg:grid-cols-5 gap-4 lg:gap-6">
        <section className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 mb-1">Revenue by date</h2>
          <p className="text-xs text-slate-500 mb-6">Daily QR totals (₹)</p>
          {loadingAnalytics && !data ? (
            <div className="h-48 rounded-lg bg-slate-100 animate-pulse" />
          ) : !data?.revenueByDay.length ? (
            <p className="text-sm text-slate-500 py-12 text-center">No payments in this range.</p>
          ) : (
            <div className="flex items-end gap-1 sm:gap-2 h-44">
              {data.revenueByDay.map((row) => {
                const h = Math.max(8, (row.revenue / maxBar) * 100);
                return (
                  <div key={row.day} className="flex-1 min-w-0 flex flex-col items-center gap-2 group">
                    <span className="text-[10px] opacity-0 group-hover:opacity-100 truncate w-full text-center" style={{ color: ADMIN.navy }}>
                      {formatINR(row.revenue)}
                    </span>
                    <div
                      className="w-full rounded-t-md"
                      style={{
                        height: `${h}%`,
                        background: `linear-gradient(180deg, ${ADMIN.blue} 0%, ${ADMIN.navy} 100%)`,
                      }}
                    />
                    <span className="text-[9px] sm:text-[10px] text-slate-500 truncate w-full text-center">
                      {formatShortDate(row.day)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 mb-1">Top users</h2>
          <p className="text-xs text-slate-500 mb-4">By amount in range</p>
          <ul className="space-y-3 max-h-52 overflow-y-auto pr-1">
            {data?.topUsers.map((u, i) => (
              <li key={u.id} className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 truncate">{u.name}</p>
                  <p className="text-xs text-slate-500">{u.payment_count} payments</p>
                </div>
                <span className="text-sm font-semibold text-emerald-600 shrink-0">{formatINR(u.total_revenue)}</span>
              </li>
            ))}
          </ul>
        </section>
      </motion>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Payment history</h2>
            <p className="text-xs text-slate-500">20 per page</p>
          </div>
          {payMeta && (
            <p className="text-xs text-slate-500">
              {payMeta.total} record{payMeta.total === 1 ? "" : "s"}
            </p>
          )}
        </div>

        {loadingPayments && payments.length === 0 ? (
          <p className="p-8 text-center text-slate-500 text-sm">Loading payments…</p>
        ) : payments.length === 0 ? (
          <p className="p-8 text-center text-slate-500 text-sm">No payments in this range.</p>
        ) : (
          <>
            <motion className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100">
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">User</th>
                    <th className="px-5 py-3 font-medium">UPI / Owner</th>
                    <th className="px-5 py-3 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50/80">
                      <td className="px-5 py-3 text-slate-600 whitespace-nowrap">{formatDateTime(p.created_on)}</td>
                      <td className="px-5 py-3">
                        <p className="text-slate-900 font-medium">{p.user_name}</p>
                        <p className="text-xs text-slate-500 font-mono">{p.user_mobile}</p>
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        <p className="truncate max-w-[200px]">{p.owner_name}</p>
                        <p className="text-xs text-slate-400 truncate">{p.owner_upi_id}</p>
                      </td>
                      <td className="px-5 py-3 text-right font-semibold text-emerald-600">{formatINR(p.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion>
            <motion className="md:hidden divide-y divide-slate-100">
              {payments.map((p) => (
                <div key={p.id} className="p-4">
                  <div className="flex justify-between gap-2 mb-1">
                    <p className="font-medium text-slate-900">{p.user_name}</p>
                    <p className="font-semibold text-emerald-600">{formatINR(p.amount)}</p>
                  </div>
                  <p className="text-xs text-slate-500">{formatDateTime(p.created_on)}</p>
                </div>
              ))}
            </motion>
          </>
        )}

        {payMeta && (
          <AdminPagination
            page={payMeta.page}
            totalPages={payMeta.totalPages}
            disabled={loadingPayments}
            onPageChange={(p) => {
              if (p !== payPage) setPayPage(p);
            }}
          />
        )}
      </section>
    </div>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
  sub,
  loading,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  value: string;
  sub?: string;
  loading?: boolean;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
      <div className="flex items-center gap-2 text-slate-500 mb-2">
        <Icon size={16} style={{ color: ADMIN.navy }} />
        <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
      </div>
      {loading ? (
        <div className="h-8 w-24 bg-slate-100 rounded animate-pulse" />
      ) : (
        <>
          <p className="text-xl sm:text-2xl font-bold" style={{ fontFamily: ADMIN.heading, color: ADMIN.navy }}>
            {value}
          </p>
          {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
        </>
      )}
    </div>
  );
}

function motion({ className, children }: { className?: string; children?: React.ReactNode }) {
  return <div className={className}>{children}</div>;
}