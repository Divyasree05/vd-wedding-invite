"use client";

/**
 * One shared player for the site's song. The envelope tap starts it (a tap
 * is what browsers require before sound), the bar's button toggles it, and
 * both stay in sync through subscribe().
 */
type Listener = (playing: boolean) => void;

let audio: HTMLAudioElement | null = null;
let src: string | null = null;
const listeners = new Set<Listener>();

function notify() {
  const playing = !!audio && !audio.paused;
  listeners.forEach((l) => l(playing));
}

export function configureMusic(path: string | null) {
  src = path;
}

function ensure(): HTMLAudioElement | null {
  if (!src || typeof window === "undefined") return null;
  if (!audio) {
    audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0.55;
    audio.addEventListener("play", notify);
    audio.addEventListener("pause", notify);
  }
  return audio;
}

export async function playMusic(): Promise<boolean> {
  const a = ensure();
  if (!a) return false;
  try {
    await a.play();
    return true;
  } catch {
    return false;
  }
}

export function pauseMusic() {
  audio?.pause();
}

export function isMusicPlaying(): boolean {
  return !!audio && !audio.paused;
}

export function subscribeMusic(l: Listener): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}
