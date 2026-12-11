/*
 * Deterministic sample ledger for a university student in Lahore.
 * Generated with a seeded PRNG at module load, anchored to ANCHOR_DATE,
 * so the server and the first client render are byte-identical.
 */
import { ANCHOR_DATE, daysInMonth, type SpendState, type Transaction } from "./model";

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MONTHS = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];

function build(): Transaction[] {
  const rand = mulberry32(20261211);
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)];
  const between = (lo: number, hi: number, step = 10) =>
    Math.round((lo + rand() * (hi - lo)) / step) * step;

  const out: Omit<Transaction, "id">[] = [];
  const add = (
    date: string,
    type: Transaction["type"],
    amount: number,
    category: string,
    note: string,
  ) => {
    if (date <= ANCHOR_DATE) out.push({ date, type, amount, category, note });
  };

  for (const [mi, month] of MONTHS.entries()) {
    const days = daysInMonth(month);
    const d = (n: number) => `${month}-${String(Math.min(n, days)).padStart(2, "0")}`;
    const isDec = month === "2026-12";

    // Recurring
    add(d(1), "income", 25000, "Allowance", "Monthly allowance from home");
    add(d(3), "expense", isDec ? 7000 : 6500, "Bills", "Hostel mess bill");
    add(d(2), "expense", 1200, "Mobile & Internet", "Monthly mobile data package");
    add(d(10), "expense", between(1500, 2100, 50), "Bills", "Hostel electricity share");

    // One-offs that give each month some character
    if (month === "2026-07") {
      add(d(18), "expense", 3200, "Shopping", "Kurta for a cousin's wedding");
      add(d(24), "income", 5000, "Freelance", "Poster design for a society event");
    }
    if (month === "2026-08") {
      add(d(9), "income", 8000, "Freelance", "Logo design for a local cafe");
      add(d(21), "expense", 2400, "Education", "Semester books from Urdu Bazaar");
      add(d(27), "expense", 650, "Health", "Pharmacy: flu medicine");
    }
    if (month === "2026-09") {
      add(d(5), "income", 30000, "Scholarship", "Need-based scholarship (semester)");
      add(d(6), "expense", 9500, "Education", "Semester registration and lab fee");
      add(d(15), "expense", 1800, "Shopping", "Backpack");
    }
    if (month === "2026-10") {
      add(d(12), "income", 12000, "Freelance", "WordPress fixes for a tuition centre");
      add(d(19), "expense", 2600, "Shopping", "Winter jacket from Liberty");
      add(d(25), "expense", 1100, "Entertainment", "Cinema with friends");
    }
    if (month === "2026-11") {
      add(d(8), "expense", 950, "Health", "Dentist check-up");
      add(d(14), "expense", 1450, "Entertainment", "Food street dinner, Fort Road");
      add(d(22), "income", 6000, "Freelance", "Data entry gig");
    }
    if (isDec) {
      add(d(4), "expense", 2350, "Education", "Reference book, data structures");
      add(d(6), "expense", 950, "Entertainment", "Birthday treat for roommate");
      add(d(9), "income", 6500, "Freelance", "Slide deck for a startup pitch");
    }

    // Daily texture
    for (let day = 1; day <= days; day++) {
      const date = d(day);
      if (date > ANCHOR_DATE) break;
      const weekend = (day + mi * 3) % 7 >= 5;
      const foodBoost = isDec ? 1.2 : month === "2026-11" ? 1.1 : 1;

      if (rand() < 0.8) add(date, "expense", between(60, 140), "Food", pick(["Chai at the dhaba", "Chai and paratha", "Doodh patti with friends"]));
      if (rand() < 0.45 * foodBoost)
        add(date, "expense", Math.round(between(220, 520) * foodBoost / 10) * 10, "Food", pick(["Lunch at the cafeteria", "Shawarma near campus", "Samosa chaat", "Daal chawal"]));
      if (weekend && rand() < 0.35 * foodBoost)
        add(date, "expense", between(600, 1100, 50), "Food", pick(["Biryani with friends", "Pizza night", "Karahi at Gawalmandi"]));

      if (!weekend) {
        if (rand() < 0.75) add(date, "expense", 60, "Transport", "Metro bus, return");
        else add(date, "expense", between(180, 320), "Transport", "Rickshaw to campus");
      } else if (rand() < 0.35) {
        add(date, "expense", between(250, 650, 50), "Transport", pick(["Ride-hailing to Johar Town", "Rickshaw to Anarkali"]));
      }

      if (!weekend && rand() < 0.18)
        add(date, "expense", between(40, 220), "Education", pick(["Photocopies of notes", "Assignment printing", "Lab manual printouts"]));
      if (rand() < 0.04) add(date, "expense", between(300, 900, 50), "Shopping", pick(["Stationery", "Phone cover", "Socks and a cap"]));
      if (rand() < 0.03) add(date, "expense", between(200, 600, 50), "Health", "Pharmacy");
      if (rand() < 0.03) add(date, "expense", between(150, 400, 50), "Other", pick(["Laundry", "Barber", "Gift wrap"]));
      if (rand() < 0.025) add(date, "expense", between(300, 700, 50), "Mobile & Internet", "Extra data bundle");
    }
  }

  out.sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1));
  return out.map((t, i) => ({ ...t, id: `s-${String(i + 1).padStart(4, "0")}` }));
}

export const SAMPLE_STATE: SpendState = Object.freeze({
  version: 1 as const,
  transactions: build(),
  budget: {
    total: 28000,
    categories: { Food: 9000, Transport: 3000, Entertainment: 1500, Shopping: 2000 },
  },
});

export const EMPTY_STATE: SpendState = Object.freeze({
  version: 1 as const,
  transactions: [],
  budget: { total: 24000, categories: {} },
});
