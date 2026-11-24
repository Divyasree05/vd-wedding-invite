import { venueLabel, type WeddingEvent } from "@/config/events";

const where = (e: WeddingEvent) => `${venueLabel(e)}, ${e.city}`;

const DEFAULT_DURATION_MS = 3 * 60 * 60 * 1000;

function toUtcBasic(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function endStamp(event: WeddingEvent): string {
  const end = event.endISO
    ? new Date(event.endISO)
    : new Date(new Date(event.startISO).getTime() + DEFAULT_DURATION_MS);
  return toUtcBasic(end.toISOString());
}

function escapeText(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

export function buildIcs(event: WeddingEvent): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//DiVi Wedding//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${event.slug}@divi-wedding`,
    // Deterministic so buildIcs stays pure (stable output, testable, no churn
    // in the data: URI on every render). Anchored to the event start.
    `DTSTAMP:${toUtcBasic(event.startISO)}`,
    `DTSTART:${toUtcBasic(event.startISO)}`,
    `DTEND:${endStamp(event)}`,
    `SUMMARY:${escapeText(event.title)}`,
    `LOCATION:${escapeText(where(event))}`,
    `DESCRIPTION:${escapeText(event.description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  return lines.join("\r\n");
}

export function buildGoogleCalendarUrl(event: WeddingEvent): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${toUtcBasic(event.startISO)}/${endStamp(event)}`,
    location: where(event),
    details: event.description,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function icsDataUri(event: WeddingEvent): string {
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(buildIcs(event))}`;
}
