"use client";

import { useId, useState, type FormEvent } from "react";
import { AlertTriangle, Pencil } from "lucide-react";
import { EXPENSE_CATEGORIES, formatPKR, type Budget, type ExpenseCategory } from "./model";

function Meter({
  label,
  spent,
  limit,
  pace,
  big = false,
}: {
  label: string;
  spent: number;
  limit: number;
  /** Fraction of the month elapsed (0..1), drawn as an "expected so far" tick. */
  pace?: number;
  big?: boolean;
}) {
  const ratio = limit > 0 ? spent / limit : 0;
  const over = limit > 0 && spent > limit;
  const pct = Math.round(ratio * 100);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className={big ? "font-semibold" : "text-sm"}>{label}</span>
        <span className="font-mono text-xs whitespace-nowrap tabular-nums">
          {formatPKR(spent)}
          <span className="text-ink-3"> / {formatPKR(limit)}</span>
        </span>
      </div>
      <div
        role="meter"
        aria-label={`${label} budget used`}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(spent, limit)}
        aria-valuetext={`${formatPKR(spent)} of ${formatPKR(limit)}, ${pct}%${over ? ", over budget" : ""}`}
        className={`relative mt-1.5 w-full bg-paper-3 ${big ? "h-3" : "h-2"}`}
      >
        <div
          className={`h-full ${over ? "bg-signal" : "bg-cobalt"} transition-[width] duration-500`}
          style={{ width: `${Math.min(100, ratio * 100)}%` }}
        />
        {pace !== undefined && pace > 0 && pace < 1 && (
          <span
            aria-hidden
            className="absolute -top-1 -bottom-1 w-px bg-ink"
            style={{ left: `${pace * 100}%` }}
            title="Even pace for today"
          />
        )}
      </div>
      <div className="mt-1 flex justify-between font-mono text-[11px] tabular-nums">
        {over ? (
          <span className="inline-flex items-center gap-1 text-signal">
            <AlertTriangle aria-hidden className="size-3" />
            Over by {formatPKR(spent - limit)}
          </span>
        ) : (
          <span className="text-ink-3">{formatPKR(limit - spent)} left</span>
        )}
        <span className={over ? "text-signal" : "text-ink-3"}>{pct}%</span>
      </div>
    </div>
  );
}

export function BudgetPanel({
  budget,
  spentTotal,
  spentByCategory,
  pace,
  onSave,
}: {
  budget: Budget;
  spentTotal: number;
  spentByCategory: Record<ExpenseCategory, number>;
  pace?: number;
  onSave: (b: Budget) => void;
}) {
  const uid = useId();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  function startEdit() {
    const d: Record<string, string> = { total: budget.total ? String(budget.total) : "" };
    for (const c of EXPENSE_CATEGORIES) d[c] = budget.categories[c] ? String(budget.categories[c]) : "";
    setDraft(d);
    setError(null);
    setEditing(true);
  }

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parse = (s: string | undefined) => {
      const v = (s ?? "").replace(/[,\s]/g, "");
      if (!v) return 0;
      return /^\d+$/.test(v) ? Number(v) : NaN;
    };
    const total = parse(draft.total);
    const categories: Budget["categories"] = {};
    let bad = Number.isNaN(total) || total > 10_000_000;
    for (const c of EXPENSE_CATEGORIES) {
      const v = parse(draft[c]);
      if (Number.isNaN(v) || v > 10_000_000) bad = true;
      else if (v > 0) categories[c] = v;
    }
    if (bad) {
      setError("Use whole rupees only (e.g. 25000). Leave a field empty for no limit.");
      document.getElementById(`${uid}-total`)?.focus();
      return;
    }
    onSave({ total, categories });
    setEditing(false);
  }

  const limited = EXPENSE_CATEGORIES.filter((c) => (budget.categories[c] ?? 0) > 0);

  if (editing) {
    return (
      <form onSubmit={save} noValidate className="space-y-4" aria-label="Edit budget">
        <div>
          <label htmlFor={`${uid}-total`} className="label-mono mb-1.5 block text-ink-3">
            Monthly budget (PKR)
          </label>
          <input
            id={`${uid}-total`}
            inputMode="numeric"
            value={draft.total ?? ""}
            onChange={(e) => setDraft({ ...draft, total: e.target.value })}
            aria-invalid={!!error}
            aria-describedby={error ? `${uid}-err` : undefined}
            className="w-full border border-ink bg-paper px-3 py-2 font-mono text-sm tabular-nums"
          />
        </div>
        <fieldset>
          <legend className="label-mono mb-2 text-ink-3">Category limits (optional)</legend>
          <div className="grid grid-cols-2 gap-x-3 gap-y-2">
            {EXPENSE_CATEGORIES.map((c) => (
              <div key={c}>
                <label htmlFor={`${uid}-${c}`} className="mb-0.5 block text-xs text-ink-2">
                  {c}
                </label>
                <input
                  id={`${uid}-${c}`}
                  inputMode="numeric"
                  placeholder="No limit"
                  value={draft[c] ?? ""}
                  onChange={(e) => setDraft({ ...draft, [c]: e.target.value })}
                  aria-invalid={!!error}
                  aria-describedby={error ? `${uid}-err` : undefined}
                  className="w-full border border-ink bg-paper px-2 py-1.5 font-mono text-xs tabular-nums placeholder:text-ink-3"
                />
              </div>
            ))}
          </div>
        </fieldset>
        {error && (
          <p id={`${uid}-err`} role="alert" className="font-mono text-[11px] text-signal">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <button type="submit" className="flex-1 border border-ink bg-ink px-3 py-2 font-semibold text-paper">
            Save budget
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="border border-ink px-3 py-2 hover:bg-paper-2"
          >
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-5">
      {budget.total > 0 ? (
        <Meter label="Overall" spent={spentTotal} limit={budget.total} pace={pace} big />
      ) : (
        <p className="text-sm text-ink-3">No monthly budget set.</p>
      )}
      {pace !== undefined && pace > 0 && pace < 1 && budget.total > 0 && (
        <p className="-mt-3 font-mono text-[11px] text-ink-3">
          <span aria-hidden className="mr-1.5 inline-block h-2.5 w-px translate-y-0.5 bg-ink" />
          Tick = where an even pace would be today
        </p>
      )}
      {limited.length > 0 && (
        <div className="space-y-4 border-t border-rule pt-4">
          {limited.map((c) => (
            <Meter key={c} label={c} spent={spentByCategory[c]} limit={budget.categories[c] ?? 0} />
          ))}
        </div>
      )}
      <button
        type="button"
        onClick={startEdit}
        className="label-mono inline-flex w-full items-center justify-center gap-2 border border-ink px-3 py-2 hover:bg-ink hover:text-paper"
      >
        <Pencil aria-hidden className="size-3.5" />
        Edit budget &amp; limits
      </button>
    </div>
  );
}
