"use client";

import { useEffect, useRef } from "react";
import { SITE } from "@/config/site";
import { Flock, Motes } from "./Ambience";

/**
 * The first page: "Divya Sree weds Vineeth" in the painted sky above the
 * temple. Scrolling glides into the gopuram while the names drift down into
 * it. One variable (--p, 0→1 through the section) drives the whole move.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      el.style.setProperty("--p", p.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={ref} id="top" className="hero" aria-labelledby="hero-names">
      <div className="hero-stage">
        <div aria-hidden className="scene-backdrop" style={{ backgroundImage: "url(/art/cover.webp)" }} />
        {/* birds at the sides of the page, never over the names */}
        <Flock top="18%" left="0" from={["-10vw", "0"]} to={["30vw", "-6vh"]} duration={30} />
        <Flock top="30%" left="70vw" from={["0", "0"]} to={["34vw", "-8vh"]} duration={34} delay={-12} scale={0.8} />
        <Flock top="55%" left="-6vw" from={["0", "0"]} to={["28vw", "-10vh"]} duration={38} delay={-22} scale={0.7} />

        <div className="page-art overflow-hidden">
          <div aria-hidden className="hero-art absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url(/art/cover.webp)" }}>
            <span className="sun-glow" />
          </div>
          <Motes count={10} />

          {/* between the painted birds (above) and the gopuram (below) */}
          <div className="hero-names page-text inset-x-[8cqw] top-[24.5%]">
            <h1 id="hero-names" className="flex flex-col items-center">
              <span className="script text-[13.5cqw] leading-[0.95] text-kumkum">{SITE.bride.short}</span>
              <span className="font-serif text-[5.5cqw] italic leading-tight text-zari-deep">weds</span>
              <span className="script text-[13.5cqw] leading-[0.95] text-kumkum">{SITE.groom.short}</span>
            </h1>
          </div>

          <p className="hero-hint t-caps absolute inset-x-0 bottom-[5%] text-center text-ink-soft">Scroll ↓</p>
        </div>
      </div>
    </section>
  );
}
