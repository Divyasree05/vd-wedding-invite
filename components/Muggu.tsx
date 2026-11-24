"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { makeMuggu, loopToPath } from "@/lib/muggu";

type DrawMode = "load" | "inview" | "static";

interface MugguProps {
  cols: number;
  rows: number;
  /** Rendered width in px (height follows the grid's aspect, rotated or not). */
  size: number;
  lineColor?: string;
  dotColor?: string;
  strokeWidth?: number;
  /** Turn the grid 45° into the classic diamond. */
  diamond?: boolean;
  draw?: DrawMode;
  drawMs?: number;
  drawDelayMs?: number;
  className?: string;
  /** Decorative by default; pass a label to expose it to screen readers. */
  label?: string;
  /** Render as poured rice flour (needs <ArtDefs/> on the page). */
  chalk?: boolean;
}

const UNIT = 20; // px between neighbouring grid points in the SVG's own units

/**
 * A sikku muggu: dots on a grid and one continuous line woven around them.
 * `draw="load"` draws once on mount (the hero's one big moment);
 * `draw="inview"` draws once when scrolled into view; `static` is just drawn.
 * prefers-reduced-motion always shows it fully drawn (see globals.css).
 */
export function Muggu({
  cols,
  rows,
  size,
  lineColor = "var(--color-ivory)",
  dotColor = "var(--color-turmeric)",
  strokeWidth = 2.4,
  diamond = false,
  draw = "static",
  drawMs = 2600,
  drawDelayMs = 450,
  className,
  label,
  chalk = false,
}: MugguProps) {
  const m = useMemo(() => makeMuggu(cols, rows), [cols, rows]);
  const ref = useRef<SVGSVGElement>(null);
  const [state, setState] = useState<"pending" | "go" | "done">(draw === "static" ? "done" : "pending");

  useEffect(() => {
    if (draw === "static") return;
    // prefers-reduced-motion: globals.css shows the muggu fully drawn.
    if (draw === "load") {
      const id = requestAnimationFrame(() => setState("go"));
      return () => cancelAnimationFrame(id);
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState("go");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [draw]);

  const pad = UNIT; // room for the edge loops
  const w = m.width * UNIT + pad * 2;
  const h = m.height * UNIT + pad * 2;
  // A rotated box needs the diagonal as its square viewBox.
  const diag = Math.ceil(Math.hypot(w, h));
  const vbW = diamond ? diag : w;
  const vbH = diamond ? diag : h;
  const tx = diamond ? (diag - w) / 2 : 0;
  const ty = diamond ? (diag - h) / 2 : 0;
  const height = Math.round((size * vbH) / vbW);

  return (
    <svg
      ref={ref}
      className={`muggu ${className ?? ""}`}
      data-draw={state}
      width={size}
      height={height}
      viewBox={`0 0 ${vbW} ${vbH}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ "--draw-ms": `${drawMs}ms`, "--draw-delay": `${drawDelayMs}ms`, maxWidth: "100%", height: "auto" } as CSSProperties}
      // Once drawn, drop the dash trick entirely: a scaled pathLength dash
      // can render with gaps in some browsers.
      onAnimationEnd={(e) => {
        if (e.animationName === "draw") setState("done");
      }}
    >
      <g
        transform={`translate(${tx} ${ty})${diamond ? ` rotate(45 ${w / 2} ${h / 2})` : ""}`}
        filter={chalk ? "url(#rice-flour)" : undefined}
      >
        {m.loops.map((loop, i) => (
          <path
            key={i}
            className="muggu-line"
            d={loopToPath(loop, UNIT, pad)}
            pathLength={1}
            stroke={lineColor}
            strokeWidth={strokeWidth}
          />
        ))}
        {m.dots.map((d, i) => (
          <circle
            key={i}
            className="muggu-dot"
            cx={d.x * UNIT + pad}
            cy={d.y * UNIT + pad}
            r={strokeWidth * 1.15}
            fill={dotColor}
            style={{ "--i": i } as CSSProperties}
          />
        ))}
      </g>
    </svg>
  );
}
