import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Project } from "@/data/projects";

/**
 * Frame for the in-browser showcase apps under /lab/*.
 * Always states that the app is a portfolio demonstration on sample data.
 */
export function LabShell({
  project,
  children,
}: {
  project: Project;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header
        className="sticky top-0 z-40 border-b border-ink bg-paper/95 backdrop-blur-sm"
        style={{ viewTransitionName: "site-header" }}
      >
        <div className="mx-auto flex h-12 max-w-[1440px] items-center gap-3 px-4 sm:px-6">
          <Link
            href={`/projects/${project.slug}`}
            transitionTypes={["nav-back"]}
            className="label-mono inline-flex items-center gap-2 hover:text-cobalt"
          >
            <ArrowLeft aria-hidden className="size-3.5" />
            <span className="hidden sm:inline">Case study</span>
          </Link>
          <span aria-hidden className="h-5 w-px bg-rule" />
          <span className="label-mono text-ink-3">LAB/{project.index}</span>
          <span className="truncate font-semibold tracking-tight">{project.title}</span>
          <span className="label-mono ml-auto shrink-0 bg-lime px-2 py-1 text-ink">
            <span className="hidden sm:inline">Showcase build · </span>Sample data
          </span>
        </div>
      </header>
      <main id="main" className="flex-1">
        {children}
      </main>
      <footer className="border-t border-rule">
        <p className="label-mono mx-auto max-w-[1440px] px-4 py-4 text-ink-3 sm:px-6">
          {project.note}
        </p>
      </footer>
    </div>
  );
}
