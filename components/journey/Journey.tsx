"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { SITE } from "@/config/site";
import { MUHURTHAM } from "@/config/events";
import { Muggu } from "../Muggu";
import {
  BananaPlant,
  Buttas,
  CanopyFringe,
  DoorFrame,
  DoorLeaf,
  Kalasam,
  Lamp,
  MarigoldStrand,
  PattuBorder,
  Pillar,
  Toranam,
} from "./Art";

const abs = (s: CSSProperties): CSSProperties => ({ position: "absolute", ...s });

const floorSheen =
  "linear-gradient(to bottom, rgba(0,0,0,0.45), rgba(0,0,0,0.05) 28%, rgba(255,214,160,0.07) 55%, rgba(0,0,0,0.3))";

/** A lamp with the light it throws: a warm bloom on the wall, a pool on the floor. */
function LitLamp({ style }: { style: CSSProperties }) {
  return (
    <div style={{ position: "absolute", aspectRatio: "70 / 250", ...style }}>
      <div
        className="glow pointer-events-none absolute left-1/2 top-[14%] aspect-square w-[520%] -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen"
        style={{ background: "radial-gradient(circle, rgba(255,186,90,0.32), rgba(255,160,60,0.1) 38%, transparent 66%)" }}
      />
      <div
        className="pointer-events-none absolute bottom-[-7%] left-1/2 h-[16%] w-[300%] -translate-x-1/2 rounded-[50%] mix-blend-screen"
        style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,196,110,0.3), transparent 70%)" }}
      />
      <Lamp className="relative h-full w-full" />
    </div>
  );
}

