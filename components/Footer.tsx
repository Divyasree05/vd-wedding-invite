import { SITE, COUPLE } from "@/config/site";
import { Muggu } from "./Muggu";

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-4 px-4 py-16 text-center sm:px-8">
        <Muggu cols={4} rows={5} size={96} diamond lineColor="var(--color-terracotta)" strokeWidth={3} />
        <p className="display text-30">{COUPLE}</p>
        <p className="kicker text-terracotta">{SITE.hashtag}</p>
        <p className="max-w-[44ch] text-17 text-ink-soft">
          With love, the {SITE.groom.family} and {SITE.bride.family} families
        </p>
      </div>
    </footer>
  );
}
