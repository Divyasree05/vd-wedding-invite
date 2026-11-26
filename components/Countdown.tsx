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
      <p className="kicker text-zari-light">Counting down to the Muhurtham</p>
      {left !== null && left <= 0 ? (
        <p className="names-l mt-4 text-[clamp(2.6rem,7vw,4rem)] text-ivory">Today we celebrate</p>
      ) : (
        <dl className="mx-auto mt-6 grid max-w-[640px] grid-cols-4 gap-2 sm:gap-5">
          {cells.map((c) => (
            <div key={c.label} className="count-cell">
              <dt className="sr-only">{c.label}</dt>
              <dd className="count-num">{c.n === undefined ? "–" : String(c.n).padStart(2, "0")}</dd>
              <span aria-hidden className="count-label">
                {c.label}
              </span>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
