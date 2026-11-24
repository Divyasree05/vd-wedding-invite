"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { SITE } from "@/config/site";
import { MUHURTHAM } from "@/config/events";
import { Muggu } from "../Muggu";

const abs = (s: CSSProperties): CSSProperties => ({ position: "absolute", ...s });

/* The door photo (public/journey/door.webp, 2:3) is a carved double door:
 * the leaves sit inside an arched moulding, meeting at the centre seam.
 * LEAVES traces that arch in the photo's own 0–1 coordinates; the frame is
 * the photo with the leaves cut out, the leaves are the photo split at the
 * seam. Masks are SVG data URIs stretched to the box, so they scale freely. */
const LEAVES =
  "M0.05 1 L0.05 0.25 C0.05 0.17 0.12 0.16 0.16 0.12 C0.2 0.08 0.3 0.066 0.5 0.066 C0.7 0.066 0.8 0.08 0.84 0.12 C0.88 0.16 0.95 0.17 0.95 0.25 L0.95 1 Z";
const mask = (d: string, evenodd = false) =>
  `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1' preserveAspectRatio='none'><path ${evenodd ? "fill-rule='evenodd' " : ""}d='${d}'/></svg>`,
  )}")`;
const masked = (m: string): CSSProperties => ({
  maskImage: m,
  WebkitMaskImage: m,
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
});
const LEAVES_MASK = masked(mask(LEAVES));
const FRAME_MASK = masked(mask(`M0 0 H1 V1 H0 Z ${LEAVES}`, true));
const fade = (g: string): CSSProperties => ({ maskImage: g, WebkitMaskImage: g });

const DOOR = "url(/journey/door.webp)";

