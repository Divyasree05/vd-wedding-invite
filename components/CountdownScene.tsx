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

/** The closing scene, as on the reference: words above the elephant at the lotus pond. */
export function CountdownScene() {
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
    <section className="countdown-scene" aria-labelledby="countdown-title">
      <div className="col">
        <div className="cd-text">
          <h2 id="countdown-title" className="cd-heading">
            The Countdown
            <br />
            to forever begins
          </h2>
          <p className="cd-sub">Our happiness is made complete by the presence of those we love. With joyful hearts, we invite you to celebrate the beginning of our forever</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/darbar/countdown-divider.webp" alt="" aria-hidden className="cd-divider" />
          {left !== null && left <= 0 ? (
            <p className="cd-today">Today we celebrate</p>
          ) : (
            <dl className="cd-timer">
              {cells.map((c) => (
                <div key={c.label} className="cd-cell">
                  <dt className="sr-only">{c.label}</dt>
                  <dd className="cd-num">{c.n === undefined ? "––" : String(c.n).padStart(2, "0")}</dd>
                  <span aria-hidden className="cd-label">
                    {c.label}
                  </span>
                </div>
              ))}
            </dl>
          )}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/darbar/elephant.webp" alt="" aria-hidden className="cd-elephant" loading="lazy" />
      </div>
    </section>
  );
}
