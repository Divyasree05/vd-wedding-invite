import { SITE } from "@/config/site";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="mx-auto flex max-w-[520px] flex-col items-center gap-1 px-6 pb-16 pt-6 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/darbar/top-design.webp" alt="" aria-hidden className="w-full max-w-[380px]" />
        <p className="footer-names mt-4">
          {SITE.bride.short} &amp; {SITE.groom.short}
        </p>
        <p className="footer-tag">{SITE.hashtag}</p>
        <p className="footer-love">
          With love, the {SITE.groom.family} &amp; {SITE.bride.family} families
        </p>
      </div>
    </footer>
  );
}
