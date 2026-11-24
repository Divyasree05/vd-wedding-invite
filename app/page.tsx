import { SiteNav } from "@/components/SiteNav";
import { Hero } from "@/components/Hero";
import { Countdown } from "@/components/Countdown";
import { Events } from "@/components/Events";
import { Families } from "@/components/Families";
import { Rsvp } from "@/components/Rsvp";
import { Gallery } from "@/components/Gallery";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <a
        href="#events"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-leaf focus:px-4 focus:py-2 focus:text-rice"
      >
        Skip to the celebrations
      </a>
      <SiteNav />
      <main>
        <Hero />
        <Countdown />
        <Events />
        <Families />
        <Rsvp />
        <Gallery />
      </main>
      <Footer />
    </>
  );
}
