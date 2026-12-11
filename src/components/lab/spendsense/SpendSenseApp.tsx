"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Download,
  Eraser,
  RotateCcw,
  X,
} from "lucide-react";
import { actions, useSpendState } from "./store";
import {
  ANCHOR_MONTH,
  daysInMonth,
  formatPKR,
  formatSigned,
  monthLabel,
  monthOf,
  shiftMonth,
  type Transaction,
} from "./model";
import {
  buildInsights,
  byCategory,
  dailySpend,
  elapsedDays,
  lastMonths,
  toCSV,
  totalsFor,
} from "./analytics";
import { TransactionForm } from "./TransactionForm";
import { Ledger } from "./Ledger";
import { BudgetPanel } from "./BudgetPanel";
import { CategoryBars, DailyChart, MonthlyChart } from "./charts";

interface Toast {
  key: number;
  message: string;
  undo?: Transaction;
}

function Panel({
  index,
  title,
  aside,
  children,
  className = "",
}: {
  index: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={`border border-ink bg-paper ${className}`}>
      <header className="flex items-center justify-between gap-3 border-b border-ink px-4 py-2.5">
        <h2 id={id} className="flex items-baseline gap-2 font-semibold tracking-tight">
          <span className="label-mono text-ink-3">{index}</span>
          {title}
        </h2>
        {aside}
      </header>
      <div className="p-4">{children}</div>
    </section>
  );
}

