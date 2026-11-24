"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { SITE } from "@/config/site";
import { Muggu } from "../Muggu";

/* ------------------------------------------------------------------ *
 * The entrance is ONE photograph (public/journey/arch.webp): a brass-
 * studded double door in a carved green arch, with its real walls, vault
 * and marble step. The two door leaves are cut out of that same photo
 * and swing open; the rest of the photo stays as it is.
 *
 * The photo sits in a box with its own aspect ratio, sized and placed so
 * the door centre lands at (50vw, --door-cy). Everything below is in
 * fractions of that box, measured from the photo:
 *   leaves: x 0.372–0.628 (seam at 0.5), y 0.494–0.861, cusped arch top.
 * ------------------------------------------------------------------ */
const L = { x0: 0.372, x1: 0.628, y0: 0.494, y1: 0.861 };
const LW = L.x1 - L.x0;
const LH = L.y1 - L.y0;

// The left half of the leaves' outline (box fractions), from the bottom-left
// corner up the side and over the cusped arch to the top of the seam.
const HALF: [number, number][][] = [
  [[0.372, 0.861]],
  [[0.372, 0.56]],
  [[0.372, 0.535], [0.385, 0.53], [0.39, 0.522]],
  [[0.395, 0.512], [0.41, 0.506], [0.42, 0.506]],
  [[0.44, 0.506], [0.455, 0.497], [0.47, 0.497]],
  [[0.485, 0.497], [0.495, 0.494], [0.5, 0.494]],
];

/** The leaves outline as an SVG path, in box fractions or (local) in leaf-bbox fractions. */
function leavesPath(local: boolean): string {
  const t = ([x, y]: [number, number]) =>
    local ? `${((x - L.x0) / LW).toFixed(4)} ${((y - L.y0) / LH).toFixed(4)}` : `${x} ${y}`;
  const mirror = ([x, y]: [number, number]): [number, number] => [1 - x, y];
  let d = `M${t(HALF[0][0])} L${t(HALF[1][0])}`;
  for (const seg of HALF.slice(2)) d += ` C${seg.map(t).join(" ")}`;
  // back down the right side: mirror the curves in reverse order
  const rev = HALF.slice(1).reverse();
  for (let i = 0; i < rev.length - 1; i++) {
    const from = rev[i];
    const to = rev[i + 1];
    if (from.length === 3) d += ` C${[from[1], from[0], to[to.length - 1]].map(mirror).map(t).join(" ")}`;
  }
  d += ` L${t(mirror(HALF[0][0]))} Z`;
  return d;
}

const svgMask = (d: string, evenodd = false): CSSProperties => {
  const url = `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1' preserveAspectRatio='none'><path ${evenodd ? "fill-rule='evenodd' " : ""}d='${d}'/></svg>`,
  )}")`;
  return {
    maskImage: url,
    WebkitMaskImage: url,
    maskSize: "100% 100%",
    WebkitMaskSize: "100% 100%",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
  };
};
const LEAVES_MASK = svgMask(leavesPath(true));
const FRAME_MASK = svgMask(`M0 0 H1 V1 H0 Z ${leavesPath(false)}`, true);
const fade = (g: string): CSSProperties => ({ maskImage: g, WebkitMaskImage: g });

const ARCH = "url(/journey/arch.webp)";
/** A leaf of the door: the same photo, scaled and offset so it lines up exactly. */
const leafBg = (left: number): CSSProperties => ({
  backgroundImage: ARCH,
  backgroundSize: `${(100 / (LW / 2)).toFixed(3)}% ${(100 / LH).toFixed(3)}%`,
  backgroundPosition: `${((left / (1 - LW / 2)) * 100).toFixed(3)}% ${((L.y0 / (1 - LH)) * 100).toFixed(3)}%`,
});

/**
 * The opening film, from real photographs. Scrolling opens the door of a
 * carved arch, walks through into a stone temple doorway that looks down to
 * the gopuram, and ends among marigold-and-jasmine garlands. One variable
 * (--p) drives everything; see `.journey` in globals.css.
 */
