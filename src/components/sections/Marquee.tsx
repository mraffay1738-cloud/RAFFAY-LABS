const items = ["ESP32", "C++", "PlatformIO", "OLED", "Servo", "Capacitive touch", "Python", "FastAPI", "WebSockets", "Next.js", "TypeScript", "IoT"];

export function Marquee() {
  const row = items.map((t) => (
    <span key={t} className="flex items-center gap-6 pr-6">
      {t}
      <span aria-hidden className="text-lime">✦</span>
    </span>
  ));
  return (
    <div aria-hidden className="overflow-hidden border-b border-ink bg-ink py-3 font-mono text-sm uppercase tracking-[0.12em] text-paper">
      <div className="marquee">
        <div className="flex">{row}</div>
        <div className="flex">{row}</div>
      </div>
    </div>
  );
}
