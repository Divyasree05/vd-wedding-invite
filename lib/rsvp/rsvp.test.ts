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
        events: { muhurtham: { status: null, count: 0 }, reception: { status: null, count: 0 } },
      }),
    );
    expect(r.success).toBe(false);
  });

  it("requires a headcount of at least 1 for a yes", () => {
    const r = rsvpFormSchema.safeParse(
      sampleFormPayload({
        events: { muhurtham: { status: "yes", count: 0 }, reception: { status: null, count: 0 } },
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
        events: { muhurtham: { status: "no", count: 3 }, reception: { status: "maybe", count: 2 } },
      }),
    );
    expect(rec.muhurthamStatus).toBe("no");
    expect(rec.muhurthamCount).toBe(0);
    expect(rec.receptionCount).toBe(2);
    expect(rec.side).toBe("bride");
  });

  it("keeps food preference only for reception guests", () => {
    const at = normalizeRsvp(parse({ events: { muhurtham: { status: "no", count: 1 }, reception: { status: "yes", count: 4 } } }));
    expect([at.vegCount, at.nonvegCount]).toEqual([3, 1]);
    const notAt = normalizeRsvp(parse({ events: { muhurtham: { status: "yes", count: 4 }, reception: { status: "no", count: 1 } } }));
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
          events: { muhurtham: { status: "yes", count: 6 }, reception: { status: "yes", count: 6 } },
        }),
      ),
    );
    expect(second.isUpdate).toBe(true);
    const rows = await listRsvps(db);
    expect(rows).toHaveLength(1);
    expect(rows[0].muhurthamCount).toBe(6);

    const csv = rowsToCsv(rows).split("\r\n");
    expect(csv[0]).toBe(
      "full_name,email,phone,side,message,created_at,updated_at,muhurtham_status,muhurtham_count,reception_status,reception_count,veg_count,nonveg_count",
    );
    expect(csv.at(-1)).toBe("TOTALS,,,,,,,1,6,1,6,3,1");
  });

  it("neutralises spreadsheet formulas in guest text", async () => {
    const db = await makeTestDb();
    const { row } = await upsertRsvp(db, normalizeRsvp(parse({ fullName: "=HYPERLINK(1)" })));
    expect(rowsToCsv([row])).toContain("'=HYPERLINK(1)");
  });
});
