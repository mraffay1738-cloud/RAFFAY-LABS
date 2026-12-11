/**
 * Labelled placeholder for a photo that hasn't been supplied yet.
 * Styled as a drawing frame, so it reads as intentional rather than broken.
 */
export function PhotoSlot({
  ratio = "4/3",
  label,
  hint,
  className = "",
}: {
  ratio?: string;
  label: string;
  hint?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden border border-ink bg-paper-2 ${className}`}
      style={{ aspectRatio: ratio }}
      role="img"
      aria-label={`${label}: photo coming soon`}
    >
      <svg className="absolute inset-0 size-full text-rule" aria-hidden preserveAspectRatio="none" viewBox="0 0 100 100">
        <path d="M0 0 L100 100 M100 0 L0 100" stroke="currentColor" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="absolute left-2 top-2 size-3 border-l border-t border-ink" aria-hidden />
      <span className="absolute right-2 top-2 size-3 border-r border-t border-ink" aria-hidden />
      <span className="absolute bottom-2 left-2 size-3 border-b border-l border-ink" aria-hidden />
      <span className="absolute bottom-2 right-2 size-3 border-b border-r border-ink" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-1 p-3">
        <span className="label-mono bg-paper px-1.5 py-0.5">{label}</span>
        <span className="label-mono bg-paper px-1.5 py-0.5 text-ink-3">{hint ?? "Photo pending"}</span>
      </div>
    </div>
  );
}
