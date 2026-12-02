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
  /** e.g. "Muhurtham at 11:33 AM" — shown under the start time. */
  highlight?: string;
  /** What to wear. */
  dressCode: string;
}

/** The auspicious moment itself (the countdown counts to this). */
export const MUHURTHAM_ISO = "2027-02-12T11:33:00-06:00";

export const EVENTS: readonly WeddingEvent[] = [
  {
    slug: "muhurtham",
    title: "Pelli Muhurtham",
    teluguTitle: "పెళ్ళి ముహూర్తం",
    startISO: "2027-02-12T09:30:00-06:00",
    endISO: "2027-02-12T13:30:00-06:00",
    displayDate: "Friday, 12th February 2027",
    displayTime: "9:30 AM",
    highlight: "Sumuhurtham at 11:33 AM",
    dressCode: "Traditional",
    venueName: "The Bliss at Aubrey",
    city: "Aubrey, Texas",
    description: "The wedding of Divya Sree and Vineeth. Events begin at 9:30 AM; Muhurtham at 11:33 AM.",
  },
  {
    slug: "reception",
    title: "Reception",
    teluguTitle: "రిసెప్షన్",
    startISO: "2027-02-13T18:30:00-06:00",
    displayDate: "Saturday, 13th February 2027",
    displayTime: "6:30 PM",
    highlight: "An evening of love, laughter and celebration",
    dressCode: "Indo-Western",
    venueName: "The Bliss at Aubrey",
    city: "Aubrey, Texas",
    description: "Reception for Divya Sree and Vineeth: an evening of love, laughter and celebration.",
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
