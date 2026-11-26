"use client";

import Image from "next/image";
import { useRef, type PointerEvent, type ReactNode } from "react";
import { EVENTS, mapsUrl, venueLabel, type WeddingEvent } from "@/config/events";
import { SITE } from "@/config/site";
import { buildGoogleCalendarUrl } from "@/lib/calendar";
import { useScrollVars } from "@/lib/scroll";

function Actions({ e }: { e: WeddingEvent }) {
  const maps = mapsUrl(e);
  return (
    <div className="mt-7 flex flex-wrap justify-center gap-3">
      <a className="pill" href={buildGoogleCalendarUrl(e)} target="_blank" rel="noopener noreferrer">
        Add to calendar
      </a>
      {maps ? (
        <a className="pill" href={maps} target="_blank" rel="noopener noreferrer">
          Directions
        </a>
      ) : null}
    </div>
  );
}

/** A printed card that leans towards the pointer and catches the light. */
function Card({ art, children, label, dress }: { art: string; children: ReactNode; label: string; dress: string }) {
  const ref = useRef<HTMLDivElement>(null);
  function move(ev: PointerEvent<HTMLDivElement>) {
    if (ev.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width - 0.5;
    const y = (ev.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
  }
  function leave() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  }
  return (
    <div className="card-stage">
      <div ref={ref} className="event-card" onPointerMove={move} onPointerLeave={leave} aria-label={label}>
        <Image src={art} alt="" fill sizes="(min-width: 1024px) 460px, 92vw" className="object-cover" />
        <span aria-hidden className="card-glare" />
        {children}
      </div>
      <p className="dress-ribbon">
        <span className="dress-label">Dress code</span>
        <span className="dress-value">{dress}</span>
      </p>
    </div>
  );
}

/** The two celebrations, as printed cards that lift off the page. */
export function Celebrations() {
  const [wedding, reception] = EVENTS;
  const ref = useRef<HTMLElement>(null);
  useScrollVars(ref);
  return (
    <section ref={ref} id="events" aria-labelledby="events-title" className="chapter celebrations">
      <div className="chapter-page mx-auto w-full max-w-[1100px] px-4 py-24 sm:px-8 sm:py-28">
        <header className="text-center">
          <p className="kicker text-zari-deep">Join us for</p>
          <h2 id="events-title" className="names-l mt-2 text-[clamp(2.8rem,8vw,4.4rem)]">
            The Celebrations
          </h2>
        </header>

        <div className="mt-14 grid items-start gap-20 lg:grid-cols-2 lg:gap-12">
          <article aria-labelledby="ev-wedding" className="card-rise">
            <Card art="/art/card-wedding.webp" label={`${wedding.title} card`} dress={wedding.dressCode}>
              <div className="card-text wedding-text">
                <p lang="te" className="telugu text-[6.4cqw] leading-none text-kumkum">
                  {wedding.teluguTitle}
                </p>
                <h3 id="ev-wedding" className="names-m mt-[1.6cqw]">
                  The Wedding
                </h3>
                <span aria-hidden className="card-rule" />
                <p className="card-caps">{wedding.displayDate}</p>
                <p className="card-line mt-[1.6cqw]">
                  Events begin at <strong>{wedding.displayTime}</strong>
                </p>
                <p className="card-line text-kumkum">
                  <strong>{wedding.highlight}</strong>
                </p>
                <p className="card-small mt-[1.4cqw]">
                  {venueLabel(wedding)}, {wedding.city}
                </p>
              </div>
            </Card>
            <Actions e={wedding} />
          </article>

          <article aria-labelledby="ev-reception" className="card-rise lg:mt-28">
            <Card art="/art/card-reception.webp" label={`${reception.title} card`} dress={reception.dressCode}>
              <div className="reception-photo">
                <Image
                  src={SITE.receptionPhoto.src}
                  alt="Divya Sree and Vineeth on a carved balcony"
                  fill
                  sizes="(min-width: 1024px) 200px, 40vw"
                  className="object-cover"
                  style={{ objectPosition: "55% 64%", transform: "scale(2.1)", transformOrigin: "55% 64%" }}
                />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[rgba(240,170,150,0.28)] to-transparent mix-blend-soft-light" />
              </div>
              <div className="card-text reception-text">
                <h3 id="ev-reception" className="names-m reception-title">
                  Reception
                </h3>
                <p className="card-caps reception-ink mt-[1.4cqw]">{reception.displayDate}</p>
                <p className="card-line reception-ink mt-[1.6cqw]">
                  <strong>{reception.displayTime}</strong> onwards
                </p>
                <p className="card-small reception-ink mt-[1cqw] italic">{reception.highlight}</p>
                <p className="card-small reception-ink mt-[1.6cqw]">
                  {venueLabel(reception)}, {reception.city}
                </p>
              </div>
            </Card>
            <Actions e={reception} />
          </article>
        </div>
      </div>
    </section>
  );
}
