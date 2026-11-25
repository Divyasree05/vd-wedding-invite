import type { CSSProperties } from "react";

/* Small, quiet living details over the paintings: birds gliding past the
   sides, warm motes of light drifting up, and lamp flames that breathe.
   All CSS-animated, deterministic, and switched off for reduced motion. */

function Bird({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g className="bird" transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="wing">
        <path d="M0 0 C-5 -6 -11 -6 -16 -2 C-10 -3 -5 -1 0 3 Z" fill="currentColor" />
        <path d="M0 0 C5 -6 11 -6 16 -2 C10 -3 5 -1 0 3 Z" fill="currentColor" />
      </g>
      <ellipse cx={0} cy={1.5} rx={2.2} ry={1.4} fill="currentColor" />
    </g>
  );
}

interface FlockProps {
  /** start and end, relative to the flock's own box (any CSS length) */
  from: [string, string];
  to: [string, string];
  top: string;
  left: string;
  duration?: number;
  delay?: number;
  scale?: number;
  className?: string;
}

/** A loose V of three birds crossing the scene. */
export function Flock({ from, to, top, left, duration = 26, delay = 0, scale = 1, className }: FlockProps) {
  const style = {
    top,
    left,
    "--x0": from[0],
    "--y0": from[1],
    "--x1": to[0],
    "--y1": to[1],
    "--dur": `${duration}s`,
    "--delay": `${delay}s`,
    "--s": scale,
  } as CSSProperties;
  return (
    <svg className={`flock text-[#7d6c55] ${className ?? ""}`} style={style} width="80" height="40" viewBox="-20 -14 80 40" aria-hidden>
      <Bird x={0} y={6} s={1} />
      <Bird x={24} y={0} s={0.8} />
      <Bird x={44} y={10} s={0.65} />
    </svg>
  );
}

/** Warm motes of light drifting upward. Positions are fixed so renders match. */
export function Motes({ count = 12, className }: { count?: number; className?: string }) {
  const motes = Array.from({ length: count }, (_, i) => {
    const r = (n: number) => ((i * 9301 + n * 49297) % 233280) / 233280;
    return {
      left: `${8 + r(1) * 84}%`,
      top: `${30 + r(2) * 60}%`,
      sz: `${3 + r(3) * 4}px`,
      dur: `${11 + r(4) * 9}s`,
      delay: `${-r(5) * 18}s`,
      dx: `${-20 + r(6) * 40}px`,
    };
  });
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ""}`}>
      {motes.map((m, i) => (
        <span
          key={i}
          className="mote"
          style={{ left: m.left, top: m.top, "--sz": m.sz, "--dur": m.dur, "--delay": m.delay, "--dx": m.dx } as CSSProperties}
        />
      ))}
    </div>
  );
}

/** A soft breathing glow placed over a painted flame (x, y in % of the page). */
export function FlameGlow({ x, y, w = 16, delay = 0 }: { x: number; y: number; w?: number; delay?: number }) {
  return (
    <span
      aria-hidden
      className="flame-glow"
      style={{ left: `${x}%`, top: `${y}%`, "--w": `${w}cqw`, "--delay": `${delay}s` } as CSSProperties}
    />
  );
}
