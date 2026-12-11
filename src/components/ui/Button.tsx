import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type Variant = "primary" | "ink" | "outline";

const styles: Record<Variant, string> = {
  primary: "bg-cobalt text-paper border-cobalt hover:bg-ink hover:border-ink",
  ink: "bg-ink text-paper border-ink hover:bg-cobalt hover:border-cobalt",
  outline: "bg-transparent text-ink border-ink hover:bg-ink hover:text-paper",
};

const base =
  "group inline-flex items-center justify-between gap-6 border px-5 py-3.5 font-mono text-xs uppercase tracking-[0.08em] transition-[background-color,color,border-color,translate,box-shadow] duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-hard active:translate-0 active:shadow-none";

type Props = {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  external?: boolean;
  icon?: React.ReactNode;
  className?: string;
  transitionTypes?: string[];
};

/** Link styled as a hard-edged button. External links open in a new tab. */
export function ButtonLink({
  href,
  children,
  variant = "ink",
  external,
  icon,
  className = "",
  transitionTypes,
}: Props) {
  const cls = `${base} ${styles[variant]} ${className}`;
  const glyph = icon ?? (
    <ArrowUpRight
      aria-hidden
      className="size-4 transition-transform duration-200 group-hover:rotate-45"
    />
  );
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        <span>{children}</span>
        {glyph}
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link href={href} className={cls} transitionTypes={transitionTypes}>
      <span>{children}</span>
      {glyph}
    </Link>
  );
}
