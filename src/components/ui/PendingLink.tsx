import { ArrowUpRight } from "lucide-react";

/**
 * Renders a real external link, or (when href is null) a clearly marked
 * "pending" label, so the site never ships a broken or fake link.
 */
export function PendingLink({
  href,
  label,
  className = "",
}: {
  href: string | null | undefined;
  label: string;
  className?: string;
}) {
  if (!href) {
    return (
      <span
        className={`label-mono inline-flex items-center gap-2 border border-dashed border-ink-3 px-3 py-2 text-ink-3 ${className}`}
        title="Link not added yet"
      >
        {label} · pending
      </span>
    );
  }
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`label-mono group inline-flex items-center gap-2 border border-ink px-3 py-2 transition-colors hover:bg-ink hover:text-paper ${className}`}
    >
      {label}
      <ArrowUpRight aria-hidden className="size-3.5 transition-transform group-hover:rotate-45" />
      {external && <span className="sr-only">(opens in a new tab)</span>}
    </a>
  );
}
