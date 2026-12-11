import Link from "next/link";
import { skillGroups, levelLabel } from "@/data/skills";
import { projects } from "@/data/projects";
import { SectionHead } from "@/components/ui/SectionHead";
import { Reveal } from "@/components/ui/Reveal";

const slugByIndex = Object.fromEntries(projects.map((p) => [p.index, p]));

function Level({ level }: { level: 1 | 2 | 3 }) {
  return (
    <span className="flex items-center gap-2" title={levelLabel[level]}>
      <span aria-hidden className="flex gap-0.5">
        {[1, 2, 3].map((n) => (
          <span key={n} className={`h-2.5 w-4 border border-ink ${n <= level ? "bg-ink" : ""}`} />
        ))}
      </span>
      <span className="label-mono w-[4.6rem] text-ink-3">{levelLabel[level]}</span>
    </span>
  );
}

export function Skills() {
  return (
    <section aria-labelledby="skills" className="mx-auto max-w-[1600px] px-4 pt-32 sm:px-6 lg:px-10">
      <SectionHead
        index="02"
        label="Skills"
        id="skills"
        title={
          <>
            A toolkit, <span className="font-serif font-normal italic tracking-normal text-cobalt">honestly</span>{" "}
            labelled.
          </>
        }
        kicker="Levels describe where I am today, as a student who builds things, not years of industry experience. The numbers on the right point to the projects where I used each skill."
      />

      <p className="label-mono mt-10 flex flex-wrap gap-x-6 gap-y-2 text-ink-3">
        <span>Legend:</span>
        <span>■■■ Confident: regular use in my projects</span>
        <span>■■□ Working: built something real</span>
        <span>■□□ Learning: early stage</span>
      </p>

      <div className="mt-6 grid border-l border-t border-ink md:grid-cols-2 xl:grid-cols-4">
        {skillGroups.map((g, gi) => (
          <Reveal key={g.code} delay={gi * 0.06} className="border-b border-r border-ink">
            <div className="flex items-baseline justify-between border-b border-ink bg-paper-2 px-4 py-3">
              <h3 className="text-lg font-bold tracking-tight">{g.title}</h3>
              <span className="label-mono text-ink-3">
                {g.code}-{String(gi + 1).padStart(2, "0")}
              </span>
            </div>
            <ul className="divide-y divide-rule">
              {g.skills.map((s) => (
                <li key={s.name} className="group px-4 py-3 transition-colors hover:bg-paper-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold">{s.name}</span>
                    <Level level={s.level} />
                  </div>
                  <div className="mt-1 flex items-start justify-between gap-3">
                    <p className="text-sm text-ink-3">{s.note}</p>
                    {s.used && (
                      <span className="flex shrink-0 gap-1">
                        {s.used.map((i) => (
                          <Link
                            key={i}
                            href={`/projects/${slugByIndex[i].slug}`}
                            transitionTypes={["nav-forward"]}
                            className="label-mono border border-rule px-1 text-ink-3 hover:border-cobalt hover:bg-cobalt hover:text-paper"
                            aria-label={`Used in ${slugByIndex[i].title}`}
                          >
                            {i}
                          </Link>
                        ))}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
