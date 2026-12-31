// Opens official pages and turns them into plain text for the source check.

import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const TIMEOUT_MS = 25_000;
const MAX_BYTES = 20_000_000;
const HOSTS_AT_ONCE = 16;
const PAUSE_MS = 400;
const userAgent = "Mozilla/5.0 (compatible; programme-facts/1.0)";

const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", euro: "€", pound: "£", eacute: "é", egrave: "è", agrave: "à", uuml: "ü", ouml: "ö", auml: "ä", szlig: "ß", oslash: "ø", aring: "å", aelig: "æ", shy: "", zwnj: "", ccedil: "ç", ge: "≥", le: "≤", bdquo: "„", sbquo: "‚", laquo: "«", raquo: "»", ensp: " ", emsp: " ", thinsp: " ", hellip: "…", middot: "·", bull: "•", deg: "°", times: "×", Uuml: "Ü", Ouml: "Ö", Auml: "Ä", ograve: "ò", igrave: "ì", ugrave: "ù", iacute: "í", oacute: "ó", aacute: "á", uacute: "ú", ntilde: "ñ", ecirc: "ê", ocirc: "ô", icirc: "î", acirc: "â" };

export const decode = (text) =>
  text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (whole, code) => {
    if (code[0] !== "#") return named[code] ?? whole;
    const point = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : Number(code.slice(1));
    return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : "";
  });

const strip = (html) => decode(html.replace(/<[^>]+>/g, " ")).replace(/[ \t\u00a0]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();

/** `text` is what a visitor reads. `raw` also holds the data some pages keep in their scripts. */
export function htmlToText(html) {
  const visible = html.replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, " ").replace(/<\/?(p|div|li|tr|h\d|br|section|dt|dd)\b[^>]*>/gi, "\n");
  return { text: strip(visible), raw: strip(html.replace(/\\u003c[\s\S]*?\\u003e/gi, " ")) };
}