/**
 * The opening film, from real photographs. Scrolling walks the guest from
 * the doorstep (a carved door glowing in a dark entrance, rice-flour muggu
 * on the stone), through the doors as they swing open, into a stone temple
 * doorway that looks down to the gopuram, and among marigold-and-jasmine
 * garlands. One variable (--p) drives everything; see `.journey` in globals.css.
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
    const set = el.querySelector<HTMLElement>(".door-set");
    const stageEl = el.querySelector<HTMLElement>(".journey-stage");
    let raf = 0;

    const measure = () => {
      if (!set || !stageEl) return;
      // offset sizes ignore the camera transform
      const w = set.offsetWidth * 0.9; // the leaves, not the moulding
      const h = set.offsetHeight;
      const cy = set.offsetTop + h / 2;
      const vw = stageEl.offsetWidth;
      const vh = stageEl.offsetHeight;
      // how far the camera must push for the open doorway to cover the screen
      const need = Math.max(vw / w, (2 * cy) / h, (2 * (vh - cy)) / h) * 1.25;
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

  const doorTop = "calc(var(--door-cy) - var(--door-h) / 2)";
  const doorBottom = "calc(var(--door-cy) + var(--door-h) / 2)";

  return (
    <section ref={ref} id="top" className="journey" aria-labelledby="hero-names">
      <div className="journey-stage">
        <div className="stage-inner">
          {/* ---------- the entrance (this whole layer is the camera) ---------- */}
          <div className="house">
            {/* the dark entrance around the door: the door's own light, softly spread */}
            <div className="absolute inset-0 scale-110 bg-cover bg-center" style={{ backgroundImage: "url(/journey/door-ambient.webp)" }} />
            <div className="tex-plaster absolute inset-0 opacity-70 mix-blend-multiply" />
            <div
              className="glow absolute inset-0 mix-blend-screen"
              style={{
                background:
                  "radial-gradient(ellipse 30% 45% at 50% 48%, rgba(255,186,110,0.16), transparent 70%), radial-gradient(ellipse 18% 30% at 18% 78%, rgba(255,170,80,0.12), transparent 70%), radial-gradient(ellipse 18% 30% at 82% 78%, rgba(255,170,80,0.12), transparent 70%)",
              }}
            />

            {/* polished stone floor: the door reflected in it, the muggu poured on it */}
            <div style={abs({ left: 0, right: 0, top: doorBottom, bottom: 0 })} className="overflow-hidden">
              <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, #2a130d, #170907 70%, #0f0504)" }} />
              <div className="tex-plaster absolute inset-0 opacity-90 mix-blend-multiply" />
              {/* reflection */}
              <div
                className="absolute left-1/2 top-0 -translate-x-1/2 -scale-y-100 bg-cover opacity-30 blur-[1.5px]"
                style={{
                  width: "var(--door-w)",
                  height: "calc(var(--door-h) * 0.6)",
                  backgroundImage: DOOR,
                  backgroundPosition: "50% 100%",
                  ...fade("linear-gradient(to top, black, transparent 75%)"),
                }}
              />
              {/* light from the open doorway, spilling across the stone */}
              <div
                className="absolute left-1/2 top-0 h-full -translate-x-1/2 mix-blend-screen"
                style={{
                  width: "calc(var(--door-w) * 2.4)",
                  opacity: "var(--cE)",
                  background:
                    "radial-gradient(ellipse 50% 90% at 50% 0%, rgba(255,226,170,0.6), rgba(255,200,120,0.14) 55%, transparent 75%)",
                }}
              />
              <div
                className="absolute left-1/2 -translate-x-1/2 origin-top scale-y-[0.36]"
                style={{ top: "calc(var(--floor) * 0.2)", width: "min(86vw, calc(var(--floor) * 3))" }}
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
                  lineColor="#f6f1e6"
                  dotColor="#f6f1e6"
                  strokeWidth={4.2}
                  label="A muggu poured in rice flour at the doorstep, one unbroken line"
                />
              </div>
            </div>

            {/* ---------- the door: frame + two leaves, one photograph ---------- */}
            <div
              className="door-set"
              style={abs({ left: "50%", translate: "-50% 0", top: doorTop, width: "var(--door-w)", height: "var(--door-h)" })}
            >
              <div className="doorway" style={LEAVES_MASK}>
                <div className="interior">
                  {/* the stone temple doorway looking down to the gopuram */}
                  <div
                    className="gopuram absolute inset-0 bg-cover"
                    style={{ backgroundImage: "url(/journey/gopuram.webp)", backgroundPosition: "50% 46%" }}
                  />
                </div>
                <div className="door-panel left" style={{ backgroundImage: DOOR, backgroundSize: "200% 100%", backgroundPosition: "0% 0%" }} />
                <div className="door-panel right" style={{ backgroundImage: DOOR, backgroundSize: "200% 100%", backgroundPosition: "100% 0%" }} />
              </div>
              <div className="absolute inset-0 bg-cover" style={{ backgroundImage: DOOR, ...FRAME_MASK }} />
              {/* turmeric gadapa with kumkum bottu, the Telugu threshold */}
              <div
                className="gadapa absolute left-[-3%] right-[-3%] top-full flex h-[2.2%] items-center justify-around"
                aria-hidden
              >
                {Array.from({ length: 9 }, (_, i) => (
                  <span key={i} className="block aspect-square h-[52%] rounded-full bg-kumkum shadow-[inset_0_-1px_1px_rgba(0,0,0,0.4)]" />
                ))}
              </div>
            </div>
          </div>

          {/* entrance vignette; lifts as we step inside */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              opacity: "calc(1 - var(--dE))",
              background: "radial-gradient(ellipse 75% 70% at 50% 52%, transparent 45%, rgba(8,2,1,0.75) 100%)",
            }}
          />

          {/* scrim over the gopuram so its words read */}
          <div
            className="beat-scrim pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, rgba(26,4,4,0.82) 0%, rgba(26,4,4,0.5) 32%, rgba(26,4,4,0.04) 58%, rgba(26,4,4,0.3) 100%)",
            }}
          />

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

          {/* ---------- words (never scaled) ---------- */}
          <div
            className="beat-a pointer-events-none absolute inset-x-0 top-16 flex flex-col items-center justify-center px-4 text-center"
            style={{ height: `calc(${doorTop} - 64px)` }}
          >
            <p lang="te" className="telugu text-23 text-zari-light">
              శుభ వివాహం
            </p>
            <h1 id="hero-names" className="display text-72 leading-none text-ivory">
              <span aria-hidden>{SITE.hashtag}</span>
              <span className="sr-only">
                {SITE.groom.short} &amp; {SITE.bride.short}’s wedding
              </span>
            </h1>
            <p className="scroll-hint kicker mt-3 text-ivory/80">Scroll to open the doors ↓</p>
          </div>

          {/* over the gopuram */}
          <div aria-hidden className="beat-e pointer-events-none absolute inset-x-0 top-[12svh] flex flex-col items-center px-6 text-center text-ivory">
            <p className="display text-54 sm:text-72">
              {SITE.groom.short} <span className="italic text-zari-light">&amp;</span>{" "}
              <span className="whitespace-nowrap">{SITE.bride.short}</span>
            </p>
            <p className="kicker mt-4 text-zari-light">
              <span lang="te" className="telugu mr-2 text-23 normal-case tracking-normal">
                {MUHURTHAM.teluguTitle}
              </span>
              {MUHURTHAM.title}
            </p>
            <p className="mt-2 text-23">
              <span className="whitespace-nowrap">{MUHURTHAM.displayDate}</span>
              <span aria-hidden> · </span>
              <span className="whitespace-nowrap">{MUHURTHAM.displayTime}</span>
            </p>
            <p className="kicker mt-1 text-zari-light">{MUHURTHAM.city}</p>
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
