import type { RsvpRow } from "@/db/schema";
import { EVENTS, type EventSlug } from "@/config/events";

export interface EventTotals {
  slug: EventSlug;
  title: string;
  /** people coming (sum of headcounts on "yes" replies) */
  coming: number;
  /** people who might come (sum of headcounts on "maybe" replies) */
  maybe: number;
  /** the "coming" and "maybe" people split into adults and kids */
  comingAdults: number;
  comingKids: number;
  maybeAdults: number;
  maybeKids: number;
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

/** Adults and kids on one reply for one event (replies from before kids were asked count as adults). */
export function partyOf(r: RsvpRow, slug: EventSlug): { adults: number; kids: number; total: number } {
  const total = countOf(r, slug);
  const kids = Number(r[`${slug}Kids` as keyof RsvpRow]) || 0;
  const adults = Number(r[`${slug}Adults` as keyof RsvpRow]) || Math.max(0, total - kids);
  return { adults, kids, total: adults + kids };
}

/** "2 adults, 1 kid" */
export function partyText(p: { adults: number; kids: number }): string {
  const a = `${p.adults} ${p.adults === 1 ? "adult" : "adults"}`;
  return p.kids ? `${a}, ${p.kids} ${p.kids === 1 ? "kid" : "kids"}` : a;
}

/** Everything the family wants at a glance: headcounts per event, plates, and sides. */
export function computeTotals(rows: RsvpRow[]): Totals {
  return {
    replies: rows.length,
    events: EVENTS.map((e) => ({
      slug: e.slug,
      title: e.title,
      coming: rows.reduce((n, r) => n + (statusOf(r, e.slug) === "yes" ? countOf(r, e.slug) : 0), 0),
      maybe: rows.reduce((n, r) => n + (statusOf(r, e.slug) === "maybe" ? countOf(r, e.slug) : 0), 0),
      comingAdults: rows.reduce((n, r) => n + (statusOf(r, e.slug) === "yes" ? partyOf(r, e.slug).adults : 0), 0),
      comingKids: rows.reduce((n, r) => n + (statusOf(r, e.slug) === "yes" ? partyOf(r, e.slug).kids : 0), 0),
      maybeAdults: rows.reduce((n, r) => n + (statusOf(r, e.slug) === "maybe" ? partyOf(r, e.slug).adults : 0), 0),
      maybeKids: rows.reduce((n, r) => n + (statusOf(r, e.slug) === "maybe" ? partyOf(r, e.slug).kids : 0), 0),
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
