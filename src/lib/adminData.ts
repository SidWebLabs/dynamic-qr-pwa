import { adminApi } from "@/lib/adminApi";
import { buildAnalyticsQuery, buildDateQuery, type AdminDateFilterState } from "@/lib/adminDateFilter";

export type PaginationMeta = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type Paginated<T> = {
  items: T[];
  pagination: PaginationMeta;
};

export type ManagedUser = {
  id: string;
  name: string;
  mobile_no: string;
  max_account_limit: number;
  is_active: boolean;
  created_on: string;
  role?: { id: number; role_name: string };
};

export type AnalyticsOverview = {
  totalUsers: number;
  newUsersInPeriod: number;
  periodRevenue: number;
  periodQrCount: number;
};

export type AnalyticsRange = {
  period: string;
  from: string;
  to: string;
};

export type DayRevenue = { day: string; qr_count: number; revenue: number };

export type TopUser = {
  id: string;
  name: string;
  mobile_no: string;
  payment_count: number;
  total_revenue: number;
};

export type PaymentRow = {
  id: string;
  amount: number;
  created_on: string;
  owner_name: string;
  owner_upi_id: string;
  note: string | null;
  user_id: string;
  user_name: string;
  user_mobile: string;
};

export type AdminAnalytics = {
  range: AnalyticsRange;
  overview: AnalyticsOverview;
  revenueByDay: DayRevenue[];
  topUsers: TopUser[];
};

export type PaymentsResponse = Paginated<PaymentRow> & {
  range?: AnalyticsRange;
};

export async function fetchAnalytics(filter: AdminDateFilterState): Promise<AdminAnalytics> {
  const res = await adminApi.get<AdminAnalytics>(
    `/admin/analytics?${buildAnalyticsQuery(filter)}`
  );
  if (!res.data) throw new Error(res.message);
  return res.data;
}

export async function fetchUsersPage(page: number): Promise<Paginated<ManagedUser>> {
  const res = await adminApi.get<Paginated<ManagedUser>>(`/admin/users?page=${page}`);
  if (!res.data) throw new Error(res.message);
  return res.data;
}

export async function createUser(body: {
  name: string;
  mobile_no: string;
  pin: string;
  max_account_limit?: number;
}): Promise<ManagedUser> {
  const res = await adminApi.post<ManagedUser>("/admin/users", body);
  if (!res.data) throw new Error(res.message);
  return res.data;
}

export async function updateUser(
  id: string,
  body: Partial<{
    name: string;
    mobile_no: string;
    pin: string;
    max_account_limit: number;
    is_active: boolean;
  }>
): Promise<ManagedUser> {
  const res = await adminApi.patch<ManagedUser>(`/admin/users/${id}`, body);
  if (!res.data) throw new Error(res.message);
  return res.data;
}

export async function fetchPaymentsPage(
  filter: AdminDateFilterState,
  page: number
): Promise<PaymentsResponse> {
  const q = new URLSearchParams(buildDateQuery(filter));
  q.set("page", String(page));
  const res = await adminApi.get<PaymentsResponse>(`/admin/payments?${q.toString()}`);
  if (!res.data) throw new Error(res.message);
  return res.data;
}