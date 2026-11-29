"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { EVENTS, type EventSlug } from "@/config/events";
import { SITE } from "@/config/site";
import { Petals } from "./Petals";

type Status = "yes" | "maybe" | "no";
type EventState = { status: Status | null; count: number };
type Side = "bride" | "groom";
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

/** A small, warm reaction under each answer. */
const REACTION: Record<EventSlug, Record<Status, string>> = {
  muhurtham: {
    yes: "Wonderful! We’ll save you a seat by the mandapam.",
    maybe: "No pressure, we’ll keep a laddu aside for you.",
    no: "We’ll miss you! Your blessings mean the world.",
  },
  reception: {
    yes: "Yay! Get your dancing shoes ready.",
    maybe: "We hope the evening works out for you!",
    no: "We’ll miss you on the dance floor!",
  },
};

const SIDES: { value: Side; title: string; sub: string; img: string }[] = [
  { value: "bride", title: "Bride’s side", sub: `${SITE.bride.short}’s family & friends`, img: "/art/side-bride.webp" },
  { value: "groom", title: "Groom’s side", sub: `${SITE.groom.short}’s family & friends`, img: "/art/side-groom.webp" },
];

const initialEvents = () =>
  Object.fromEntries(EVENTS.map((e) => [e.slug, { status: null, count: 1 }])) as Record<EventSlug, EventState>;

function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p id={id} className="rf-error">
      {msg}
    </p>
  );
}

function Stepper({
  value,
  onChange,
  label,
  min = 1,
  max = 20,
  unit,
  moreLabel = "One more guest",
  fewerLabel = "One fewer guest",
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
  min?: number;
  max?: number;
  unit: ReactNode;
  moreLabel?: string;
  fewerLabel?: string;
}) {
  return (
    <div className="rf-stepper" role="group" aria-label={label}>
      <button type="button" className="rf-step" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={fewerLabel}>
        −
      </button>
      {/* re-keyed so the number pops each time it changes */}
      <output key={value} className="rf-count" aria-live="polite">
        {value}
      </output>
      <button type="button" className="rf-step" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={moreLabel}>
        +
      </button>
      <span className="rf-unit">{unit}</span>
    </div>
  );
}

