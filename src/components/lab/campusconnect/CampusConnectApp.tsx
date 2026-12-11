"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BookOpen, Megaphone, PackageSearch, Search, Users, X } from "lucide-react";
import {
  ANNOUNCEMENTS,
  LOST_FOUND,
  RESOURCES,
  STUDENTS,
  TODAY,
  formatDate,
  type LostFoundItem,
  type Resource,
} from "./data";
import { matchAnnouncement, matchItem, matchResource, matchStudent } from "./search";
import { LostFound } from "./LostFound";
import { Announcements } from "./Announcements";
import { StudyPartners } from "./StudyPartners";
import { Resources } from "./Resources";
import { cx } from "./ui";

type TabId = "lost" | "notices" | "partners" | "resources";

const TABS: Array<{ id: TabId; label: string; short: string; icon: typeof Search }> = [
  { id: "lost", label: "Lost & found", short: "Lost & found", icon: PackageSearch },
  { id: "notices", label: "Announcements", short: "Notices", icon: Megaphone },
  { id: "partners", label: "Study partners", short: "Partners", icon: Users },
  { id: "resources", label: "Resources", short: "Resources", icon: BookOpen },
];

export function CampusConnectApp() {
  const [tab, setTab] = useState<TabId>("lost");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<LostFoundItem[]>(LOST_FOUND);
  const [resources, setResources] = useState<Resource[]>(RESOURCES);
  const [requested, setRequested] = useState<ReadonlySet<string>>(() => new Set());
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduce = useReducedMotion();

  const q = query.trim();

  const counts = useMemo(
    () => ({
      lost: items.filter((i) => matchItem(q, i)).length,
      notices: ANNOUNCEMENTS.filter((a) => matchAnnouncement(q, a)).length,
      partners: STUDENTS.filter((s) => matchStudent(q, s)).length,
      resources: resources.filter((r) => matchResource(q, r)).length,
    }),
    [items, resources, q],
  );
  const totalMatches = counts.lost + counts.notices + counts.partners + counts.resources;

  const stats: Record<TabId, { value: number; caption: string }> = {
    lost: { value: items.filter((i) => !i.resolved).length, caption: "open reports" },
    notices: {
      value: ANNOUNCEMENTS.filter((a) => a.priority === "urgent").length,
      caption: "urgent notices",
    },
    partners: { value: STUDENTS.length, caption: "students listed" },
    resources: { value: resources.length, caption: "shared files" },
  };

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = -1;
    if (e.key === "ArrowRight") next = (index + 1) % TABS.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setTab(TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
      {/* ---------- Title + search ---------- */}
      <div className="grid gap-6 border-b border-ink py-8 lg:grid-cols-[1fr_minmax(0,32rem)] lg:items-end lg:py-10">
        <div>
          <p className="label-mono text-ink-3">
            Campus platform · <time dateTime={TODAY}>{formatDate(TODAY)}</time>
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.04em] sm:text-5xl">
            CampusConnect
            <span className="font-serif text-3xl font-normal tracking-normal text-ink-3 italic sm:text-4xl">
              {" "}
              for one campus
            </span>
          </h1>
          <p className="mt-3 max-w-xl text-ink-2">
            Lost items, official notices, study partners and shared notes in one searchable place,
            instead of scattered across group chats.
          </p>
        </div>
        <div role="search">
          <label htmlFor="cc-search" className="label-mono text-ink-2">
            Search everything
          </label>
          <div className="relative mt-2">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" />
            <input
              id="cc-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try “calculator”, “CS-201”, “Block C”…"
              className="h-12 w-full border border-ink bg-paper pr-11 pl-10 text-base shadow-hard placeholder:text-ink-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center hover:bg-paper-2"
              >
                <X aria-hidden className="size-4" />
              </button>
            )}
          </div>
          <p aria-live="polite" className="label-mono mt-2 min-h-4 text-ink-3">
            {q ? (
              <>
                <span className={cx("px-1 text-ink", totalMatches > 0 ? "bg-lime" : "bg-paper-3")}>
                  {totalMatches}
                </span>{" "}
                {totalMatches === 1 ? "match" : "matches"} across all modules
              </>
            ) : (
              "Searches lost & found, notices, partners and resources"
            )}
          </p>
        </div>
      </div>

      {/* ---------- Overview strip ---------- */}
      <ul aria-label="Overview" className="grid grid-cols-2 border-b border-ink lg:grid-cols-4">
        {TABS.map((t, i) => {
          const active = tab === t.id;
          const stat = stats[t.id];
          return (
            <li
              key={t.id}
              className={cx(
                "border-rule",
                i % 2 === 1 && "border-l",
                i >= 2 && "border-t lg:border-t-0",
                i === 2 && "lg:border-l",
              )}
            >
              <button
                type="button"
                onClick={() => setTab(t.id)}
                className={cx(
                  "group flex h-full w-full flex-col items-start gap-1 px-3 py-4 text-left transition-colors sm:px-4",
                  active ? "bg-ink text-paper" : "hover:bg-paper-2",
                )}
              >
                <span className={cx("label-mono", active ? "text-paper/70" : "text-ink-3")}>
                  0{i + 1} · {t.label}
                </span>
                <span className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl">
                    {String(stat.value).padStart(2, "0")}
                  </span>
                  <span className={cx("text-xs", active ? "text-paper/80" : "text-ink-2")}>
                    {stat.caption}
                  </span>
                </span>
                {q && (
                  <span
                    className={cx(
                      "label-mono px-1",
                      counts[t.id] > 0 ? "bg-lime text-ink" : active ? "text-paper/60" : "text-ink-3",
                    )}
                  >
                    {counts[t.id]} {counts[t.id] === 1 ? "match" : "matches"}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {/* ---------- Tabs ---------- */}
      <div className="sticky top-12 z-30 -mx-4 border-b border-ink bg-paper px-4 sm:-mx-6 sm:px-6">
        <div role="tablist" aria-label="Modules" className="flex overflow-x-auto">
          {TABS.map((t, i) => {
            const active = tab === t.id;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                id={`cc-tab-${t.id}`}
                role="tab"
                type="button"
                aria-selected={active}
                aria-controls={active ? `cc-panel-${t.id}` : undefined}
                tabIndex={active ? 0 : -1}
                onClick={() => setTab(t.id)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={cx(
                  "relative flex h-12 shrink-0 items-center gap-2 px-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:-outline-offset-2 sm:px-4",
                  active ? "text-cobalt" : "text-ink-2 hover:text-ink",
                )}
              >
                <Icon aria-hidden className="size-4" />
                <span className="sm:hidden">{t.short}</span>
                <span className="hidden sm:inline">{t.label}</span>
                {q && (
                  <span
                    className={cx(
                      "label-mono rounded-sm px-1 tabular-nums",
                      counts[t.id] > 0 ? "bg-lime text-ink" : "bg-paper-3 text-ink-3",
                    )}
                  >
                    {counts[t.id]}
                  </span>
                )}
                {active && <span aria-hidden className="absolute inset-x-0 -bottom-px h-[3px] bg-cobalt" />}
              </button>
            );
          })}
          <span className="label-mono ml-auto hidden shrink-0 items-center pl-4 text-ink-3 md:flex">
            Demo data · changes reset on reload
          </span>
        </div>
      </div>

      {/* ---------- Panel ---------- */}
      <motion.div
        key={tab}
        id={`cc-panel-${tab}`}
        role="tabpanel"
        aria-labelledby={`cc-tab-${tab}`}
        initial={reduce ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="py-8"
      >
        {tab === "lost" && (
          <LostFound
            items={items}
            query={q}
            onAdd={(item) => setItems((prev) => [item, ...prev])}
            onToggleResolved={(id) =>
              setItems((prev) => prev.map((i) => (i.id === id ? { ...i, resolved: !i.resolved } : i)))
            }
          />
        )}
        {tab === "notices" && <Announcements announcements={ANNOUNCEMENTS} query={q} />}
        {tab === "partners" && (
          <StudyPartners
            students={STUDENTS}
            query={q}
            requested={requested}
            onToggleRequest={(id) =>
              setRequested((prev) => {
                const next = new Set(prev);
                if (next.has(id)) next.delete(id);
                else next.add(id);
                return next;
              })
            }
          />
        )}
        {tab === "resources" && (
          <Resources resources={resources} query={q} onAdd={(r) => setResources((prev) => [r, ...prev])} />
        )}
      </motion.div>

      <p className="label-mono border-t border-rule py-4 text-ink-3 md:hidden">
        Demo data · changes reset on reload
      </p>
    </div>
  );
}
