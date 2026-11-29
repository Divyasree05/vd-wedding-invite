import nodemailer, { type Transporter } from "nodemailer";
import type { RsvpRow } from "@/db/schema";
import { EVENTS, MUHURTHAM_ISO, mapsUrl, venueLabel, type WeddingEvent } from "@/config/events";
import { SITE, COUPLE } from "@/config/site";
import { buildGoogleCalendarUrl } from "@/lib/calendar";
import type { Totals } from "@/lib/rsvp/totals";
import { partyOf, partyText } from "@/lib/rsvp/totals";

/* ------------------------------------------------------------------------------------------
 * Sending. Gmail SMTP: GMAIL_USER + GMAIL_APP_PASSWORD (a 16-character App Password; spaces
 * are stripped). Either missing → the email is skipped and the RSVP is still saved.
 * ---------------------------------------------------------------------------------------- */

export interface Mailer {
  transporter: Transporter;
  user: string;
}

function credentials(): { user: string; pass: string } | null {
  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  return user && pass ? { user, pass } : null;
}

function getMailer(): Mailer | null {
  const c = credentials();
  if (!c) return null;
  return { transporter: nodemailer.createTransport({ service: "gmail", auth: c }), user: c.user };
}

/** One pooled connection set for the reminder run (many emails in a row). */
export function getPooledMailer(): Mailer | null {
  const c = credentials();
  if (!c) return null;
  return {
    transporter: nodemailer.createTransport({ service: "gmail", auth: c, pool: true, maxConnections: 3, maxMessages: 100 }),
    user: c.user,
  };
}

export type SendResult =
  | { sent: true; skipped: false }
  | { sent: false; skipped: true }
  | { sent: false; skipped: false; error: unknown };

/* ------------------------------------------------------------------------------------------
 * Look: the site's painted page — warm paper, terracotta names, gold hairlines, the floral
 * arch with swinging bells as an animated header, and arch-topped event pictures.
 * Images live under /public/email and are linked absolutely (email can't embed the site).
 * ---------------------------------------------------------------------------------------- */

const C = {
  paper: "#FFF0E1",
  ivory: "#FEF6EA",
  terracotta: "#AB5626",
  deep: "#5F250F",
  gold: "#C4924A",
  goldSoft: "#EBD7AE",
  ink: "#3B2015",
  inkSoft: "#7A5442",
  yes: "#3D6B3F",
  maybe: "#A0711F",
  no: "#8A3A3A",
};
const SERIF = "'Crimson Pro',Georgia,'Times New Roman',serif";
const DISPLAY = "'Gilda Display',Georgia,'Times New Roman',serif";

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const site = () => SITE.url.replace(/\/$/, "");
const img = (name: string) => `${site()}/email/${name}`;

const STATUS_LABEL = { yes: "Joyfully attending", no: "Can't make it", maybe: "Maybe" } as const;
type Status = keyof typeof STATUS_LABEL;

function answers(row: RsvpRow) {
  return EVENTS.map((e) => {
    const status = row[`${e.slug}Status` as keyof RsvpRow] as Status | null;
    const party = partyOf(row, e.slug);
    const count = party.total;
    const answer = status ? STATUS_LABEL[status] : "No answer";
    const guests = status === "yes" || status === "maybe" ? partyText(party) : "";
    return { event: e, status, count, answer, guests };
  });
}
type Answer = ReturnType<typeof answers>[number];

const firstName = (row: RsvpRow) => row.fullName.trim().split(/\s+/)[0] || row.fullName;

function foodLine(row: RsvpRow): string {
  const parts = [];
  if (row.vegCount) parts.push(`${row.vegCount} vegetarian`);
  if (row.nonvegCount) parts.push(`${row.nonvegCount} non-vegetarian`);
  return parts.join(" · ");
}

