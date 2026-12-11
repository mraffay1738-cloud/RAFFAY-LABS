"use client";

import { useEffect, useRef } from "react";
import { drawFrame, emotionMeta, OLED_H, OLED_W, poseLook, type Emotion } from "./oled";

export type LookTarget = { x: number; y: number } | null;

type Props = {
  emotion: Emotion;
  /**
   * Optional pointer-driven look target (-1..1). Mutate `.current` from the
   * parent; the face reads it every frame without re-rendering.
   * When null, the eyes glance around on their own.
   */
  lookRef?: React.RefObject<LookTarget>;
  /** Pixel colour. Defaults to a cool OLED white. */
  ink?: [number, number, number];
  className?: string;
};

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function OledFace({ emotion, lookRef, ink = [226, 236, 255], className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const emotionRef = useRef(emotion);
  const inkRef = useRef(ink);

  useEffect(() => {
    emotionRef.current = emotion;
    inkRef.current = ink;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    if (!canvas || !ctx) return;

    const look = { x: 0, y: 0 };
    let auto = { x: 0, y: 0 };
    let nextGlance = 1.2;
    let nextBlink = 2.5;
    let blinkStart = -1;
    let raf = 0;
    let visible = true;
    const t0 = performance.now();

    const render = (t: number) => {
      const e = emotionRef.current;
      const fixed = poseLook(e);
      const target = fixed ?? lookRef?.current ?? auto;

      // Idle glances when nothing drives the eyes.
      if (t > nextGlance) {
        auto = { x: (Math.random() * 2 - 1) * 0.8, y: (Math.random() * 2 - 1) * 0.5 };
        if (Math.random() < 0.35) auto = { x: 0, y: 0 };
        nextGlance = t + 1.2 + Math.random() * 2.2;
      }
      look.x += (target.x - look.x) * 0.18;
      look.y += (target.y - look.y) * 0.18;

      let blink = 0;
      if (t > nextBlink && blinkStart < 0) blinkStart = t;
      if (blinkStart >= 0) {
        const p = (t - blinkStart) / 0.16;
        if (p >= 1) {
          blinkStart = -1;
          nextBlink = t + 2.2 + Math.random() * 3.5;
        } else blink = Math.sin(Math.PI * p);
      }

      drawFrame(ctx, { emotion: e, look, blink, t }, inkRef.current);
    };

    if (prefersReducedMotion()) {
      // One still frame per emotion change; no idle motion.
      let last: Emotion | null = null;
      const id = window.setInterval(() => {
        if (emotionRef.current !== last) {
          last = emotionRef.current;
          const fixed = poseLook(last);
          if (fixed) Object.assign(look, fixed);
          else Object.assign(look, { x: 0, y: 0 });
          drawFrame(ctx, { emotion: last, look, blink: 0, t: 0 }, inkRef.current);
        }
      }, 120);
      return () => window.clearInterval(id);
    }

    const loop = (now: number) => {
      render((now - t0) / 1000);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    render(0);
    start();

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [lookRef]);

  return (
    <canvas
      ref={canvasRef}
      width={OLED_W}
      height={OLED_H}
      role="img"
      aria-label={`OLED face showing the ${emotionMeta[emotion].label} expression`}
      className={className}
      style={{ imageRendering: "pixelated", width: "100%", height: "auto", display: "block" }}
    />
  );
}
