/**
 * Painted SVG pieces for the journey: a Telugu house front (doorway,
 * gadapa, teak doors, brass kuthu vilakku, mango-leaf toranam) and the
 * pelli mandapam inside (pillars, banana stems, kalasam, marigold strands).
 *
 * Realism comes from shared lighting, not detail for its own sake:
 *  - <ArtDefs/> (rendered once per page) holds the metal, stone, leaf and
 *    flower shading every piece references by id;
 *  - wood is a real grain texture (.tex-wood, a rasterised image) masked to
 *    shape, so it stays cheap while the camera scales the scene;
 *  - carving depth is drawn as bevels: shadow on the top/left, light on the
 *    bottom/right, as if lit from the lamps below.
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

const shadow = "rgba(20, 6, 2, 0.55)";
const light = "rgba(255, 226, 170, 0.28)";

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
        <linearGradient id="stone-cyl" x1="0" x2="1">
          <stop offset="0" stopColor="#b39467" />
          <stop offset="0.25" stopColor="#ecdcb8" />
          <stop offset="0.42" stopColor="#fbf1d9" />
          <stop offset="0.7" stopColor="#dcc497" />
          <stop offset="1" stopColor="#9c7d50" />
        </linearGradient>
        <linearGradient id="leaf" x1="0" x2="1">
          <stop offset="0" stopColor="#173f1f" />
          <stop offset="0.45" stopColor="#3b7c3b" />
          <stop offset="0.55" stopColor="#5a9a4a" />
          <stop offset="1" stopColor="#1e4a24" />
        </linearGradient>
        <linearGradient id="banana" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#4f9a45" />
          <stop offset="0.5" stopColor="#2f6e31" />
          <stop offset="1" stopColor="#1c4a22" />
        </linearGradient>
        <linearGradient id="banana-stem" x1="0" x2="1">
          <stop offset="0" stopColor="#4e7f37" />
          <stop offset="0.4" stopColor="#a9c97a" />
          <stop offset="1" stopColor="#3f6a2c" />
        </linearGradient>
        <radialGradient id="marigold" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ffd56e" />
          <stop offset="0.5" stopColor="#f39a28" />
          <stop offset="1" stopColor="#c4541a" />
        </radialGradient>
        <radialGradient id="marigold-y" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#fff2a8" />
          <stop offset="0.5" stopColor="#f2c230" />
          <stop offset="1" stopColor="#c98e18" />
        </radialGradient>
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

function Marigold({ x, y, r = 5, tone = "orange" }: { x: number; y: number; r?: number; tone?: "orange" | "yellow" }) {
  const fill = tone === "orange" ? "url(#marigold)" : "url(#marigold-y)";
  const ring = tone === "orange" ? "#b84a14" : "#bf8412";
  const petals = Array.from({ length: 10 }, (_, i) => (i * Math.PI * 2) / 10);
  return (
    <g>
      {petals.map((a, i) => (
        <circle key={i} cx={x + Math.cos(a) * r * 0.72} cy={y + Math.sin(a) * r * 0.72} r={r * 0.4} fill={fill} />
      ))}
      <circle cx={x} cy={y} r={r * 0.75} fill={fill} />
      <circle cx={x} cy={y} r={r * 0.75} fill="none" stroke={ring} strokeOpacity={0.35} strokeWidth={0.5} />
      <circle cx={x + r * 0.12} cy={y + r * 0.15} r={r * 0.22} fill={ring} opacity={0.45} />
    </g>
  );
}

/** A vertical string of marigolds, the kind hung down doorframes and mandapams. */
export function MarigoldStrand({ count = 9, className, style }: { count?: number; className?: string; style?: CSSProperties }) {
  const h = count * 11 + 6;
  return (
    <svg viewBox={`0 0 14 ${h}`} className={className} style={style} aria-hidden>
      <line x1={7} y1={0} x2={7} y2={h - 4} stroke="#3a2a10" strokeWidth={0.6} />
      {Array.from({ length: count }, (_, i) => (
        <Marigold key={i} x={7} y={6 + i * 11} r={5.4} tone={i % 3 === 2 ? "yellow" : "orange"} />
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
    <svg viewBox="0 0 300 54" className={className} style={style} aria-hidden>
      {/* the leaves' shadow on the wall */}
      <g transform="translate(2 3)" opacity={0.35} fill="#1a0306">
        {leaves.map((x, i) => (
          <ellipse key={x} cx={x} cy={yAt(x) + 13} rx={3.6} ry={12} transform={`rotate(${i % 2 ? 7 : -7} ${x} ${yAt(x)})`} />
        ))}
      </g>
      <path d="M0 6 Q150 22 300 6" fill="none" stroke="#3a2410" strokeWidth={1.6} />
      {leaves.map((x, i) => (
        <MangoLeaf key={x} x={x} y={yAt(x)} rot={i % 2 ? 7 : -7} len={i % 2 ? 24 : 28} />
      ))}
      {leaves.slice(0, -1).map((x, i) => (
        <Marigold key={`m${x}`} x={x + 7} y={yAt(x + 7) + 1} r={4.6} tone={i % 2 ? "yellow" : "orange"} />
      ))}
    </svg>
  );
}

const FRAME_OPENING = "M20 194 L20 52 Q20 22 70 22 Q120 22 120 52 L120 194 Z";
const FRAME_OUTER = "M4 194 L4 46 Q4 4 70 4 Q136 4 136 46 L136 194 Z";
const FRAME_MASK = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 140 200' preserveAspectRatio='none'><path fill-rule='evenodd' d='${FRAME_OUTER} ${FRAME_OPENING}'/></svg>`,
)}")`;

/** Carved teak frame with an arched opening, and the turmeric gadapa
 *  (threshold) dotted with kumkum. 140×200 box; the opening is x 20–120,
 *  y 22–194 (aspect 0.58, matching .doorway). Wood is real grain, masked. */
export function DoorFrame({ style }: { style?: CSSProperties }) {
  return (
    <div style={style} aria-hidden>
      <div
        className="tex-wood absolute inset-0"
        style={{ maskImage: FRAME_MASK, maskSize: "100% 100%", WebkitMaskImage: FRAME_MASK, WebkitMaskSize: "100% 100%", filter: "brightness(0.82)" }}
      />
      <svg viewBox="0 0 140 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        {/* outer edge catches the light; inner reveal falls into shadow */}
        <path d={FRAME_OUTER} fill="none" stroke={light} strokeWidth={1.2} />
        <path d={FRAME_OPENING} fill="none" stroke={shadow} strokeWidth={4} />
        {/* carved moulding: a groove (dark) with a lit lip (light) */}
        <path d="M10.5 194 L10.5 48 Q10.5 10.5 70 10.5 Q129.5 10.5 129.5 48 L129.5 194" fill="none" stroke={shadow} strokeWidth={1.4} />
        <path d="M11.6 194 L11.6 48.4 Q11.6 11.6 70 11.6 Q128.4 11.6 128.4 48.4 L128.4 194" fill="none" stroke={light} strokeWidth={0.6} />
        {/* bead row */}
        <path d="M14.5 194 L14.5 50 Q14.5 15 70 15 Q125.5 15 125.5 50 L125.5 194" fill="none" stroke="url(#brass-rim)" strokeWidth={1.3} strokeDasharray="0.1 3.4" strokeLinecap="round" />
        <path d="M17.5 194 L17.5 51 Q17.5 19 70 19 Q122.5 19 122.5 51 L122.5 194" fill="none" stroke={C.zari} strokeWidth={0.9} opacity={0.9} />
        {/* lintel medallion: a small brass kalasam */}
        <g transform="translate(70 11)">
          <circle r={6.8} fill={C.kumkumDeep} stroke="url(#brass-rim)" strokeWidth={1} />
          <path d="M-3.2 2.4 C-4.4 -1 -2 -3 0 -3 C2 -3 4.4 -1 3.2 2.4 Z" fill="url(#brass-dome)" />
          <path d="M0 -3 L-2.4 -5.8 M0 -3 L0 -6.4 M0 -3 L2.4 -5.8" stroke="#4d8a3f" strokeWidth={1} strokeLinecap="round" />
        </g>
        {/* gadapa: turmeric threshold, kumkum bottu, lit top edge */}
        <rect x={8} y={193} width={124} height={7} fill={C.turmeric} />
        <rect x={8} y={193} width={124} height={1.2} fill="#fff0b0" opacity={0.7} />
        <rect x={8} y={198.6} width={124} height={1.4} fill="#7a4a06" opacity={0.6} />
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i}>
            <circle cx={16 + i * 13.5} cy={196.6} r={1.7} fill={C.kumkum} />
            <circle cx={15.6 + i * 13.5} cy={196.1} r={0.5} fill="#ff8a8a" opacity={0.6} />
          </g>
        ))}
      </svg>
    </div>
  );
}

