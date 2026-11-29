"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { EVENTS, type EventSlug } from "@/config/events";
import { Petals } from "./Petals";

type Status = "yes" | "maybe" | "no";
type EventState = { status: Status | null; adults: number; kids: number };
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

const initialEvents = () =>
  Object.fromEntries(EVENTS.map((e) => [e.slug, { status: null, adults: 1, kids: 0 }])) as Record<EventSlug, EventState>;

function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p id={id} className="rf-error">
      {msg}
    </p>
  );
}

/** "2 adults, 1 kid" */
function partyLabel(adults: number, kids: number) {
  const a = `${adults} ${adults === 1 ? "adult" : "adults"}`;
  return kids ? `${a}, ${kids} ${kids === 1 ? "kid" : "kids"}` : a;
}

/** One counter row: the label on the left, − number + lined up on the right. */
function CountRow({
  label,
  hint,
  icon,
  value,
  onChange,
  min = 0,
  max = 20,
  moreLabel,
  fewerLabel,
}: {
  label: string;
  hint?: string;
  icon?: ReactNode;
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  moreLabel: string;
  fewerLabel: string;
}) {
  return (
    <div className="rf-row" role="group" aria-label={label}>
      <span className="rf-row-label">
        {icon}
        <span>
          {label}
          {hint ? <span className="rf-row-hint">{hint}</span> : null}
        </span>
      </span>
      <span className="rf-row-step">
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
      </span>
    </div>
  );
}

export function RsvpForm() {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [events, setEvents] = useState(initialEvents);
  const [food, setFood] = useState({ veg: 0, nonveg: 0, touched: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [values, setValues] = useState({ fullName: "", email: "", phone: "", message: "" });

  const coming = EVENTS.filter((e) => events[e.slug].status === "yes" || events[e.slug].status === "maybe");
  // food is asked for the reception only
  const reception = events.reception;
  const atReception = reception.status === "yes" || reception.status === "maybe";
  // until they set it themselves, assume everyone coming to the reception is vegetarian
  const plates = food.touched ? food : { veg: reception.adults + reception.kids, nonveg: 0, touched: false };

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
          company,
          events: Object.fromEntries(EVENTS.map((e) => [e.slug, { status: events[e.slug].status, adults: events[e.slug].adults, kids: events[e.slug].kids }])),
          food: atReception ? { veg: plates.veg, nonveg: plates.nonveg } : { veg: 0, nonveg: 0 },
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
                {s.status === "yes" || s.status === "maybe" ? ` · ${partyLabel(s.adults, s.kids)}` : ""}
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
                  <div className="rf-rows">
                    <CountRow
                      label="Adults"
                      hint="including you"
                      value={s.adults}
                      min={1}
                      onChange={(n) => setEvent(e.slug, { adults: n })}
                      moreLabel={`One more adult for the ${e.title}`}
                      fewerLabel={`One fewer adult for the ${e.title}`}
                    />
                    <CountRow
                      label="Kids"
                      value={s.kids}
                      onChange={(n) => setEvent(e.slug, { kids: n })}
                      moreLabel={`One more kid for the ${e.title}`}
                      fewerLabel={`One fewer kid for the ${e.title}`}
                    />
                  </div>
                ) : null}
                {e.slug === "reception" && atReception ? (
                  <fieldset className="rf-food">
                    <legend className="rf-label">Food preference</legend>
                    <div className="rf-rows">
                      <CountRow
                        label="Vegetarian"
                        icon={<i className="rf-mark rf-mark-veg" aria-hidden />}
                        value={plates.veg}
                        max={50}
                        onChange={(n) => setPlates({ veg: n })}
                        moreLabel="One more vegetarian"
                        fewerLabel="One fewer vegetarian"
                      />
                      <CountRow
                        label="Non-vegetarian"
                        icon={<i className="rf-mark rf-mark-nonveg" aria-hidden />}
                        value={plates.nonveg}
                        max={50}
                        onChange={(n) => setPlates({ nonveg: n })}
                        moreLabel="One more non-vegetarian"
                        fewerLabel="One fewer non-vegetarian"
                      />
                    </div>
                  </fieldset>
                ) : null}
              </fieldset>
            );
          })}
          <FieldError id={id("events-err")} msg={errors.events} />
        </div>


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
      </fieldset>
    </form>
  );
}