export function Journey() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.dataset.static = "true";
      return;
    }
    const box = el.querySelector<HTMLElement>(".arch-box");
    const stageEl = el.querySelector<HTMLElement>(".journey-stage");
    let raf = 0;

    const measure = () => {
      if (!box || !stageEl) return;
      // offset sizes ignore the camera transform
      const bw = box.offsetWidth;
      const bh = box.offsetHeight;
      const w = bw * LW;
      const h = bh * LH;
      const cy = box.offsetTop + bh * (L.y0 + LH / 2);
      const vw = stageEl.offsetWidth;
      const vh = stageEl.offsetHeight;
      // how far the camera must push for the open doorway to cover the screen
      const need = Math.max(vw / w, (2 * cy) / h, (2 * (vh - cy)) / h) * 1.2;
      el.style.setProperty("--s-end", need.toFixed(3));
    };
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      el.style.setProperty("--p", p.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={ref} id="top" className="journey" aria-labelledby="hero-names">
      <div className="journey-stage">
        <div className="stage-inner">
          {/* ---------- the entrance (this whole layer is the camera) ---------- */}
          <div className="house">
            {/* the same photograph, blurred, extends the scene on wide screens */}
            <div className="absolute inset-0 scale-110 bg-cover bg-center" style={{ backgroundImage: "url(/journey/arch-ambient.webp)" }} />

            <div className="arch-box">
              {/* the photograph with the door leaves cut out; its sides melt into the blur */}
              <div className="absolute inset-0" style={fade("linear-gradient(to right, transparent, black 14%, black 86%, transparent)")}>
                <div className="absolute inset-0 bg-cover" style={{ backgroundImage: ARCH, ...FRAME_MASK }} />
              </div>

              {/* the doorway: what's behind it, and the two leaves that open */}
              <div
                className="doorway"
                style={{
                  left: `${L.x0 * 100}%`,
                  top: `${L.y0 * 100}%`,
                  width: `${LW * 100}%`,
                  height: `${LH * 100}%`,
                  ...LEAVES_MASK,
                }}
              >
                <div className="interior">
                  {/* the stone temple doorway looking down to the gopuram */}
                  <div
                    className="gopuram absolute inset-0 bg-cover"
                    style={{ backgroundImage: "url(/journey/gopuram.webp)", backgroundPosition: "50% 46%" }}
                  />
                </div>
                <div className="door-panel left" style={leafBg(L.x0)} />
                <div className="door-panel right" style={leafBg(0.5)} />
              </div>

              {/* a muggu poured in kumkum-red powder on the marble step */}
              <div
                className="absolute left-1/2 -translate-x-1/2 origin-top scale-y-[0.34]"
                style={{ top: `${(L.y1 + 0.012) * 100}%`, width: "34%" }}
              >
                <Muggu
                  cols={4}
                  rows={5}
                  size={420}
                  diamond
                  chalk
                  draw="load"
                  drawMs={3200}
                  drawDelayMs={500}
                  className="h-auto w-full"
                  lineColor="#a0182a"
                  dotColor="#a0182a"
                  strokeWidth={4.2}
                  label="A muggu poured in kumkum-red powder on the doorstep, one unbroken line"
                />
              </div>
            </div>
          </div>

          {/* a soft dark veil at the top so the words read over the vault */}
          <div
            className="beat-a pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 46% 20% at 50% calc((var(--door-cy) - var(--door-h) / 2 + 64px) / 2), rgba(6,10,6,0.72), transparent 72%), linear-gradient(to bottom, rgba(6,10,6,0.65) 0%, rgba(6,10,6,0.3) 30%, transparent 48%)",
            }}
          />

          {/* ---------- words (never scaled) ---------- */}
          <div
            className="beat-a pointer-events-none absolute inset-x-0 top-16 flex flex-col items-center justify-center px-4 text-center"
            style={{ height: "calc(var(--door-cy) - var(--door-h) / 2 - 64px)" }}
          >
            <p lang="te" className="telugu flex items-center gap-3 text-23 text-zari-light">
              <span aria-hidden className="h-px w-10 bg-gradient-to-r from-transparent to-zari/70" />
              శుభ వివాహం
              <span aria-hidden className="h-px w-10 bg-gradient-to-l from-transparent to-zari/70" />
            </p>
            <h1 id="hero-names" className="monogram mt-2 leading-none">
              <span aria-hidden>
                <span className="monogram-hash">#</span>VD
              </span>
              <span className="sr-only">
                {SITE.groom.short} &amp; {SITE.bride.short}’s wedding
              </span>
            </h1>
            <p className="scroll-hint mt-3 text-13 uppercase tracking-[0.2em] text-ivory/80">Scroll to open the doors</p>
          </div>

          {/* ---------- the garlands: where the walk ends ---------- */}
          <div className="garlands pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
            <div className="garlands-photo absolute inset-0">
              <div className="absolute inset-0 bg-cover" style={{ backgroundImage: "url(/journey/garlands.webp)", backgroundPosition: "50% 30%" }} />
              {/* the same garlands, soft-focus, where the words sit */}
              <div
                className="absolute inset-0 bg-cover"
                style={{
                  backgroundImage: "url(/journey/garlands-blur.webp)",
                  backgroundPosition: "50% 30%",
                  ...fade("linear-gradient(to bottom, transparent 30%, black 58%)"),
                }}
              />
            </div>
            <div
              className="absolute inset-0"
              style={{ background: "linear-gradient(to bottom, transparent 35%, rgba(28,6,4,0.55) 62%, rgba(28,6,4,0.78) 100%)" }}
            />
          </div>

          {/* under the garlands, on the soft-focus flowers */}
          <div aria-hidden className="beat-g pointer-events-none absolute inset-x-0 bottom-[9svh] flex flex-col items-center px-6 text-center text-ivory">
            <p className="display text-54 sm:text-72">
              {SITE.groom.short} <span className="italic text-zari-light">&amp;</span>{" "}
              <span className="whitespace-nowrap">{SITE.bride.short}</span>
            </p>
            <p className="beat-f mt-4 max-w-[34ch] text-17 sm:text-23">
              With the blessings of the {SITE.groom.family} and {SITE.bride.family} families
            </p>
            <p className="beat-f kicker mt-4 text-zari-light">{SITE.hashtag}</p>
          </div>

          <a
            href="#events"
            className="absolute bottom-2 right-3 inline-flex min-h-11 items-center rounded-full px-3 text-13 font-semibold text-ivory underline decoration-ivory/60 underline-offset-4 hover:decoration-ivory"
          >
            Skip to details
          </a>
        </div>
      </div>
    </section>
  );
}
