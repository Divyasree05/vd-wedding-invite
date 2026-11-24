export type EventSlug = "muhurtham" | "reception";

export interface WeddingEvent {
  slug: EventSlug;
  title: string;
  teluguTitle: string;
  startISO: string; // US Central (Dallas), -06:00 in February
  endISO?: string;
  displayDate: string;
  displayTime: string;
  /** Empty until the family confirms it — the UI then shows "Venue to be announced". */
  venueName: string;
  city: string;
  description: string;
}

export const EVENTS: readonly WeddingEvent[] = [
  {
    slug: "muhurtham",
    title: "Pelli Muhurtham",
    teluguTitle: "పెళ్ళి ముహూర్తం",
    startISO: "2027-02-12T11:15:00-06:00",
    displayDate: "Friday, 12 February 2027",
    displayTime: "11:15 AM",
    venueName: "",
    city: "Dallas, Texas",
    description: "The wedding ceremony of Vineeth and Divya Sree.",
  },
  {
    slug: "reception",
    title: "Reception",
    teluguTitle: "రిసెప్షన్",
    startISO: "2027-02-13T18:00:00-06:00",
    displayDate: "Saturday, 13 February 2027",
    displayTime: "6:00 PM",
    venueName: "",
    city: "Dallas, Texas",
    description: "An evening of dinner and celebration with Vineeth and Divya Sree.",
  },
];

export const EVENT_SLUGS = EVENTS.map((e) => e.slug) as readonly EventSlug[];

export const MUHURTHAM = EVENTS[0];

export function venueLabel(e: WeddingEvent): string {
  return e.venueName || "Venue to be announced";
}

export function mapsUrl(e: WeddingEvent): string | null {
  if (!e.venueName) return null;
  const q = encodeURIComponent(`${e.venueName}, ${e.city}`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}
