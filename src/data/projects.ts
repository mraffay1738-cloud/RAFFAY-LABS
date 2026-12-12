/**
 * ALL project content lives here.
 *
 * To add a project: append an object to `projects`. The home page index,
 * the /projects/[slug] page, the sitemap and the metadata pick it up
 * automatically. A slug-specific interactive module is optional
 * (see src/components/project/modules.tsx).
 *
 * Honesty rules used throughout:
 *  - `kind: "showcase"` = portfolio demonstration build with sample data.
 *  - Feature `status` says exactly what works today.
 *  - A link set to `null` renders as "pending", never as a broken link.
 */

export type ProjectKind = "build" | "academic" | "showcase";
export type FeatureStatus = "done" | "progress" | "planned";
export type StatusTone = "active" | "complete" | "academic" | "demo";

export type Feature = {
  label: string;
  status: FeatureStatus;
  note?: string;
};

export type ProjectImage = {
  src: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
};

export type CoverVariant =
  | "oled"
  | "noir"
  | "terminal"
  | "campus"
  | "energy"
  | "ledger"
  | "diary";

export type Project = {
  slug: string;
  /** Drawing number shown in the lab index, e.g. "01". */
  index: string;
  title: string;
  kind: ProjectKind;
  discipline: string;
  featured?: boolean;
  tagline: string;
  summary: string;
  status: { label: string; tone: StatusTone };
  problem: string;
  approach: string[];
  features: Feature[];
  tech: string[];
  /** Short spec sheet rows, shown like a drawing's title block. */
  spec: { label: string; value: string }[];
  links: {
    github: string | null;
    /** Extra repositories (e.g. a separate backend). */
    related?: { label: string; href: string }[];
    demo: string | null;
    /** True when the demo is a route inside this site. */
    demoInternal?: boolean;
  };
  cover: CoverVariant;
  /** Photos, screenshots or clearly labelled renders. */
  gallery: ProjectImage[];
  /** Labelled "coming soon" frames for visuals not supplied yet. */
  pendingSlots?: string[];
  /** Plain-language note about scope or honesty, shown on the project page. */
  note?: string;
  /** Things to learn or build next. */
  next?: string[];
};

const GH = "https://github.com/mraffay1738-cloud";

