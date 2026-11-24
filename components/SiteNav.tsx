import { SITE } from "@/config/site";
import { MusicButton } from "./MusicButton";

const LINKS = [
  { href: "#events", label: "Events" },
  { href: "#families", label: "Families" },
  { href: "#photos", label: "Photos" },
];

export function SiteNav() {
  return (
    <header className="on-silk sticky top-0 z-40 border-b border-zari/40 bg-kumkum-dark/95 backdrop-blur-sm">
      <nav
        aria-label="Sections"
        className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-8"
      >
        <a href="#top" className="display text-23 text-zari" aria-label="Back to the top">
          {SITE.groom.short[0]}
          <span className="px-1 italic text-zari-light">&amp;</span>
          {SITE.bride.short[0]}
        </a>
        <div className="flex items-center gap-2 sm:gap-6">
          <ul className="hidden items-center gap-6 sm:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-17 text-ivory/85 transition-colors hover:text-ivory">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <MusicButton />
          <a
            href="#rsvp"
            className="inline-flex min-h-11 items-center rounded-full bg-zari px-6 text-17 font-semibold text-kumkum-dark transition-colors hover:bg-zari-light"
          >
            RSVP
          </a>
        </div>
      </nav>
    </header>
  );
}
