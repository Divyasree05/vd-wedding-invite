import { describe, it, expect, afterEach, vi } from "vitest";
import { buildRsvpEmail, buildGuestConfirmationEmail, sendGuestConfirmation } from "./email";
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
  receptionStatus: "no",
  receptionCount: 0,
};

afterEach(() => vi.unstubAllEnvs());

describe("emails", () => {
  it("family email lists each event and escapes guest text", () => {
    const { subject, html, text } = buildRsvpEmail(row, { isUpdate: false });
    expect(subject).toBe("New RSVP: Ravi <b>Kumar</b>");
    expect(text).toContain("Pelli Muhurtham: Attending · 3 guests");
    expect(text).toContain("Reception: Not attending");
    expect(html).toContain("Ravi &lt;b&gt;Kumar&lt;/b&gt;");
    expect(html).not.toContain("<b>Kumar</b>");
  });

  it("guest confirmation shows details only for events they're coming to", () => {
    const { text } = buildGuestConfirmationEmail(row);
    expect(text).toContain("Pelli Muhurtham — Friday, 12 February 2027, 11:15 AM");
    expect(text).not.toContain("Reception — Saturday");
  });

  it("skips sending when Gmail is not configured", async () => {
    vi.stubEnv("GMAIL_USER", "");
    vi.stubEnv("GMAIL_APP_PASSWORD", "");
    expect(await sendGuestConfirmation(row)).toEqual({ sent: false, skipped: true });
  });
});
