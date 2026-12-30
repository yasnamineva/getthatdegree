// Tells Bing and the other IndexNow search engines which pages changed. Run it after the new version is live.
//   node scripts/indexnow.mjs 2026-12-30          pages in the live sitemap changed on or after that day
//   node scripts/indexnow.mjs /bg/score /en/score these addresses: pages without a date, new or removed ones
//   node scripts/indexnow.mjs all                 every page in the sitemap, only after big changes
// Add --dry to see the list without sending it. https://www.indexnow.org/documentation

const site = "https://getthatdegree.com";
// Not a secret: it must be readable at /<key>.txt, which proves the site is ours.
const key = "2e5d0de39cc6b75c57f0164c5312f396";

const args = process.argv.slice(2).filter((a) => a !== "--dry");
const dry = process.argv.includes("--dry");
const bad = args.filter((a) => a !== "all" && !a.startsWith("/") && !/^\d{4}-\d{2}-\d{2}$/.test(a));
if (!args.length || bad.length) {
  console.error(bad.length ? `Not a day or an address: ${bad.join(", ")}` : "Say which pages: a day, addresses, or all.");
  process.exit(1);
}

const get = async (path) => {
  const response = await fetch(site + path, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.text();
};

const since = args.includes("all") ? "" : args.find((a) => !a.startsWith("/"));
const urls = new Set(args.filter((a) => a.startsWith("/")).map((path) => site + path));
if (since !== undefined) {
  for (const [, page] of (await get("/sitemap.xml")).matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const day = page.match(/<lastmod>(\d{4}-\d{2}-\d{2})/)?.[1] ?? "";
    if (day >= since) urls.add(page.match(/<loc>([^<]+)/)[1]);
  }
}
const urlList = [...urls];
console.log(`${urlList.length} pages${dry ? `, not sent:\n${urlList.join("\n")}` : ""}`);
if (dry || !urlList.length) process.exit(0);

if ((await get(`/${key}.txt`)).trim() !== key) throw new Error("The key file on the site is wrong.");
// One request takes up to 10,000 addresses.
for (let i = 0; i < urlList.length; i += 10_000) {
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(site).host, key, urlList: urlList.slice(i, i + 10_000) }),
    signal: AbortSignal.timeout(30_000),
  });
  // 200: accepted. 202: received, the key file will be checked.
  console.log(`IndexNow answered ${response.status}${response.ok ? "" : `: ${(await response.text()).slice(0, 300)}`}`);
  if (!response.ok) process.exitCode = 1;
}
