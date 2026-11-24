/**
 * Painted SVG ornaments used around the page: a brass kuthu vilakku, a
 * kalasam, the Kanjeevaram border stripe and the silk's gold buttas.
 * (The opening film itself is real photography — see Journey.tsx.)
 * <ArtDefs/> (rendered once per page) holds the shared metal/leaf shading.
 */
import { useId, type CSSProperties } from "react";

const C = {
  kumkum: "#8e1020",
  kumkumDeep: "#6b0b17",
  zari: "#d4a64a",
  zariLight: "#ebcb7e",
  mango: "#1e4d2b",
  turmeric: "#e9a923",
  teakDeep: "#2a1206",
  flameCore: "#fff3c4",
};

/** Shared gradients — render once (it's in app/page.tsx). */
export function ArtDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden focusable="false">
      <defs>
        {/* polished brass round a cylinder: dark edge, hot highlight, falloff */}
        <linearGradient id="brass-cyl" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#5a3c0f" />
          <stop offset="0.16" stopColor="#b98a2e" />
          <stop offset="0.3" stopColor="#f6dd96" />
          <stop offset="0.42" stopColor="#d9a845" />
          <stop offset="0.72" stopColor="#8f6519" />
          <stop offset="1" stopColor="#4d330c" />
        </linearGradient>
        <linearGradient id="brass-rim" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fbe7ad" />
          <stop offset="0.5" stopColor="#d4a64a" />
          <stop offset="1" stopColor="#7c5715" />
        </linearGradient>
        <radialGradient id="brass-dome" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff2c2" />
          <stop offset="0.28" stopColor="#e7bf5f" />
          <stop offset="0.7" stopColor="#a17222" />
          <stop offset="1" stopColor="#553a0d" />
        </radialGradient>
        <radialGradient id="flame-glow">
          <stop offset="0" stopColor="#ffd36b" stopOpacity="0.6" />
          <stop offset="0.45" stopColor="#ffb347" stopOpacity="0.18" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="flame" x1="0" x2="0" y1="1" y2="0">
          <stop offset="0" stopColor="#ff8a1e" />
          <stop offset="0.45" stopColor="#ffc23a" />
          <stop offset="1" stopColor="#ffe9a0" />
        </linearGradient>
        <linearGradient id="leaf" x1="0" x2="1">
          <stop offset="0" stopColor="#173f1f" />
          <stop offset="0.45" stopColor="#3b7c3b" />
          <stop offset="0.55" stopColor="#5a9a4a" />
          <stop offset="1" stopColor="#1e4a24" />
        </linearGradient>
        <radialGradient id="coconut" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#b07a42" />
          <stop offset="0.6" stopColor="#6f4220" />
          <stop offset="1" stopColor="#38200d" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/* ---------------- small motifs ---------------- */

function MangoLeaf({ x, y, rot, len = 26 }: { x: number; y: number; rot: number; len?: number }) {
  const w = len * 0.3;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path
        d={`M0 0 C${w} ${len * 0.25} ${w} ${len * 0.7} 0 ${len} C${-w} ${len * 0.7} ${-w} ${len * 0.25} 0 0 Z`}
        fill="url(#leaf)"
      />
      <path d={`M0 1 Q${w * 0.12} ${len * 0.5} 0 ${len - 2}`} stroke="#c9dca0" strokeOpacity={0.55} strokeWidth={0.5} fill="none" />
    </g>
  );
}

/* ---------------- lamp ---------------- */

