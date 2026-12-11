/**
 * System architecture of Cyber Buddy, drawn from the real module layout
 * (src/*.cpp) and config.h of the firmware repository.
 */
type Box = { x: number; y: number; w: number; h: number; title: string; sub?: string; tone?: "hw" | "fw" | "srv" | "core" };

const boxes: Box[] = [
  { x: 20, y: 60, w: 150, h: 48, title: "TOUCH PADS", sub: "T5 · T4 · T0", tone: "hw" },
  { x: 20, y: 200, w: 150, h: 48, title: "SERIAL MONITOR", sub: "typed chat", tone: "hw" },
  { x: 235, y: 60, w: 130, h: 48, title: "sensors.cpp", sub: "calibrate · debounce" },
  { x: 405, y: 60, w: 130, h: 48, title: "brain.cpp", sub: "touch → mood" },
  { x: 235, y: 200, w: 130, h: 48, title: "serial_chat.cpp", sub: "read a line" },
  { x: 405, y: 195, w: 130, h: 58, title: "expression_", sub: "controller.cpp", tone: "core" },
  { x: 235, y: 320, w: 130, h: 58, title: "backend_client", sub: "/ cloud_link.cpp" },
  { x: 405, y: 325, w: 130, h: 48, title: "chat_emotions.cpp", sub: "9 emotions" },
  { x: 560, y: 60, w: 110, h: 48, title: "head.cpp", sub: "follows the gaze" },
  { x: 560, y: 195, w: 110, h: 58, title: "face.cpp", sub: "eyes · animations" },
  { x: 720, y: 60, w: 160, h: 48, title: "MG90 SERVO", sub: "GPIO 18 · PWM", tone: "hw" },
  { x: 720, y: 200, w: 160, h: 48, title: "SSD1306 OLED", sub: "128×64 · I²C", tone: "hw" },
  { x: 20, y: 456, w: 150, h: 48, title: "WEB DASHBOARD", sub: "browser · cloud mode", tone: "srv" },
  { x: 235, y: 456, w: 210, h: 48, title: "FastAPI SERVER", sub: "Python · token auth", tone: "srv" },
  { x: 560, y: 456, w: 160, h: 48, title: "LLM API", sub: "OpenRouter", tone: "srv" },
];

const arrows: { d: string; label?: string; lx?: number; ly?: number; dashed?: boolean }[] = [
  { d: "M170 84 H233" },
  { d: "M365 84 H403" },
  { d: "M470 108 V193", label: "mood", lx: 476, ly: 160 },
  { d: "M615 195 V110", label: "eye dir.", lx: 621, ly: 160 },
  { d: "M170 224 H233" },
  { d: "M300 248 V318", label: "message", lx: 306, ly: 290 },
  { d: "M365 349 H403", label: "emotion", lx: 368, ly: 342 },
  { d: "M470 325 V255", label: "chat", lx: 476, ly: 296 },
  { d: "M535 224 H558" },
  { d: "M670 84 H718" },
  { d: "M670 224 H718" },
  { d: "M300 378 V454", label: "HTTP local · WSS cloud", lx: 306, ly: 424, dashed: true },
  { d: "M170 480 H233", dashed: true },
  { d: "M445 480 H558", label: "HTTPS", lx: 482, ly: 472, dashed: true },
];

const fill = { hw: "var(--color-paper-2)", fw: "var(--color-paper)", srv: "var(--color-paper)", core: "var(--color-cobalt)" };