/** One teak door leaf: carved panels and brass studs, drawn over the wood
 *  texture of its .door-panel container. `side` mirrors it. */
export function DoorLeaf({ side }: { side: "left" | "right" }) {
  const studs: [number, number][] = [];
  for (const y of [28, 99, 170]) for (let x = 6; x <= 44; x += 6.3) studs.push([x, y]);
  const bevel = (x: number, y: number, w: number, h: number, depth = 1.2, inset = false) => {
    const tl = inset ? shadow : light;
    const br = inset ? light : shadow;
    return (
      <g>
        <path d={`M${x} ${y + h} L${x} ${y} L${x + w} ${y}`} fill="none" stroke={tl} strokeWidth={depth} />
        <path d={`M${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h}`} fill="none" stroke={br} strokeWidth={depth} />
      </g>
    );
  };
  return (
    <svg viewBox="0 0 50 172" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
      <g transform={side === "right" ? "translate(50 0) scale(-1 1)" : undefined}>
        {/* stile and rail edges */}
        {bevel(0.8, 0.8, 48.4, 170.4, 1.4)}
        {[36, 107].map((y) => (
          <g key={y}>
            {/* sunken panel with a raised, carved centre */}
            <rect x={7} y={y} width={36} height={56} fill="#1f0d04" fillOpacity={0.32} />
            {bevel(7, y, 36, 56, 1.6, true)}
            <rect x={10.5} y={y + 3.5} width={29} height={49} fill="#000" fillOpacity={0.06} />
            {bevel(10.5, y + 3.5, 29, 49, 0.9)}
            <rect x={13} y={y + 6} width={24} height={44} fill="none" stroke={C.zari} strokeWidth={0.5} strokeOpacity={0.75} />
            <circle cx={25} cy={y + 28} r={7} fill="#000" fillOpacity={0.15} />
            <circle cx={25} cy={y + 28} r={6.3} fill="none" stroke="url(#brass-rim)" strokeWidth={0.9} />
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i * Math.PI) / 4;
              return <ellipse key={i} cx={25 + Math.cos(a) * 3.3} cy={y + 28 + Math.sin(a) * 3.3} rx={1.6} ry={0.9} transform={`rotate(${(a * 180) / Math.PI} ${25 + Math.cos(a) * 3.3} ${y + 28 + Math.sin(a) * 3.3})`} fill="url(#brass-dome)" />;
            })}
            <circle cx={25} cy={y + 28} r={1.7} fill="url(#brass-dome)" />
          </g>
        ))}
        {/* brass studs, each with a contact shadow and a glint */}
        {studs.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x + 0.35} cy={y + 0.45} r={1.45} fill="#000" opacity={0.45} />
            <circle cx={x} cy={y} r={1.35} fill="url(#brass-dome)" />
          </g>
        ))}
        {/* ring knocker by the meeting edge */}
        <circle cx={44.4} cy={100} r={3.8} fill="none" stroke="#000" strokeOpacity={0.4} strokeWidth={1.4} />
        <circle cx={44} cy={99.4} r={3.8} fill="none" stroke="url(#brass-cyl)" strokeWidth={1.3} />
        <circle cx={44} cy={95.6} r={1.3} fill="url(#brass-dome)" />
        {/* the meeting edge, in shadow */}
        <rect x={48.6} y={0} width={1.4} height={172} fill="#000" opacity={0.5} />
      </g>
    </svg>
  );
}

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

