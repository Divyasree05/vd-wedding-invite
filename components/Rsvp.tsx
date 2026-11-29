"use client";

import { useRef, type CSSProperties } from "react";
import { SITE } from "@/config/site";
import { EVENTS, mapsUrl } from "@/config/events";
import { useReveal } from "@/lib/scroll";
import { RsvpForm } from "./RsvpForm";

/** Who invites you, then the reply card, in the reference design's style. */
export function Rsvp() {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const directionsEvent = EVENTS.find((event) => event.venueName);
  const directionsUrl = directionsEvent ? mapsUrl(directionsEvent) : null;
  const mapEmbedUrl =
    directionsEvent && directionsUrl
      ? `https://maps.google.com/maps?q=${encodeURIComponent(`${directionsEvent.venueName}, ${directionsEvent.city}`)}&z=14&output=embed`
      : null;

  return (
    <section ref={ref} id="rsvp" aria-labelledby="rsvp-title" className="rsvp-section">
      <div className="col col-pad">
        <div className="invited" data-reveal>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/darbar/top-design.webp" alt="" aria-hidden className="top-design" />
          <p className="invited-kicker">Invited by</p>
          {/* keep "& Name" together so each couple breaks neatly on phones */}
          <p className="invited-names">{SITE.groom.parents.replace("& ", "&\u00a0")}</p>
          <span className="invited-divider" aria-hidden>
            <span />
          </span>
          <p className="invited-names">{SITE.bride.parents.replace("& ", "&\u00a0")}</p>
        </div>

        {/* each piece rises in on its own as it reaches the screen, a beat apart */}
        <div className="rsvp-wrap">
          <h2 id="rsvp-title" className="rsvp-heading" data-reveal>
            Please confirm your presence
          </h2>
          <p className="rsvp-sub" data-reveal style={{ "--rd": "90ms" } as CSSProperties}>
            One reply for your whole family: tell us which celebrations you can make and how many of you are coming.
          </p>
          <p className="rsvp-by" data-reveal style={{ "--rd": "170ms" } as CSSProperties}>
            Kindly reply by <strong>{SITE.rsvpBy.display}</strong>
          </p>
          <div className="rsvp-card" data-reveal style={{ "--rd": "240ms" } as CSSProperties}>
            <RsvpForm />
          </div>
          {directionsEvent && directionsUrl && mapEmbedUrl ? (
            <section
              data-reveal
              aria-labelledby="venue-directions-title"
              className="mx-auto mt-8 w-full max-w-[520px] overflow-hidden rounded-[30px] bg-gradient-to-br from-amber-900 via-[#86520f] to-[#a56616] text-ivory shadow-2xl"
            >
              <div className="px-6 py-6 text-center sm:px-8 sm:py-7">
                <h3 id="venue-directions-title" className="font-serif text-2xl font-semibold text-amber-200">
                  Directions to the venue
                </h3>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full border border-amber-200/60 px-5 text-17 font-semibold text-amber-100 transition-colors hover:bg-white/10"
                >
                  Open in Google Maps
                </a>
              </div>
              <iframe
                title={`Map to ${directionsEvent.venueName}`}
                src={mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="map-frame block h-64 w-full border-0 sm:h-72"
              />
            </section>
          ) : null}
        </div>
      </div>
    </section>
  );
}
