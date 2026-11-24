import type { CSSProperties } from "react";
import { SITE } from "@/config/site";
import { MUHURTHAM } from "@/config/events";
import { Muggu } from "./Muggu";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/**
 * The first screen answers everything a guest needs in ten seconds:
 * names, date + time, city, and one RSVP button. The muggu drawing
 * itself is the site's one big motion moment.
 */
export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-names"
      className="relative overflow-hidden bg-terracotta text-rice"
    >
      <div className="mx-auto flex min-h-[calc(100svh-64px)] max-w-[1200px] flex-col items-center justify-center px-4 py-12 text-center sm:px-8 sm:py-16">
        <p className="telugu hero-in text-23 text-rice" style={delay(200)} lang="te">
          శుభ వివాహం
        </p>

        <Muggu
          cols={4}
          rows={5}
          size={208}
          diamond
          draw="load"
          drawMs={2800}
          drawDelayMs={500}
          className="my-6 sm:my-8 sm:w-[264px]"
          label="A muggu drawn as one unbroken line around twenty dots"
        />

        <h1 id="hero-names" className="display hero-in text-54 sm:text-72" style={delay(1100)}>
          {SITE.groom.short}
          <span className="block py-1 text-40 italic text-turmeric sm:inline sm:px-4 sm:py-0 sm:text-54" aria-label="and">
            &amp;
          </span>
          {SITE.bride.short}
        </h1>

        {/* date, time, city and RSVP are never animated — they're there from the first frame */}
        <p className="mt-6 text-23">
          <time dateTime={MUHURTHAM.startISO}>
            <span className="whitespace-nowrap">{MUHURTHAM.displayDate}</span>
            <span aria-hidden className="hidden sm:inline"> · </span>
            <span className="block whitespace-nowrap sm:inline">{MUHURTHAM.displayTime}</span>
          </time>
        </p>
        <p className="kicker mt-2 text-rice">{MUHURTHAM.city}</p>

        <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row">
          <a
            href="#rsvp"
            className="inline-flex min-h-12 items-center rounded-full bg-rice px-8 text-17 font-semibold text-leaf transition-colors hover:bg-ground"
          >
            RSVP
          </a>
          <a href="#events" className="inline-flex min-h-11 items-center px-4 text-17 text-rice underline decoration-rice/50 underline-offset-4 hover:decoration-rice">
            See the celebrations
          </a>
        </div>
      </div>
    </section>
  );
}
