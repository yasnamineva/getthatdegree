"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useT } from "@/i18n/client";

/** A slowly moving strip. `children` are list items; the second, hidden copy closes the loop. */
export function Marquee({ children, label }: { children: ReactNode; label: string }) {
  const t = useT();
  const [stopped, setStopped] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  // Photos outside the strip's edge would only start loading once visible; fetch them all as the strip comes near.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      el.querySelectorAll("img").forEach((img) => { img.loading = "eager"; });
    }, { rootMargin: "700px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="relative">
      <div className="marquee" data-stopped={stopped || undefined}>
        <div className="marquee-track">
          <ul aria-label={label} className="flex">{children}</ul>
          <ul aria-hidden inert className="flex motion-reduce:hidden">{children}</ul>
        </div>
      </div>
      <div className="mx-auto mt-6 flex max-w-[1220px] justify-end px-5 motion-reduce:hidden">
        <button type="button" onClick={() => setStopped(!stopped)} className="inline-flex min-h-[40px] items-center gap-2 text-[15px] text-muted hover:text-primary">
          <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4 fill-current"><path d={stopped ? "M4 2.5v11l9-5.5z" : "M4 3h3v10H4zM9 3h3v10H9z"} /></svg>
          {stopped ? t("Play") : t("Pause")}
        </button>
      </div>
    </div>
  );
}
