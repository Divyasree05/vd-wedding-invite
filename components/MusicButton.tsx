"use client";

import { useEffect, useState } from "react";
import { SITE } from "@/config/site";
import { configureMusic, isMusicPlaying, pauseMusic, playMusic, subscribeMusic } from "@/lib/music";

/** Play / pause the song (it starts when the envelope is opened). */
export function MusicButton() {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    configureMusic(SITE.song);
    const off = subscribeMusic(setPlaying);
    const sync = setTimeout(() => setPlaying(isMusicPlaying()), 0);
    return () => {
      off();
      clearTimeout(sync);
    };
  }, []);

  if (!SITE.song) return null;

  return (
    <button
      type="button"
      onClick={() => (playing ? pauseMusic() : void playMusic())}
      aria-pressed={playing}
      aria-label={playing ? "Pause the song" : "Play the song"}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-zari/50 bg-ivory/70 text-kumkum transition-colors hover:bg-ivory"
    >
      <span aria-hidden className="inline-flex h-4 items-end gap-[3px]">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="w-[3px] rounded-full bg-kumkum"
            style={{
              height: playing ? `${[9, 15, 6, 12][i]}px` : "3px",
              transition: "height 300ms",
              animation: playing ? `eq 0.${7 + i}s ease-in-out ${i * 0.1}s infinite alternate` : undefined,
            }}
          />
        ))}
      </span>
    </button>
  );
}
