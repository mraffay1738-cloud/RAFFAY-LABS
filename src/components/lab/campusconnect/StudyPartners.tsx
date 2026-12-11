"use client";

import { useMemo, useState } from "react";
import { Check, Monitor, Send, Users } from "lucide-react";
import { COURSES, SLOTS, courseName, type CourseCode, type Slot, type Student } from "./data";
import { matchStudent } from "./search";
import { EmptyState, FilterChip, FilterGroup, ModuleHeader, ResultBar, Tag, cx } from "./ui";

type ModeFilter = "all" | "in-person" | "online";

const MODE_LABEL: Record<Student["mode"], string> = {
  "in-person": "In person",
  online: "Online",
  either: "Either",
};

export function StudyPartners({
  students,
  query,
  requested,
  onToggleRequest,
}: {
  students: Student[];
  query: string;
  requested: ReadonlySet<string>;
  onToggleRequest: (id: string) => void;
}) {
  const [course, setCourse] = useState<CourseCode | "all">("all");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [mode, setMode] = useState<ModeFilter>("all");

  const toggleSlot = (s: Slot) =>
    setSlots((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  const visible = useMemo(
    () =>
      students.filter(
        (s) =>
          matchStudent(query, s) &&
          (course === "all" || s.courses.includes(course)) &&
          (slots.length === 0 || s.slots.some((x) => slots.includes(x))) &&
          (mode === "all" || s.mode === mode || s.mode === "either"),
      ),
    [students, query, course, slots, mode],
  );

  const filtered = course !== "all" || slots.length > 0 || mode !== "all";

  return (
    <section aria-labelledby="sp-title">
      <ModuleHeader
        titleId="sp-title"
        code="M/03 · Study partners"
        title="Find a study partner"
        blurb="Match with classmates by course and free time. Requests are simulated: nobody is notified."
        action={
          <p className="label-mono inline-flex h-10 items-center gap-2 border border-ink px-3">
            <Send aria-hidden className="size-3.5" />
            Requests sent
            <span className="bg-lime px-1.5 tabular-nums text-ink">{requested.size}</span>
          </p>
        }
      />

      <div className="flex flex-col gap-3 py-4">
        <FilterGroup label="Course">
          <FilterChip pressed={course === "all"} onClick={() => setCourse("all")}>
            All
          </FilterChip>
          {COURSES.map((c) => (
            <FilterChip key={c.code} pressed={course === c.code} onClick={() => setCourse(c.code)}>
              <span title={c.name}>{c.code}</span>
              <span className="sr-only"> {c.name}</span>
            </FilterChip>
          ))}
        </FilterGroup>
        <FilterGroup label="Free at">
          {SLOTS.map((s) => (
            <FilterChip key={s} pressed={slots.includes(s)} onClick={() => toggleSlot(s)}>
              {s}
            </FilterChip>
          ))}
        </FilterGroup>
        <FilterGroup label="Mode">
          {(
            [
              ["all", "Any"],
              ["in-person", "In person"],
              ["online", "Online"],
            ] as const
          ).map(([v, l]) => (
            <FilterChip key={v} pressed={mode === v} onClick={() => setMode(v)}>
              {l}
            </FilterChip>
          ))}
        </FilterGroup>
      </div>

      <ResultBar
        shown={visible.length}
        total={students.length}
        noun="students"
        canClear={filtered}
        onClear={() => {
          setCourse("all");
          setSlots([]);
          setMode("all");
        }}
      />

      {visible.length === 0 ? (
        <EmptyState
          title="No study partners match"
          hint="Widen the time slots or pick another course. Partners who are fine with either mode appear under both."
        />
      ) : (
        <ul className="grid border-l border-rule sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((s) => {
            const isRequested = requested.has(s.id);
            return (
              <li key={s.id} className="flex flex-col gap-3 border-r border-b border-rule p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden
                      className="grid size-10 shrink-0 place-items-center border border-ink font-mono text-sm font-semibold"
                    >
                      {s.name.slice(0, 1)}
                      {s.name.split(" ")[1]?.slice(0, 1)}
                    </span>
                    <div>
                      <h3 className="font-semibold tracking-tight">{s.name}</h3>
                      <p className="label-mono text-ink-3">
                        {s.program} · Year {s.year}
                      </p>
                    </div>
                  </div>
                  <span className="label-mono inline-flex items-center gap-1 text-ink-2">
                    {s.mode === "online" ? (
                      <Monitor aria-hidden className="size-3" />
                    ) : (
                      <Users aria-hidden className="size-3" />
                    )}
                    {MODE_LABEL[s.mode]}
                  </span>
                </div>
                <ul aria-label="Courses" className="flex flex-col gap-1">
                  {s.courses.map((c) => (
                    <li key={c} className="flex items-baseline gap-2 text-sm">
                      <span className={cx("label-mono w-14 shrink-0", c === course ? "text-cobalt" : "text-ink-3")}>
                        {c}
                      </span>
                      <span className={cx(c === course && "font-semibold")}>{courseName(c)}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-sm text-ink-2">{s.note}</p>
                <div aria-label="Availability" className="flex flex-wrap gap-1">
                  {s.slots.map((x) => (
                    <Tag key={x} tone={slots.includes(x) ? "cobalt" : "muted"}>
                      {x}
                    </Tag>
                  ))}
                </div>
                <button
                  type="button"
                  aria-pressed={isRequested}
                  onClick={() => onToggleRequest(s.id)}
                  className={cx(
                    "label-mono mt-auto inline-flex h-9 items-center justify-center gap-2 border transition-colors",
                    isRequested
                      ? "border-cobalt bg-cobalt text-paper hover:bg-cobalt-deep"
                      : "border-ink text-ink hover:bg-ink hover:text-paper",
                  )}
                >
                  {isRequested ? <Check aria-hidden className="size-3.5" /> : <Send aria-hidden className="size-3.5" />}
                  {isRequested ? "Requested · undo" : "Send request"}
                  <span className="sr-only"> to {s.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
