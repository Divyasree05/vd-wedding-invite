import { SiteNav } from "@/components/SiteNav";
import { Envelope } from "@/components/Envelope";
import { Hero } from "@/components/Hero";
import { CoupleScene } from "@/components/CoupleScene";
import { Celebrations } from "@/components/Celebrations";
import { Photos } from "@/components/Photos";
import { Rsvp } from "@/components/Rsvp";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <a
        href="#events"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-kumkum focus:px-4 focus:py-2 focus:text-ivory"
      >
        Skip to the celebrations
      </a>
      <Envelope />
      <SiteNav />
      <main>
        <Hero />
        <CoupleScene />
        <Celebrations />
        <Photos />
        <Rsvp />
      </main>
      <Footer />
    </>
  );
}
