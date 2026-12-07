"use client";

/**
 * One shared player for the site's song. The envelope tap starts it (a tap
 * is what browsers require before sound), the bar's button toggles it, and
 * both stay in sync through subscribe().
 *
 * The song only plays while the invitation is on screen: switching to another
 * tab or app pauses it, and coming back resumes it, unless the guest had
 * paused it themselves.
 */
type Listener = (playing: boolean) => void;

let audio: HTMLAudioElement | null = null;
let src: string | null = null;
const listeners = new Set<Listener>();
/** True when we paused it because the page was hidden (not the guest). */
let pausedByHide = false;

function notify() {
  const playing = !!audio && !audio.paused;
  listeners.forEach((l) => l(playing));
}

export function configureMusic(path: string | null) {
  src = path;
}

function onVisibility() {
  if (!audio) return;
  if (document.hidden) {
    if (!audio.paused) {
      pausedByHide = true;
      audio.pause();
    }
  } else if (pausedByHide) {
    pausedByHide = false;
    void audio.play().catch(() => {});
  }
}

function ensure(): HTMLAudioElement | null {
  if (!src || typeof window === "undefined") return null;
  if (!audio) {
    audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0.55;
    audio.addEventListener("play", notify);
    audio.addEventListener("pause", notify);
    document.addEventListener("visibilitychange", onVisibility);
  }
  return audio;
}

export async function playMusic(): Promise<boolean> {
  const a = ensure();
  if (!a) return false;
  pausedByHide = false;
  try {
    await a.play();
    return true;
  } catch {
    return false;
  }
}

export function pauseMusic() {
  pausedByHide = false;
  audio?.pause();
}

export function isMusicPlaying(): boolean {
  return !!audio && !audio.paused;
}

export function subscribeMusic(l: Listener): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}
