"use client";

import { useEffect, useState } from "react";
import { MUHURTHAM } from "@/config/events";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
  };
}

/** Rendered after mount only, so server and client never disagree on the time. */
export function Countdown() {
  const target = new Date(MUHURTHAM.startISO).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  const left = now === null ? null : target - now;
  const p = left === null ? null : parts(left);
  const cells = p
    ? [
        { n: String(p.days), label: p.days === 1 ? "day" : "days" },
        { n: String(p.hours), label: p.hours === 1 ? "hour" : "hours" },
        { n: String(p.minutes), label: p.minutes === 1 ? "minute" : "minutes" },
      ]
    : [
        { n: "–", label: "days" },
        { n: "–", label: "hours" },
        { n: "–", label: "minutes" },
      ];

  return (
    <section aria-label="Countdown" className="border-b border-line bg-sandal">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="kicker text-kumkum">Counting down to the Pelli Muhurtham</p>
        {left !== null && left <= 0 ? (
          <p className="display text-30 text-kumkum">Today we celebrate.</p>
        ) : (
          <dl className="flex gap-8">
            {cells.map((c) => (
              <div key={c.label} className="flex items-baseline gap-2">
                <dt className="sr-only">{c.label}</dt>
                <dd className="display text-40 tabular-nums text-ink">{c.n}</dd>
                <span aria-hidden className="text-13 text-ink-soft">
                  {c.label}
                </span>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
