"use client";

import { useRef } from "react";
import { SITE } from "@/config/site";
import { useScrollVars } from "@/lib/scroll";
import { Countdown } from "./Countdown";
import { RsvpForm } from "./RsvpForm";

/** The finale on maroon silk: who invites you, the countdown, the reply. */
export function Rsvp() {
  const ref = useRef<HTMLElement>(null);
  useScrollVars(ref);
  return (
    <section ref={ref} id="rsvp" aria-labelledby="rsvp-title" className="chapter silk-section">
      <div aria-hidden className="zari-band" />

      {/* invited-by strip */}
      <div className="invited-strip">
        <p className="kicker text-zari-light">Invited by</p>
        <p className="invited-names">
          The {SITE.groom.family} &amp; {SITE.bride.family} Families
        </p>
        <p className="invited-rsvp">
          Please RSVP below
          <span aria-hidden className="invited-arrow">
            ↓
          </span>
        </p>
      </div>

      <div className="chapter-page relative mx-auto max-w-[880px] px-4 pb-28 pt-6 sm:px-8">
        <Countdown />
        <div className="mt-16 text-center">
          <p className="kicker text-zari-light">Kindly reply</p>
          <h2 id="rsvp-title" className="names-l mt-2 text-[clamp(3rem,8.5vw,4.8rem)] text-ivory">
            Will you join us?
          </h2>
          <p className="mx-auto mt-3 max-w-[42ch] text-[1.15rem] italic text-[#f3e2c4]">
            One reply for your whole family: tell us which celebrations you can make and how many of you are coming.
          </p>
        </div>
        <div className="rsvp-card mt-10">
          <RsvpForm />
        </div>
      </div>
    </section>
  );
}
