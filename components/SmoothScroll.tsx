"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Soft, weighted scrolling like the reference site (Lenis, ~1s glide).
 * Touch keeps the phone's own scrolling. Paused while the envelope covers
 * the page (html overflow hidden), and off under reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    // always start at the top (the envelope), unless a link points at a section
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (!window.location.hash) window.scrollTo(0, 0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.1, anchors: { offset: -72 } });
    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const html = document.documentElement;
    const sync = () => (html.style.overflow === "hidden" ? lenis.stop() : lenis.start());
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(html, { attributes: true, attributeFilter: ["style"] });
    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      lenis.destroy();
    };
  }, []);
  return null;
}
