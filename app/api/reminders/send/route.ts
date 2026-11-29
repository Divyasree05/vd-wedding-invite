import { listRsvps, markReminderSent } from "@/lib/rsvp/repository";
import { getDb } from "@/db/client";
import { isAuthorizedAdminRequest, isAuthorizedCronRequest } from "@/lib/rsvp/adminAuth";
import { getPooledMailer, sendReminderEmail } from "@/lib/email";
import { isComing } from "@/lib/rsvp/totals";

export const runtime = "nodejs";
// a few hundred guests at a gentle pace stays well inside this
export const maxDuration = 300;

const BATCH_SIZE = 3;

/**
 * The one reminder ("the wedding month is here"), to every guest who said yes or maybe.
 * Fired by Vercel Cron on 1 February (vercel.json; Vercel sends `Authorization: Bearer
 * <CRON_SECRET>`), or by the family with the guest-list password if they want to send it
 * by hand. Each guest is stamped once emailed, so a retry never sends anyone a second copy.
 * Add `?dry=1` to see who would get it without sending anything.
 */
export async function GET(request: Request) {
  if (!isAuthorizedCronRequest(request) && !isAuthorizedAdminRequest(request)) {
    return new Response("Unauthorized", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="divi-rsvps"' } });
  }
  const dry = new URL(request.url).searchParams.get("dry") === "1";

  const db = await getDb();
  const due = (await listRsvps(db)).filter((r) => isComing(r) && !r.reminderSentAt);
  if (dry) return Response.json({ ok: true, dryRun: true, wouldSend: due.length, to: due.map((r) => r.email) });

  const mailer = getPooledMailer();
  if (!mailer) {
    return Response.json({ ok: false, error: "Gmail is not configured (GMAIL_USER / GMAIL_APP_PASSWORD)" }, { status: 500 });
  }

  let sent = 0;
  const failed: { email: string; error: string }[] = [];
  try {
    for (let i = 0; i < due.length; i += BATCH_SIZE) {
      const batch = due.slice(i, i + BATCH_SIZE);
      const results = await Promise.all(batch.map((row) => sendReminderEmail(row, mailer)));
      const ok = batch.filter((_, j) => results[j].sent);
      await markReminderSent(db, ok.map((r) => r.id));
      sent += ok.length;
      results.forEach((res, j) => {
        if (!res.sent && !res.skipped) failed.push({ email: batch[j].email, error: String(res.error) });
      });
    }
  } finally {
    mailer.transporter.close();
  }
  return Response.json({ ok: true, due: due.length, sent, failed });
}
