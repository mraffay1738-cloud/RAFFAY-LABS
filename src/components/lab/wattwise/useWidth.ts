"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Tracks an element's content width so SVG charts can use a 1:1 viewBox
 * (crisp text at every size). Starts from a fixed width so the server and the
 * first client render match; the observer updates it after mount.
 */
export function useWidth<T extends HTMLElement>(initial = 720) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(initial);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.round(entries[0]?.contentRect.width ?? 0);
      if (w > 0) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return [ref, width] as const;
}

/** "Nice" axis ceiling and ticks for a 0-based scale. */
export function niceScale(max: number, count = 4) {
  if (!(max > 0)) return { max: 1, ticks: [0, 0.5, 1] };
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag;
  const top = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = 0; v <= top + step / 2; v += step) ticks.push(Number(v.toFixed(6)));
  return { max: top, ticks };
}

export function fmtTick(v: number): string {
  if (v >= 10_000) return `${Math.round(v / 1000)}K`;
  if (v >= 1000) return v.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (Number.isInteger(v)) return String(v);
  return v.toFixed(v < 1 ? 2 : 1).replace(/0+$/, "").replace(/\.$/, "");
}