export function RsvpForm() {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [events, setEvents] = useState(initialEvents);
  const [side, setSide] = useState<Side | null>(null);
  const [food, setFood] = useState({ veg: 0, nonveg: 0, touched: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [values, setValues] = useState({ fullName: "", email: "", phone: "", message: "" });

  const coming = EVENTS.filter((e) => events[e.slug].status === "yes" || events[e.slug].status === "maybe");
  const declinedAll = EVENTS.every((e) => events[e.slug].status === "no");
  const headcount = coming.length ? coming.reduce((n, e) => Math.max(n, events[e.slug].count), 0) : 1;
  // until they set plates themselves, assume everyone coming is vegetarian
  const plates = food.touched ? food : { veg: headcount, nonveg: 0, touched: false };

  const setEvent = (slug: EventSlug, patch: Partial<EventState>) =>
    setEvents((prev) => ({ ...prev, [slug]: { ...prev[slug], ...patch } }));
  const setPlates = (patch: Partial<{ veg: number; nonveg: number }>) =>
    setFood({ veg: plates.veg, nonveg: plates.nonveg, ...patch, touched: true });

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
        body: JSON.stringify({
          ...values,
          side,
          company,
          events,
          food: coming.length ? { veg: plates.veg, nonveg: plates.nonveg } : { veg: 0, nonveg: 0 },
        }),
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
    return (
      <div
        role="status"
        tabIndex={-1}
        // the form is much taller than this card — bring the guest to it
        ref={(el) => {
          if (!el) return;
          el.focus({ preventScroll: true });
          // smooth-scroll the thank-you into view once the page has settled at its new
          // (shorter) height — through Lenis when it's running
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              const handled = !window.dispatchEvent(new CustomEvent("app:scrollto", { detail: { el }, cancelable: true }));
              if (!handled) el.scrollIntoView?.({ block: "center", behavior: "smooth" });
            }),
          );
        }}
        className="rf-done"
      >
        <Petals play count={28} seed={5} />
        <div className="rf-done-couple" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/side-bride.webp" alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/side-groom.webp" alt="" />
        </div>
        <p className="rf-kicker">{phase.isUpdate ? "RSVP updated" : "RSVP received"}</p>
        <h3 className="rf-done-title">Thank you, {phase.name}!</h3>
        <ul className="rf-done-list">
          {EVENTS.map((e) => {
            const s = events[e.slug];
            const label = STATUS_OPTIONS.find((o) => o.value === s.status)?.label ?? "No answer";
            return (
              <li key={e.slug}>
                <span className="rf-done-ev">{e.title}:</span> {label}
                {s.status === "yes" || s.status === "maybe" ? ` · ${s.count} ${s.count === 1 ? "guest" : "guests"}` : ""}
              </li>
            );
          })}
        </ul>
        <p className="rf-done-note">
          {coming.length
            ? "See you at the mandapam! A confirmation with the dates, dress codes and directions is on its way to your inbox."
            : "We’ll miss you, and we’re grateful for your blessings. A confirmation is on its way to your inbox."}
        </p>
        <button type="button" onClick={() => setPhase({ kind: "idle" })} className="rf-btn rf-btn-ghost">
          Change my answer
        </button>
      </div>
    );
  }

  const sending = phase.kind === "sending";
  const id = (k: string) => `${uid}-${k}`;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate aria-describedby={phase.kind === "error" ? id("form-error") : undefined} className="rf">
      {/* honeypot — hidden from people, irresistible to bots */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <fieldset disabled={sending} className="rf-body">
        <legend className="sr-only">Your RSVP</legend>

        <div className="rf-field">
          <label htmlFor={id("name")} className="rf-label">
            Your name
          </label>
          <input
            id={id("name")}
            className="rf-input"
            autoComplete="name"
            placeholder="e.g. Ravi Kumar"
            value={values.fullName}
            onChange={(e) => setValues((v) => ({ ...v, fullName: e.target.value }))}
            aria-invalid={!!errors.fullName}
            aria-describedby={errors.fullName ? id("name-err") : undefined}
          />
          <FieldError id={id("name-err")} msg={errors.fullName} />
        </div>

        <div className="rf-field">
          <label htmlFor={id("email")} className="rf-label">
            Email
          </label>
          <input
            id={id("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            className="rf-input"
            placeholder="you@example.com"
            value={values.email}
            onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
            aria-invalid={!!errors.email}
            aria-describedby={`${id("email-hint")}${errors.email ? ` ${id("email-err")}` : ""}`}
          />
          <p id={id("email-hint")} className="rf-hint">
            We’ll send your confirmation here. Use the same email later to change your answer.
          </p>
          <FieldError id={id("email-err")} msg={errors.email} />
        </div>

        <div className="rf-field">
          <label htmlFor={id("phone")} className="rf-label">
            Phone <span className="rf-opt">(optional)</span>
          </label>
          <input
            id={id("phone")}
            type="tel"
            autoComplete="tel"
            className="rf-input"
            value={values.phone}
            onChange={(e) => setValues((v) => ({ ...v, phone: e.target.value }))}
          />
        </div>

        <fieldset className="rf-field">
          <legend className="rf-label">
            You’re celebrating with <span className="rf-opt">(optional)</span>
          </legend>
          <div className="rf-sides">
            {SIDES.map((s) => (
              <button key={s.value} type="button" aria-pressed={side === s.value} onClick={() => setSide(side === s.value ? null : s.value)} className="rf-side">
                <span className="rf-side-art" aria-hidden>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.img} alt="" />
                </span>
                <span className="rf-side-title">{s.title}</span>
                <span className="rf-side-sub">{s.sub}</span>
                <span className="rf-side-tick" aria-hidden>
                  ✓
                </span>
              </button>
            ))}
          </div>
        </fieldset>

        <div
          className="rf-events"
          tabIndex={errors.events ? -1 : undefined}
          data-events-error={errors.events ? "" : undefined}
          aria-describedby={errors.events ? id("events-err") : undefined}
        >
          {EVENTS.map((e) => {
            const s = events[e.slug];
            return (
              <fieldset key={e.slug} className="rf-event">
                <legend className="rf-event-head">
                  <span className="rf-event-te" lang="te">
                    {e.teluguTitle}
                  </span>
                  <span className="rf-event-title">{e.title}</span>
                  <span className="rf-event-when">
                    {e.displayDate} · {e.displayTime}
                  </span>
                </legend>
                <div className="rf-choices">
                  {STATUS_OPTIONS.map((o) => (
                    <label key={o.value} className={`rf-choice rf-choice-${o.value}`}>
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
                {s.status ? (
                  <p key={s.status} className={`rf-react rf-react-${s.status}`} aria-live="polite">
                    {REACTION[e.slug][s.status]}
                  </p>
                ) : null}
                {s.status === "yes" || s.status === "maybe" ? (
                  <Stepper
                    value={s.count}
                    onChange={(n) => setEvent(e.slug, { count: n })}
                    label={`Guests for the ${e.title}`}
                    unit={`${s.count === 1 ? "guest" : "guests"}, including you`}
                  />
                ) : null}
              </fieldset>
            );
          })}
          <FieldError id={id("events-err")} msg={errors.events} />
        </div>

        {/* shown from the start; hidden only once they've said no to everything */}
        {!declinedAll ? (
          <fieldset className="rf-food">
            <legend className="rf-label">Veg or non-veg?</legend>
            <div className="rf-food-rows">
              <Stepper
                value={plates.veg}
                onChange={(n) => setPlates({ veg: n })}
                label="Vegetarian plates"
                min={0}
                max={50}
                moreLabel="One more vegetarian plate"
                fewerLabel="One fewer vegetarian plate"
                unit={
                  <>
                    <i className="rf-mark rf-mark-veg" aria-hidden /> Vegetarian
                  </>
                }
              />
              <Stepper
                value={plates.nonveg}
                onChange={(n) => setPlates({ nonveg: n })}
                label="Non-vegetarian plates"
                min={0}
                max={50}
                moreLabel="One more non-vegetarian plate"
                fewerLabel="One fewer non-vegetarian plate"
                unit={
                  <>
                    <i className="rf-mark rf-mark-nonveg" aria-hidden /> Non-vegetarian
                  </>
                }
              />
            </div>
          </fieldset>
        ) : null}

        <div className="rf-field">
          <label htmlFor={id("msg")} className="rf-label">
            A note for the couple <span className="rf-opt">(optional)</span>
          </label>
          <textarea
            id={id("msg")}
            rows={3}
            className="rf-input rf-textarea"
            placeholder="Your wishes, a memory, a blessing…"
            value={values.message}
            onChange={(e) => setValues((v) => ({ ...v, message: e.target.value }))}
          />
        </div>

        {phase.kind === "error" ? (
          <p id={id("form-error")} role="alert" className="rf-alert">
            {phase.message}
          </p>
        ) : null}

        <button type="submit" className="rf-btn rf-submit">
          {sending ? (
            <>
              <span aria-hidden className="rf-spin" />
              Sending…
            </>
          ) : (
            "Send my RSVP"
          )}
        </button>
        <p className="rf-deadline">Kindly reply by {SITE.rsvpBy.display}</p>
      </fieldset>
    </form>
  );
}
