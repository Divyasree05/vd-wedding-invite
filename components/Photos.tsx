"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { PHOTOS, type Photo } from "@/config/site";
import { useReveal } from "@/lib/scroll";

const BASE_SPEED = 38; // px per second, drifting left

type Zoom = { photo: Photo; from: DOMRect; open: boolean };

/**
 * A ribbon of photographs that drifts on its own. Swipe or drag to speed it
 * up, slow it down or send it back; it glides and settles to its own pace.
 * The mouse resting on it pauses it. Tap a photo and it grows from where it
 * is; tap again and it goes back.
 */
export function Photos() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const state = useRef({ x: 0, v: 0, hover: false, drag: false, lastX: 0, lastT: 0, moved: 0, paused: false });
  const [zoom, setZoom] = useState<Zoom | null>(null);
  useReveal(section);

  // the drift loop
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let prev = performance.now();
    const s = state.current;
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - prev) / 1000);
      prev = t;
      const half = el.scrollWidth / 2;
      if (!s.drag && !s.paused) {
        const target = s.hover || reduce ? 0 : -BASE_SPEED;
        // a fling eases back into the gentle drift
        s.v += (target - s.v) * Math.min(1, dt * 1.4);
        s.x += s.v * dt;
      }
      if (half > 0) {
        while (s.x <= -half) s.x += half;
        while (s.x > 0) s.x -= half;
      }
      el.style.transform = `translate3d(${s.x.toFixed(2)}px,0,0)`;
      raf = requestAnimationFrame(tick);
    };
    // only drift while the ribbon is on screen, so it costs nothing while you scroll elsewhere
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !raf) {
        prev = performance.now();
        raf = requestAnimationFrame(tick);
      } else if (!e.isIntersecting && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(el.parentElement ?? el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    state.current.paused = Boolean(zoom);
  }, [zoom]);

  const openPhoto = useCallback((i: number, el: HTMLElement) => {
    const photo = PHOTOS[i % PHOTOS.length];
    setZoom({ photo, from: el.getBoundingClientRect(), open: false });
    requestAnimationFrame(() => requestAnimationFrame(() => setZoom((z) => (z ? { ...z, open: true } : z))));
  }, []);

  const close = useCallback(() => {
    setZoom((z) => (z ? { ...z, open: false } : z));
    window.setTimeout(() => setZoom(null), 520);
  }, []);

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom, close]);

  const onDown = (e: React.PointerEvent) => {
    const s = state.current;
    s.drag = true;
    s.lastX = e.clientX;
    s.lastT = performance.now();
    s.moved = 0;
    s.v = 0;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const s = state.current;
    if (!s.drag) return;
    const now = performance.now();
    const dx = e.clientX - s.lastX;
    const dt = Math.max(1, now - s.lastT) / 1000;
    s.x += dx;
    s.v = s.v * 0.6 + (dx / dt) * 0.4;
    s.moved += Math.abs(dx);
    s.lastX = e.clientX;
    s.lastT = now;
  };
  const onUp = (e: React.PointerEvent) => {
    const s = state.current;
    if (!s.drag) return;
    s.drag = false;
    s.v = Math.max(-2400, Math.min(2400, s.v));
    if (s.moved < 8) {
      // a tap: open the photo under the finger
      const target = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-photo]");
      if (target) openPhoto(Number(target.dataset.photo), target);
    }
  };

  const strip = [...PHOTOS, ...PHOTOS];

  return (
    <section ref={section} id="photos" aria-labelledby="photos-title" className="photos-section">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/art/darbar/images-wrap.webp" alt="" aria-hidden className="photos-wrap-top" />
      <div>
        <header className="photos-head" data-reveal>
          <h2 id="photos-title" className="ref-heading">
            Our Story So Far
          </h2>
          <p className="ref-sub">
            <span className="hidden [@media(hover:hover)]:inline">Rest on a photo to pause · </span>Swipe to move · Tap a photo to see it
          </p>
        </header>

        <div
          className="ribbon mt-6"
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") state.current.hover = true;
          }}
          onPointerLeave={() => {
            state.current.hover = false;
          }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={() => {
            state.current.drag = false;
          }}
        >
          <div ref={track} className="ribbon-track">
            {strip.map((p, i) => (
              <button
                key={i}
                type="button"
                data-photo={i}
                className="ribbon-photo"
                style={{ aspectRatio: `${p.width} / ${p.height}` }}
                aria-label={`Open photo: ${p.alt}`}
                tabIndex={i < PHOTOS.length ? 0 : -1}
                aria-hidden={i >= PHOTOS.length || undefined}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openPhoto(i, e.currentTarget);
                  }
                }}
              >
                <Image src={p.thumb} alt="" fill sizes="340px" draggable={false} className="pointer-events-none object-cover" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {zoom ? <ZoomView zoom={zoom} onClose={close} /> : null}
    </section>
  );
}

function ZoomView({ zoom, onClose }: { zoom: Zoom; onClose: () => void }) {
  const { photo, from, open } = zoom;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const ratio = photo.width / photo.height;
  const w = Math.min(vw * 0.92, vh * 0.84 * ratio);
  const h = w / ratio;
  const rect = open
    ? { left: (vw - w) / 2, top: (vh - h) / 2, width: w, height: h }
    : { left: from.left, top: from.top, width: from.width, height: from.height };
  return (
    <div className="zoom" data-open={open || undefined} role="dialog" aria-modal="true" aria-label={photo.alt} onClick={onClose}>
      <div className="zoom-photo" style={rect}>
        <Image src={photo.src} alt={photo.alt} fill sizes="92vw" className="object-cover" priority />
      </div>
      <button type="button" className="zoom-close" aria-label="Close" onClick={onClose} autoFocus>
        ×
      </button>
    </div>
  );
}
