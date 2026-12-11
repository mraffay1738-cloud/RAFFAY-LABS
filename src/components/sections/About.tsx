import { site } from "@/config/site";
import { aboutParagraphs, principles } from "@/data/about";
import { SectionHead } from "@/components/ui/SectionHead";
import { Reveal } from "@/components/ui/Reveal";
import { LearningLog } from "./LearningLog";
import Image from "next/image";

const facts = [
  ["Name", site.fullName],
  ["Based in", `${site.location.city}, ${site.location.country}`],
  ["Studying", "Computer Science, UET Lahore (KSK Campus), class of 2030"],
  ["Focus", "Embedded · AI · Robotics · Web"],
];

export function About() {
  return (
    <section aria-labelledby="about" className="mx-auto max-w-[1600px] px-4 pt-28 sm:px-6 lg:px-10">
      <SectionHead
        index="01"
        label="About"
        id="about"
        title={
          <>
            I learn by <span className="font-serif font-normal italic tracking-normal text-cobalt">building</span> the
            thing.
          </>
        }
      />

      <div className="mt-14 grid grid-cols-12 gap-x-4 gap-y-12">
        <div className="col-span-12 md:col-span-5 lg:col-span-3">
          <figure className="relative aspect-[4/5] overflow-hidden border border-ink bg-paper-2">
            <Image
              src="/muhammad-raffay.jpg"
              alt={`Portrait of ${site.fullName}`}
              fill
              sizes="(min-width: 1024px) 22vw, (min-width: 768px) 40vw, 100vw"
              className="object-cover object-[50%_30%]"
            />
            <figcaption className="label-mono absolute bottom-2 left-2 bg-paper px-1.5 py-0.5">
              {site.fullName} · Lahore
            </figcaption>
          </figure>
          <dl className="mt-4 divide-y divide-rule border-y border-ink text-sm">
            {facts.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[6rem_1fr] gap-2 py-2">
                <dt className="label-mono pt-0.5 text-ink-3">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="col-span-12 md:col-span-7 lg:col-span-5 lg:col-start-5">
          <Reveal>
            <p className="text-[clamp(1.35rem,2.1vw,1.75rem)] font-medium leading-snug tracking-tight">
              {aboutParagraphs[0]}
            </p>
            {aboutParagraphs.slice(1).map((p) => (
              <p key={p.slice(0, 20)} className="mt-5 leading-relaxed text-ink-2">
                {p}
              </p>
            ))}
          </Reveal>
        </div>

        <ol className="col-span-12 lg:col-span-3 lg:col-start-10">
          {principles.map((p, i) => (
            <Reveal as="li" key={p.k} delay={i * 0.08} className="border-t border-ink py-4 first:pt-4">
              <p className="label-mono text-cobalt">Principle {p.k}</p>
              <h3 className="mt-1 text-lg font-bold tracking-tight">{p.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-2">{p.body}</p>
            </Reveal>
          ))}
        </ol>

        <div className="col-span-12 lg:col-span-8 lg:col-start-5">
          <LearningLog />
        </div>
      </div>
    </section>
  );
}
