import { NextResponse } from "next/server";
import { rsvpFormSchema } from "@/lib/rsvp/schema";
import { normalizeRsvp } from "@/lib/rsvp/normalize";
import { upsertRsvp, listRsvps } from "@/lib/rsvp/repository";
import { computeTotals, type Totals } from "@/lib/rsvp/totals";
import { getDb } from "@/db/client";
import { sendRsvpNotification, sendGuestConfirmation } from "@/lib/email";
import { EVENT_SLUGS, type EventSlug } from "@/config/events";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, errors: { _form: "Invalid request body" } },
      { status: 400 },
    );
  }

  // Honeypot: bots fill the hidden `company` field. Silently accept and drop —
  // no DB write, no email — so the client still sees a success response.
  const honeypot = (payload as { company?: unknown } | null)?.company;
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    return NextResponse.json({ ok: true, isUpdate: false, attending: [] });
  }

  const parsed = rsvpFormSchema.safeParse(payload);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "_form";
      if (!errors[key]) errors[key] = issue.message;
    }
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  const record = normalizeRsvp(parsed.data);
  let saved: Awaited<ReturnType<typeof upsertRsvp>>;
  try {
    saved = await upsertRsvp(await getDb(), record);
  } catch (err) {
    // Most often: no database connected (DATABASE_URL missing on the host).
    console.error("RSVP could not be saved:", err);
    return NextResponse.json(
      {
        ok: false,
        errors: {
          _form: "Sorry, we couldn't save your reply just now. Please try again in a few minutes, or message the family directly.",
        },
      },
      { status: 503 },
    );
  }
  const { row, isUpdate } = saved;

  // running totals for the family's email (best effort — never blocks the reply)
  let totals: Totals | undefined;
  try {
    totals = computeTotals(await listRsvps(await getDb()));
  } catch (err) {
    console.error("RSVP totals unavailable:", err);
  }

  const [familyResult, guestResult] = await Promise.all([
    sendRsvpNotification(row, { isUpdate, totals }),
    sendGuestConfirmation(row),
  ]);
  if (!familyResult.sent && !familyResult.skipped) {
    console.error("RSVP family notification failed:", familyResult.error);
  }
  if (!guestResult.sent && !guestResult.skipped) {
    console.error("RSVP guest confirmation failed:", guestResult.error);
  }

  const attending = EVENT_SLUGS.filter(
    (s) => parsed.data.events[s].status === "yes",
  ) as EventSlug[];

  return NextResponse.json({ ok: true, isUpdate, attending });
}