/** Brass kuthu vilakku with three lit wicks. viewBox 70×220 (+ flame room). */
export function Lamp({ className, style }: { className?: string; style?: CSSProperties }) {
  const wicks: [number, boolean][] = [
    [9, false],
    [35, true],
    [61, false],
  ];
  return (
    <svg viewBox="0 -30 70 250" className={className} style={style} aria-hidden overflow="visible">
      <circle className="glow" cx={35} cy={50} r={58} fill="url(#flame-glow)" />
      {/* contact shadow */}
      <ellipse cx={37} cy={214} rx={30} ry={4.5} fill="#000" opacity={0.4} />
      {/* base */}
      <path d="M6 211 Q35 218 64 211 L58 197 L12 197 Z" fill="url(#brass-cyl)" />
      <ellipse cx={35} cy={197} rx={23} ry={3.8} fill="url(#brass-rim)" />
      <path d="M14 197 Q35 186 56 197" fill="url(#brass-cyl)" />
      {/* stem with turned knops */}
      <rect x={30.5} y={78} width={9} height={112} fill="url(#brass-cyl)" />
      {[178, 150, 122, 96].map((y, i) => (
        <g key={y}>
          <ellipse cx={35} cy={y} rx={i % 2 ? 8.5 : 7} ry={4.2} fill="url(#brass-cyl)" />
          <ellipse cx={35} cy={y - 1.6} rx={i % 2 ? 7 : 5.6} ry={1.4} fill="#fbe7ad" opacity={0.55} />
        </g>
      ))}
      {/* oil bowl */}
      <path d="M3 70 Q35 101 67 70 Z" fill="url(#brass-cyl)" />
      <ellipse cx={35} cy={70} rx={32} ry={5.2} fill="url(#brass-rim)" />
      <ellipse cx={35} cy={70.6} rx={27} ry={3.3} fill="#5e3f0c" />
      <ellipse cx={35} cy={70.8} rx={24} ry={2.3} fill="#a9781f" opacity={0.6} />
      {/* top stem + finial */}
      <rect x={32.8} y={34} width={4.4} height={36} fill="url(#brass-cyl)" />
      <path d="M35 11 C43 20 43 29 35 35 C27 29 27 20 35 11 Z" fill="url(#brass-dome)" />
      <circle cx={35} cy={9} r={2.4} fill="url(#brass-dome)" />
      {/* flames */}
      {wicks.map(([x, alt]) => (
        <g key={x} transform={`translate(${x} 68)`}>
          <rect x={-0.8} y={-3} width={1.6} height={3.5} fill="#2a1a08" />
          <g className={`flame ${alt ? "alt" : ""}`}>
            <path d="M0 -2 C-5.5 -8 -4.5 -16 0 -26 C4.5 -16 5.5 -8 0 -2 Z" fill="url(#flame)" opacity={0.95} />
            <path d="M0 -3 C-2.6 -7 -2.2 -12 0 -17 C2.2 -12 2.6 -7 0 -3 Z" fill={C.flameCore} />
            <ellipse cx={0} cy={-4} rx={1.4} ry={2.2} fill="#6aa8ff" opacity={0.45} />
          </g>
        </g>
      ))}
    </svg>
  );
}

/* ---------------- kalasam ---------------- */

/** Brass kalasam with mango leaves and a coconut. viewBox 60×86. */
export function Kalasam({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 60 90" className={className} style={style} aria-hidden>
      <ellipse cx={31} cy={85} rx={21} ry={3} fill="#000" opacity={0.3} />
      {[-50, -25, 0, 25, 50].map((r) => (
        <MangoLeaf key={r} x={30} y={30} rot={180 + r} len={22} />
      ))}
      <ellipse cx={30} cy={22} rx={9.5} ry={11.5} fill="url(#coconut)" />
      <path d="M24 15 Q30 11 36 15" stroke="#2a1606" strokeWidth={0.9} fill="none" />
      <circle cx={30} cy={24} r={2.1} fill={C.kumkum} />
      <rect x={21} y={32} width={18} height={8} fill="url(#brass-cyl)" />
      <ellipse cx={30} cy={32} rx={12.5} ry={2.8} fill="url(#brass-rim)" />
      <path d="M11 44 C3 64 16 84 30 84 C44 84 57 64 49 44 C45 38 15 38 11 44 Z" fill="url(#brass-cyl)" />
      <path d="M9 54 Q30 62 51 54" stroke={C.kumkum} strokeWidth={3.2} fill="none" />
      {[16, 23, 30, 37, 44].map((x) => (
        <circle key={x} cx={x} cy={57.6} r={1.05} fill={C.turmeric} />
      ))}
      <ellipse cx={22} cy={66} rx={3} ry={8} fill="#fff4c8" opacity={0.35} transform="rotate(-12 22 66)" />
    </svg>
  );
}

/* ---------------- textile ---------------- */

/** Kanjeevaram border stripe: bottle-green band with a row of zari temple
 *  (gopuram) triangles between zari rules. Repeats to any width. */
export function PattuBorder({ height = 28, className }: { height?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const h = height;
  return (
    <svg width="100%" height={h} className={className} style={{ display: "block" }} aria-hidden>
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
