"use client";

import { useEffect, useState } from "react";
import { OledFace } from "./OledFace";
import { emotions, type Emotion } from "./oled";

const cycle: Emotion[] = emotions.filter((e) => e !== "thinking");

/** OLED face that steps through every expression; holds still for reduced motion. */
export function CyclingFace({ interval = 2400 }: { interval?: number }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % cycle.length), interval);
    return () => window.clearInterval(id);
  }, [interval]);
  return <OledFace emotion={cycle[i]} />;
}
