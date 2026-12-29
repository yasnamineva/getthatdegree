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
