import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { projects, getProject, kindLabel } from "@/data/projects";
import { PageTransition } from "@/components/ui/PageTransition";
import { StatusBadge, FeatureStatusTag } from "@/components/ui/StatusBadge";
import { PendingLink } from "@/components/ui/PendingLink";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { ProjectCover } from "@/components/project/ProjectCover";
import { PhotoSlot } from "@/components/project/PhotoSlot";
import { ProjectModule } from "@/components/project/modules";
import { Block } from "@/components/project/Block";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: `${p.tagline} ${p.summary}`,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: { title: p.title, description: p.tagline, type: "article" },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();

  const i = projects.indexOf(p);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const counts = {
    done: p.features.filter((f) => f.status === "done").length,
    progress: p.features.filter((f) => f.status === "progress").length,
    planned: p.features.filter((f) => f.status === "planned").length,
  };

  return (
    <PageTransition>
      <article className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="label-mono flex items-center gap-3 border-b border-rule py-3">
          <Link href="/#projects" transitionTypes={["nav-back"]} className="inline-flex items-center gap-1.5 hover:text-cobalt">
            <ArrowLeft aria-hidden className="size-3.5" /> Lab index
          </Link>
          <span className="text-rule">/</span>
          <span className="text-ink-3">DWG-{p.index}</span>
          <span className="ml-auto hidden text-ink-3 sm:inline">{kindLabel[p.kind]}</span>
        </nav>

        {/* Title block */}
        <header className="grid grid-cols-12 gap-x-4 gap-y-8 pb-10 pt-10 lg:pt-14">
          <div className="col-span-12 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="label-mono border border-ink px-2 py-1">{kindLabel[p.kind]}</span>
              <StatusBadge label={p.status.label} kind={p.status.tone} />
            </div>
            <ViewTransition name={`title-${p.slug}`} share="morph" default="none">
              <h1 className="mt-6 text-[clamp(2.4rem,10vw,9.5rem)] font-extrabold [overflow-wrap:anywhere] leading-[0.85] tracking-[-0.055em]">
                {p.title}
                <span className="text-cobalt">.</span>
              </h1>
            </ViewTransition>
            <p className="mt-6 max-w-3xl text-[clamp(1.25rem,2.2vw,1.85rem)] font-medium leading-snug tracking-tight">
              {p.tagline}
            </p>
            <p className="label-mono mt-4 text-cobalt">{p.discipline}</p>
          </div>

          <dl className="col-span-12 self-end border border-ink lg:col-span-4">
            <div className="flex justify-between border-b border-ink bg-ink px-3 py-2 text-paper">
              <span className="label-mono">Spec sheet</span>
              <span className="label-mono text-paper/60">DWG-{p.index}</span>
            </div>
            {p.spec.map((s) => (
              <div key={s.label} className="grid grid-cols-[7.5rem_1fr] border-b border-rule last:border-b-0">
                <dt className="label-mono border-r border-rule px-3 py-2.5 text-ink-3">{s.label}</dt>
                <dd className="px-3 py-2 text-sm font-medium">{s.value}</dd>
              </div>
            ))}
          </dl>
        </header>

        {/* Cover */}
        <ViewTransition name={`cover-${p.slug}`} share="morph" default="none">
          <div className="relative aspect-[16/9] overflow-hidden border border-ink sm:aspect-[21/9]">
            <ProjectCover project={p} size="lg" priority />
          </div>
        </ViewTransition>

        {p.note && (
          <p className="mt-6 flex gap-3 border-l-4 border-lime bg-paper-2 px-4 py-3 text-sm leading-relaxed text-ink-2">
            <span className="label-mono shrink-0 pt-0.5 text-ink">Note</span>
            {p.note}
          </p>
        )}

        <div className="mt-20 space-y-20">
          <Block n="A" title="Overview">
            <Reveal>
              <p className="max-w-3xl text-xl leading-relaxed">{p.summary}</p>
            </Reveal>
          </Block>

          <Block n="B" title="The problem">
            <Reveal>
              <p className="max-w-3xl text-[clamp(1.4rem,2.4vw,2rem)] font-semibold leading-snug tracking-tight">
                {p.problem}
              </p>
            </Reveal>
          </Block>

          <Block n="C" title="My approach">
            <ol className="grid gap-px border border-ink bg-ink md:grid-cols-2">
              {p.approach.map((a, k) => (
                <Reveal as="li" key={k} delay={k * 0.05} className="flex gap-4 bg-paper p-5">
                  <span className="font-mono text-sm text-cobalt">{String(k + 1).padStart(2, "0")}</span>
                  <p className="leading-relaxed text-ink-2">{a}</p>
                </Reveal>
              ))}
            </ol>
          </Block>

          <Block n="D" title="Features & status">
            <p className="label-mono mb-4 flex flex-wrap gap-x-5 gap-y-1 text-ink-3">
              <span>{counts.done} working</span>
              {counts.progress > 0 && <span>{counts.progress} in progress</span>}
              {counts.planned > 0 && <span>{counts.planned} planned</span>}
            </p>
            <ul className="divide-y divide-rule border-y border-ink">
              {p.features.map((f) => (
                <li key={f.label} className="grid gap-2 py-3.5 sm:grid-cols-[1fr_auto] sm:items-start sm:gap-6">
                  <div>
                    <p className={f.status === "planned" ? "text-ink-3" : "font-medium"}>{f.label}</p>
                    {f.note && <p className="mt-1 text-sm text-ink-3">{f.note}</p>}
                  </div>
                  <FeatureStatusTag status={f.status} />
                </li>
              ))}
            </ul>
          </Block>

          <ProjectModule project={p} />

          <Block n="F" title="Technologies">
            <ul className="flex flex-wrap gap-2">
              {p.tech.map((t) => (
                <li key={t} className="border border-ink px-3 py-1.5 font-mono text-sm">
                  {t}
                </li>
              ))}
            </ul>
          </Block>

          <Block n="G" title="Visuals">
            {p.gallery.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {p.gallery.map((g) => (
                  <figure key={g.src} className={g.height > g.width ? "max-w-[18rem]" : undefined}>
                    <div className="relative overflow-hidden border border-ink" style={{ aspectRatio: `${g.width}/${g.height}` }}>
                      <Image src={g.src} alt={g.alt} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
                    </div>
                    {g.caption && <figcaption className="label-mono mt-2 text-ink-3">{g.caption}</figcaption>}
                  </figure>
                ))}
                {p.pendingSlots?.map((s) => <PhotoSlot key={s} label={s} />)}
              </div>
            ) : p.kind === "showcase" ? (
              <p className="max-w-2xl leading-relaxed text-ink-2">
                The best visual is the app itself. It runs live in your browser: use the demo link below.
              </p>
            ) : p.kind === "academic" ? (
              <p className="max-w-2xl leading-relaxed text-ink-2">
                A console program has no screenshots worth framing, so the terminal above runs it instead.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-3">
                {(p.pendingSlots ?? ["Project photo"]).map((s) => (
                  <PhotoSlot key={s} label={s} />
                ))}
              </div>
            )}
          </Block>

          <Block n="H" title="Links">
            <div className="flex flex-wrap gap-2">
              {p.links.demo && p.links.demoInternal ? (
                <ButtonLink href={p.links.demo} variant="primary" transitionTypes={["nav-forward"]}>
                  Launch live demo
                </ButtonLink>
              ) : (
                <PendingLink href={p.links.demo} label="Live demo" />
              )}
              <PendingLink href={p.links.github} label="GitHub repository" />
              {p.links.related?.map((r) => (
                <PendingLink key={r.href} href={r.href} label={r.label} />
              ))}
            </div>
          </Block>

          {p.next && (
            <Block n="I" title="What's next">
              <ul className="grid gap-x-8 sm:grid-cols-2">
                {p.next.map((n) => (
                  <li key={n} className="flex gap-3 border-b border-rule py-2.5">
                    <span aria-hidden className="text-ink-3">□</span>
                    {n}
                  </li>
                ))}
              </ul>
            </Block>
          )}
        </div>

        {/* Prev / next */}
        <nav aria-label="More projects" className="mt-28 grid border border-ink sm:grid-cols-2">
          <Link
            href={`/projects/${prev.slug}`}
            transitionTypes={["nav-back"]}
            className="group border-b border-ink p-5 hover:bg-ink hover:text-paper sm:border-b-0 sm:border-r sm:p-8"
          >
            <span className="label-mono flex items-center gap-2 text-ink-3 group-hover:text-lime">
              <ArrowLeft aria-hidden className="size-3.5" /> Previous · {prev.index}
            </span>
            <span className="mt-3 block text-3xl font-extrabold tracking-tight">{prev.title}</span>
          </Link>
          <Link
            href={`/projects/${next.slug}`}
            transitionTypes={["nav-forward"]}
            className="group p-5 text-right hover:bg-ink hover:text-paper sm:p-8"
          >
            <span className="label-mono flex items-center justify-end gap-2 text-ink-3 group-hover:text-lime">
              Next · {next.index} <ArrowRight aria-hidden className="size-3.5" />
            </span>
            <span className="mt-3 block text-3xl font-extrabold tracking-tight">{next.title}</span>
          </Link>
        </nav>
      </article>
    </PageTransition>
  );
}
