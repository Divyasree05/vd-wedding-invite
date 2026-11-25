"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * One hand-painted page. The painting and its words arrive together, in a
 * single smooth movement, when the page scrolls into view (never word by
 * word). On wide screens the page stands as a tall panel over a soft,
 * blurred copy of itself. The painting is decoration; the words carry the
 * meaning.
 */
export function Scene({ id, art, children }: { id?: string; art: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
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
      { threshold: 0.18 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} id={id} className="scene" data-in={inView}>
      <div aria-hidden className="scene-backdrop" style={{ backgroundImage: `url(${art})` }} />
      <div className="scene-inner">
        <div className="page-art" style={{ backgroundImage: `url(${art})` }}>
          {children}
        </div>
      </div>
    </section>
  );
}
