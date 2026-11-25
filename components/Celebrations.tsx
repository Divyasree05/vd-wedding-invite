import Image from "next/image";
import { EVENTS, mapsUrl, venueLabel, type WeddingEvent } from "@/config/events";
import { SITE } from "@/config/site";
import { buildGoogleCalendarUrl, icsDataUri } from "@/lib/calendar";
import { RevealGroup } from "./RevealGroup";

function Actions({ e }: { e: WeddingEvent }) {
  const maps = mapsUrl(e);
  const link =
    "inline-flex min-h-11 items-center rounded-full border border-zari/60 bg-ivory/70 px-4 text-[0.95rem] text-ink transition-colors hover:border-kumkum hover:text-kumkum";
  return (
    <div className="mt-6 flex flex-wrap justify-center gap-2">
      <a className={link} href={buildGoogleCalendarUrl(e)} target="_blank" rel="noopener noreferrer">
        Add to Google Calendar
      </a>
      <a className={link} href={icsDataUri(e)} download={`${e.slug}.ics`}>
        Apple / Outlook
      </a>
      {maps ? (
        <a className={link} href={maps} target="_blank" rel="noopener noreferrer">
          Directions
        </a>
      ) : null}
    </div>
  );
}

/** The two celebrations, as printed cards laid on the page. */
export function Celebrations() {
  const [wedding, reception] = EVENTS;
  return (
    <section id="events" aria-labelledby="events-title" className="relative px-4 py-24 sm:px-8 sm:py-32">
      <RevealGroup className="mx-auto max-w-[1180px]">
        <div className="text-center">
          <p className="caps text-zari-deep">Join us for</p>
          <h2 id="events-title" className="script mt-2 text-[clamp(3.2rem,9vw,5rem)] text-kumkum">
            The Celebrations
          </h2>
        </div>

        <div className="mt-16 grid items-start gap-16 lg:grid-cols-2 lg:gap-10">
          {/* the wedding: a Telugu card */}
          <article aria-labelledby="ev-wedding" className="reveal-item">
            <div
              className="event-card aspect-[4/5] -rotate-1 sm:aspect-[16/10]"
              style={{ backgroundImage: "url(/art/card-wedding.webp)" }}
            >
              <div className="absolute inset-x-[22%] inset-y-[12%] flex flex-col items-center justify-center text-center sm:inset-x-[24%]">
                <p lang="te" className="telugu text-[7cqw] leading-none text-kumkum sm:text-[4.4cqw]">
                  {wedding.teluguTitle}
                </p>
                <h3 id="ev-wedding" className="script mt-[1cqw] text-[11cqw] leading-none text-kumkum sm:text-[7cqw]">
                  The Wedding
                </h3>
                <p className="t-caps mt-[2cqw] text-[3.6cqw] text-zari-deep sm:text-[2.2cqw]">{wedding.displayDate}</p>
                <p className="mt-[2cqw] text-[5cqw] leading-snug sm:text-[3.1cqw]">
                  Events begin at <strong className="font-semibold">{wedding.displayTime}</strong>
                  <br />
                  <span className="text-kumkum">{wedding.highlight}</span>
                </p>
                <p className="mt-[1.5cqw] text-[4.3cqw] italic text-ink-soft sm:text-[2.7cqw]">
                  {venueLabel(wedding)}, {wedding.city}
                </p>
              </div>
            </div>
            <Actions e={wedding} />
          </article>

          {/* the reception: an evening party card with their photo */}
          <article aria-labelledby="ev-reception" className="reveal-item lg:mt-24">
            <div
              className="event-card aspect-[4/5] rotate-1 sm:aspect-[16/10]"
              style={{ backgroundImage: "url(/art/card-reception.webp)" }}
            >
              <div className="absolute inset-x-[16%] inset-y-[9%] flex flex-col items-center justify-center gap-[3cqw] sm:inset-x-[20%] sm:flex-row sm:gap-[3.5cqw]">
                <div
                  className="relative h-[44%] shrink-0 overflow-hidden sm:h-[78%]"
                  style={{
                    aspectRatio: "3 / 4",
                    borderRadius: "999px 999px 14px 14px",
                    boxShadow: "0 0 0 2px rgba(228,204,142,0.85), 0 0 0 6px rgba(255,255,255,0.35), 0 18px 30px -10px rgba(60,20,40,0.5)",
                  }}
                >
                  <Image
                    src={SITE.receptionPhoto.src}
                    alt="Divya Sree and Vineeth on a carved balcony"
                    fill
                    sizes="(min-width: 1024px) 220px, 40vw"
                    className="object-cover"
                    style={{
                      objectPosition: "55% 64%",
                      transform: "scale(2.1)",
                      transformOrigin: "55% 64%",
                      filter: "saturate(0.92) sepia(0.12) brightness(1.04)",
                    }}
                  />
                  {/* a warm wash so the photo sits in the sunset */}
                  <span className="absolute inset-0 bg-gradient-to-t from-[rgba(240,170,150,0.28)] to-transparent mix-blend-soft-light" />
                </div>
                <div className="min-w-0 text-center text-kumkum-dark">
                  <h3 id="ev-reception" className="script text-[11cqw] leading-none text-kumkum sm:text-[6cqw]">
                    Reception
                  </h3>
                  <p className="t-caps mt-[1.5cqw] text-[3.4cqw] text-kumkum-deep sm:text-[1.8cqw]">{reception.displayDate}</p>
                  <p className="mt-[1.5cqw] text-[5cqw] sm:text-[2.8cqw]">
                    <strong className="font-semibold">{reception.displayTime}</strong> onwards
                  </p>
                  <p className="mt-[1cqw] text-[4cqw] italic leading-snug sm:text-[2.3cqw]">{reception.highlight}</p>
                  <p className="mt-[1.5cqw] text-[4cqw] leading-snug sm:text-[2.3cqw]">
                    {venueLabel(reception)}, {reception.city}
                  </p>
                </div>
              </div>
            </div>
            <Actions e={reception} />
          </article>
        </div>
      </RevealGroup>
    </section>
  );
}
