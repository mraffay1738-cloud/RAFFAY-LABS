"use client";

import { useId, useMemo, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  dayLabel,
  formatPKR,
  formatSigned,
  monthLabel,
  monthOf,
  type Transaction,
} from "./model";

const PAGE = 40;

export function Ledger({
  transactions,
  month,
  onDelete,
}: {
  transactions: readonly Transaction[];
  month: string;
  onDelete: (tx: Transaction) => void;
}) {
  const uid = useId();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [type, setType] = useState<"all" | "income" | "expense">("all");
  const [limit, setLimit] = useState(PAGE);

  const monthRows = useMemo(
    () =>
      transactions
        .filter((t) => monthOf(t.date) === month)
        .sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1)),
    [transactions, month],
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return monthRows.filter(
      (t) =>
        (type === "all" || t.type === type) &&
        (category === "all" || t.category === category) &&
        (!q ||
          t.note.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          String(t.amount).includes(q)),
    );
  }, [monthRows, query, category, type]);

  const filtered = rows.length !== monthRows.length;
  const sum = rows.reduce((s, t) => s + (t.type === "income" ? t.amount : -t.amount), 0);
  const visible = rows.slice(0, limit);

  const ctl = "w-full border border-ink bg-paper px-3 py-2 text-sm";

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <label htmlFor={`${uid}-q`} className="sr-only">
            Search transactions
          </label>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" />
          <input
            id={`${uid}-q`}
            type="search"
            placeholder="Search notes, categories, amounts"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE);
            }}
            className={`${ctl} pl-9`}
          />
        </div>
        <div>
          <label htmlFor={`${uid}-type`} className="sr-only">
            Filter by type
          </label>
          <select
            id={`${uid}-type`}
            value={type}
            onChange={(e) => setType(e.target.value as typeof type)}
            className={ctl}
          >
            <option value="all">All types</option>
            <option value="expense">Expenses</option>
            <option value="income">Income</option>
          </select>
        </div>
        <div>
          <label htmlFor={`${uid}-cat`} className="sr-only">
            Filter by category
          </label>
          <select id={`${uid}-cat`} value={category} onChange={(e) => setCategory(e.target.value)} className={ctl}>
            <option value="all">All categories</option>
            <optgroup label="Expense">
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={`e-${c}`} value={c}>
                  {c}
                </option>
              ))}
            </optgroup>
            <optgroup label="Income">
              {INCOME_CATEGORIES.filter((c) => c !== "Other").map((c) => (
                <option key={`i-${c}`} value={c}>
                  {c}
                </option>
              ))}
            </optgroup>
          </select>
        </div>
      </div>

      <p className="label-mono mt-3 text-ink-3" aria-live="polite">
        {rows.length} {rows.length === 1 ? "entry" : "entries"}
        {filtered ? ` match · net ${sum >= 0 ? "+" : "−"}${formatPKR(sum)}` : ` in ${monthLabel(month, true)}`}
      </p>

      {rows.length === 0 ? (
        <div className="mt-3 border border-dashed border-rule px-4 py-10 text-center text-sm text-ink-3">
          {monthRows.length === 0
            ? `Nothing recorded for ${monthLabel(month, true)}. Add a transaction to start the ledger.`
            : "No transactions match these filters."}
        </div>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Transactions for {monthLabel(month, true)}</caption>
            <thead>
              <tr className="border-y border-ink">
                <th scope="col" className="label-mono w-16 py-2 pr-2 font-normal text-ink-3">
                  Date
                </th>
                <th scope="col" className="label-mono py-2 pr-2 font-normal text-ink-3">
                  Entry
                </th>
                <th scope="col" className="label-mono hidden py-2 pr-2 font-normal text-ink-3 md:table-cell">
                  Category
                </th>
                <th scope="col" className="label-mono py-2 pr-2 text-right font-normal text-ink-3">
                  PKR
                </th>
                <th scope="col" className="w-10 py-2">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((t) => (
                <tr key={t.id} className="group border-b border-rule hover:bg-paper-2">
                  <td className="py-2 pr-2 align-top font-mono text-xs whitespace-nowrap text-ink-3 tabular-nums">
                    {dayLabel(t.date)}
                  </td>
                  <td className="py-2 pr-2 align-top">
                    <span className="block leading-snug">{t.note || <span className="text-ink-3">{t.category}</span>}</span>
                    <span className="label-mono text-ink-3 md:hidden">{t.category}</span>
                  </td>
                  <td className="hidden py-2 pr-2 align-top md:table-cell">
                    <span className="label-mono inline-flex items-center gap-1.5 text-ink-2">
                      <span
                        aria-hidden
                        className={`inline-block size-2 ${t.type === "income" ? "bg-ink" : "bg-cobalt"}`}
                      />
                      {t.category}
                    </span>
                  </td>
                  <td
                    className={`py-2 pr-2 text-right align-top font-mono whitespace-nowrap tabular-nums ${
                      t.type === "income" ? "font-semibold text-ink" : "text-cobalt-ink"
                    }`}
                  >
                    {formatSigned(t.amount, t.type)}
                  </td>
                  <td className="py-1 text-right align-top">
                    <button
                      type="button"
                      onClick={() => onDelete(t)}
                      aria-label={`Delete ${t.type} ${t.note || t.category}, ${formatPKR(t.amount)}, ${dayLabel(t.date)}`}
                      className="inline-flex size-8 items-center justify-center text-ink-3 hover:bg-ink hover:text-paper"
                    >
                      <Trash2 aria-hidden className="size-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {rows.length > limit && (
        <button
          type="button"
          onClick={() => setLimit((l) => l + PAGE)}
          className="label-mono mt-3 w-full border border-ink px-3 py-2 hover:bg-ink hover:text-paper"
        >
          Show {Math.min(PAGE, rows.length - limit)} more of {rows.length - limit}
        </button>
      )}
    </div>
  );
}
