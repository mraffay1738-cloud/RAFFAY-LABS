/**
 * WattWise simulated dataset.
 *
 * Every number here is generated deterministically from a seeded PRNG for a
 * FICTIONAL Lahore household. No meter, sensor or real account is involved.
 * Dates are anchored to a fixed constant so the server and the client render
 * the exact same values.
 */

/* ------------------------------------------------------------------ */
/* Constants                                                           */
/* ------------------------------------------------------------------ */

export const ANCHOR_DATE = "2026-12-11";
/** Simulated "now": 18:00 PKT on the anchor date. Hours 00..17 are complete. */
export const NOW_HOUR = 18;

const DAY_MS = 86_400_000;
const START_UTC = Date.UTC(2025, 11, 1); // 1 Dec 2025, gives a year + baseline history
const [AY, AM, AD] = ANCHOR_DATE.split("-").map(Number);
const ANCHOR_UTC = Date.UTC(AY, AM - 1, AD);

/** Number of complete days before the anchor date. */
export const ANCHOR_DAY = Math.round((ANCHOR_UTC - START_UTC) / DAY_MS);
export const TOTAL_HOURS = ANCHOR_DAY * 24 + NOW_HOUR;
const TOTAL_DAYS = ANCHOR_DAY + 1;

/** Peak window used for the peak / off-peak split (illustrative). */
export const PEAK_START = 18;
export const PEAK_END = 22; // exclusive

/** Minimum absolute excess (kWh in one hour) before an hour can be flagged. */
export const MIN_EXCESS_KWH = 0.45;

export const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export type ApplianceId = "ac" | "fridge" | "pump" | "lighting" | "kitchen" | "electronics";

export const APPLIANCES: { id: ApplianceId; label: string; short: string }[] = [
  { id: "ac", label: "AC / heating", short: "AC" },
  { id: "fridge", label: "Refrigerator", short: "Fridge" },
  { id: "pump", label: "Water pump", short: "Pump" },
  { id: "lighting", label: "Lighting", short: "Lights" },
  { id: "kitchen", label: "Kitchen", short: "Kitchen" },
  { id: "electronics", label: "Fans & electronics", short: "Fans/elec" },
];
const N_APP = APPLIANCES.length;

/* ------------------------------------------------------------------ */
/* PRNG                                                                */
/* ------------------------------------------------------------------ */

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* Calendar                                                            */
/* ------------------------------------------------------------------ */

export type DayInfo = {
  year: number;
  month: number; // 0-11
  date: number; // 1-31
  weekday: number; // 0 = Sun
  doy: number; // day of year, 0-based
  weekend: boolean;
};

export const DAYS: DayInfo[] = Array.from({ length: TOTAL_DAYS }, (_, d) => {
  const dt = new Date(START_UTC + d * DAY_MS);
  const year = dt.getUTCFullYear();
  const weekday = dt.getUTCDay();
  return {
    year,
    month: dt.getUTCMonth(),
    date: dt.getUTCDate(),
    weekday,
    doy: Math.round((START_UTC + d * DAY_MS - Date.UTC(year, 0, 1)) / DAY_MS),
    weekend: weekday === 0 || weekday === 6,
  };
});

export function dayIndexOf(year: number, month: number, date: number): number {
  return Math.round((Date.UTC(year, month, date) - START_UTC) / DAY_MS);
}

const pad = (n: number) => String(n).padStart(2, "0");
export const fmtHour = (h: number) => `${pad(h)}:00`;
export const fmtDay = (d: number) => {
  const i = DAYS[d];
  return `${WEEKDAYS[i.weekday]} ${i.date} ${MONTHS[i.month]}`;
};
export const fmtHourStamp = (hourIndex: number) => {
  const d = Math.floor(hourIndex / 24);
  return `${fmtDay(d)} · ${fmtHour(hourIndex % 24)}`;
};

/* ------------------------------------------------------------------ */
/* Generator                                                           */
/* ------------------------------------------------------------------ */

