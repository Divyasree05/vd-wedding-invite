import { SiteNav } from "@/components/SiteNav";
import { Envelope } from "@/components/Envelope";
import { Story } from "@/components/Story";
import { CountdownScene } from "@/components/CountdownScene";
import { Photos } from "@/components/Photos";
import { Rsvp } from "@/components/Rsvp";
import { Footer } from "@/components/Footer";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ScrollCue } from "@/components/ScrollCue";
import { ScrollHint } from "@/components/ScrollHint";
import { getGalleryPhotos } from "@/lib/gallery";

export default async function Home() {
  const photos = await getGalleryPhotos();
  return (
    <>
      <a
        href="#couple"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-kumkum focus:px-4 focus:py-2 focus:text-ivory"
      >
        Skip to the celebrations
      </a>
      <SmoothScroll />
      <ScrollCue />
      <ScrollHint />
      <Envelope />
      <SiteNav />
      <main>
        <Story />
        <Photos photos={photos} />
        <Rsvp />
        <CountdownScene />
      </main>
      <Footer />
    </>
  );
}