export function Architecture() {
  return (
    <figure>
      <div className="overflow-x-auto border border-ink bg-paper bg-grid">
        <svg viewBox="0 0 900 530" className="min-w-[760px]" role="img" aria-labelledby="arch-title arch-desc">
          <title id="arch-title">Cyber Buddy system architecture</title>
          <desc id="arch-desc">
            Touch pads feed sensors.cpp and brain.cpp, which set a mood. Chat typed into the serial monitor goes through
            backend_client or cloud_link to a FastAPI server that calls an LLM API and returns a reply with an emotion. The
            expression controller chooses between touch mood and chat emotion and drives face.cpp on the OLED, while head.cpp
            turns the servo to follow where the eyes look.
          </desc>
          <defs>
            <marker id="ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L8 4 L0 8 Z" fill="var(--color-ink)" />
            </marker>
          </defs>

          <rect x="210" y="30" width="480" height="380" fill="none" stroke="var(--color-ink)" strokeDasharray="6 4" />
          <text x="218" y="48" className="font-mono" fontSize="10" letterSpacing="1" fill="var(--color-cobalt)">
            ESP32 FIRMWARE · C++ · PLATFORMIO
          </text>
          <rect x="210" y="436" width="530" height="84" fill="none" stroke="var(--color-ink)" strokeDasharray="2 4" />
          <text x="560" y="432" className="font-mono" fontSize="10" letterSpacing="1" fill="var(--color-ink-3)">
            SERVER SIDE · KEYS NEVER ON THE ROBOT
          </text>

          {arrows.map((a, i) => (
            <g key={i}>
              <path
                d={a.d}
                fill="none"
                stroke="var(--color-ink)"
                strokeWidth="1.3"
                strokeDasharray={a.dashed ? "5 3" : undefined}
                markerEnd="url(#ah)"
              />
              {a.label && (
                <text x={a.lx} y={a.ly} className="font-mono" fontSize="9" fill="var(--color-ink-3)">
                  {a.label}
                </text>
              )}
            </g>
          ))}

          {boxes.map((b) => {
            const core = b.tone === "core";
            return (
              <g key={b.title + b.y}>
                <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={fill[b.tone ?? "fw"]} stroke="var(--color-ink)" strokeWidth="1.3" />
                <text x={b.x + 10} y={b.y + 20} className="font-mono" fontSize="11" fontWeight="600" fill={core ? "var(--color-paper)" : "var(--color-ink)"}>
                  {b.title}
                </text>
                {b.sub && (
                  <text x={b.x + 10} y={b.y + 36} className="font-mono" fontSize="9.5" fill={core ? "var(--color-lime)" : "var(--color-ink-3)"}>
                    {b.sub}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="label-mono mt-2 text-ink-3">
        Fig. E1: Module map. Dashed links are network calls. Cloud mode compiles but has not been field-tested yet.
      </figcaption>
    </figure>
  );
}

const pins = [
  ["OLED SDA", "GPIO 21", "I²C data"],
  ["OLED SCL", "GPIO 22", "I²C clock"],
  ["Servo signal", "GPIO 18", "PWM via ESP32Servo"],
  ["Touch: Happy", "T5 · GPIO 12", "Capacitive, baseline-calibrated"],
  ["Touch: Sad", "T4 · GPIO 13", "Capacitive, baseline-calibrated"],
  ["Touch: Angry", "T0 · GPIO 4", "Capacitive, baseline-calibrated"],
];

export function PinMap() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse border border-ink text-left text-sm">
        <caption className="label-mono mb-2 text-left text-ink-3">Table E2: Pin map from config.h</caption>
        <thead className="bg-ink text-paper">
          <tr>
            {["Signal", "Pin", "Notes"].map((h) => (
              <th key={h} scope="col" className="label-mono px-3 py-2 font-normal">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pins.map(([s, p, n]) => (
            <tr key={s} className="border-b border-rule">
              <th scope="row" className="px-3 py-2 font-medium">
                {s}
              </th>
              <td className="px-3 py-2 font-mono text-cobalt">{p}</td>
              <td className="px-3 py-2 text-ink-3">{n}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const engineeringNotes = [
  {
    t: "Touch calibration",
    b: "Each pad averages 32 untouched readings at boot. A reading below 65% of that baseline counts as a touch, and it must hold for 30 ms (debounce).",
  },
  {
    t: "Brownout fix",
    b: "The servo draws from the ESP32's 5 V pin, so current spikes caused resets. Lowering Wi-Fi transmit power to 11 dBm reduced the spikes.",
  },
  {
    t: "Reconnect strategy",
    b: "In cloud mode the robot reconnects with growing waits (2 s up to 60 s), pings every 15 s and treats two missed pongs as a dead link.",
  },
  {
    t: "Pinned dependencies",
    b: "Library and platform versions are pinned in platformio.ini, after a platform update broke the CI build.",
  },
];
