/**
 * Sample data for the CampusConnect demo.
 * Everything here is made up: a fictional campus, fictional students
 * (first name + initial only) and fictional notices.
 */

/** Fixed "today" so relative labels never cause hydration mismatches. */
export const TODAY = "2026-12-11";

/* ---------- Courses ---------- */

export const COURSES = [
  { code: "CS-112", name: "Programming Fundamentals" },
  { code: "CS-201", name: "Data Structures" },
  { code: "CS-212", name: "Object Oriented Programming" },
  { code: "CS-301", name: "Database Systems" },
  { code: "MA-110", name: "Calculus" },
  { code: "MA-210", name: "Linear Algebra" },
  { code: "EE-101", name: "Circuit Analysis" },
  { code: "PH-104", name: "Applied Physics" },
] as const;

export type CourseCode = (typeof COURSES)[number]["code"];

export function courseName(code: CourseCode): string {
  return COURSES.find((c) => c.code === code)?.name ?? code;
}

/* ---------- Lost & found ---------- */

export const ITEM_CATEGORIES = [
  "ID card",
  "Electronics",
  "Books",
  "Bags",
  "Keys",
  "Clothing",
  "Other",
] as const;
export type ItemCategory = (typeof ITEM_CATEGORIES)[number];

export type LostFoundItem = {
  id: string;
  title: string;
  kind: "lost" | "found";
  category: ItemCategory;
  location: string;
  date: string;
  description: string;
  contact: string;
  resolved: boolean;
  isNew?: boolean;
};

export const LOST_FOUND: LostFoundItem[] = [
  {
    id: "lf-01",
    title: "Student ID card (Electrical, 2nd year)",
    kind: "found",
    category: "ID card",
    location: "Main Library, ground floor",
    date: "2026-12-10",
    description: "Found near the photocopy counter. Handed to the library front desk.",
    contact: "@hamza.r",
    resolved: false,
  },
  {
    id: "lf-02",
    title: "Casio fx-991ES calculator",
    kind: "lost",
    category: "Electronics",
    location: "Exam Hall B",
    date: "2026-12-09",
    description: "Grey cover, name scratched on the back. Left after the Calculus mid.",
    contact: "@ayesha.k",
    resolved: false,
  },
  {
    id: "lf-03",
    title: "Black Dell laptop charger",
    kind: "found",
    category: "Electronics",
    location: "CS Department, Lab 3",
    date: "2026-12-08",
    description: "65W charger left plugged in at the back row after the evening lab.",
    contact: "@lab3.attendant",
    resolved: false,
  },
  {
    id: "lf-04",
    title: "Blue backpack with lab coat",
    kind: "lost",
    category: "Bags",
    location: "Block C cafeteria",
    date: "2026-12-07",
    description: "Navy blue backpack, has a white lab coat and a physics practical file inside.",
    contact: "@usman.t",
    resolved: false,
  },
  {
    id: "lf-05",
    title: "Bike keys on a green lanyard",
    kind: "found",
    category: "Keys",
    location: "Parking Area 2",
    date: "2026-12-06",
    description: "Two keys on a green society lanyard. Ask at the security office.",
    contact: "@security.desk",
    resolved: false,
  },
  {
    id: "lf-06",
    title: "Thomas' Calculus (14th ed.)",
    kind: "lost",
    category: "Books",
    location: "Block A, Room 104",
    date: "2026-12-05",
    description: "Highlighted pages, sticky notes on chapter 5. Name written inside the cover.",
    contact: "@zainab.m",
    resolved: false,
  },
  {
    id: "lf-07",
    title: "Wireless earbuds case",
    kind: "found",
    category: "Electronics",
    location: "Sports Complex",
    date: "2026-12-04",
    description: "White case, no earbuds inside. Found on the badminton court bench.",
    contact: "@bilal.s",
    resolved: true,
  },
  {
    id: "lf-08",
    title: "Grey hoodie",
    kind: "lost",
    category: "Clothing",
    location: "Auditorium",
    date: "2026-12-03",
    description: "Plain grey hoodie, size M, left after the society orientation.",
    contact: "@fatima.n",
    resolved: false,
  },
  {
    id: "lf-09",
    title: "USB flash drive, 32 GB",
    kind: "found",
    category: "Electronics",
    location: "CS Department, Lab 1",
    date: "2026-12-02",
    description: "Red SanDisk drive. Describe a file on it to claim.",
    contact: "@ahmed.f",
    resolved: false,
  },
  {
    id: "lf-10",
    title: "Hostel room key",
    kind: "lost",
    category: "Keys",
    location: "Between Hostel 2 and Main Gate",
    date: "2026-11-30",
    description: "Single key with a numbered metal tag.",
    contact: "@saad.h",
    resolved: true,
  },
  {
    id: "lf-11",
    title: "Engineering drawing kit",
    kind: "found",
    category: "Other",
    location: "Block C, Drawing Hall",
    date: "2026-11-28",
    description: "T-square and set squares in a black case. Kept with the hall supervisor.",
    contact: "@drawinghall",
    resolved: false,
  },
  {
    id: "lf-12",
    title: "Library card",
    kind: "lost",
    category: "ID card",
    location: "Main Library, first floor",
    date: "2026-11-27",
    description: "Needed to return borrowed books before the deadline.",
    contact: "@maryam.a",
    resolved: false,
  },
];

