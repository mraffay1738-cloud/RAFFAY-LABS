/* Pure analytics over the ledger. Everything is derived from data + ANCHOR_DATE. */
import {
  ANCHOR_DATE,
  ANCHOR_MONTH,
  EXPENSE_CATEGORIES,
  daysInMonth,
  formatPKR,
  monthLabel,
  monthOf,
  ordinal,
  shiftMonth,
  dayLabel,
  type Budget,
  type ExpenseCategory,
  type Transaction,
} from "./model";

export interface MonthTotals {
  month: string;
  income: number;
  expense: number;
}

export function totalsFor(txs: readonly Transaction[], month: string): MonthTotals {
  let income = 0;
  let expense = 0;
  for (const t of txs) {
    if (monthOf(t.date) !== month) continue;
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  }
  return { month, income, expense };
}

export function byCategory(
  txs: readonly Transaction[],
  month: string,
): Record<ExpenseCategory, number> {
  const out = Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c, 0])) as Record<
    ExpenseCategory,
    number
  >;
  for (const t of txs) {
    if (t.type !== "expense" || monthOf(t.date) !== month) continue;
    const c = (EXPENSE_CATEGORIES as readonly string[]).includes(t.category)
      ? (t.category as ExpenseCategory)
      : "Other";
    out[c] += t.amount;
  }
  return out;
}

export function dailySpend(txs: readonly Transaction[], month: string): number[] {
  const days = new Array<number>(daysInMonth(month)).fill(0);
  for (const t of txs) {
    if (t.type !== "expense" || monthOf(t.date) !== month) continue;
    days[Number(t.date.slice(8, 10)) - 1] += t.amount;
  }
  return days;
}

export function lastMonths(txs: readonly Transaction[], month: string, n = 6): MonthTotals[] {
  const out: MonthTotals[] = [];
  for (let i = n - 1; i >= 0; i--) out.push(totalsFor(txs, shiftMonth(month, -i)));
  return out;
}

/**
 * How many days of the month have "happened". The demo is anchored to
 * ANCHOR_DATE: the anchor month is in progress, earlier months are complete,
 * later months count up to their latest transaction.
 */
export function elapsedDays(txs: readonly Transaction[], month: string): number {
  const total = daysInMonth(month);
  if (month < ANCHOR_MONTH) return total;
  if (month === ANCHOR_MONTH) {
    const latest = txs
      .filter((t) => monthOf(t.date) === month)
      .reduce((m, t) => Math.max(m, Number(t.date.slice(8, 10))), 0);
    return Math.max(Number(ANCHOR_DATE.slice(8, 10)), latest);
  }
  return txs
    .filter((t) => monthOf(t.date) === month)
    .reduce((m, t) => Math.max(m, Number(t.date.slice(8, 10))), 0);
}

/** Monthly fixed costs, excluded from the day-to-day pace. */
export const FIXED_CATEGORIES: readonly ExpenseCategory[] = ["Bills", "Mobile & Internet"];

export interface Insight {
  id: string;
  tone: "neutral" | "good" | "warn";
  text: string;
}

function pctChange(now: number, before: number): number | null {
  if (before <= 0) return null;
  return Math.round(((now - before) / before) * 100);
}

