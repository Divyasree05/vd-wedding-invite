"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { SITE } from "@/config/site";
import { EVENTS, mapsUrl } from "@/config/events";
import { MusicButton } from "./MusicButton";

const DIRECTIONS_URL = EVENTS.map(mapsUrl).find((url) => url !== null) ?? "#rsvp";

const LINKS = [
  { href: "#top", label: "Home" },
  { href: "#couple", label: "Couple & Celebrations" },
  { href: "#photos", label: "Photos" },
  { href: "#rsvp", label: "RSVP" },
  { href: DIRECTIONS_URL, label: "Directions", external: true },
];

/** Hides while you scroll down, returns on any scroll up. */
function useHideOnScroll() {
  const [hidden, setHidden] = useState(false);
  const last = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last.current) < 6) return;
      setHidden(y > last.current && y > 120);
      last.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return hidden;
}

export function SiteNav() {
  const hidden = useHideOnScroll();
  const [open, setOpen] = useState(false);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <header
        className="sticky top-0 z-[70] transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{ transform: hidden && !open ? "translateY(-100%)" : "none" }}
      >
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-3 sm:px-6">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="site-drawer"
            aria-label={open ? "Close menu" : "Open menu"}
            className={`hamburger bg-ivory/90 ring-1 ring-zari/40 ${open ? "is-open" : ""}`}
          >
            <span aria-hidden className="hamburger-bar" />
            <span aria-hidden className="hamburger-bar" />
            <span aria-hidden className="hamburger-bar" />
          </button>
          <div className="flex items-center gap-2">
            <a
              href="#rsvp"
              className="inline-flex min-h-11 items-center rounded-full bg-kumkum px-5 font-serif text-[1rem] font-semibold text-ivory shadow-[0_8px_20px_-10px_rgba(122,31,58,0.7)] transition-colors hover:bg-kumkum-deep"
            >
              RSVP
            </a>
            <a
              href={DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-full bg-kumkum px-5 font-serif text-[1rem] font-semibold text-ivory shadow-[0_8px_20px_-10px_rgba(122,31,58,0.7)] transition-colors hover:bg-kumkum-deep"
            >
              Directions
            </a>
          </div>
        </div>
      </header>

      {/* always on screen (the bar above slides away on scroll), so the song is easy to switch off */}
      <div className="fixed bottom-5 right-4 z-[70] drop-shadow-[0_6px_14px_rgba(60,20,30,0.28)]">
        <MusicButton />
      </div>

      <div aria-hidden onClick={() => setOpen(false)} className={`drawer-backdrop ${open ? "is-open" : ""}`} />

      <nav id="site-drawer" aria-label="Sections" aria-hidden={!open} inert={!open} className={`drawer paper ${open ? "is-open" : ""}`}>
        <p className="caps text-zari-deep">{SITE.hashtag}</p>
        <ul className="mt-6 space-y-1">
          {LINKS.map((l, i) => (
            <li key={l.href} style={{ "--i": i } as CSSProperties}>
              <a
                ref={i === 0 ? firstLink : undefined}
                href={l.href}
                onClick={() => setOpen(false)}
                target={l.external ? "_blank" : undefined}
                rel={l.external ? "noopener noreferrer" : undefined}
                className="names-m block py-1.5 text-[2.2rem] leading-tight transition-colors hover:text-kumkum-deep"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