export const projects: Project[] = [
  {
    slug: "cyber-buddy",
    index: "01",
    title: "Cyber Buddy",
    kind: "build",
    discipline: "Embedded · AI · Robotics",
    tagline: "An ESP32 companion robot with a face, a sense of touch and an AI to talk to.",
    summary:
      "An interactive desk robot built around an ESP32. It shows emotions on a 128×64 OLED, reacts to three touch pads, turns its head with a servo, and holds conversations through a Python AI backend.",
    status: { label: "Active development", tone: "active" },
    problem:
      "Most chatbots live inside a text box. I wanted to find out what it takes to give a conversation a physical body: a face that reacts, a head that moves and touch that gets a response, all running on a small microcontroller with tight memory and timing limits.",
    approach: [
      "Split the firmware into small modules (sensors, brain, face, head, chat emotions, Wi-Fi, backend client), each with its own header, so a feature can change without breaking the others.",
      "Kept two separate emotion systems: one driven by physical touch, one driven by the AI's replies. An expression controller decides which one owns the screen.",
      "Gave touch priority over chat, so the robot always responds to being touched, even mid-conversation. A personality mode, when active, takes priority over both.",
      "Calibrated each touch pad at boot by averaging 32 untouched readings, then treated a drop below 65% of that baseline as a touch, with a 30 ms debounce.",
      "Kept the AI key on the server only. The ESP32 sends a message, and the backend returns a reply plus one of nine emotion names that the firmware already understands.",
    ],
    features: [
      { label: "Animated OLED eyes with blinking and look-around", status: "done" },
      { label: "Three capacitive touch pads (Happy, Sad, Angry)", status: "done" },
      { label: "Servo-controlled head movement (MG90)", status: "done" },
      {
        label: "Expressions: Happy, Sad, Angry, Sleeping, Curious, Surprised, Confused, Excited, Empathetic",
        status: "done",
      },
      { label: "Separate touch-emotion and chat-emotion architecture", status: "done" },
      { label: "Expression controller with touch-priority behaviour", status: "done" },
      {
        label: "AI conversational backend (Python, FastAPI, OpenRouter)",
        status: "done",
        note: "Local mode: chat typed into the serial monitor, answered by the laptop server.",
      },
      {
        label: "Personality modes with their own faces and head movement",
        status: "done",
      },
      {
        label: "Web dashboard with live status, virtual OLED and website chat",
        status: "progress",
        note: "Built and tested in its own repository; the robot side needs a field test.",
      },
      {
        label: "ESP32 cloud link over secure WebSocket",
        status: "progress",
        note: "Compiles; not yet tested on the physical robot.",
      },
      { label: "Voice input and output (microphone, speaker, amplifier)", status: "planned" },
      { label: "Custom 3D-printed enclosure", status: "planned" },
    ],
    tech: [
      "ESP32",
      "C++",
      "Arduino Framework",
      "PlatformIO",
      "SSD1306 OLED",
      "MG90 Servo",
      "Capacitive touch",
      "Python",
      "FastAPI",
      "WebSockets",
      "IoT",
      "AI (LLM API)",
    ],
    spec: [
      { label: "MCU", value: "ESP32 DevKit V1 (38-pin)" },
      { label: "Display", value: "0.96″ SSD1306 · 128×64 · I²C" },
      { label: "Actuator", value: "MG90 servo · GPIO 18" },
      { label: "Input", value: "3 × touch · T5 / T4 / T0" },
      { label: "Firmware", value: "v2.0.0 · C++ · PlatformIO" },
      { label: "Backend", value: "Python · FastAPI" },
    ],
    links: {
      github: `${GH}/Cyber-Buddy`,
      related: [{ label: "Web platform repo", href: `${GH}/Cyber-Buddy-Web` }],
      demo: "https://cyber-buddy-marx.onrender.com",
    },
    cover: "oled",
    gallery: [
      {
        src: "/projects/cyber-buddy/esp32-render.jpg",
        alt: "Rendered illustration of a 38-pin ESP32 DevKit V1 board with its ESP32-WROOM-32 module, pin labels, buttons and micro-USB port.",
        caption: "Fig. P1: ESP32 DevKit V1, the robot's brain. Rendered illustration, not a photograph.",
        width: 1600,
        height: 1200,
      },
      {
        src: "/projects/cyber-buddy/oled-render.jpg",
        alt: "Rendered illustration of a 0.96 inch SSD1306 OLED module showing Cyber Buddy's happy pixel eyes.",
        caption: "Fig. P2: SSD1306 OLED showing the Happy face. Rendered illustration, not a photograph.",
        width: 1600,
        height: 1200,
      },
    ],
    pendingSlots: ["Assembled robot · photo", "Demo video"],
    note: "Cyber Buddy is unfinished and still changing. Statuses on this page describe what runs on the robot today, not the end goal.",
    next: [
      "Field-test the cloud link on the real robot",
      "Verify the server's TLS certificate on the ESP32",
      "Add a microphone and speaker for voice conversations",
      "Synchronise head movement with facial expressions",
      "Design a 3D-printed enclosure",
    ],
  },
  {
    slug: "noir-athletics",
    index: "02",
    title: "Noir Athletics",
    kind: "build",
    discipline: "Web · Frontend",
    tagline: "A cinematic website for a fictional premium fitness club.",
    summary:
      "A fully responsive single-page website for a fictional luxury gym: dark, editorial and photography-led, built with Next.js, React and TypeScript with no UI or animation libraries.",
    status: { label: "Complete · live", tone: "complete" },
    problem:
      "Gym websites tend to look the same: stock gradients, loud fonts and walls of prices. The brief I set myself was a premium club whose site feels as considered as the space would be, while still being fast, accessible and easy for a non-developer to update.",
    approach: [
      "Kept every piece of copy, price and person in one content file, so the site can be re-skinned for a real client without touching components.",
      "Defined colours, fonts and easing as design tokens in one block: near-black surfaces, bone text and a muted champagne-gold accent.",
      "Paired a condensed display face with a clean sans and an editorial serif for the brand's voice.",
      "Wrote the interactions by hand (scroll-spy navigation, gallery lightbox, reveal-on-scroll) instead of adding libraries.",
      "Built an enquiry form with validation, and let 'Choose plan' buttons pre-fill it and scroll to it.",
    ],
    features: [
      { label: "12 sections: hero, facilities, programs, trainers, membership, gallery, contact and more", status: "done" },
      { label: "Responsive navigation with scroll-spy and mobile menu", status: "done" },
      { label: "Gallery lightbox", status: "done" },
      { label: "Validated enquiry form, pre-filled from plan and program buttons", status: "done" },
      { label: "SEO: metadata, Open Graph images, sitemap, robots", status: "done" },
      { label: "Privacy, Terms and custom 404 pages (placeholder legal text)", status: "done" },
      { label: "Deployed on Vercel", status: "done" },
    ],
    tech: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS v4", "ESLint"],
    spec: [
      { label: "Type", value: "Marketing site · single page" },
      { label: "Brand", value: "Fictional, for portfolio use" },
      { label: "Palette", value: "Noir · bone · champagne gold" },
      { label: "Dependencies", value: "No UI / animation libraries" },
    ],
    links: {
      github: `${GH}/noir-athletics`,
      demo: "https://noir-athletics.vercel.app/",
    },
    cover: "noir",
    gallery: [
      {
        src: "/projects/noir-athletics/cover.jpg",
        alt: "Noir Athletics social preview: an athlete preparing a heavy deadlift in a dark gym, with the headline Built Beyond Limits.",
        caption: "Social preview image (Open Graph card) from the project.",
        width: 1200,
        height: 630,
      },
      {
        src: "/projects/noir-athletics/desktop.jpg",
        alt: "Noir Athletics home page on desktop: the headline Built Beyond Limits over a dark gym photograph, with gold buttons.",
        caption: "Live site, desktop (1440 px).",
        width: 1440,
        height: 900,
      },
      {
        src: "/projects/noir-athletics/mobile.jpg",
        alt: "Noir Athletics home page on a phone, showing the stacked headline and menu button.",
        caption: "Live site, mobile (390 px).",
        width: 780,
        height: 1688,
      },
    ],
    note: "Noir Athletics is a fictional brand. The prices, trainers and testimonials on the site are illustrative, and the photography is from Unsplash.",
  },
  {
    slug: "maison-lune",
    index: "03",
    title: "Maison Lune",
    kind: "build",
    discipline: "Web · Full-stack",
    featured: true,
    tagline: "Online salon booking with Stripe deposits, and no way to double-book a chair.",
    summary:
      "A full-stack booking system for a fictional London hair salon. Customers see live availability for each stylist, book in four steps and pay a deposit with Stripe. They get email confirmations and reminders, and can cancel from a private link for an automatic refund. The owner runs the day from a dashboard with a per-stylist diary and revenue numbers. Built with Next.js, TypeScript and PostgreSQL.",
    status: { label: "Complete · live", tone: "complete" },
    problem:
      "Many small salons still take bookings by phone and Instagram message, then copy them into a paper diary. Double-bookings happen, and every 'is 3 pm free?' message costs a stylist time. An online system has to be quick for the customer, and it must never sell the same chair twice, even when two people book the same slot at the same moment.",
    approach: [
      "Wrote slot calculation as a pure function: working hours, existing bookings, appointment length and a 60-minute notice rule go in, free start times come out. There's no database inside it, so it's easy to test.",
      "Made PostgreSQL the final guard against double-booking. An exclusion constraint rejects any two active bookings for one stylist whose times overlap, and cancelled bookings free their slot.",
      "Re-checked everything on the server. The browser sends only IDs and a start time; the price, the duration and whether the slot really exists come from the database.",
      "Worked in the salon's time zone (Europe/London) whatever the server's own zone is, including the daylight-saving change.",
      "Took deposits with Stripe Checkout. While the customer pays, the booking holds its slot under the same no-overlap rule. If they don't pay, the hold expires and the slot is freed for others.",
      "Made each payment count exactly once. Stripe's webhook and the customer's return page can both report the same payment, but the booking only changes through a conditional update (pending to confirmed), so exactly one of them confirms it and sends the email. Webhooks are signature-checked, and refunds use idempotency keys.",
      "Gave every booking a private, unguessable link where the customer can pay, add the appointment to their calendar, or cancel. Online cancellation is allowed up to 24 hours before and refunds the deposit automatically.",
      "Protected the owner area with hashed passwords, an encrypted session cookie and login rate limiting, and checked the session inside every admin query, not only on the page.",
      "Used PGlite (Postgres compiled to WebAssembly) on my laptop, so the project runs with no database install. In production it uses Neon Postgres, with Vercel's servers in the same city.",
    ],
    features: [
      { label: "Four-step booking: service, stylist or “any stylist”, date and time, details", status: "done" },
      { label: "Live availability from working hours, bookings and appointment length", status: "done" },
      {
        label: "Database-level protection against double-bookings",
        status: "done",
        note: "Tested: five simultaneous bookings for one slot, exactly one succeeds.",
      },
      { label: "Confirmation page with Add to Google Calendar", status: "done" },
      { label: "Owner login with password hashing and rate limiting", status: "done" },
      { label: "Dashboard: day numbers, week-on-week revenue, cancellation rate, next 7 days", status: "done" },
      { label: "Per-stylist day diary with working hours and a “now” line", status: "done" },
      { label: "Status changes: complete, no-show, cancel (with refund), restore", status: "done" },
      {
        label: "Stripe deposits to reduce no-shows",
        status: "done",
        note: "20% of the price, at least £10. The live demo runs in Stripe test mode.",
      },
      { label: "Customer link to cancel online, with an automatic refund", status: "done" },
      {
        label: "Confirmation, cancellation and day-before reminder emails",
        status: "done",
        note: "Emails are recorded in the owner's outbox; sending to inboxes needs the salon's own domain.",
      },
      { label: "Owner outbox: every email sent, with a preview", status: "done" },
      { label: "Automated booking-engine tests (17 checks)", status: "done" },
      { label: "Deployed on Vercel with Neon Postgres", status: "done" },
      { label: "Customer rescheduling from the link", status: "planned" },
    ],
    tech: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS v4",
      "PostgreSQL",
      "Drizzle ORM",
      "Zod",
      "Server Actions",
      "Stripe",
      "Vercel",
      "Neon",
    ],
    spec: [
      { label: "Type", value: "Full-stack web app" },
      { label: "Database", value: "PostgreSQL · Neon, London" },
      { label: "Guard", value: "Exclusion constraint, no overlaps" },
      { label: "Payments", value: "Stripe Checkout · test mode" },
      { label: "Brand", value: "Fictional, for portfolio use" },
      { label: "Tests", value: "17 booking-engine checks" },
    ],
    links: {
      github: `${GH}/maison-lune`,
      demo: "https://maison-lune-five.vercel.app",
    },
    cover: "diary",
    gallery: [
      {
        src: "/projects/maison-lune/desktop.jpg",
        alt: "Maison Lune home page on desktop: the headline Good hair, without the fuss, with Book an appointment and View services buttons beside an arch-shaped moon illustration.",
        caption: "Live site, home page (1440 px).",
        width: 1440,
        height: 900,
      },
      {
        src: "/projects/maison-lune/booking.jpg",
        alt: "Booking page at the date and time step: a strip of dates, morning and afternoon time slots, and an appointment summary card showing the service, stylist and price.",
        caption: "Booking, step 3: only times that are really free are offered.",
        width: 1440,
        height: 900,
      },
      {
        src: "/projects/maison-lune/appointment.jpg",
        alt: "The customer's appointment page after paying: See you soon, Amelia. It shows the service, stylist, date and time, the price as £68 with £14 paid and £54 due in the salon, and buttons to add the appointment to Google Calendar or cancel it.",
        caption: "After the Stripe deposit: the customer's private appointment page.",
        width: 1440,
        height: 1000,
      },
      {
        src: "/projects/maison-lune/dashboard.jpg",
        alt: "Owner dashboard for Friday 18 December showing appointments, day revenue, week revenue compared with last week, cancellation rate and a bar chart of the next 7 days.",
        caption: "Owner dashboard (demo data).",
        width: 1440,
        height: 900,
      },
      {
        src: "/projects/maison-lune/diary.jpg",
        alt: "Day diary with one column per stylist, from 09:00 to 19:00, showing appointment blocks and shaded hours when each stylist isn't working.",
        caption: "Per-stylist diary. Shaded areas are outside working hours.",
        width: 1152,
        height: 983,
      },
      {
        src: "/projects/maison-lune/emails.jpg",
        alt: "Owner's email outbox: a list of confirmation and reminder emails with a preview of one confirmation, showing the appointment details and the deposit paid.",
        caption: "Owner's email outbox with a preview of the confirmation.",
        width: 1440,
        height: 1100,
      },
      {
        src: "/projects/maison-lune/mobile.jpg",
        alt: "Booking page on a phone: step chips, a row of dates and a grid of morning and afternoon time slots.",
        caption: "Live site, mobile (390 px).",
        width: 780,
        height: 1688,
      },
    ],
    note: "Maison Lune is a fictional salon. Its services, prices, stylists and bookings are demo data, and the owner dashboard has a public demo login, so please use made-up details if you try a booking. Payments run in Stripe test mode: card 4242 4242 4242 4242 with any future date and CVC. No real money is taken.",
    next: [
      "Let customers reschedule from their link",
      "Send SMS reminders as well as email",
      "Let the owner edit services, prices and working hours",
      "Connect the salon's own email domain so messages reach inboxes",
    ],
  },
  {
    slug: "cpp-algorithms",
    index: "04",
    title: "C++ Array Algorithms",
    kind: "academic",
    discipline: "Programming Fundamentals",
    tagline: "A menu-driven C++ program that works an array eleven different ways.",
    summary:
      "Coursework from Programming Fundamentals: a console program that fills an array with random numbers and offers a menu of operations: search, delete, min/max, remove duplicates, most frequent value and sort.",
    status: { label: "Academic practice", tone: "academic" },
    problem:
      "Basic array operations look simple until you have to handle edge cases yourself: a value that isn't there, deleting from the middle, an array that has become empty, or duplicates. This exercise was about writing each operation by hand, without the standard library doing the work.",
    approach: [
      "Seeded the random generator with the current time and filled ten slots with values from 1 to 100.",
      "Wrapped everything in a loop around a switch statement, so the user can run operations one after another until they choose Quit.",
      "Searched forwards for the first occurrence and backwards for the last occurrence.",
      "Deleted by shifting every later element one slot left and shrinking the logical size.",
      "Tracked positions alongside values in the min/max pass, and guarded every operation against an empty array.",
    ],
    features: [
      { label: "Random array generation (rand() % 100 + 1)", status: "done" },
      { label: "First and last occurrence search", status: "done" },
      { label: "Delete a value with element shifting", status: "done" },
      { label: "Min and max with their positions", status: "done" },
      { label: "Remove duplicates into a second array", status: "done" },
      { label: "Most frequent number", status: "done" },
      { label: "Sum and sorting", status: "done" },
      { label: "Menu-driven loop with 11 options", status: "done" },
    ],
    tech: ["C++", "iostream", "cstdlib", "ctime", "Visual Studio"],
    spec: [
      { label: "Course", value: "Programming Fundamentals" },
      { label: "Language", value: "C++ (console)" },
      { label: "Data", value: "int arr[10], values 1–100" },
      { label: "Nature", value: "Academic exercise" },
    ],
    links: { github: null, demo: null },
    cover: "terminal",
    gallery: [],
    note: "This is coursework practice, not a software product. The terminal on this page is a JavaScript re-creation of my C++ program's logic, so you can try it in the browser.",
  },
  {
    slug: "campusconnect",
    index: "05",
    title: "CampusConnect",
    kind: "showcase",
    discipline: "Web App · Product",
    tagline: "One place for a campus: lost & found, notices, study partners and shared notes.",
    summary:
      "A smart campus platform concept with lost & found, announcements, study-partner discovery and resource sharing, all searchable and filterable. Runs entirely in the browser on sample data.",
    status: { label: "Showcase build · sample data", tone: "demo" },
    problem:
      "On many campuses, a lost ID card, a schedule change and a request for a study partner all end up in different WhatsApp groups, where they are buried within hours. Students need one searchable place that stays organised.",
    approach: [
      "Designed four modules around real student tasks rather than features: find my thing, what changed, who can I study with, where are the notes.",
      "Used one search bar and consistent filters across modules, so a student only has to learn the interface once.",
      "Kept the state in the browser so the demo is fully interactive without a server or accounts.",
    ],
    features: [
      { label: "Lost & found board: report items, mark as returned", status: "done" },
      { label: "Announcements with category and priority filters", status: "done" },
      { label: "Study-partner discovery by course and availability", status: "done" },
      { label: "Resource sharing library", status: "done" },
      { label: "Global search and filtering", status: "done" },
      { label: "Accounts, moderation and a real backend", status: "planned" },
    ],
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    spec: [
      { label: "Type", value: "Frontend prototype" },
      { label: "Data", value: "Sample data, in-browser state" },
      { label: "Users", value: "None, not deployed for a campus" },
    ],
    links: { github: null, demo: "/lab/campusconnect", demoInternal: true },
    cover: "campus",
    gallery: [],
    note: "A portfolio showcase project built to demonstrate product thinking. All people, items and announcements are made up. It is not used by any university.",
  },
  {
    slug: "wattwise",
    index: "06",
    title: "WattWise",
    kind: "showcase",
    discipline: "Data · Dashboard · IoT concept",
    tagline: "An energy dashboard that turns kilowatt-hours into decisions.",
    summary:
      "An energy-monitoring dashboard with consumption charts, cost estimates, trends and unusual-usage alerts, running on a simulated household dataset. Designed so a future ESP32 sensor node could feed it.",
    status: { label: "Showcase build · simulated data", tone: "demo" },
    problem:
      "Most households only see their electricity use once a month, on the bill, when it's too late to change anything. A dashboard that shows when and where energy goes, and flags unusual spikes, makes saving possible.",
    approach: [
      "Generated a deterministic, realistic dataset (daily cycles, weekday/weekend patterns, appliance mix) so the charts behave like real data.",
      "Estimated costs with configurable tiered tariffs instead of a single flat rate.",
      "Flagged unusual usage by comparing each period with its rolling average.",
    ],
    features: [
      { label: "Consumption charts (hourly, daily, monthly)", status: "done" },
      { label: "Interactive analytics and range switching", status: "done" },
      { label: "Estimated electricity cost", status: "done" },
      { label: "Consumption trends", status: "done" },
      { label: "Unusual-usage indicators", status: "done" },
      { label: "Live data from an ESP32 current sensor", status: "planned" },
    ],
    tech: ["Next.js", "React", "TypeScript", "SVG charts", "Tailwind CSS"],
    spec: [
      { label: "Type", value: "Dashboard simulation" },
      { label: "Data", value: "Generated, no hardware connected" },
      { label: "Future input", value: "ESP32 + current sensor (planned)" },
    ],
    links: { github: null, demo: "/lab/wattwise", demoInternal: true },
    cover: "energy",
    gallery: [],
    note: "A portfolio showcase project. Every reading is simulated in the browser; there is no meter or sensor connected.",
  },
  {
    slug: "spendsense",
    index: "07",
    title: "SpendSense",
    kind: "showcase",
    discipline: "Web App · Personal finance",
    tagline: "A personal expense tracker that remembers, categorises and explains.",
    summary:
      "An expense manager for recording income and expenses, sorting them by category, setting a monthly budget and seeing where the money went. Data is saved in the browser.",
    status: { label: "Showcase build · works offline", tone: "demo" },
    problem:
      "Students often lose track of small daily spending (food, transport, top-ups) until the month runs out early. A tracker has to be faster to use than ignoring the problem, and it has to give back useful insight.",
    approach: [
      "Made adding a transaction a two-second task: amount, category, done.",
      "Saved everything to localStorage, so it works offline with no account.",
      "Showed insights in plain sentences next to the charts, not just numbers.",
    ],
    features: [
      { label: "Add and delete transactions", status: "done" },
      { label: "Income and expense tracking", status: "done" },
      { label: "Expense categories", status: "done" },
      { label: "Monthly budget with progress", status: "done" },
      { label: "Spending analytics and charts", status: "done" },
      { label: "Insights in plain language", status: "done" },
      { label: "Local data persistence", status: "done" },
      { label: "Cloud sync across devices", status: "planned" },
    ],
    tech: ["Next.js", "React", "TypeScript", "localStorage", "SVG charts"],
    spec: [
      { label: "Type", value: "Client-side app" },
      { label: "Storage", value: "Browser localStorage" },
      { label: "Currency", value: "PKR (Rs)" },
    ],
    links: { github: null, demo: "/lab/spendsense", demoInternal: true },
    cover: "ledger",
    gallery: [],
    note: "A portfolio showcase project. It starts with sample transactions you can delete; anything you add stays in your own browser.",
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export const kindLabel: Record<ProjectKind, string> = {
  build: "Personal build",
  academic: "Academic work",
  showcase: "Portfolio showcase",
};
