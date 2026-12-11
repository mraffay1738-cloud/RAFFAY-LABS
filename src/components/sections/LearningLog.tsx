"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { learningLog } from "@/data/about";

/** Interactive timeline. A tab list with arrow-key navigation. */
export function LearningLog() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useReducedMotion();
  const entry = learningLog[active];

  const onKey = (e: React.KeyboardEvent) => {
    const last = learningLog.length - 1;
    let next = active;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = active === last ? 0 : active + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = active === 0 ? last : active - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    else return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="border border-ink bg-paper">
      <div className="flex items-center justify-between border-b border-ink px-4 py-2">
        <p className="label-mono">Learning log</p>
        <p className="label-mono text-ink-3">
          {String(active + 1).padStart(2, "0")} / {String(learningLog.length).padStart(2, "0")}
        </p>
      </div>

      <div role="tablist" aria-label="Learning journey" className="relative grid grid-cols-6" onKeyDown={onKey}>
        <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-rule" />
        {learningLog.map((e, i) => (
          <button
            key={e.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            role="tab"
            id={`log-tab-${e.id}`}
            aria-selected={i === active}
            aria-controls="log-panel"
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className="group relative flex flex-col items-center gap-2 py-4"
          >
            <span className="label-mono text-ink-3 group-aria-selected:text-ink">
              {e.when ?? `P${String(i).padStart(2, "0")}`}
            </span>
            <span
              aria-hidden
              className={`relative z-10 size-3 border border-ink transition-all duration-300 ${
                i < active ? "bg-ink" : i === active ? "scale-150 bg-cobalt" : "bg-paper"
              }`}
            />
            <span className="sr-only">{e.title}</span>
          </button>
        ))}
      </div>

      <div
        id="log-panel"
        role="tabpanel"
        aria-labelledby={`log-tab-${entry.id}`}
        className="min-h-[13rem] border-t border-ink p-5 sm:p-6"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={entry.id}
            initial={reduce ? false : { opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: -12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <h3 className="text-2xl font-bold tracking-tight">{entry.title}</h3>
            <p className="mt-3 max-w-xl leading-relaxed text-ink-2">{entry.body}</p>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {entry.tags.map((t) => (
                <li key={t} className="label-mono border border-rule px-1.5 py-0.5 text-ink-2">
                  {t}
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
