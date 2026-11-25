import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { scriptFont, serifFont, capsFont, teluguFont } from "@/lib/fonts";
import { SITE } from "@/config/site";
import { MUHURTHAM } from "@/config/events";
import "./globals.css";

const title = `${SITE.bride.short} weds ${SITE.groom.short} · ${SITE.hashtag}`;
const description = `You're invited to the wedding of ${SITE.bride.short} and ${SITE.groom.short} — ${MUHURTHAM.displayDate}, ${MUHURTHAM.venueName}, ${MUHURTHAM.city}.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title,
  description,
  // Invite-only: keep it out of search engines.
  robots: { index: false, follow: false },
  openGraph: { title, description, siteName: title, type: "website", images: ["/art/cover.webp"] },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#f7efd8",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${scriptFont.variable} ${serifFont.variable} ${capsFont.variable} ${teluguFont.variable}`}
    >
      <body className="paper">{children}</body>
    </html>
  );
}
