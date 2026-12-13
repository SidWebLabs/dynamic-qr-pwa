export type AdminDatePeriod =
  | "all"
  | "today"
  | "yesterday"
  | "7d"
  | "30d"
  | "this_month"
  | "last_month"
  | "this_year"
  | "last_year"
  | "custom";

export type AdminDateFilterState = {
  period: AdminDatePeriod;
  from?: string;
  to?: string;
};

export const DROPDOWN_PERIODS: AdminDatePeriod[] = [
  "all",
  "today",
  "yesterday",
  "7d",
  "30d",
  "this_month",
  "last_month",
  "custom",
];

export const DATE_PERIOD_LABELS: Record<AdminDatePeriod, string> = {
  all: "All",
  today: "Today",
  yesterday: "Yesterday",
  "7d": "Last 7 Days",
  "30d": "Last 30 Days",
  this_month: "This Month",
  last_month: "Last Month",
  this_year: "This Year",
  last_year: "Last Year",
  custom: "Custom Range",
};

export function filterCacheKey(filter: AdminDateFilterState): string {
  return JSON.stringify({
    period: filter.period,
    from: filter.from ?? "",
    to: filter.to ?? "",
  });
}

export function getFilterDisplayLabel(filter: AdminDateFilterState): string {
  if (filter.period === "custom" && filter.from) {
    if (filter.to && filter.to !== filter.from) {
      return `${formatNice(filter.from)} – ${formatNice(filter.to)}`;
    }
    return formatNice(filter.from);
  }
  return DATE_PERIOD_LABELS[filter.period];
}

function formatNice(ymd: string) {
  try {
    const [y, m, d] = ymd.split("-").map(Number);
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(y, m - 1, d));
  } catch {
    return ymd;
  }
}

export function buildAnalyticsQuery(filter: AdminDateFilterState): string {
  return buildDateQuery(filter);
}

export function buildDateQuery(filter: AdminDateFilterState): string {
  const q = new URLSearchParams();
  q.set("period", filter.period);
  if (filter.period === "custom") {
    if (filter.from) q.set("from", filter.from);
    if (filter.to) q.set("to", filter.to);
  }
  return q.toString();
}