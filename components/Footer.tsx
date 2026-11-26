import { SITE } from "@/config/site";

export function Footer() {
  return (
    <footer className="silk-footer">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-2 px-4 pb-16 pt-10 text-center">
        <span aria-hidden className="footer-rule" />
        <p className="names-m mt-4 text-[clamp(2.2rem,6vw,3.2rem)] text-ivory">
          {SITE.bride.short} &amp; {SITE.groom.short}
        </p>
        <p className="kicker text-zari-light">{SITE.hashtag}</p>
        <p className="mt-2 italic text-[#f3e2c4]">
          With love, the {SITE.groom.family} &amp; {SITE.bride.family} families
        </p>
      </div>
    </footer>
  );
}
