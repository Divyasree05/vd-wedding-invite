import type { RsvpFormPayload } from "@/lib/rsvp/schema";

export function sampleFormPayload(overrides: Partial<RsvpFormPayload> = {}): RsvpFormPayload {
  return {
    fullName: "Ravi Kumar",
    email: "Ravi.Kumar@Example.com",
    phone: "+1 555 0100",
    side: "bride",
    message: "So happy for you both!",
    events: {
      muhurtham: { status: "yes", adults: 3, kids: 1 },
      reception: { status: "maybe", adults: 2, kids: 0 },
    },
    food: { veg: 3, nonveg: 1 },
    ...overrides,
  };
}