/* ---------------- mandapam ---------------- */

/** Stone pillar with gold bands; stretches to any height (rects only).
 *  Sits on a .tex-stone container for the grain. */
export function Pillar({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <div className={className} style={style} aria-hidden>
      <svg viewBox="0 0 40 400" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <rect x={6} y={0} width={28} height={400} fill="url(#stone-cyl)" />
        {[13, 20, 27].map((x) => (
          <rect key={x} x={x} y={24} width={1} height={350} fill="#8f7249" opacity={0.28} />
        ))}
        <rect x={0} y={0} width={40} height={18} fill="url(#stone-cyl)" />
        <rect x={0} y={18} width={40} height={4} fill="url(#brass-cyl)" />
        <rect x={0} y={22} width={40} height={3} fill="#000" opacity={0.25} />
        <rect x={0} y={378} width={40} height={22} fill="url(#stone-cyl)" />
        <rect x={0} y={374} width={40} height={4} fill="url(#brass-cyl)" />
        {[110, 200, 290].map((y) => (
          <g key={y}>
            <rect x={5} y={y} width={30} height={5} fill="url(#brass-cyl)" />
            <rect x={6} y={y + 6.5} width={28} height={2} fill={C.kumkum} />
            <rect x={6} y={y + 8.5} width={28} height={2} fill="#000" opacity={0.18} />
          </g>
        ))}
      </svg>
      <div className="tex-stone absolute inset-y-0 left-[15%] right-[15%] opacity-60 mix-blend-multiply" />
    </div>
  );
}

