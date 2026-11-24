/**
 * Hand-drawn SVG pieces for the journey: a Telugu house front (doorway,
 * gadapa, teak doors, brass kuthu vilakku, mango-leaf toranam) and the
 * pelli mandapam inside (pillars, banana stems, kalasam, marigold strands).
 * All flat shapes in the pattu palette; the only soft fills are lamplight.
 */
import { useId, type CSSProperties } from "react";

const C = {
  kumkum: "#8e1020",
  kumkumDeep: "#6b0b17",
  kumkumDark: "#4a0710",
  zari: "#d4a64a",
  zariLight: "#ebcb7e",
  zariDeep: "#9c7426",
  mango: "#1e4d2b",
  mangoLight: "#3c7a3e",
  turmeric: "#e9a923",
  marigold: "#e8791e",
  ivory: "#fbf3e2",
  teak: "#5a2e14",
  teakDeep: "#3a1b0b",
  brass: "#c9952f",
  stone: "#f1dfb8",
  stoneShade: "#dcc28f",
  coconut: "#7a4a22",
  flame: "#ffd36b",
  flameCore: "#fff3c4",
};

/* ---------------- small motifs ---------------- */

function MangoLeaf({ x, y, rot, len = 26, dark = false }: { x: number; y: number; rot: number; len?: number; dark?: boolean }) {
  const w = len * 0.3;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path
        d={`M0 0 C${w} ${len * 0.25} ${w} ${len * 0.7} 0 ${len} C${-w} ${len * 0.7} ${-w} ${len * 0.25} 0 0 Z`}
        fill={dark ? C.mango : C.mangoLight}
      />
      <path d={`M0 1 L0 ${len - 2}`} stroke={C.mango} strokeOpacity={dark ? 0.6 : 0.9} strokeWidth={0.6} />
    </g>
  );
}

function Marigold({ x, y, r = 5, tone = "orange" }: { x: number; y: number; r?: number; tone?: "orange" | "yellow" }) {
  const outer = tone === "orange" ? C.marigold : C.turmeric;
  const inner = tone === "orange" ? C.turmeric : C.flame;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={outer} />
      <circle cx={x} cy={y} r={r * 0.62} fill={inner} />
      <circle cx={x} cy={y} r={r * 0.22} fill={outer} />
    </g>
  );
}

/** A vertical string of marigolds, the kind hung down doorframes and mandapams. */
export function MarigoldStrand({ count = 9, className, style }: { count?: number; className?: string; style?: CSSProperties }) {
  const h = count * 11 + 6;
  return (
    <svg viewBox={`0 0 14 ${h}`} className={className} style={style} aria-hidden>
      <line x1={7} y1={0} x2={7} y2={h - 4} stroke={C.mango} strokeWidth={0.8} />
      {Array.from({ length: count }, (_, i) => (
        <Marigold key={i} x={7} y={6 + i * 11} r={5.2} tone={i % 3 === 2 ? "yellow" : "orange"} />
      ))}
    </svg>
  );
}

/* ---------------- house front ---------------- */

/** Mango-leaf toranam with marigolds on the rope. Width 300 units. */
export function Toranam({ className, style }: { className?: string; style?: CSSProperties }) {
  const yAt = (x: number) => 6 + 16 * (x / 300) * (1 - x / 300);
  const leaves = Array.from({ length: 21 }, (_, i) => 10 + i * 14);
  return (
    <svg viewBox="0 0 300 52" className={className} style={style} aria-hidden>
      <path d="M0 6 Q150 22 300 6" fill="none" stroke={C.teakDeep} strokeWidth={1.6} />
      {leaves.map((x, i) => (
        <MangoLeaf key={x} x={x} y={yAt(x)} rot={i % 2 ? 7 : -7} len={i % 2 ? 24 : 28} dark={i % 3 === 0} />
      ))}
      {leaves.slice(0, -1).map((x, i) => (
        <Marigold key={`m${x}`} x={x + 7} y={yAt(x + 7) + 1} r={4.2} tone={i % 2 ? "yellow" : "orange"} />
      ))}
    </svg>
  );
}

/** Carved teak frame with an arched opening, zari inner line, and the
 *  turmeric gadapa (threshold) dotted with kumkum. viewBox 140×200; the
 *  opening is x 20–120, y 22–194 (aspect 0.58, matching .doorway). */