/* ---------- Announcements ---------- */

export const ANNOUNCEMENT_CATEGORIES = [
  "Academic",
  "Events",
  "Transport",
  "Admin",
  "Societies",
] as const;
export type AnnouncementCategory = (typeof ANNOUNCEMENT_CATEGORIES)[number];

export type Announcement = {
  id: string;
  title: string;
  body: string;
  category: AnnouncementCategory;
  priority: "urgent" | "normal";
  source: string;
  date: string;
};

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: "an-01",
    title: "Final exam date sheet published",
    body: "The date sheet for the fall semester finals is available on the student portal. Report clashes to your department office by Monday.",
    category: "Academic",
    priority: "urgent",
    source: "Examinations Office",
    date: "2026-12-10",
  },
  {
    id: "an-02",
    title: "Route 4 bus delayed by 30 minutes this week",
    body: "Due to road works near the city bypass, the Route 4 morning bus will leave at 7:30 instead of 7:00 until Friday.",
    category: "Transport",
    priority: "urgent",
    source: "Transport Office",
    date: "2026-12-10",
  },
  {
    id: "an-03",
    title: "Fee submission deadline extended",
    body: "The last date for spring semester fee submission is now 20 December. Late fee applies after this date.",
    category: "Admin",
    priority: "urgent",
    source: "Accounts Section",
    date: "2026-12-09",
  },
  {
    id: "an-04",
    title: "Robotics society: line-follower workshop",
    body: "Hands-on workshop in the Electrical Department lab. Bring a laptop; kits are provided. Limited to 40 seats.",
    category: "Societies",
    priority: "normal",
    source: "Robotics Society",
    date: "2026-12-09",
  },
  {
    id: "an-05",
    title: "CS-201 makeup lecture on Saturday",
    body: "A makeup lecture for Data Structures (Section B) will be held in CS Department Room 12 at 10:00.",
    category: "Academic",
    priority: "normal",
    source: "CS Department",
    date: "2026-12-08",
  },
  {
    id: "an-06",
    title: "Annual sports gala registrations open",
    body: "Register teams for cricket, football, badminton and table tennis at the Sports Complex office.",
    category: "Events",
    priority: "normal",
    source: "Sports Office",
    date: "2026-12-08",
  },
  {
    id: "an-07",
    title: "Main Library extended hours during finals",
    body: "The Main Library reading hall will stay open until 11 pm from 14 December to the end of exams.",
    category: "Academic",
    priority: "normal",
    source: "Main Library",
    date: "2026-12-07",
  },
  {
    id: "an-08",
    title: "Water supply off in Block C (Thursday)",
    body: "Maintenance work on the Block C water line from 9:00 to 13:00. Washrooms in Block A remain available.",
    category: "Admin",
    priority: "urgent",
    source: "Estate Office",
    date: "2026-12-07",
  },
  {
    id: "an-09",
    title: "Debating society inter-department round",
    body: "Round two of the inter-department debate takes place in the Auditorium at 14:00. Audience welcome.",
    category: "Societies",
    priority: "normal",
    source: "Debating Society",
    date: "2026-12-06",
  },
  {
    id: "an-10",
    title: "New evening shuttle from Hostel 3",
    body: "An additional shuttle will run from Hostel 3 to the Main Gate at 18:30 on weekdays.",
    category: "Transport",
    priority: "normal",
    source: "Transport Office",
    date: "2026-12-05",
  },
  {
    id: "an-11",
    title: "Career fair: register your CV",
    body: "Final-year students can upload CVs to the placement cell before the career fair in January.",
    category: "Events",
    priority: "normal",
    source: "Placement Cell",
    date: "2026-12-04",
  },
  {
    id: "an-12",
    title: "Scholarship applications: document check",
    body: "Shortlisted applicants must bring original documents to the Admin Block, Room 6, this week.",
    category: "Admin",
    priority: "normal",
    source: "Financial Aid Office",
    date: "2026-12-03",
  },
];

