import { site } from "@/config/site";
import { ButtonLink } from "@/components/ui/Button";
import { SplitText } from "@/components/ui/SplitText";
import { Reveal } from "@/components/ui/Reveal";
import { CyberBuddyBlueprint } from "@/components/hardware/CyberBuddyBlueprint";
import { ArrowDown } from "lucide-react";

export function Hero() {
  const [first, last] = site.displayName.toUpperCase().split(" ");
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden border-b border-ink bg-grid">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10">
        {/* Meta strip */}
        <div className="label-mono grid grid-cols-2 gap-y-2 border-b border-rule py-3 md:grid-cols-4">
          <span>Portfolio · Vol. 01</span>
          <span className="text-right md:text-left">
            {site.location.city}, PK <span className="text-ink-3">{site.location.coords}</span>
          </span>
          <span className="hidden md:block">CS Undergraduate · UET Lahore</span>
          {site.availability.open && (
            <span className="col-span-2 flex items-center gap-2 md:col-span-1 md:justify-end">
              <span aria-hidden className="pulse-dot size-2 rounded-full bg-cobalt text-cobalt" />
              {site.availability.label}
            </span>
          )}
        </div>

        <div className="grid grid-cols-12 gap-x-4 pb-14 pt-8 lg:pb-20 lg:pt-12">
          <div className="col-span-12 lg:col-span-7">
            <h1 id="hero-title" className="display-xl text-[clamp(3.2rem,9vw,9.4rem)]">
              <SplitText text={first} className="block" />
              <span className="flex items-end gap-4">
                <SplitText text={last} className="block pl-[0.6em]" delay={0.18} />
                <span className="text-cobalt">.</span>
              </span>
            </h1>

            <Reveal delay={0.5}>
              <p className="mt-8 text-[clamp(1.6rem,3.4vw,3.1rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.035em]">
                Building{" "}
                <span className="bg-lime px-2 font-serif font-normal normal-case italic tracking-normal">
                  intelligent
                </span>{" "}
                things.
              </p>
            </Reveal>

            <Reveal delay={0.65} className="mt-8 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
              <div>
                <p className="max-w-[34rem] text-lg leading-relaxed text-ink-2">{site.description}</p>
                <ul className="label-mono mt-5 flex flex-wrap gap-x-3 gap-y-1 text-ink-3">
                  {site.identity.map((r, i) => (
                    <li key={r}>
                      {i > 0 && <span className="mr-3 text-rule">/</span>}
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.8} className="mt-10 flex flex-wrap gap-3">
              <ButtonLink
                href="/#projects"
                variant="primary"
                icon={<ArrowDown aria-hidden className="size-4 transition-transform group-hover:translate-y-0.5" />}
              >
                Explore projects
              </ButtonLink>
              <ButtonLink href="/#contact" variant="outline">
                Contact me
              </ButtonLink>
            </Reveal>
          </div>

          <div className="col-span-12 mt-14 lg:col-span-5 lg:mt-2">
            <Reveal delay={0.3} y={30}>
              <div className="relative">
                <p className="label-mono mb-2 flex justify-between text-ink-3">
                  <span>Fig. 00: Cyber Buddy, live model</span>
                  <span className="hidden sm:inline">Move the pointer · press a pad</span>
                </p>
                <CyberBuddyBlueprint className="shadow-hard" />
                <p className="label-mono mt-2 text-ink-3">
                  Expressions rendered at the robot&apos;s native 128×64. Leave it alone and it falls asleep.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
