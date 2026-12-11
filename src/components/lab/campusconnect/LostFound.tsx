"use client";

import { useId, useMemo, useState, type FormEvent } from "react";
import { Check, MapPin, Plus, RotateCcw, X } from "lucide-react";
import {
  ITEM_CATEGORIES,
  TODAY,
  formatDate,
  relativeDay,
  type ItemCategory,
  type LostFoundItem,
} from "./data";
import { matchItem } from "./search";
import {
  EmptyState,
  FilterChip,
  FilterGroup,
  ModuleHeader,
  PrimaryButton,
  ResultBar,
  Segmented,
  SelectField,
  Tag,
  TextField,
  cx,
} from "./ui";

type KindFilter = "all" | "lost" | "found";
type StatusFilter = "open" | "resolved" | "all";

export function LostFound({
  items,
  query,
  onAdd,
  onToggleResolved,
}: {
  items: LostFoundItem[];
  query: string;
  onAdd: (item: LostFoundItem) => void;
  onToggleResolved: (id: string) => void;
}) {
  const [kind, setKind] = useState<KindFilter>("all");
  const [category, setCategory] = useState<ItemCategory | "all">("all");
  const [status, setStatus] = useState<StatusFilter>("open");
  const [formOpen, setFormOpen] = useState(false);
  const formId = useId();

  const visible = useMemo(
    () =>
      items.filter(
        (i) =>
          matchItem(query, i) &&
          (kind === "all" || i.kind === kind) &&
          (category === "all" || i.category === category) &&
          (status === "all" || (status === "resolved") === i.resolved),
      ),
    [items, query, kind, category, status],
  );

  const filtered = kind !== "all" || category !== "all" || status !== "open";
  const clear = () => {
    setKind("all");
    setCategory("all");
    setStatus("open");
  };

  return (
    <section aria-labelledby="lf-title">
      <ModuleHeader
        titleId="lf-title"
        code="M/01 · Lost & found"
        title="Lost & found board"
        blurb="Report something you lost or found on campus. Mark it returned once it is back with its owner."
        action={
          <PrimaryButton
            onClick={() => setFormOpen((o) => !o)}
            expanded={formOpen}
            controls={formId}
          >
            {formOpen ? <X aria-hidden className="size-3.5" /> : <Plus aria-hidden className="size-3.5" />}
            {formOpen ? "Close form" : "Report an item"}
          </PrimaryButton>
        }
      />

      {formOpen && (
        <ReportForm
          id={formId}
          onCancel={() => setFormOpen(false)}
          onSubmit={(item) => {
            onAdd(item);
            setFormOpen(false);
            setStatus("open");
          }}
        />
      )}

      <div className="flex flex-col gap-3 py-4">
        <FilterGroup label="Type">
          {(["all", "lost", "found"] as const).map((k) => (
            <FilterChip key={k} pressed={kind === k} onClick={() => setKind(k)}>
              {k === "all" ? "All" : k}
            </FilterChip>
          ))}
        </FilterGroup>
        <FilterGroup label="Category">
          <FilterChip pressed={category === "all"} onClick={() => setCategory("all")}>
            All
          </FilterChip>
          {ITEM_CATEGORIES.map((c) => (
            <FilterChip key={c} pressed={category === c} onClick={() => setCategory(c)}>
              {c}
            </FilterChip>
          ))}
        </FilterGroup>
        <FilterGroup label="Status">
          {(
            [
              ["open", "Open"],
              ["resolved", "Returned"],
              ["all", "All"],
            ] as const
          ).map(([v, l]) => (
            <FilterChip key={v} pressed={status === v} onClick={() => setStatus(v)}>
              {l}
            </FilterChip>
          ))}
        </FilterGroup>
      </div>

      <ResultBar
        shown={visible.length}
        total={items.length}
        noun="items"
        canClear={filtered}
        onClear={clear}
      />

      {visible.length === 0 ? (
        <EmptyState
          title="No items match"
          hint="Try a different search or clear the filters. Returned items are hidden unless you pick Returned or All."
        />
      ) : (
        <ul className="divide-y divide-rule">
          {visible.map((item) => (
            <li
              key={item.id}
              className={cx(
                "grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 py-4 md:grid-cols-[5.5rem_1fr_12rem_auto] md:items-start",
                item.resolved && "text-ink-3",
              )}
            >
              <div className="row-span-2 md:row-span-1">
                <Tag tone={item.kind === "lost" ? "signal" : "cobalt"}>{item.kind}</Tag>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3
                    className={cx(
                      "font-semibold tracking-tight",
                      item.resolved ? "line-through decoration-1" : "text-ink",
                    )}
                  >
                    {item.title}
                  </h3>
                  {item.isNew && <Tag tone="lime">New</Tag>}
                  {item.resolved && <Tag tone="muted">Returned</Tag>}
                </div>
                <p className="mt-1 text-sm text-ink-2">{item.description}</p>
                <p className="label-mono mt-2 flex flex-wrap gap-x-3 gap-y-1 text-ink-3">
                  <span>{item.category}</span>
                  <span>Contact {item.contact}</span>
                </p>
              </div>
              <div className="col-start-2 flex flex-col gap-1 md:col-start-auto">
                <span className="inline-flex items-center gap-1.5 text-sm">
                  <MapPin aria-hidden className="size-3.5 shrink-0 text-ink-3" />
                  {item.location}
                </span>
                <span className="label-mono text-ink-3">
                  <time dateTime={item.date}>{formatDate(item.date)}</time> · {relativeDay(item.date)}
                </span>
              </div>
              <div className="col-start-2 md:col-start-auto">
                <button
                  type="button"
                  aria-pressed={item.resolved}
                  onClick={() => onToggleResolved(item.id)}
                  className={cx(
                    "label-mono inline-flex h-8 items-center gap-1.5 border px-2.5 transition-colors",
                    item.resolved
                      ? "border-rule text-ink-3 hover:border-ink hover:text-ink"
                      : "border-ink text-ink hover:bg-ink hover:text-paper",
                  )}
                >
                  {item.resolved ? (
                    <>
                      <RotateCcw aria-hidden className="size-3" /> Reopen
                    </>
                  ) : (
                    <>
                      <Check aria-hidden className="size-3" />
                      {item.kind === "lost" ? "Mark returned" : "Mark claimed"}
                    </>
                  )}
                  <span className="sr-only"> for {item.title}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ReportForm({
  id,
  onSubmit,
  onCancel,
}: {
  id: string;
  onSubmit: (item: LostFoundItem) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<"lost" | "found">("lost");
  const [category, setCategory] = useState<ItemCategory>("ID card");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState(TODAY);
  const [description, setDescription] = useState("");
  const [contact, setContact] = useState("");

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim() || !location.trim() || !contact.trim()) return;
    onSubmit({
      id: `lf-user-${crypto.randomUUID()}`,
      title: title.trim(),
      kind,
      category,
      location: location.trim(),
      date: date || TODAY,
      description: description.trim() || "No description given.",
      contact: contact.trim().startsWith("@") ? contact.trim() : `@${contact.trim()}`,
      resolved: false,
      isNew: true,
    });
  };

  return (
    <form
      id={id}
      onSubmit={submit}
      aria-label="Report a lost or found item"
      className="mt-4 border border-ink bg-paper-2 p-4 shadow-hard sm:p-5"
    >
      <p className="label-mono mb-4 text-ink-3">New report · saved in this browser tab only</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <TextField label="Item" value={title} onChange={setTitle} required placeholder="e.g. Black umbrella" maxLength={80} />
        </div>
        <Segmented
          label="I have"
          value={kind}
          onChange={setKind}
          options={[
            { value: "lost", label: "Lost it" },
            { value: "found", label: "Found it" },
          ]}
        />
        <SelectField label="Category" value={category} onChange={setCategory} options={ITEM_CATEGORIES} />
        <div className="sm:col-span-2">
          <TextField label="Location" value={location} onChange={setLocation} required placeholder="e.g. Block C, Room 210" maxLength={60} />
        </div>
        <TextField label="Date" type="date" value={date} onChange={setDate} required />
        <TextField label="Contact handle" value={contact} onChange={setContact} required placeholder="@yourhandle" maxLength={30} />
        <div className="sm:col-span-2 lg:col-span-4">
          <TextField label="Description" value={description} onChange={setDescription} multiline placeholder="Colour, brand, anything that helps identify it" maxLength={240} />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <PrimaryButton type="submit">
          <Plus aria-hidden className="size-3.5" /> Post to board
        </PrimaryButton>
        <button type="button" onClick={onCancel} className="label-mono h-10 border border-rule px-4 hover:border-ink">
          Cancel
        </button>
      </div>
    </form>
  );
}
