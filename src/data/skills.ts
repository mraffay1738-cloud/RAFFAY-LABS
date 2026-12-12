/**
 * Skill levels, kept deliberately modest and honest:
 *  3 = Confident: used regularly in my own projects
 *  2 = Working:   have built something real with it
 *  1 = Learning:  early stage, actively improving
 * `used` lists project indexes from src/data/projects.ts as evidence.
 */
export type Skill = { name: string; level: 1 | 2 | 3; note: string; used?: string[] };
export type SkillGroup = { code: string; title: string; skills: Skill[] };

export const levelLabel = { 3: "Confident", 2: "Working", 1: "Learning" } as const;

export const skillGroups: SkillGroup[] = [
  {
    code: "PRG",
    title: "Programming",
    skills: [
      { name: "C++", level: 3, note: "Coursework and all of Cyber Buddy's firmware", used: ["01", "04"] },
      { name: "Python", level: 2, note: "FastAPI backend for Cyber Buddy's AI chat", used: ["01"] },
      {
        name: "JavaScript / TypeScript",
        level: 1,
        note: "Used for Noir Athletics, Maison Lune and this site; still building fluency",
        used: ["02", "03", "05", "06", "07"],
      },
    ],
  },
  {
    code: "EMB",
    title: "Embedded Systems",
    skills: [
      { name: "ESP32", level: 3, note: "Touch, PWM, I²C, Wi-Fi, WebSockets", used: ["01"] },
      { name: "Arduino", level: 3, note: "Framework and IDE, from first sketches onward", used: ["01"] },
      { name: "Microcontrollers", level: 2, note: "GPIO, timers, debouncing, non-blocking loops", used: ["01"] },
      { name: "PlatformIO", level: 2, note: "Multi-file firmware, pinned libraries, CI build", used: ["01"] },
      { name: "Electronics prototyping", level: 2, note: "Breadboarding, servo power, brownout fixes", used: ["01"] },
    ],
  },
  {
    code: "AIR",
    title: "AI & Robotics",
    skills: [
      { name: "AI applications", level: 2, note: "LLM APIs called from a server, keys kept off the device", used: ["01"] },
      {
        name: "Conversational AI systems",
        level: 2,
        note: "Chat that returns a reply plus an emotion the robot can show",
        used: ["01"],
      },
      { name: "Robotics", level: 1, note: "Expressive head movement and sensing", used: ["01"] },
      { name: "Automation", level: 1, note: "Scripts and behaviour state machines", used: ["01"] },
      { name: "IoT", level: 2, note: "ESP32 ⇄ server over HTTP and secure WebSocket", used: ["01", "06"] },
    ],
  },
  {
    code: "DEV",
    title: "Development Tools",
    skills: [
      { name: "VS Code", level: 3, note: "Daily editor, with PlatformIO" },
      { name: "Git", level: 2, note: "Branches and commits on every project" },
      { name: "GitHub", level: 2, note: "Repos, READMEs, Actions CI", used: ["01", "02", "03"] },
      {
        name: "Next.js",
        level: 1,
        note: "App Router, Server Actions, metadata, static pages",
        used: ["02", "03", "05", "06", "07"],
      },
      {
        name: "PostgreSQL",
        level: 1,
        note: "Schema, constraints and Drizzle ORM for Maison Lune's bookings",
        used: ["03"],
      },
    ],
  },
];
