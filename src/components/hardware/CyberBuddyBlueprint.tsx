"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { OledFace, type LookTarget } from "./OledFace";
import { emotionMeta, type Emotion } from "./oled";

const VB_W = 520;
const VB_H = 600;
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

/* Head geometry in the drawing's coordinate system */
const HEAD = { x: 110, y: 84, w: 300, h: 196 };
const SCREEN = { x: 46, y: 44, w: 208, h: 104 }; // relative to the head

const pads: { emotion: Emotion; pin: string; cx: number }[] = [
  { emotion: "happy", pin: "T5", cx: 170 },
  { emotion: "sad", pin: "T4", cx: 260 },
  { emotion: "angry", pin: "T0", cx: 350 },
];

const SLEEP_AFTER_MS = 20000;
const TOUCH_MOOD_MS = 3200;

/**
 * Front-elevation "drawing" of Cyber Buddy with a working OLED face.
 * Pin numbers and parts come from the robot's config.h.
 */
export function CyberBuddyBlueprint({ className = "" }: { className?: string }) {
  const [mood, setMood] = useState<Emotion>("idle");
  const lookRef = useRef<LookTarget>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const servoRef = useRef<HTMLSpanElement>(null);
  const gazeRef = useRef<HTMLSpanElement>(null);
  const moodTimer = useRef<number>(0);
  const sleepTimer = useRef<number>(0);
  const moodRef = useRef<Emotion>("idle");

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  const armSleep = useCallback(() => {
    window.clearTimeout(sleepTimer.current);
    sleepTimer.current = window.setTimeout(() => setMood("sleeping"), SLEEP_AFTER_MS);
  }, []);

  const wake = useCallback(() => {
    if (moodRef.current === "sleeping") setMood("idle");
    armSleep();
  }, [armSleep]);

  useEffect(() => {
    armSleep();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    const onMove = (ev: PointerEvent) => {
      const el = rootRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.3;
      const x = Math.max(-1, Math.min(1, (ev.clientX - cx) / (window.innerWidth * 0.45)));
      const y = Math.max(-1, Math.min(1, (ev.clientY - cy) / (window.innerHeight * 0.45)));
      lookRef.current = { x, y };
      const theta = Math.round(90 - x * 30);
      if (headRef.current && !reduce) {
        headRef.current.style.transform = `translateX(${x * 6}px) rotate(${x * 3}deg)`;
      }
      if (servoRef.current) servoRef.current.textContent = `${String(theta).padStart(3, "0")}°`;
      if (gazeRef.current)
        gazeRef.current.textContent = `${x >= 0 ? "+" : "−"}${Math.abs(x).toFixed(2)} ${y >= 0 ? "+" : "−"}${Math.abs(y).toFixed(2)}`;
      wake();
    };
    const onLeave = () => {
      lookRef.current = null;
    };

    if (finePointer) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.clearTimeout(sleepTimer.current);
      window.clearTimeout(moodTimer.current);
    };
  }, [armSleep, wake]);

  const touch = (e: Emotion) => {
    setMood(e);
    window.clearTimeout(moodTimer.current);
    moodTimer.current = window.setTimeout(() => setMood("idle"), TOUCH_MOOD_MS);
    armSleep();
  };

  const source = emotionMeta[mood].source;

  return (
    <figure
      ref={rootRef}
      className={`relative border border-ink bg-blueprint text-paper ${className}`}
      aria-label="Interactive blueprint of the Cyber Buddy robot"
    >
      {/* Drawing */}
      <div className="relative w-full" style={{ aspectRatio: `${VB_W} / ${VB_H}` }}>
        <svg
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="absolute inset-0 size-full"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          aria-hidden
        >
          <defs>
            <marker id="arr" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L8 4 L0 8" fill="currentColor" stroke="none" />
            </marker>
          </defs>

          {/* Centre line */}
          <path d="M260 40 V560" strokeDasharray="14 4 2 4" opacity="0.45" />

          {/* Servo / neck */}
          <rect x="222" y="280" width="76" height="52" />
          <rect x="210" y="292" width="100" height="10" />
          <circle cx="260" cy="292" r="9" />
          <path d="M226 306 A 34 34 0 0 1 294 306" strokeDasharray="3 3" opacity="0.7" />
          <text x="300" y="322" className="font-mono" fontSize="11" fill="currentColor" stroke="none">θ</text>

          {/* Base */}
          <rect x="70" y="332" width="380" height="168" />
          <path d="M70 352 H450" opacity="0.5" />
          {/* ESP32 board, hidden line */}
          <g strokeDasharray="5 3" opacity="0.85">
            <rect x="150" y="366" width="220" height="62" />
            <rect x="176" y="380" width="46" height="34" />
          </g>
          {Array.from({ length: 19 }, (_, i) => (
            <g key={i} opacity="0.85">
              <rect x={158 + i * 11} y="369" width="3" height="3" fill="currentColor" stroke="none" />
              <rect x={158 + i * 11} y="422" width="3" height="3" fill="currentColor" stroke="none" />
            </g>
          ))}
          <text x="236" y="402" className="font-mono" fontSize="10" fill="currentColor" stroke="none" letterSpacing="1">
            ESP32-WROOM
          </text>

          {/* Touch pad wells */}
          {pads.map((p) => (
            <circle key={p.pin} cx={p.cx} cy="462" r="25" opacity="0.5" />
          ))}

          {/* Dimension: screen width */}
          <g opacity="0.9">
            <path d={`M${HEAD.x + SCREEN.x} 70 V58 M${HEAD.x + SCREEN.x + SCREEN.w} 70 V58`} />
            <path d={`M${HEAD.x + SCREEN.x + 4} 63 H${HEAD.x + SCREEN.x + SCREEN.w - 4}`} markerStart="url(#arr)" markerEnd="url(#arr)" />
            <text x="236" y="54" className="font-mono" fontSize="11" fill="currentColor" stroke="none">128 PX</text>
          </g>
          {/* Dimension: screen height */}
          <g opacity="0.9">
            <path d={`M${HEAD.x + HEAD.w + 8} ${HEAD.y + SCREEN.y} H${HEAD.x + HEAD.w + 30} M${HEAD.x + HEAD.w + 8} ${HEAD.y + SCREEN.y + SCREEN.h} H${HEAD.x + HEAD.w + 30}`} />
            <path d={`M${HEAD.x + HEAD.w + 22} ${HEAD.y + SCREEN.y + 4} V${HEAD.y + SCREEN.y + SCREEN.h - 4}`} markerStart="url(#arr)" markerEnd="url(#arr)" />
            <text x={HEAD.x + HEAD.w + 30} y={HEAD.y + SCREEN.y + SCREEN.h / 2 + 4} className="font-mono" fontSize="11" fill="currentColor" stroke="none">64</text>
          </g>

          {/* Callouts */}
          <g fontSize="9" className="font-mono" letterSpacing="0.3">
            <path d="M150 150 L96 150 L70 124 H18" opacity="0.8" />
            <circle cx="150" cy="150" r="2.5" fill="currentColor" />
            <text x="18" y="104" fill="currentColor" stroke="none">SSD1306 OLED</text>
            <text x="18" y="118" fill="currentColor" stroke="none" opacity="0.75">I²C 21/22</text>

            <path d="M222 306 H120 L100 286 H18" opacity="0.8" />
            <circle cx="222" cy="306" r="2.5" fill="currentColor" />
            <text x="18" y="266" fill="currentColor" stroke="none">MG90 SERVO</text>
            <text x="18" y="280" fill="currentColor" stroke="none" opacity="0.75">GPIO 18</text>

            <path d="M370 398 H470 L486 382 H502" opacity="0.8" />
            <circle cx="370" cy="398" r="2.5" fill="currentColor" />
            <text x="502" y="362" fill="currentColor" stroke="none" textAnchor="end">ESP32</text>
            <text x="502" y="376" fill="currentColor" stroke="none" textAnchor="end" opacity="0.75">DEVKIT V1</text>

            <path d="M375 462 H470 L486 446 H502" opacity="0.8" />
            <circle cx="375" cy="462" r="2.5" fill="currentColor" />
            <text x="502" y="426" fill="currentColor" stroke="none" textAnchor="end">TOUCH ×3</text>
            <text x="502" y="440" fill="currentColor" stroke="none" textAnchor="end" opacity="0.75">T5 T4 T0</text>
          </g>

          {/* Title block */}
          <g className="font-mono" fontSize="9.5" letterSpacing="0.8">
            <rect x="290" y="520" width="212" height="62" />
            <path d="M290 541 H502 M290 561 H502 M380 541 V582" />
            <text x="298" y="535" fill="currentColor" stroke="none">DWG CB-01 · CYBER BUDDY</text>
            <text x="298" y="555" fill="currentColor" stroke="none" opacity="0.8">FRONT ELEV.</text>
            <text x="388" y="555" fill="currentColor" stroke="none" opacity="0.8">SCALE NTS</text>
            <text x="298" y="575" fill="currentColor" stroke="none" opacity="0.8">FW 2.0.0</text>
            <text x="388" y="575" fill="currentColor" stroke="none" opacity="0.8">SHEET 1/1</text>
          </g>
        </svg>

        {/* Head: moves with the "servo" */}
        <div
          ref={headRef}
          className="absolute transition-transform duration-300 ease-out"
          style={{
            left: pct(HEAD.x, VB_W),
            top: pct(HEAD.y, VB_H),
            width: pct(HEAD.w, VB_W),
            height: pct(HEAD.h, VB_H),
            transformOrigin: "50% 100%",
          }}
        >
          <svg viewBox={`0 0 ${HEAD.w} ${HEAD.h}`} className="absolute inset-0 size-full" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden>
            <rect x="0.6" y="0.6" width={HEAD.w - 1.2} height={HEAD.h - 1.2} rx="22" />
            <rect x="12" y="12" width={HEAD.w - 24} height={HEAD.h - 24} rx="14" opacity="0.5" />
            <rect x={SCREEN.x - 8} y={SCREEN.y - 8} width={SCREEN.w + 16} height={SCREEN.h + 16} rx="4" />
            <circle cx="24" cy="24" r="3" opacity="0.6" />
            <circle cx={HEAD.w - 24} cy="24" r="3" opacity="0.6" />
            <circle cx="24" cy={HEAD.h - 24} r="3" opacity="0.6" />
            <circle cx={HEAD.w - 24} cy={HEAD.h - 24} r="3" opacity="0.6" />
          </svg>
          <div
            className="absolute bg-black outline outline-1 outline-paper/40"
            style={{
              left: pct(SCREEN.x, HEAD.w),
              top: pct(SCREEN.y, HEAD.h),
              width: pct(SCREEN.w, HEAD.w),
            }}
          >
            <OledFace emotion={mood} lookRef={lookRef} />
          </div>
        </div>

        {/* Touch pads, real buttons */}
        {pads.map((p) => (
          <button
            key={p.pin}
            type="button"
            onClick={() => touch(p.emotion)}
            aria-pressed={mood === p.emotion}
            className="group absolute grid place-items-center rounded-full border border-paper bg-cobalt-deep transition-colors hover:bg-paper hover:text-cobalt aria-pressed:bg-lime aria-pressed:text-ink focus-visible:outline-lime"
            style={{
              left: pct(p.cx - 19, VB_W),
              top: pct(462 - 19, VB_H),
              width: pct(38, VB_W),
              aspectRatio: "1",
            }}
          >
            <span className="font-mono text-[clamp(7px,1.6vw,10px)] font-medium">{p.pin}</span>
            <span className="sr-only">Touch pad {p.pin}: make Cyber Buddy {emotionMeta[p.emotion].label.toLowerCase()}</span>
          </button>
        ))}
      </div>

      {/* Live readout */}
      <figcaption className="grid grid-cols-3 border-t border-paper/40 font-mono text-[10px] uppercase tracking-wider sm:text-[11px]">
        <span className="border-r border-paper/40 px-3 py-2">
          <span className="opacity-60">Servo θ </span>
          <span ref={servoRef}>090°</span>
        </span>
        <span className="border-r border-paper/40 px-3 py-2">
          <span className="opacity-60">Gaze </span>
          <span ref={gazeRef}>auto</span>
        </span>
        <span className="px-3 py-2" aria-live="polite">
          <span className="opacity-60">Mood </span>
          {emotionMeta[mood].label}
          {source === "touch" && <span className="ml-1 bg-lime px-1 text-ink">touch</span>}
        </span>
      </figcaption>
    </figure>
  );
}
