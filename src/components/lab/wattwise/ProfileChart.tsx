"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { fmtHour, fmtNum } from "./data";
import { fmtTick, niceScale, useWidth } from "./useWidth";

type Props = {
  weekday: number[];
  weekend: number[];
  ariaLabel: string;
  height?: number;
};

const M = { t: 14, r: 12, b: 26, l: 40 };
const SERIES = [
  { key: "weekday", label: "Weekday", color: "var(--color-cobalt)", dash: undefined },
  { key: "weekend", label: "Weekend", color: "var(--color-ink)", dash: "6 4" },
] as const;

/** Average hourly load profile: weekday vs weekend, crosshair + tooltip. */
export function ProfileChart({ weekday, weekend, ariaLabel, height = 220 }: Props) {
  const [ref, width] = useWidth<HTMLDivElement>(560);
  const [active, setActive] = useState<number | null>(null);

  const plotW = Math.max(40, width - M.l - M.r);
  const plotH = height - M.t - M.b;
  const { max: yMax, ticks } = niceScale(Math.max(...weekday, ...weekend) * 1.05, 3);
  const x = (h: number) => M.l + (h / 23) * plotW;
  const y = (v: number) => M.t + plotH - (v / yMax) * plotH;
  const values = { weekday, weekend };

  const path = (arr: number[]) => arr.map((v, h) => `${h ? "L" : "M"}${x(h).toFixed(1)},${y(v).toFixed(1)}`).join("");

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * width;
    setActive(Math.max(0, Math.min(23, Math.round(((px - M.l) / plotW) * 23))));
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const cur = active ?? 0;
    let next: number | null = null;
    if (e.key === "ArrowRight") next = Math.min(23, cur + 1);
    else if (e.key === "ArrowLeft") next = Math.max(0, cur - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 23;
    if (next != null) {
      e.preventDefault();
      setActive(next);
    }
  };

  const tipW = 168;
  const tipX = active == null ? 0 : Math.max(0, Math.min(width - tipW - 4, x(active) > width / 2 ? x(active) - tipW - 10 : x(active) + 10));
  const hourStep = width < 420 ? 6 : 3;

  return (
    <div>
      <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1">
        {SERIES.map((s) => (
          <li key={s.key} className="label-mono flex items-center gap-2 text-ink-2">
            <svg width="20" height="6" aria-hidden>
              <line x1="0" x2="20" y1="3" y2="3" stroke={s.color} strokeWidth="2" strokeDasharray={s.dash} />
            </svg>
            {s.label}
          </li>
        ))}
      </ul>
      <div
        ref={ref}
        className="relative outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt"
        tabIndex={0}
        role="group"
        aria-roledescription="line chart"
        aria-label={`${ariaLabel}. Use left and right arrow keys to read each hour.`}
        onKeyDown={onKey}
        onFocus={() => setActive((v) => v ?? 19)}
        onBlur={() => setActive(null)}
      >
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="block h-auto max-w-full touch-pan-y select-none"
          aria-hidden
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={() => setActive(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={M.l} x2={width - M.r} y1={y(t)} y2={y(t)} stroke="var(--color-rule)" strokeWidth={1} />
              <text x={M.l - 6} y={y(t)} dy="0.32em" textAnchor="end" className="fill-ink-3 font-mono text-[10px] tabular-nums">
                {fmtTick(t)}
              </text>
            </g>
          ))}
          <text x={M.l - 6} y={6} textAnchor="end" className="fill-ink-3 font-mono text-[9px] uppercase">
            kWh
          </text>
          {Array.from({ length: 24 }, (_, h) =>
            h % hourStep === 0 ? (
              <text key={h} x={x(h)} y={height - 8} textAnchor="middle" className="fill-ink-3 font-mono text-[10px] tabular-nums">
                {String(h).padStart(2, "0")}
              </text>
            ) : null,
          )}
          <line x1={M.l} x2={width - M.r} y1={y(0)} y2={y(0)} stroke="var(--color-ink)" strokeWidth={1} />

          {active != null && (
            <line x1={x(active)} x2={x(active)} y1={M.t} y2={y(0)} stroke="var(--color-ink-3)" strokeWidth={1} />
          )}
          {SERIES.map((s) => (
            <path
              key={s.key}
              d={path(values[s.key])}
              fill="none"
              stroke={s.color}
              strokeWidth={2}
              strokeDasharray={s.dash}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}
          {active != null &&
            SERIES.map((s) => (
              <circle
                key={s.key}
                cx={x(active)}
                cy={y(values[s.key][active])}
                r={4}
                fill={s.color}
                stroke="var(--color-paper)"
                strokeWidth={2}
              />
            ))}
        </svg>

        {active != null && (
          <div
            className="pointer-events-none absolute top-1 z-10 border border-ink bg-paper px-3 py-2 shadow-hard"
            style={{ left: tipX, width: tipW }}
          >
            <p className="label-mono text-ink-3">
              {fmtHour(active)}–{fmtHour((active + 1) % 24)}
            </p>
            <dl className="mt-1.5 space-y-1 font-mono text-xs tabular-nums">
              {SERIES.map((s) => (
                <div key={s.key} className="flex items-center gap-2">
                  <svg width="12" height="4" aria-hidden>
                    <line x1="0" x2="12" y1="2" y2="2" stroke={s.color} strokeWidth="2" strokeDasharray={s.dash ? "3 2" : undefined} />
                  </svg>
                  <dt className="text-ink-3">{s.label}</dt>
                  <dd className="ml-auto font-semibold">{fmtNum(values[s.key][active], 2)} kWh</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        <p className="sr-only" aria-live="polite">
          {active != null
            ? `${fmtHour(active)}: weekday ${fmtNum(weekday[active], 2)} kWh, weekend ${fmtNum(weekend[active], 2)} kWh`
            : ""}
        </p>
      </div>
    </div>
  );
}
