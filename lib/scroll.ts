"use client";

import { useEffect, type RefObject } from "react";

/**
 * One requestAnimationFrame loop for the whole page. Every registered
 * element gets three CSS variables, updated as you scroll:
 *   --p    0→1 while a tall sticky section scrolls through (hero, chapters)
 *   --in   0→1 as the element rises into view (bottom → middle of screen)
 *   --out  0→1 as it leaves through the top
 * CSS turns those into the camera moves and page-to-page transitions.
 */
type Entry = { el: HTMLElement; last: string };
const entries = new Set<Entry>();
let raf = 0;
let listening = false;

const clamp = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

function frame() {
  raf = 0;
  const vh = window.innerHeight;
  for (const e of entries) {
    const r = e.el.getBoundingClientRect();
    if (r.bottom < -vh || r.top > vh * 2) continue;
    const span = r.height - vh;
    const p = span > 0 ? clamp(-r.top / span) : clamp(1 - r.bottom / (vh + r.height));
    const inn = clamp((vh - r.top) / (vh * 0.65));
    const out = clamp((vh * 0.9 - r.bottom) / (vh * 0.9));
    const key = `${p.toFixed(3)}|${inn.toFixed(3)}|${out.toFixed(3)}`;
    if (key === e.last) continue;
    e.last = key;
    e.el.style.setProperty("--p", p.toFixed(4));
    e.el.style.setProperty("--in", inn.toFixed(4));
    e.el.style.setProperty("--out", out.toFixed(4));
  }
}

function schedule() {
  if (!raf) raf = requestAnimationFrame(frame);
}

export function useScrollVars(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--p", "0");
      el.style.setProperty("--in", "1");
      el.style.setProperty("--out", "0");
      return;
    }
    const entry: Entry = { el, last: "" };
    entries.add(entry);
    if (!listening) {
      listening = true;
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
    }
    schedule();
    return () => {
      entries.delete(entry);
    };
  }, [ref]);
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
    // cb is intentionally captured once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, threshold]);
}
