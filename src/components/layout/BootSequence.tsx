/**
 * First-visit "boot" overlay. Pure CSS: it never waits for JavaScript,
 * hides itself after ~1.6 s, is skipped for repeat visits in the same tab
 * (see the inline script in app/layout.tsx) and for reduced-motion users.
 */
const lines = [
  ["raffay.sys", "boot sequence v2026.12"],
  ["mount /projects", "6 entries"],
  ["calibrate touch T5 T4 T0", "ok"],
  ["link esp32 ⇄ backend", "field test pending"],
  ["ready", "building intelligent things_"],
] as const;

export function BootSequence() {
  return (
    <div className="boot" aria-hidden>
      <div>
        {lines.map(([cmd, out], i) => (
          <p
            key={cmd}
            className="boot__line"
            style={{ animationDelay: `${120 + i * 230}ms` }}
          >
            <span className="text-lime">&gt;</span> {cmd}
            <span className="text-paper/45"> ··· </span>
            <span className={i === lines.length - 1 ? "text-lime" : "text-paper/70"}>{out}</span>
          </p>
        ))}
        <div className="boot__bar">
          <span />
        </div>
      </div>
    </div>
  );
}
