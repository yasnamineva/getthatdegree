import { useEffect, useRef } from "react";

/** Steps differ in height, so a new one must start at the top of the page, not where the last one was left. */
export function useTopOnChange(value: unknown) {
  const last = useRef(value);
  useEffect(() => {
    if (last.current === value) return;
    last.current = value;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [value]);
}
