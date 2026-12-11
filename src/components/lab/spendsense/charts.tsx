"use client";

/*
 * Hand-written SVG charts (no chart library).
 * Palette mapping from the dataviz method to the portfolio tokens:
 *   series 1 (expense) = cobalt, series 2 (income) = ink,
 *   reference lines = ink-2 dashed 1.5px, grid = paper-3 hairline,
 *   over-limit status = signal (always with an icon/word, never colour alone).
 */
import { useEffect, useId, useState, type ReactNode, type RefCallback } from "react";
import { AlertTriangle } from "lucide-react";
import {
  formatCompact,
  formatPKR,
  shortMonth,
  monthLabel,
  type ExpenseCategory,
} from "./model";
import type { MonthTotals } from "./analytics";

const C = {
  cobalt: "var(--color-cobalt)",
  ink: "var(--color-ink)",
  ink2: "var(--color-ink-2)",
  ink3: "var(--color-ink-3)",
  grid: "var(--color-paper-3)",
  paper: "var(--color-paper)",
  signal: "var(--color-signal)",
};

/* ---------- helpers ---------- */

function useMeasure<T extends Element>(fallback: number): [RefCallback<T>, number] {
  const [node, setNode] = useState<T | null>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!node) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0;
      setWidth(Math.round(w));
    });
    ro.observe(node);
    return () => ro.disconnect();
  }, [node]);
  return [setNode, width || fallback];
}

function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0];
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const top = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = 0; v <= top + 1e-9; v += step) ticks.push(Math.round(v));
  return ticks;
}

/** Horizontal bar, square at the baseline (x0), 4px rounded data-end. */
function hBar(x0: number, x1: number, y: number, h: number) {
  const w = x1 - x0;
  if (w <= 0) return "";
  const r = Math.min(4, w, h / 2);
  return `M${x0},${y}H${x1 - r}A${r},${r} 0 0 1 ${x1},${y + r}V${y + h - r}A${r},${r} 0 0 1 ${
    x1 - r
  },${y + h}H${x0}Z`;
}

/** Vertical column from baseline yb up to yt, 4px rounded top. */
function vBar(x: number, w: number, yt: number, yb: number) {
  const h = yb - yt;
  if (h <= 0 || w <= 0) return "";
  const r = Math.min(4, h, w / 2);
  return `M${x},${yb}V${yt + r}A${r},${r} 0 0 1 ${x + r},${yt}H${x + w - r}A${r},${r} 0 0 1 ${
    x + w
  },${yt + r}V${yb}Z`;
}

function Tooltip({ x, y, width, children }: { x: number; y: number; width: number; children: ReactNode }) {
  const w = 190;
  const left = Math.max(0, Math.min(x - w / 2, width - w));
  return (
    <div
      role="presentation"
      className="pointer-events-none absolute z-10 border border-ink bg-ink px-2.5 py-2 font-mono text-[11px] leading-snug text-paper"
      style={{ left, top: Math.max(0, y - 8), width: w, transform: "translateY(-100%)" }}
    >
      {children}
    </div>
  );
}