export function DoorFrame({ className, style }: { className?: string; style?: CSSProperties }) {
  const opening = "M20 194 L20 52 Q20 22 70 22 Q120 22 120 52 L120 194 Z";
  return (
    <svg viewBox="0 0 140 200" className={className} style={style} aria-hidden>
      <path d={`M4 194 L4 46 Q4 4 70 4 Q136 4 136 46 L136 194 Z ${opening}`} fill={C.teak} fillRule="evenodd" />
      {/* carved bead line around the frame */}
      <path d="M10 194 L10 48 Q10 10 70 10 Q130 10 130 48 L130 194" fill="none" stroke={C.teakDeep} strokeWidth={1.2} strokeDasharray="0.1 3.2" strokeLinecap="round" />
      <path d="M17 194 L17 51 Q17 19 70 19 Q123 19 123 51 L123 194" fill="none" stroke={C.zari} strokeWidth={1.1} />
      {/* lintel medallion: a small kalasam */}
      <g transform="translate(70 11)">
        <circle r={6.5} fill={C.kumkumDeep} stroke={C.zari} strokeWidth={0.8} />
        <path d="M-3 2 C-4 -1 -2 -3 0 -3 C2 -3 4 -1 3 2 Z" fill={C.zari} />
        <path d="M0 -3 L-2.2 -5.6 M0 -3 L0 -6.2 M0 -3 L2.2 -5.6" stroke={C.mangoLight} strokeWidth={0.9} strokeLinecap="round" />
      </g>
      {/* gadapa: turmeric threshold with kumkum bottu */}
      <rect x={10} y={193} width={120} height={7} fill={C.turmeric} />
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={18 + i * 13} cy={196.5} r={1.5} fill={C.kumkum} />
      ))}
    </svg>
  );
}

/** One teak door leaf with carved panels and brass studs. `side` mirrors it. */
export function DoorLeaf({ side }: { side: "left" | "right" }) {
  const studs: [number, number][] = [];
  for (const y of [30, 99, 168]) for (let x = 6; x <= 44; x += 6.3) studs.push([x, y]);
  return (
    <svg viewBox="0 0 50 172" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
      <g transform={side === "right" ? "translate(50 0) scale(-1 1)" : undefined}>
        <rect width={50} height={172} fill={C.teak} />
        <rect x={1.5} y={1.5} width={47} height={169} fill="none" stroke={C.teakDeep} strokeWidth={1.4} />
        {[36, 105].map((y) => (
          <g key={y}>
            <rect x={7} y={y} width={36} height={58} rx={1.5} fill={C.teakDeep} fillOpacity={0.35} stroke={C.teakDeep} />
            <rect x={10} y={y + 3} width={30} height={52} rx={1} fill="none" stroke={C.zari} strokeWidth={0.6} strokeOpacity={0.8} />
            <circle cx={25} cy={y + 29} r={6} fill="none" stroke={C.zari} strokeWidth={0.7} strokeOpacity={0.85} />
            <circle cx={25} cy={y + 29} r={2} fill={C.zari} fillOpacity={0.85} />
          </g>
        ))}
        {studs.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={1.25} fill={C.brass} />
        ))}
        {/* ring knocker by the meeting edge */}
        <circle cx={44} cy={99} r={3.6} fill="none" stroke={C.brass} strokeWidth={1.2} />
        <circle cx={44} cy={95.4} r={1.1} fill={C.brass} />
        {/* the meeting edge */}
        <line x1={49.4} y1={0} x2={49.4} y2={172} stroke={C.teakDeep} strokeWidth={1.2} />
      </g>
    </svg>
  );
}

