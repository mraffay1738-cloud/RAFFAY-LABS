import { Reveal } from "./Reveal";

/** Numbered editorial section header: "03 / Projects" with a kicker line. */
export function SectionHead({
  index,
  label,
  title,
  kicker,
  id,
}: {
  index: string;
  label: string;
  title: React.ReactNode;
  kicker?: React.ReactNode;
  id?: string;
}) {
  return (
    <header className="grid grid-cols-12 gap-x-4 gap-y-6 border-t border-ink pt-4">
      <p className="label-mono col-span-6 flex items-center gap-3 md:col-span-3">
        <span className="bg-ink px-1.5 py-0.5 text-paper">{index}</span>
        <span>{label}</span>
      </p>
      <p className="label-mono col-span-6 text-right text-ink-3 md:col-span-3 md:col-start-10">
        § {index}.0
      </p>
      <Reveal className="col-span-12 md:col-span-9 md:col-start-4">
        <h2
          id={id}
          className="text-balance text-[clamp(2.4rem,6.4vw,5.6rem)] font-extrabold leading-[0.9] tracking-[-0.045em]"
        >
          {title}
        </h2>
        {kicker && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-2">{kicker}</p>}
      </Reveal>
    </header>
  );
}
