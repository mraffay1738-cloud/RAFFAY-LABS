import Image from "next/image";
import type { Project } from "@/data/projects";
import { CyclingFace } from "@/components/hardware/CyclingFace";

/**
 * Generated technical cover for each project. Built from the project's real
 * subject matter (an OLED face, code, a ledger…), not stock illustration.
 */
export function ProjectCover({
  project,
  size = "md",
  priority = false,
}: {
  project: Project;
  size?: "sm" | "md" | "lg";
  priority?: boolean;
}) {
  const label = (
    <span className="label-mono absolute left-3 top-3 z-10 bg-paper px-1.5 py-0.5 text-ink">
      FIG. {project.index}
    </span>
  );

  switch (project.cover) {
    case "oled":
      return (
        <div className="relative grid size-full place-items-center bg-blueprint" style={{ containerType: "size" }}>
          {label}
          <div className="w-[min(84cqw,560px,130cqh)] border border-paper/60 bg-black p-[3%]">
            <CyclingFace />
          </div>
        </div>
      );
    case "noir": {
      const img = project.gallery[0];
      return (
        <div className="relative size-full overflow-hidden bg-[#0a0a0a]">
          {label}
          {img && (
            <Image
              src={img.src}
              alt={img.alt}
              fill
              priority={priority}
              sizes={size === "lg" ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, 100vw"}
              className="object-cover"
            />
          )}
        </div>
      );
    }
    case "terminal":
      return (
        <div className="relative size-full overflow-hidden bg-ink p-[7%] pt-12 font-mono text-[clamp(9px,1.1vw,13px)] leading-relaxed text-paper">
          {label}
          <p className="text-paper/50">$ ./one_d_array</p>
          <p>
            Random Array: <span className="text-lime">47 3 88 12 47 61 9 74 30 55</span>
          </p>
          <p className="mt-2 text-paper/70">1. Sum of the array</p>
          <p className="text-paper/70">2. Find the first occurrence…</p>
          <p className="text-paper/70">4. Delete a given number…</p>
          <p className="text-paper/70">5. Find Min and Max</p>
          <p className="text-paper/70">10. Sort an array</p>
          <p className="mt-2">
            Enter your choice: <span className="bg-lime text-ink">5</span>
          </p>
          <p>Minimum number: 3 at position 1</p>
          <p>Maximum number: 88 at position 2</p>
        </div>
      );
    case "campus":
      return (
        <div className="relative size-full overflow-hidden bg-paper-2 bg-grid">
          {label}
          <svg viewBox="0 0 400 250" className="absolute inset-0 size-full" aria-hidden>
            <g fill="none" stroke="var(--color-ink)" strokeWidth="1.2">
              <rect x="40" y="40" width="90" height="60" />
              <rect x="160" y="30" width="120" height="40" />
              <rect x="300" y="50" width="60" height="110" />
              <rect x="60" y="140" width="70" height="70" />
              <rect x="160" y="110" width="110" height="90" fill="var(--color-paper)" />
              <path d="M0 120 H400 M145 0 V250 M290 0 V250" strokeDasharray="4 4" opacity="0.5" />
            </g>
            <g className="font-mono" fontSize="8" fill="var(--color-ink)">
              <text x="46" y="54">BLOCK A</text>
              <text x="166" y="44">MAIN LIBRARY</text>
              <text x="306" y="64">CS DEPT</text>
              <text x="66" y="154">CAFE</text>
              <text x="166" y="124">COMMONS</text>
            </g>
            {[
              [100, 80, "var(--color-cobalt)"],
              [215, 55, "var(--color-cobalt)"],
              [330, 120, "var(--color-signal)"],
              [205, 165, "var(--color-cobalt)"],
              [92, 185, "var(--color-ink)"],
            ].map(([x, y, c], i) => (
              <g key={i}>
                <circle cx={x as number} cy={y as number} r="9" fill={c as string} opacity="0.18" />
                <circle cx={x as number} cy={y as number} r="4" fill={c as string} />
              </g>
            ))}
          </svg>
          <span className="label-mono absolute bottom-3 right-3 bg-lime px-1.5 py-0.5 text-ink">
            4 modules · 1 search
          </span>
        </div>
      );
    case "energy": {
      // Deterministic synthetic load curve, purely decorative.
      const bars = Array.from({ length: 24 }, (_, h) => {
        const v =
          0.25 +
          0.35 * Math.exp(-((h - 8) ** 2) / 6) +
          0.6 * Math.exp(-((h - 20) ** 2) / 8) +
          (h === 14 ? 0.55 : 0);
        return Math.min(1, v);
      });
      return (
        <div className="relative size-full overflow-hidden bg-paper p-[6%] pt-12">
          {label}
          <div className="flex h-full items-end gap-[3%] border-b border-l border-ink pl-1">
            {bars.map((v, i) => (
              <div
                key={i}
                className={i === 14 ? "bg-signal" : i > 17 && i < 23 ? "bg-cobalt" : "bg-ink"}
                style={{ height: `${v * 92}%`, flex: 1 }}
              />
            ))}
          </div>
          <span className="label-mono absolute right-[6%] top-3 bg-ink px-1.5 py-0.5 text-paper">
            kWh · 24h · simulated
          </span>
        </div>
      );
    }
    case "ledger":
      return (
        <div className="relative size-full overflow-hidden bg-paper p-[6%] pt-12 font-mono text-[clamp(9px,1vw,12px)]">
          {label}
          <div className="flex items-end justify-between border-b-2 border-ink pb-2">
            <span className="text-ink-3">BALANCE</span>
            <span className="text-[clamp(18px,2.6vw,32px)] font-bold tracking-tight">Rs 12,450</span>
          </div>
          {[
            ["Mess bill", "Food", "−4,200"],
            ["Metro card top-up", "Transport", "−500"],
            ["Monthly allowance", "Income", "+15,000"],
            ["Photocopies", "Education", "−180"],
            ["Mobile package", "Internet", "−700"],
          ].map(([n, c, a]) => (
            <div key={n} className="flex justify-between gap-2 border-b border-rule py-1.5">
              <span className="truncate">{n}</span>
              <span className="ml-auto text-ink-3">{c}</span>
              <span className={`w-16 text-right ${a.startsWith("+") ? "text-cobalt" : ""}`}>{a}</span>
            </div>
          ))}
          <div className="mt-3 h-2 border border-ink">
            <div className="h-full w-[68%] bg-cobalt" />
          </div>
          <p className="mt-1 text-ink-3">BUDGET 68% USED</p>
        </div>
      );
    case "diary": {
      // A booking diary: three stylists, 09:00–17:00. Positions in % of the day.
      const columns: { who: string; blocks: [number, number, string][] }[] = [
        { who: "AO", blocks: [[7, 22, "Cut & blow-dry"], [31, 61, "Balayage"], [72, 84, "Gloss"]] },
        { who: "TM", blocks: [[9, 20, "Men's cut"], [25, 47, "Cut & blow-dry"], [56, 67, "Scalp ritual"], [80, 94, "Blow-dry"]] },
        { who: "IB", blocks: [[4, 42, "Full colour"], [50, 62, "Bond repair"], [69, 96, "Root touch-up"]] },
      ];
      return (
        <div className="relative size-full overflow-hidden bg-paper bg-grid p-[5%] pt-12 font-mono text-[clamp(8px,0.9vw,11px)]">
          {label}
          <span className="label-mono absolute right-[5%] top-3 bg-lime px-1.5 py-0.5 text-ink">
            3 chairs · 0 double-bookings
          </span>
          <div className="grid h-full grid-cols-[3rem_repeat(3,1fr)] border-l border-t border-ink">
            <div className="relative border-r border-ink">
              {["09", "11", "13", "15", "17"].map((h, i) => (
                <span key={h} className="absolute left-1 text-ink-3" style={{ top: `calc(${i * 25}% + 2px)` }}>
                  {h}:00
                </span>
              ))}
            </div>
            {columns.map((col, c) => (
              <div key={col.who} className="relative border-b border-r border-ink">
                <span className="absolute left-1.5 top-1 z-10 text-ink-3">{col.who}</span>
                {[25, 50, 75].map((y) => (
                  <div key={y} className="absolute inset-x-0 border-t border-dashed border-rule" style={{ top: `${y}%` }} />
                ))}
                {col.blocks.map(([from, to, name]) => (
                  <div
                    key={name + from}
                    className="absolute inset-x-[6%] overflow-hidden border border-ink bg-paper-2 px-1.5 py-1 leading-tight"
                    style={{ top: `${from}%`, height: `${to - from}%` }}
                  >
                    <span className="block truncate">{name}</span>
                  </div>
                ))}
                {c === 1 && (
                  // The race the database refuses: a second booking overlapping 25–47%.
                  <div
                    className="absolute inset-x-[14%] z-10 border-2 border-dashed border-signal bg-signal/10 px-1.5 py-1 leading-tight text-signal"
                    style={{ top: "33%", height: "20%" }}
                  >
                    <span className="block font-bold">
                      ✕<span className="hidden sm:inline"> REJECTED</span>
                    </span>
                    <span className="hidden truncate sm:block">overlap · 23P01</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    }
  }
}
