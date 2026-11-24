"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";

/** Fades/lifts its content in once when it scrolls into view (headings only). */
export function Rise({
  as: Tag = "div",
  className,
  children,
  id,
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // prefers-reduced-motion: globals.css shows .rise content regardless.
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} id={id} className={`rise ${className ?? ""}`} data-inview={inView}>
      {children}
    </Tag>
  );
}
