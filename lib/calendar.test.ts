import { describe, it, expect } from "vitest";
import { buildIcs, buildGoogleCalendarUrl } from "./calendar";
import { EVENTS, venueLabel, mapsUrl } from "@/config/events";

const [muhurtham, reception] = EVENTS;

describe("calendar", () => {
  it("converts Dallas time (CST, -06:00) to UTC", () => {
    expect(buildIcs(muhurtham)).toContain("DTSTART:20270212T153000Z");
    expect(buildIcs(reception)).toContain("DTSTART:20270214T003000Z");
  });

  it("builds a Google Calendar link with the event title", () => {
    const url = new URL(buildGoogleCalendarUrl(muhurtham));
    expect(url.searchParams.get("text")).toBe("Pelli Muhurtham");
  });
});

describe("venues", () => {
  it("shows a placeholder and no map link while a venue is unset", () => {
    expect(venueLabel({ ...muhurtham, venueName: "" })).toBe("Venue to be announced");
    expect(mapsUrl({ ...muhurtham, venueName: "" })).toBeNull();
  });

  it("builds a maps link once a venue exists", () => {
    expect(mapsUrl({ ...muhurtham, venueName: "Some Hall" })).toContain("Some%20Hall%2C%20Aubrey");
  });
});