/* ---------- Study partners ---------- */

export const SLOTS = ["Mon PM", "Tue AM", "Wed PM", "Thu AM", "Fri PM", "Sat AM"] as const;
export type Slot = (typeof SLOTS)[number];

export type Student = {
  id: string;
  name: string;
  program: string;
  year: number;
  courses: CourseCode[];
  slots: Slot[];
  mode: "in-person" | "online" | "either";
  note: string;
};

export const STUDENTS: Student[] = [
  { id: "st-01", name: "Ayesha K.", program: "Computer Science", year: 2, courses: ["CS-201", "MA-210"], slots: ["Mon PM", "Wed PM"], mode: "in-person", note: "Prefer the Main Library group rooms. Working through trees and heaps." },
  { id: "st-02", name: "Hamza R.", program: "Electrical Eng.", year: 1, courses: ["MA-110", "PH-104"], slots: ["Tue AM", "Thu AM"], mode: "either", note: "Want to practise past paper integrals before the final." },
  { id: "st-03", name: "Zainab M.", program: "Computer Science", year: 1, courses: ["CS-112", "MA-110"], slots: ["Mon PM", "Fri PM"], mode: "online", note: "Happy to explain pointers if you help with limits." },
  { id: "st-04", name: "Usman T.", program: "Mechanical Eng.", year: 1, courses: ["MA-110", "PH-104", "EE-101"], slots: ["Sat AM"], mode: "in-person", note: "Weekend sessions only, near Block C." },
  { id: "st-05", name: "Fatima N.", program: "Computer Science", year: 2, courses: ["CS-201", "CS-212"], slots: ["Tue AM", "Wed PM"], mode: "either", note: "Looking for someone to pair on the linked list assignment." },
  { id: "st-06", name: "Bilal S.", program: "Software Eng.", year: 3, courses: ["CS-301", "CS-201"], slots: ["Thu AM", "Fri PM"], mode: "online", note: "Can help with SQL joins and normalisation." },
  { id: "st-07", name: "Maryam A.", program: "Computer Science", year: 1, courses: ["CS-112"], slots: ["Mon PM", "Tue AM", "Wed PM"], mode: "in-person", note: "Doing extra practice problems in C++ every week." },
  { id: "st-08", name: "Ahmed F.", program: "Electrical Eng.", year: 2, courses: ["EE-101", "MA-210"], slots: ["Wed PM", "Sat AM"], mode: "either", note: "Circuit analysis problem sets, nodal and mesh methods." },
  { id: "st-09", name: "Saad H.", program: "Software Eng.", year: 2, courses: ["CS-212", "CS-301"], slots: ["Fri PM"], mode: "online", note: "Short evening calls, Java OOP design questions." },
  { id: "st-10", name: "Hira J.", program: "Computer Science", year: 1, courses: ["MA-110", "CS-112"], slots: ["Tue AM", "Thu AM"], mode: "in-person", note: "Morning sessions before the 11:00 lecture." },
  { id: "st-11", name: "Omar Q.", program: "Mechatronics", year: 2, courses: ["MA-210", "EE-101"], slots: ["Mon PM", "Thu AM"], mode: "either", note: "Matrices and eigenvalues, preferably with worked examples." },
  { id: "st-12", name: "Sana I.", program: "Computer Science", year: 2, courses: ["CS-201", "MA-110"], slots: ["Sat AM", "Fri PM"], mode: "online", note: "Revising sorting algorithms and their complexity." },
];

