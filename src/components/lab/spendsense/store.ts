"use client";

/*
 * localStorage-backed store read through useSyncExternalStore.
 * - Server and hydration render use SAMPLE_STATE (getServerSnapshot).
 * - getSnapshot caches the parsed value keyed by the raw string, so the
 *   reference is stable between calls.
 * - If localStorage is unavailable, falls back to an in-memory value.
 */
import { useSyncExternalStore } from "react";
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  isValidISODate,
  type Budget,
  type SpendState,
  type Transaction,
} from "./model";
import { EMPTY_STATE, SAMPLE_STATE } from "./sample-data";

export const STORAGE_KEY = "spendsense:v1";

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedState: SpendState = SAMPLE_STATE;
let memoryState: SpendState | null = null;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function isTransaction(v: unknown): v is Transaction {
  if (!v || typeof v !== "object") return false;
  const t = v as Record<string, unknown>;
  const cats: readonly string[] = t.type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  return (
    typeof t.id === "string" &&
    (t.type === "income" || t.type === "expense") &&
    typeof t.amount === "number" &&
    Number.isFinite(t.amount) &&
    t.amount > 0 &&
    typeof t.category === "string" &&
    cats.includes(t.category) &&
    typeof t.note === "string" &&
    typeof t.date === "string" &&
    isValidISODate(t.date)
  );
}

function parse(raw: string): SpendState | null {
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    const d = data as Record<string, unknown>;
    if (d.version !== 1 || !Array.isArray(d.transactions)) return null;
    const b = (d.budget ?? {}) as Record<string, unknown>;
    const cats: Budget["categories"] = {};
    if (b.categories && typeof b.categories === "object") {
      for (const c of EXPENSE_CATEGORIES) {
        const v = (b.categories as Record<string, unknown>)[c];
        if (typeof v === "number" && v > 0) cats[c] = v;
      }
    }
    return {
      version: 1,
      transactions: d.transactions.filter(isTransaction),
      budget: { total: typeof b.total === "number" && b.total > 0 ? b.total : 0, categories: cats },
    };
  } catch {
    return null;
  }
}

function getSnapshot(): SpendState {
  if (memoryState) return memoryState;
  const raw = readRaw();
  if (raw === cachedRaw) return cachedState;
  cachedRaw = raw;
  cachedState = (raw && parse(raw)) || SAMPLE_STATE;
  return cachedState;
}

function getServerSnapshot(): SpendState {
  return SAMPLE_STATE;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function emit() {
  for (const l of listeners) l();
}

function write(next: SpendState) {
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedState = next;
    memoryState = null;
  } catch {
    memoryState = next;
  }
  emit();
}

export function useSpendState(): SpendState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export const actions = {
  addTransaction(tx: Transaction) {
    const s = getSnapshot();
    write({ ...s, transactions: [tx, ...s.transactions] });
  },
  removeTransaction(id: string) {
    const s = getSnapshot();
    write({ ...s, transactions: s.transactions.filter((t) => t.id !== id) });
  },
  restoreTransaction(tx: Transaction) {
    const s = getSnapshot();
    if (s.transactions.some((t) => t.id === tx.id)) return;
    write({ ...s, transactions: [tx, ...s.transactions] });
  },
  setBudget(budget: Budget) {
    const s = getSnapshot();
    write({ ...s, budget });
  },
  resetToSample() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    memoryState = null;
    cachedRaw = null;
    cachedState = SAMPLE_STATE;
    emit();
  },
  clearAll() {
    write({ ...EMPTY_STATE, budget: { ...EMPTY_STATE.budget, categories: {} } });
  },
};
