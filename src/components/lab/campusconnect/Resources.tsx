"use client";

import { useId, useMemo, useState, type FormEvent } from "react";
import { FileText, Plus, X } from "lucide-react";
import {
  COURSES,
  RESOURCE_TYPES,
  TODAY,
  courseName,
  formatDate,
  formatSize,
  type CourseCode,
  type Resource,
  type ResourceType,
} from "./data";
import { matchResource } from "./search";
import {
  EmptyState,
  FilterChip,
  FilterGroup,
  ModuleHeader,
  PrimaryButton,
  ResultBar,
  SelectField,
  Tag,
  TextField,
} from "./ui";

type SortKey = "newest" | "title";

const COURSE_CODES = COURSES.map((c) => c.code);

export function Resources({
  resources,
  query,
  onAdd,
}: {
  resources: Resource[];
  query: string;
  onAdd: (r: Resource) => void;
}) {
  const [course, setCourse] = useState<CourseCode | "all">("all");
  const [type, setType] = useState<ResourceType | "all">("all");
  const [sort, setSort] = useState<SortKey>("newest");
  const [formOpen, setFormOpen] = useState(false);
  const formId = useId();

  const visible = useMemo(() => {
    const list = resources.filter(
      (r) =>
        matchResource(query, r) &&
        (course === "all" || r.course === course) &&
        (type === "all" || r.type === type),
    );
    return [...list].sort((a, b) =>
      sort === "title" ? a.title.localeCompare(b.title) : b.date.localeCompare(a.date),
    );
  }, [resources, query, course, type, sort]);

  const filtered = course !== "all" || type !== "all";

  return (
    <section aria-labelledby="rs-title">
      <ModuleHeader
        titleId="rs-title"
        code="M/04 · Resources"
        title="Shared resources"
        blurb="Notes, past papers and lab manuals shared by students, organised by course."
        action={
          <PrimaryButton onClick={() => setFormOpen((o) => !o)} expanded={formOpen} controls={formId}>
            {formOpen ? <X aria-hidden className="size-3.5" /> : <Plus aria-hidden className="size-3.5" />}
            {formOpen ? "Close form" : "Share a resource"}
          </PrimaryButton>
        }
      />

      {formOpen && (
        <ShareForm
          id={formId}
          onCancel={() => setFormOpen(false)}
          onSubmit={(r) => {
            onAdd(r);
            setFormOpen(false);
            setSort("newest");
          }}
        />
      )}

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
        <FilterGroup label="Type">
          <FilterChip pressed={type === "all"} onClick={() => setType("all")}>
            All
          </FilterChip>
          {RESOURCE_TYPES.map((t) => (
            <FilterChip key={t} pressed={type === t} onClick={() => setType(t)}>
              {t}
            </FilterChip>
          ))}
        </FilterGroup>
        <FilterGroup label="Sort">
          <FilterChip pressed={sort === "newest"} onClick={() => setSort("newest")}>
            Newest
          </FilterChip>
          <FilterChip pressed={sort === "title"} onClick={() => setSort("title")}>
            A–Z
          </FilterChip>
        </FilterGroup>
      </div>

      <ResultBar
        shown={visible.length}
        total={resources.length}
        noun="files"
        canClear={filtered}
        onClear={() => {
          setCourse("all");
          setType("all");
        }}
      />

      {visible.length === 0 ? (
        <EmptyState title="No resources match" hint="Nothing for this course and type yet. Share one, or clear the filters." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
            <caption className="sr-only">Shared resources</caption>
            <thead>
              <tr className="border-b border-rule">
                <th scope="col" className="label-mono py-2 pr-4 font-normal text-ink-3">Title</th>
                <th scope="col" className="label-mono py-2 pr-4 font-normal text-ink-3">Course</th>
                <th scope="col" className="label-mono py-2 pr-4 font-normal text-ink-3">Type</th>
                <th scope="col" className="label-mono py-2 pr-4 font-normal text-ink-3">Shared by</th>
                <th scope="col" className="label-mono py-2 pr-4 text-right font-normal text-ink-3">Size</th>
                <th scope="col" className="label-mono py-2 text-right font-normal text-ink-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {visible.map((r) => (
                <tr key={r.id} className="align-top hover:bg-paper-2">
                  <td className="py-3 pr-4">
                    <span className="flex items-start gap-2">
                      <FileText aria-hidden className="mt-0.5 size-3.5 shrink-0 text-ink-3" />
                      <span className="font-medium">{r.title}</span>
                      {r.isNew && <Tag tone="lime">New</Tag>}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="label-mono block">{r.course}</span>
                    <span className="text-xs text-ink-3">{courseName(r.course)}</span>
                  </td>
                  <td className="py-3 pr-4">
                    <Tag tone={r.type === "Past paper" ? "ink" : "outline"}>{r.type}</Tag>
                  </td>
                  <td className="py-3 pr-4 text-ink-2">{r.uploader}</td>
                  <td className="label-mono py-3 pr-4 text-right tabular-nums text-ink-2">{formatSize(r.sizeKb)}</td>
                  <td className="label-mono py-3 text-right whitespace-nowrap text-ink-2">
                    <time dateTime={r.date}>{formatDate(r.date)}</time>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function ShareForm({
  id,
  onSubmit,
  onCancel,
}: {
  id: string;
  onSubmit: (r: Resource) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState<CourseCode>("CS-201");
  const [type, setType] = useState<ResourceType>("Notes");
  const [uploader, setUploader] = useState("");
  const [size, setSize] = useState("");

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim() || !uploader.trim()) return;
    const sizeMb = Number.parseFloat(size);
    onSubmit({
      id: `rs-user-${crypto.randomUUID()}`,
      title: title.trim(),
      course,
      type,
      uploader: uploader.trim(),
      sizeKb: Number.isFinite(sizeMb) && sizeMb > 0 ? Math.round(sizeMb * 1024) : 500,
      date: TODAY,
      isNew: true,
    });
  };

  return (
    <form
      id={id}
      onSubmit={submit}
      aria-label="Share a resource"
      className="mt-4 border border-ink bg-paper-2 p-4 shadow-hard sm:p-5"
    >
      <p className="label-mono mb-4 text-ink-3">
        Metadata only · no file is uploaded in this demo
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="sm:col-span-2">
          <TextField label="Title" value={title} onChange={setTitle} required placeholder="e.g. Graph algorithms notes" maxLength={80} />
        </div>
        <SelectField
          label="Course"
          value={course}
          onChange={setCourse}
          options={COURSE_CODES}
          format={(c) => `${c} ${courseName(c)}`}
        />
        <SelectField label="Type" value={type} onChange={setType} options={RESOURCE_TYPES} />
        <TextField label="Your name" value={uploader} onChange={setUploader} required placeholder="e.g. Ali R." maxLength={30} />
        <TextField label="Size in MB (optional)" value={size} onChange={setSize} placeholder="1.2" maxLength={6} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <PrimaryButton type="submit">
          <Plus aria-hidden className="size-3.5" /> Add to library
        </PrimaryButton>
        <button type="button" onClick={onCancel} className="label-mono h-10 border border-rule px-4 hover:border-ink">
          Cancel
        </button>
      </div>
    </form>
  );
}
