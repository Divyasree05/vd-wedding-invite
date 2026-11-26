import { Playfair_Display, Cormorant_Garamond, Cinzel, Gurajada } from "next/font/google";

/** Grand, high-contrast italic for the couple's names and section titles. */
export const scriptFont = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--nf-script",
  display: "swap",
});

/** Classic serif for everything you read. */
export const serifFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--nf-serif",
  display: "swap",
});

/** Small engraved capitals for kickers and labels. */
export const capsFont = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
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
