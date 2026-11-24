import { SiteNav } from "@/components/SiteNav";
import { Journey } from "@/components/journey/Journey";
import { Events } from "@/components/Events";
import { Families } from "@/components/Families";
import { Rsvp } from "@/components/Rsvp";
import { Gallery } from "@/components/Gallery";
import { Footer } from "@/components/Footer";
import { ArtDefs, PattuBorder } from "@/components/journey/Art";

export default function Home() {
  return (
    <>
      <a
        href="#events"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-zari focus:px-4 focus:py-2 focus:text-kumkum-dark"
      >
        Skip to the celebrations
      </a>
      <ArtDefs />
      <SiteNav />
      <main>
        <Journey />
        {/* the page itself slides up over the end of the film as it folds away */}
        <div className="sandal-silk relative z-10 -mt-[14svh] overflow-hidden rounded-t-[32px] shadow-[0_-24px_60px_rgba(0,0,0,0.45)]">
          <PattuBorder height={30} />
          <Events />
          <PattuBorder height={30} />
          <Families />
          <PattuBorder height={30} />
          <Rsvp />
          <Gallery />
        </div>
      </main>
      <Footer />
    </>
  );
}
