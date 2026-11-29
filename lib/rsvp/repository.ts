import { asc, eq, inArray } from "drizzle-orm";
import type { AppDb } from "@/db/client";
import { rsvps, type RsvpRow, type RsvpInsert } from "@/db/schema";

export async function upsertRsvp(
  db: AppDb,
  rec: RsvpInsert,
): Promise<{ row: RsvpRow; isUpdate: boolean }> {
  const existing = await db
    .select({ id: rsvps.id })
    .from(rsvps)
    .where(eq(rsvps.email, rec.email));
  const isUpdate = existing.length > 0;

  // Strip identity/creation columns so an update never overwrites them:
  // createdAt must be preserved across upserts, id is DB-assigned.
  const { id: _omit, createdAt: _omit2, ...writable } = rec as RsvpInsert & {
    id?: string;
    createdAt?: Date;
  };

  const [row] = await db
    .insert(rsvps)
    .values({ ...writable, email: rec.email })
    .onConflictDoUpdate({
      target: rsvps.email,
      set: { ...writable, updatedAt: new Date() },
    })
    .returning();

  return { row, isUpdate };
}

export async function listRsvps(db: AppDb): Promise<RsvpRow[]> {
  return db.select().from(rsvps).orderBy(asc(rsvps.createdAt));
}

/** Stamp the guests who have just been sent the reminder. */
export async function markReminderSent(db: AppDb, ids: string[], at = new Date()): Promise<void> {
  if (!ids.length) return;
  await db.update(rsvps).set({ reminderSentAt: at }).where(inArray(rsvps.id, ids));
}