/** Brass kuthu vilakku with three lit wicks. viewBox 70×220. */
export function Lamp({ className, style }: { className?: string; style?: CSSProperties }) {
  const id = useId().replace(/:/g, "");
  const wicks: [number, boolean][] = [
    [9, false],
    [35, true],
    [61, false],
  ];
  return (
    <svg viewBox="0 -30 70 250" className={className} style={style} aria-hidden overflow="visible">
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor={C.flame} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.flame} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle className="glow" cx={35} cy={52} r={48} fill={`url(#${id}-glow)`} />
      {/* base */}
      <ellipse cx={35} cy={212} rx={30} ry={6} fill={C.zariDeep} />
      <path d="M8 211 L15 196 L55 196 L62 211 Z" fill={C.brass} />
      <ellipse cx={35} cy={196} rx={20} ry={3.6} fill={C.zariLight} />
      {/* stem */}
      <rect x={31} y={78} width={8} height={118} fill={C.brass} />
      <rect x={32.5} y={78} width={2} height={118} fill={C.zariLight} opacity={0.8} />
      {[168, 138, 108].map((y) => (
        <ellipse key={y} cx={35} cy={y} rx={7.5} ry={4} fill={C.brass} stroke={C.zariDeep} strokeWidth={0.6} />
      ))}
      {/* oil bowl */}
      <path d="M5 70 Q35 98 65 70 Z" fill={C.brass} />
      <ellipse cx={35} cy={70} rx={30} ry={5} fill={C.zariLight} />
      <ellipse cx={35} cy={70} rx={25} ry={3.2} fill={C.zariDeep} />
      {/* top stem + finial */}
      <rect x={33} y={34} width={4} height={36} fill={C.brass} />
      <path d="M35 12 C42 20 42 29 35 34 C28 29 28 20 35 12 Z" fill={C.brass} stroke={C.zariDeep} strokeWidth={0.6} />
      <circle cx={35} cy={10} r={2.2} fill={C.zariLight} />
      {/* flames */}
      {wicks.map(([x, alt]) => (
        <g key={x} transform={`translate(${x} 68)`}>
          <g className={`flame ${alt ? "alt" : ""}`}>
            <path d="M0 0 C-5.5 -6 -4.5 -15 0 -24 C4.5 -15 5.5 -6 0 0 Z" fill={C.turmeric} />
            <path d="M0 -1 C-2.6 -5 -2.2 -10 0 -15 C2.2 -10 2.6 -5 0 -1 Z" fill={C.flameCore} />
          </g>
        </g>
      ))}
    </svg>
  );
}

/* ---------------- mandapam ---------------- */

/** Stone pillar with gold bands; stretches to any height (rects only). */
export function Pillar({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 40 400" preserveAspectRatio="none" className={className} style={style} aria-hidden>
      <rect x={6} y={0} width={28} height={400} fill={C.stone} />
      <rect x={6} y={0} width={5} height={400} fill={C.stoneShade} />
      <rect x={29} y={0} width={5} height={400} fill={C.stoneShade} />
      <rect x={0} y={0} width={40} height={18} fill={C.stone} />
      <rect x={0} y={18} width={40} height={4} fill={C.zari} />
      <rect x={0} y={378} width={40} height={22} fill={C.stone} />
      <rect x={0} y={374} width={40} height={4} fill={C.zari} />
      {[110, 200, 290].map((y) => (
        <g key={y}>
          <rect x={6} y={y} width={28} height={5} fill={C.zari} />
          <rect x={6} y={y + 7} width={28} height={2} fill={C.kumkum} />
        </g>
      ))}
    </svg>
  );
}

/** Banana stem with drooping leaves, tied at pelli mandapam pillars. viewBox 120×260. */
export function BananaPlant({ className, style, flip = false }: { className?: string; style?: CSSProperties; flip?: boolean }) {
  const leaf = (d: string, dark: boolean, key: string) => (
    <path key={key} d={d} fill={dark ? C.mango : C.mangoLight} stroke={C.mango} strokeWidth={0.6} />
  );
  return (
    <svg viewBox="0 0 120 260" className={className} style={{ ...style, transform: flip ? "scaleX(-1)" : undefined }} aria-hidden>
      <path d="M54 260 L56 120 Q60 100 64 120 L66 260 Z" fill={C.mangoLight} />
      <path d="M58 260 L59 125" stroke={C.mango} strokeWidth={1} />
      {leaf("M60 118 C30 96 8 70 2 30 C20 52 44 80 62 108 Z", true, "l1")}
      {leaf("M60 112 C44 74 36 40 40 4 C50 36 60 70 63 106 Z", false, "l2")}
      {leaf("M62 110 C84 80 104 58 118 22 C110 58 90 88 66 116 Z", true, "l3")}
      {leaf("M62 126 C92 116 112 104 120 84 C112 112 92 126 64 134 Z", false, "l4")}
      {leaf("M58 130 C28 128 10 118 0 98 C16 112 36 120 58 122 Z", false, "l5")}
      <path d="M60 116 L20 52 M61 110 L42 22 M63 112 L102 42" stroke={C.mango} strokeWidth={0.6} opacity={0.7} />
    </svg>
  );
}