/** Ignores spacing, dashes, line-break hyphens, quote marks and case, so a new layout isn't mistaken for new content. */
export const plain = (text) => decode(text).toLowerCase().replace(/[’‘‚`]/g, "'").replace(/[“”„«»]/g, '"').replace(/[\s|\u200b\u00ad‐‑–—−-]+/g, "");

/** A full stop or colon at the end of a quote may be ours: the sentence can go on on the page. */
export function holds(page, quote) {
  const wanted = plain(quote).replace(/[.,:;]+$/, "");
  return wanted.length > 0 && (page.plainText ??= plain(`${page.text}\n${page.raw ?? ""}`)).includes(wanted);
}

/** Runs a command-line reader on a downloaded file kept in its own temporary folder. */
async function readFileWith(bytes, commands) {
  const dir = await mkdtemp(join(tmpdir(), "official-page-"));
  try {
    const file = join(dir, "download");
    await writeFile(file, bytes);
    return await Promise.all(commands.map(async ([command, ...args]) => (await promisify(execFile)(command, args.map((a) => (a === "FILE" ? file : a)), { maxBuffer: 80_000_000, timeout: 30_000 })).stdout));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

async function documentToText(bytes) {
  if (bytes.subarray(0, 4).toString() === "%PDF") {
    // Tables read better with the layout, running text without it.
    const [text, raw] = await readFileWith(bytes, [["pdftotext", "-layout", "FILE", "-"], ["pdftotext", "FILE", "-"]]);
    return { text, raw };
  }
  const [xml] = await readFileWith(bytes, [["unzip", "-p", "FILE", "word/document.xml"]]);
  return { text: strip(xml.replace(/<\/w:p>|<\/w:tr>/g, "\n").replace(/<\/w:tc>/g, " | ").replace(/<w:(tab|br)\b[^>]*>/g, " ").replace(/<\/?w:(r|t|rPr|proofErr|bookmark\w*)\b[^>]*>/g, "")) };
}

/** These show their figures only after a visitor picks a programme. */
const needsScripts = /icts\.kuleuven\.be\/apps\//;

/** Scans and pages filled in by scripts give no text to compare. That isn't a change on the page. */
const readable = (page) => (page.text.length + (page.raw?.length ?? 0) < 400 ? { error: "no readable text" } : page);

/** The University of Malta shows the fees for non-EU students unless this says otherwise. */
const cookieFor = (url) => (/^https:\/\/www\.um\.edu\.mt\/courses\//.test(url) ? { Cookie: "t4-geolocation-in-european-union=1" } : {});

const usInRobots = /^(claude(bot|-user|-web|-searchbot)?|anthropic-ai)$/;

/** Whether a site's robots.txt lets us read this address. An AI reads the pages, so rules that name Claude count as much as the ones for everyone. */
export function mayRead(robots, url) {
  const groups = [];
  let agentsBefore = false;
  for (const line of robots.split(/\r?\n/)) {
    const [, key, value] = /^\s*(user-agent|allow|disallow)\s*:\s*([^#]*)/i.exec(line) ?? [];
    if (!key) continue;
    const isAgent = key.toLowerCase() === "user-agent";
    if (isAgent && !agentsBefore) groups.push({ agents: [], rules: [] });
    if (isAgent) groups.at(-1).agents.push(value.trim().toLowerCase());
    else if (value.trim()) groups.at(-1)?.rules.push({ allow: key.toLowerCase() === "allow", path: value.trim() });
    agentsBefore = isAgent;
  }
  const { pathname, search } = new URL(url);
  const allowed = (rules) => {
    const fits = rules.filter(({ path }) => new RegExp(`^${path.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*+/g, ".*").replace(/\\\$$/, "$")}`).test(pathname + search));
    fits.sort((a, b) => b.path.length - a.path.length || b.allow - a.allow); // the longest rule decides
    return fits[0]?.allow ?? true;
  };
  return [usInRobots, /^\*$/].every((who) => allowed(groups.filter((g) => g.agents.some((a) => who.test(a))).flatMap((g) => g.rules)));
}

/** A site without a readable robots.txt has set no rules. */
async function robotsOf(origin) {
  try {
    const response = await fetch(`${origin}/robots.txt`, { headers: { "User-Agent": userAgent }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    const text = response.ok ? await response.text() : "";
    return /^\s*</.test(text) ? "" : text;
  } catch {
    return "";
  }
}

async function open(url) {
  if (needsScripts.test(url)) return { error: "filled in by scripts" };
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": userAgent, Accept: "text/html,application/pdf,*/*", "Accept-Language": "en,bg;q=0.8", ...cookieFor(url) },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return { error: String(response.status) };
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length > MAX_BYTES) return { error: "too large" };
    const start = bytes.subarray(0, 4).toString("latin1");
    if (start === "%PDF" || start === "PK\x03\x04") return readable(await documentToText(bytes));
    const charset = /charset=["']?([\w-]+)/i.exec(response.headers.get("content-type") ?? "")?.[1] ?? /charset=["']?([\w-]+)/i.exec(bytes.subarray(0, 3000).toString("latin1"))?.[1];
    let decoder;
    try {
      decoder = new TextDecoder(charset ?? "utf-8");
    } catch {
      decoder = new TextDecoder();
    }
    return readable(htmlToText(decoder.decode(bytes)));
  } catch (error) {
    return { error: String(error?.cause?.code ?? error?.code ?? error?.name ?? "failed") };
  }
}

/** Reads every page, one at a time per site. A page that fails is tried once more at the end. */
export async function readPages(urls) {
  const pages = new Map();
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const round = async (list) => {
    const sites = [...Map.groupBy(list, (u) => new URL(u).host).values()];
    await Promise.all(
      Array.from({ length: HOSTS_AT_ONCE }, async () => {
        for (let site = sites.shift(); site; site = sites.shift()) {
          const robots = await robotsOf(new URL(site[0]).origin);
          for (const url of site) {
            if (!mayRead(robots, url)) {
              pages.set(url, { error: "refused by robots.txt" });
              continue;
            }
            pages.set(url, await open(url));
            await pause(PAUSE_MS);
          }
        }
      }),
    );
  };
  await round([...new Set(urls)]);
  // A refusal (401, 403, 429, robots.txt) is an answer: never knock again.
  await round([...pages].filter(([, p]) => p.error && !/^4|text|robots/.test(p.error)).map(([u]) => u));
  return pages;
}
