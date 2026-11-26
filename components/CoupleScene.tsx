"use client";

import { useRef, useState, type CSSProperties } from "react";
import { SITE } from "@/config/site";
import { useOnceInView, useScrollVars } from "@/lib/scroll";
import { Petals } from "./Petals";

// positions in the 1080×1920 painting (cut out of procession.webp)
const W = 1080;
const H = 1920;
const BELLS = [
  { x: 399, y: 131, w: 46, h: 70 },
  { x: 636, y: 124, w: 48, h: 76 },
  { x: 246, y: 230, w: 46, h: 77 },
  { x: 788, y: 225, w: 46, h: 76 },
  { x: 88, y: 363, w: 50, h: 73 },
  { x: 942, y: 361, w: 50, h: 74 },
];
const PEOPLE = [
  { x: 40, y: 1408, w: 82, h: 205 },
  { x: 122, y: 1413, w: 140, h: 200 },
  { x: 262, y: 1412, w: 130, h: 201 },
  { x: 392, y: 1284, w: 360, h: 329 },
  { x: 752, y: 1447, w: 200, h: 166 },
  { x: 952, y: 1428, w: 113, h: 185 },
];
const box = (b: { x: number; y: number; w: number; h: number }): CSSProperties => ({
  left: `${(b.x / W) * 100}%`,
  top: `${(b.y / H) * 100}%`,
  width: `${(b.w / W) * 100}%`,
  height: `${(b.h / H) * 100}%`,
});

/** The couple and their parents, under the toranam, as the baraat walks in. */
export function CoupleScene() {
  const ref = useRef<HTMLElement>(null);
  const [shower, setShower] = useState(false);
  useScrollVars(ref);
  useOnceInView(ref, () => setShower(true), 0.45);
  const { bride, groom } = SITE;

  return (
    <section ref={ref} id="couple" className="chapter chapter-first" aria-labelledby="couple-title">
      <div className="page-art chapter-page" style={{ backgroundImage: "url(/art/couple/base.webp)" }}>
        {BELLS.map((b, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} src={`/art/couple/bell${i}.webp`} alt="" aria-hidden className="bell" style={{ ...box(b), animationDelay: `${i * 0.37}s` }} />
        ))}

        <div className="page-text top-[22%]">
          <p className="t-serif-m">With the blessings of our families, we request the honour of your presence at the wedding celebration of</p>
          <h2 id="couple-title" className="names-l mt-[4cqw]">
            {bride.short}
          </h2>
          <p className="t-serif-s mt-[1.2cqw]">
            {bride.relation} {bride.parents}
          </p>
          <p className="weds my-[2.2cqw]">with</p>
          <h2 className="names-l">{groom.short}</h2>
          <p className="t-serif-s mt-[1.2cqw]">
            {groom.relation} {groom.parents}
          </p>
        </div>

        {/* the baraat walks forward as you scroll */}
        <div aria-hidden className="procession">
          <div className="procession-walk">
            {PEOPLE.map((p, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={`/art/couple/person${i}.webp`} alt="" className="walker" style={{ ...box(p), animationDelay: `${-i * 0.29}s` }} />
            ))}
            <span className="procession-shadow" />
          </div>
        </div>

        <Petals play={shower} count={40} seed={11} />
      </div>
    </section>
  );
}
