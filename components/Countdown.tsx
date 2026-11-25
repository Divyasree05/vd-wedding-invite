"use client";

import { useEffect, useState } from "react";
import { MUHURTHAM_ISO } from "@/config/events";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

/** Counting down to the Muhurtham. Rendered after mount so server and client agree. */
export function Countdown() {
  const target = new Date(MUHURTHAM_ISO).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  const left = now === null ? null : target - now;
  const p = left === null ? null : parts(left);
  const cells = [
    { n: p?.days, label: "Days" },
    { n: p?.hours, label: "Hours" },
    { n: p?.minutes, label: "Minutes" },
    { n: p?.seconds, label: "Seconds" },
  ];

  return (
    <div className="text-center">
      <p className="caps text-zari-deep">Counting down to the Muhurtham</p>
      {left !== null && left <= 0 ? (
        <p className="script mt-4 text-[clamp(2.6rem,7vw,4rem)] text-kumkum">Today we celebrate</p>
      ) : (
        <dl className="mx-auto mt-6 grid max-w-[640px] grid-cols-4 gap-2 sm:gap-5">
          {cells.map((c) => (
            <div key={c.label} className="rounded-[14px] bg-ivory/80 px-1 py-4 sm:px-2 ring-1 ring-zari/40 shadow-[0_14px_30px_-20px_rgba(70,40,10,0.5)]">
              <dt className="sr-only">{c.label}</dt>
              <dd className="font-serif text-[clamp(2rem,6vw,3.25rem)] font-medium leading-none tabular-nums text-kumkum">
                {c.n === undefined ? "–" : String(c.n).padStart(2, "0")}
              </dd>
              <span aria-hidden className="mt-2 block text-[0.6rem] font-semibold uppercase tracking-[0.06em] text-ink-soft [font-family:var(--font-caps)] sm:text-[0.72rem] sm:tracking-[0.16em]">
                {c.label}
              </span>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
