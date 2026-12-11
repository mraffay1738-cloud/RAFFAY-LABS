"use client";

import { AlertTriangle, ArrowDownRight, ArrowUpRight, Cpu, Radio } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { BarChart, type BarDatum } from "./BarChart";
import {
  ALL_SELECTED,
  ANCHOR_DAY,
  APPLIANCES,
  DATA,
  DAYS,
  DEFAULT_SLABS,
  DEFAULT_SURCHARGE_PCT,
  MONTHS,
  NOW_HOUR,
  PEAK_END,
  PEAK_START,
  TOTAL_HOURS,
  computeBill,
  dayIndexOf,
  detectAnomalies,
  fmtDay,
  fmtHour,
  fmtHourStamp,
  fmtNum,
  fmtPct,
  sameHourBaseline,
  selectedTotal,
  sumRange,
  type ApplianceId,
  type Selection,
  type Slab,
} from "./data";
import { LiveLoad } from "./LiveLoad";
import { ProfileChart } from "./ProfileChart";
import { TariffPanel } from "./TariffPanel";

/* ------------------------------------------------------------------ */
/* Static derivations (whole house, computed once per module)          */
/* ------------------------------------------------------------------ */

type Range = "hourly" | "daily" | "monthly";
const RANGES: { id: Range; label: string; long: string }[] = [
  { id: "hourly", label: "24 h", long: "Last 24 hours" },
  { id: "daily", label: "30 d", long: "Last 30 complete days" },
  { id: "monthly", label: "12 m", long: "Jan – Dec 2026" },
];

const HOUSE = selectedTotal(ALL_SELECTED);
const DEC_START_H = dayIndexOf(2026, 11, 1) * 24;
const MONTH_HOURS = 31 * 24;
const ELAPSED_DEC_H = TOTAL_HOURS - DEC_START_H;
const REMAINING_DEC_H = MONTH_HOURS - ELAPSED_DEC_H;
const YEAR_START_H = dayIndexOf(2026, 0, 1) * 24;
const ANOMALY_WINDOW_H = (ANCHOR_DAY - 30) * 24;

/** Month-to-date + last-7-day hourly rate x remaining hours. */
function projectMonth(arr: Float64Array) {
  const mtd = sumRange(arr, DEC_START_H, TOTAL_HOURS);
  const rate = sumRange(arr, TOTAL_HOURS - 168, TOTAL_HOURS) / 168;
  return { mtd, projected: mtd + rate * REMAINING_DEC_H };
}

const HOUSE_DEC = projectMonth(HOUSE);
const EXPECTED_NOW_KW = (() => {
  let s = 0;
  let n = 0;
  for (let d = ANCHOR_DAY - 1; d >= 0 && n < 7; d--) {
    if (DAYS[d].weekend !== DAYS[ANCHOR_DAY].weekend) continue;
    s += HOUSE[d * 24 + NOW_HOUR];
    n++;
  }
  return s / n;
})();
const TEMP_NOW = DATA.temp[TOTAL_HOURS - 1];

const appIndex = (id: ApplianceId) => APPLIANCES.findIndex((a) => a.id === id);
const appLabel = (id: ApplianceId) => APPLIANCES[appIndex(id)].label;

function dayTotals(arr: Float64Array): Float64Array {
  const out = new Float64Array(ANCHOR_DAY + 1);
  for (let d = 0; d <= ANCHOR_DAY; d++) out[d] = sumRange(arr, d * 24, d * 24 + 24);
  return out;
}

/* ------------------------------------------------------------------ */
/* UI atoms                                                            */
/* ------------------------------------------------------------------ */

function Panel({
  index,
  title,
  meta,
  children,
  className = "",
  id,
}: {
  index: string;
  title: string;
  meta?: ReactNode;
  children: ReactNode;
  className?: string;
  id: string;
}) {
  return (
    <section aria-labelledby={id} className={`flex min-w-0 flex-col border border-ink bg-paper ${className}`}>
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-ink px-4 py-2.5">
        <span className="label-mono text-ink-3">{index}</span>
        <h2 id={id} className="text-sm font-semibold tracking-tight">
          {title}
        </h2>
        {meta && <span className="label-mono ml-auto text-ink-3">{meta}</span>}
      </header>
      <div className="flex-1 p-4">{children}</div>
    </section>
  );
}

