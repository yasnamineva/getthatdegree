"use client";

import { useEffect, useRef } from "react";

/** A number that runs up from zero the first time it is seen. The page itself always holds the real number. */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const show = (n: number) => { el.textContent = String(n); };
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, Math.max(0, (now - start) / 1600));
        show(Math.round(value * (1 - (1 - p) ** 4)));
        if (p < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      show(value);
    };
  }, [value]);
  // The hidden copy keeps the width, so nothing beside the number moves.
  return (
    <span className={`relative inline-block tabular-nums ${className ?? ""}`}>
      <span ref={ref} className="absolute inset-0">{value}</span>
      <span aria-hidden className="invisible">{value}</span>
    </span>
  );
}
