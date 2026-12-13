export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function ymdFromParts(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function parseYmd(ymd: string) {
  const [y, m, d] = ymd.split("-").map(Number);
  return { y, m: m - 1, d };
}

export function daysInMonth(y: number, m: number) {
  return new Date(y, m + 1, 0).getDate();
}

export function formatLongDate(ymd: string) {
  const { y, m, d } = parseYmd(ymd);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(y, m, d));
}

export function formatShortDisplay(ymd: string) {
  const { y, m, d } = parseYmd(ymd);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(y, m, d));
}

/** Sunday-start calendar cells for a month */
export function buildMonthGrid(year: number, month: number) {
  const firstDow = new Date(year, month, 1).getDay();
  const total = daysInMonth(year, month);
  const cells: { day: number | null; ymd: string | null }[] = [];

  for (let i = 0; i < firstDow; i++) cells.push({ day: null, ymd: null });

  for (let d = 1; d <= total; d++) {
    cells.push({ day: d, ymd: ymdFromParts(year, month, d) });
  }

  while (cells.length % 7 !== 0) cells.push({ day: null, ymd: null });

  return cells;
}

export function todayYmdLocal() {
  const n = new Date();
  return ymdFromParts(n.getFullYear(), n.getMonth(), n.getDate());
}

export function compareYmd(a: string, b: string) {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}