function Kpi({ label, value, unit, sub }: { label: string; value: string; unit?: string; sub?: ReactNode }) {
  return (
    <div className="min-w-0 border-rule p-4 [&:not(:last-child)]:border-b sm:[&:not(:last-child)]:border-b-0">
      <p className="label-mono text-ink-3">{label}</p>
      <p className="mt-2 truncate font-mono text-2xl leading-none font-semibold tracking-tight tabular-nums sm:text-3xl">
        {value}
        {unit && <span className="ml-1 text-xs font-normal text-ink-3">{unit}</span>}
      </p>
      {sub && <div className="mt-2 font-mono text-[11px] text-ink-2 tabular-nums">{sub}</div>}
    </div>
  );
}

function Delta({ pct, label }: { pct: number; label: string }) {
  const up = pct > 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className="inline-flex items-center gap-1">
      <Icon aria-hidden className="size-3.5" />
      <span className="font-semibold">{fmtPct(pct, 1)}</span>
      <span className="text-ink-3">{label}</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */

export function WattWiseApp() {
  const [range, setRange] = useState<Range>("daily");
  const [sel, setSel] = useState<Selection>(ALL_SELECTED);
  const [threshold, setThreshold] = useState(50);
  const [slabs, setSlabs] = useState<Slab[]>(DEFAULT_SLABS);
  const [surcharge, setSurcharge] = useState(DEFAULT_SURCHARGE_PCT);

  const selectedCount = APPLIANCES.filter((a) => sel[a.id]).length;
  const allOn = selectedCount === APPLIANCES.length;

  const total = useMemo(() => selectedTotal(sel), [sel]);
  const baseline = useMemo(() => sameHourBaseline(total), [total]);
  const days = useMemo(() => dayTotals(total), [total]);
  const { flags, events } = useMemo(
    () => detectAnomalies(total, baseline, sel, threshold),
    [total, baseline, sel, threshold],
  );

  // Whole-house bill (independent of the circuit filter).
  const houseBill = useMemo(() => computeBill(HOUSE_DEC.projected, slabs, surcharge), [slabs, surcharge]);
  const blendedRate = houseBill.total / HOUSE_DEC.projected;

  const view = useMemo(() => {
    const pkr = (v: number) => `PKR ${fmtNum(v, 0)}`;

    if (range === "hourly") {
      const from = TOTAL_HOURS - 24;
      const bars: BarDatum[] = [];
      for (let i = from; i < TOTAL_HOURS; i++) {
        const h = i % 24;
        bars.push({
          key: `h${i}`,
          tick: String(h).padStart(2, "0"),
          label: `${fmtHourStamp(i)}–${fmtHour((h + 1) % 24)}`,
          value: total[i],
          line: Number.isNaN(baseline[i]) ? null : baseline[i],
          flagged: flags[i] === 1,
          extra: [{ label: "≈ Cost", value: pkr(total[i] * blendedRate) }],
        });
      }
      const cur = sumRange(total, from, TOTAL_HOURS);
      const prev = sumRange(total, from - 24, from);
      return {
        bars, from, to: TOTAL_HOURS, cur, prev, compare: "vs previous 24 h", lineLabel: "7-day same-hour avg",
        digits: 2, title: "Hourly consumption", cost: cur * blendedRate,
        note: "Bars: kWh in each hour. Line: the average for that hour over the previous 7 days of the same type (weekday/weekend).",
      };
    }

    if (range === "daily") {
      const first = ANCHOR_DAY - 30;
      const bars: BarDatum[] = [];
      for (let d = first; d < ANCHOR_DAY; d++) {
        let ma = 0;
        for (let k = 0; k < 7; k++) ma += days[d - k];
        ma /= 7;
        let flagged = false;
        for (let i = d * 24; i < d * 24 + 24 && !flagged; i++) flagged = flags[i] === 1;
        const info = DAYS[d];
        bars.push({
          key: `d${d}`,
          tick: info.date === 1 || d === first ? `${info.date} ${MONTHS[info.month]}` : String(info.date),
          label: `${fmtDay(d)}${info.weekend ? " · weekend" : ""}`,
          value: days[d],
          line: ma,
          flagged,
          extra: [{ label: "≈ Cost", value: pkr(days[d] * blendedRate) }],
        });
      }
      const cur = sumRange(days, first, ANCHOR_DAY);
      const prev = sumRange(days, first - 30, first);
      return {
        bars, from: first * 24, to: ANCHOR_DAY * 24, cur, prev, compare: "vs previous 30 d", lineLabel: "7-day moving avg",
        digits: 1, title: "Daily consumption", cost: cur * blendedRate,
        note: "Bars: kWh per day. Line: trailing 7-day moving average. A red bar contains at least one unusual hour.",
      };
    }

    // monthly
    const dec = projectMonth(total);
    const bars: BarDatum[] = MONTHS.map((m, mi) => {
      const s = dayIndexOf(2026, mi, 1) * 24;
      const e = Math.min(TOTAL_HOURS, dayIndexOf(2026, mi + 1, 1) * 24);
      const units = sumRange(total, s, e);
      const partial = mi === 11;
      const billUnits = partial ? dec.projected : units;
      const count = events.filter((ev) => ev.start >= s && ev.start < e).length;
      return {
        key: `m${mi}`,
        tick: m,
        label: partial ? `${m} 2026 · to date (${fmtDay(ANCHOR_DAY)}, ${fmtHour(NOW_HOUR)})` : `${m} 2026`,
        value: units,
        projected: partial ? dec.projected : null,
        flagCount: count,
        extra: [
          { label: partial ? "Proj. bill" : "Est. bill", value: pkr(computeBill(billUnits, slabs, surcharge).total) },
        ],
      };
    });
    const novS = dayIndexOf(2026, 10, 1) * 24;
    const octS = dayIndexOf(2026, 9, 1) * 24;
    const cur = sumRange(total, novS, DEC_START_H);
    const prev = sumRange(total, octS, novS);
    const cost = bars.reduce((acc, b) => acc + computeBill(b.value, slabs, surcharge).total, 0);
    return {
      bars, from: YEAR_START_H, to: TOTAL_HOURS, cur: sumRange(total, YEAR_START_H, TOTAL_HOURS), prev: 0,
      monthCompare: { cur, prev }, compare: "Nov vs Oct", lineLabel: undefined, digits: 0, title: "Monthly consumption",
      cost, note: "Bars: kWh per month. December is month-to-date, the dashed outline is the projection. Markers count unusual events.",
    };
  }, [range, total, baseline, flags, days, events, blendedRate, slabs, surcharge]);

  const deltaPct =
    "monthCompare" in view && view.monthCompare
      ? (view.monthCompare.cur / view.monthCompare.prev - 1) * 100
      : (view.cur / view.prev - 1) * 100;

  // Appliance breakdown over the visible range (whole house, every circuit).
  const breakdown = useMemo(() => {
    const rows = APPLIANCES.map((a, ai) => ({ ...a, kwh: sumRange(DATA.series[ai], view.from, view.to) }));
    const sum = rows.reduce((s, r) => s + r.kwh, 0);
    return { rows, sum, max: Math.max(...rows.map((r) => r.kwh)) };
  }, [view.from, view.to]);

  // Peak / off-peak split for the selected circuits.
  const split = useMemo(() => {
    let peak = 0;
    let off = 0;
    for (let i = view.from; i < view.to; i++) {
      const h = i % 24;
      if (h >= PEAK_START && h < PEAK_END) peak += total[i];
      else off += total[i];
    }
    // Largest contributor during the peak window.
    let top: { label: string; kwh: number } = { label: "", kwh: 0 };
    APPLIANCES.forEach((a, ai) => {
      if (!sel[a.id]) return;
      let s = 0;
      for (let i = view.from; i < view.to; i++) {
        const h = i % 24;
        if (h >= PEAK_START && h < PEAK_END) s += DATA.series[ai][i];
      }
      if (s > top.kwh) top = { label: a.label, kwh: s };
    });
    return { peak, off, share: peak / Math.max(1e-9, peak + off), top };
  }, [view.from, view.to, total, sel]);

  // Weekday vs weekend profile over the last 4 complete weeks.
  const profile = useMemo(() => {
    const wd = new Array<number>(24).fill(0);
    const we = new Array<number>(24).fill(0);
    let nWd = 0;
    let nWe = 0;
    for (let d = ANCHOR_DAY - 28; d < ANCHOR_DAY; d++) {
      const target = DAYS[d].weekend ? we : wd;
      if (DAYS[d].weekend) nWe++;
      else nWd++;
      for (let h = 0; h < 24; h++) target[h] += total[d * 24 + h];
    }
    const weekday = wd.map((v) => v / nWd);
    const weekend = we.map((v) => v / nWe);
    const dWd = weekday.reduce((a, b) => a + b, 0);
    const dWe = weekend.reduce((a, b) => a + b, 0);
    return { weekday, weekend, dWd, dWe };
  }, [total]);

  const recentEvents = useMemo(
    () => events.filter((e) => e.start >= ANOMALY_WINDOW_H).sort((a, b) => b.start - a.start),
    [events],
  );

  const toggle = (id: ApplianceId) =>
    setSel((s) => {
      const next = { ...s, [id]: !s[id] };
      return APPLIANCES.some((a) => next[a.id]) ? next : s; // keep at least one circuit
    });

  const rangeLong = RANGES.find((r) => r.id === range)!.long;
  const filterNote = allOn ? "All circuits" : `${selectedCount} of ${APPLIANCES.length} circuits`;

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-6 pb-16 sm:px-6 sm:pt-10">
      {/* ---------------- Header ---------------- */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 xl:col-span-8">
          <p className="label-mono text-ink-3">Energy monitor · Lahore · PKT (UTC+5)</p>
          <h1 className="display-xl mt-3 text-6xl sm:text-7xl lg:text-8xl">WattWise</h1>
          <p className="mt-4 max-w-2xl text-lg leading-snug text-ink-2 text-balance">
            Where the kilowatt-hours went, what they will cost, and which hours{" "}
            <span className="font-serif italic">did not look normal</span>.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="label-mono inline-flex items-center gap-2 border border-ink px-2 py-1">
              <Radio aria-hidden className="size-3.5" /> Simulated data · no meter connected
            </span>
            <span className="label-mono border border-rule px-2 py-1 text-ink-3">
              Fictional 3-bed house · 6 circuits
            </span>
            <span className="label-mono border border-rule px-2 py-1 text-ink-3">
              Clock fixed at {fmtDay(ANCHOR_DAY)} 2026 · {fmtHour(NOW_HOUR)}
            </span>
          </div>
        </div>
        <div className="lg:col-span-5 xl:col-span-4">
          <LiveLoad baseKw={EXPECTED_NOW_KW} tempC={TEMP_NOW} />
        </div>
      </div>

      {/* ---------------- Filters: one row, scopes everything below ---------------- */}
      <div
        role="region"
        aria-label="Dashboard filters"
        className="sticky top-12 z-30 mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-ink bg-paper py-3"
      >
        <div className="flex items-center gap-3">
          <span className="label-mono text-ink-3" id="ww-range-label">Range</span>
          <div role="group" aria-labelledby="ww-range-label" className="flex border border-ink">
            {RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                aria-pressed={range === r.id}
                onClick={() => setRange(r.id)}
                className={`label-mono px-3 py-1.5 tabular-nums [&:not(:first-child)]:border-l [&:not(:first-child)]:border-ink ${
                  range === r.id ? "bg-cobalt text-paper" : "hover:bg-paper-2"
                }`}
              >
                <span className="sr-only">{r.long}: </span>
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="label-mono text-ink-3" id="ww-circ-label">Circuits</span>
          <div role="group" aria-labelledby="ww-circ-label" className="flex flex-wrap gap-1.5">
            {APPLIANCES.map((a) => (
              <button
                key={a.id}
                type="button"
                aria-pressed={sel[a.id]}
                onClick={() => toggle(a.id)}
                title={a.label}
                className={`label-mono border px-2 py-1 ${
                  sel[a.id] ? "border-ink bg-ink text-paper" : "border-rule text-ink-3 line-through hover:border-ink"
                }`}
              >
                <span className="sr-only">{a.label}</span>
                <span aria-hidden>{a.short}</span>
              </button>
            ))}
            {!allOn && (
              <button
                type="button"
                onClick={() => setSel(ALL_SELECTED)}
                className="label-mono px-2 py-1 text-cobalt underline underline-offset-2 hover:text-cobalt-deep"
              >
                All
              </button>
            )}
          </div>
        </div>

        <label className="flex items-center gap-3">
          <span className="label-mono text-ink-3">Flag above avg</span>
          <input
            type="range"
            min={20}
            max={150}
            step={5}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            aria-valuetext={`${threshold} percent above the rolling average`}
            className="w-28 accent-[var(--color-cobalt)] sm:w-36"
          />
          <span className="w-12 font-mono text-sm tabular-nums">+{threshold}%</span>
        </label>
      </div>

      {/* ---------------- KPI strip ---------------- */}
      <div className="mt-6 grid border border-ink sm:grid-cols-2 sm:divide-x sm:divide-rule lg:grid-cols-5">
        <Kpi
          label={`Used · ${rangeLong}`}
          value={fmtNum(view.cur, view.cur < 100 ? 1 : 0)}
          unit="kWh"
          sub={Number.isFinite(deltaPct) ? <Delta pct={deltaPct} label={view.compare} /> : null}
        />
        <Kpi
          label="Est. cost · range"
          value={fmtNum(view.cost, 0)}
          unit="PKR"
          sub={
            <span className="text-ink-3">
              {range === "monthly" ? "Slab bill per month" : `@ PKR ${fmtNum(blendedRate, 1)}/kWh blended`}
            </span>
          }
        />
        <div className="bg-lime sm:col-span-2 lg:col-span-1">
          <Kpi
            label="Projected Dec bill"
            value={fmtNum(houseBill.total, 0)}
            unit="PKR"
            sub={
              <span>
                {fmtNum(HOUSE_DEC.projected, 0)} kWh proj. · {fmtNum(HOUSE_DEC.mtd, 0)} so far
              </span>
            }
          />
        </div>
        <Kpi
          label={`Peak ${fmtHour(PEAK_START)}–${fmtHour(PEAK_END)}`}
          value={fmtNum(split.share * 100, 0)}
          unit="% of use"
          sub={<span className="text-ink-3">{fmtNum(split.peak, 1)} kWh in peak window</span>}
        />
        <Kpi
          label="Unusual · last 30 d"
          value={String(recentEvents.length)}
          unit={recentEvents.length === 1 ? "event" : "events"}
          sub={
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden className="inline-block size-2 bg-signal" />
              <span className="text-ink-3">&gt; +{threshold}% vs rolling avg</span>
            </span>
          }
        />
      </div>

      {/* ---------------- Main chart + breakdown ---------------- */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <Panel
          index="01"
          id="ww-main"
          title={view.title}
          meta={`${rangeLong} · ${filterNote}`}
          className="lg:col-span-8"
        >
          <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1">
            <li className="label-mono flex items-center gap-2 text-ink-2">
              <span aria-hidden className="inline-block size-2.5 bg-cobalt" /> kWh
            </li>
            {view.lineLabel && (
              <li className="label-mono flex items-center gap-2 text-ink-2">
                <span aria-hidden className="inline-block h-0.5 w-4 bg-ink" /> {view.lineLabel}
              </li>
            )}
            {range === "monthly" && (
              <li className="label-mono flex items-center gap-2 text-ink-2">
                <span aria-hidden className="inline-block h-2.5 w-2.5 border border-dashed border-ink-3" /> Projected
              </li>
            )}
            <li className="label-mono flex items-center gap-2 text-ink-2">
              <svg width="10" height="8" aria-hidden>
                <path d="M1,0 l8,0 l-4,7 z" fill="var(--color-signal)" />
              </svg>
              Unusual
            </li>
          </ul>
          <BarChart
            key={range}
            data={view.bars}
            unit="kWh"
            valueLabel="Used"
            lineLabel={view.lineLabel}
            digits={view.digits}
            ariaLabel={`${view.title}, ${rangeLong}, ${filterNote}. Total ${fmtNum(view.cur, 1)} kWh, ${
              Number.isFinite(deltaPct) ? `${fmtPct(deltaPct, 1)} ${view.compare}` : ""
            }. ${view.bars.filter((b) => b.flagged || b.flagCount).length} periods flagged as unusual.`}
          />
          <p className="mt-3 text-xs leading-relaxed text-ink-3">{view.note}</p>
        </Panel>

        <Panel index="02" id="ww-breakdown" title="Circuit breakdown" meta={rangeLong} className="lg:col-span-4">
          <p className="mb-3 text-xs text-ink-3">Click a circuit to include or exclude it everywhere on the dashboard.</p>
          <ul className="space-y-1">
            {[...breakdown.rows]
              .sort((a, b) => b.kwh - a.kwh)
              .map((r) => {
                const on = sel[r.id];
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(r.id)}
                      className={`group block w-full border px-2.5 py-2 text-left transition-colors ${
                        on ? "border-transparent hover:border-ink" : "border-transparent text-ink-3 hover:border-rule"
                      }`}
                    >
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-medium">
                          <span
                            aria-hidden
                            className={`mr-2 inline-block size-2 align-middle ${on ? "bg-cobalt" : "border border-ink-3"}`}
                          />
                          {r.label}
                        </span>
                        <span className="font-mono text-xs tabular-nums">
                          {fmtNum(r.kwh, r.kwh < 100 ? 1 : 0)} kWh
                          <span className="ml-2 inline-block w-9 text-right text-ink-3">
                            {fmtNum((r.kwh / breakdown.sum) * 100, 0)}%
                          </span>
                        </span>
                      </span>
                      <span aria-hidden className="mt-1.5 block h-2 w-full">
                        <span
                          className={`block h-full ${on ? "bg-cobalt" : "bg-paper-3"}`}
                          style={{ width: `${Math.max(0.5, (r.kwh / breakdown.max) * 100)}%` }}
                        />
                      </span>
                      <span className="sr-only">{on ? "Included" : "Excluded"}</span>
                    </button>
                  </li>
                );
              })}
          </ul>
          <p className="mt-3 border-t border-rule pt-2 font-mono text-xs tabular-nums text-ink-2">
            Whole house: {fmtNum(breakdown.sum, breakdown.sum < 100 ? 1 : 0)} kWh
          </p>
        </Panel>
      </div>

      {/* ---------------- Trends + peak ---------------- */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <Panel
          index="03"
          id="ww-profile"
          title="Weekday vs weekend"
          meta={`Last 4 weeks · ${filterNote}`}
          className="lg:col-span-7"
        >
          <ProfileChart
            weekday={profile.weekday}
            weekend={profile.weekend}
            ariaLabel={`Average hourly load, last four weeks. Weekdays average ${fmtNum(profile.dWd, 1)} kWh per day, weekends ${fmtNum(profile.dWe, 1)} kWh per day.`}
          />
          <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-rule pt-3 font-mono text-xs tabular-nums">
            <div>
              <dt className="label-mono text-ink-3">Weekday / day</dt>
              <dd className="text-lg font-semibold">{fmtNum(profile.dWd, 1)} kWh</dd>
            </div>
            <div>
              <dt className="label-mono text-ink-3">Weekend / day</dt>
              <dd className="text-lg font-semibold">{fmtNum(profile.dWe, 1)} kWh</dd>
            </div>
            <div>
              <dt className="label-mono text-ink-3">Difference</dt>
              <dd className="text-lg font-semibold">{fmtPct((profile.dWe / profile.dWd - 1) * 100, 1)}</dd>
            </div>
          </dl>
        </Panel>

        <Panel index="04" id="ww-peak" title="Peak vs off-peak" meta={rangeLong} className="lg:col-span-5">
          <div
            role="img"
            aria-label={`Peak window ${fmtNum(split.peak, 1)} kWh (${fmtNum(split.share * 100, 0)}%), off-peak ${fmtNum(split.off, 1)} kWh (${fmtNum((1 - split.share) * 100, 0)}%).`}
            className="flex h-7 w-full gap-0.5"
          >
            <div className="flex h-full items-center bg-cobalt px-2" style={{ width: `${split.share * 100}%` }}>
              {split.share > 0.14 && (
                <span className="font-mono text-xs font-semibold text-paper tabular-nums">
                  {fmtNum(split.share * 100, 0)}%
                </span>
              )}
            </div>
            <div className="flex h-full flex-1 items-center bg-ink px-2">
              <span className="font-mono text-xs font-semibold text-paper tabular-nums">
                {fmtNum((1 - split.share) * 100, 0)}%
              </span>
            </div>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 font-mono text-xs tabular-nums">
            <div>
              <dt className="label-mono flex items-center gap-2 text-ink-3">
                <span aria-hidden className="inline-block size-2.5 bg-cobalt" /> Peak {fmtHour(PEAK_START)}–
                {fmtHour(PEAK_END)}
              </dt>
              <dd className="mt-1 text-lg font-semibold">{fmtNum(split.peak, 1)} kWh</dd>
              <dd className="text-ink-3">≈ PKR {fmtNum(split.peak * blendedRate, 0)}</dd>
            </div>
            <div>
              <dt className="label-mono flex items-center gap-2 text-ink-3">
                <span aria-hidden className="inline-block size-2.5 bg-ink" /> Off-peak
              </dt>
              <dd className="mt-1 text-lg font-semibold">{fmtNum(split.off, 1)} kWh</dd>
              <dd className="text-ink-3">≈ PKR {fmtNum(split.off * blendedRate, 0)}</dd>
            </div>
          </dl>
          {split.top.kwh > 0 && (
            <p className="mt-4 border-t border-rule pt-3 text-sm leading-snug text-ink-2">
              Largest load in the peak window: <strong className="font-semibold text-ink">{split.top.label}</strong>,{" "}
              <span className="font-mono tabular-nums">{fmtNum(split.top.kwh, 1)} kWh</span>. Shifting flexible loads
              (pump, laundry, ironing) outside {fmtHour(PEAK_START)}–{fmtHour(PEAK_END)} matters most under
              time-of-use pricing.
            </p>
          )}
          <p className="mt-3 text-xs text-ink-3">Peak window is illustrative for the demo.</p>
        </Panel>
      </div>

      {/* ---------------- Anomalies + tariff ---------------- */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <Panel
          index="05"
          id="ww-anomalies"
          title="Unusual usage"
          meta={`Last 30 days · > +${threshold}%`}
          className="lg:col-span-7"
        >
          <p className="mb-3 text-xs leading-relaxed text-ink-3">
            An hour is flagged when it is more than {threshold}% (and at least 0.45 kWh) above the average for that hour
            over the previous 7 days of the same type. Consecutive flagged hours form one event. The likely circuit is
            the one with the largest excess over its own baseline.
          </p>
          {recentEvents.length === 0 ? (
            <p className="border border-dashed border-rule px-4 py-6 text-center font-mono text-sm text-ink-3">
              No events above +{threshold}% in the last 30 days.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] font-mono text-xs tabular-nums">
                <caption className="sr-only">Unusual usage events in the last 30 days</caption>
                <thead>
                  <tr className="border-b border-ink text-left">
                    <th scope="col" className="py-1.5 pr-3 font-normal text-ink-3">Started</th>
                    <th scope="col" className="py-1.5 pr-3 text-right font-normal text-ink-3">Hours</th>
                    <th scope="col" className="py-1.5 pr-3 text-right font-normal text-ink-3">Excess kWh</th>
                    <th scope="col" className="py-1.5 pr-3 text-right font-normal text-ink-3">Peak vs avg</th>
                    <th scope="col" className="py-1.5 pr-3 font-normal text-ink-3">Likely circuit</th>
                    <th scope="col" className="py-1.5 text-right font-normal text-ink-3">≈ PKR</th>
                  </tr>
                </thead>
                <tbody>
                  {recentEvents.map((e) => (
                    <tr key={e.id} className="border-b border-rule">
                      <th scope="row" className="py-2 pr-3 text-left font-normal">
                        <AlertTriangle aria-hidden className="mr-1.5 inline size-3.5 text-signal" />
                        {fmtHourStamp(e.start)}
                      </th>
                      <td className="py-2 pr-3 text-right">{e.hours}</td>
                      <td className="py-2 pr-3 text-right font-semibold">{fmtNum(e.excessKWh, 1)}</td>
                      <td className="py-2 pr-3 text-right">{fmtPct(e.peakPct, 0)}</td>
                      <td className="py-2 pr-3">{appLabel(e.appliance)}</td>
                      <td className="py-2 text-right">{fmtNum(e.excessKWh * blendedRate, 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel
          index="06"
          id="ww-tariff"
          title="Tariff & month-end bill"
          meta={`Dec · ${fmtNum(HOUSE_DEC.projected, 0)} kWh proj.`}
          className="lg:col-span-5"
        >
          <TariffPanel
            slabs={slabs}
            surcharge={surcharge}
            projectedUnits={HOUSE_DEC.projected}
            onRate={(i, rate) => setSlabs((s) => s.map((x, j) => (j === i ? { ...x, rate } : x)))}
            onSurcharge={setSurcharge}
            onReset={() => {
              setSlabs(DEFAULT_SLABS);
              setSurcharge(DEFAULT_SURCHARGE_PCT);
            }}
          />
          <p className="mt-3 text-xs leading-relaxed text-ink-3">
            Projection: {fmtNum(HOUSE_DEC.mtd, 0)} kWh used in {fmtNum(ELAPSED_DEC_H / 24, 1)} days, plus the last
            7 days&apos; average rate for the remaining {fmtNum(REMAINING_DEC_H / 24, 1)} days. Whole house; ignores the
            circuit filter.
          </p>
        </Panel>
      </div>

      {/* ---------------- Planned hardware ---------------- */}
      <section
        aria-labelledby="ww-hw"
        className="mt-6 grid gap-4 border border-dashed border-ink p-4 sm:p-6 lg:grid-cols-12 lg:items-center"
      >
        <div className="lg:col-span-4">
          <p className="label-mono flex items-center gap-2 text-ink-3">
            <Cpu aria-hidden className="size-3.5" /> Planned input · not built
          </p>
          <h2 id="ww-hw" className="mt-2 text-lg font-semibold tracking-tight">
            ESP32 + current-sensor node
          </h2>
          <p className="mt-2 text-sm leading-snug text-ink-2">
            The intended data source is an ESP32 with non-invasive clamp current sensors on the main line and circuits,
            posting readings every few seconds. Until that exists, every number on this page comes from a seeded
            simulation running in your browser.
          </p>
        </div>
        <ol className="grid grid-cols-2 gap-px border border-rule bg-rule font-mono text-xs sm:grid-cols-4 lg:col-span-8">
          {[
            ["01", "CT clamps", "Current on mains + circuits"],
            ["02", "ESP32", "Samples, computes kW"],
            ["03", "Wi-Fi · MQTT", "Pushes readings"],
            ["04", "WattWise", "Stores, charts, flags"],
          ].map(([n, t, d], i) => (
            <li key={n} className={`bg-paper p-3 ${i === 3 ? "bg-paper-2" : ""}`}>
              <span className="label-mono text-ink-3">{n}</span>
              <p className="mt-1 text-sm font-semibold font-sans">{t}</p>
              <p className="mt-0.5 text-ink-3">{d}</p>
              <p className="label-mono mt-2 text-ink-3">{i === 3 ? "Demo (simulated)" : "Planned"}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
