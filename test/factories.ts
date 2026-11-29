import type { RsvpFormInput } from "@/lib/rsvp/schema";

export function sampleFormPayload(overrides: Partial<RsvpFormInput> = {}): RsvpFormInput {
  return {
    fullName: "Ravi Kumar",
    email: "Ravi.Kumar@Example.com",
    phone: "+1 555 0100",
    side: "bride",
    message: "So happy for you both!",
    events: {
      muhurtham: { status: "yes", count: 4 },
      reception: { status: "maybe", count: 2 },
    },
    food: { veg: 3, nonveg: 1 },
    ...overrides,
  };
}
