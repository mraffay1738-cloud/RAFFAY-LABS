import Link from "next/link";
import { ViewTransition } from "react";
import { projects, kindLabel } from "@/data/projects";
import { SectionHead } from "@/components/ui/SectionHead";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ButtonLink } from "@/components/ui/Button";
import { ProjectCover } from "@/components/project/ProjectCover";
import { ProjectIndex } from "./ProjectIndex";
import { Reveal } from "@/components/ui/Reveal";

export function Projects() {
  const featured = projects.find((p) => p.featured) ?? projects[0];
  const rest = projects.filter((p) => p !== featured);

  return (
    <section aria-labelledby="projects" className="mx-auto max-w-[1600px] px-4 pt-32 sm:px-6 lg:px-10">
      <SectionHead
        index="03"
        label="Projects"
        id="projects"
        title={
          <>
            The <span className="font-serif font-normal italic tracking-normal text-cobalt">lab</span> index.
          </>
        }
        kicker="Seven entries. 01 to 04 are my own builds and coursework. 05 to 07 are showcase builds designed for this portfolio: they work, but they run on sample data and have no real users."
      />

      {/* Featured */}
      <Reveal className="mt-14">
        <article className="grid border border-ink bg-paper lg:grid-cols-12">
          <Link
            href={`/projects/${featured.slug}`}
            transitionTypes={["nav-forward"]}
            className="relative block aspect-[16/10] border-b border-ink lg:col-span-7 lg:aspect-auto lg:min-h-[30rem] lg:border-b-0 lg:border-r"
            aria-label={`${featured.title} case study`}
          >
            <ViewTransition name={`cover-${featured.slug}`} share="morph" default="none">
              <div className="absolute inset-0">
                <ProjectCover project={featured} size="lg" />
              </div>
            </ViewTransition>
          </Link>
          <div className="flex flex-col p-5 sm:p-8 lg:col-span-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="label-mono bg-ink px-2 py-1 text-paper">Featured · DWG-{featured.index}</span>
              <StatusBadge label={featured.status.label} kind={featured.status.tone} />
            </div>
            <ViewTransition name={`title-${featured.slug}`} share="morph" default="none">
              <h3 className="mt-6 text-[clamp(2.6rem,5vw,4.5rem)] font-extrabold leading-[0.9] tracking-[-0.045em]">
                {featured.title}
              </h3>
            </ViewTransition>
            <p className="label-mono mt-3 text-cobalt">{featured.discipline}</p>
            <p className="mt-5 text-lg leading-relaxed text-ink-2">{featured.summary}</p>
            <dl className="mt-6 grid grid-cols-2 border-l border-t border-rule text-sm">
              {featured.spec.slice(0, 4).map((s) => (
                <div key={s.label} className="border-b border-r border-rule p-2.5">
                  <dt className="label-mono text-ink-3">{s.label}</dt>
                  <dd className="mt-0.5 font-medium">{s.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-auto flex flex-wrap gap-3 pt-8">
              <ButtonLink href={`/projects/${featured.slug}`} variant="primary" transitionTypes={["nav-forward"]}>
                Open case study
              </ButtonLink>
              {featured.links.github && (
                <ButtonLink href={featured.links.github} variant="outline" external>
                  Source
                </ButtonLink>
              )}
            </div>
          </div>
        </article>
      </Reveal>

      <ProjectIndex
        items={rest.map((p) => ({
          slug: p.slug,
          index: p.index,
          title: p.title,
          kind: p.kind,
          kindLabel: kindLabel[p.kind],
          discipline: p.discipline,
          tagline: p.tagline,
          status: p.status,
          cover: <ProjectCover project={p} size="sm" />,
        }))}
      />
    </section>
  );
}
