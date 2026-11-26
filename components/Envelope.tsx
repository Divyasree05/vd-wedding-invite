"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { SITE } from "@/config/site";
import { configureMusic, playMusic } from "@/lib/music";

type Stage = "sealed" | "opening" | "rising" | "filling" | "gone";

/** A gold-leaf "VD" pressed into deep red wax. */
function Seal() {
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full overflow-visible" aria-hidden>
      <defs>
        <radialGradient id="wax" cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#c23a4e" />
          <stop offset="0.45" stopColor="#951c34" />
          <stop offset="1" stopColor="#5c0d1f" />
        </radialGradient>
        <radialGradient id="wax-in" cx="0.6" cy="0.7" r="0.7">
          <stop offset="0" stopColor="#8a1830" />
          <stop offset="1" stopColor="#6a1024" />
        </radialGradient>
        <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1c1" />
          <stop offset="0.35" stopColor="#e7c46e" />
          <stop offset="0.7" stopColor="#b8862e" />
          <stop offset="1" stopColor="#f3d98d" />
        </linearGradient>
        <filter id="seal-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#2a0710" floodOpacity="0.55" />
        </filter>
      </defs>
      <g filter="url(#seal-shadow)">
        {/* the poured wax, with its uneven rim */}
        <path
          d="M60 4c9 0 13 6 21 7 9 2 15 8 19 16 4 7 13 12 14 22 1 9-4 14-5 22-2 10-6 16-13 22-7 6-11 13-21 15-8 2-12 8-21 7-9-1-14-6-22-9-9-3-17-7-21-16-4-8-3-14-6-22-3-9-4-15 0-24 4-8 10-12 15-19 6-7 11-12 20-15 7-2 11-6 20-6Z"
          fill="url(#wax)"
        />
        {/* the pressed die */}
        <circle cx="60" cy="61" r="36" fill="url(#wax-in)" />
        <circle cx="60" cy="61" r="36" fill="none" stroke="#3c0614" strokeOpacity="0.55" strokeWidth="2" />
        <circle cx="60" cy="60" r="35" fill="none" stroke="#e0a2ad" strokeOpacity="0.28" strokeWidth="1" />
        <circle cx="60" cy="61" r="30" fill="none" stroke="url(#leaf)" strokeWidth="1.2" strokeDasharray="1.5 3" />
        {/* embossed letters, gold leaf */}
        <text x="60" y="75" textAnchor="middle" fontFamily="var(--font-script)" fontStyle="italic" fontWeight="600" fontSize="40" fill="#3c0614" opacity="0.6">
          VD
        </text>
        <text x="60" y="73.5" textAnchor="middle" fontFamily="var(--font-script)" fontStyle="italic" fontWeight="600" fontSize="40" fill="url(#leaf)">
          VD
        </text>
        {/* light on the wax */}
        <path d="M30 34c6-9 16-15 28-16" stroke="#fff" strokeOpacity="0.32" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M88 92c-5 5-11 8-18 9" stroke="#fff" strokeOpacity="0.12" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** The first page as a still, printed on the card inside the envelope. */
function CardFace() {
  return (
    <>
      <span className="layer" style={{ backgroundImage: "url(/art/hero/sky.webp)" }} />
      <span className="page-text inset-x-[7cqw] top-[22%]">
        <span className="names-xl">{SITE.bride.short}</span>
        <span className="weds">weds</span>
        <span className="names-xl">{SITE.groom.short}</span>
      </span>
      <span className="layer" style={{ backgroundImage: "url(/art/hero/temple.webp)" }} />
      <span className="layer" style={{ backgroundImage: "url(/art/hero/lotusL.webp)" }} />
      <span className="layer" style={{ backgroundImage: "url(/art/hero/lotusR.webp)" }} />
      <span className="layer" style={{ backgroundImage: "url(/art/hero/frame.webp)" }}>
        <span className="om">|| Om Shree Ganeshaya Namaha ||</span>
      </span>
    </>
  );
}

/**
 * The invitation arrives as a silk envelope sealed in wax. A tap breaks the
 * seal, the flap folds back, the card slides out and grows into the first
 * page, and the song begins. Links straight to a section (#rsvp…) skip it.
 */
export function Envelope() {
  const [stage, setStage] = useState<Stage>("sealed");
  const [fill, setFill] = useState<CSSProperties>({});
  const timers = useRef<number[]>([]);
  const openBtn = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    configureMusic(SITE.song);
    if (window.location.hash) {
      const t = window.setTimeout(() => setStage("gone"), 0);
      return () => window.clearTimeout(t);
    }
    document.documentElement.style.overflow = "hidden";
    openBtn.current?.focus({ preventScroll: true });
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
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStage("gone");
      return;
    }
    // where the card must go to become the first page exactly
    const el = card.current;
    const r = el?.getBoundingClientRect();
    if (el && r) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const pageW = Math.min(vw, (vh * 9) / 16);
      const narrow = vw / vh < 9 / 16;
      const targetW = narrow ? Math.max(vw, (vh * 9) / 16) : pageW;
      // layout width: unaffected by the envelope's gentle float tilt
      const s = targetW / el.offsetWidth;
      setFill({
        "--fx": `${vw / 2 - (r.left + r.width / 2)}px`,
        "--fy": `${vh / 2 - (r.top + r.height / 2)}px`,
        "--fs": s.toFixed(4),
      } as CSSProperties);
    }
    setStage("opening");
    const at = (ms: number, s: Stage) => timers.current.push(window.setTimeout(() => setStage(s), ms));
    at(620, "rising");
    at(1350, "filling");
    at(2150, "gone");
  }

  return (
    <div
      className="intro"
      data-stage={stage}
      style={fill}
      role="dialog"
      aria-modal={stage !== "gone"}
      aria-label="Wedding invitation envelope"
      aria-hidden={stage === "gone"}
    >
      <div aria-hidden className="intro-light" />
      <div aria-hidden className="intro-mandala" />

      <div className="intro-col">
        <div className="intro-words">
          <p className="intro-kicker">Wedding Invitation of</p>
          <p className="intro-monogram">VD</p>
        </div>

        <button ref={openBtn} type="button" onClick={open} className="envelope" aria-label="Open the invitation">
          <span className="env-back" />
          <span ref={card} className="env-card">
            <CardFace />
          </span>
          <span className="env-pocket">
            <svg className="env-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
              <defs>
                <linearGradient id="zari" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#f6e2a6" />
                  <stop offset="0.4" stopColor="#c99a45" />
                  <stop offset="0.7" stopColor="#f3d98d" />
                  <stop offset="1" stopColor="#a87a2e" />
                </linearGradient>
              </defs>
              {/* folds of the side and bottom flaps */}
              <path d="M0 100 L50 86 L100 100" fill="none" stroke="#2a0510" strokeOpacity="0.35" strokeWidth="0.9" vectorEffect="non-scaling-stroke" />
              <path d="M0 100 L50 86 L100 100" fill="none" stroke="url(#zari)" strokeOpacity="0.55" strokeWidth="0.6" transform="translate(0 0.4)" />
              {/* woven zari border */}
              <rect x="3.2" y="2" width="93.6" height="96" fill="none" stroke="url(#zari)" strokeWidth="0.9" />
              <rect x="4.6" y="2.9" width="90.8" height="94.2" fill="none" stroke="url(#zari)" strokeWidth="0.35" strokeDasharray="0.6 0.8" />
            </svg>
            <span className="env-foil">
              <span className="env-foil-caps">
                {SITE.bride.family} &amp; {SITE.groom.family} Families&rsquo;
              </span>
              <span className="env-foil-title">Wedding Invitation</span>
            </span>
          </span>
          <span className="env-flap">
            <span className="env-flap-front" />
            <span className="env-flap-back" />
          </span>
          <span className="env-seal">
            <Seal />
          </span>
        </button>

        <p className="intro-words intro-hint">Tap the envelope to open</p>
      </div>
    </div>
  );
}
