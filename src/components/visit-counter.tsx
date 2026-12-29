"use client";

import { track, type BeforeSendEvent } from "@vercel/analytics";
import { Analytics } from "@vercel/analytics/next";
import { useEffect } from "react";
import { browserSaysNo, countedUrl, countingIsOff, postFrom } from "@/lib/visits";

type Counter = Window & { va?: (...call: unknown[]) => void; vaq?: unknown[][] };

function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  if (countingIsOff() || browserSaysNo()) return null;
  const url = countedUrl(event.url);
  return url ? { ...event, url } : null;
}

/** Counts page views, and which of our posts a visit came from. */
export function VisitCounter() {
  useEffect(() => {
    const post = postFrom(location.search);
    if (!post) return;
    // The counter's script loads later. Our rules must be first in its queue.
    const w = window as Counter;
    w.va ??= (...call) => void (w.vaq ??= []).push(call);
    w.va("beforeSend", beforeSend);
    track("Visit from a post", post);
  }, []);
  return <Analytics beforeSend={beforeSend} />;
}
