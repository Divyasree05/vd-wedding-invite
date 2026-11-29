import { pgTable, uuid, text, integer, timestamp } from "drizzle-orm/pg-core";

// The `enum` option is a TypeScript-level refinement only (no DB CHECK); the
// runtime guard on every write is the zod schema in lib/rsvp/schema.ts.
const status = (name: string) =>
  text(name, { enum: ["yes", "no", "maybe"] as const });
const count = (name: string) => integer(name).notNull().default(0);

export const rsvps = pgTable("rsvps", {
  id: uuid("id").primaryKey().defaultRandom(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(), // always stored lowercased
  phone: text("phone"),
  side: text("side", { enum: ["bride", "groom"] as const }),
  message: text("message"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  // per event: adults and kids as answered, and their total (count) for the headcounts
  muhurthamStatus: status("muhurtham_status"),
  muhurthamCount: count("muhurtham_count"),
  muhurthamAdults: count("muhurtham_adults"),
  muhurthamKids: count("muhurtham_kids"),
  receptionStatus: status("reception_status"),
  receptionCount: count("reception_count"),
  receptionAdults: count("reception_adults"),
  receptionKids: count("reception_kids"),
  // food preference, asked for the reception only: vegetarian / non-vegetarian
  vegCount: count("veg_count"),
  nonvegCount: count("nonveg_count"),
  // set once the "wedding month is here" reminder has gone to this guest, so a
  // retried or repeated cron run never emails anyone twice
  reminderSentAt: timestamp("reminder_sent_at", { withTimezone: true }),
});

export type RsvpRow = typeof rsvps.$inferSelect;
export type RsvpInsert = typeof rsvps.$inferInsert;