/* ---------- Resources ---------- */

export const RESOURCE_TYPES = ["Notes", "Past paper", "Lab manual", "Slides"] as const;
export type ResourceType = (typeof RESOURCE_TYPES)[number];

export type Resource = {
  id: string;
  title: string;
  course: CourseCode;
  type: ResourceType;
  uploader: string;
  sizeKb: number;
  date: string;
  isNew?: boolean;
};

export const RESOURCES: Resource[] = [
  { id: "rs-01", title: "Trees, heaps and BST handwritten notes", course: "CS-201", type: "Notes", uploader: "Ayesha K.", sizeKb: 4300, date: "2026-12-09" },
  { id: "rs-02", title: "Calculus final paper (previous year)", course: "MA-110", type: "Past paper", uploader: "Hira J.", sizeKb: 820, date: "2026-12-08" },
  { id: "rs-03", title: "Programming Fundamentals lab manual", course: "CS-112", type: "Lab manual", uploader: "Maryam A.", sizeKb: 2100, date: "2026-12-07" },
  { id: "rs-04", title: "SQL joins cheat sheet", course: "CS-301", type: "Notes", uploader: "Bilal S.", sizeKb: 310, date: "2026-12-06" },
  { id: "rs-05", title: "Data Structures mid-term paper", course: "CS-201", type: "Past paper", uploader: "Sana I.", sizeKb: 640, date: "2026-12-05" },
  { id: "rs-06", title: "Circuit Analysis lab manual (Experiments 1-10)", course: "EE-101", type: "Lab manual", uploader: "Ahmed F.", sizeKb: 3600, date: "2026-12-04" },
  { id: "rs-07", title: "Linear Algebra lecture slides, weeks 1-8", course: "MA-210", type: "Slides", uploader: "Omar Q.", sizeKb: 9800, date: "2026-12-03" },
  { id: "rs-08", title: "OOP inheritance and polymorphism notes", course: "CS-212", type: "Notes", uploader: "Saad H.", sizeKb: 1200, date: "2026-12-02" },
  { id: "rs-09", title: "Applied Physics past papers bundle", course: "PH-104", type: "Past paper", uploader: "Hamza R.", sizeKb: 5400, date: "2026-12-01" },
  { id: "rs-10", title: "Integration techniques summary", course: "MA-110", type: "Notes", uploader: "Zainab M.", sizeKb: 450, date: "2026-11-29" },
  { id: "rs-11", title: "Database Systems lab manual", course: "CS-301", type: "Lab manual", uploader: "Fatima N.", sizeKb: 2700, date: "2026-11-27" },
  { id: "rs-12", title: "Pointers and arrays slides", course: "CS-112", type: "Slides", uploader: "Usman T.", sizeKb: 6100, date: "2026-11-25" },
];

/* ---------- Helpers ---------- */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Formats an ISO date (YYYY-MM-DD) deterministically, no Date object needed. */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d} ${MONTHS[Number(m) - 1] ?? m} ${y}`;
}

function dayNumber(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

/** "Today", "Yesterday", "3d ago" relative to the fixed TODAY constant. */
export function relativeDay(iso: string): string {
  const diff = dayNumber(TODAY) - dayNumber(iso);
  if (diff <= 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 14) return `${diff}d ago`;
  return formatDate(iso);
}

export function formatSize(kb: number): string {
  return kb >= 1000 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
}

export function matches(query: string, ...fields: string[]): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = fields.join(" ").toLowerCase();
  return q.split(/\s+/).every((word) => hay.includes(word));
}
