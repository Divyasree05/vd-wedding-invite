import { z } from "zod";

const people = z.coerce.number().int().min(0).max(50);

/**
 * One event's answer: adults and kids. `count` (their total) is worked out
 * here; an older page that still sends only `count` is read as all adults.
 */
export const eventEntrySchema = z
  .object({
    status: z.enum(["yes", "no", "maybe"]).nullable().default(null),
    adults: people.optional(),
    kids: people.default(0),
    count: people.optional(),
  })
  .transform((e) => {
    const adults = e.adults ?? e.count ?? 0;
    return { status: e.status, adults, kids: e.kids, count: adults + e.kids };
  });

export const foodSchema = z
  .object({
    veg: z.coerce.number().int().min(0).max(50).default(0),
    nonveg: z.coerce.number().int().min(0).max(50).default(0),
  })
  .default({ veg: 0, nonveg: 0 });

export const rsvpFormSchema = z
  .object({
    fullName: z.string().trim().min(1, "Please enter your name").max(120),
    email: z.string().trim().toLowerCase().pipe(z.email("Please enter a valid email")),
    phone: z.string().trim().max(40).optional().or(z.literal("")),
    side: z.enum(["bride", "groom"]).nullable().optional(),
    message: z.string().trim().max(2000).optional().or(z.literal("")),
    events: z.object({
      muhurtham: eventEntrySchema,
      reception: eventEntrySchema,
    }),
    food: foodSchema,
  })
  .refine(
    (data) => Object.values(data.events).some((e) => e.status !== null),
    {
      message: "Please let us know about at least one event",
      path: ["events"],
    },
  )
  .refine(
    (data) =>
      Object.values(data.events).every((e) => e.status !== "yes" || e.adults >= 1),
    {
      message: "Please tell us how many adults are coming",
      path: ["events"],
    },
  );

/** What the server works with after validation (adults, kids and their total per event). */
export type RsvpFormInput = z.output<typeof rsvpFormSchema>;
/** What the page sends. */
export type RsvpFormPayload = z.input<typeof rsvpFormSchema>;