/** Banana stem with drooping leaves, tied at pelli mandapam pillars. viewBox 120×260. */
export function BananaPlant({ className, style, flip = false }: { className?: string; style?: CSSProperties; flip?: boolean }) {
  const leaves = [
    { d: "M60 118 C30 96 8 70 2 30 C20 52 44 80 62 108 Z", rib: "M61 113 Q30 80 4 32" },
    { d: "M60 112 C44 74 36 40 40 4 C50 36 60 70 63 106 Z", rib: "M61.5 109 Q46 60 40 6" },
    { d: "M62 110 C84 80 104 58 118 22 C110 58 90 88 66 116 Z", rib: "M64 113 Q92 76 117 24" },
    { d: "M62 126 C92 116 112 104 120 84 C112 112 92 126 64 134 Z", rib: "M63 130 Q94 120 119 86" },
    { d: "M58 130 C28 128 10 118 0 98 C16 112 36 120 58 122 Z", rib: "M58 126 Q24 122 1 100" },
  ];
  return (
    <svg viewBox="0 0 120 260" className={className} style={{ ...style, transform: flip ? "scaleX(-1)" : undefined }} aria-hidden>
      <path d="M53 260 L56 120 Q60 98 64 120 L67 260 Z" fill="url(#banana-stem)" />
      {[150, 190, 230].map((y) => (
        <path key={y} d={`M54 ${y} Q60 ${y - 6} 66 ${y}`} stroke="#2f5a22" strokeWidth={0.8} fill="none" opacity={0.6} />
      ))}
      {leaves.map((l, i) => (
        <g key={i}>
          <path d={l.d} fill="url(#banana)" />
          <path d={l.rib} stroke="#c8de9a" strokeWidth={0.9} fill="none" opacity={0.7} />
        </g>
      ))}
    </svg>
  );
}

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

/** Canopy fringe: zari scallops along the bottom edge of the mandapam cloth. */
export function CanopyFringe({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width="100%" height={24} className={className} aria-hidden>
      <defs>
        <pattern id={`${id}-s`} width={24} height={24} patternUnits="userSpaceOnUse">
          <path d="M0 0 Q12 22 24 0 Z" fill={C.kumkumDeep} />
          <path d="M2 2 Q12 18 22 2" fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={2} />
          <path d="M0 0 Q12 22 24 0" fill="none" stroke={C.zari} strokeWidth={1.4} />
          <line x1={12} y1={11} x2={12} y2={20} stroke={C.zari} strokeWidth={0.7} />
          <circle cx={12} cy={21} r={1.8} fill="url(#brass-dome)" />
        </pattern>
      </defs>
      <rect width="100%" height={24} fill={`url(#${id}-s)`} />
    </svg>
  );
}