export function buildInsights(
  txs: readonly Transaction[],
  month: string,
  budget: Budget,
): Insight[] {
  const out: Insight[] = [];
  const cur = totalsFor(txs, month);
  const prevMonth = shiftMonth(month, -1);
  const prev = totalsFor(txs, prevMonth);
  const cats = byCategory(txs, month);
  const prevCats = byCategory(txs, prevMonth);
  const days = daysInMonth(month);
  const elapsed = elapsedDays(txs, month);
  const inProgress = elapsed > 0 && elapsed < days;

  if (cur.expense === 0 && cur.income === 0) {
    return [
      {
        id: "empty",
        tone: "neutral",
        text: `No transactions in ${monthLabel(month, true)} yet. Add one to see insights.`,
      },
    ];
  }

  // 1. Top category share + change
  const ranked = (Object.entries(cats) as [ExpenseCategory, number][])
    .filter(([c, v]) => v > 0 && !FIXED_CATEGORIES.includes(c))
    .sort((a, b) => b[1] - a[1]);
  if (ranked.length && cur.expense > 0) {
    const [top, amt] = ranked[0];
    const variable = ranked.reduce((s, [, v]) => s + v, 0);
    const share = Math.round((amt / variable) * 100);
    let text = `${top} is ${share}% of this month's day-to-day spending (${formatPKR(amt)})`;
    // Compare like-for-like as a daily rate, since the month may be partial.
    if (prevCats[top] > 0 && elapsed > 0) {
      const ch = pctChange(amt / elapsed, prevCats[top] / daysInMonth(prevMonth));
      if (ch !== null && Math.abs(ch) >= 3)
        text += `, ${ch > 0 ? "up" : "down"} ${Math.abs(ch)}% a day vs last month`;
      else text += `, about the same daily rate as last month`;
    }
    out.push({ id: "top", tone: "neutral", text: `${text}.` });
  }

  // 2. Budget pace
  if (budget.total > 0 && cur.expense > 0) {
    if (cur.expense > budget.total) {
      out.push({
        id: "pace",
        tone: "warn",
        text: `You are over this month's budget by ${formatPKR(cur.expense - budget.total)}.`,
      });
    } else if (inProgress) {
      const fixed = FIXED_CATEGORIES.reduce((s, c) => s + cats[c], 0);
      const perDay = (cur.expense - fixed) / elapsed;
      const projected = Math.round(fixed + perDay * days);
      if (projected > budget.total && perDay > 0) {
        const crossDay = Math.min(days, Math.ceil((budget.total - fixed) / perDay));
        out.push({
          id: "pace",
          tone: "warn",
          text: `At this pace (${formatPKR(perDay)} a day, plus fixed bills) you'll exceed your budget by ${formatPKR(
            projected - budget.total,
          )} around the ${ordinal(crossDay)}.`,
        });
      } else {
        const room = Math.floor((budget.total - cur.expense) / Math.max(1, days - elapsed));
        out.push({
          id: "pace",
          tone: "good",
          text: `On track: you can spend about ${formatPKR(room)} a day for the rest of the month and stay within budget.`,
        });
      }
    } else {
      out.push({
        id: "pace",
        tone: "good",
        text: `You finished ${formatPKR(budget.total - cur.expense)} under budget.`,
      });
    }
  }

  // 3. Category limits
  const over = (Object.entries(budget.categories) as [ExpenseCategory, number][])
    .filter(([c, lim]) => lim > 0 && cats[c] > lim)
    .map(([c, lim]) => `${c} (${formatPKR(cats[c] - lim)} over)`);
  if (over.length) {
    out.push({
      id: "limits",
      tone: "warn",
      text: `Over the category limit: ${over.join(", ")}.`,
    });
  }

  // 4. Biggest expense
  const biggest = txs
    .filter(
      (t) =>
        t.type === "expense" &&
        monthOf(t.date) === month &&
        !(FIXED_CATEGORIES as readonly string[]).includes(t.category),
    )
    .reduce<Transaction | null>((m, t) => (!m || t.amount > m.amount ? t : m), null);
  if (biggest) {
    out.push({
      id: "biggest",
      tone: "neutral",
      text: `Your biggest expense outside fixed bills was ${biggest.note ? `"${biggest.note}"` : biggest.category} (${biggest.category}) on ${dayLabel(
        biggest.date,
      )}: ${formatPKR(biggest.amount)}.`,
    });
  }

  // 5. Daily average vs last month
  if (elapsed > 0 && prev.expense > 0) {
    const fixedOf = (c: Record<ExpenseCategory, number>) =>
      FIXED_CATEGORIES.reduce((s, k) => s + c[k], 0);
    const avg = (cur.expense - fixedOf(cats)) / elapsed;
    const prevAvg = (prev.expense - fixedOf(prevCats)) / daysInMonth(prevMonth);
    const ch = pctChange(avg, prevAvg);
    if (ch !== null && Math.abs(ch) >= 3) {
      out.push({
        id: "avg",
        tone: ch > 0 ? "warn" : "good",
        text: `Day-to-day spending (excluding bills) averages ${formatPKR(avg)} a day, ${Math.abs(ch)}% ${
          ch > 0 ? "more" : "less"
        } than in ${monthLabel(prevMonth, true)}.`,
      });
    }
  }

  // 6. Savings
  if (cur.income > 0) {
    const saved = cur.income - cur.expense;
    const rate = Math.round((saved / cur.income) * 100);
    out.push({
      id: "save",
      tone: saved >= 0 ? "good" : "warn",
      text:
        saved >= 0
          ? `So far you've kept ${rate}% of this month's income (${formatPKR(saved)}).`
          : `Spending is ahead of income by ${formatPKR(-saved)} this month.`,
    });
  }

  return out;
}

export function toCSV(txs: readonly Transaction[]): string {
  const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const rows = [...txs]
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
    .map((t) => [t.date, t.type, String(t.amount), esc(t.category), esc(t.note)].join(","));
  return ["date,type,amount_pkr,category,note", ...rows].join("\n");
}
