"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { EVENTS, type EventSlug } from "@/config/events";

type Status = "yes" | "maybe" | "no";
type EventState = { status: Status | null; count: number };
type Phase =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "error"; message: string }
  | { kind: "done"; isUpdate: boolean; name: string };

const STATUS_OPTIONS: { value: Status; label: string }[] = [
  { value: "yes", label: "Joyfully yes" },
  { value: "maybe", label: "Maybe" },
  { value: "no", label: "Can’t make it" },
];

const initialEvents = () =>
  Object.fromEntries(EVENTS.map((e) => [e.slug, { status: null, count: 1 }])) as Record<EventSlug, EventState>;

const field =
  "mt-2 block min-h-12 w-full rounded-xl border border-line bg-ivory-2/50 px-4 text-17 text-ink placeholder:text-ink-soft/80 focus:border-kumkum focus:outline-none focus-visible:outline-2 focus-visible:outline-kumkum aria-[invalid=true]:border-error";

function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p id={id} className="mt-2 text-13 font-semibold text-error">
      {msg}
    </p>
  );
}

function Stepper({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
}) {
  const btn =
    "inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-23 text-ink transition-colors hover:border-ink-soft disabled:opacity-40";
  return (
    <div className="flex items-center gap-4" role="group" aria-label={label}>
      <button type="button" className={btn} onClick={() => onChange(Math.max(1, value - 1))} disabled={value <= 1} aria-label="One fewer guest">
        −
      </button>
      <output className="display w-8 text-center text-30 tabular-nums" aria-live="polite">
        {value}
      </output>
      <button type="button" className={btn} onClick={() => onChange(Math.min(20, value + 1))} disabled={value >= 20} aria-label="One more guest">
        +
      </button>
      <span className="text-17 text-ink-soft">{value === 1 ? "guest" : "guests"}, including you</span>
    </div>
  );
}

