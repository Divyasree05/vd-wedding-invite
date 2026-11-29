import { describe, it, expect } from "vitest";
import { rsvpFormSchema } from "./schema";
import { normalizeRsvp } from "./normalize";
import { upsertRsvp, listRsvps } from "./repository";
import { rowsToCsv } from "./csv";
import { sampleFormPayload } from "@/test/factories";
import { makeTestDb } from "@/test/db";

const parse = (o = {}) => rsvpFormSchema.parse(sampleFormPayload(o));

describe("rsvp schema", () => {
  it("accepts a full payload and lowercases the email", () => {
    expect(parse().email).toBe("ravi.kumar@example.com");
  });

  it("requires an answer for at least one event", () => {
    const r = rsvpFormSchema.safeParse(
      sampleFormPayload({
        events: { muhurtham: { status: null, adults: 0 }, reception: { status: null, adults: 0 } },
      }),
    );
    expect(r.success).toBe(false);
  });

  it("requires a headcount of at least 1 for a yes", () => {
    const r = rsvpFormSchema.safeParse(
      sampleFormPayload({
        events: { muhurtham: { status: "yes", adults: 0 }, reception: { status: null, adults: 0 } },
      }),
    );
    expect(r.success).toBe(false);
  });

  it("rejects an unknown side", () => {
    // @ts-expect-error deliberately invalid
    expect(rsvpFormSchema.safeParse(sampleFormPayload({ side: "both" })).success).toBe(false);
  });
});

describe("normalizeRsvp", () => {
  it("keeps counts for yes and maybe, zeroes no", () => {
    const rec = normalizeRsvp(
      parse({
        events: { muhurtham: { status: "no", adults: 3 }, reception: { status: "maybe", adults: 2 } },
      }),
    );
    expect(rec.muhurthamStatus).toBe("no");
    expect(rec.muhurthamCount).toBe(0);
    expect(rec.receptionCount).toBe(2);
    expect(rec.side).toBe("bride");
  });

  it("stores adults and kids per event, with their total", () => {
    const rec = normalizeRsvp(parse({ events: { muhurtham: { status: "yes", adults: 2, kids: 3 }, reception: { status: "no", adults: 2, kids: 1 } } }));
    expect([rec.muhurthamAdults, rec.muhurthamKids, rec.muhurthamCount]).toEqual([2, 3, 5]);
    expect([rec.receptionAdults, rec.receptionKids, rec.receptionCount]).toEqual([0, 0, 0]);
  });

  it("needs at least one adult for a yes, and reads an old count-only answer as adults", () => {
    const kidsOnly = rsvpFormSchema.safeParse(sampleFormPayload({ events: { muhurtham: { status: "yes", adults: 0, kids: 2 }, reception: { status: null } } }));
    expect(kidsOnly.success).toBe(false);
    // an older page might still send only `count`
    const old = rsvpFormSchema.parse(sampleFormPayload({ events: { muhurtham: { status: "yes", count: 3 }, reception: { status: null } } }));
    expect(old.events.muhurtham).toEqual({ status: "yes", adults: 3, kids: 0, count: 3 });
  });

  it("keeps food preference only for reception guests", () => {
    const at = normalizeRsvp(parse({ events: { muhurtham: { status: "no", adults: 1 }, reception: { status: "yes", adults: 4 } } }));
    expect([at.vegCount, at.nonvegCount]).toEqual([3, 1]);
    const notAt = normalizeRsvp(parse({ events: { muhurtham: { status: "yes", adults: 4 }, reception: { status: "no", adults: 1 } } }));
    expect([notAt.vegCount, notAt.nonvegCount]).toEqual([0, 0]);
  });
});

describe("repository + csv", () => {
  it("upserts by email and exports totals", async () => {
    const db = await makeTestDb();
    const first = await upsertRsvp(db, normalizeRsvp(parse()));
    expect(first.isUpdate).toBe(false);
    const second = await upsertRsvp(
      db,
      normalizeRsvp(
        parse({
          events: { muhurtham: { status: "yes", adults: 6 }, reception: { status: "yes", adults: 6 } },
        }),
      ),
    );
    expect(second.isUpdate).toBe(true);
    const rows = await listRsvps(db);
    expect(rows).toHaveLength(1);
    expect(rows[0].muhurthamCount).toBe(6);

    const csv = rowsToCsv(rows).split("\r\n");
    expect(csv[0]).toBe(
      "full_name,email,phone,side,message,created_at,updated_at,muhurtham_status,muhurtham_adults,muhurtham_kids,muhurtham_count,reception_status,reception_adults,reception_kids,reception_count,veg_count,nonveg_count",
    );
    expect(csv.at(-1)).toBe("TOTALS,,,,,,,1,6,0,6,1,6,0,6,3,1");
  });

  it("neutralises spreadsheet formulas in guest text", async () => {
    const db = await makeTestDb();
    const { row } = await upsertRsvp(db, normalizeRsvp(parse({ fullName: "=HYPERLINK(1)" })));
    expect(rowsToCsv([row])).toContain("'=HYPERLINK(1)");
  });
});
