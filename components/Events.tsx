import { EVENTS, venueLabel, mapsUrl, type WeddingEvent } from "@/config/events";
import { buildGoogleCalendarUrl, icsDataUri } from "@/lib/calendar";
import { SectionHead } from "./SectionHead";
import { Muggu } from "./Muggu";

function Actions({ e }: { e: WeddingEvent }) {
  const maps = mapsUrl(e);
  const link =
    "inline-flex min-h-11 items-center rounded-full border border-line px-4 text-17 text-ink transition-colors hover:border-ink-soft";
  return (
    <div className="flex flex-wrap gap-2">
      <a className={link} href={buildGoogleCalendarUrl(e)} target="_blank" rel="noopener noreferrer">
        Add to Google Calendar
      </a>
      <a className={link} href={icsDataUri(e)} download={`${e.slug}.ics`}>
        Add to Apple / Outlook
      </a>
      {maps ? (
        <a className={link} href={maps} target="_blank" rel="noopener noreferrer">
          Directions to {e.venueName}
        </a>
      ) : null}
    </div>
  );
}

function Venue({ e }: { e: WeddingEvent }) {
  return (
    <p className="text-17 text-ink-soft">
      <span className={e.venueName ? "text-ink" : "italic"}>{venueLabel(e)}</span>
      <span aria-hidden> · </span>
      {e.city}
    </p>
  );
}

/**
 * Not two identical cards: the Pelli Muhurtham is the feature (wide, with a
 * large muggu), the Reception sits beside it, smaller and offset.
 */
export function Events() {
  const [muhurtham, reception] = EVENTS;
  return (
    <section aria-labelledby="events-title" id="events" className="mx-auto max-w-[1200px] px-4 py-16 sm:px-8 sm:py-24">
      <SectionHead id="events-title" kicker="Two days in Dallas" title="The celebrations" />

      <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-start">
        <article
          aria-labelledby="ev-muhurtham"
          className="relative overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface p-6 sm:p-8 lg:col-span-7"
        >
          <Muggu
            cols={3}
            rows={4}
            size={220}
            diamond
            draw="static"
            lineColor="var(--color-line)"
            dotColor="var(--color-line)"
            strokeWidth={2}
            className="pointer-events-none absolute -right-12 -top-12"
          />
          <p lang="te" className="telugu text-23 text-terracotta">
            {muhurtham.teluguTitle}
          </p>
          <h3 id="ev-muhurtham" className="display relative mt-1 text-40 sm:text-54">
            {muhurtham.title}
          </h3>
          <p className="mt-6 text-23 text-ink">
            <time dateTime={muhurtham.startISO}>{muhurtham.displayDate}</time>
          </p>
          <p className="display mt-1 text-54 text-terracotta">{muhurtham.displayTime}</p>
          <div className="mt-4">
            <Venue e={muhurtham} />
          </div>
          <div className="mt-8">
            <Actions e={muhurtham} />
          </div>
        </article>

        <article
          aria-labelledby="ev-reception"
          className="rounded-[var(--radius-card)] border border-line bg-surface p-6 sm:p-8 lg:col-span-5 lg:mt-24"
        >
          <p lang="te" className="telugu text-23 text-terracotta">
            {reception.teluguTitle}
          </p>
          <h3 id="ev-reception" className="display mt-1 text-40">
            {reception.title}
          </h3>
          <p className="mt-6 text-23 text-ink">
            <time dateTime={reception.startISO}>{reception.displayDate}</time>
          </p>
          <p className="display mt-1 text-40 text-terracotta">{reception.displayTime}</p>
          <div className="mt-4">
            <Venue e={reception} />
          </div>
          <div className="mt-8">
            <Actions e={reception} />
          </div>
        </article>
      </div>
    </section>
  );
}
