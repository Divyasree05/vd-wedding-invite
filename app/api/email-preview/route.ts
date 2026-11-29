import { isAuthorizedAdminRequest } from "@/lib/rsvp/adminAuth";
import { buildGuestConfirmationEmail, buildReminderEmail, buildRsvpEmail } from "@/lib/email";
import { computeTotals } from "@/lib/rsvp/totals";
import type { RsvpRow } from "@/db/schema";

export const runtime = "nodejs";

const sample: RsvpRow = {
  id: "preview",
  fullName: "Ravi Kumar",
  email: "ravi@example.com",
  phone: "+1 555 0100",
  side: "groom",
  message: "So happy for you both! Can't wait to dance at the sangeet.",
  createdAt: new Date(),
  updatedAt: new Date(),
  muhurthamStatus: "yes",
  muhurthamCount: 4,
  muhurthamAdults: 3,
  muhurthamKids: 1,
  receptionStatus: "maybe",
  receptionCount: 2,
  receptionAdults: 2,
  receptionKids: 0,
  vegCount: 3,
  nonvegCount: 1,
  reminderSentAt: null,
};

/**
 * See the emails exactly as guests and the family receive them (sample guest, real design).
 * Behind the guest-list password: /api/email-preview?kind=guest | family | reminder | regrets
 */
export async function GET(request: Request) {
  if (!isAuthorizedAdminRequest(request)) {
    return new Response("Unauthorized", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="divi-rsvps"' } });
  }
  const kind = new URL(request.url).searchParams.get("kind") ?? "guest";
  const totals = computeTotals([sample, { ...sample, id: "b", side: "bride", muhurthamCount: 6, receptionStatus: "yes", receptionCount: 5, vegCount: 6, nonvegCount: 0 }]);
  const email =
    kind === "family"
      ? buildRsvpEmail(sample, { isUpdate: false, totals })
      : kind === "reminder"
        ? buildReminderEmail(sample, new Date("2027-02-01T09:00:00-06:00"))
        : kind === "regrets"
          ? buildGuestConfirmationEmail({ ...sample, muhurthamStatus: "no", muhurthamCount: 0, receptionStatus: "no", receptionCount: 0 })
          : buildGuestConfirmationEmail(sample);
  return new Response(email.html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}