export function SpendSenseApp() {
  const state = useSpendState();
  const { transactions, budget } = state;
  const [month, setMonth] = useState(ANCHOR_MONTH);
  const [toast, setToast] = useState<Toast | null>(null);
  const [confirm, setConfirm] = useState<"clear" | "reset" | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const toastSeq = useRef(0);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), toast.undo ? 7000 : 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const showToast = (message: string, undo?: Transaction) => {
    toastSeq.current += 1;
    setToast({ key: toastSeq.current, message, undo });
  };

  const totals = useMemo(() => totalsFor(transactions, month), [transactions, month]);
  const cats = useMemo(() => byCategory(transactions, month), [transactions, month]);
  const daily = useMemo(() => dailySpend(transactions, month), [transactions, month]);
  const history = useMemo(() => lastMonths(transactions, month, 6), [transactions, month]);
  const elapsed = useMemo(() => elapsedDays(transactions, month), [transactions, month]);
  const insights = useMemo(() => buildInsights(transactions, month, budget), [transactions, month, budget]);

  const days = daysInMonth(month);
  const pace = elapsed > 0 && elapsed < days ? elapsed / days : undefined;
  const balance = totals.income - totals.expense;
  const incomeCount = transactions.filter((t) => t.type === "income" && monthOf(t.date) === month).length;
  const overBudget = budget.total > 0 && totals.expense > budget.total;

  function handleAdd(tx: Transaction) {
    actions.addTransaction(tx);
    const m = monthOf(tx.date);
    if (m !== month) setMonth(m);
    showToast(
      `Added ${tx.type === "income" ? "income" : "expense"} ${formatPKR(tx.amount)} (${tx.category})${
        m !== month ? `, now showing ${monthLabel(m, true)}` : ""
      }.`,
    );
  }

  function handleDelete(tx: Transaction) {
    actions.removeTransaction(tx.id);
    showToast(`Deleted ${tx.note || tx.category}, ${formatPKR(tx.amount)}.`, tx);
  }

  function handleUndo() {
    if (toast?.undo) {
      actions.restoreTransaction(toast.undo);
      showToast("Transaction restored.");
    }
  }

  function exportCSV() {
    const blob = new Blob([toCSV(transactions)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "spendsense-transactions.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Exported ${transactions.length} transactions to CSV.`);
  }

  function askConfirm(kind: "clear" | "reset") {
    setConfirm(kind);
    dialogRef.current?.showModal();
  }

  function doConfirm() {
    if (confirm === "clear") {
      actions.clearAll();
      showToast("All transactions cleared.");
    } else if (confirm === "reset") {
      actions.resetToSample();
      setMonth(ANCHOR_MONTH);
      showToast("Sample data restored.");
    }
    dialogRef.current?.close();
  }

  const btn =
    "label-mono inline-flex items-center gap-1.5 border border-ink px-2.5 py-2 hover:bg-ink hover:text-paper";

  return (
    <div className="bg-grid">
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8">
        {/* ---------- Masthead ---------- */}
        <div className="flex flex-col gap-4 border-b border-ink pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="label-mono text-ink-3">Personal ledger · PKR</p>
            <h1 className="mt-1 text-4xl font-extrabold tracking-[-0.04em] sm:text-5xl">
              SpendSense <span className="font-serif text-3xl font-normal tracking-normal italic sm:text-4xl">journal</span>
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-stretch border border-ink bg-paper" role="group" aria-label="Month">
              <button
                type="button"
                onClick={() => setMonth((m) => shiftMonth(m, -1))}
                aria-label={`Previous month, ${monthLabel(shiftMonth(month, -1), true)}`}
                className="px-2.5 hover:bg-ink hover:text-paper"
              >
                <ChevronLeft aria-hidden className="size-4" />
              </button>
              <span
                aria-live="polite"
                className="min-w-36 border-x border-ink px-3 py-2 text-center font-mono text-sm tabular-nums"
              >
                {monthLabel(month, true)}
              </span>
              <button
                type="button"
                onClick={() => setMonth((m) => shiftMonth(m, 1))}
                aria-label={`Next month, ${monthLabel(shiftMonth(month, 1), true)}`}
                className="px-2.5 hover:bg-ink hover:text-paper"
              >
                <ChevronRight aria-hidden className="size-4" />
              </button>
            </div>
            {month !== ANCHOR_MONTH && (
              <button type="button" onClick={() => setMonth(ANCHOR_MONTH)} className={btn}>
                Latest
              </button>
            )}
            <button type="button" onClick={exportCSV} className={btn}>
              <Download aria-hidden className="size-3.5" />
              CSV
            </button>
            <button type="button" onClick={() => askConfirm("reset")} className={btn}>
              <RotateCcw aria-hidden className="size-3.5" />
              Sample data
            </button>
            <button type="button" onClick={() => askConfirm("clear")} className={btn}>
              <Eraser aria-hidden className="size-3.5" />
              Clear all
            </button>
          </div>
        </div>

        {/* ---------- Figures ---------- */}
        <section aria-label={`Summary for ${monthLabel(month, true)}`} className="mt-6 grid border border-ink bg-paper sm:grid-cols-2 lg:grid-cols-4">
          <div className="border-b border-ink p-4 sm:col-span-2 sm:p-5 lg:col-span-2 lg:border-r lg:border-b-0">
            <p className="label-mono text-ink-3">Balance · {monthLabel(month)}</p>
            <p
              className={`display-xl mt-3 text-[clamp(2.75rem,9vw,5.5rem)] ${balance < 0 ? "text-signal" : "text-ink"}`}
            >
              {balance < 0 ? "−" : ""}
              {formatPKR(balance)}
            </p>
            <p className="mt-3 font-mono text-xs text-ink-3">
              {balance < 0 ? "Spending is ahead of income this month" : "Income minus expenses this month"}
            </p>
          </div>
          <div className="border-b border-ink p-4 sm:border-r sm:p-5 lg:border-b-0">
            <p className="label-mono text-ink-3">Income · Rs</p>
            <p className="mt-2 font-mono text-2xl font-semibold tabular-nums sm:text-3xl">{formatSigned(totals.income, "income")}</p>
            <p className="mt-1 font-mono text-xs text-ink-3">{incomeCount} {incomeCount === 1 ? "entry" : "entries"}</p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="label-mono text-ink-3">Expense · Rs</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-cobalt-ink tabular-nums sm:text-3xl">
              {formatSigned(totals.expense, "expense")}
            </p>
            <p className={`mt-1 inline-flex items-center gap-1 font-mono text-xs ${overBudget ? "text-signal" : "text-ink-3"}`}>
              {overBudget && <AlertTriangle aria-hidden className="size-3" />}
              {budget.total > 0
                ? overBudget
                  ? `Over budget by ${formatPKR(totals.expense - budget.total)}`
                  : `${formatPKR(budget.total - totals.expense)} of budget left`
                : "No budget set"}
            </p>
          </div>
        </section>

        {/* ---------- Body ---------- */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-4">
            <Panel index="01" title="New entry">
              <TransactionForm onAdd={handleAdd} />
            </Panel>
            <Panel
              index="02"
              title="Budget"
              aside={<span className="label-mono text-ink-3">{monthLabel(month)}</span>}
              className="hidden lg:block"
            >
              <BudgetPanel
                budget={budget}
                spentTotal={totals.expense}
                spentByCategory={cats}
                pace={pace}
                onSave={(b) => {
                  actions.setBudget(b);
                  showToast("Budget saved.");
                }}
              />
            </Panel>
          </div>

          <div className="space-y-6 lg:col-span-8">
            <Panel index="03" title="Insights">
              <ul aria-live="polite" className="divide-y divide-rule">
                {insights.map((i) => (
                  <li key={i.id} className="flex gap-3 py-2.5 first:pt-0 last:pb-0">
                    <span
                      aria-hidden
                      className={`mt-1.5 inline-block size-2 shrink-0 ${
                        i.tone === "warn" ? "bg-signal" : i.tone === "good" ? "bg-lime ring-1 ring-ink" : "bg-ink"
                      }`}
                    />
                    <p className="text-[15px] leading-snug text-balance">
                      {i.tone === "warn" && <span className="sr-only">Warning: </span>}
                      {i.text}
                    </p>
                  </li>
                ))}
              </ul>
            </Panel>

            <div className="lg:hidden">
              <Panel index="02" title="Budget" aside={<span className="label-mono text-ink-3">{monthLabel(month)}</span>}>
                <BudgetPanel
                  budget={budget}
                  spentTotal={totals.expense}
                  spentByCategory={cats}
                  pace={pace}
                  onSave={(b) => {
                    actions.setBudget(b);
                    showToast("Budget saved.");
                  }}
                />
              </Panel>
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
              <Panel index="04" title="By category" aside={<span className="label-mono text-ink-3">{monthLabel(month)}</span>}>
                <CategoryBars data={cats} limits={budget.categories} />
              </Panel>
              <Panel index="05" title="Through the month" aside={<span className="label-mono text-ink-3">{monthLabel(month)}</span>}>
                <DailyChart month={month} daily={daily} elapsed={elapsed} budget={budget.total} />
              </Panel>
            </div>

            <Panel index="06" title="Last 6 months" aside={<span className="label-mono text-ink-3">Income vs expense</span>}>
              <MonthlyChart data={history} selected={month} onSelect={setMonth} />
            </Panel>

            <Panel index="07" title="Ledger" aside={<span className="label-mono text-ink-3">{monthLabel(month)}</span>}>
              <Ledger transactions={transactions} month={month} onDelete={handleDelete} />
            </Panel>
          </div>
        </div>
      </div>

      {/* ---------- Toast ---------- */}
      <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
        {toast && (
          <div
            key={toast.key}
            className="pointer-events-auto flex max-w-md items-center gap-3 border border-ink bg-ink py-2 pr-2 pl-4 text-sm text-paper shadow-hard"
          >
            <span>{toast.message}</span>
            {toast.undo && (
              <button
                type="button"
                onClick={handleUndo}
                className="label-mono shrink-0 bg-lime px-2.5 py-1.5 text-ink focus-visible:outline-lime"
              >
                Undo
              </button>
            )}
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="shrink-0 p-1.5 hover:bg-paper/10"
            >
              <X aria-hidden className="size-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* ---------- Confirm dialog ---------- */}
      <dialog
        ref={dialogRef}
        aria-labelledby="ss-confirm-title"
        aria-describedby="ss-confirm-desc"
        onClose={() => setConfirm(null)}
        className="m-auto w-[min(26rem,calc(100vw-2rem))] border border-ink bg-paper p-0 text-ink shadow-hard backdrop:bg-ink/40"
      >
        <div className="border-b border-ink px-5 py-3">
          <h2 id="ss-confirm-title" className="font-semibold">
            {confirm === "clear" ? "Clear all transactions?" : "Restore sample data?"}
          </h2>
        </div>
        <p id="ss-confirm-desc" className="px-5 py-4 text-sm text-ink-2">
          {confirm === "clear"
            ? "This removes every transaction saved in this browser. Your budget settings are reset too. This can't be undone."
            : "This replaces everything saved in this browser with the original sample ledger."}
        </p>
        <div className="flex justify-end gap-2 px-5 pb-5">
          <button
            type="button"
            autoFocus
            onClick={() => dialogRef.current?.close()}
            className="border border-ink px-3 py-2 text-sm hover:bg-paper-2"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={doConfirm}
            className={`border border-ink px-3 py-2 text-sm font-semibold ${
              confirm === "clear" ? "bg-signal text-ink" : "bg-ink text-paper"
            }`}
          >
            {confirm === "clear" ? "Clear everything" : "Restore sample"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