export function RsvpForm() {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [events, setEvents] = useState(initialEvents);
  const [side, setSide] = useState<"bride" | "groom" | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [values, setValues] = useState({ fullName: "", email: "", phone: "", message: "" });

  const setEvent = (slug: EventSlug, patch: Partial<EventState>) =>
    setEvents((prev) => ({ ...prev, [slug]: { ...prev[slug], ...patch } }));

  async function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const company = (new FormData(ev.currentTarget).get("company") as string) ?? "";

    const local: Record<string, string> = {};
    if (!values.fullName.trim()) local.fullName = "Please enter your name";
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) local.email = "Please enter a valid email";
    if (EVENTS.every((e) => events[e.slug].status === null)) local.events = "Please answer for at least one event";
    setErrors(local);
    if (Object.keys(local).length) {
      const first = formRef.current?.querySelector<HTMLElement>("[aria-invalid='true'], [data-events-error]");
      first?.focus();
      return;
    }

    setPhase({ kind: "sending" });
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...values, side, company, events }),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok: true; isUpdate: boolean }
        | { ok: false; errors: Record<string, string> }
        | null;
      if (res.ok && data && data.ok) {
        setPhase({ kind: "done", isUpdate: data.isUpdate, name: values.fullName.trim().split(/\s+/)[0] });
        return;
      }
      if (data && !data.ok) {
        const mapped: Record<string, string> = {};
        for (const [k, v] of Object.entries(data.errors)) mapped[k.startsWith("events") ? "events" : k] = v;
        setErrors(mapped);
        setPhase({ kind: "error", message: mapped._form ?? "Please check the highlighted fields." });
        return;
      }
      setPhase({ kind: "error", message: "Something went wrong on our side. Please try again in a moment." });
    } catch {
      setPhase({ kind: "error", message: "We couldn’t reach the server. Check your connection and try again." });
    }
  }

  if (phase.kind === "done") {
    const coming = EVENTS.filter((e) => events[e.slug].status === "yes" || events[e.slug].status === "maybe");
    return (
      <div
        role="status"
        tabIndex={-1}
        // the form is much taller than this card — bring the guest to it
        ref={(el) => {
          if (!el) return;
          el.scrollIntoView({ block: "center" });
          el.focus({ preventScroll: true });
        }}
        className="on-paper rounded-[var(--radius-card)] zari-frame bg-ivory p-6 text-ink outline-none sm:p-8"
      >
        <p className="kicker text-kumkum">{phase.isUpdate ? "RSVP updated" : "RSVP received"}</p>
        <h3 className="display mt-2 text-40">Thank you, {phase.name}!</h3>
        <ul className="mt-6 space-y-2 text-17">
          {EVENTS.map((e) => {
            const s = events[e.slug];
            const label = STATUS_OPTIONS.find((o) => o.value === s.status)?.label ?? "No answer";
            return (
              <li key={e.slug}>
                <span className="font-semibold">{e.title}:</span> {label}
                {s.status === "yes" || s.status === "maybe" ? ` · ${s.count} ${s.count === 1 ? "guest" : "guests"}` : ""}
              </li>
            );
          })}
        </ul>
        <p className="mt-6 max-w-[56ch] text-17 text-ink-soft">
          {coming.length
            ? "A confirmation is on its way to your inbox. We can’t wait to celebrate with you."
            : "We’ll miss you, and we’re grateful for your blessings. A confirmation is on its way to your inbox."}
        </p>
        <button
          type="button"
          onClick={() => setPhase({ kind: "idle" })}
          className="mt-8 inline-flex min-h-11 items-center rounded-full border border-line px-6 text-17 text-ink transition-colors hover:border-ink-soft"
        >
          Change my answer
        </button>
      </div>
    );
  }

  const sending = phase.kind === "sending";
  const id = (k: string) => `${uid}-${k}`;

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      aria-describedby={phase.kind === "error" ? id("form-error") : undefined}
      className="on-paper relative rounded-[var(--radius-card)] zari-frame bg-ivory p-6 text-ink sm:p-8"
    >
      {/* honeypot — hidden from people, irresistible to bots */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <fieldset disabled={sending} className="space-y-6">
        <legend className="sr-only">Your RSVP</legend>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor={id("name")} className="text-17 font-semibold">
              Your name
            </label>
            <input
              id={id("name")}
              className={field}
              autoComplete="name"
              value={values.fullName}
              onChange={(e) => setValues((v) => ({ ...v, fullName: e.target.value }))}
              aria-invalid={!!errors.fullName}
              aria-describedby={errors.fullName ? id("name-err") : undefined}
            />
            <FieldError id={id("name-err")} msg={errors.fullName} />
          </div>
          <div>
            <label htmlFor={id("email")} className="text-17 font-semibold">
              Email
            </label>
            <input
              id={id("email")}
              type="email"
              inputMode="email"
              autoComplete="email"
              className={field}
              value={values.email}
              onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
              aria-invalid={!!errors.email}
              aria-describedby={`${id("email-hint")}${errors.email ? ` ${id("email-err")}` : ""}`}
            />
            <p id={id("email-hint")} className="mt-2 text-13 text-ink-soft">
              Use the same email later to change your answer.
            </p>
            <FieldError id={id("email-err")} msg={errors.email} />
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor={id("phone")} className="text-17 font-semibold">
              Phone <span className="font-normal text-ink-soft">(optional)</span>
            </label>
            <input
              id={id("phone")}
              type="tel"
              autoComplete="tel"
              className={field}
              value={values.phone}
              onChange={(e) => setValues((v) => ({ ...v, phone: e.target.value }))}
            />
          </div>
          <fieldset>
            <legend className="text-17 font-semibold">
              You’re here for <span className="font-normal text-ink-soft">(optional)</span>
            </legend>
            <div className="mt-2 flex gap-2">
              {(
                [
                  ["groom", "Groom’s side"],
                  ["bride", "Bride’s side"],
                ] as const
              ).map(([v, label]) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={side === v}
                  onClick={() => setSide(side === v ? null : v)}
                  className="inline-flex min-h-12 flex-1 items-center justify-center whitespace-nowrap rounded-full border border-line px-3 text-17 transition-colors aria-pressed:border-kumkum aria-pressed:bg-kumkum aria-pressed:text-ivory"
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div
          className="space-y-6 border-t border-line pt-6"
          tabIndex={errors.events ? -1 : undefined}
          data-events-error={errors.events ? "" : undefined}
          aria-describedby={errors.events ? id("events-err") : undefined}
        >
          {EVENTS.map((e) => {
            const s = events[e.slug];
            return (
              <fieldset key={e.slug}>
                <legend className="w-full">
                  <span className="display text-30">{e.title}</span>
                  <span className="mt-1 block text-17 text-ink-soft">
                    {e.displayDate} · {e.displayTime}
                  </span>
                </legend>
                <div className="mt-4 flex flex-wrap gap-2">
                  {STATUS_OPTIONS.map((o) => (
                    <label
                      key={o.value}
                      className="inline-flex min-h-12 cursor-pointer items-center rounded-full border border-line px-6 text-17 transition-colors has-[:checked]:border-kumkum has-[:checked]:bg-kumkum has-[:checked]:text-ivory has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-kumkum"
                    >
                      <input
                        type="radio"
                        name={`${uid}-${e.slug}`}
                        value={o.value}
                        checked={s.status === o.value}
                        onChange={() => setEvent(e.slug, { status: o.value })}
                        className="sr-only"
                      />
                      {o.label}
                    </label>
                  ))}
                </div>
                {s.status === "yes" || s.status === "maybe" ? (
                  <div className="mt-4">
                    <Stepper
                      value={s.count}
                      onChange={(n) => setEvent(e.slug, { count: n })}
                      label={`Guests for the ${e.title}`}
                    />
                  </div>
                ) : null}
              </fieldset>
            );
          })}
          <FieldError id={id("events-err")} msg={errors.events} />
        </div>

        <div>
          <label htmlFor={id("msg")} className="text-17 font-semibold">
            A note for the couple <span className="font-normal text-ink-soft">(optional)</span>
          </label>
          <textarea
            id={id("msg")}
            rows={3}
            className={`${field} py-3`}
            value={values.message}
            onChange={(e) => setValues((v) => ({ ...v, message: e.target.value }))}
          />
        </div>

        {phase.kind === "error" ? (
          <p id={id("form-error")} role="alert" className="rounded-xl border border-error/40 bg-ivory-2/50 px-4 py-3 text-17 text-error">
            {phase.message}
          </p>
        ) : null}

        <button
          type="submit"
          className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-kumkum px-8 text-17 font-semibold text-ivory transition-colors hover:bg-kumkum-deep disabled:cursor-wait sm:w-auto"
        >
          {sending ? (
            <>
              <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-ivory/40 border-t-ivory" />
              Sending…
            </>
          ) : (
            "Send my RSVP"
          )}
        </button>
      </fieldset>
    </form>
  );
}