function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px auto 0"><tr><td style="border-radius:999px;background:${C.terracotta}">
<a href="${escapeHtml(href)}" target="_blank" style="display:inline-block;padding:12px 26px;font-family:${SERIF};font-size:16px;line-height:1;color:#FFF6EC;text-decoration:none;border-radius:999px">${escapeHtml(label)}</a></td></tr></table>`;
}

const link = (href: string, label: string) =>
  `<a href="${escapeHtml(href)}" target="_blank" style="color:${C.terracotta};text-decoration:underline">${escapeHtml(label)}</a>`;

interface ShellOpts {
  title: string;
  preheader: string;
  /** the one picture (or ornament) at the top — the only graphic in the email. `fades`:
   *  the picture dissolves into the page, so the heading starts right inside the fade */
  image?: { src: string; alt: string; width: number; fades?: boolean };
  heading: string;
  body: string;
  /** a short closing line; omitted for the family's notifications */
  signoff?: boolean;
}

/** A calm, single-column page: one picture, a heading, a few lines, a soft sign-off. */
function shell(o: ShellOpts): string {
  const image = o.image
    ? `<tr><td align="center" style="padding:0;line-height:0"><img src="${escapeHtml(o.image.src)}" width="${o.image.width}" alt="${escapeHtml(o.image.alt)}" style="display:block;width:100%;max-width:${o.image.width}px;height:auto;border:0;margin:0 auto"></td></tr>`
    : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only">
<title>${escapeHtml(o.title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Crimson+Pro:ital,wght@0,400;0,600;1,400&family=Gilda+Display&display=swap" rel="stylesheet">
<style>:root{color-scheme:light only}body{margin:0;padding:0}@media (max-width:620px){.px{padding-left:22px!important;padding-right:22px!important}}</style>
</head>
<body style="margin:0;padding:0;background:${C.paper};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml(o.preheader)}&#8203;&#8203;&#8203;&#8203;&#8203;&#8203;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.paper}"><tr><td align="center" style="padding:0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${C.paper};font-family:${SERIF};color:${C.ink}">
${image}
<tr><td class="px" style="padding:${o.image?.fades ? 0 : 30}px 44px 0;text-align:center"><div style="font-family:${DISPLAY};font-size:34px;line-height:1.15;color:${C.terracotta}">${escapeHtml(o.heading)}</div></td></tr>
<tr><td class="px" style="padding:16px 44px 8px;font-size:18px;line-height:1.6;color:${C.ink}">${o.body}</td></tr>
${
  o.signoff
    ? `<tr><td align="center" style="padding:22px 24px 44px;font-size:17px;line-height:1.5;color:${C.inkSoft}">With love,<br><span style="font-family:${DISPLAY};font-size:21px;color:${C.terracotta}">${escapeHtml(SITE.bride.short)} &amp; ${escapeHtml(SITE.groom.short)}</span></td></tr>`
    : `<tr><td style="padding:0 0 36px"></td></tr>`
}
</table></td></tr></table></body></html>`;
}

const shortDate = (e: WeddingEvent) => e.displayDate.replace(/^(\w+), (\d+) (\w+) \d{4}$/, (_, d, n, m) => `${d.slice(0, 3)} ${n} ${m.slice(0, 3)}`);

