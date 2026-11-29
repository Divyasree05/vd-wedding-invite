import type { RsvpRow } from "@/db/schema";
import { EVENT_SLUGS } from "@/config/events";

const BASE_COLS = [
  "full_name", "email", "phone", "side", "message", "created_at", "updated_at",
] as const;

function eventCols(): string[] {
  return EVENT_SLUGS.flatMap((s) => [`${s}_status`, `${s}_count`]);
}

function esc(value: unknown): string {
  let s = value == null ? "" : String(value);
  // Formula-injection hardening: neutralise leading characters that spreadsheet
  // apps would evaluate as a formula by prefixing an apostrophe.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function statusKey(slug: string) {
  return `${slug}Status` as keyof RsvpRow;
}
function countKey(slug: string) {
  return `${slug}Count` as keyof RsvpRow;
}

export function rowsToCsv(rows: RsvpRow[]): string {
  const header = [...BASE_COLS, ...eventCols(), "veg_count", "nonveg_count"].join(",");

  const body = rows.map((r) => {
    const base = [
      r.fullName,
      r.email,
      r.phone,
      r.side,
      r.message,
      r.createdAt.toISOString(),
      r.updatedAt.toISOString(),
    ];
    const events = EVENT_SLUGS.flatMap((s) => [
      r[statusKey(s)] ?? "",
      r[countKey(s)] ?? 0,
    ]);
    return [...base, ...events, r.vegCount ?? 0, r.nonvegCount ?? 0].map(esc).join(",");
  });

  const totals = [
    "TOTALS", "", "", "", "", "", "",
    ...EVENT_SLUGS.flatMap((s) => {
      const yes = rows.filter((r) => r[statusKey(s)] === "yes").length;
      const sum = rows.reduce((n, r) => n + (Number(r[countKey(s)]) || 0), 0);
      return [yes, sum];
    }),
    rows.reduce((n, r) => n + (Number(r.vegCount) || 0), 0),
    rows.reduce((n, r) => n + (Number(r.nonvegCount) || 0), 0),
  ].map(esc).join(",");

  return [header, ...body, totals].join("\r\n");
}
