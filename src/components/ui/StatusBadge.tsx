import type { FeatureStatus, StatusTone } from "@/data/projects";

const tone: Record<StatusTone, string> = {
  active: "bg-lime text-ink border-ink",
  complete: "bg-ink text-paper border-ink",
  academic: "bg-paper text-ink border-ink",
  demo: "bg-cobalt text-paper border-cobalt",
};

export function StatusBadge({ label, kind }: { label: string; kind: StatusTone }) {
  return (
    <span className={`label-mono inline-flex items-center gap-1.5 border px-2 py-1 ${tone[kind]}`}>
      {kind === "active" && <span aria-hidden className="size-1.5 rounded-full bg-ink" />}
      {label}
    </span>
  );
}

const featureTone: Record<FeatureStatus, { label: string; cls: string; mark: string }> = {
  done: { label: "Working", cls: "bg-ink text-paper", mark: "■" },
  progress: { label: "In progress", cls: "bg-lime text-ink", mark: "◧" },
  planned: { label: "Planned", cls: "border border-ink-3 text-ink-3", mark: "□" },
};

export function FeatureStatusTag({ status }: { status: FeatureStatus }) {
  const t = featureTone[status];
  return (
    <span className={`label-mono inline-flex shrink-0 items-center gap-1 px-1.5 py-0.5 ${t.cls}`}>
      <span aria-hidden>{t.mark}</span>
      {t.label}
    </span>
  );
}
