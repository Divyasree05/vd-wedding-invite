"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { PHOTOS } from "@/config/site";

/** One big photograph that rises into place as it scrolls into view. */
function BigPhoto({ i, onOpen }: { i: number; onOpen: (i: number) => void }) {
  const p = PHOTOS[i];
  const ref = useRef<HTMLButtonElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const portrait = p.height > p.width;
  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onOpen(i)}
      data-in={inView}
      aria-label={`Open photo: ${p.alt}`}
      className={`big-photo block overflow-hidden rounded-[6px] bg-ivory p-2 shadow-[0_30px_60px_-24px_rgba(70,40,10,0.45)] ring-1 ring-zari/40 ${
        portrait ? "w-[min(86vw,460px)]" : "w-[min(92vw,820px)]"
      } ${i % 2 ? "sm:translate-x-[8%]" : "sm:-translate-x-[8%]"}`}
    >
      <Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes="(min-width: 900px) 820px, 92vw" className="h-auto w-full" />
    </button>
  );
}

export function Photos() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  const show = useCallback((i: number) => {
    setOpen(i);
    dialog.current?.showModal();
  }, []);
  const close = () => dialog.current?.close();
  const step = (d: number) => setOpen((o) => (o === null ? o : (o + d + PHOTOS.length) % PHOTOS.length));

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    const onClose = () => setOpen(null);
    d.addEventListener("keydown", onKey);
    d.addEventListener("close", onClose);
    return () => {
      d.removeEventListener("keydown", onKey);
      d.removeEventListener("close", onClose);
    };
  }, []);

  const current = open === null ? null : PHOTOS[open];

  return (
    <section id="photos" aria-labelledby="photos-title" className="py-24 sm:py-32">
      <div className="px-4 text-center">
        <p className="caps text-zari-deep">Moments</p>
        <h2 id="photos-title" className="script mt-2 text-[clamp(3.2rem,9vw,5rem)] text-kumkum">
          Our Story So Far
        </h2>
        <p className="mt-2 italic text-ink-soft"><span className="hidden [@media(hover:hover)]:inline">Hover to pause · </span>Tap a photo to see it large</p>
      </div>

      {/* the moving strip: two copies so it loops seamlessly */}
      <div className="strip-wrap mt-12 overflow-hidden py-8">
        <ul className="strip">
          {[...PHOTOS, ...PHOTOS].map((p, k) => (
            <li key={k} aria-hidden={k >= PHOTOS.length}>
              <button
                type="button"
                tabIndex={k >= PHOTOS.length ? -1 : 0}
                onClick={() => show(k % PHOTOS.length)}
                className="strip-photo relative block h-[230px] overflow-hidden rounded-[6px] bg-ivory p-1.5 shadow-[0_14px_30px_-16px_rgba(70,40,10,0.5)] ring-1 ring-zari/40 sm:h-[280px]"
                style={{ aspectRatio: `${p.width} / ${p.height}` }}
                aria-label={`Open photo: ${p.alt}`}
              >
                <Image src={p.thumb} alt="" fill sizes="300px" className="rounded-[3px] object-cover p-1.5" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* then each photograph, big, one after another */}
      <div className="mt-16 flex flex-col items-center gap-20 px-4 sm:gap-28">
        {PHOTOS.map((_, i) => (
          <BigPhoto key={i} i={i} onOpen={show} />
        ))}
      </div>

      <dialog ref={dialog} className="lightbox" aria-label="Photo viewer">
        {current ? (
          <div className="relative grid h-full w-full place-items-center p-4" onClick={(e) => e.target === e.currentTarget && close()}>
            <Image
              src={current.src}
              alt={current.alt}
              width={current.width}
              height={current.height}
              sizes="(min-width: 1280px) 1200px, 94vw"
              className="max-h-[88dvh] w-auto max-w-[94vw] rounded-[4px] object-contain shadow-2xl"
            />
            <p className="absolute inset-x-0 bottom-4 text-center text-[0.95rem] text-ivory/85">{current.alt}</p>
            <button type="button" onClick={close} aria-label="Close" className="absolute right-4 top-4 grid h-12 w-12 place-items-center rounded-full bg-ivory/15 text-2xl text-ivory hover:bg-ivory/25">
              ×
            </button>
            <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="absolute left-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-ivory/15 text-2xl text-ivory hover:bg-ivory/25">
              ‹
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next photo" className="absolute right-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-ivory/15 text-2xl text-ivory hover:bg-ivory/25">
              ›
            </button>
          </div>
        ) : null}
      </dialog>
    </section>
  );
}
