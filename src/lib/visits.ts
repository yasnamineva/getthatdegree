import { operator } from "@/lib/operator";

// Rules for the visit counter: what is left out before anything is sent. The
// counter (Vercel Web Analytics) uses no cookies and we never identify visitors.

const OFF_KEY = "getthatdegree:no-visit-count";

export const countingIsOff = () => {
  try {
    return localStorage.getItem(OFF_KEY) === "1";
  } catch {
    return false;
  }
};

/** False when the browser doesn't allow storage. */
export function setCountingOff(off: boolean) {
  try {
    if (off) localStorage.setItem(OFF_KEY, "1");
    else localStorage.removeItem(OFF_KEY);
    return true;
  } catch {
    return false;
  }
}

/** The browser itself asks sites not to track. */
export const browserSaysNo = () => navigator.doNotTrack === "1" || (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

/** Which programme someone is applying to is theirs to know, and staff pages aren't visits. */
const personal = /^(\/[a-z]{2}\/(?:applications|account|counsellor))\/.+/;
const staff = /^\/[a-z]{2}\/admin(\/|$)/;

/** The address to count, without searches, filters or anything else after it. Null: don't count. */
export function countedUrl(address: string): string | null {
  const url = new URL(address);
  if (staff.test(url.pathname)) return null;
  return url.origin + url.pathname.replace(personal, "$1");
}

/** The post a visitor came from, taken from our own links. Anything that doesn't look like a post id is ignored. */
export function postFrom(search: string): { post: string; from: string } | null {
  const query = new URLSearchParams(search);
  const post = query.get("utm_campaign") ?? "";
  const from = query.get("utm_source") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}-[a-z0-9-]{1,50}$/.test(post)) return null;
  return { post, from: /^[a-z]{2,20}$/.test(from) ? from : "other" };
}

/** The useful things we count, by the names shown in Vercel. Never which programme, scholarship, date or page it was. */
export type UsefulAction = "Saved a programme" | "Saved a scholarship" | "Added a date to a calendar" | "Opened an official page" | "Started an email to us";

/** For an action we send only the language, because the full address would say which programme it was. */
export function actionUrl(address: string): string | null {
  const counted = countedUrl(address);
  if (!counted) return null;
  const url = new URL(counted);
  return url.origin + (url.pathname.match(/^\/[a-z]{2}(?=\/|$)/)?.[0] ?? "/");
}

/** Outside pages that aren't a university's, a scholarship's or an authority's. */
const notOfficial = /(^|\.)(google\.com|wikimedia\.org|creativecommons\.org|pexels\.com|pixabay\.com|vercel\.com|facebook\.com|instagram\.com|tiktok\.com)$/;

/** What opening a link means for us, if anything. `ours` is the site's own host. */
export function actionOf(href: string, ours: string): UsefulAction | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const to = url.protocol === "mailto:" ? url.pathname : url.hostname === "mail.google.com" ? url.searchParams.get("to") : null;
  if (to === operator.email) return "Started an email to us";
  if (url.hostname === "calendar.google.com" || (url.host === ours && url.pathname.startsWith("/api/calendar/"))) return "Added a date to a calendar";
  if (!/^https?:$/.test(url.protocol) || url.host === ours || notOfficial.test(url.hostname)) return null;
  return "Opened an official page";
}
