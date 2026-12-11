"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import {
  ANCHOR_DATE,
  categoriesFor,
  isValidISODate,
  type Transaction,
  type TxType,
} from "./model";

type Errors = Partial<Record<"amount" | "category" | "date" | "note", string>>;

const inputCls =
  "w-full border border-ink bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-3 aria-[invalid=true]:border-signal aria-[invalid=true]:bg-signal/5";

export function TransactionForm({ onAdd }: { onAdd: (tx: Transaction) => void }) {
  const uid = useId();
  const [type, setType] = useState<TxType>("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<string>("Food");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(ANCHOR_DATE);
  const [errors, setErrors] = useState<Errors>({});
  const amountRef = useRef<HTMLInputElement>(null);

  const id = (k: string) => `${uid}-${k}`;

  function switchType(t: TxType) {
    setType(t);
    setCategory(t === "income" ? "Allowance" : "Food");
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: Errors = {};
    const cleaned = amount.replace(/[,\s]/g, "");
    const value = Number(cleaned);
    if (!cleaned) next.amount = "Enter an amount.";
    else if (!/^\d+(\.\d{1,2})?$/.test(cleaned) || !Number.isFinite(value))
      next.amount = "Use numbers only, e.g. 450.";
    else if (value <= 0) next.amount = "Amount must be more than zero.";
    else if (value > 10_000_000) next.amount = "That's more than Rs 1 crore. Check the amount.";
    if (!categoriesFor(type).includes(category)) next.category = "Pick a category.";
    if (!isValidISODate(date)) next.date = "Enter a valid date.";
    if (note.length > 80) next.note = "Keep the note under 80 characters.";

    setErrors(next);
    if (Object.keys(next).length) {
      const first = (["amount", "category", "date", "note"] as const).find((k) => next[k]);
      if (first) document.getElementById(id(first))?.focus();
      return;
    }

    onAdd({
      id: crypto.randomUUID(),
      type,
      amount: Math.round(value),
      category,
      note: note.trim(),
      date,
    });
    setAmount("");
    setNote("");
    amountRef.current?.focus();
  }

  const err = (k: keyof Errors) =>
    errors[k] ? (
      <p id={id(`${k}-err`)} className="mt-1 font-mono text-[11px] text-signal">
        {errors[k]}
      </p>
    ) : null;

  return (
    <form onSubmit={submit} noValidate className="space-y-4" aria-label="Add a transaction">
      <fieldset>
        <legend className="label-mono mb-1.5 text-ink-3">Type</legend>
        <div className="grid grid-cols-2 border border-ink">
          {(["expense", "income"] as const).map((t) => (
            <label
              key={t}
              className={`label-mono flex cursor-pointer items-center justify-center gap-2 px-3 py-2.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cobalt ${
                t === "income" ? "border-l border-ink" : ""
              } ${type === t ? (t === "expense" ? "bg-cobalt text-paper" : "bg-ink text-paper") : "hover:bg-paper-2"}`}
            >
              <input
                type="radio"
                name={id("type")}
                value={t}
                checked={type === t}
                onChange={() => switchType(t)}
                className="sr-only"
              />
              {t === "expense" ? "− Expense" : "+ Income"}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2 sm:col-span-1 lg:col-span-2 xl:col-span-1">
          <label htmlFor={id("amount")} className="label-mono mb-1.5 block text-ink-3">
            Amount (PKR)
          </label>
          <div className="relative">
            <span aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-sm text-ink-3">
              Rs
            </span>
            <input
              ref={amountRef}
              id={id("amount")}
              inputMode="decimal"
              autoComplete="off"
              placeholder="450"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              aria-invalid={!!errors.amount}
              aria-describedby={errors.amount ? id("amount-err") : undefined}
              className={`${inputCls} pl-10 font-mono tabular-nums`}
            />
          </div>
          {err("amount")}
        </div>
        <div className="col-span-2 sm:col-span-1 lg:col-span-2 xl:col-span-1">
          <label htmlFor={id("date")} className="label-mono mb-1.5 block text-ink-3">
            Date
          </label>
          <input
            id={id("date")}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-invalid={!!errors.date}
            aria-describedby={errors.date ? id("date-err") : undefined}
            className={`${inputCls} font-mono`}
          />
          {err("date")}
        </div>
      </div>

      <div>
        <label htmlFor={id("category")} className="label-mono mb-1.5 block text-ink-3">
          Category
        </label>
        <select
          id={id("category")}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-invalid={!!errors.category}
          aria-describedby={errors.category ? id("category-err") : undefined}
          className={inputCls}
        >
          {categoriesFor(type).map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {err("category")}
      </div>

      <div>
        <label htmlFor={id("note")} className="label-mono mb-1.5 block text-ink-3">
          Note <span className="normal-case tracking-normal">(optional)</span>
        </label>
        <input
          id={id("note")}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={type === "expense" ? "Chai and samosa" : "Monthly allowance"}
          maxLength={120}
          aria-invalid={!!errors.note}
          aria-describedby={errors.note ? id("note-err") : id("note-hint")}
          className={inputCls}
        />
        {errors.note ? (
          err("note")
        ) : (
          <p id={id("note-hint")} className="mt-1 font-mono text-[11px] text-ink-3">
            {note.length}/80
          </p>
        )}
      </div>

      <button
        type="submit"
        className="inline-flex w-full items-center justify-center gap-2 border border-ink bg-ink px-4 py-3 font-semibold text-paper shadow-hard transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
      >
        <Plus aria-hidden className="size-4" />
        Add {type}
      </button>
    </form>
  );
}
