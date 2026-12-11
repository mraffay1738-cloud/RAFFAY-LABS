"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { site } from "@/config/site";
import { LocalClock } from "./LocalClock";

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className="sticky top-0 z-50 border-b border-ink bg-paper/92 backdrop-blur-[6px]"
      style={{ viewTransitionName: "site-header" }}
    >
      <a
        href="#main"
        className="label-mono sr-only bg-lime px-3 py-2 text-ink focus:not-sr-only focus:absolute focus:left-2 focus:top-2"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-14 max-w-[1600px] items-stretch px-4 sm:px-6 lg:px-10">
        <Link
          href="/"
          transitionTypes={["nav-back"]}
          className="group flex items-center gap-3 pr-5"
          aria-label={`${site.displayName}, home`}
        >
          <span className="grid size-8 place-items-center bg-ink font-mono text-[11px] font-bold text-paper transition-colors group-hover:bg-cobalt">
            {site.shortName}
          </span>
          <span className="hidden text-sm font-bold tracking-tight sm:block">
            {site.displayName}
            <span className="ml-2 font-mono text-[10px] font-normal text-ink-3">/ portfolio</span>
          </span>
        </Link>

        <nav aria-label="Primary" className="ml-auto hidden items-stretch lg:flex">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center gap-1.5 border-l border-rule px-4 text-sm font-medium transition-colors hover:bg-ink hover:text-paper"
            >
              <span className="font-mono text-[10px] text-ink-3 group-hover:text-lime">{item.index}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-4 border-l border-rule pl-4 lg:ml-0">
          <span className="label-mono hidden items-center gap-2 md:flex">
            <span aria-hidden className="pulse-dot size-1.5 rounded-full bg-cobalt text-cobalt" />
            <span className="text-ink-3">LHR</span>
            <LocalClock />
          </span>
          <button
            type="button"
            className="grid size-9 place-items-center border border-ink lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />}
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="fixed inset-x-0 top-14 bottom-0 z-50 flex flex-col overflow-y-auto border-t border-ink bg-paper bg-grid px-4 py-6 sm:px-6 lg:hidden"
        >
          <ul className="divide-y divide-ink border-y border-ink">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline justify-between py-4 text-4xl font-extrabold tracking-tight hover:text-cobalt"
                >
                  {item.label}
                  <span className="font-mono text-xs font-normal text-ink-3">{item.index}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="label-mono mt-auto flex items-center gap-2 pt-8 text-ink-3">
            <span aria-hidden className="size-1.5 rounded-full bg-cobalt" />
            Lahore · <LocalClock />
          </p>
        </nav>
      )}
    </header>
  );
}
