export const SITE = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://divi-wedding.vercel.app",
  /** Placeholder — the couple has not chosen their hashtag yet. */
  hashtag: "#DiVi",
  groom: {
    short: "Vineeth",
    full: "Pottabathini Vineeth",
    parents: "Aravind & Srilatha Pottabathini",
    relation: "S/O",
    family: "Pottabathini",
  },
  bride: {
    short: "Divya Sree",
    full: "Ramagiri Divya Sree",
    parents: "Ramakrishna & AnuRadha Ramagiri",
    relation: "D/O",
    family: "Ramagiri",
  },
  /** Path under /public, e.g. "/audio/our-song.mp3". null hides the music button. */
  song: null as string | null,
  /** Couple photos under /public/photos. Empty shows the "coming soon" panel. */
  photos: [] as { src: string; alt: string; width: number; height: number }[],
} as const;

export const COUPLE = `${SITE.groom.short} & ${SITE.bride.short}`;
