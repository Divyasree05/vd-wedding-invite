import type { RsvpFormInput } from "./schema";
import type { RsvpInsert } from "@/db/schema";
import { EVENT_SLUGS } from "@/config/events";

export function normalizeRsvp(input: RsvpFormInput): RsvpInsert {
  const rec: Record<string, unknown> = {
    fullName: input.fullName,
    email: input.email.toLowerCase(),
    phone: input.phone ? input.phone : null,
    side: input.side ?? null,
    message: input.message ? input.message : null,
    updatedAt: new Date(),
  };
  for (const slug of EVENT_SLUGS) {
    const entry = input.events[slug];
    // Keep the headcount for "yes" AND "maybe" — the family orders food per
    // event and needs the tentative numbers too. "no" / null always store 0.
    const counts = entry.status === "yes" || entry.status === "maybe";
    rec[`${slug}Status`] = entry.status;
    rec[`${slug}Count`] = counts ? entry.count : 0;
  }
  // plates only matter if they're coming to something
  const coming = EVENT_SLUGS.some((s) => input.events[s].status === "yes" || input.events[s].status === "maybe");
  rec.vegCount = coming ? input.food.veg : 0;
  rec.nonvegCount = coming ? input.food.nonveg : 0;
  return rec as RsvpInsert;
}