// Approximate monthly mean temperature for Lahore (deg C), mid-month.
const MONTH_TEMP = [13, 16, 21, 27, 32, 34, 31.5, 31, 29.5, 25, 19, 14];

function dailyMeanTemp(doy: number): number {
  // Interpolate between mid-month anchors (day 15 of each month ~ doy m*30.4+14).
  const pos = (doy - 14) / 30.42;
  const i0 = ((Math.floor(pos) % 12) + 12) % 12;
  const i1 = (i0 + 1) % 12;
  const f = pos - Math.floor(pos);
  return MONTH_TEMP[i0] * (1 - f) + MONTH_TEMP[i1] * f;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

type Injection = {
  day: number;
  from: number;
  to: number; // exclusive
  app: ApplianceId;
  kw: number;
};

/** Injected unusual events (the story the anomaly detector should find). */
const INJECTIONS: Injection[] = [
  { day: dayIndexOf(2026, 6, 18), from: 2, to: 6, app: "pump", kw: 0.9 },
  { day: dayIndexOf(2026, 8, 6), from: 12, to: 16, app: "kitchen", kw: 1.8 },
  { day: dayIndexOf(2026, 10, 24), from: 13, to: 18, app: "pump", kw: 1.05 },
  { day: dayIndexOf(2026, 10, 28), from: 19, to: 22, app: "kitchen", kw: 1.6 },
  { day: dayIndexOf(2026, 11, 3), from: 0, to: 6, app: "ac", kw: 1.25 },
  { day: dayIndexOf(2026, 11, 11), from: 11, to: 14, app: "pump", kw: 0.9 },
];

export type Dataset = {
  /** per appliance, kWh in each hour (index = hour since start). */
  series: Float64Array[];
  /** hourly outdoor temperature, deg C (for the live readout context). */
  temp: Float64Array;
};

function generate(): Dataset {
  const rand = mulberry32(0x5a77_2026);
  const series = APPLIANCES.map(() => new Float64Array(TOTAL_HOURS));
  const temp = new Float64Array(TOTAL_HOURS);
  let weather = 0;

  for (let d = 0; d < TOTAL_DAYS; d++) {
    const info = DAYS[d];
    const we = info.weekend;
    weather = 0.72 * weather + (rand() - 0.5) * 2.4;
    const tMean = dailyMeanTemp(info.doy) + weather;
    const seasonal = Math.cos((2 * Math.PI * (info.doy - 172)) / 365); // +1 midsummer
    const sunset = 18.2 + seasonal;
    const sunrise = 6.0 - seasonal * 0.9;
    const amp = 6 + seasonal * 0.8;
    const dayFactor = 0.9 + rand() * 0.2;
    const pumpScale = (tMean > 26 ? 1.4 : 1) * (0.8 + rand() * 0.4);

    for (let h = 0; h < 24; h++) {
      const i = d * 24 + h;
      if (i >= TOTAL_HOURS) break;
      const T = tMean + amp * Math.cos((2 * Math.PI * (h - 15)) / 24);
      temp[i] = T;
      const jitter = () => 0.88 + rand() * 0.24;

      // AC: cooling by temperature x occupancy, light heating on cold nights.
      let occ: number;
      if (h >= 22 || h < 7) occ = 1;
      else if (h >= 19) occ = 0.7;
      else if (h >= 13) occ = we ? 0.8 : 0.55;
      else if (h >= 8) occ = we ? 0.6 : 0.3;
      else occ = 0.4;
      let ac = clamp((T - 25) * 0.28, 0, 3.2) * occ;
      if ((h >= 21 || h === 6 || h === 7) && T < 17) ac += clamp((17 - T) * 0.15, 0, 1.1);

      // Refrigerator: steady compressor cycling, works harder when hot.
      const fridge = 0.085 + 0.004 * Math.max(0, T - 18);

      // Water pump: fills the roof tank twice a day.
      let pump = 0;
      if (!we && h === 6) pump = 0.55;
      else if (!we && h === 18) pump = 0.4;
      else if (we && h === 9) pump = 0.6;
      else if (we && h === 17) pump = 0.45;
      pump *= pumpScale;

      // Lighting: night-light base, small morning hump, evening hump after sunset.
      let lighting = 0.03;
      if (h >= Math.floor(sunset) && h <= 23) lighting = h === Math.floor(sunset) ? 0.15 : 0.27;
      else if (h >= 6 && h <= Math.ceil(sunrise)) lighting = 0.08;
      if (we && h === 0) lighting = 0.16;

      // Kitchen: double hump (breakfast, dinner); weekends shift to brunch.
      const kitchenWd: Record<number, number> = { 7: 0.25, 8: 0.35, 13: 0.2, 14: 0.1, 19: 0.3, 20: 0.55, 21: 0.3 };
      const kitchenWe: Record<number, number> = { 9: 0.2, 10: 0.45, 11: 0.3, 14: 0.25, 20: 0.5, 21: 0.45, 22: 0.2 };
      const kitchen = (we ? kitchenWe : kitchenWd)[h] ?? 0.03;

      // Fans & electronics: router/standby, work laptops, TV, ceiling fans.
      let elec = 0.05;
      if (!we && h >= 9 && h <= 17) elec += 0.12;
      if (we && h >= 10 && h <= 18) elec += 0.06;
      if (!we && h >= 20 && h <= 23) elec += 0.18;
      if (we && h >= 12 && h <= 23) elec += 0.15;
      if (T > 25) elec += Math.min(0.35, (T - 25) * 0.05) * (h >= 22 || h < 7 ? 1 : 0.7);

      const vals = [ac, fridge, pump, lighting, kitchen, elec];
      for (let a = 0; a < N_APP; a++) series[a][i] = vals[a] * dayFactor * jitter();
    }
  }

  for (const inj of INJECTIONS) {
    const a = APPLIANCES.findIndex((x) => x.id === inj.app);
    for (let h = inj.from; h < inj.to; h++) {
      const i = inj.day * 24 + h;
      if (i < TOTAL_HOURS) series[a][i] += inj.kw * (0.95 + rand() * 0.1);
    }
  }

  return { series, temp };
}

export const DATA: Dataset = generate();

/* ------------------------------------------------------------------ */
/* Derivations                                                         */
/* ------------------------------------------------------------------ */

export type Selection = Record<ApplianceId, boolean>;

export const ALL_SELECTED: Selection = {
  ac: true, fridge: true, pump: true, lighting: true, kitchen: true, electronics: true,
};

export function selectedTotal(sel: Selection): Float64Array {
  const out = new Float64Array(TOTAL_HOURS);
  APPLIANCES.forEach((app, a) => {
    if (!sel[app.id]) return;
    const s = DATA.series[a];
    for (let i = 0; i < TOTAL_HOURS; i++) out[i] += s[i];
  });
  return out;
}

export function sumRange(arr: Float64Array, from: number, to: number): number {
  let s = 0;
  for (let i = Math.max(0, from); i < Math.min(to, arr.length); i++) s += arr[i];
  return s;
}

/**
 * For each day, the indices of the previous 7 days of the same type
 * (weekday vs weekend), most recent first. Empty until 7 exist.
 */
const PRIOR_SAME_TYPE: number[][] = DAYS.map((info, d) => {
  const out: number[] = [];
  for (let k = d - 1; k >= 0 && out.length < 7; k--) if (DAYS[k].weekend === info.weekend) out.push(k);
  return out.length === 7 ? out : [];
});

/**
 * Rolling baseline: mean of the same hour over the previous 7 days of the
 * same type (weekdays compare with weekdays, weekends with weekends).
 */
export function sameHourBaseline(arr: Float64Array): Float64Array {
  const out = new Float64Array(arr.length).fill(Number.NaN);
  for (let i = 0; i < arr.length; i++) {
    const prior = PRIOR_SAME_TYPE[Math.floor(i / 24)];
    if (!prior.length) continue;
    const h = i % 24;
    let s = 0;
    for (const k of prior) s += arr[k * 24 + h];
    out[i] = s / 7;
  }
  return out;
}

export type Anomaly = {
  id: string;
  start: number; // hour index
  hours: number;
  excessKWh: number;
  peakPct: number;
  appliance: ApplianceId;
};

export function detectAnomalies(
  total: Float64Array,
  baseline: Float64Array,
  sel: Selection,
  thresholdPct: number,
): { flags: Uint8Array; events: Anomaly[] } {
  const flags = new Uint8Array(total.length);
  const t = thresholdPct / 100;
  for (let i = 0; i < total.length; i++) {
    const b = baseline[i];
    if (Number.isNaN(b)) continue;
    if (total[i] > b * (1 + t) && total[i] - b > MIN_EXCESS_KWH) flags[i] = 1;
  }

  const events: Anomaly[] = [];
  let i = 0;
  while (i < total.length) {
    if (!flags[i]) {
      i++;
      continue;
    }
    const start = i;
    let excess = 0;
    let peak = 0;
    while (i < total.length && flags[i]) {
      excess += total[i] - baseline[i];
      peak = Math.max(peak, total[i] / baseline[i] - 1);
      i++;
    }
    // Attribute to the selected appliance with the largest excess over its own baseline.
    let best: ApplianceId = APPLIANCES[0].id;
    let bestExcess = -Infinity;
    APPLIANCES.forEach((app, a) => {
      if (!sel[app.id]) return;
      const s = DATA.series[a];
      let ex = 0;
      for (let j = start; j < i; j++) {
        let b = 0;
        for (const k of PRIOR_SAME_TYPE[Math.floor(j / 24)]) b += s[k * 24 + (j % 24)];
        ex += s[j] - b / 7;
      }
      if (ex > bestExcess) {
        bestExcess = ex;
        best = app.id;
      }
    });
    events.push({ id: `a${start}`, start, hours: i - start, excessKWh: excess, peakPct: peak * 100, appliance: best });
  }
  return { flags, events };
}

/* ------------------------------------------------------------------ */
/* Tariff                                                              */
/* ------------------------------------------------------------------ */

export type Slab = { upTo: number | null; rate: number };

/** ILLUSTRATIVE progressive slabs, PKR per kWh. Not official NEPRA / DISCO rates. */
export const DEFAULT_SLABS: Slab[] = [
  { upTo: 100, rate: 16 },
  { upTo: 200, rate: 22 },
  { upTo: 300, rate: 27 },
  { upTo: 400, rate: 32 },
  { upTo: 500, rate: 35 },
  { upTo: 700, rate: 38 },
  { upTo: null, rate: 44 },
];
export const DEFAULT_SURCHARGE_PCT = 18;

export type BillLine = { from: number; to: number | null; units: number; rate: number; amount: number };

export function computeBill(units: number, slabs: Slab[], surchargePct: number) {
  const lines: BillLine[] = [];
  let prev = 0;
  let energy = 0;
  for (const s of slabs) {
    const cap = s.upTo ?? Infinity;
    const u = Math.max(0, Math.min(units, cap) - prev);
    const amount = u * s.rate;
    lines.push({ from: prev + 1, to: s.upTo, units: u, rate: s.rate, amount });
    energy += amount;
    prev = cap;
    if (units <= cap) break;
  }
  const surcharge = (energy * surchargePct) / 100;
  return { lines, energy, surcharge, total: energy + surcharge };
}

/* ------------------------------------------------------------------ */
/* Formatting (manual, so server and client output match exactly)      */
/* ------------------------------------------------------------------ */

export function fmtNum(v: number, digits = 0): string {
  const fixed = Math.abs(v).toFixed(digits);
  const [int, dec] = fixed.split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${v < 0 && Number(fixed) !== 0 ? "-" : ""}${grouped}${dec ? `.${dec}` : ""}`;
}

export function fmtPct(v: number, digits = 0): string {
  const r = Number(v.toFixed(digits));
  return `${r > 0 ? "+" : r < 0 ? "−" : "±"}${fmtNum(Math.abs(r), digits)}%`;
}
