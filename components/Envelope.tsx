"use client";

import { useEffect, useRef, useState } from "react";
import { SITE } from "@/config/site";
import { configureMusic, playMusic } from "@/lib/music";
import { Flock } from "./Ambience";

type Stage = "sealed" | "opening" | "rising" | "filling" | "gone";

/** The gold #VD wax seal. */
function Seal() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="seal-wax" cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#c8475f" />
          <stop offset="0.55" stopColor="#9c2a4b" />
          <stop offset="1" stopColor="#6d1a33" />
        </radialGradient>
      </defs>
      <path
        d="M50 3 C60 3 64 9 72 10 C81 12 86 19 89 27 C93 35 97 40 96 50 C95 60 92 64 89 72 C85 81 79 86 71 90 C63 94 59 97 50 97 C41 97 36 93 28 90 C20 86 14 81 11 72 C7 64 4 59 4 50 C4 41 8 35 11 27 C15 19 20 13 28 10 C36 7 40 3 50 3 Z"
        fill="url(#seal-wax)"
      />
      <circle cx="50" cy="50" r="33" fill="none" stroke="#e4cc8e" strokeOpacity="0.7" strokeWidth="1.4" />
      <circle cx="50" cy="50" r="29" fill="none" stroke="#e4cc8e" strokeOpacity="0.35" strokeWidth="0.8" />
      <text
        x="50"
        y="58"
        textAnchor="middle"
        fontFamily="var(--font-script)"
        fontSize="30"
        fill="#f3dfa8"
      >
        VD
      </text>
      <path d="M30 28 C34 24 40 22 46 22" stroke="#fff" strokeOpacity="0.25" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/**
 * The invitation arrives sealed. A tap breaks the gold #VD seal, the flap
 * lifts, the card rises out of the envelope and grows into the first page,
 * and the song begins. Links straight to a section (#rsvp…) skip it.
 */
export function Envelope() {
  const [stage, setStage] = useState<Stage>("sealed");
  const timers = useRef<number[]>([]);
  const openBtn = useRef<HTMLButtonElement>(null);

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
    setStage("opening");
    const at = (ms: number, s: Stage) => timers.current.push(window.setTimeout(() => setStage(s), ms));
    at(850, "rising");
    at(2300, "filling");
    at(3200, "gone");
  }

  function skip() {
    timers.current.forEach((t) => window.clearTimeout(t));
    setStage("gone");
  }

  return (
    <div
      className="intro paper"
      data-stage={stage}
      role="dialog"
      aria-modal={stage !== "gone"}
      aria-label="Wedding invitation envelope"
      aria-hidden={stage === "gone"}
    >
      <div aria-hidden className="scene-backdrop" style={{ backgroundImage: "url(/art/cover.webp)", opacity: 0.35 }} />
      <Flock top="12%" left="4vw" from={["0", "0"]} to={["26vw", "-5vh"]} duration={28} />
      <Flock top="70%" left="72vw" from={["0", "0"]} to={["24vw", "-8vh"]} duration={32} delay={-14} scale={0.8} />

      <div className="flex flex-col items-center gap-6 px-4 text-center">
        <div className="intro-words">
          <p className="caps text-zari-deep">{SITE.bride.family} &amp; {SITE.groom.family} families</p>
          <p className="script mt-2 text-[clamp(2.75rem,9vw,4rem)] text-kumkum">You&rsquo;re invited</p>
        </div>

        <button
          ref={openBtn}
          type="button"
          onClick={open}
          className="envelope"
          aria-label="Open the invitation"
        >
          <span className="env-back" />
          <span className="env-liner" />
          <span className="env-card" style={{ backgroundImage: "url(/art/cover.webp)" }}>
            <span className="absolute inset-x-0 top-[24%] flex flex-col items-center">
              <span className="script text-[11cqw] leading-none text-kumkum">{SITE.bride.short}</span>
              <span className="text-[4.5cqw] italic text-zari-deep">weds</span>
              <span className="script text-[11cqw] leading-none text-kumkum">{SITE.groom.short}</span>
            </span>
          </span>
          <span className="env-front" />
          <span className="env-flap" />
          <span className="env-seal">
            <Seal />
          </span>
        </button>

        <div className="intro-words flex flex-col items-center gap-2">
          <p className="text-[1.15rem] italic text-ink-soft">Tap the envelope to open your invitation</p>
          <button type="button" onClick={skip} className="min-h-11 px-4 text-[0.95rem] text-ink-soft underline underline-offset-4">
            Skip the opening
          </button>
        </div>
      </div>
    </div>
  );
}
