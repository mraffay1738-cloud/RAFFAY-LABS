"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { fmtNum, mulberry32 } from "./data";

const TICK_MS = 2000;
const POINTS = 30;
const MQ = "(prefers-reduced-motion: reduce)";

function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia(MQ);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const getReduced = () => window.matchMedia(MQ).matches;
const getReducedServer = () => false;

function nextLoad(level: number, base: number, rand: () => number) {
  // Mean-reverting walk around the expected load for this hour.
  return Math.max(0.12, level + (base - level) * 0.25 + (rand() - 0.5) * 0.18 * base);
}

function initialSeries(base: number): number[] {
  const rand = mulberry32(1811);
  const out: number[] = [];
  let level = base;
  for (let i = 0; i < POINTS; i++) {
    level = nextLoad(level, base, rand);
    out.push(level);
  }
  return out;
}

/** Simulated whole-house load readout. Ticks every 2 s after mount. */
export function LiveLoad({ baseKw, tempC }: { baseKw: number; tempC: number }) {
  const reduced = useSyncExternalStore(subscribeReduced, getReduced, getReducedServer);
  const [paused, setPaused] = useState(false);
  const [state, setState] = useState(() => ({ tick: 0, values: initialSeries(baseKw) }));

  useEffect(() => {
    if (reduced || paused) return;
    const rand = mulberry32(2026 + state0Seed(baseKw));
    let level = baseKw;
    let spike = 0;
    const id = window.setInterval(() => {
      if (document.hidden) return; // paused while the tab is hidden
      if (spike > 0) spike--;
      else if (rand() < 0.06) spike = 2 + Math.floor(rand() * 3); // kettle / iron
      level = nextLoad(level, baseKw, rand);
      const v = level + (spike > 0 ? 1.6 : 0);
      setState((prev) => ({ tick: prev.tick + 1, values: [...prev.values.slice(1 - POINTS), v] }));
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [reduced, paused, baseKw]);

  const { values, tick } = state;
  const current = values[values.length - 1];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const secs = tick * 2;
  const clock = `18:${String(Math.floor(secs / 60) % 60).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;

  const W = 240;
  const H = 48;
  const lo = 0;
  const hi = Math.max(max * 1.15, baseKw * 1.6);
  const pts = values
    .map((v, i) => `${((i / (POINTS - 1)) * W).toFixed(1)},${(H - 2 - ((v - lo) / (hi - lo)) * (H - 4)).toFixed(1)}`)
    .join(" ");
  const lastY = H - 2 - ((current - lo) / (hi - lo)) * (H - 4);

  const status = reduced ? "Static · reduced motion" : paused ? "Paused" : "Live · every 2 s";

  return (
    <section aria-labelledby="ww-live" className="flex h-full flex-col border border-ink bg-paper">
      <div className="flex items-center justify-between gap-2 border-b border-ink px-4 py-2">
        <h2 id="ww-live" className="label-mono">Current load (simulated)</h2>
        <span className="label-mono flex items-center gap-2 text-ink-3">
          <span
            aria-hidden
            className={`inline-block size-1.5 rounded-full ${reduced || paused ? "bg-ink-3" : "pulse-dot bg-cobalt text-cobalt"}`}
          />
          {status}
        </span>
      </div>
      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="flex items-end justify-between gap-3">
          <p className="leading-none">
            <span className="sr-only">Current simulated load: </span>
            <span className="text-5xl font-semibold tracking-tight sm:text-6xl">{fmtNum(current, 2)}</span>
            <span className="ml-1 font-mono text-sm text-ink-3">kW</span>
          </p>
          <span className="label-mono bg-lime px-2 py-1 text-ink tabular-nums">SIM {clock}</span>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="h-12 w-full" preserveAspectRatio="none" aria-hidden>
          <line x1="0" x2={W} y1={H - 2 - ((baseKw - lo) / (hi - lo)) * (H - 4)} y2={H - 2 - ((baseKw - lo) / (hi - lo)) * (H - 4)} stroke="var(--color-rule)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <polyline points={pts} fill="none" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          <circle cx={W} cy={lastY} r="3" fill="var(--color-cobalt)" />
        </svg>
        <dl className="grid grid-cols-3 gap-2 border-t border-rule pt-3 font-mono text-xs tabular-nums">
          <div>
            <dt className="label-mono text-ink-3">Expected</dt>
            <dd>{fmtNum(baseKw, 2)} kW</dd>
          </div>
          <div>
            <dt className="label-mono text-ink-3">60 s range</dt>
            <dd>
              {fmtNum(min, 1)}–{fmtNum(max, 1)}
            </dd>
          </div>
          <div>
            <dt className="label-mono text-ink-3">Outdoor</dt>
            <dd>{fmtNum(tempC, 0)} °C</dd>
          </div>
        </dl>
        {!reduced && (
          <button
            type="button"
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
            className="label-mono inline-flex items-center gap-2 self-start border border-ink px-2.5 py-1.5 hover:bg-ink hover:text-paper"
          >
            {paused ? <Play aria-hidden className="size-3" /> : <Pause aria-hidden className="size-3" />}
            {paused ? "Resume feed" : "Pause feed"}
          </button>
        )}
      </div>
    </section>
  );
}

function state0Seed(base: number) {
  return Math.round(base * 1000);
}