function TableView({ caption, head, rows }: { caption: string; head: string[]; rows: string[][] }) {
  return (
    <details className="mt-3 border-t border-rule pt-2">
      <summary className="label-mono cursor-pointer text-ink-3 hover:text-ink">View as table</summary>
      <div className="mt-2 max-h-64 overflow-auto">
        <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-ink">
              {head.map((h, i) => (
                <th key={h} scope="col" className={`py-1 pr-3 font-normal text-ink-3 ${i > 0 ? "text-right" : ""}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]} className="border-b border-rule">
                {r.map((c, i) =>
                  i === 0 ? (
                    <th key={i} scope="row" className="py-1 pr-3 font-normal">
                      {c}
                    </th>
                  ) : (
                    <td key={i} className="py-1 pr-3 text-right">
                      {c}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

/* ---------- 1. Spending by category (horizontal bars) ---------- */

export function CategoryBars({
  data,
  limits,
}: {
  data: Record<ExpenseCategory, number>;
  limits: Partial<Record<ExpenseCategory, number>>;
}) {
  const [ref, width] = useMeasure<HTMLDivElement>(560);
  const [hover, setHover] = useState<ExpenseCategory | null>(null);
  const rows = (Object.entries(data) as [ExpenseCategory, number][]).sort((a, b) => b[1] - a[1]);
  const total = rows.reduce((s, [, v]) => s + v, 0);

  const labelW = width < 420 ? 104 : 132;
  const valueW = 92;
  const rowH = 30;
  const barH = 14;
  const top = 4;
  const height = top + rows.length * rowH + 4;
  const plotW = Math.max(40, width - labelW - valueW);
  const max = Math.max(1, ...rows.map(([c, v]) => Math.max(v, limits[c] ?? 0)));
  const sx = (v: number) => labelW + (v / max) * plotW;

  const h = hover ? rows.findIndex(([c]) => c === hover) : -1;

  return (
    <div>
      <div ref={ref} className="relative" onMouseLeave={() => setHover(null)}>
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={`Spending by category. ${rows
            .filter(([, v]) => v > 0)
            .map(([c, v]) => `${c} ${formatPKR(v)}`)
            .join(", ")}.`}
          className="block max-w-full"
        >
          {rows.map(([cat, v], i) => {
            const y = top + i * rowH;
            const limit = limits[cat];
            const over = !!limit && v > limit;
            const share = total > 0 ? Math.round((v / total) * 100) : 0;
            return (
              <g
                key={cat}
                onMouseEnter={() => setHover(cat)}
                onFocus={() => setHover(cat)}
                onBlur={() => setHover(null)}
                tabIndex={0}
                aria-label={`${cat}: ${formatPKR(v)}, ${share}% of spending${
                  limit ? `, limit ${formatPKR(limit)}${over ? ", over limit" : ""}` : ""
                }`}
                className="outline-none [&:focus-visible>rect:first-child]:stroke-cobalt"
              >
                <rect x={0} y={y} width={width} height={rowH} fill="transparent" stroke="none" strokeWidth={2} />
                <text x={0} y={y + rowH / 2} dominantBaseline="middle" className="fill-ink-2 font-mono text-[11px]">
                  {cat}
                </text>
                <line x1={labelW} x2={labelW + plotW} y1={y + rowH / 2} y2={y + rowH / 2} stroke={C.grid} strokeWidth={1} />
                <path
                  d={hBar(labelW, sx(v), y + (rowH - barH) / 2, barH)}
                  fill={over ? C.signal : C.cobalt}
                  opacity={hover && hover !== cat ? 0.45 : 1}
                />
                {limit ? (
                  <line
                    x1={sx(limit)}
                    x2={sx(limit)}
                    y1={y + 4}
                    y2={y + rowH - 4}
                    stroke={C.ink2}
                    strokeWidth={1.5}
                    strokeDasharray="3 2"
                  />
                ) : null}
                <text
                  x={Math.min(sx(v) + 6, labelW + plotW + 6)}
                  y={y + rowH / 2}
                  dominantBaseline="middle"
                  className="fill-ink font-mono text-[11px] tabular-nums"
                >
                  {v > 0 ? formatCompact(v) : "0"}
                  {over ? " ▲ over" : ""}
                </text>
              </g>
            );
          })}
          <line x1={labelW} x2={labelW} y1={top} y2={height - 4} stroke={C.ink} strokeWidth={1} />
        </svg>
        {h >= 0 && hover && (
          <Tooltip x={sx(rows[h][1]) } y={top + h * rowH} width={width}>
            <div className="font-semibold">{hover}</div>
            <div>{formatPKR(rows[h][1])}</div>
            <div className="text-paper/70">
              {total > 0 ? Math.round((rows[h][1] / total) * 100) : 0}% of this month
            </div>
            {limits[hover] ? (
              <div className="text-paper/70">
                Limit {formatPKR(limits[hover] ?? 0)}
                {rows[h][1] > (limits[hover] ?? 0) ? " (over)" : ""}
              </div>
            ) : null}
          </Tooltip>
        )}
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-ink-3">
        <span className="inline-flex items-center gap-1.5">
          <svg width="16" height="10" aria-hidden>
            <line x1="8" x2="8" y1="0" y2="10" stroke={C.ink2} strokeWidth="1.5" strokeDasharray="3 2" />
          </svg>
          Category limit
        </span>
        <span className="inline-flex items-center gap-1.5">
          <AlertTriangle aria-hidden className="size-3 text-signal" />
          Signal bar + &ldquo;over&rdquo; = above limit
        </span>
      </p>
      <TableView
        caption="Spending by category"
        head={["Category", "Spent", "Share", "Limit"]}
        rows={rows.map(([c, v]) => [
          c,
          formatPKR(v),
          `${total > 0 ? Math.round((v / total) * 100) : 0}%`,
          limits[c] ? formatPKR(limits[c] ?? 0) : "None",
        ])}
      />
    </div>
  );
}

/* ---------- 2. Daily spending (columns) / cumulative vs budget (line) ---------- */

export function DailyChart({
  month,
  daily,
  elapsed,
  budget,
}: {
  month: string;
  daily: number[];
  elapsed: number;
  budget: number;
}) {
  const [mode, setMode] = useState<"daily" | "cumulative">("cumulative");
  const [ref, width] = useMeasure<HTMLDivElement>(560);
  const [hover, setHover] = useState<number | null>(null);
  const clipId = useId();

  const days = daily.length;
  const shown = Math.max(1, Math.min(days, elapsed || days));
  const cumulative: number[] = [];
  let running = 0;
  for (const v of daily) {
    running += v;
    cumulative.push(running);
  }

  const m = { t: 18, r: 12, b: 24, l: 44 };
  const height = 220;
  const pw = Math.max(60, width - m.l - m.r);
  const ph = height - m.t - m.b;

  const values = mode === "daily" ? daily.slice(0, shown) : cumulative.slice(0, shown);
  const refValue = mode === "daily" ? (budget > 0 ? budget / days : 0) : budget;
  const ticks = niceTicks(Math.max(1, ...values, refValue));
  const yMax = ticks[ticks.length - 1] || 1;
  const sy = (v: number) => m.t + ph - (v / yMax) * ph;
  const band = pw / days;
  const sx = (i: number) => m.l + band * i + band / 2;
  const colW = Math.max(2, Math.min(24, band - 2));

  const line = values.map((v, i) => `${i ? "L" : "M"}${sx(i)},${sy(v)}`).join("");
  const area = values.length
    ? `${line}L${sx(values.length - 1)},${sy(0)}L${sx(0)},${sy(0)}Z`
    : "";

  const labelEvery = days > 20 ? (width < 480 ? 7 : 5) : 1;

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.floor(((e.clientX - rect.left) / rect.width) * days);
    setHover(i >= 0 && i < shown ? i : null);
  };

  const refLabel =
    mode === "daily" ? `Daily budget ${formatPKR(refValue)}` : `Budget ${formatPKR(refValue)}`;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div role="radiogroup" aria-label="Chart view" className="inline-flex border border-ink">
          {(["cumulative", "daily"] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={mode === k}
              onClick={() => setMode(k)}
              className={`label-mono px-2.5 py-1.5 ${mode === k ? "bg-ink text-paper" : "hover:bg-paper-2"}`}
            >
              {k === "cumulative" ? "Running total" : "Per day"}
            </button>
          ))}
        </div>
        <p className="font-mono text-[11px] text-ink-3">
          {mode === "cumulative" ? "Spent so far vs. monthly budget" : "Spent each day vs. even daily share"}
        </p>
      </div>
      <div ref={ref} className="relative">
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={`${mode === "daily" ? "Daily spending" : "Running total of spending"} for ${monthLabel(
            month,
            true,
          )}, ${shown} days shown.`}
          className="block max-w-full"
        >
          <defs>
            <clipPath id={clipId}>
              <rect x={m.l} y={0} width={pw} height={m.t + ph} />
            </clipPath>
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={m.l} x2={m.l + pw} y1={sy(t)} y2={sy(t)} stroke={t === 0 ? C.ink : C.grid} strokeWidth={1} />
              <text x={m.l - 6} y={sy(t)} textAnchor="end" dominantBaseline="middle" className="fill-ink-3 font-mono text-[10px] tabular-nums">
                {formatCompact(t)}
              </text>
            </g>
          ))}
          {Array.from({ length: days }, (_, i) =>
            i === 0 || (i + 1) % labelEvery === 0 ? (
              <text key={i} x={sx(i)} y={height - 8} textAnchor="middle" className="fill-ink-3 font-mono text-[10px] tabular-nums">
                {i + 1}
              </text>
            ) : null,
          )}

          {mode === "daily" ? (
            values.map((v, i) => (
              <path
                key={i}
                d={vBar(sx(i) - colW / 2, colW, sy(v), sy(0))}
                fill={C.cobalt}
                opacity={hover !== null && hover !== i ? 0.45 : 1}
              />
            ))
          ) : (
            <g clipPath={`url(#${clipId})`}>
              <path d={area} fill={C.cobalt} opacity={0.1} />
              <path d={line} fill="none" stroke={C.cobalt} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              {values.length > 0 && (
                <circle cx={sx(values.length - 1)} cy={sy(values[values.length - 1])} r={4} fill={C.cobalt} stroke={C.paper} strokeWidth={2} />
              )}
            </g>
          )}

          {refValue > 0 && (
            <g>
              <line x1={m.l} x2={m.l + pw} y1={sy(refValue)} y2={sy(refValue)} stroke={C.ink2} strokeWidth={1.5} strokeDasharray="6 4" />
              <text x={m.l + pw} y={sy(refValue) - 5} textAnchor="end" className="fill-ink-2 font-mono text-[10px] tabular-nums">
                {refLabel}
              </text>
            </g>
          )}

          {hover !== null && (
            <g pointerEvents="none">
              <line x1={sx(hover)} x2={sx(hover)} y1={m.t} y2={m.t + ph} stroke={C.ink} strokeWidth={1} />
              {mode === "cumulative" && (
                <circle cx={sx(hover)} cy={sy(values[hover])} r={4} fill={C.cobalt} stroke={C.paper} strokeWidth={2} />
              )}
            </g>
          )}

          <rect
            x={m.l}
            y={m.t}
            width={pw}
            height={ph}
            fill="transparent"
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
          />
        </svg>
        {hover !== null && (
          <Tooltip x={sx(hover)} y={m.t} width={width}>
            <div className="font-semibold">
              {hover + 1} {shortMonth(month)}
            </div>
            <div>Spent that day {formatPKR(daily[hover])}</div>
            <div className="text-paper/70">Running total {formatPKR(cumulative[hover])}</div>
          </Tooltip>
        )}
      </div>
      <TableView
        caption={`Daily spending, ${monthLabel(month, true)}`}
        head={["Day", "Spent", "Running total"]}
        rows={daily.slice(0, shown).map((v, i) => [`${i + 1} ${shortMonth(month)}`, formatPKR(v), formatPKR(cumulative[i])])}
      />
    </div>
  );
}

/* ---------- 3. Month over month (grouped columns) ---------- */

export function MonthlyChart({
  data,
  selected,
  onSelect,
}: {
  data: MonthTotals[];
  selected: string;
  onSelect: (month: string) => void;
}) {
  const [ref, width] = useMeasure<HTMLDivElement>(560);
  const [hover, setHover] = useState<number | null>(null);

  const m = { t: 12, r: 8, b: 26, l: 44 };
  const height = 200;
  const pw = Math.max(60, width - m.l - m.r);
  const ph = height - m.t - m.b;
  const ticks = niceTicks(Math.max(1, ...data.flatMap((d) => [d.income, d.expense])));
  const yMax = ticks[ticks.length - 1] || 1;
  const sy = (v: number) => m.t + ph - (v / yMax) * ph;
  const band = pw / data.length;
  const colW = Math.max(4, Math.min(24, (band - 16) / 2));
  const gap = 2;

  return (
    <div>
      <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-ink-2" aria-label="Legend">
        <li className="inline-flex items-center gap-1.5">
          <span aria-hidden className="inline-block size-2.5 bg-ink" />
          Income
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span aria-hidden className="inline-block size-2.5 bg-cobalt" />
          Expense
        </li>
      </ul>
      <div ref={ref} className="relative" onMouseLeave={() => setHover(null)}>
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={`Income and expense, last ${data.length} months. ${data
            .map((d) => `${monthLabel(d.month)}: income ${formatPKR(d.income)}, expense ${formatPKR(d.expense)}`)
            .join("; ")}.`}
          className="block max-w-full"
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={m.l} x2={m.l + pw} y1={sy(t)} y2={sy(t)} stroke={t === 0 ? C.ink : C.grid} strokeWidth={1} />
              <text x={m.l - 6} y={sy(t)} textAnchor="end" dominantBaseline="middle" className="fill-ink-3 font-mono text-[10px] tabular-nums">
                {formatCompact(t)}
              </text>
            </g>
          ))}
          {data.map((d, i) => {
            const cx = m.l + band * i + band / 2;
            const isSel = d.month === selected;
            const dim = hover !== null && hover !== i;
            return (
              <g key={d.month} opacity={dim ? 0.45 : 1}>
                {isSel && (
                  <rect x={m.l + band * i + 2} y={m.t} width={band - 4} height={ph} fill="var(--color-paper-2)" />
                )}
                <path d={vBar(cx - colW - gap / 2, colW, sy(d.income), sy(0))} fill={C.ink} />
                <path d={vBar(cx + gap / 2, colW, sy(d.expense), sy(0))} fill={C.cobalt} />
                <text
                  x={cx}
                  y={height - 8}
                  textAnchor="middle"
                  className={`font-mono text-[10px] ${isSel ? "fill-ink font-bold" : "fill-ink-3"}`}
                >
                  {shortMonth(d.month)}
                </text>
                <rect
                  x={m.l + band * i}
                  y={0}
                  width={band}
                  height={height}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHover(i)}
                  onClick={() => onSelect(d.month)}
                />
              </g>
            );
          })}
          <line x1={m.l} x2={m.l + pw} y1={sy(0)} y2={sy(0)} stroke={C.ink} strokeWidth={1} />
        </svg>
        {hover !== null && (
          <Tooltip x={m.l + band * hover + band / 2} y={sy(Math.max(data[hover].income, data[hover].expense))} width={width}>
            <div className="font-semibold">{monthLabel(data[hover].month, true)}</div>
            <div>Income {formatPKR(data[hover].income)}</div>
            <div>Expense {formatPKR(data[hover].expense)}</div>
            <div className="text-paper/70">
              Net {data[hover].income - data[hover].expense >= 0 ? "+" : "−"}
              {formatPKR(data[hover].income - data[hover].expense)}
            </div>
            <div className="mt-1 text-paper/70">Click to open this month</div>
          </Tooltip>
        )}
      </div>
      <TableView
        caption="Income and expense by month"
        head={["Month", "Income", "Expense", "Net"]}
        rows={data.map((d) => [
          monthLabel(d.month),
          formatPKR(d.income),
          formatPKR(d.expense),
          `${d.income - d.expense >= 0 ? "+" : "−"}${formatPKR(d.income - d.expense)}`,
        ])}
      />
    </div>
  );
}
