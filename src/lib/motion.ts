import type { CSSProperties } from "react";

// Entrance animation. Every type is the same short fade; the names are kept for callers.
// Elements stay paused until <MotionObserver> sees them enter the viewport.

export type MotionType = "fold" | "glide" | "expand";

type MotionOptions = {
  /** Start delay in ms. */
  delay?: number;
  /** Glide start offset, e.g. "120px", "-120px" or "100vw". */
  x?: string;
  /** Stable key so the animation plays once per session (like the reference header). */
  key?: string;
};

export function motion(type: MotionType, { delay, x, key }: MotionOptions = {}) {
  const style: Record<string, string> = {};
  if (delay !== undefined) style["--m-delay"] = `${delay}ms`;
  if (x !== undefined) style["--m-x"] = x;
  return {
    "data-motion": type,
    ...(key ? { "data-motion-key": key } : {}),
    style: style as CSSProperties,
  };
}
