import { createHmac, timingSafeEqual } from "node:crypto";

/** Length-checked constant-time string comparison. */
function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

/** The guest-list page remembers a correct password with this cookie. Its value is a
 *  keyed hash of ADMIN_TOKEN, so the password itself is never stored in the browser and
 *  changing ADMIN_TOKEN signs everyone out. */
export const GUESTS_COOKIE = "vd_guests";

export function guestsCookieValue(): string | null {
  const token = process.env.ADMIN_TOKEN?.trim();
  if (!token) return null;
  return createHmac("sha256", token).update("vd-guest-list-v1").digest("hex");
}

export function isValidGuestsCookie(value: string | undefined | null): boolean {
  const expected = guestsCookieValue();
  return !!expected && !!value && safeEqual(value, expected);
}

export function isCorrectPassword(input: string): boolean {
  const expected = process.env.ADMIN_TOKEN?.trim();
  return !!expected && safeEqual(input.trim(), expected);
}

function cookieFrom(request: Request, name: string): string | null {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

/** Shared by both the CSV export and the HTML guest-list view — a `?token=`
 *  query param or the password half of HTTP Basic auth, checked against
 *  ADMIN_TOKEN. Trimmed the same way lib/email.ts trims it when building
 *  the emailed links — a trailing newline/space from pasting the value
 *  into Vercel's env var UI would otherwise make the reads disagree. */
export function isAuthorizedAdminRequest(request: Request): boolean {
  const expected = process.env.ADMIN_TOKEN?.trim();
  if (!expected) return false;

  if (isValidGuestsCookie(cookieFrom(request, GUESTS_COOKIE))) return true;

  const url = new URL(request.url);
  const queryToken = url.searchParams.get("token");
  if (queryToken !== null && safeEqual(queryToken, expected)) return true;

  const header = request.headers.get("authorization") ?? "";
  if (header.startsWith("Basic ")) {
    try {
      const decoded = Buffer.from(header.slice(6), "base64").toString();
      // Split on the FIRST colon only — the token itself may contain colons.
      const i = decoded.indexOf(":");
      const pass = i === -1 ? "" : decoded.slice(i + 1);
      if (safeEqual(pass, expected)) return true;
    } catch {
      /* fall through */
    }
  }
  return false;
}

/** Vercel automatically attaches `Authorization: Bearer <CRON_SECRET>` to
 *  requests it makes to a path listed in vercel.json's `crons` — this is
 *  what lets the scheduled reminder-email route (see
 *  app/api/reminders/send) trust that a request actually came from Vercel's
 *  own scheduler and not a guessed URL, without putting ADMIN_TOKEN (or any
 *  other secret) into vercel.json itself, which is a committed file. Unset
 *  CRON_SECRET → always false, so the route stays admin-token-only until
 *  it's configured. */
export function isAuthorizedCronRequest(request: Request): boolean {
  const expected = process.env.CRON_SECRET?.trim();
  if (!expected) return false;
  const header = request.headers.get("authorization") ?? "";
  if (!header.startsWith("Bearer ")) return false;
  return safeEqual(header.slice(7), expected);
}
