import { site } from "@/config/site";
import { SectionHead } from "@/components/ui/SectionHead";
import { PendingLink } from "@/components/ui/PendingLink";
import { Reveal } from "@/components/ui/Reveal";
import { ContactForm } from "./ContactForm";
import { CopyEmail } from "./CopyEmail";

export function Contact() {
  return (
    <section aria-labelledby="contact" className="mx-auto max-w-[1600px] px-4 pt-32 sm:px-6 lg:px-10">
      <SectionHead
        index="05"
        label="Contact"
        id="contact"
        title={
          <>
            Have an internship, a project or an idea?{" "}
            <span className="font-serif font-normal italic tracking-normal text-cobalt">Let&apos;s talk.</span>
          </>
        }
      />

      <div className="mt-14 grid grid-cols-12 gap-x-4 gap-y-12">
        <Reveal className="col-span-12 lg:col-span-5">
          <p className="label-mono text-ink-3">Email, the fastest way to reach me</p>
          <a
            href={`mailto:${site.contact.email}`}
            className="mt-2 block break-all text-[clamp(1.5rem,3vw,2.5rem)] font-extrabold leading-tight tracking-[-0.03em] underline decoration-cobalt decoration-2 underline-offset-[6px] hover:bg-lime"
          >
            {site.contact.email}
          </a>
          <div className="mt-4">
            <CopyEmail email={site.contact.email} />
          </div>

          <dl className="mt-10 divide-y divide-rule border-y border-ink">
            {site.contact.showPhone && (
              <div className="flex items-center justify-between py-3">
                <dt className="label-mono text-ink-3">Phone</dt>
                <dd>
                  <a href={site.contact.phoneHref} className="font-mono hover:text-cobalt">
                    {site.contact.phone}
                  </a>
                </dd>
              </div>
            )}
            <div className="flex items-center justify-between py-3">
              <dt className="label-mono text-ink-3">Location</dt>
              <dd>
                {site.location.city}, {site.location.country}
              </dd>
            </div>
            {site.socials.map((s) => (
              <div key={s.label} className="flex items-center justify-between gap-4 py-3">
                <dt className="label-mono text-ink-3">{s.label}</dt>
                <dd>
                  {s.href ? <PendingLink href={s.href} label={s.handle} /> : <PendingLink href={null} label={s.label} />}
                </dd>
              </div>
            ))}
          </dl>
          <p className="label-mono mt-4 text-ink-3">Time zone · PKT (UTC+5)</p>
        </Reveal>

        <Reveal delay={0.1} className="col-span-12 lg:col-span-6 lg:col-start-7">
          <ContactForm />
        </Reveal>
      </div>
    </section>
  );
}
