import { NextResponse } from "next/server";
import { GUESTS_COOKIE } from "@/lib/rsvp/adminAuth";

export async function POST(request: Request) {
  const res = NextResponse.redirect(new URL("/guests", request.url), 303);
  res.cookies.delete(GUESTS_COOKIE);
  return res;
}
