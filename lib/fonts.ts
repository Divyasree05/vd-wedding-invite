import { Pinyon_Script, Cormorant_Garamond, Cinzel, Gurajada } from "next/font/google";

/** Flowing script for the couple's names and section titles (as in the painted invites). */
export const scriptFont = Pinyon_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--nf-script",
  display: "swap",
});

/** Classic serif for everything you read. */
export const serifFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--nf-serif",
  display: "swap",
});

/** Small engraved capitals for kickers and labels. */
export const capsFont = Cinzel({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--nf-caps",
  display: "swap",
});

/** Telugu accents. */
export const teluguFont = Gurajada({
  subsets: ["telugu"],
  weight: "400",
  variable: "--nf-telugu",
  display: "swap",
});
