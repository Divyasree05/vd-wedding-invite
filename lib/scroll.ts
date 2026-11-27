"use client";

import { useEffect, type RefObject } from "react";

/*
 * Scroll-linked motion, kept cheap for phones: one requestAnimationFrame
 * loop, and each subscriber writes transforms straight onto the few small
 * layers it moves (no CSS variables cascading through whole sections).
 */
type Sub = { el: HTMLElement; fn: (p: number) => void; last: number };
const subs = new Set<Sub>();
let raf = 0;
let bound = false;

const clamp = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

function frame() {
  raf = 0;
  const vh = window.innerHeight;
  for (const s of subs) {
    const r = s.el.getBoundingClientRect();
    if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) continue;
    const span = r.height - vh;
    // tall sections: 0→1 while pinned; short ones: 0→1 from entering to leaving
    const p = span > 1 ? clamp(-r.top / span) : clamp((vh - r.top) / (vh + r.height));
    if (Math.abs(p - s.last) < 0.0005) continue;
    s.last = p;
    s.fn(p);
  }
}
function schedule() {
  if (!raf) raf = requestAnimationFrame(frame);
}

/** Calls `fn(progress)` on every frame the element's scroll progress changes. */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, fn: (p: number) => void, span?: number) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      fn(0);
      return;
    }
    const sub: Sub = { el, fn, last: -1 };
    subs.add(sub);
    if (!bound) {
      bound = true;
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
    }
    schedule();
    return () => {
      subs.delete(sub);
    };
    // fn is stable per component (defined with refs only)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, span]);
}

/** Sets data-in="true" once the element is well into view (CSS does the reveal). */
export function useReveal(ref: RefObject<HTMLElement | null>, threshold = 0.18) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.in = "true";
            io.unobserve(e.target);
          }
        }
      },
      { threshold, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    el.querySelectorAll<HTMLElement>("[data-reveal]").forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [ref, threshold]);
}

/** Fires once when the element first comes well into view. */
export function useOnceInView(ref: RefObject<HTMLElement | null>, cb: () => void, threshold = 0.35) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          cb();
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, threshold]);
}
