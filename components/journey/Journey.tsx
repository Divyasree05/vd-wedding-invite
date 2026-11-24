"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { SITE } from "@/config/site";
import { MUHURTHAM } from "@/config/events";
import { Muggu } from "../Muggu";
import { Buttas, PattuBorder } from "./Art";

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
const LEAVES_MASK = mask(LEAVES);
const FRAME_MASK = mask(`M0 0 H1 V1 H0 Z ${LEAVES}`, true);
const masked = (m: string): CSSProperties => ({
  maskImage: m,
  WebkitMaskImage: m,
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
});

const DOOR = "/journey/door.webp";

const floorSheen =
  "linear-gradient(to bottom, rgba(0,0,0,0.5), rgba(0,0,0,0.08) 30%, rgba(255,214,160,0.06) 55%, rgba(0,0,0,0.35))";

/**
 * The opening film, from real photographs. Scrolling walks the guest from
 * the doorstep (a real carved door on the silk wall), through the doors as
 * they swing open, into a stone temple doorway that looks down to the
 * gopuram, and finally among marigold-and-jasmine garlands. One variable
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
    const doorway = el.querySelector<HTMLElement>(".doorway");
    const stageEl = el.querySelector<HTMLElement>(".journey-stage");
    let raf = 0;

    const measure = () => {
      if (!doorway || !stageEl) return;
      // measure unscaled: offset sizes ignore the camera transform
      const set = doorway.parentElement as HTMLElement;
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

  return (
    <section ref={ref} id="top" className="journey" aria-labelledby="hero-names">
      <div className="journey-stage">
        {/* ---------- the house front (this whole layer is the camera) ---------- */}
        <div className="house on-silk">
          {/* lime-plaster wall painted kumkum, with the silk's gold buttas */}
          <div className="tex-plaster absolute inset-0 opacity-90 mix-blend-multiply" />
          <Buttas className="absolute inset-0" opacity={0.18} />
          {/* lamplight from either side of the door */}
          <div
            className="glow absolute inset-0 mix-blend-screen"
            style={{
              background:
                "radial-gradient(ellipse 22% 38% at 22% 70%, rgba(255,176,80,0.22), transparent 70%), radial-gradient(ellipse 22% 38% at 78% 70%, rgba(255,176,80,0.22), transparent 70%)",
            }}
          />
          {/* dado: a Kanjeevaram border along the foot of the wall */}
          <div style={abs({ left: 0, right: 0, bottom: "var(--floor)" })}>
            <PattuBorder height={24} />
          </div>
          {/* red-oxide floor with the muggu drawn at the doorstep */}
          <div style={abs({ left: 0, right: 0, bottom: 0, height: "var(--floor)" })} className="bg-oxide">
            <div className="tex-plaster absolute inset-0 opacity-80 mix-blend-multiply" />
            <div className="absolute inset-0" style={{ background: floorSheen }} />
            <div
              className="absolute left-1/2 top-0 h-full -translate-x-1/2 mix-blend-screen"
              style={{
                width: "calc(var(--door-w) * 2.2)",
                opacity: "var(--cE)",
                background:
                  "radial-gradient(ellipse 50% 90% at 50% 0%, rgba(255,226,170,0.7), rgba(255,200,120,0.16) 55%, transparent 75%)",
              }}
            />
            <div
              className="absolute left-1/2 top-[14%] -translate-x-1/2 origin-top scale-y-[0.38]"
              style={{ width: "min(80vw, calc(var(--floor) * 2.6))" }}
            >
              <Muggu
                cols={4}
                rows={5}
                size={420}
                diamond
                draw="load"
                drawMs={2800}
                drawDelayMs={400}
                className="h-auto w-full"
                lineColor="var(--color-ivory)"
                strokeWidth={3.4}
                label="A muggu drawn as one unbroken line at the doorstep"
              />
            </div>
          </div>

          {/* ---------- the door: frame + two leaves, one photograph ---------- */}
          <div
            className="door-set"
            style={abs({
              left: "50%",
              translate: "-50% 0",
              top: doorTop,
              width: "var(--door-w)",
              height: "var(--door-h)",
            })}
          >
            <div className="doorway" style={masked(LEAVES_MASK)}>
              <div className="interior">
                {/* the stone temple doorway looking down to the gopuram */}
                <div
                  className="gopuram absolute inset-0 bg-cover"
                  style={{ backgroundImage: "url(/journey/gopuram.webp)", backgroundPosition: "50% 46%" }}
                />
              </div>
              <div
                className="door-panel left"
                style={{ backgroundImage: `url(${DOOR})`, backgroundSize: "200% 100%", backgroundPosition: "0% 0%" }}
              />
              <div
                className="door-panel right"
                style={{ backgroundImage: `url(${DOOR})`, backgroundSize: "200% 100%", backgroundPosition: "100% 0%" }}
              />
            </div>
            <div className="absolute inset-0 bg-cover" style={{ backgroundImage: `url(${DOOR})`, ...masked(FRAME_MASK) }} />
            {/* turmeric gadapa with kumkum bottu, the Telugu threshold */}
            <div
              className="absolute left-[-4%] right-[-4%] top-full flex h-[2.4%] items-center justify-around bg-turmeric shadow-[inset_0_1px_0_rgba(255,240,180,0.7),inset_0_-2px_0_rgba(122,74,6,0.6)]"
              aria-hidden
            >
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} className="block aspect-square h-[55%] rounded-full bg-kumkum" />
              ))}
            </div>
          </div>
        </div>

        {/* lamplit vignette over the house front; lifts as we step inside */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: "calc(1 - var(--dE))",
            background: "radial-gradient(ellipse 80% 75% at 50% 58%, transparent 48%, rgba(18,0,4,0.62) 100%)",
          }}
        />

        {/* ---------- the garlands: where the walk ends ---------- */}
        <div className="garlands pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          <div
            className="garlands-photo absolute inset-0 bg-cover"
            style={{ backgroundImage: "url(/journey/garlands.webp)", backgroundPosition: "50% 30%" }}
          />
        </div>

        {/* a soft scrim so words over photographs always read */}
        <div
          className="beat-scrim pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(26,4,4,0.82) 0%, rgba(26,4,4,0.55) 32%, rgba(26,4,4,0.05) 58%, rgba(26,4,4,0.35) 100%)",
          }}
        />

        {/* ---------- words over the scene (never scaled) ---------- */}
        <div
          className="beat-a pointer-events-none absolute inset-x-0 top-16 flex flex-col items-center justify-center px-4 text-center"
          style={{ height: `calc(${doorTop} - 64px - 1svh)` }}
        >
          <p lang="te" className="telugu text-23 text-zari-light">
            శుభ వివాహం
          </p>
          <h1 id="hero-names" className="display text-40 text-ivory sm:text-72">
            {SITE.groom.short} <span className="italic text-zari">&amp;</span>{" "}
            <span className="whitespace-nowrap">{SITE.bride.short}</span>
          </h1>
          <p className="mt-1 text-17 text-ivory sm:text-23">
            <time dateTime={MUHURTHAM.startISO}>
              <span className="whitespace-nowrap">{MUHURTHAM.displayDate}</span>
              <span aria-hidden> · </span>
              <span className="whitespace-nowrap">{MUHURTHAM.displayTime}</span>
            </time>
          </p>
          <p className="kicker mt-1 text-zari-light">{MUHURTHAM.city}</p>
          <p className="scroll-hint mt-3 text-13 text-ivory/85">Scroll to open the doors ↓</p>
        </div>

        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[12svh] flex flex-col items-center px-6 text-center text-ivory">
          <div className="beat-e">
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
          <p className="beat-f mt-6 max-w-[36ch] text-17 text-ivory sm:text-23">
            With the blessings of the {SITE.groom.family} and {SITE.bride.family} families
          </p>
        </div>

        <a
          href="#events"
          className="absolute bottom-2 right-3 inline-flex min-h-11 items-center rounded-full px-3 text-13 font-semibold text-ivory underline decoration-ivory/60 underline-offset-4 hover:decoration-ivory"
        >
          Skip to details
        </a>
      </div>
    </section>
  );
}
