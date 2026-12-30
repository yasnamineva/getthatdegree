// Keeps one page readable without internet: the student's own plan (/bg/plan, /en/plan).
// The plan itself is in the browser's storage, so nothing personal is kept here.
// Everything else always comes from the network, so nobody reads old deadlines by mistake.

const CACHE = "plan-v1";
const PAGES = ["/bg/plan", "/en/plan"];

/** Saves both pages with the scripts, styles and fonts they need, then drops files of older versions. */
async function savePlan() {
  const cache = await caches.open(CACHE);
  const wanted = new Set();
  const found = new Map();
  for (const path of PAGES) {
    const response = await fetch(path, { cache: "no-cache" });
    if (!response.ok || response.redirected) throw new Error(`${path}: ${response.status}`);
    const html = await response.clone().text();
    for (const [url] of html.matchAll(/\/_next\/static\/[^"'\\\s<>)]+/g)) wanted.add(url.replaceAll("&amp;", "&"));
    found.set(path, response);
  }
  const load = async (url) => {
    const key = new URL(url, self.location.origin);
    const response = (await cache.match(key)) ?? (await fetch(key));
    if (response.ok) found.set(key.href, response.clone());
    return response;
  };
  for (const url of wanted) {
    const response = await load(url);
    if (response.ok && url.split("?")[0].endsWith(".css"))
      for (const [, inner] of (await response.text()).matchAll(/url\(["']?([^"')]+)["']?\)/g))
        if (!inner.startsWith("data:")) await load(new URL(inner, new URL(url, self.location.origin)).href);
  }
  await Promise.all([...found].map(([key, response]) => cache.put(key, response)));
  const keep = new Set([...found.keys()].map((key) => new URL(key, self.location.origin).href));
  for (const request of await cache.keys()) if (!keep.has(request.url)) await cache.delete(request);
}

self.addEventListener("install", (event) => {
  event.waitUntil(savePlan().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

// The site asks for this once a day, so the saved copy follows new versions.
self.addEventListener("message", (event) => {
  if (event.data === "refresh-plan") event.waitUntil(savePlan().catch(() => {}));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    const plan = url.pathname.startsWith("/en") ? "/en/plan" : "/bg/plan";
    // With internet, other pages load as usual: one failed request must not send anyone to the plan.
    if (navigator.onLine && url.pathname !== plan) return;
    event.respondWith(
      fetch(request).catch(async () => {
        if (url.pathname !== plan) return Response.redirect(plan);
        return (await caches.match(plan)) ?? Response.error();
      }),
    );
    return;
  }
  // File names change with every version, so a saved file is never out of date.
  if (url.pathname.startsWith("/_next/static/")) event.respondWith(caches.match(request).then((saved) => saved ?? fetch(request)));
});
