"use client";

import { useEffect, useState, type CSSProperties } from "react";

const SPRITES = Array.from({ length: 22 }, (_, i) => `/art/petals/p${i}.webp`);

type Petal = { id: number; src: string; x: number; size: number; dur: number; delay: number; sway: number; spin: number; tilt: number };

// small deterministic random so server and client agree
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makePetals(count: number, seed: number): Petal[] {
  const r = rng(seed);
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    src: SPRITES[Math.floor(r() * SPRITES.length)],
    x: r() * 100,
    size: 14 + r() * 18,
    dur: 5.5 + r() * 4,
    delay: r() * 2.8,
    sway: 20 + r() * 50,
    spin: 360 + r() * 540,
    tilt: r() * 360,
  }));
}

/**
 * A shower of real flower petals. Plays once when `play` turns true
 * (or keeps falling gently when `loop` is set). Hidden under reduced motion.
 */
export function Petals({ play, count = 34, seed = 7, loop = false, className = "" }: { play: boolean; count?: number; seed?: number; loop?: boolean; className?: string }) {
  const [petals, setPetals] = useState<Petal[] | null>(null);

  useEffect(() => {
    if (!play) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t0 = window.setTimeout(() => setPetals(makePetals(count, seed)), 0);
    if (loop) return () => window.clearTimeout(t0);
    const t1 = window.setTimeout(() => setPetals(null), 13000);
    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t1);
    };
  }, [play, count, seed, loop]);

  if (!petals) return null;
  return (
    <div aria-hidden className={`petals pointer-events-none absolute inset-0 overflow-hidden ${className}`} data-loop={loop || undefined}>
      {petals.map((p) => (
        <span
          key={p.id}
          className="petal"
          style={
            {
              left: `${p.x}%`,
              width: p.size,
              "--dur": `${p.dur}s`,
              "--delay": `${p.delay}s`,
              "--sway": `${p.sway}px`,
              "--spin": `${p.spin}deg`,
              "--tilt": `${p.tilt}deg`,
            } as CSSProperties
          }
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.src} alt="" width={p.size} height={p.size} loading="lazy" decoding="async" />
        </span>
      ))}
    </div>
  );
}
