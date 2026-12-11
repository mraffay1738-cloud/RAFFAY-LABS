"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { ProjectKind, StatusTone } from "@/data/projects";
import { StatusBadge } from "@/components/ui/StatusBadge";

type Item = {
  slug: string;
  index: string;
  title: string;
  kind: ProjectKind;
  kindLabel: string;
  discipline: string;
  tagline: string;
  status: { label: string; tone: StatusTone };
  cover: React.ReactNode;
};

const filters: { key: "all" | ProjectKind; label: string }[] = [
  { key: "all", label: "All" },
  { key: "build", label: "Personal builds" },
  { key: "academic", label: "Academic" },
  { key: "showcase", label: "Showcase builds" },
];

/** Drawing-register style project list with a floating preview on hover (desktop). */
export function ProjectIndex({ items }: { items: Item[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");
  const [hover, setHover] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const shown = useMemo(() => items.filter((i) => filter === "all" || i.kind === filter), [items, filter]);
  const counts = useMemo(
    () => Object.fromEntries(filters.map((f) => [f.key, items.filter((i) => f.key === "all" || i.kind === f.key).length])),
    [items],
  );

  const onMove = (e: React.PointerEvent) => {
    const box = listRef.current?.getBoundingClientRect();
    const el = previewRef.current;
    if (!box || !el) return;
    const x = Math.min(e.clientX - box.left + 28, box.width - el.offsetWidth - 8);
    el.style.transform = `translate(${x}px, ${e.clientY - box.top - 110}px)`;
  };

  const hovered = items.find((i) => i.slug === hover);

  return (
    <div className="mt-16">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink pb-3">
        <p className="label-mono">Register · {shown.length} entries</p>
        <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-1.5">
          {filters.map((f) =>
            counts[f.key] > 0 ? (
              <button
                key={f.key}
                type="button"
                aria-pressed={filter === f.key}
                onClick={() => setFilter(f.key)}
                className="label-mono border border-ink px-2.5 py-1.5 transition-colors hover:bg-paper-2 aria-pressed:bg-ink aria-pressed:text-paper"
              >
                {f.label} <span className="opacity-60">({counts[f.key]})</span>
              </button>
            ) : null,
          )}
        </div>
      </div>

      <div ref={listRef} className="relative" onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        <ul aria-live="polite">
          {shown.map((p) => (
            <li key={p.slug} className="border-b border-ink">
              <Link
                href={`/projects/${p.slug}`}
                transitionTypes={["nav-forward"]}
                onPointerEnter={() => setHover(p.slug)}
                onFocus={() => setHover(null)}
                className="group grid grid-cols-12 items-center gap-x-4 gap-y-3 py-6 transition-colors hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper md:py-7"
              >
                <span className="label-mono col-span-2 pl-2 text-ink-3 group-hover:text-lime md:col-span-1">
                  {p.index}
                </span>
                <span className="col-span-10 md:col-span-5">
                  <span className="block text-[clamp(1.9rem,4vw,3.4rem)] font-extrabold leading-none tracking-[-0.04em] transition-transform duration-300 group-hover:translate-x-2">
                    {p.title}
                  </span>
                  <span className="mt-2 block text-sm text-ink-3 group-hover:text-paper/70">{p.tagline}</span>
                </span>
                <span className="col-span-12 aspect-[16/9] overflow-hidden border border-ink md:hidden">
                  {p.cover}
                </span>
                <span className="label-mono col-span-6 md:col-span-2">
                  <span className="block text-ink-3 group-hover:text-paper/60">{p.kindLabel}</span>
                  {p.discipline}
                </span>
                <span className="col-span-5 md:col-span-3">
                  <StatusBadge label={p.status.label} kind={p.status.tone} />
                </span>
                <span className="col-span-1 flex justify-end pr-2">
                  <ArrowUpRight aria-hidden className="size-6 transition-transform duration-300 group-hover:rotate-45" />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {/* Floating preview, pointer devices only */}
        <div
          ref={previewRef}
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-20 hidden w-[22rem] md:block"
        >
          <AnimatePresence>
            {hovered && (
              <motion.div
                key={hovered.slug}
                initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.92, rotate: -2 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="aspect-[16/10] overflow-hidden border border-ink bg-paper shadow-hard"
              >
                {hovered.cover}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
