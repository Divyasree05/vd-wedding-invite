"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { SITE } from "@/config/site";
import { EVENTS, mapsUrl, venueLabel, type WeddingEvent } from "@/config/events";
import { buildGoogleCalendarUrl } from "@/lib/calendar";
import { useReveal, useScrollFade } from "@/lib/scroll";
import { Birds } from "./Birds";
import { Petals } from "./Petals";

/*
 * The first long scene, laid out exactly like the reference design on a
 * 430px-wide canvas (every number below is a design pixel, scaled with
 * --d = column width / 430): the sky, sun, clouds and mountains, the bell
 * arch, the couple's names, the temple, our unrolling scroll on the temple
 * path, then the peacock garden and the celebration cards.
 */
const A = "/art/darbar";
const PEACOCK_TOP = 1240;
const PEACOCK_HEIGHT = 2074;
const SCENE_HEIGHT = PEACOCK_TOP + PEACOCK_HEIGHT;
const d = (n: number) => `calc(${n} * var(--d))`;
const at = (x: number, y: number, w: number, h?: number, z?: number): CSSProperties => ({
  left: d(x),
  top: d(y),
  width: d(w),
  ...(h !== undefined ? { height: d(h) } : {}),
  ...(z !== undefined ? { zIndex: z } : {}),
});

function Layer({ style, className = "", children }: { style: CSSProperties; className?: string; children: ReactNode }) {
  return (
    <div className={`dl ${className}`} style={style}>
      {children}
    </div>
  );
}

