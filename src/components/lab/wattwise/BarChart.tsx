"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { fmtNum } from "./data";
import { fmtTick, niceScale, useWidth } from "./useWidth";

export type BarDatum = {
  key: string;
  /** Short axis label. */
  tick: string;
  /** Full label for tooltip / table. */
  label: string;
  value: number;
  /** Secondary line value at this position (moving average / baseline). */
  line?: number | null;
  /** For a partial period: projected full-period value (dashed outline). */
  projected?: number | null;
  /** Anomaly highlight (signal fill + marker). */
  flagged?: boolean;
  /** Anomaly marker only (no fill change), with a count. */
  flagCount?: number;
  /** Extra tooltip rows. */
  extra?: { label: string; value: string }[];
};

type Props = {
  data: BarDatum[];
  unit: string;
  valueLabel: string;
  lineLabel?: string;
  ariaLabel: string;
  height?: number;
  digits?: number;
};

const M = { t: 18, r: 8, b: 26, l: 40 };

export function BarChart({ data, unit, valueLabel, lineLabel, ariaLabel, height = 280, digits = 1 }: Props) {
  const [ref, width] = useWidth<HTMLDivElement>(720);
  const [active, setActive] = useState<number | null>(null);
  const [showTable, setShowTable] = useState(false);
  const tableId = useId();

  const n = data.length;
  const plotW = Math.max(40, width - M.l - M.r);
  const plotH = height - M.t - M.b;
  const band = plotW / Math.max(1, n);
  const barW = Math.max(2, Math.min(24, band - 2));

  let max = 0;
  for (const d of data) max = Math.max(max, d.value, d.line ?? 0, d.projected ?? 0);
  const { max: yMax, ticks } = niceScale(max * 1.08, height < 240 ? 3 : 4);
  const y = (v: number) => M.t + plotH - (v / yMax) * plotH;
  const cx = (i: number) => M.l + band * (i + 0.5);

  // Thin x labels so they never collide (anchored at the most recent bar).
  const longest = data.reduce((m, d) => Math.max(m, d.tick.length), 1);
  const minSpacing = longest * 7 + 10;
  const steps = [1, 2, 3, 4, 5, 6, 8, 10, 12];
  const step = steps.find((s) => s * band >= minSpacing) ?? Math.ceil(minSpacing / band);

  const linePts = data
    .map((d, i) => (d.line == null ? null : `${cx(i).toFixed(1)},${y(d.line).toFixed(1)}`))
    .filter((p): p is string => p !== null);

  const a = active != null ? data[active] : null;

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const cur = active ?? n - 1;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = Math.min(n - 1, cur + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = Math.max(0, cur - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else if (e.key === "Escape") {
      setActive(null);
      return;
    }
    if (next != null) {
      e.preventDefault();
      setActive(next);
    }
  };

  const describe = (d: BarDatum) =>
    `${d.label}: ${fmtNum(d.value, digits)} ${unit}` +
    (d.line != null && lineLabel ? `, ${lineLabel} ${fmtNum(d.line, digits)}` : "") +
    (d.projected != null ? `, projected ${fmtNum(d.projected, digits)}` : "") +
    (d.flagged ? ", flagged as unusual" : "") +
    (d.flagCount ? `, ${d.flagCount} unusual event${d.flagCount > 1 ? "s" : ""}` : "");

  const tipLeft = active != null ? cx(active) : 0;
  const TIP_W = 176;
  const tipX = Math.max(
    0,
    Math.min(width - TIP_W - 4, tipLeft > width / 2 ? tipLeft - band / 2 - 8 - TIP_W : tipLeft + band / 2 + 8),
  );

  return (
    <div>
      <div
        ref={ref}
        className="relative outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt"
        tabIndex={0}
        role="group"
        aria-roledescription="bar chart"
        aria-label={`${ariaLabel}. Use left and right arrow keys to read each bar.`}
        onKeyDown={onKey}
        onFocus={() => setActive((v) => v ?? n - 1)}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
      >
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="block h-auto max-w-full touch-pan-y select-none"
          aria-hidden
        >
          {/* grid + y axis */}
          {ticks.map((t) => (
            <g key={t}>
              <line x1={M.l} x2={width - M.r} y1={y(t)} y2={y(t)} stroke="var(--color-rule)" strokeWidth={1} />
              <text
                x={M.l - 6}
                y={y(t)}
                dy="0.32em"
                textAnchor="end"
                className="fill-ink-3 font-mono text-[10px] tabular-nums"
              >
                {fmtTick(t)}
              </text>
            </g>
          ))}
          <text x={M.l - 6} y={8} textAnchor="end" className="fill-ink-3 font-mono text-[9px] uppercase">
            {unit}
          </text>

          {/* active column wash */}
          {active != null && (
            <rect x={cx(active) - band / 2} y={M.t} width={band} height={plotH} fill="var(--color-paper-3)" opacity={0.6} />
          )}

          {/* projected outline for partial periods */}
          {data.map((d, i) =>
            d.projected != null && d.projected > d.value ? (
              <rect
                key={`p-${d.key}`}
                x={cx(i) - barW / 2 + 0.75}
                y={y(d.projected)}
                width={barW - 1.5}
                height={Math.max(0, y(d.value) - y(d.projected))}
                fill="none"
                stroke="var(--color-ink-3)"
                strokeWidth={1.5}
                strokeDasharray="4 3"
              />
            ) : null,
          )}

          {/* bars */}
          {data.map((d, i) => {
            const top = y(d.value);
            const fill = d.flagged
              ? "var(--color-signal)"
              : i === active
                ? "var(--color-cobalt-deep)"
                : "var(--color-cobalt)";
            return (
              <rect
                key={d.key}
                x={cx(i) - barW / 2}
                y={top}
                width={barW}
                height={Math.max(0, y(0) - top)}
                fill={fill}
              />
            );
          })}

          {/* anomaly markers: shape as secondary encoding */}
          {data.map((d, i) =>
            d.flagged || d.flagCount ? (
              <path
                key={`m-${d.key}`}
                d={`M${cx(i) - 4},${Math.max(M.t - 2, y(Math.max(d.value, d.projected ?? 0)) - 10)} l8,0 l-4,7 z`}
                fill="var(--color-signal)"
              />
            ) : null,
          )}

          {/* moving average / baseline */}
          {linePts.length > 1 && (
            <polyline
              points={linePts.join(" ")}
              fill="none"
              stroke="var(--color-ink)"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}
          {a?.line != null && active != null && (
            <circle cx={cx(active)} cy={y(a.line)} r={4} fill="var(--color-ink)" stroke="var(--color-paper)" strokeWidth={2} />
          )}

          {/* baseline */}
          <line x1={M.l} x2={width - M.r} y1={y(0)} y2={y(0)} stroke="var(--color-ink)" strokeWidth={1} />

          {/* x ticks */}
          {data.map((d, i) =>
            (n - 1 - i) % step === 0 ? (
              <text
                key={`t-${d.key}`}
                x={cx(i)}
                y={height - 8}
                textAnchor="middle"
                className="fill-ink-3 font-mono text-[10px] tabular-nums"
              >
                {d.tick}
              </text>
            ) : null,
          )}

          {/* hit targets: the whole column, bigger than the bar */}
          {data.map((d, i) => (
            <rect
              key={`h-${d.key}`}
              x={cx(i) - band / 2}
              y={M.t}
              width={band}
              height={plotH + M.b}
              fill="transparent"
              onPointerEnter={() => setActive(i)}
              onPointerDown={() => setActive(i)}
            />
          ))}
        </svg>

        {a && active != null && (
          <div
            className="pointer-events-none absolute top-2 z-10 w-44 border border-ink bg-paper px-3 py-2 shadow-hard"
            style={{ left: tipX }}
          >
            <p className="font-mono text-lg leading-none font-semibold tabular-nums">
              {fmtNum(a.value, digits)} <span className="text-xs font-normal text-ink-3">{unit}</span>
            </p>
            <p className="label-mono mt-1 text-ink-3">{a.label}</p>
            <dl className="mt-2 space-y-1 font-mono text-[11px] tabular-nums">
              <div className="flex items-center gap-2">
                <span aria-hidden className="h-0.5 w-3" style={{ background: a.flagged ? "var(--color-signal)" : "var(--color-cobalt)" }} />
                <dt className="text-ink-3">{valueLabel}</dt>
                <dd className="ml-auto">{fmtNum(a.value, digits)}</dd>
              </div>
              {a.line != null && lineLabel && (
                <div className="flex items-center gap-2">
                  <span aria-hidden className="h-0.5 w-3 bg-ink" />
                  <dt className="text-ink-3">{lineLabel}</dt>
                  <dd className="ml-auto">{fmtNum(a.line, digits)}</dd>
                </div>
              )}
              {a.projected != null && (
                <div className="flex items-center gap-2">
                  <span aria-hidden className="h-0 w-3 border-t border-dashed border-ink-3" />
                  <dt className="text-ink-3">Projected</dt>
                  <dd className="ml-auto">{fmtNum(a.projected, digits)}</dd>
                </div>
              )}
              {a.extra?.map((r) => (
                <div key={r.label} className="flex gap-2">
                  <dt className="text-ink-3">{r.label}</dt>
                  <dd className="ml-auto">{r.value}</dd>
                </div>
              ))}
            </dl>
            {(a.flagged || (a.flagCount ?? 0) > 0) && (
              <p className="mt-2 border-t border-rule pt-1.5 font-mono text-[11px] text-ink">
                <span aria-hidden className="mr-1.5 inline-block size-2 bg-signal" />
                {a.flagged ? "Unusual usage" : `${a.flagCount} unusual event${(a.flagCount ?? 0) > 1 ? "s" : ""}`}
              </p>
            )}
          </div>
        )}

        <p className="sr-only" aria-live="polite">
          {a ? describe(a) : ""}
        </p>
      </div>

      <div className="mt-2 flex justify-end">
        <button
          type="button"
          aria-expanded={showTable}
          aria-controls={tableId}
          onClick={() => setShowTable((v) => !v)}
          className="label-mono border border-rule px-2 py-1 text-ink-2 hover:border-ink hover:text-ink"
        >
          {showTable ? "Hide" : "Show"} data table
        </button>
      </div>
      {showTable && (
        <div id={tableId} className="mt-2 max-h-72 overflow-auto border border-rule">
          <table className="w-full font-mono text-xs tabular-nums">
            <caption className="sr-only">{ariaLabel}</caption>
            <thead className="sticky top-0 bg-paper-2 text-left">
              <tr>
                <th scope="col" className="px-3 py-1.5 font-normal text-ink-3">Period</th>
                <th scope="col" className="px-3 py-1.5 text-right font-normal text-ink-3">{valueLabel} ({unit})</th>
                {lineLabel && <th scope="col" className="px-3 py-1.5 text-right font-normal text-ink-3">{lineLabel}</th>}
                <th scope="col" className="px-3 py-1.5 font-normal text-ink-3">Flag</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.key} className="border-t border-rule">
                  <th scope="row" className="px-3 py-1 text-left font-normal">{d.label}</th>
                  <td className="px-3 py-1 text-right">
                    {fmtNum(d.value, digits)}
                    {d.projected != null && <span className="text-ink-3"> (proj. {fmtNum(d.projected, digits)})</span>}
                  </td>
                  {lineLabel && <td className="px-3 py-1 text-right">{d.line != null ? fmtNum(d.line, digits) : "–"}</td>}
                  <td className="px-3 py-1">
                    {d.flagged ? "Unusual" : d.flagCount ? `${d.flagCount} event${d.flagCount > 1 ? "s" : ""}` : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
