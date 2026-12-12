/**
 * About-section content. Dates are left out on purpose until confirmed;
 * add a `when` string to any entry to show it.
 */
export type LogEntry = {
  id: string;
  when?: string;
  title: string;
  body: string;
  tags: string[];
};

export const aboutParagraphs = [
  "I'm a Computer Science student at the University of Engineering and Technology, Lahore (KSK Campus). I'm interested in building practical solutions with programming, artificial intelligence, robotics, embedded systems and the Internet of Things.",
  "Most of what I know I learned by building: wiring microcontrollers on a desk, writing firmware that has to fit in a few hundred kilobytes, and connecting that hardware to software that can think a little. I'm especially drawn to AI-powered robotics, automation and embedded intelligence.",
  "I'm early in my career and I say so plainly. What I can show is a habit: pick a real problem, build the honest first version, test it, and keep improving it.",
];

export const principles = [
  {
    k: "01",
    title: "Build to understand",
    body: "Reading about I²C is one thing; getting a blank OLED to show its first pixel is another. I learn fastest with something on the bench.",
  },
  {
    k: "02",
    title: "Hardware keeps you honest",
    body: "A servo either turns or it doesn't. Physical projects leave no room for code that only looks finished.",
  },
  {
    k: "03",
    title: "Ship the honest version",
    body: "I label what works, what's in progress and what's planned, here and in my READMEs.",
  },
];

export const learningLog: LogEntry[] = [
  {
    id: "uet",
    title: "Started Computer Science at UET",
    body: "Started the CS programme at UET Lahore, KSK Campus. Programming Fundamentals in C++: loops, arrays and menu-driven console programs, written without leaning on libraries.",
    tags: ["C++", "Problem solving"],
  },
  {
    id: "mcu",
    title: "First microcontrollers",
    body: "Set myself a 30-day hands-on ESP32 and Arduino plan: GPIO, PWM, I²C displays, sensors and serial debugging, one small build at a time.",
    tags: ["ESP32", "Arduino", "Electronics"],
  },
  {
    id: "cb1",
    title: "Cyber Buddy gets a face",
    body: "Combined an OLED, a servo and three touch pads into a robot that reacts with emotions. Then I rebuilt the code as separate modules in PlatformIO once it outgrew a single sketch.",
    tags: ["PlatformIO", "Firmware architecture"],
  },
  {
    id: "cb-ai",
    title: "…and a voice of reasoning",
    body: "Wrote a Python FastAPI backend that sends chat to an AI model and returns a reply plus one of nine emotions. The chat went through five iterations before it felt right on the robot.",
    tags: ["Python", "FastAPI", "AI"],
  },
  {
    id: "web",
    title: "Into the web",
    body: "Built Noir Athletics with Next.js and TypeScript, a web dashboard for Cyber Buddy with live status and a virtual OLED, and then this portfolio.",
    tags: ["Next.js", "TypeScript"],
  },
  {
    id: "fullstack",
    title: "Full-stack, with a real database",
    body: "Built Maison Lune, a salon booking system on PostgreSQL: live availability, Stripe deposits with automatic refunds, email confirmations and reminders, an owner dashboard, and a database rule that makes double-bookings impossible, tested by firing five bookings at one slot at the same moment.",
    tags: ["PostgreSQL", "Full-stack"],
  },
  {
    id: "next",
    when: "Next",
    title: "What I'm working towards",
    body: "Field-testing Cyber Buddy's cloud link, adding voice input and output, and looking for an internship where I can learn from engineers who ship real products.",
    tags: ["Robotics", "Voice", "Internship"],
  },
];
