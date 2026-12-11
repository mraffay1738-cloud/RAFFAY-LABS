"use client";

import { useMemo, useState } from "react";
import { Pin } from "lucide-react";
import {
  ANNOUNCEMENT_CATEGORIES,
  formatDate,
  relativeDay,
  type Announcement,
  type AnnouncementCategory,
} from "./data";
import { matchAnnouncement } from "./search";
import { EmptyState, FilterChip, FilterGroup, ModuleHeader, ResultBar, Tag, cx } from "./ui";

type PriorityFilter = "all" | "urgent" | "normal";

export function Announcements({
  announcements,
  query,
}: {
  announcements: Announcement[];
  query: string;
}) {
  const [categories, setCategories] = useState<AnnouncementCategory[]>([]);
  const [priority, setPriority] = useState<PriorityFilter>("all");

  const toggleCategory = (c: AnnouncementCategory) =>
    setCategories((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const visible = useMemo(() => {
    const list = announcements.filter(
      (a) =>
        matchAnnouncement(query, a) &&
        (categories.length === 0 || categories.includes(a.category)) &&
        (priority === "all" || a.priority === priority),
    );
    // Pinned urgent first, then newest first.
    return [...list].sort((a, b) => {
      if (a.priority !== b.priority) return a.priority === "urgent" ? -1 : 1;
      return b.date.localeCompare(a.date);
    });
  }, [announcements, query, categories, priority]);

  const urgentCount = visible.filter((a) => a.priority === "urgent").length;
  const filtered = categories.length > 0 || priority !== "all";

  return (
    <section aria-labelledby="an-title">
      <ModuleHeader
        titleId="an-title"
        code="M/02 · Notices"
        title="Campus announcements"
        blurb="Official notices from departments, offices and societies. Urgent notices stay pinned at the top."
      />

      <div className="flex flex-col gap-3 py-4">
        <FilterGroup label="Category">
          <FilterChip pressed={categories.length === 0} onClick={() => setCategories([])}>
            All
          </FilterChip>
          {ANNOUNCEMENT_CATEGORIES.map((c) => (
            <FilterChip key={c} pressed={categories.includes(c)} onClick={() => toggleCategory(c)}>
              {c}
            </FilterChip>
          ))}
        </FilterGroup>
        <FilterGroup label="Priority">
          <FilterChip pressed={priority === "all"} onClick={() => setPriority("all")}>
            All
          </FilterChip>
          <FilterChip tone="signal" pressed={priority === "urgent"} onClick={() => setPriority("urgent")}>
            Urgent
          </FilterChip>
          <FilterChip pressed={priority === "normal"} onClick={() => setPriority("normal")}>
            Normal
          </FilterChip>
        </FilterGroup>
      </div>

      <ResultBar
        shown={visible.length}
        total={announcements.length}
        noun="notices"
        canClear={filtered}
        onClear={() => {
          setCategories([]);
          setPriority("all");
        }}
      />

      {visible.length === 0 ? (
        <EmptyState title="No notices match" hint="Try another category, or clear the search above." />
      ) : (
        <ol className="divide-y divide-rule">
          {visible.map((a, i) => {
            const urgent = a.priority === "urgent";
            const lastPinned = urgent && i === urgentCount - 1 && urgentCount < visible.length;
            return (
              <li
                key={a.id}
                className={cx(
                  "relative grid gap-x-6 gap-y-2 py-4 md:grid-cols-[10rem_1fr]",
                  urgent && "bg-paper-2 pl-4 before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-signal",
                  lastPinned && "border-b border-ink",
                )}
              >
                <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-start">
                  <span className="label-mono text-ink-3">
                    <time dateTime={a.date}>{formatDate(a.date)}</time>
                  </span>
                  <span className="label-mono text-ink-3 md:hidden">·</span>
                  <span className="label-mono text-ink-3">{relativeDay(a.date)}</span>
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {urgent && (
                      <Tag tone="signal">
                        <Pin aria-hidden className="mr-1 size-2.5" />
                        Urgent
                      </Tag>
                    )}
                    <Tag tone="outline">{a.category}</Tag>
                    <span className="label-mono text-ink-3">{a.source}</span>
                  </div>
                  <h3 className="mt-2 font-semibold tracking-tight">{a.title}</h3>
                  <p className="mt-1 max-w-3xl text-sm text-ink-2">{a.body}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
