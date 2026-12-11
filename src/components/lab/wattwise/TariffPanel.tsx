"use client";

import { RotateCcw } from "lucide-react";
import { computeBill, DEFAULT_SLABS, DEFAULT_SURCHARGE_PCT, fmtNum, type Slab } from "./data";

type Props = {
  slabs: Slab[];
  surcharge: number;
  projectedUnits: number;
  onRate: (index: number, rate: number) => void;
  onSurcharge: (pct: number) => void;
  onReset: () => void;
};

/** Editable illustrative slab table + projected month-end bill. */
export function TariffPanel({ slabs, surcharge, projectedUnits, onRate, onSurcharge, onReset }: Props) {
  const bill = computeBill(projectedUnits, slabs, surcharge);
  const isDefault =
    surcharge === DEFAULT_SURCHARGE_PCT && slabs.every((s, i) => s.rate === DEFAULT_SLABS[i].rate);

  return (
    <div>
      <p className="mb-3 border-l-2 border-ink bg-paper-2 px-3 py-2 text-xs leading-relaxed text-ink-2">
        <strong className="font-semibold text-ink">Illustrative rates.</strong> Sample progressive slabs for the demo, not
        official NEPRA or LESCO tariffs. Real bills add fixed charges, fuel adjustments and taxes under different rules.
        Edit any rate to see the bill update.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[300px] font-mono text-xs tabular-nums">
          <caption className="sr-only">Slab rates in PKR per unit, with units and amount for the projected December bill</caption>
          <thead>
            <tr className="border-b border-ink text-left">
              <th scope="col" className="py-1.5 pr-2 font-normal text-ink-3">Slab (kWh)</th>
              <th scope="col" className="py-1.5 pr-2 font-normal text-ink-3">PKR / unit</th>
              <th scope="col" className="py-1.5 pr-2 text-right font-normal text-ink-3">Units</th>
              <th scope="col" className="py-1.5 text-right font-normal text-ink-3">PKR</th>
            </tr>
          </thead>
          <tbody>
            {slabs.map((s, i) => {
              const from = i === 0 ? 1 : (slabs[i - 1].upTo ?? 0) + 1;
              const line = bill.lines[i];
              const used = line && line.units > 0;
              const label = s.upTo == null ? `${from}+` : `${from}–${s.upTo}`;
              return (
                <tr key={label} className={`border-b border-rule ${used ? "" : "text-ink-3"}`}>
                  <th scope="row" className="py-1 pr-2 text-left font-normal">
                    {used && <span aria-hidden className="mr-1.5 inline-block size-1.5 bg-cobalt align-middle" />}
                    {label}
                  </th>
                  <td className="py-1 pr-2">
                    <input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      max={500}
                      step={0.5}
                      value={s.rate}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        if (Number.isFinite(v)) onRate(i, Math.max(0, Math.min(500, v)));
                      }}
                      aria-label={`Rate for slab ${label} kWh, PKR per unit`}
                      className="w-20 border border-rule bg-paper px-1.5 py-1 text-ink focus:border-cobalt"
                    />
                  </td>
                  <td className="py-1 pr-2 text-right">{used ? fmtNum(line.units, 0) : "–"}</td>
                  <td className="py-1 text-right">{used ? fmtNum(line.amount, 0) : "–"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 font-mono text-xs">
          <span className="label-mono text-ink-3">Taxes & charges</span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            max={100}
            step={1}
            value={surcharge}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (Number.isFinite(v)) onSurcharge(Math.max(0, Math.min(100, v)));
            }}
            className="w-16 border border-rule bg-paper px-1.5 py-1 tabular-nums focus:border-cobalt"
          />
          %
        </label>
        <button
          type="button"
          onClick={onReset}
          disabled={isDefault}
          className="label-mono inline-flex items-center gap-1.5 border border-ink px-2 py-1 hover:bg-ink hover:text-paper disabled:border-rule disabled:text-ink-3 disabled:hover:bg-transparent"
        >
          <RotateCcw aria-hidden className="size-3" /> Reset sample rates
        </button>
      </div>

      <dl className="mt-4 grid grid-cols-3 border-t border-ink pt-3 font-mono text-xs tabular-nums">
        <div>
          <dt className="label-mono text-ink-3">Energy</dt>
          <dd>{fmtNum(bill.energy, 0)}</dd>
        </div>
        <div>
          <dt className="label-mono text-ink-3">+ {fmtNum(surcharge, 0)}%</dt>
          <dd>{fmtNum(bill.surcharge, 0)}</dd>
        </div>
        <div className="text-right">
          <dt className="label-mono text-ink-3">Dec total</dt>
          <dd className="text-base font-semibold">PKR {fmtNum(bill.total, 0)}</dd>
        </div>
      </dl>
    </div>
  );
}
