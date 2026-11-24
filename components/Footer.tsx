import { SITE, COUPLE } from "@/config/site";
import { Muggu } from "./Muggu";
import { Countdown } from "./Countdown";
import { Buttas, PattuBorder } from "./journey/Art";

export function Footer() {
  return (
    <footer className="reveal-sheet on-silk relative overflow-hidden bg-kumkum-dark">
      <PattuBorder height={30} />
      <Buttas className="absolute inset-0 top-[30px]" opacity={0.2} />
      <div className="relative mx-auto flex max-w-[1200px] flex-col items-center gap-12 px-4 py-16 text-center sm:px-8 sm:py-24">
        <Countdown />
        <div className="flex w-full max-w-[420px] items-center gap-4" aria-hidden>
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-zari/50" />
          <Muggu cols={2} rows={3} size={40} diamond lineColor="var(--color-zari)" dotColor="var(--color-ivory)" strokeWidth={3.4} />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-zari/50" />
        </div>
        <div className="flex flex-col items-center gap-3">
          <p className="display text-30 text-ivory">{COUPLE}</p>
          <p className="kicker text-zari-light">{SITE.hashtag}</p>
          <p className="max-w-[44ch] text-17 text-ivory/85">
            With love, the {SITE.groom.family} and {SITE.bride.family} families
          </p>
        </div>
      </div>
    </footer>
  );
}
