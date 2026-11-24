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

/**
 * The countdown to the Muhurtham, set as the footer's closing line.
 * Rendered after mount only, so server and client never disagree on the time.
 */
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
    <div aria-label="Countdown to the Pelli Muhurtham" className="flex flex-col items-center gap-4">
      <p className="kicker text-zari-light">Counting down to the Pelli Muhurtham</p>
      {left !== null && left <= 0 ? (
        <p className="display text-40 text-zari">Today we celebrate.</p>
      ) : (
        <dl className="flex items-start justify-center gap-6 sm:gap-10">
          {cells.map((c, i) => (
            <div key={c.label} className="flex items-start gap-6 sm:gap-10">
              {i > 0 ? <span aria-hidden className="mt-3 h-8 w-px bg-zari/40" /> : null}
              <div className="flex flex-col items-center">
                <dt className="sr-only">{c.label}</dt>
                <dd className="display text-40 tabular-nums text-zari sm:text-54">{c.n}</dd>
                <span aria-hidden className="kicker mt-1 text-ivory/75">
                  {c.label}
                </span>
              </div>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