function Img({ src, className = "" }: { src: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" aria-hidden className={`dl-img ${className}`} draggable={false} />;
}

function EventCard({ e }: { e: WeddingEvent }) {
  const maps = mapsUrl(e);
  const isWedding = e.slug === "muhurtham";
  return (
    <div className="evc2">
      <div className={`evc2-art ${isWedding ? "is-gods" : "is-photo"}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={isWedding ? "/art/kalyanam-scene.webp" : SITE.receptionPhoto.src}
          alt={isWedding ? "Sita and Rama at their wedding, painted" : "Divya Sree and Vineeth on a carved balcony"}
          loading="lazy"
        />
      </div>
      <div className="evc2-body">
        {isWedding ? (
          <p lang="te" className="ev-telugu">
            {e.teluguTitle}
          </p>
        ) : null}
        <h3 className="ev-title">{isWedding ? "The Wedding" : e.title}</h3>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${A}/countdown-divider.webp`} alt="" aria-hidden className="evc2-divider" />
        <p className="ev-date" style={{ fontSize: "1.25em" }}>{e.displayDate}</p>
        {isWedding ? (
          <>
            <p className="ev-line ev-accent">{e.highlight}</p>
            <p className="ev-line">Celebrations commence at {e.displayTime}</p>
          </>
        ) : (
          <p className="ev-line">{e.displayTime} onwards</p>
        )}
        <p className="ev-line ev-location" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.35em" }}>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="1em"
            height="1em"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.5" />
          </svg>
          <span>{venueLabel(e)}</span>
        </p>
        <p className="ev-dress">
          Dress code · <span>{e.dressCode}</span>
        </p>
        <p className="ev-links">
          <a href={buildGoogleCalendarUrl(e)} target="_blank" rel="noopener noreferrer">
            Add to calendar
          </a>
          {maps ? (
            <>
              <span aria-hidden> · </span>
              <a href={maps} target="_blank" rel="noopener noreferrer">
                Directions
              </a>
            </>
          ) : null}
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${A}/lotus-icon.webp`} alt="" aria-hidden className="evc2-lotus" />
      </div>
    </div>
  );
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function Story() {
  const root = useRef<HTMLElement>(null);
  const sun = useRef<HTMLDivElement>(null);
  const cloud = useRef<HTMLDivElement>(null);
  const mountain = useRef<HTMLDivElement>(null);
  const temple = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const win = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const lower = useRef<HTMLDivElement>(null);
  const n1 = useRef<HTMLSpanElement>(null);
  const n2 = useRef<HTMLSpanElement>(null);
  const n3 = useRef<HTMLSpanElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const opened = useRef(false);
  const [shower, setShower] = useState(false);
  const [wedding, reception] = EVENTS;
  const { bride, groom } = SITE;
  useReveal(root, 0.25);
  useScrollFade(root, ".evc2");

  // wide screens: stretch the blurred copy of the painting sideways to fill the window
  useEffect(() => {
    const el = backdrop.current;
    if (!el) return;
    const fit = () => {
      const col = el.firstElementChild as HTMLElement | null;
      if (col && col.offsetWidth) el.style.setProperty("--sx", (window.innerWidth / col.offsetWidth).toFixed(3));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // build the scene when the envelope opens
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const show = () => el.setAttribute("data-enter", "true");
    window.addEventListener("invite:open", show);
    if (document.documentElement.dataset.invite === "open") show();
    return () => window.removeEventListener("invite:open", show);
  }, []);

  // parallax like the reference (sun/clouds 0.7, mountains 0.5, temple 0.2) and the scroll unrolling
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      if (win.current) win.current.style.transform = "none";
      if (sheet.current) sheet.current.style.transform = "none";
      return;
    }
    // where the browser can tie animations to the scroll itself (CSS scroll timelines), the
    // parallax and the names run off the main thread from CSS; this loop only unrolls the scroll
    const cssScroll = typeof CSS !== "undefined" && CSS.supports?.("animation-timeline: scroll()");
    // the scroll unrolling also runs from CSS (a view timeline on the paper) where supported;
    // this loop then only watches for the moment to shower petals
    const cssUnroll = typeof CSS !== "undefined" && CSS.supports?.("view-timeline: --paper block");
    let raf = 0;
    // the paper track never moves inside the scene, so measure it once (and on resize)
    // instead of reading layout again after writing styles every frame
    let paperTop = 0;
    let paperH = 0;
    let lastHidden = "";
    const measure = () => {
      const el = root.current;
      const pt = paper.current;
      if (!el || !pt) return;
      const rr = el.getBoundingClientRect();
      const pr = pt.getBoundingClientRect();
      paperTop = pr.top - rr.top;
      paperH = pr.height;
    };
    measure();
    const update = () => {
      raf = 0;
      const el = root.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom < -100 || r.top > vh) return;
      const y = Math.max(0, -r.top);
      if (!cssScroll && y < vh * 2.2) {
        if (sun.current) sun.current.style.transform = `translate3d(0, ${(-0.7 * y).toFixed(1)}px, 0)`;
        if (cloud.current) cloud.current.style.transform = `translate3d(0, ${(-0.7 * y).toFixed(1)}px, 0)`;
        if (mountain.current) mountain.current.style.transform = `translate3d(0, ${(-0.5 * y).toFixed(1)}px, 0)`;
        if (temple.current) temple.current.style.transform = `translate3d(0, ${(-0.2 * y).toFixed(1)}px, 0)`;
        const sc = Math.max(0.3, 1 - y / 1000).toFixed(4);
        const op = Math.max(0, 1 - y / 714).toFixed(3);
        const turn = 0.072 * y;
        const nm = (el: HTMLSpanElement | null, drift: number, dir: number) => {
          if (!el) return;
          el.style.transform = `translate3d(0, ${(drift * y).toFixed(1)}px, 0) rotate(${(dir * turn).toFixed(2)}deg) scale(${sc})`;
          el.style.opacity = op;
        };
        nm(n1.current, 0.8, 1);
        nm(n2.current, 0.7, -1);
        nm(n3.current, 0.6, -1);
      }
      if (paperH) {
        const top = r.top + paperTop;
        const u = ease(Math.min(1, Math.max(0, (vh * 0.92 - top) / (paperH * 0.95))));
        const hidden = ((1 - u) * 100).toFixed(2);
        if (!cssUnroll && hidden !== lastHidden) {
          lastHidden = hidden;
          if (win.current) win.current.style.transform = `translate3d(0, -${hidden}%, 0)`;
          if (sheet.current) sheet.current.style.transform = `translate3d(0, ${hidden}%, 0)`;
          if (lower.current) lower.current.style.transform = `translate3d(0, ${(u * 100).toFixed(2)}%, 0)`;
        }
        if (u > 0.97 && !opened.current) {
          opened.current = true;
          setShower(true);
        }
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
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
    <section ref={root} id="top" className="story" aria-labelledby="hero-names">
      <div ref={backdrop} aria-hidden className="story-backdrop">
        <div className="col">
          <div className="canvas" style={{ height: d(SCENE_HEIGHT) }}>
            <Layer style={at(-3, -1, 434, 802)}>
              <Img src={`${A}/sky.webp`} className="cover" />
            </Layer>
            <Layer style={at(-3, 336, 434, 430)}>
              <Img src={`${A}/mountain.webp`} />
            </Layer>
            <Layer style={at(-4, 348, 436, 1570)}>
              <Img src={`${A}/temple-gopuram-2.webp`} />
            </Layer>
            <Layer style={at(-3, 1142, 436, 476)}>
              <Img src={`${A}/peacock-pillars.webp`} />
            </Layer>
            <Layer style={at(-3, PEACOCK_TOP, 436, PEACOCK_HEIGHT)}>
              <Img src={`${A}/peacock-bg.webp`} />
            </Layer>
            <div className="dl tan-fill" style={at(-3, SCENE_HEIGHT - 34, 436, 700)} />
          </div>
        </div>
      </div>
      <div className="col">
        <div className="canvas" style={{ height: d(SCENE_HEIGHT) }}>
          {/* ---------- the opening scene ---------- */}
          <div className="grp grp-details">
            <Layer style={at(-3, -1, 434, 802, -1)}>
              <Img src={`${A}/sky.webp`} className="cover" />
            </Layer>
            <div className="dl" style={at(-3, -1, 434, 499, 5)}>
              <Birds className="story-birds" />
            </div>
            <div ref={cloud} className="dl px plx-70" style={at(-3, 90, 435, 351, 6)}>
              <Img src={`${A}/cloud.webp`} className="in-cloud" />
            </div>
            <div ref={sun} className="dl px plx-70" style={at(52, 265, 264, 224, 6)}>
              <Img src={`${A}/sun.webp`} className="in-sun" />
            </div>
            <div ref={mountain} className="dl px plx-50" style={at(-3, 336, 434, 430, 7)}>
              <Img src={`${A}/mountain.webp`} className="in-mountain" />
            </div>
            <Layer style={at(-9, 0, 446, 228, 8)} className="in-frame">
              <Img src={`${A}/bell-frame.webp`} />
            </Layer>
            <Layer style={at(33, -1, 43, 181, 9)} className="in-bell bell-swing">
              <Img src={`${A}/bell-1.webp`} />
            </Layer>
            <Layer style={at(334, -1, 52, 181, 9)} className="in-bell bell-swing b2">
              <Img src={`${A}/bell-1.webp`} />
            </Layer>
            <Layer style={at(9, 0, 37, 137, 9)} className="in-bell bell-swing b3">
              <Img src={`${A}/bell-3.webp`} />
            </Layer>
            <Layer style={at(363, 15, 46, 121, 9)} className="in-bell bell-swing b4">
              <Img src={`${A}/bell-3.webp`} />
            </Layer>

            {/* names, behind the temple */}
            <h1 id="hero-names" className="dl names" style={at(21, 150, 386, undefined, 9)}>
              <span ref={n1} className="nm-move nm-move-1">
                <span className="nm in-n1">{bride.short}</span>
              </span>
              <span ref={n2} className="nm-move nm-move-2">
                <span className="nm-weds in-n2">weds</span>
              </span>
              <span ref={n3} className="nm-move nm-move-3">
                <span className="nm in-n3">{groom.short}</span>
              </span>
            </h1>

            <div ref={temple} className="dl px plx-20" style={at(-4, 348, 436, 1570, 9)}>
              <Img src={`${A}/temple-gopuram-2.webp`} className="in-temple" />
            </div>

          </div>

          {/* ---------- the peacock garden and the celebrations ---------- */}
          <div className="grp grp-timeline">
            <Layer style={at(-3, 1142, 436, 476, 0)}>
              <Img src={`${A}/peacock-pillars.webp`} />
            </Layer>
            <Layer style={at(-3, PEACOCK_TOP, 436, PEACOCK_HEIGHT, 1)}>
              <Img src={`${A}/peacock-bg.webp`} />
            </Layer>
            <div className="dl tan-fill" style={at(-3, SCENE_HEIGHT - 34, 436, 700, 1)} />

            <div className="dl" style={at(29, 1640, 372, 700, 9)}>
              <EventCard e={wedding} />
            </div>
            <div className="dl" style={at(29, 2480, 372, 655, 9)}>
              <EventCard e={reception} />
            </div>

            <Layer style={at(-2, 2390, 71, 102, 8)}>
              <Img src={`${A}/pillar-l1.webp`} />
            </Layer>
            <Layer style={at(361, 2390, 70, 101, 8)}>
              <Img src={`${A}/pillar-r3.webp`} />
            </Layer>
            <Layer style={at(-2, 3180, 71, 102, 8)}>
              <Img src={`${A}/pillar-l3.webp`} />
            </Layer>
            <Layer style={at(361, 3180, 70, 101, 8)}>
              <Img src={`${A}/pillar-r3.webp`} />
            </Layer>
          </div>

          {/* ---------- the invitation scroll on the temple path ---------- */}
            <div id="couple" className="dl manuscript" style={at(54, 918, 322, undefined, 3)}>
              <div className="roller" aria-hidden />
              <div ref={paper} className="paper-track" style={{ height: d(512) }}>
                <div className="paper-clip">
                  <div ref={win} className="paper-window" style={{ transform: "translate3d(0, -100%, 0)" }}>
                    <div ref={sheet} className="paper" style={{ transform: "translate3d(0, 100%, 0)" }}>
                      <p lang="te" className="pp-ganesha">
                        ॥ శ్రీ గణేశాయ నమః ॥
                      </p>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`${A}/ganesha.webp`} alt="" aria-hidden className="pp-ganesha-img" />
                      <p lang="te" className="pp-shlok">
                        వక్రతుండ మహాకాయ సూర్యకోటి సమప్రభ।
                        <br />
                        నిర్విఘ్నం కురు మే దేవ సర్వకార్యేషు సర్వదా॥
                      </p>
                      <p className="pp-para">With the blessings of our families, we request the honour of your presence at the wedding celebration of</p>
                      <h2 className="pp-name" style={{ marginRight: 20 }}>
                        <span className="pp-name-prefix">Chi. Sow.</span> {bride.short}
                      </h2>
                      <p className="pp-parents">
                        {bride.relation} {bride.parents}
                      </p>
                      <p className="pp-with">with</p>
                      <h2 className="pp-name"><span className="pp-name-prefix">Chi.</span> {groom.short}</h2>
                      <p className="pp-parents">
                        {groom.relation} {groom.parents}
                      </p>
                      <span className="invited-divider" style={{ marginTop: "40px" }} aria-hidden="true"><span></span></span>
                    </div>
                  </div>
                </div>
                <div ref={lower} className="roller-lower" aria-hidden>
                  <div className="roller roller-bottom" />
                </div>
              </div>
            </div>
          <div className="dl" style={{ ...at(0, 900, 430, 700, 11), pointerEvents: "none" }}>
            <Petals play={shower} count={26} seed={11} />
          </div>
        </div>
      </div>
    </section>
  );
}
