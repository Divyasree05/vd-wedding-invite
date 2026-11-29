"use client";

import { useEffect, useState } from "react";

/**
 * A small "Scroll to begin" pill at the bottom of the first page. It rises in
 * once the names have settled after the envelope opens, and fades away for
 * good the moment the guest starts scrolling.
 */
export function ScrollHint() {
  const [state, setState] = useState<"hidden" | "shown" | "done">("hidden");

  useEffect(() => {
    let timer = 0;
    const scrolled = () => window.scrollY > 40;
    const show = () => {
      window.clearTimeout(timer);
      // the names finish turning in about 3.4s after the envelope lifts
      timer = window.setTimeout(() => setState((s) => (s === "hidden" && !scrolled() ? "shown" : s)), 3400);
    };
    const onScroll = () => {
      if (scrolled()) {
        setState("done");
        window.clearTimeout(timer);
        window.removeEventListener("scroll", onScroll);
      }
    };
    if (document.documentElement.dataset.invite === "open") show();
    window.addEventListener("invite:open", show);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("invite:open", show);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="scroll-hint" data-state={state} aria-hidden>
      <span className="scroll-hint-text">Scroll to begin</span>
      <svg className="scroll-hint-arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 9l6 6 6-6" />
      </svg>
    </div>
  );
}
