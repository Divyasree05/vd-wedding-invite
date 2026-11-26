"use client";

import { useRef } from "react";
import { SITE } from "@/config/site";
import { useScrollVars } from "@/lib/scroll";
import { Birds, type BirdPath } from "./Birds";

// birds keep to the sky at the sides and above the names
const BIRDS: BirdPath[] = [
  { top: "13.4%", left: "-12%", from: ["0", "0"], to: ["62vw", "0.4vh"], size: 58, duration: 19, delay: -4, kind: "dove" },
  { top: "15.2%", left: "-15%", from: ["0", "0"], to: ["60vw", "0.2vh"], size: 40, duration: 21, delay: -5.2, kind: "dove", depth: 0.45 },
  { top: "13.8%", left: "106%", from: ["0", "0"], to: ["-62vw", "0.3vh"], size: 50, duration: 23, delay: -14, kind: "parakeet", flip: true },
  { top: "62%", left: "-10%", from: ["0", "0"], to: ["22vw", "-8vh"], size: 40, duration: 24, delay: -9, kind: "parakeet", depth: 0.5 },
  { top: "58%", left: "104%", from: ["0", "0"], to: ["-22vw", "-7vh"], size: 46, duration: 22, delay: -17, kind: "dove", flip: true, depth: 0.2 },
];

/**
 * The first page. A layered painting: sky, the couple's names, the gopuram,
 * the lotus pond and the carved arch in front. Scrolling walks you through
 * the arch towards the temple; the names sink down behind the gopuram and
 * the light opens into the next page.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  useScrollVars(ref);

  return (
    <section ref={ref} id="top" className="hero" aria-labelledby="hero-names">
      <div className="hero-stage">
        <Birds paths={BIRDS} className="hero-birds" />

        <div className="page-art hero-page">
          <div aria-hidden className="layer hero-sky" style={{ backgroundImage: "url(/art/hero/sky.webp)" }} />

          {/* the names live between the sky and the temple, so they sink behind it */}
          <div className="hero-names page-text inset-x-[7cqw] top-[22%]">
            <h1 id="hero-names" className="flex flex-col items-center">
              <span className="names-xl">{SITE.bride.short}</span>
              <span className="weds">weds</span>
              <span className="names-xl">{SITE.groom.short}</span>
            </h1>
          </div>

          <div aria-hidden className="layer hero-temple" style={{ backgroundImage: "url(/art/hero/temple.webp)" }} />
          <div aria-hidden className="layer hero-lotus hero-lotus-l" style={{ backgroundImage: "url(/art/hero/lotusL.webp)" }} />
          <div aria-hidden className="layer hero-lotus hero-lotus-r" style={{ backgroundImage: "url(/art/hero/lotusR.webp)" }} />
          <div className="layer hero-frame" style={{ backgroundImage: "url(/art/hero/frame.webp)" }}>
            <p className="om">|| Om Shree Ganeshaya Namaha ||</p>
          </div>

          <p className="hero-hint">
            <span>Scroll</span>
            <span aria-hidden className="hero-hint-line" />
          </p>
          <div aria-hidden className="hero-bloom" />
        </div>
      </div>
    </section>
  );
}
