import { Countdown } from "./Countdown";
import { RsvpForm } from "./RsvpForm";
import { RevealGroup } from "./RevealGroup";

/** Countdown, then the RSVP card. */
export function Rsvp() {
  return (
    <section id="rsvp" aria-labelledby="rsvp-title" className="relative px-4 pb-28 pt-24 sm:px-8 sm:pt-32">
      <RevealGroup className="mx-auto max-w-[860px]">
        <div className="reveal-item">
          <Countdown />
        </div>
        <div className="reveal-item mt-20 text-center">
          <p className="caps text-zari-deep">Kindly reply</p>
          <h2 id="rsvp-title" className="script mt-2 text-[clamp(3.2rem,9vw,5rem)] text-kumkum">
            Will you join us?
          </h2>
          <p className="mx-auto mt-2 max-w-[42ch] italic text-ink-soft">
            One reply for your whole family: tell us which celebrations you can make and how many of you are coming.
          </p>
        </div>
        <div className="reveal-item mt-10">
          <RsvpForm />
        </div>
      </RevealGroup>
    </section>
  );
}