/** Brass kalasam with mango leaves and a coconut. viewBox 60×86. */
export function Kalasam({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 60 86" className={className} style={style} aria-hidden>
      {[-50, -25, 0, 25, 50].map((r, i) => (
        <MangoLeaf key={r} x={30} y={30} rot={180 + r} len={22} dark={i % 2 === 0} />
      ))}
      <ellipse cx={30} cy={22} rx={9} ry={11} fill={C.coconut} />
      <path d="M24 16 Q30 12 36 16" stroke={C.teakDeep} strokeWidth={0.8} fill="none" />
      <circle cx={30} cy={24} r={2} fill={C.kumkum} />
      <rect x={21} y={32} width={18} height={8} fill={C.brass} />
      <ellipse cx={30} cy={32} rx={12} ry={2.6} fill={C.zariLight} />
      <path d="M11 44 C3 64 16 84 30 84 C44 84 57 64 49 44 C45 38 15 38 11 44 Z" fill={C.brass} />
      <path d="M9 54 Q30 62 51 54" stroke={C.kumkum} strokeWidth={3} fill="none" />
      {[16, 23, 30, 37, 44].map((x) => (
        <circle key={x} cx={x} cy={57.5} r={1} fill={C.turmeric} />
      ))}
      <path d="M16 70 Q30 76 44 70" stroke={C.zariLight} strokeWidth={1} fill="none" opacity={0.8} />
    </svg>
  );
}

/* ---------------- textile ---------------- */

/** Kanjeevaram border stripe: mango-green band with a row of zari temple
 *  (gopuram) triangles between zari rules. Repeats to any width. */
export function PattuBorder({ height = 28, className }: { height?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const h = height;
  return (
    <svg width="100%" height={h} className={className} aria-hidden>
      <defs>
        <pattern id={`${id}-t`} width={22} height={h} patternUnits="userSpaceOnUse">
          <path d={`M2 ${h - 7} L11 7 L20 ${h - 7}`} fill="none" stroke={C.zari} strokeWidth={1.2} />
          <path d={`M6 ${h - 7} L11 ${h / 2} L16 ${h - 7}`} fill="none" stroke={C.zari} strokeWidth={0.8} />
          <circle cx={11} cy={5} r={1.2} fill={C.zariLight} />
        </pattern>
      </defs>
      <rect width="100%" height={h} fill={C.mango} />
      <rect width="100%" height={h} fill={`url(#${id}-t)`} />
      <rect y={1.5} width="100%" height={1.2} fill={C.zari} />
      <rect y={h - 2.7} width="100%" height={1.2} fill={C.zari} />
    </svg>
  );
}

/** The silk body's small gold buttas, as a faint repeating layer. */
export function Buttas({ className, opacity = 0.22 }: { className?: string; opacity?: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={className} width="100%" height="100%" aria-hidden>
      <defs>
        <pattern id={`${id}-b`} width={56} height={56} patternUnits="userSpaceOnUse">
          {[
            [14, 14],
            [42, 42],
          ].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`} fill={C.zari}>
              <circle r={1.6} />
              <circle cx={0} cy={-4} r={1.3} />
              <circle cx={0} cy={4} r={1.3} />
              <circle cx={-4} cy={0} r={1.3} />
              <circle cx={4} cy={0} r={1.3} />
            </g>
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id}-b)`} opacity={opacity} />
    </svg>
  );
}

/** Canopy fringe: zari scallops along the bottom edge of the mandapam cloth. */
export function CanopyFringe({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width="100%" height={22} className={className} aria-hidden>
      <defs>
        <pattern id={`${id}-s`} width={24} height={22} patternUnits="userSpaceOnUse">
          <path d="M0 0 Q12 22 24 0 Z" fill={C.kumkumDeep} />
          <path d="M0 0 Q12 22 24 0" fill="none" stroke={C.zari} strokeWidth={1.4} />
          <circle cx={12} cy={14} r={1.6} fill={C.zariLight} />
        </pattern>
      </defs>
      <rect width="100%" height={22} fill={`url(#${id}-s)`} />
    </svg>
  );
}
