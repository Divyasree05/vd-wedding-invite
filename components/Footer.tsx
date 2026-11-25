import { SITE } from "@/config/site";

export function Footer() {
  return (
    <footer className="relative overflow-hidden">
      {/* the painted procession walks along the foot of the page */}
      <div
        aria-hidden
        className="h-[clamp(150px,24vw,240px)] bg-no-repeat"
        style={{
          backgroundImage: "url(/art/procession.webp)",
          backgroundSize: "auto 500%",
          backgroundPosition: "50% 82%",
          maskImage: "linear-gradient(to right, transparent, black 18%, black 82%, transparent)",
          WebkitMaskImage: "linear-gradient(to right, transparent, black 18%, black 82%, transparent)",
        }}
      />
      <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-2 px-4 pb-14 pt-6 text-center">
        <p className="script text-[clamp(2.4rem,7vw,3.6rem)] text-kumkum">
          {SITE.bride.short} &amp; {SITE.groom.short}
        </p>
        <p className="caps text-zari-deep">{SITE.hashtag}</p>
        <p className="mt-2 italic text-ink-soft">
          With love, the {SITE.bride.family} &amp; {SITE.groom.family} families
        </p>
      </div>
    </footer>
  );
}
