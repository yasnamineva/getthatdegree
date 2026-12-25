// Checks that the official pages in src/data/records/*.json still open:
//   node scripts/check-links.mjs [--json]
// Finishes within a minute. At most two requests per site at a time.
//   ok           opens
//   blocked      the site refuses automated visits (401, 403, 429): check by hand
//   moved        now lands on the site's home page: the page is probably gone
//   broken       404, 410 or another client error, or the site doesn't exist
//   unreachable  timeout or server error: try again later
//   unchecked    we ran out of time
// Exits with 1 when a link is broken or moved.

import { readRecordFiles } from "./lib/records-files.mjs";

const BUDGET_MS = 50_000;
const TIMEOUT_MS = 10_000;
const WORKERS = 24;
const PER_HOST = 2;
const HOST_PAUSE_MS = 300;

export function collectLinks(records) {
  const links = new Map();
  const add = (url, where) => url && links.set(url, [...(links.get(url) ?? []), where]);
  for (const r of records) {
    for (const key of ["programmeUrl", "admissionsUrl", "scholarshipsUrl"]) add(r[key], `${r.programmeId} ${key}`);
    add(r.applicationPortal?.url, `${r.programmeId} applicationPortal`);
    for (const section of ["requirements", "fees", "dates"])
      for (const item of r[section]) for (const e of item.evidence) add(e.url, `${r.programmeId} ${section}.${item.id}`);
  }
  return links;
}

export function classify(status, from, to) {
  if ([401, 403, 429].includes(status)) return "blocked";
  if (status >= 500) return "unreachable";
  if (status >= 400) return "broken";
  return new URL(from).pathname.length > 1 && new URL(to).pathname === "/" && !new URL(to).search ? "moved" : "ok";
}

async function visit(url, deadline) {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; link-checker/1.0)", Accept: "text/html,application/pdf,*/*" },
      signal: AbortSignal.any([AbortSignal.timeout(TIMEOUT_MS), deadline]),
    });
    await response.body?.cancel();
    return { result: classify(response.status, url, response.url || url), detail: String(response.status) };
  } catch (error) {
    if (deadline.aborted) return { result: "unchecked", detail: "out of time" };
    const code = error?.cause?.code ?? error?.name;
    return { result: code === "ENOTFOUND" ? "broken" : "unreachable", detail: code };
  }
}

async function main() {
  const links = collectLinks(Object.values(await readRecordFiles()).flat());
  const deadline = AbortSignal.timeout(BUDGET_MS);
  const queue = [...links.keys()];
  const active = new Map();
  const results = [];
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));

  await Promise.all(
    Array.from({ length: WORKERS }, async () => {
      while (queue.length) {
        const i = deadline.aborted ? 0 : queue.findIndex((u) => (active.get(new URL(u).host) ?? 0) < PER_HOST);
        if (i < 0) {
          await pause(50);
          continue;
        }
        const [url] = queue.splice(i, 1);
        if (deadline.aborted) {
          results.push({ url, result: "unchecked", detail: "out of time" });
          continue;
        }
        const { host } = new URL(url);
        active.set(host, (active.get(host) ?? 0) + 1);
        results.push({ url, ...(await visit(url, deadline)) });
        await pause(HOST_PAUSE_MS);
        active.set(host, active.get(host) - 1);
      }
    }),
  );

  if (process.argv.includes("--json")) console.log(JSON.stringify(results.map((r) => ({ ...r, usedBy: links.get(r.url) })), null, 2));
  else {
    const order = ["broken", "moved", "unreachable", "blocked", "unchecked"];
    for (const kind of order)
      for (const r of results.filter((x) => x.result === kind)) console.log(`${kind.padEnd(12)} ${r.detail.padEnd(14)} ${r.url}\n${" ".repeat(13)}${links.get(r.url).join(", ")}`);
    const count = (kind) => results.filter((r) => r.result === kind).length;
    console.log(`\n${results.length} links: ${["ok", ...order].map((k) => `${count(k)} ${k}`).join(", ")}`);
  }
  process.exitCode = results.some((r) => r.result === "broken" || r.result === "moved") ? 1 : 0;
}

if (import.meta.filename === process.argv[1]) await main();
