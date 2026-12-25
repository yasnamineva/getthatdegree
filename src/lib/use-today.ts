"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** Today's date (YYYY-MM-DD) on the client; null while prerendering. */
export function useToday() {
  return useSyncExternalStore(noop, () => new Date().toISOString().slice(0, 10), () => null);
}
