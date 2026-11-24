import { SITE, COUPLE } from "@/config/site";
import { Muggu } from "./Muggu";
import { Buttas, PattuBorder } from "./journey/Art";

export function Footer() {
  return (
    <footer className="reveal-sheet on-silk relative overflow-hidden bg-kumkum-dark">
      <PattuBorder height={30} />
      <Buttas className="absolute inset-0 top-[30px]" opacity={0.2} />
      <div className="relative mx-auto flex max-w-[1200px] flex-col items-center gap-4 px-4 py-16 text-center sm:px-8">
        <Muggu cols={4} rows={5} size={96} diamond lineColor="var(--color-zari)" dotColor="var(--color-ivory)" strokeWidth={3} />
        <p className="display text-30 text-ivory">{COUPLE}</p>
        <p className="kicker text-zari-light">{SITE.hashtag}</p>
        <p className="max-w-[44ch] text-17 text-ivory/85">
          With love, the {SITE.groom.family} and {SITE.bride.family} families
        </p>
      </div>
    </footer>
  );
}
