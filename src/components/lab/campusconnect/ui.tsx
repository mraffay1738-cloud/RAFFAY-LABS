"use client";

import { useId, type ReactNode } from "react";
import { SearchX } from "lucide-react";

/* Small, shared building blocks for the CampusConnect modules. */

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function FilterChip({
  pressed,
  onClick,
  children,
  tone = "cobalt",
}: {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
  tone?: "cobalt" | "signal";
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cx(
        "label-mono inline-flex h-8 shrink-0 items-center gap-1.5 border px-2.5 transition-colors",
        pressed
          ? tone === "signal"
            ? "border-signal bg-signal text-paper"
            : "border-cobalt bg-cobalt text-paper"
          : "border-rule bg-paper text-ink-2 hover:border-ink hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

export function FilterGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
      <span className="label-mono w-24 shrink-0 text-ink-3">{label}</span>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

export function ResultBar({
  shown,
  total,
  noun,
  onClear,
  canClear,
}: {
  shown: number;
  total: number;
  noun: string;
  onClear: () => void;
  canClear: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-ink py-2">
      <p aria-live="polite" className="label-mono text-ink-2">
        <span className="tabular-nums text-ink">{String(shown).padStart(2, "0")}</span> / {total}{" "}
        {noun}
      </p>
      {canClear && (
        <button
          type="button"
          onClick={onClear}
          className="label-mono text-cobalt underline-offset-4 hover:underline"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="flex flex-col items-start gap-2 border-b border-rule py-12 sm:items-center sm:text-center">
      <SearchX aria-hidden className="size-5 text-ink-3" />
      <p className="font-semibold tracking-tight">{title}</p>
      <p className="max-w-sm text-sm text-ink-3">{hint}</p>
    </div>
  );
}

export function ModuleHeader({
  code,
  title,
  blurb,
  action,
  titleId,
}: {
  titleId: string;
  code: string;
  title: string;
  blurb: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-ink pb-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="label-mono text-ink-3">{code}</p>
        <h2 id={titleId} className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
        <p className="mt-1 max-w-xl text-sm text-ink-2">{blurb}</p>
      </div>
      {action}
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  type = "button",
  expanded,
  controls,
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  expanded?: boolean;
  controls?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      aria-expanded={expanded}
      aria-controls={controls}
      className="label-mono inline-flex h-10 shrink-0 items-center justify-center gap-2 border border-ink bg-ink px-4 text-paper transition-colors hover:bg-cobalt hover:border-cobalt"
    >
      {children}
    </button>
  );
}

const inputClass =
  "w-full border border-ink bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-3 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-cobalt";

export function TextField({
  label,
  value,
  onChange,
  required,
  placeholder,
  type = "text",
  multiline,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  placeholder?: string;
  type?: "text" | "date";
  multiline?: boolean;
  maxLength?: number;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="label-mono text-ink-2">
        {label}
        {required && <span className="text-signal"> *</span>}
      </label>
      {multiline ? (
        <textarea
          id={id}
          value={value}
          required={required}
          placeholder={placeholder}
          maxLength={maxLength}
          rows={3}
          onChange={(e) => onChange(e.target.value)}
          className={cx(inputClass, "resize-y")}
        />
      ) : (
        <input
          id={id}
          type={type}
          value={value}
          required={required}
          placeholder={placeholder}
          maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)}
          className={cx(inputClass, "h-10")}
        />
      )}
    </div>
  );
}

export function SelectField<T extends string>({
  label,
  value,
  onChange,
  options,
  format,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: readonly T[];
  format?: (v: T) => string;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="label-mono text-ink-2">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => {
          const next = options.find((o) => o === e.target.value);
          if (next !== undefined) onChange(next);
        }}
        className={cx(inputClass, "h-10")}
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {format ? format(o) : o}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: ReadonlyArray<{ value: T; label: string }>;
}) {
  const name = useId();
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="label-mono mb-1.5 text-ink-2">{label}</legend>
      <div className="flex">
        {options.map((o, i) => (
          <label
            key={o.value}
            className={cx(
              "label-mono flex h-10 flex-1 cursor-pointer items-center justify-center border border-ink px-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cobalt",
              i > 0 && "-ml-px",
              value === o.value ? "bg-ink text-paper" : "bg-paper text-ink-2 hover:text-ink",
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              className="sr-only"
              checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Tag({
  children,
  tone = "outline",
}: {
  children: ReactNode;
  tone?: "outline" | "ink" | "cobalt" | "lime" | "signal" | "muted";
}) {
  return (
    <span
      className={cx(
        "label-mono inline-flex h-5 shrink-0 items-center rounded-sm px-1.5 !text-[10px]",
        tone === "outline" && "border border-ink text-ink",
        tone === "ink" && "bg-ink text-paper",
        tone === "cobalt" && "bg-cobalt text-paper",
        tone === "lime" && "bg-lime text-ink",
        tone === "signal" && "bg-signal text-paper",
        tone === "muted" && "border border-rule text-ink-3",
      )}
    >
      {children}
    </span>
  );
}
