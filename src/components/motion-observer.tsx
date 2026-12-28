"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const STORAGE_KEY = "uniplatform:motion-played";

// Elements whose entrance has been started; survives effect re-runs.
const started = new WeakSet<Element>();

function readPlayed(): Set<string> {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]"));
  } catch {
    return new Set();
  }
}

function savePlayed(played: Set<string>) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...played]));
  } catch {
    // Storage unavailable: animations simply replay.
  }
}

/** The entrance animations of an element and of the parts inside it, not those of a nested [data-motion]. */
const entrances = (el: HTMLElement) =>
  el.getAnimations({ subtree: true }).filter((a) => {
    const target = a.effect instanceof KeyframeEffect ? a.effect.target : null;
    return a instanceof CSSAnimation && a.animationName.startsWith("motion-") && target?.closest("[data-motion]") === el;
  });

/**
 * Plays each [data-motion] element's CSS entrance animation once, when it
 * first enters the viewport, and skips animations already played this
 * session. Animations are driven through the Web Animations API rather than
 * DOM attributes, so nothing React rendered is mutated before hydration.
 */
export function MotionObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const played = readPlayed();

    const keyOf = (el: HTMLElement) => {
      if (el.dataset.motionKey) return el.dataset.motionKey;
      const index = Array.from(document.querySelectorAll("main [data-motion]")).indexOf(el);
      return index >= 0 ? `${pathname}#${index}` : null;
    };

    // Jump straight to the end state (already played, or re-shown after display:none).
    const finish = (el: HTMLElement) => {
      entrances(el).forEach((a) => a.playState === "paused" && a.finish());
    };

    const start = (el: HTMLElement) => {
      const animations = entrances(el);
      if (animations.length === 0) return; // not rendered (display:none) or reduced motion
      started.add(el);
      animations.forEach((a) => a.play());
      Promise.all(animations.map((a) => a.finished))
        .then(() => {
          const key = keyOf(el);
          if (key) {
            played.add(key);
            savePlayed(played);
          }
        })
        .catch(() => {}); // cancelled by unmount
    };

    // Observation continues after the first play so an element that comes back
    // from display:none (e.g. a resize across a breakpoint) is shown, not left paused.
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          if (started.has(el)) finish(el);
          else start(el);
        }
      },
      // A little above the bottom edge, so the movement is seen and not missed.
      { threshold: 0.01, rootMargin: "0px 0px -8% 0px" },
    );

    const scan = () => {
      document.querySelectorAll<HTMLElement>("[data-motion]").forEach((el) => {
        if (!started.has(el)) {
          const key = keyOf(el);
          if (key && played.has(key)) {
            started.add(el);
            finish(el);
          }
        }
        io.observe(el);
      });
    };

    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
