"use client";

import { useEffect, useRef } from "react";

/**
 * A slim scroll thumb on the right edge for phones (their own indicator only
 * flashes while a finger is moving). Faint at rest, a little stronger while
 * scrolling, hidden on the envelope screen.
 */
export function ScrollCue() {
  const thumb = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = thumb.current;
    const w = wrap.current;
    if (!t || !w) return;
    let raf = 0;
    let idle = 0;
    const paint = () => {
      raf = 0;
      const doc = document.documentElement;
      const sealed = doc.dataset.invite !== "open";
      const vh = window.innerHeight;
      const max = doc.scrollHeight - vh;
      if (sealed || max <= 0) {
        w.dataset.show = "";
        return;
      }
      const track = vh - 24;
      const h = Math.max(36, Math.round((vh / doc.scrollHeight) * track));
      const y = Math.round((window.scrollY / max) * (track - h));
      t.style.height = `${h}px`;
      t.style.transform = `translate3d(0, ${y}px, 0)`;
      w.dataset.show = "true";
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
      w.dataset.active = "true";
      window.clearTimeout(idle);
      idle = window.setTimeout(() => delete w.dataset.active, 900);
    };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("invite:open", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(idle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("invite:open", onScroll);
    };
  }, []);

  return (
    <div ref={wrap} aria-hidden className="scroll-cue">
      <div ref={thumb} className="scroll-cue-thumb" />
    </div>
  );
}
