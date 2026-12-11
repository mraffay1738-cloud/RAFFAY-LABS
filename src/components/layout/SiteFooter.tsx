import Link from "next/link";
import { site } from "@/config/site";
import { projects } from "@/data/projects";
import { PendingLink } from "@/components/ui/PendingLink";
import { LocalClock } from "./LocalClock";

/** What I'm working on right now. Edit freely. */
const now = [
  { k: "Building", v: "Cyber Buddy: field-testing the cloud link" },
  { k: "Learning", v: "TypeScript, React & Next.js" },
  { k: "Next up", v: "Voice I/O for Cyber Buddy" },
];

export function SiteFooter() {
  return (
    <footer className="mt-32 border-t border-ink bg-ink text-paper">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-12 gap-x-4 gap-y-10 py-14">
          <div className="col-span-12 lg:col-span-5">
            <p className="label-mono text-paper/55">Status panel</p>
            <dl className="mt-4 divide-y divide-paper/15 border-y border-paper/15 font-mono text-xs">
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-paper/55">LOCAL TIME</dt>
                <dd>
                  <LocalClock />
                </dd>
              </div>
              {now.map((row) => (
                <div key={row.k} className="flex justify-between gap-4 py-2.5">
                  <dt className="shrink-0 uppercase text-paper/55">{row.k}</dt>
                  <dd className="text-right">{row.v}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-paper/55">AVAILABILITY</dt>
                <dd className="flex items-center gap-2">
                  <span aria-hidden className="size-1.5 rounded-full bg-lime" />
                  {site.availability.label}
                </dd>
              </div>
            </dl>
          </div>

          <nav aria-label="Footer" className="col-span-6 lg:col-span-3 lg:col-start-7">
            <p className="label-mono text-paper/55">Index</p>
            <ul className="mt-4 space-y-1.5 text-sm">
              {projects.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/projects/${p.slug}`}
                    transitionTypes={["nav-forward"]}
                    className="hover:text-lime"
                  >
                    <span className="mr-2 font-mono text-[10px] text-paper/50">{p.index}</span>
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-6 lg:col-span-3">
            <p className="label-mono text-paper/55">Elsewhere</p>
            <ul className="mt-4 flex flex-col items-start gap-2 [&_a]:border-paper/60 [&_a:hover]:bg-paper [&_a:hover]:text-ink [&_span]:border-paper/40 [&_span]:text-paper/55">
              <li>
                <a
                  href={`mailto:${site.contact.email}`}
                  className="label-mono inline-flex border border-paper/60 px-3 py-2 hover:bg-paper hover:text-ink"
                >
                  Email
                </a>
              </li>
              {site.socials.map((s) => (
                <li key={s.label}>
                  <PendingLink href={s.href} label={s.label} />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p
          aria-hidden
          className="select-none overflow-hidden whitespace-nowrap text-[clamp(4rem,17vw,16rem)] font-extrabold leading-[0.78] tracking-[-0.06em] text-paper"
        >
          RAFFAY<span className="text-cobalt">.</span>
        </p>

        <div className="label-mono flex flex-wrap justify-between gap-4 border-t border-paper/15 py-5 text-paper/55">
          <span>© {site.fullName}. Designed &amp; built in Lahore.</span>
          <span>Next.js · TypeScript · Tailwind · Inter Tight / JetBrains Mono</span>
        </div>
      </div>
    </footer>
  );
}
