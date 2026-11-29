export const SITE = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://vd-gilt.vercel.app",
  hashtag: "#VDraasinaKatha",
  bride: {
    short: "Divya Sree",
    full: "Ramagiri Divya Sree",
    parents: "Ramagiri Ramakrishna & AnuRadha",
    relation: "D/o",
    family: "Ramagiri",
  },
  groom: {
    short: "Vineeth",
    full: "Pottabathini Vineeth",
    parents: "Pottabathini Arvind Kumar & Srilatha",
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

const P = (n: number, w: number, h: number, alt: string): Photo => {
  const id = `vd-${String(n).padStart(2, "0")}`;
  return { src: `/photos/${id}.webp`, thumb: `/photos/${id}-thumb.webp`, width: w, height: h, alt };
};

/** The couple's engagement photographs (web copies of /photos originals). */
export const PHOTOS: readonly Photo[] = [
  P(2, 1200, 1800, "Divya Sree and Vineeth standing together in front of the floral backdrop"),
  P(3, 1200, 1800, "Vineeth and Divya Sree laughing together"),
  P(9, 1200, 1800, "Vineeth seated, smiling"),
  P(6, 1800, 1200, "The couple on the floral stage"),
  P(7, 1200, 1800, "Divya Sree beside the jasmine strings"),
  P(10, 1200, 1800, "Divya Sree resting her head on Vineeth's shoulder"),
  P(11, 1200, 1800, "Their hands with the engagement rings"),
  P(5, 1200, 1800, "Vineeth and Divya Sree side by side"),
  P(8, 1200, 1800, "Divya Sree on the white and gold sofa"),
  P(13, 1800, 1349, "The couple walking in with family"),
  P(14, 1800, 1349, "Family blessings for Divya Sree"),
  P(15, 1800, 1349, "Family blessings for Vineeth"),
];
