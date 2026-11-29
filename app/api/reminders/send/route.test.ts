import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { makeTestDb } from "@/test/db";
import { __setDbForTests } from "@/db/client";
import { upsertRsvp, listRsvps } from "@/lib/rsvp/repository";
import { normalizeRsvp } from "@/lib/rsvp/normalize";
import { rsvpFormSchema } from "@/lib/rsvp/schema";
import { sampleFormPayload } from "@/test/factories";

const sent: string[] = [];
vi.mock("@/lib/email", () => ({
  getPooledMailer: () => ({ transporter: { close: () => {} }, user: "x@gmail.com" }),
  sendReminderEmail: vi.fn(async (row: { email: string }) => {
    sent.push(row.email);
    return { sent: true, skipped: false };
  }),
}));

const { GET } = await import("./route");

const req = (qs = "") =>
  new Request(`http://localhost/api/reminders/send${qs}`, { headers: { authorization: "Bearer cron-secret" } });

describe("reminder sender", () => {
  beforeEach(async () => {
    sent.length = 0;
    vi.stubEnv("CRON_SECRET", "cron-secret");
    const db = await makeTestDb();
    __setDbForTests(db);
    const add = (email: string, m: "yes" | "no" | "maybe" | null, r: "yes" | "no" | "maybe" | null) =>
      upsertRsvp(db, normalizeRsvp(rsvpFormSchema.parse(sampleFormPayload({ email, events: { muhurtham: { status: m, adults: m === "no" ? 0 : 2 }, reception: { status: r, adults: r === "no" ? 0 : 2 } } }))));
    await add("coming@x.com", "yes", "no");
    await add("maybe@x.com", null, "maybe");
    await add("notcoming@x.com", "no", "no");
  });
  afterEach(() => {
    __setDbForTests(null);
    vi.unstubAllEnvs();
  });

  it("refuses requests without the cron secret or the password", async () => {
    const res = await GET(new Request("http://localhost/api/reminders/send"));
    expect(res.status).toBe(401);
  });

  it("emails only guests who are coming, and never twice", async () => {
    const dry = await (await GET(req("?dry=1"))).json();
    expect(dry.wouldSend).toBe(2);
    expect(sent).toHaveLength(0);

    const first = await (await GET(req())).json();
    expect(first).toMatchObject({ ok: true, due: 2, sent: 2 });
    expect(sent.sort()).toEqual(["coming@x.com", "maybe@x.com"]);

    const again = await (await GET(req())).json();
    expect(again).toMatchObject({ due: 0, sent: 0 });
    expect(sent).toHaveLength(2);
  });
});

describe("totals", () => {
  it("adds up headcounts, plates and sides", async () => {
    const { computeTotals } = await import("@/lib/rsvp/totals");
    const db = await makeTestDb();
    await upsertRsvp(db, normalizeRsvp(rsvpFormSchema.parse(sampleFormPayload())));
    const t = computeTotals(await listRsvps(db));
    expect(t.replies).toBe(1);
    expect(t.events[0]).toMatchObject({ slug: "muhurtham", coming: 4, yesReplies: 1 });
    expect(t.events[1]).toMatchObject({ slug: "reception", coming: 0, maybe: 2, maybeReplies: 1 });
    expect(t).toMatchObject({ veg: 3, nonveg: 1, bride: 1, groom: 0 });
  });
});
