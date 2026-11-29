"use client";

import { useRef } from "react";
import { SITE } from "@/config/site";
import { useReveal } from "@/lib/scroll";
import { RsvpForm } from "./RsvpForm";

/** Who invites you, then the reply card, in the reference design's style. */
export function Rsvp() {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  return (
    <section ref={ref} id="rsvp" aria-labelledby="rsvp-title" className="rsvp-section">
      <div className="col col-pad">
        <div className="invited" data-reveal>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/darbar/top-design.webp" alt="" aria-hidden className="top-design" />
          <p className="invited-kicker">Invited by</p>
          <p className="invited-names">
            The {SITE.groom.family} &amp; {SITE.bride.family} Families
          </p>
          <p className="invited-rsvp">
            Please RSVP below <span aria-hidden>↓</span>
          </p>
        </div>

        <div data-reveal className="rsvp-wrap">
          <h2 id="rsvp-title" className="rsvp-heading">
            Please confirm your presence
          </h2>
          <p className="rsvp-sub">One reply for your whole family: tell us which celebrations you can make and how many of you are coming.</p>
          <p className="rsvp-by">
            Kindly reply by <strong>{SITE.rsvpBy.display}</strong>
          </p>
          <div className="rsvp-card">
            <RsvpForm />
          </div>
        </div>
      </div>
    </section>
  );
}
