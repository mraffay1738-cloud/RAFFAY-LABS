"use client";

import { useId, useState } from "react";
import { site } from "@/config/site";

type Fields = { name: string; email: string; topic: string; message: string; company: string };
type Errors = Partial<Record<keyof Fields, string>>;

const topics = ["Internship", "Collaboration", "Project question", "Something else"];

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (f.message.trim().length < 10) e.message = "A message of at least 10 characters, please.";
  if (f.message.length > 2000) e.message = "Please keep it under 2000 characters.";
  return e;
}

/**
 * Works with no backend: it opens the visitor's email app with the message
 * filled in. If NEXT_PUBLIC_CONTACT_ENDPOINT is set (e.g. Formspree), it
 * POSTs JSON there instead.
 */
export function ContactForm() {
  const id = useId();
  const [f, setF] = useState<Fields>({ name: "", email: "", topic: topics[0], message: "", company: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "mailto" | "error">("idle");

  const set = (k: keyof Fields) => (ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setF((prev) => ({ ...prev, [k]: ev.target.value }));
    if (errors[k]) setErrors((prev) => ({ ...prev, [k]: undefined }));
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (f.company) return; // honeypot: bots fill hidden fields
    const e = validate(f);
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`${id}-${Object.keys(e)[0]}`)?.focus();
      return;
    }

    const endpoint = site.contact.formEndpoint;
    if (endpoint) {
      setState("sending");
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name: f.name, email: f.email, topic: f.topic, message: f.message }),
        });
        if (!res.ok) throw new Error(String(res.status));
        setState("sent");
        setF({ name: "", email: "", topic: topics[0], message: "", company: "" });
      } catch {
        setState("error");
      }
      return;
    }

    const subject = encodeURIComponent(`[Portfolio] ${f.topic} from ${f.name}`);
    const body = encodeURIComponent(`${f.message}\n\n${f.name}\n${f.email}`);
    window.location.href = `mailto:${site.contact.email}?subject=${subject}&body=${body}`;
    setState("mailto");
  };

  const field =
    "mt-1.5 w-full border border-ink bg-paper px-3 py-3 text-base outline-none transition-shadow placeholder:text-ink-3/70 focus:shadow-hard focus-visible:outline-none aria-invalid:border-signal";

  const err = (k: keyof Fields) =>
    errors[k] ? (
      <p id={`${id}-${k}-err`} className="label-mono mt-1.5 text-signal">
        {errors[k]}
      </p>
    ) : null;

  return (
    <form onSubmit={submit} noValidate className="border border-ink bg-paper p-5 sm:p-7">
      <div className="flex items-center justify-between border-b border-ink pb-3">
        <p className="label-mono">Message form</p>
        <p className="label-mono text-ink-3">All fields required</p>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className="label-mono">
            Name
          </label>
          <input
            id={`${id}-name`}
            name="name"
            autoComplete="name"
            value={f.name}
            onChange={set("name")}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? `${id}-name-err` : undefined}
            className={field}
          />
          {err("name")}
        </div>
        <div>
          <label htmlFor={`${id}-email`} className="label-mono">
            Email
          </label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            value={f.email}
            onChange={set("email")}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? `${id}-email-err` : undefined}
            className={field}
          />
          {err("email")}
        </div>
      </div>

      <fieldset className="mt-5">
        <legend className="label-mono">Topic</legend>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {topics.map((t) => (
            <label
              key={t}
              className="label-mono cursor-pointer border border-ink px-2.5 py-2 transition-colors hover:bg-paper-2 has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-2 has-focus-visible:outline-cobalt"
            >
              <input
                type="radio"
                name="topic"
                value={t}
                checked={f.topic === t}
                onChange={set("topic")}
                className="sr-only"
              />
              {t}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-5">
        <label htmlFor={`${id}-message`} className="label-mono flex justify-between">
          <span>Message</span>
          <span className="text-ink-3">{f.message.length}/2000</span>
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={6}
          value={f.message}
          onChange={set("message")}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? `${id}-message-err` : undefined}
          className={`${field} resize-y`}
        />
        {err("message")}
      </div>

      {/* Honeypot */}
      <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
        <label>
          Company
          <input tabIndex={-1} autoComplete="off" value={f.company} onChange={set("company")} />
        </label>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={state === "sending"}
          className="label-mono border border-cobalt bg-cobalt px-6 py-3.5 text-paper transition-[background-color,translate,box-shadow] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-ink hover:shadow-hard disabled:opacity-60"
        >
          {state === "sending" ? "Sending…" : "Send message →"}
        </button>
        <p role="status" aria-live="polite" className="label-mono text-ink-2">
          {state === "sent" && "Sent. Thank you, I'll reply by email."}
          {state === "mailto" && "Your email app should open with the message ready to send."}
          {state === "error" && (
            <span className="text-signal">
              Couldn&apos;t send. Please email{" "}
              <a className="underline" href={`mailto:${site.contact.email}`}>
                {site.contact.email}
              </a>
              .
            </span>
          )}
        </p>
      </div>
    </form>
  );
}