/** One line per event: what they said, then when and what to wear (and a calendar link). */
function scheduleRows(list: Answer[], { calendar }: { calendar: boolean }): string {
  const color = (s: Status | null) => (s === "yes" ? C.yes : s === "maybe" ? C.maybe : C.no);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 4px;border-top:1px solid ${C.goldSoft}">
${list
  .map((a) => {
    const going = a.status === "yes" || a.status === "maybe";
    const when = `${shortDate(a.event)} · ${a.event.displayTime}${a.event.slug === "muhurtham" ? " (Muhurtham 11:33 AM)" : ""}`;
    return `<tr><td style="padding:12px 0;border-bottom:1px solid ${C.goldSoft}">
<div style="font-size:18px"><strong style="color:${C.deep}">${escapeHtml(a.event.title)}</strong> <span style="color:${color(a.status)}">· ${escapeHtml(a.answer)}${a.guests ? ` · ${escapeHtml(a.guests)}` : ""}</span></div>
${going ? `<div style="font-size:16px;color:${C.inkSoft};margin-top:2px">${escapeHtml(when)} · ${escapeHtml(a.event.dressCode)}${calendar ? ` · ${link(buildGoogleCalendarUrl(a.event), "Add to calendar")}` : ""}</div>` : ""}
</td></tr>`;
  })
  .join("")}
</table>`;
}

/** The venue once (both events share it), with directions. */
function venueLine(list: Answer[]): string {
  const e = list.find((a) => a.status === "yes" || a.status === "maybe")?.event;
  if (!e) return "";
  const maps = mapsUrl(e);
  return `<p style="margin:14px 0 0;font-size:16px;color:${C.inkSoft};text-align:center">${escapeHtml(venueLabel(e))}, ${escapeHtml(e.city)}${maps ? ` · ${link(maps, "Directions")}` : ""}</p>`;
}

const p = (html: string, extra = "") => `<p style="margin:0 0 14px;${extra}">${html}</p>`;
const small = (html: string) => `<p style="margin:18px 0 0;font-size:15px;color:${C.inkSoft};text-align:center">${html}</p>`;

/* ------------------------------------------------------------------------------------------
 * 1. The guest's thank-you: one picture, "received", what they said, the venue.
 * ---------------------------------------------------------------------------------------- */

export function buildGuestConfirmationEmail(row: RsvpRow) {
  const first = firstName(row);
  const list = answers(row).filter((a) => a.status);
  const coming = list.some((a) => a.status === "yes" || a.status === "maybe");
  const subject = `RSVP received · ${COUPLE}`;
  const lead = coming ? "Your RSVP is received. We can't wait to celebrate with you!" : "Your RSVP is received. We'll miss you, and thank you for your blessings.";

  const text = [
    `Thank you, ${first}!`,
    "",
    lead,
    "",
    ...list.map(
      (a) =>
        `${a.event.title}: ${a.answer}${a.guests ? ` · ${a.guests}` : ""}${a.status === "yes" || a.status === "maybe" ? `\n  ${a.event.displayDate}, ${a.event.displayTime} · ${a.event.dressCode}` : ""}`,
    ),
    coming ? `\n${venueLabel(list[0].event)}, ${list[0].event.city}${mapsUrl(list[0].event) ? ` · ${mapsUrl(list[0].event)}` : ""}` : "",
    "",
    `Plans change? Reply again on ${site()} with the same email.`,
    "",
    `With love, ${SITE.bride.short} & ${SITE.groom.short}`,
  ].join("\n");

  const body = `${p(escapeHtml(lead), "text-align:center")}
${scheduleRows(list, { calendar: true })}
${venueLine(list)}
${small(`Plans change? Just reply again on ${link(`${site()}/#rsvp`, "the invitation")}.`)}`;

  const html = shell({
    title: subject,
    preheader: lead,
    image: { src: img("temple.jpg"), alt: "The temple at sunrise, with the couple walking towards it", width: 600, fades: true },
    heading: `Thank you, ${first}!`,
    body,
    signoff: true,
  });
  return { subject, text, html };
}

/* ------------------------------------------------------------------------------------------
 * 2. The family's "someone replied" email: who, what, totals, and the guest-list key.
 * ---------------------------------------------------------------------------------------- */

export function buildRsvpEmail(row: RsvpRow, { isUpdate, totals }: { isUpdate: boolean; totals?: Totals }) {
  const list = answers(row);
  const people = list.reduce((n, a) => Math.max(n, a.status === "yes" ? a.count : 0), 0);
  const side = row.side === "bride" ? "Bride's side" : row.side === "groom" ? "Groom's side" : "";
  const subject = `${isUpdate ? "Updated RSVP" : "New RSVP"}: ${row.fullName}${people ? ` · ${people} coming` : ""}`;
  const food = foodLine(row);
  const password = process.env.ADMIN_TOKEN?.trim();
  const contact = [row.email, row.phone, side].filter(Boolean).join(" · ");

  const text = [
    `${row.fullName} ${isUpdate ? "updated their" : "sent an"} RSVP.`,
    contact,
    ...list.map((a) => `${a.event.title}: ${a.answer}${a.guests ? ` · ${a.guests}` : ""}`),
    food ? `Reception food preference: ${food}` : "",
    row.message ? `\nMessage: ${row.message}` : "",
    totals
      ? `\nSo far (${totals.replies} ${totals.replies === 1 ? "reply" : "replies"}): ${totals.events
          .map((t) => `${t.title} ${t.coming} coming (${partyText({ adults: t.comingAdults, kids: t.comingKids })})${t.maybe ? ` + ${t.maybe} maybe` : ""}`)
          .join(" · ")} · Reception food: ${totals.veg} veg / ${totals.nonveg} non-veg`
      : "",
    password ? `\nGuest list: ${site()}/guests (password: ${password})` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const color = (s: Status | null) => (s === "yes" ? C.yes : s === "maybe" ? C.maybe : s === "no" ? C.no : C.inkSoft);
  const answersHtml = list
    .map(
      (a) =>
        `<div style="font-size:17px;margin:4px 0">${escapeHtml(a.event.title)}: <strong style="color:${color(a.status)}">${escapeHtml(a.answer)}</strong>${a.guests ? ` · ${escapeHtml(a.guests)}` : ""}</div>`,
    )
    .join("");

  const totalsHtml = totals
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:22px;background:${C.ivory};border:1px solid ${C.goldSoft};border-radius:14px"><tr><td style="padding:14px 18px;font-size:16px;line-height:1.7;color:${C.ink}">
<div style="font-size:13px;letter-spacing:0.2em;text-transform:uppercase;color:${C.inkSoft}">So far · ${totals.replies} ${totals.replies === 1 ? "reply" : "replies"}</div>
${totals.events.map((t) => `<div>${escapeHtml(t.title)}: <strong>${t.coming}</strong> coming <span style="color:${C.inkSoft}">(${partyText({ adults: t.comingAdults, kids: t.comingKids })})</span>${t.maybe ? `, ${t.maybe} maybe` : ""}</div>`).join("")}
<div>Reception food: <strong>${totals.veg}</strong> veg · <strong>${totals.nonveg}</strong> non-veg</div>
</td></tr></table>`
    : "";

  const access = password
    ? `<div style="margin-top:24px;text-align:center">${button(`${site()}/guests`, "Open the guest list")}
<div style="margin-top:8px;font-size:15px;color:${C.inkSoft}">Password: <span style="font-family:Menlo,Consolas,monospace;color:${C.deep}">${escapeHtml(password)}</span></div></div>`
    : "";

  const body = `<div style="text-align:center;font-size:16px;color:${C.inkSoft}">${escapeHtml(contact)}</div>
<div style="margin-top:16px">${answersHtml}</div>
${food ? `<div style="font-size:17px;margin:4px 0">Reception food preference: ${escapeHtml(food)}</div>` : ""}
${row.message ? `<div style="margin-top:14px;padding:12px 16px;border-left:3px solid ${C.gold};background:${C.ivory};font-style:italic">&ldquo;${escapeHtml(row.message)}&rdquo;</div>` : ""}
${totalsHtml}
${access}`;

  const html = shell({
    title: subject,
    preheader: `${row.fullName}: ${list.map((a) => `${a.event.title} ${a.answer.toLowerCase()}`).join(", ")}`,
    image: { src: img("top-design.png"), alt: "", width: 300 },
    heading: `${isUpdate ? "Updated" : "New"} RSVP: ${row.fullName}`,
    body,
  });
  return { subject, text, html };
}

/* ------------------------------------------------------------------------------------------
 * 3. The one reminder: "the wedding month is here" (1 February), with their own schedule.
 * ---------------------------------------------------------------------------------------- */

/** Calendar days left in Dallas (UTC-6 in February): on 1 Feb that's 11. */
export function daysToGo(now = new Date()): number {
  const day = (ms: number) => Math.floor((ms - 6 * 3_600_000) / 86_400_000);
  return Math.max(0, day(new Date(MUHURTHAM_ISO).getTime()) - day(now.getTime()));
}

export function buildReminderEmail(row: RsvpRow, now = new Date()) {
  const first = firstName(row);
  const coming = answers(row).filter((a) => a.status === "yes" || a.status === "maybe");
  const days = daysToGo(now);
  const subject = `The wedding month is here! · ${COUPLE}`;
  const lead = `Dear ${first}, just ${days} days to go. Here's your schedule:`;

  const text = [
    "The wedding month is here!",
    "",
    lead,
    "",
    ...coming.map((a) => `${a.event.title} · ${a.guests}\n  ${a.event.displayDate}, ${a.event.displayTime} · ${a.event.dressCode}`),
    coming[0] ? `\n${venueLabel(coming[0].event)}, ${coming[0].event.city}${mapsUrl(coming[0].event) ? ` · ${mapsUrl(coming[0].event)}` : ""}` : "",
    "",
    `Plans changed? Update your reply on ${site()} with the same email.`,
    "",
    `With love, ${SITE.bride.short} & ${SITE.groom.short}`,
  ].join("\n");

  const body = `${p(escapeHtml(lead), "text-align:center")}
${scheduleRows(coming, { calendar: true })}
${venueLine(coming)}
${small(`Plans changed? Update your reply on ${link(`${site()}/#rsvp`, "the invitation")}.`)}`;

  const html = shell({
    title: subject,
    preheader: `${days} days to go: your schedule and directions.`,
    image: { src: img("elephant.jpg"), alt: "A decorated elephant holding a lotus by a temple pond", width: 600, fades: true },
    heading: "The wedding month is here!",
    body,
    signoff: true,
  });
  return { subject, text, html };
}

/* ------------------------------------------------------------------------------------------
 * Senders
 * ---------------------------------------------------------------------------------------- */

async function send(
  to: string,
  cc: string | undefined,
  msg: { subject: string; text: string; html: string },
  mailer: Mailer | null = getMailer(),
): Promise<SendResult> {
  if (!mailer) return { sent: false, skipped: true };
  try {
    await mailer.transporter.sendMail({ from: `${COUPLE} <${mailer.user}>`, to, cc, ...msg });
    return { sent: true, skipped: false };
  } catch (error) {
    return { sent: false, skipped: false, error };
  }
}

export async function sendRsvpNotification(
  row: RsvpRow,
  opts: { isUpdate: boolean; totals?: Totals },
): Promise<SendResult> {
  const to = process.env.RSVP_NOTIFY_EMAIL?.trim() || process.env.GMAIL_USER?.trim();
  if (!to) return { sent: false, skipped: true };
  return send(to, process.env.RSVP_NOTIFY_CC?.trim() || undefined, buildRsvpEmail(row, opts));
}

export async function sendGuestConfirmation(row: RsvpRow): Promise<SendResult> {
  return send(row.email, undefined, buildGuestConfirmationEmail(row));
}

export async function sendReminderEmail(row: RsvpRow, mailer: Mailer, now = new Date()): Promise<SendResult> {
  return send(row.email, undefined, buildReminderEmail(row, now), mailer);
}
