import nodemailer, { type Transporter } from "nodemailer";
import type { RsvpRow } from "@/db/schema";
import { EVENTS, venueLabel } from "@/config/events";
import { SITE, COUPLE } from "@/config/site";

/**
 * Gmail SMTP: GMAIL_USER + GMAIL_APP_PASSWORD (a 16-character App Password,
 * spaces allowed — they are stripped). Either missing → email is skipped and
 * the RSVP is still saved. Built per call: at most two sends per RSVP.
 */
function getMailer(): { transporter: Transporter; user: string } | null {
  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  if (!user || !pass) return null;
  return {
    transporter: nodemailer.createTransport({ service: "gmail", auth: { user, pass } }),
    user,
  };
}

export type SendResult =
  | { sent: true; skipped: false }
  | { sent: false; skipped: true }
  | { sent: false; skipped: false; error: unknown };

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const STATUS_LABEL = { yes: "Attending", no: "Not attending", maybe: "Maybe" } as const;

function eventLines(row: RsvpRow) {
  return EVENTS.map((e) => {
    const status = row[`${e.slug}Status` as keyof RsvpRow] as keyof typeof STATUS_LABEL | null;
    const count = Number(row[`${e.slug}Count` as keyof RsvpRow]) || 0;
    const answer = status ? STATUS_LABEL[status] : "No answer";
    const guests = status === "yes" || status === "maybe" ? ` · ${count} guest${count === 1 ? "" : "s"}` : "";
    return { event: e, answer, guests, status };
  });
}

// Email palette mirrors the site tokens (light-only; color-scheme meta keeps
// Gmail's auto dark mode from inverting the terracotta band).
const C = {
  ground: "#F7ECD6",
  surface: "#FDF7EA",
  terracotta: "#9E3F22",
  rice: "#FFF9EE",
  leaf: "#2E5B3A",
  ink: "#33221A",
  inkSoft: "#6A5244",
  line: "#E6D3AE",
};

function shell(title: string, body: string): string {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;background:${C.ground};font-family:Georgia,'Times New Roman',serif;color:${C.ink}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.ground}"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${C.surface};border:1px solid ${C.line};border-radius:16px;overflow:hidden">
<tr><td style="background:${C.terracotta};color:${C.rice};padding:32px;text-align:center">
<div style="font-size:13px;letter-spacing:0.12em;text-transform:uppercase">${escapeHtml(SITE.hashtag)}</div>
<div style="font-size:30px;margin-top:8px">${escapeHtml(COUPLE)}</div></td></tr>
<tr><td style="padding:32px;font-size:17px;line-height:1.6">${body}</td></tr>
</table></td></tr></table></body></html>`;
}

export function buildRsvpEmail(row: RsvpRow, { isUpdate }: { isUpdate: boolean }) {
  const lines = eventLines(row);
  const side = row.side === "bride" ? "Bride's side" : row.side === "groom" ? "Groom's side" : "—";
  const subject = `${isUpdate ? "Updated RSVP" : "New RSVP"}: ${row.fullName}`;
  const text = [
    `${row.fullName} <${row.email}>${row.phone ? ` · ${row.phone}` : ""}`,
    `Side: ${side}`,
    ...lines.map((l) => `${l.event.title}: ${l.answer}${l.guests}`),
    row.message ? `\nMessage: ${row.message}` : "",
  ].join("\n");
  const html = shell(
    subject,
    `<p style="margin:0 0 16px"><strong>${escapeHtml(row.fullName)}</strong> ${isUpdate ? "updated their" : "sent an"} RSVP.</p>
<p style="margin:0 0 16px;color:${C.inkSoft}">${escapeHtml(row.email)}${row.phone ? ` · ${escapeHtml(row.phone)}` : ""}<br>${side}</p>
${lines
  .map(
    (l) =>
      `<p style="margin:0 0 8px"><strong>${escapeHtml(l.event.title)}</strong>: ${l.answer}${escapeHtml(l.guests)}</p>`,
  )
  .join("")}
${row.message ? `<p style="margin:16px 0 0;padding:16px;border-left:3px solid ${C.leaf};background:${C.ground}">${escapeHtml(row.message)}</p>` : ""}`,
  );
  return { subject, text, html };
}

export function buildGuestConfirmationEmail(row: RsvpRow) {
  const first = row.fullName.split(/\s+/)[0];
  const lines = eventLines(row);
  const attending = lines.filter((l) => l.status === "yes" || l.status === "maybe");
  const subject = `Thank you for your RSVP — ${COUPLE}`;
  const detail = (l: (typeof lines)[number]) =>
    `${l.event.title} — ${l.event.displayDate}, ${l.event.displayTime} · ${venueLabel(l.event)}, ${l.event.city} · Dress code: ${l.event.dressCode}`;
  const text = [
    `Dear ${first},`,
    "",
    attending.length
      ? "Thank you! We have your RSVP:"
      : "Thank you for letting us know. We will miss you, and we are grateful for your blessings.",
    ...lines.map((l) => `• ${l.event.title}: ${l.answer}${l.guests}`),
    "",
    ...attending.map(detail),
    "",
    `You can change your answer any time on ${SITE.url} using the same email.`,
    "",
    `With love, the ${SITE.groom.family} and ${SITE.bride.family} families`,
  ].join("\n");
  const html = shell(
    subject,
    `<p style="margin:0 0 16px">Dear ${escapeHtml(first)},</p>
<p style="margin:0 0 16px">${
      attending.length
        ? "Thank you! We have your RSVP:"
        : "Thank you for letting us know. We will miss you, and we are grateful for your blessings."
    }</p>
${lines
  .map((l) => `<p style="margin:0 0 8px"><strong>${escapeHtml(l.event.title)}</strong>: ${l.answer}${escapeHtml(l.guests)}</p>`)
  .join("")}
${attending
  .map(
    (l) =>
      `<p style="margin:16px 0 0;color:${C.inkSoft}">${escapeHtml(l.event.displayDate)} · ${escapeHtml(l.event.displayTime)}<br>${escapeHtml(venueLabel(l.event))}, ${escapeHtml(l.event.city)}<br>Dress code: <strong>${escapeHtml(l.event.dressCode)}</strong></p>`,
  )
  .join("")}
<p style="margin:24px 0 0">You can change your answer any time on <a href="${SITE.url}" style="color:${C.leaf}">the invitation</a> using the same email.</p>
<p style="margin:24px 0 0">With love,<br>the ${SITE.groom.family} and ${SITE.bride.family} families</p>`,
  );
  return { subject, text, html };
}

async function send(to: string, cc: string | undefined, msg: { subject: string; text: string; html: string }): Promise<SendResult> {
  const mailer = getMailer();
  if (!mailer) return { sent: false, skipped: true };
  try {
    await mailer.transporter.sendMail({
      from: `${COUPLE} <${mailer.user}>`,
      to,
      cc,
      ...msg,
    });
    return { sent: true, skipped: false };
  } catch (error) {
    return { sent: false, skipped: false, error };
  }
}

export async function sendRsvpNotification(row: RsvpRow, opts: { isUpdate: boolean }): Promise<SendResult> {
  const to = process.env.RSVP_NOTIFY_EMAIL?.trim() || process.env.GMAIL_USER?.trim();
  if (!to) return { sent: false, skipped: true };
  return send(to, process.env.RSVP_NOTIFY_CC?.trim() || undefined, buildRsvpEmail(row, opts));
}

export async function sendGuestConfirmation(row: RsvpRow): Promise<SendResult> {
  return send(row.email, undefined, buildGuestConfirmationEmail(row));
}
