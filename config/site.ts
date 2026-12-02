export const SITE = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://vd-gilt.vercel.app",
  hashtag: "#VDraasinakatha",
  bride: {
    short: "Divya Sree",
    full: "Ramagiri Divya Sree",
    parents: "Sri Ramagiri Ramakrishna & Smt. AnuRadha",
    relation: "D/o",
    family: "Ramagiri",
  },
  groom: {
    short: "Vineeth",
    full: "Pottabathini Vineeth",
    parents: "Sri Pottabathini Arvind Kumar & Smt. Srilatha",
    relation: "S/o",
    family: "Pottabathini",
  },
  /** Under /public. null hides the music button. */
  song: "/audio/seetha-kalyanam.mp3" as string | null,
  /** Kindly reply by — about two weeks before the Muhurtham. */
  rsvpBy: { iso: "2027-01-29", display: "Friday, 29 January 2027" },
  /** The one reminder email ("the wedding month is here"): 1 Feb 2027, 9:00 AM Central. */
  reminderAtISO: "2027-02-01T09:00:00-06:00",
  /** The reception card's photo (under /public). */
  receptionPhoto: { src: "/photos/reception.webp", width: 933, height: 1400 },
} as const;

export const COUPLE = `${SITE.bride.short} & ${SITE.groom.short}`;

export interface Photo {
  src: string;
  thumb: string;
  width: number;
  height: number;
  alt: string;
}

/* The photo ribbon reads public/gallery: see lib/gallery.ts. */
