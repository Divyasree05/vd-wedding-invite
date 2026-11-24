/**
 * Textile ornaments (the Kanjeevaram border stripe, the silk's gold buttas)
 * and <ArtDefs/>: shared SVG filters, rendered once per page.
 * Everything pictorial on the site is real photography (public/journey).
 */
import { useId } from "react";

const C = {
  zari: "#d4a64a",
  zariLight: "#ebcb7e",
  mango: "#1e4d2b",
};

/**
 * Shared filters — render once (it's in app/page.tsx).
 *
 * `rice-flour` turns a clean SVG line into a hand-poured muggu: the edge is
 * roughened (displacement), the body is broken into powder grains (a noise
 * mask), and a soft halo of dust sits around it, like rice flour on stone.
 */
export function ArtDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden focusable="false">
      <defs>
        <filter id="rice-flour" x="-6%" y="-6%" width="112%" height="112%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="4" result="wobble" />
          <feDisplacementMap in="SourceGraphic" in2="wobble" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="line" />
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="11" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 3 -1.05" result="grainMask" />
          <feComposite in="line" in2="grainMask" operator="in" result="powder" />
          <feGaussianBlur in="line" stdDeviation="1.1" result="dust" />
          <feColorMatrix in="dust" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.35 0" result="halo" />
          <feColorMatrix in="line" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.55 0" result="body" />
          <feMerge>
            <feMergeNode in="halo" />
            <feMergeNode in="body" />
            <feMergeNode in="powder" />
          </feMerge>
        </filter>
      </defs>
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
