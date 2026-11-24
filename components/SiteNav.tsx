"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { SITE } from "@/config/site";
import { MusicButton } from "./MusicButton";

const LINKS = [
  { href: "#top", label: "Home" },
  { href: "#events", label: "Celebrations" },
  { href: "#families", label: "Families" },
  { href: "#rsvp", label: "RSVP" },
  { href: "#photos", label: "Photos" },
];

/** Hides while you scroll down (so the film gets the whole screen), returns on any scroll up. */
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

/** A thin silk bar: hamburger on the left, #VD in the middle, RSVP on the
 *  right. The hamburger opens a drawer with the sections. */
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
        className="on-silk sticky top-0 z-[70] border-b border-zari/30 bg-kumkum-dark/80 backdrop-blur-md transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{ transform: hidden && !open ? "translateY(-100%)" : "none" }}
      >
        <div className="mx-auto grid h-16 max-w-[1200px] grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-8">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="site-drawer"
            aria-label={open ? "Close menu" : "Open menu"}
            className={`hamburger justify-self-start ${open ? "is-open" : ""}`}
          >
            <span aria-hidden className="hamburger-bar" />
            <span aria-hidden className="hamburger-bar" />
            <span aria-hidden className="hamburger-bar" />
          </button>
          <a href="#top" className="display text-23 tracking-wide text-zari" aria-label="Back to the top">
            {SITE.hashtag}
          </a>
          <div className="flex items-center gap-2 justify-self-end">
            <MusicButton />
            <a
              href="#rsvp"
              className="inline-flex min-h-11 items-center rounded-full bg-zari px-5 text-17 font-semibold text-kumkum-dark transition-colors hover:bg-zari-light"
            >
              RSVP
            </a>
          </div>
        </div>
      </header>

      <div aria-hidden onClick={() => setOpen(false)} className={`drawer-backdrop ${open ? "is-open" : ""}`} />

      <nav id="site-drawer" aria-label="Sections" aria-hidden={!open} inert={!open} className={`drawer on-silk ${open ? "is-open" : ""}`}>
        <p className="kicker text-zari-light">{SITE.groom.short} &amp; {SITE.bride.short}</p>
        <ul className="mt-8 space-y-2">
          {LINKS.map((l, i) => (
            <li key={l.href} style={{ "--i": i } as CSSProperties}>
              <a
                ref={i === 0 ? firstLink : undefined}
                href={l.href}
                onClick={() => setOpen(false)}
                className="display block py-2 text-40 text-ivory transition-colors hover:text-zari-light"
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
