import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { displayFont, bodyFont, teluguFont } from "@/lib/fonts";
import { SITE, COUPLE } from "@/config/site";
import { MUHURTHAM } from "@/config/events";
import "./globals.css";

const title = `${COUPLE} — Wedding Invitation`;
const description = `${SITE.groom.full} & ${SITE.bride.full} are getting married — ${MUHURTHAM.displayDate}, ${MUHURTHAM.city}.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title,
  description,
  // Invite-only: keep it out of search engines.
  robots: { index: false, follow: false },
  openGraph: { title, description, siteName: title, type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#9e3f22",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${bodyFont.variable} ${teluguFont.variable}`}
    >
      <body className="sandal-silk">{children}</body>
    </html>
  );
}
