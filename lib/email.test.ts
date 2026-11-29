import { describe, it, expect, afterEach, vi } from "vitest";
import {
  buildRsvpEmail,
  buildGuestConfirmationEmail,
  buildReminderEmail,
  daysToGo,
  sendGuestConfirmation,
} from "./email";
import { computeTotals } from "./rsvp/totals";
import type { RsvpRow } from "@/db/schema";

const row: RsvpRow = {
  id: "1",
  fullName: "Ravi <b>Kumar</b>",
  email: "ravi@example.com",
  phone: null,
  side: "groom",
  message: "Congrats & love",
  createdAt: new Date("2026-12-01T00:00:00Z"),
  updatedAt: new Date("2026-12-01T00:00:00Z"),
  muhurthamStatus: "yes",
  muhurthamCount: 3,
  muhurthamAdults: 2,
  muhurthamKids: 1,
  receptionStatus: "no",
  receptionCount: 0,
  receptionAdults: 0,
  receptionKids: 0,
  vegCount: 2,
  nonvegCount: 1,
  reminderSentAt: null,
};

afterEach(() => vi.unstubAllEnvs());

describe("family email", () => {
  it("lists each answer, the plates, and escapes guest text", () => {
    const { subject, html, text } = buildRsvpEmail(row, { isUpdate: false });
    expect(subject).toBe("New RSVP: Ravi <b>Kumar</b> · 3 coming");
    expect(text).toContain("Pelli Muhurtham: Joyfully attending · 2 adults, 1 kid");
    expect(text).toContain("Reception: Can't make it");
    expect(text).toContain("Reception food preference: 2 vegetarian · 1 non-vegetarian");
    expect(html).toContain("Ravi &lt;b&gt;Kumar&lt;/b&gt;");
    expect(html).not.toContain("<b>Kumar</b>");
  });

  it("shows running totals and the guest-list password when set", () => {
    vi.stubEnv("ADMIN_TOKEN", "  sesame-123 ");
    const totals = computeTotals([row, { ...row, id: "2", email: "b@x.com", side: "bride", muhurthamCount: 2, vegCount: 2, nonvegCount: 0 }]);
    const { html, text } = buildRsvpEmail(row, { isUpdate: true, totals });
    expect(text).toContain("So far (2 replies): Pelli Muhurtham 5 coming");
    expect(text).toContain("Reception food: 4 veg / 1 non-veg");
    expect(text).toContain("/guests (password: sesame-123)");
    expect(html).toContain("sesame-123");
    expect(html).toContain("Updated RSVP: Ravi");
  });

  it("leaves the password out when no ADMIN_TOKEN is configured", () => {
    vi.stubEnv("ADMIN_TOKEN", "");
    expect(buildRsvpEmail(row, { isUpdate: false }).text).not.toContain("password");
  });
});

describe("guest email", () => {
  it("shows details and buttons only for events they're coming to", () => {
    const { subject, text, html } = buildGuestConfirmationEmail(row);
    expect(subject).toBe("RSVP received · Divya Sree & Vineeth");
    expect(text).toContain("Your RSVP is received.");
    expect(text).toContain("Friday, 12th February 2027, 9:30 AM · Traditional");
    expect(text).not.toContain("Saturday");
    expect(html).toContain("Add to calendar");
    // one picture only
    expect(html.match(/<img /g)).toHaveLength(1);
  });

  it("thanks people who can't come, without event cards", () => {
    const { subject, html } = buildGuestConfirmationEmail({ ...row, muhurthamStatus: "no", muhurthamCount: 0 });
    expect(subject).toBe("RSVP received · Divya Sree & Vineeth");
    expect(html).toContain("We&#39;ll miss you");
    expect(html).not.toContain("Add to calendar");
  });

  it("skips sending when Gmail is not configured", async () => {
    vi.stubEnv("GMAIL_USER", "");
    vi.stubEnv("GMAIL_APP_PASSWORD", "");
    expect(await sendGuestConfirmation(row)).toEqual({ sent: false, skipped: true });
  });
});

describe("reminder email", () => {
  it("counts the days and lists their own schedule", () => {
    const feb1 = new Date("2027-02-01T09:00:00-06:00");
    expect(daysToGo(feb1)).toBe(11);
    const { subject, text, html } = buildReminderEmail(row, feb1);
    expect(subject).toBe("The wedding month is here! · Divya Sree & Vineeth");
    expect(text).toContain("Dear Ravi, just 11 days to go.");
    expect(text).toContain("Pelli Muhurtham · 2 adults, 1 kid");
    expect(text).not.toContain("Reception");
    expect(html.match(/<img /g)).toHaveLength(1);
  });
});
