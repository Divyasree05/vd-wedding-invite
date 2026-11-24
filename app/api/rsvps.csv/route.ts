import { listRsvps } from "@/lib/rsvp/repository";
import { rowsToCsv } from "@/lib/rsvp/csv";
import { getDb } from "@/db/client";
import { isAuthorizedAdminRequest } from "@/lib/rsvp/adminAuth";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!isAuthorizedAdminRequest(request)) {
    return new Response("Unauthorized", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="divi-rsvps"' },
    });
  }

  const csv = rowsToCsv(await listRsvps(await getDb()));
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    status: 200,
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="divi-rsvps-${date}.csv"`,
      "cache-control": "no-store",
    },
  });
}
