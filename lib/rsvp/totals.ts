import type { RsvpRow } from "@/db/schema";
import { EVENTS, type EventSlug } from "@/config/events";

export interface EventTotals {
  slug: EventSlug;
  title: string;
  /** people coming (sum of headcounts on "yes" replies) */
  coming: number;
  /** people who might come (sum of headcounts on "maybe" replies) */
  maybe: number;
  /** families who said yes / maybe / no */
  yesReplies: number;
  maybeReplies: number;
  noReplies: number;
}

export interface Totals {
  replies: number;
  events: EventTotals[];
  veg: number;
  nonveg: number;
  bride: number;
  groom: number;
}

const statusOf = (r: RsvpRow, slug: EventSlug) => r[`${slug}Status` as keyof RsvpRow] as string | null;
const countOf = (r: RsvpRow, slug: EventSlug) => Number(r[`${slug}Count` as keyof RsvpRow]) || 0;

/** Everything the family wants at a glance: headcounts per event, plates, and sides. */
export function computeTotals(rows: RsvpRow[]): Totals {
  return {
    replies: rows.length,
    events: EVENTS.map((e) => ({
      slug: e.slug,
      title: e.title,
      coming: rows.reduce((n, r) => n + (statusOf(r, e.slug) === "yes" ? countOf(r, e.slug) : 0), 0),
      maybe: rows.reduce((n, r) => n + (statusOf(r, e.slug) === "maybe" ? countOf(r, e.slug) : 0), 0),
      yesReplies: rows.filter((r) => statusOf(r, e.slug) === "yes").length,
      maybeReplies: rows.filter((r) => statusOf(r, e.slug) === "maybe").length,
      noReplies: rows.filter((r) => statusOf(r, e.slug) === "no").length,
    })),
    veg: rows.reduce((n, r) => n + (Number(r.vegCount) || 0), 0),
    nonveg: rows.reduce((n, r) => n + (Number(r.nonvegCount) || 0), 0),
    bride: rows.filter((r) => r.side === "bride").length,
    groom: rows.filter((r) => r.side === "groom").length,
  };
}

/** Guests who said yes or maybe to at least one event (the reminder list). */
export function isComing(r: RsvpRow): boolean {
  return EVENTS.some((e) => statusOf(r, e.slug) === "yes" || statusOf(r, e.slug) === "maybe");
}
