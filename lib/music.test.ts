import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// A tiny stand-in for the browser's audio element
class FakeAudio extends EventTarget {
  paused = true;
  loop = false;
  volume = 1;
  constructor(public src: string) {
    super();
  }
  play() {
    this.paused = false;
    this.dispatchEvent(new Event("play"));
    return Promise.resolve();
  }
  pause() {
    this.paused = true;
    this.dispatchEvent(new Event("pause"));
  }
}

function setHidden(hidden: boolean) {
  Object.defineProperty(document, "hidden", { configurable: true, get: () => hidden });
  document.dispatchEvent(new Event("visibilitychange"));
}

let music: typeof import("./music");

beforeEach(async () => {
  vi.resetModules();
  vi.stubGlobal("Audio", FakeAudio);
  music = await import("./music");
  music.configureMusic("/audio/song.mp3");
});
afterEach(() => {
  setHidden(false);
  vi.unstubAllGlobals();
});

describe("song and the browser tab", () => {
  it("pauses when the guest leaves the tab and resumes when they return", async () => {
    await music.playMusic();
    expect(music.isMusicPlaying()).toBe(true);
    setHidden(true);
    expect(music.isMusicPlaying()).toBe(false);
    setHidden(false);
    expect(music.isMusicPlaying()).toBe(true);
  });

  it("stays paused on return if the guest had paused it themselves", async () => {
    await music.playMusic();
    music.pauseMusic();
    setHidden(true);
    setHidden(false);
    expect(music.isMusicPlaying()).toBe(false);
  });

  it("does not start by itself when it was never playing", async () => {
    await music.playMusic();
    music.pauseMusic();
    setHidden(false);
    expect(music.isMusicPlaying()).toBe(false);
  });
});
