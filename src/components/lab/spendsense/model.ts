/* SpendSense: types, categories, formatting and date helpers (pure, no side effects). */

export const ANCHOR_DATE = "2026-12-11";
export const ANCHOR_MONTH = ANCHOR_DATE.slice(0, 7);

export type TxType = "income" | "expense";

export const EXPENSE_CATEGORIES = [
  "Food",
  "Transport",
  "Education",
  "Mobile & Internet",
  "Shopping",
  "Bills",
  "Health",
  "Entertainment",
  "Other",
] as const;

export const INCOME_CATEGORIES = ["Allowance", "Freelance", "Scholarship", "Other"] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export type IncomeCategory = (typeof INCOME_CATEGORIES)[number];

export interface Transaction {
  id: string;
  type: TxType;
  /** Whole rupees, always positive. */
  amount: number;
  category: string;
  note: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
}

export interface Budget {
  /** Overall monthly expense budget in PKR; 0 = not set. */
  total: number;
  /** Optional per-category monthly limits. */
  categories: Partial<Record<ExpenseCategory, number>>;
}

export interface SpendState {
  version: 1;
  transactions: Transaction[];
  budget: Budget;
}

export function categoriesFor(type: TxType): readonly string[] {
  return type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

export function isExpenseCategory(c: string): c is ExpenseCategory {
  return (EXPENSE_CATEGORIES as readonly string[]).includes(c);
}

/* ---------- Formatting (fixed locale so server and client agree) ---------- */

const nf = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function formatPKR(n: number): string {
  return `Rs ${nf.format(Math.round(Math.abs(n)))}`;
}

export function formatSigned(n: number, type: TxType): string {
  return `${type === "income" ? "+" : "−"}${nf.format(Math.round(Math.abs(n)))}`;
}

export function formatCompact(n: number): string {
  if (n >= 1000) {
    const k = n / 1000;
    return `${Number.isInteger(k) ? k : k.toFixed(1)}K`;
  }
  return nf.format(n);
}

/* ---------- Dates (string arithmetic in UTC, never "now") ---------- */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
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

export function monthOf(date: string): string {
  return date.slice(0, 7);
}

export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const idx = y * 12 + (m - 1) + delta;
  const ny = Math.floor(idx / 12);
  const nm = (idx % 12) + 1;
  return `${ny}-${String(nm).padStart(2, "0")}`;
}

export function daysInMonth(month: string): number {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export function monthLabel(month: string, long = false): string {
  const [y, m] = month.split("-").map(Number);
  return `${(long ? MONTHS_LONG : MONTHS)[m - 1]} ${y}`;
}

export function shortMonth(month: string): string {
  return MONTHS[Number(month.slice(5, 7)) - 1];
}

export function dayLabel(date: string): string {
  const d = Number(date.slice(8, 10));
  return `${d} ${MONTHS[Number(date.slice(5, 7)) - 1]}`;
}

export function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
}

export function isValidISODate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1) return false;
  return d <= daysInMonth(`${y}-${String(m).padStart(2, "0")}`);
}
