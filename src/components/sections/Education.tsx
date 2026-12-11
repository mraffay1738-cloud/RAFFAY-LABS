import { SectionHead } from "@/components/ui/SectionHead";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Only confirmed facts are shown. Add graduation year, CGPA or
 * certifications to `record` / `extras` once you want them public.
 */
const record = [
  ["Institution", "University of Engineering and Technology (UET), Lahore"],
  ["Campus", "KSK Campus"],
  ["Degree", "Computer Science (undergraduate)"],
  ["Expected graduation", "2030"],
  ["Status", "Currently enrolled"],
];

const coursework = [
  "Programming Fundamentals (C++), theory & lab",
  "Applications of ICT",
  "Discrete Mathematics",
  "Calculus",
];

const extras: { title: string; detail: string }[] = [
  // { title: "Certification name", detail: "Issuer · Year" },
];

export function Education() {
  return (
    <section aria-labelledby="education" className="mx-auto max-w-[1600px] px-4 pt-32 sm:px-6 lg:px-10">
      <SectionHead
        index="04"
        label="Education"
        id="education"
        title={
          <>
            Learning in the classroom, <span className="font-serif font-normal italic tracking-normal text-cobalt">and</span> on
            the bench.
          </>
        }
      />

      <div className="mt-14 grid grid-cols-12 gap-x-4 gap-y-10">
        <Reveal className="col-span-12 lg:col-span-7">
          <div className="border border-ink">
            <div className="flex items-center justify-between border-b border-ink bg-ink px-4 py-2 text-paper">
              <span className="label-mono">Academic record</span>
              <span className="label-mono text-paper/60">Form ED-01</span>
            </div>
            <dl>
              {record.map(([k, v]) => (
                <div key={k} className="grid grid-cols-1 border-b border-rule last:border-b-0 sm:grid-cols-[12rem_1fr]">
                  <dt className="label-mono px-4 pt-3 text-ink-3 sm:border-r sm:border-rule sm:py-4">{k}</dt>
                  <dd className="px-4 pb-3 pt-1 text-lg font-semibold tracking-tight sm:py-3.5">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>

        <div className="col-span-12 sm:col-span-6 lg:col-span-4 lg:col-start-9">
          <Reveal delay={0.1}>
            <h3 className="label-mono border-b border-ink pb-2">Coursework so far</h3>
            <ul className="divide-y divide-rule">
              {coursework.map((c, i) => (
                <li key={c} className="flex gap-3 py-2.5">
                  <span className="font-mono text-xs text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                  {c}
                </li>
              ))}
            </ul>
            <h3 className="label-mono mt-8 border-b border-ink pb-2">Outside the syllabus</h3>
            <p className="mt-3 leading-relaxed text-ink-2">
              Self-directed work in embedded systems, robotics and web development, documented in the projects above.
            </p>
            {extras.length > 0 && (
              <ul className="mt-4 divide-y divide-rule border-y border-ink">
                {extras.map((x) => (
                  <li key={x.title} className="py-2.5">
                    <span className="font-semibold">{x.title}</span>
                    <span className="label-mono ml-2 text-ink-3">{x.detail}</span>
                  </li>
                ))}
              </ul>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
