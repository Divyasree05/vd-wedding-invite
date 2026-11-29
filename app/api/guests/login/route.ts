import { NextResponse } from "next/server";
import { GUESTS_COOKIE, guestsCookieValue, isCorrectPassword } from "@/lib/rsvp/adminAuth";

export const runtime = "nodejs";

/** The guest-list password form posts here; a correct password sets a 60-day cookie. */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const password = String(form?.get("password") ?? "");
  const back = new URL("/guests", request.url);
  const value = guestsCookieValue();
  if (!value || !isCorrectPassword(password)) {
    back.searchParams.set("wrong", "1");
    return NextResponse.redirect(back, 303);
  }
  const res = NextResponse.redirect(back, 303);
  res.cookies.set(GUESTS_COOKIE, value, {
    httpOnly: true,
    secure: new URL(request.url).protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 60,
  });
  return res;
}
