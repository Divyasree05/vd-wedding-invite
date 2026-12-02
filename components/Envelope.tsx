"use client";

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { SITE } from "@/config/site";
import { configureMusic, playMusic } from "@/lib/music";

type Stage = "sealed" | "leaving" | "gone";

/** A wavy hand-drawn border, like the one printed on the envelope. */
function wavyRect(w: number, h: number, inset: number, amp: number, period: number) {
  const pts: string[] = [];
  const side = (x0: number, y0: number, x1: number, y1: number) => {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(2, Math.round(len / (period / 8)));
    const nx = -(y1 - y0) / len;
    const ny = (x1 - x0) / len;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const s = Math.sin((t * len * 2 * Math.PI) / period) * amp;
      pts.push(`${(x0 + (x1 - x0) * t + nx * s).toFixed(2)} ${(y0 + (y1 - y0) * t + ny * s).toFixed(2)}`);
    }
  };
  const a = inset;
  side(a, a, w - a, a);
  side(w - a, a, w - a, h - a);
  side(w - a, h - a, a, h - a);
  side(a, h - a, a, a);
  return `M${pts.join(" L")} Z`;
}
const BORDER = wavyRect(136, 100, 6, 0.9, 5);

/**
 * The invitation, as two printed maroon cards on the table: the envelope with
 * the couple's feet, and the card beneath it. A tap lifts them away into warm
 * light while the first page builds itself. Links straight to a section
 * (#rsvp…) skip it.
 */
export function Envelope() {
  // the opening screen's pictures jump the queue ahead of the first-page art
  preload("/art/envelope-knot.webp", { as: "image", fetchPriority: "high" });
  preload("/art/linen-2.webp", { as: "image", fetchPriority: "high" });
  preload("/art/liner.webp", { as: "image", fetchPriority: "high" });
  const [stage, setStage] = useState<Stage>("sealed");
  const timers = useRef<number[]>([]);
  const openBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    configureMusic(SITE.song);
    const reveal = () => {
      document.documentElement.dataset.invite = "open";
      window.dispatchEvent(new Event("invite:open"));
    };
    if (window.location.hash) {
      const t = window.setTimeout(() => {
        reveal();
        setStage("gone");
      }, 0);
      return () => window.clearTimeout(t);
    }
    document.documentElement.style.overflow = "hidden";
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  useEffect(() => {
    if (stage === "gone") document.documentElement.style.overflow = "";
  }, [stage]);

  function open() {
    if (stage !== "sealed") return;
    void playMusic();
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    const reveal = () => {
      document.documentElement.dataset.invite = "open";
      window.dispatchEvent(new Event("invite:open"));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      reveal();
      setStage("gone");
      return;
    }
    setStage("leaving");
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    at(380, reveal);
    at(1250, () => setStage("gone"));
  }

  return (
    <div className="intro" data-stage={stage} role="dialog" aria-modal={stage !== "gone"} aria-label="Wedding invitation" aria-hidden={stage === "gone"}>
      <div aria-hidden className="intro-mandala" />
      <div aria-hidden className="intro-light" />

      <div className="intro-col">
        <button ref={openBtn} type="button" onClick={open} className="invite-stack" aria-label="Open the wedding invitation" tabIndex={-1}>
          {/* the card beneath */}
          <span className="inv-card inv-back">
            <svg viewBox="0 0 136 100" preserveAspectRatio="none" className="inv-border" aria-hidden>
              <path d={BORDER} fill="none" stroke="#d77c86" strokeWidth="0.55" vectorEffect="non-scaling-stroke" />
            </svg>
            <span className="inv-back-title">#VDraasinakatha</span>
          </span>
          {/* the envelope */}
          <span className="inv-card inv-front">
            <span className="inv-front-title">
              <span className="inv-front-kicker">రామగిరి &amp; పొట్టబత్తిని వారి</span>
              <span className="inv-front-main">పెండ్లిపిలుపు</span>
            </span>
          </span>
        </button>

        <p className="tap-pill">
          <span className="tap-line" aria-hidden />
          <button type="button" onClick={open} className="tap-text">
            Tap to Open
          </button>
          <span className="tap-line tap-line-r" aria-hidden />
        </p>
      </div>
    </div>
  );
}
