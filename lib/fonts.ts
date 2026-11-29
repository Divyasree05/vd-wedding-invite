import { Gilda_Display, Crimson_Pro, Pinyon_Script, Carattere, Noto_Serif_Telugu, Inter, Cinzel, Kalnia } from "next/font/google";

/** Elegant upright display serif for the couple's names and titles. */
export const scriptFont = Gilda_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--nf-script",
  display: "swap",
  preload: false, // not on the opening screen; fetched when first used
});

/** A calligraphic touch, used sparingly ("weds", the envelope). */
export const flourishFont = Pinyon_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--nf-flourish",
  display: "swap",
  preload: false, // not on the opening screen; fetched when first used
});

/** Book serif for everything you read (close to Minion). */
export const serifFont = Crimson_Pro({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--nf-serif",
  display: "swap",
});

/** The flowing "weds" / "with" (as on the reference). */
export const carattereFont = Carattere({
  subsets: ["latin"],
  weight: "400",
  variable: "--nf-carattere",
  display: "swap",
});

/** Telugu lines (Ganesha namah, the shloka, event titles). */
export const teluguFont = Noto_Serif_Telugu({
  subsets: ["telugu"],
  weight: ["400", "500"],
  variable: "--nf-telugu",
  display: "swap",
  preload: false, // not on the opening screen; fetched when first used
});

/** The countdown digits. */
export const interFont = Inter({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--nf-inter",
  display: "swap",
  preload: false, // not on the opening screen; fetched when first used
});

/** High-contrast display serif with curled terminals: the couple's names on the first page. */
export const namesFont = Kalnia({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--nf-names",
  display: "swap",
});

/** Roman inscriptional capitals for the envelope cards: grand, carved, upright. */
export const regalFont = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--nf-regal",
  display: "swap",
});
