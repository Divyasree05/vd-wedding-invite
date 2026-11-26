import type { CSSProperties } from "react";

/*
 * Painted birds in side view. Each one beats its wings a few times, then
 * glides, while it travels along a slow, slightly rising path and bobs on
 * the air. The wing shapes morph with SMIL (works in every browser).
 */
// one broad wing with separated primary feathers; every pose has the same
// commands so SMIL can morph between them
const WING = {
  up: "M66 26 C62 16 56 8 46 2 L48 7 L42 5 L45 10 L38 9 L42 14 L34 14 L40 19 L33 21 L44 25 C50 27 56 28 60 29 Z",
  hi: "M66 26 C60 18 50 11 36 7 L39 11 L32 10 L36 14 L29 14 L34 18 L27 19 L34 22 L29 24 L42 27 C50 28 56 29 60 29 Z",
  mid: "M66 26 C56 20 42 17 22 18 L28 21 L20 23 L28 25 L21 28 L30 28 L25 32 L34 31 L31 34 L44 31 C50 30 56 30 60 29 Z",
  down: "M66 26 C62 36 56 46 46 56 L47 50 L41 53 L43 47 L37 48 L41 43 L34 42 L40 38 L35 36 L46 33 C51 31 56 30 60 29 Z",
};
// three beats, then a long glide with the wings held a little high
const FLAP = [WING.mid, WING.up, WING.mid, WING.down, WING.mid, WING.up, WING.mid, WING.down, WING.mid, WING.hi, WING.hi, WING.mid].join(";");
const FLAP_TIMES = "0;0.06;0.12;0.18;0.24;0.3;0.36;0.42;0.48;0.56;0.88;1";
const SPLINES = Array(11).fill("0.45 0 0.55 1").join(";");

const KINDS = {
  dove: { back: "#9d917f", belly: "#f1ebe0", wing1: "#d9d0c2", wing2: "#8c7f6c", far: "#7d715f", beak: "#c98b5a", tail: "#8a7d6a" },
  parakeet: { back: "#6f8f5c", belly: "#cfe0a8", wing1: "#a9c78a", wing2: "#5d7d4b", far: "#56724a", beak: "#c4573d", tail: "#5d7d4b" },
};

function Bird({ kind, id }: { kind: keyof typeof KINDS; id: string }) {
  const c = KINDS[kind];
  const begin = `-${(id.length % 5) * 0.37}s`;
  const flap = (
    <animate attributeName="d" dur="2.6s" repeatCount="indefinite" values={FLAP} keyTimes={FLAP_TIMES} calcMode="spline" keySplines={SPLINES} begin={begin} />
  );
  return (
    <svg viewBox="0 0 112 60" className="block h-auto w-full overflow-visible" aria-hidden>
      <defs>
        <linearGradient id={`b-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.back} />
          <stop offset="0.55" stopColor={c.belly} />
        </linearGradient>
        <linearGradient id={`w-${id}`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.wing1} />
          <stop offset="1" stopColor={c.wing2} />
        </linearGradient>
      </defs>
      {/* far wing, behind the body, smaller and darker */}
      <path fill={c.far} opacity="0.9" transform="translate(14 -2) scale(0.82)">
        {flap}
      </path>
      {/* fanned tail */}
      <path d="M27 30 L7 24 C6 27 6 29 7 31 C6 33 6 35 7 38 L27 34 Z" fill={c.tail} />
      <path d="M9 27 L24 31 M9 35 L24 32" stroke={c.belly} strokeOpacity="0.35" strokeWidth="0.8" />
      {/* plump body and head */}
      <path
        d="M24 30 C30 24 44 22 58 23 C68 23 76 24 84 22 C88 20 94 19 98 21 C101 23 102 25 101 27 L106 28.5 L100 29.6 C98 32 94 34 88 34 C80 37 66 40 50 39 C40 38 32 36 24 33 Z"
        fill={`url(#b-${id})`}
      />
      <circle cx="96" cy="23.6" r="1.25" fill="#2a241c" />
      <path d="M101 26.6 L107 28.4 L100.5 29.6 Z" fill={c.beak} />
      {/* near wing */}
      <path fill={`url(#w-${id})`}>{flap}</path>
    </svg>
  );
}

export type BirdPath = {
  /** start and end, relative to the layer (vw/vh or %) */
  from: [string, string];
  to: [string, string];
  top: string;
  left: string;
  size: number; // px
  duration: number; // s
  delay?: number; // s (negative = already on the way)
  kind?: keyof typeof KINDS;
  /** flying leftwards */
  flip?: boolean;
  /** 0..1, far birds are fainter */
  depth?: number;
};

export function Birds({ paths, className = "" }: { paths: BirdPath[]; className?: string }) {
  return (
    <div aria-hidden className={`birds pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {paths.map((b, i) => (
        <div
          key={i}
          className="bird-path"
          style={
            {
              top: b.top,
              left: b.left,
              width: b.size,
              "--x0": b.from[0],
              "--y0": b.from[1],
              "--x1": b.to[0],
              "--y1": b.to[1],
              "--dur": `${b.duration}s`,
              "--delay": `${b.delay ?? 0}s`,
              "--depth": b.depth ?? 0,
            } as CSSProperties
          }
        >
          <div className="bird-bob" style={{ animationDelay: `${-i * 0.7}s` }}>
            <div style={{ transform: b.flip ? "scaleX(-1)" : undefined }}>
              <Bird kind={b.kind ?? "dove"} id={`${i}${"x".repeat(i % 5)}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