/** The pelli mandapam you see through, and then step into, the doorway. */
function Mandapam() {
  const strands = [
    { left: "9%", h: "16svh" },
    { left: "21%", h: "22svh" },
    { left: "34%", h: "13svh" },
    { left: "66%", h: "13svh" },
    { left: "79%", h: "22svh" },
    { left: "91%", h: "16svh" },
  ];
  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse 62% 52% at 50% 46%, #fff1cc 0%, #f6cf7a 36%, #d99a35 62%, #7a1a12 100%)",
      }}
    >
      <div className="tex-plaster absolute inset-0 opacity-70 mix-blend-multiply" />
      {/* far pillars (wide screens) */}
      {["left", "right"].map((side) => (
        <Pillar
          key={`far-${side}`}
          className="hidden md:block"
          style={abs({ [side]: "21vw", top: "12svh", bottom: "17svh", width: "clamp(24px, 3.4vw, 56px)", filter: "brightness(0.88)" })}
        />
      ))}
      {/* polished red-oxide floor, catching the glow */}
      <div style={abs({ left: 0, right: 0, bottom: 0, height: "15svh" })} className="bg-oxide">
        <div className="tex-plaster absolute inset-0 opacity-80 mix-blend-multiply" />
        <div className="absolute inset-0" style={{ background: floorSheen }} />
        <div
          className="absolute inset-x-[15%] top-0 h-full mix-blend-screen"
          style={{ background: "radial-gradient(ellipse 50% 60% at 50% 0%, rgba(255,214,140,0.35), transparent 75%)" }}
        />
        <div className="absolute inset-x-0 top-0 h-[3px] bg-zari/70" />
        <div className="absolute left-1/2 top-[18%] w-[min(70vw,48svh)] -translate-x-1/2 origin-top scale-y-[0.38] opacity-90">
          <Muggu cols={5} rows={4} size={400} diamond className="h-auto w-full" lineColor="var(--color-ivory)" strokeWidth={3} />
        </div>
      </div>
      {/* kalasams and lamps either side of the couple's place */}
      <Kalasam style={abs({ bottom: "12svh", left: "calc(50% - min(36vw, 34svh))", height: "13svh" })} />
      <Kalasam style={abs({ bottom: "12svh", right: "calc(50% - min(36vw, 34svh))", height: "13svh" })} />
      <LitLamp style={{ bottom: "12.5svh", left: "calc(50% - min(24vw, 21svh))", height: "19svh" }} />
      <LitLamp style={{ bottom: "12.5svh", right: "calc(50% - min(24vw, 21svh))", height: "19svh" }} />
      {/* near pillars with banana stems tied to them */}
      {(["left", "right"] as const).map((side) => (
        <div key={side}>
          <Pillar style={abs({ [side]: "2vw", top: "calc(64px + 7svh)", bottom: "13svh", width: "clamp(34px, 6vw, 96px)" })} />
          <BananaPlant
            flip={side === "right"}
            style={abs({ [side]: "calc(2vw + clamp(34px, 6vw, 96px) - 14px)", bottom: "13svh", height: "min(44svh, 62vw)" })}
          />
        </div>
      ))}
      {/* canopy: silk with folds and buttas */}
      <div style={abs({ left: 0, right: 0, top: 0, height: "calc(64px + 7svh)" })} className="bg-kumkum-deep">
        <Buttas className="absolute inset-0" opacity={0.35} />
        <div
          className="absolute inset-0"
          style={{
            background:
              "repeating-linear-gradient(90deg, rgba(0,0,0,0.22) 0 3px, transparent 3px 26px, rgba(255,220,180,0.07) 26px 30px, transparent 30px 52px), linear-gradient(to bottom, rgba(0,0,0,0.35), transparent 60%)",
          }}
        />
        <CanopyFringe className="absolute left-0 top-full" />
      </div>
      {strands.map((s) => (
        <MarigoldStrand key={s.left} count={14} style={abs({ left: s.left, top: "calc(64px + 7svh)", height: s.h })} />
      ))}
      {/* lamplit vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse 80% 75% at 50% 50%, transparent 55%, rgba(40,6,2,0.5) 100%)" }}
      />
    </div>
  );
}

/**
 * The opening film. Scrolling through this section walks the guest from the
 * doorstep, under the toranam, through the opening doors and into the pelli
 * mandapam. One variable (--p) drives everything; see `.journey` in globals.css.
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
    let raf = 0;

    const measure = () => {
      if (!doorway) return;
      const w = doorway.offsetWidth;
      const h = doorway.offsetHeight;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const cy = doorway.offsetTop + h / 2;
      // how far the camera must push for the arched doorway to cover the screen
      const need = Math.max(vw / w, (2 * cy) / h, (2 * (vh - cy)) / h) * 1.3;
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
          <Buttas className="absolute inset-0" opacity={0.2} />
          {/* dado: a Kanjeevaram border running along the foot of the wall */}
          <div style={abs({ left: 0, right: 0, bottom: "var(--floor)" })}>
            <PattuBorder height={26} />
          </div>
          {/* red-oxide floor with the muggu drawn at the doorstep */}
          <div style={abs({ left: 0, right: 0, bottom: 0, height: "var(--floor)" })} className="bg-oxide">
            <div className="tex-plaster absolute inset-0 opacity-80 mix-blend-multiply" />
            <div className="absolute inset-0" style={{ background: floorSheen }} />
            {/* light from the open doorway, spilling over the threshold */}
            <div
              className="absolute left-1/2 top-0 h-full -translate-x-1/2 mix-blend-screen"
              style={{
                width: "calc(var(--door-w) * 2.6)",
                opacity: "var(--cE)",
                background: "radial-gradient(ellipse 50% 85% at 50% 0%, rgba(255,214,140,0.65), rgba(255,190,100,0.15) 55%, transparent 75%)",
              }}
            />
            <div className="absolute left-1/2 top-[10%] -translate-x-1/2 origin-top scale-y-[0.38]" style={{ width: "min(82vw, calc(var(--floor) * 2.5))" }}>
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

          <DoorFrame
            style={abs({
              filter: "drop-shadow(0 1.2svh 1.6svh rgba(20,2,4,0.55))",
              left: "50%",
              translate: "-50% 0",
              width: "calc(var(--door-w) * 1.4)",
              height: "calc(var(--door-h) * 200 / 172)",
              top: `calc(${doorTop} - var(--door-h) * 22 / 172)`,
            })}
          />

          <div className="doorway">
            <div className="interior">
              <Mandapam />
            </div>
            <div className="door-panel left tex-wood">
              <DoorLeaf side="left" />
            </div>
            <div className="door-panel right tex-wood">
              <DoorLeaf side="right" />
            </div>
          </div>

          {/* toranam + marigold strands, swinging in over the door */}
          <div
            className="toranam"
            style={abs({ left: "50%", translate: "-50% 0", width: "calc(var(--door-w) * 1.75)", top: `calc(${doorTop} - var(--door-h) * 0.13)` })}
          >
            <div className="toranam-sway relative">
              <Toranam className="relative z-10 block w-full" />
              <MarigoldStrand count={12} className="absolute left-[3%] top-[10%]" style={{ height: "calc(var(--door-h) * 0.62)" }} />
              <MarigoldStrand count={12} className="absolute right-[3%] top-[10%]" style={{ height: "calc(var(--door-h) * 0.62)" }} />
            </div>
          </div>

          {/* brass lamps either side of the door */}
          {(["left", "right"] as const).map((side) => (
            <LitLamp
              key={side}
              style={{
                [side]: "max(1vw, calc(50% - var(--door-w) * 0.7 - var(--door-h) * 0.15 - 1.5svh))",
                bottom: "calc(var(--floor) - 2.4svh)",
                height: "calc(var(--door-h) * 0.55)",
              }}
            />
          ))}
        </div>

        {/* lamplit vignette over the house front; lifts as we step inside */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: "calc(1 - var(--dE))",
            background: "radial-gradient(ellipse 78% 72% at 50% 60%, transparent 50%, rgba(18,0,4,0.6) 100%)",
          }}
        />

        {/* ---------- words over the scene (never scaled) ---------- */}
        <div
          className="beat-a pointer-events-none absolute inset-x-0 top-16 flex flex-col items-center justify-center px-4 text-center"
          style={{ height: `calc(${doorTop} - 64px - var(--door-h) * 0.14)` }}
        >
          <p lang="te" className="telugu text-23 text-zari-light">
            శుభ వివాహం
          </p>
          <h1 id="hero-names" className="display mt-1 text-40 text-ivory sm:text-72">
            {SITE.groom.short} <span className="italic text-zari">&amp;</span>{" "}
            <span className="whitespace-nowrap">{SITE.bride.short}</span>
          </h1>
          <p className="mt-2 text-17 text-ivory sm:text-23">
            <time dateTime={MUHURTHAM.startISO}>
              <span className="whitespace-nowrap">{MUHURTHAM.displayDate}</span>
              <span aria-hidden> · </span>
              <span className="whitespace-nowrap">{MUHURTHAM.displayTime}</span>
            </time>
          </p>
          <p className="kicker mt-1 text-zari-light">{MUHURTHAM.city}</p>
          <p className="scroll-hint mt-4 text-13 text-ivory/85">Scroll to step inside ↓</p>
        </div>

        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[20svh] flex flex-col items-center px-6 text-center text-kumkum-dark">
          <div className="beat-e">
            <p className="display text-54 sm:text-72">
              {SITE.groom.short} <span className="italic text-zari-deep">&amp;</span>{" "}
              <span className="whitespace-nowrap">{SITE.bride.short}</span>
            </p>
            <p className="kicker mt-4">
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
            <p className="kicker mt-1">{MUHURTHAM.city}</p>
          </div>
          <p className="beat-f mt-6 max-w-[36ch] text-17">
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
