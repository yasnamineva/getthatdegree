"use client";

import { track, type BeforeSendEvent } from "@vercel/analytics";
import { Analytics } from "@vercel/analytics/next";
import { useEffect } from "react";
import { countAction, rememberPost } from "@/lib/count-action";
import { actionOf, actionUrl, browserSaysNo, countedUrl, countingIsOff, postFrom } from "@/lib/visits";

type Counter = Window & { va?: (...call: unknown[]) => void; vaq?: unknown[][] };

function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  if (countingIsOff() || browserSaysNo()) return null;
  const url = event.type === "event" ? actionUrl(event.url) : countedUrl(event.url);
  return url ? { ...event, url } : null;
}

/** Counts links to official pages and emails to us, wherever they are on the site. Buttons count themselves. */
function countLink(event: MouseEvent) {
  // 1 is the middle button, which opens a new tab. The right button opens a menu, not the link.
  if (event.type === "auxclick" && event.button !== 1) return;
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  const action = link?.href ? actionOf(link.href, location.host) : null;
  if (action) countAction(action);
}

/** Counts page views, which of our posts a visit came from, and the few actions that show a visit was useful. */
export function VisitCounter() {
  useEffect(() => {
    const post = postFrom(location.search);
    if (!post) return;
    rememberPost(post);
    // The counter's script loads later. Our rules must be first in its queue.
    const w = window as Counter;
    w.va ??= (...call) => void (w.vaq ??= []).push(call);
    w.va("beforeSend", beforeSend);
    track("Visit from a post", post);
  }, []);
  useEffect(() => {
    document.addEventListener("click", countLink, true);
    document.addEventListener("auxclick", countLink, true);
    return () => {
      document.removeEventListener("click", countLink, true);
      document.removeEventListener("auxclick", countLink, true);
    };
  }, []);
  return <Analytics beforeSend={beforeSend} />;
}
