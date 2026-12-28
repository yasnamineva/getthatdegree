import type { CSSProperties } from "react";

// Entrance animations; the movement itself is in globals.css.
// Elements stay paused until <MotionObserver> sees them enter the viewport.

/**
 * fold: rises into place. glide: comes in from the side. expand: a photograph is uncovered.
 * draw: the lines of a drawing are drawn. grow: a bar fills. Titles use <Words>.
 */
export type MotionType = "fold" | "glide" | "expand" | "draw" | "grow";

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
