import { Fraunces, Instrument_Sans, Gurajada } from "next/font/google";

/** Display: names, headings, big numerals. Soft, warm optical serif. */
export const displayFont = Fraunces({
  subsets: ["latin"],
  weight: "variable",
  axes: ["SOFT", "opsz"],
  style: ["normal", "italic"],
  variable: "--nf-display",
  display: "swap",
});

/** Body, labels, form controls. */
export const bodyFont = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--nf-body",
  display: "swap",
});

/** Telugu accents only. */
export const teluguFont = Gurajada({
  subsets: ["telugu"],
  weight: "400",
  variable: "--nf-telugu",
  display: "swap",
});
