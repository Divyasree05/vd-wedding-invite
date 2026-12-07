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
      className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-zari/60 bg-ivory/95 text-kumkum transition-colors hover:bg-ivory"
    >
      <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18V6l10-2v12" />
        <circle cx="6.5" cy="18" r="2.5" fill="currentColor" />
        <circle cx="16.5" cy="16" r="2.5" fill="currentColor" />
        {!playing && <path d="M3 3l18 18" />}
      </svg>
    </button>
  );
}
