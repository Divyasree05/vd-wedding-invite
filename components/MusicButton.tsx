"use client";

import { useEffect, useRef, useState } from "react";
import { SITE } from "@/config/site";

/** "Play our song" — only rendered once a song is configured in config/site.ts. */
export function MusicButton() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => () => audio.current?.pause(), []);

  if (!SITE.song) return null;
  const src = SITE.song;

  async function toggle() {
    if (!audio.current) {
      audio.current = new Audio(src);
      audio.current.loop = true;
      audio.current.volume = 0.6;
    }
    if (playing) {
      audio.current.pause();
      setPlaying(false);
    } else {
      try {
        await audio.current.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-17 text-ink-soft transition-colors hover:text-ink"
    >
      <span aria-hidden className="inline-flex h-4 items-end gap-[3px]">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-[3px] rounded-full bg-terracotta"
            style={{ height: playing ? `${[10, 16, 7][i]}px` : "4px", transition: "height 300ms" }}
          />
        ))}
      </span>
      <span className="hidden sm:inline">{playing ? "Pause our song" : "Play our song"}</span>
      <span className="sm:hidden">{playing ? "Pause" : "Song"}</span>
    </button>
  );
}
