import Image from "next/image";
import { SITE } from "@/config/site";
import { SectionHead } from "./SectionHead";
import { Muggu } from "./Muggu";

/** The couple's photos. Until they arrive: one honest "coming soon" panel, no fake images. */
export function Gallery() {
  const photos = SITE.photos;
  return (
    <section aria-labelledby="photos-title" id="photos" className="mx-auto max-w-[1200px] px-4 py-16 sm:px-8 sm:py-24">
      <SectionHead id="photos-title" kicker="Moments" title="A few photographs" align="right" tone="paper" />

      {photos.length === 0 ? (
        <div className="reveal-card mt-12 flex flex-col items-center gap-6 rounded-[var(--radius-card)] border border-dashed border-zari-deep/50 bg-ivory/50 px-6 py-16 text-center">
          <Muggu cols={3} rows={2} size={120} diamond lineColor="var(--color-kumkum)" dotColor="var(--color-turmeric)" />
          <p className="display text-30 text-ink">Photographs coming soon</p>
          <p className="max-w-[44ch] text-17 text-ink-soft">
            {SITE.groom.short} and {SITE.bride.short}’s pictures will appear here closer to the day.
          </p>
        </div>
      ) : (
        <ul className="mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 sm:grid sm:grid-cols-3 sm:overflow-visible">
          {photos.map((p, i) => (
            <li key={p.src} className={`w-[80%] shrink-0 snap-center sm:w-auto ${i % 3 === 1 ? "sm:mt-16" : ""}`}>
              <Image
                src={p.src}
                alt={p.alt}
                width={p.width}
                height={p.height}
                sizes="(min-width: 640px) 33vw, 80vw"
                loading="lazy"
                className="zari-frame h-auto w-full rounded-[var(--radius-card)]"
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
