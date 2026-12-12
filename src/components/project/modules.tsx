import type { Project } from "@/data/projects";
import { Block } from "./Block";
import { ButtonLink } from "@/components/ui/Button";
import { EmotionLab } from "./cyber-buddy/EmotionLab";
import { Architecture, PinMap, engineeringNotes } from "./cyber-buddy/Architecture";
import { CppTerminal } from "./CppTerminal";

/**
 * Optional, project-specific interactive section ("E") on a case study page.
 * Add a case here to give a new project its own module.
 */
export function ProjectModule({ project }: { project: Project }) {
  switch (project.slug) {
    case "cyber-buddy":
      return (
        <>
          <Block n="E1" title="System architecture">
            <Architecture />
          </Block>
          <Block n="E2" title="Emotion priority lab">
            <p className="mb-5 max-w-2xl leading-relaxed text-ink-2">
              The heart of the firmware is one small function that decides what the face shows. This is a faithful
              re-creation of its rules, rendered with the same set of expressions.
            </p>
            <EmotionLab />
          </Block>
          <Block n="E3" title="Hardware & engineering notes">
            <div className="grid gap-10 lg:grid-cols-2">
              <PinMap />
              <dl className="divide-y divide-rule border-y border-ink">
                {engineeringNotes.map((n) => (
                  <div key={n.t} className="py-3">
                    <dt className="font-semibold">{n.t}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-ink-2">{n.b}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Block>
        </>
      );

    case "cpp-algorithms":
      return (
        <Block n="E" title="Run it">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <CppTerminal />
            </div>
            <div className="min-w-0 lg:col-span-5">
              <p className="label-mono text-ink-3">Excerpt · case 4: delete by shifting</p>
              <pre className="mt-2 overflow-x-auto border border-ink bg-paper-2 p-4 font-mono text-[12.5px] leading-relaxed">
                <code>{`for (int i = 0; i < size; i++) {
    if (arr[i] == num) { b = i; break; }
}
if (b == -1) {
    cout << "Number not present in the array.";
} else {
    for (int i = b; i < size - 1; i++)
        arr[i] = arr[i + 1];   // shift left
    size--;                    // shrink logical size
}`}</code>
              </pre>
              <h3 className="label-mono mt-6 border-b border-ink pb-2">Looking back</h3>
              <ul className="mt-2 space-y-2 text-sm leading-relaxed text-ink-2">
                <li>
                  Option 7 prints all ten slots of the second array, so unused slots show as <code className="font-mono">-1</code>.
                  Today I&apos;d print only the first <code className="font-mono">count</code> values.
                </li>
                <li>
                  The sort is a simple exchange sort, O(n²): fine for ten numbers, and a good first step before learning
                  faster algorithms.
                </li>
                <li>Repeated search code could become small functions; at the time, the exercise was about loops.</li>
              </ul>
            </div>
          </div>
        </Block>
      );

    case "maison-lune":
      return (
        <>
          <Block n="E1" title="No double-bookings">
            <p className="mb-6 max-w-2xl leading-relaxed text-ink-2">
              Checking availability in code isn&apos;t enough: two customers can both see 10:15 as free and press Confirm
              in the same second. So the final rule lives in the database itself, where it can&apos;t be raced.
            </p>
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-7">
                <p className="label-mono text-ink-3">db/migrations/0001_init.sql · excerpt</p>
                <pre className="mt-2 overflow-x-auto border border-ink bg-paper-2 p-4 font-mono text-[12.5px] leading-relaxed">
                  <code>{`create table bookings (
  ...
  stylist_id  integer not null references stylists(id),
  starts_at   timestamptz not null,
  ends_at     timestamptz not null,
  status      text not null default 'confirmed',

  -- One stylist can't have two active bookings
  -- whose times overlap. Cancelled ones free the slot.
  constraint bookings_no_overlap exclude using gist (
    stylist_id with =,
    tstzrange(starts_at, ends_at) with &&
  ) where (status <> 'cancelled')
);`}</code>
                </pre>
                <p className="mt-3 text-sm leading-relaxed text-ink-2">
                  When an insert breaks this rule, Postgres answers with error <code className="font-mono">23P01</code>. The
                  booking code catches it, tries the next free stylist if the customer chose &ldquo;any stylist&rdquo;, and
                  otherwise tells them the time was just taken.
                </p>
              </div>
              <div className="min-w-0 lg:col-span-5">
                <p className="label-mono text-ink-3">npm run test:booking · real Postgres</p>
                <div className="mt-2 border border-ink bg-ink p-4 font-mono text-[12.5px] leading-relaxed text-paper">
                  {[
                    "slots skip a busy 10:00–10:30",
                    "slots respect 60-minute notice",
                    "London daylight-saving change handled",
                    "found a free slot in the real diary",
                    "5 simultaneous bookings → exactly 1 succeeds",
                    "booked time disappears from availability",
                    "overlapping start rejected",
                    "time outside working hours rejected",
                    "past dates can't be booked",
                    "cancelled slot can be booked again",
                    "deposit is 20%, at least £10",
                    "unpaid booking holds its slot, no email yet",
                    "webhook + return page race → confirmed once",
                    "unpaid hold expires → slot freed",
                    "cancel ≥ 24 h ahead works, inside 24 h refused",
                    "confirmation and cancellation emails recorded",
                    "reminders sent once, never repeated",
                  ].map((t) => (
                    <p key={t}>
                      <span className="text-lime">✓</span> {t}
                    </p>
                  ))}
                  <p className="mt-2 text-paper/60">All 17 checks passed.</p>
                </div>
              </div>
            </div>
          </Block>
          <Block n="E2" title="Payments, applied exactly once">
            <p className="mb-6 max-w-2xl leading-relaxed text-ink-2">
              After a customer pays, two messages arrive: Stripe&apos;s webhook and the customer&apos;s browser
              returning from checkout. Either can come first, and the webhook may be retried. If both confirmed the
              booking, the customer would get two emails, or a refund could be lost.
            </p>
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-7">
                <p className="label-mono text-ink-3">src/lib/data/bookings.ts · excerpt</p>
                <pre className="mt-2 overflow-x-auto border border-ink bg-paper-2 p-4 font-mono text-[12.5px] leading-relaxed">
                  <code>{`// Only one caller can win this update.
const confirmed = await db
  .update(bookings)
  .set({ status: "confirmed", depositStatus: "paid" })
  .where(and(
    eq(bookings.id, bookingId),
    eq(bookings.status, "pending_payment"),
  ))
  .returning({ id: bookings.id });

if (confirmed.length) await notify(bookingId, "confirmation");`}</code>
                </pre>
              </div>
              <ul className="min-w-0 space-y-4 text-sm leading-relaxed text-ink-2 lg:col-span-5">
                <li>
                  <span className="label-mono block text-ink">Held, not lost</span>
                  While the customer pays, the booking keeps its slot under the same no-overlap rule. If they walk away,
                  the hold expires just after Stripe closes the checkout, so a last-second payment still finds its slot.
                </li>
                <li>
                  <span className="label-mono block text-ink">Verified</span>
                  Webhooks are checked against Stripe&apos;s signature on the raw request body. Checkout sessions and
                  refunds use idempotency keys, so a retry never charges or refunds twice.
                </li>
                <li>
                  <span className="label-mono block text-ink">Self-service</span>
                  Each booking has a private 256-bit link. Cancelling 24 hours or more ahead refunds the deposit and
                  emails the customer automatically.
                </li>
              </ul>
            </div>
          </Block>
          <Block n="E3" title="Try it">
            <div className="flex flex-col gap-6 bg-blueprint p-6 text-paper sm:flex-row sm:items-center sm:justify-between sm:p-10">
              <div>
                <p className="label-mono text-lime">Live · real database · demo data</p>
                <p className="mt-2 max-w-xl text-2xl font-bold tracking-tight">
                  Book an appointment and pay the deposit, then log in to the owner dashboard and see it in the diary.
                </p>
                <p className="mt-2 text-sm text-paper/70">
                  Stripe test mode: card <span className="font-mono">4242 4242 4242 4242</span>, any future date and CVC.
                  No real money is taken. The demo owner login is shown on the login page.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <ButtonLink
                  href="https://maison-lune-five.vercel.app/book"
                  external
                  variant="outline"
                  className="border-paper bg-paper text-ink hover:border-lime hover:bg-lime hover:text-ink"
                >
                  Book a slot
                </ButtonLink>
                <ButtonLink
                  href="https://maison-lune-five.vercel.app/admin"
                  external
                  variant="outline"
                  className="border-paper text-paper hover:border-lime hover:bg-lime hover:text-ink"
                >
                  Owner dashboard
                </ButtonLink>
              </div>
            </div>
          </Block>
        </>
      );

    case "noir-athletics":
      return (
        <Block n="E" title="Visual identity">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <p className="label-mono mb-2 text-ink-3">Palette (design tokens)</p>
              <ul className="grid grid-cols-4 border border-ink">
                {[
                  ["Ink", "#050505", "text-paper"],
                  ["Graphite", "#181818", "text-paper"],
                  ["Bone", "#F4F1EA", "text-ink"],
                  ["Gold", "#C9A96B", "text-ink"],
                ].map(([n, hex, fg]) => (
                  <li key={n} className={`aspect-[3/4] border-r border-ink p-2 last:border-r-0 ${fg}`} style={{ background: hex }}>
                    <span className="label-mono block">{n}</span>
                    <span className="font-mono text-[10px] opacity-70">{hex}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="label-mono mb-2 text-ink-3">Type system</p>
              <dl className="divide-y divide-rule border-y border-ink">
                {[
                  ["Display", "Archivo", "Condensed, heavy headlines"],
                  ["Body", "Manrope", "Clean, readable sans"],
                  ["Accent", "Cormorant", "Editorial serif for the brand voice"],
                ].map(([role, font, why]) => (
                  <div key={role} className="grid grid-cols-[6rem_1fr] gap-2 py-3">
                    <dt className="label-mono pt-1 text-ink-3">{role}</dt>
                    <dd>
                      <span className="text-xl font-bold tracking-tight">{font}</span>
                      <span className="block text-sm text-ink-3">{why}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-sm leading-relaxed text-ink-2">
                Every colour, font and easing curve is a token in one <code className="font-mono">@theme</code> block, and all
                content lives in one data file, so the brand can be re-skinned without touching components.
              </p>
            </div>
          </div>
        </Block>
      );

    default:
      if (project.links.demoInternal && project.links.demo) {
        return (
          <Block n="E" title="Try it">
            <div className="flex flex-col gap-6 bg-blueprint p-6 text-paper sm:flex-row sm:items-center sm:justify-between sm:p-10">
              <div>
                <p className="label-mono text-lime">Runs in your browser · no sign-up</p>
                <p className="mt-2 max-w-xl text-2xl font-bold tracking-tight">
                  The full {project.title} app is live on this site, with sample data you can change.
                </p>
              </div>
              <ButtonLink href={project.links.demo} variant="outline" transitionTypes={["nav-forward"]} className="border-paper bg-paper text-ink hover:border-lime hover:bg-lime hover:text-ink">
                Open {project.title}
              </ButtonLink>
            </div>
          </Block>
        );
      }
      return null;
  }
}
