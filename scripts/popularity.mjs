// Counts how often each university's Wikipedia article was opened in the last 12 full months,
// in Bulgarian and in English, and how many Bulgarians study in each country (UNESCO),
// and writes src/data/popularity.json. Once or twice a year is enough.
//   node scripts/popularity.mjs
// Articles: scripts/lib/popularity-articles.json. Add a line there with every new university.
// Wikipedia limits requests, so this takes about half an hour. Source: https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/
import { readFileSync, writeFileSync } from "node:fs";

const articles = JSON.parse(readFileSync(new URL("lib/popularity-articles.json", import.meta.url), "utf8"));
const out = new URL("../src/data/popularity.json", import.meta.url);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const day = (date) => date.toISOString().slice(0, 10);
const now = new Date();
const from = day(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 12, 1)));
const to = day(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0)));

async function readers(language, title) {
  if (!title) return 0;
  const name = encodeURIComponent(title.replaceAll(" ", "_"));
  const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/${language}.wikipedia/all-access/user/${name}/monthly/${from.replaceAll("-", "")}/${to.replaceAll("-", "")}`;
  for (let attempt = 1; attempt <= 8; attempt++) {
    const response = await fetch(url, { headers: { "User-Agent": "university-popularity-check/1.0" }, signal: AbortSignal.timeout(20_000) }).catch(() => null);
    if (response?.ok) return (await response.json()).items.reduce((sum, month) => sum + month.views, 0);
    if (response?.status === 404) return 0; // The article is there, but nobody opened it in this period.
    await sleep(Number(response?.headers.get("retry-after") || 5 * attempt) * 1000);
  }
  throw new Error(`${language}: ${title} didn't answer. Nothing was changed.`);
}

// UNESCO's codes for the countries in the catalogue. Add a line with every new country.
const codes = {
  "Netherlands": "NLD",
  "Germany": "DEU",
  "Austria": "AUT",
  "United Kingdom": "GBR",
  "United States": "USA",
  "Canada": "CAN",
  "Australia": "AUS",
  "New Zealand": "NZL",
  "Italy": "ITA",
  "Spain": "ESP",
  "France": "FRA",
  "Belgium": "BEL",
  "Denmark": "DNK",
  "Sweden": "SWE",
  "Norway": "NOR",
  "Finland": "FIN",
  "Switzerland": "CHE",
  "Ireland": "IRL",
  "Portugal": "PRT",
  "Poland": "POL",
  "Czech Republic": "CZE",
  "Slovakia": "SVK",
  "Slovenia": "SVN",
  "Croatia": "HRV",
  "Hungary": "HUN",
  "Romania": "ROU",
  "Greece": "GRC",
  "Cyprus": "CYP",
  "Malta": "MLT",
  "Estonia": "EST",
  "Latvia": "LVA",
  "Lithuania": "LTU",
  "Turkey": "TUR",
  "United Arab Emirates": "ARE",
};

/** The newest number of students from Bulgaria that UNESCO has for each country. */
async function students() {
  const year = now.getUTCFullYear();
  const response = await fetch(`https://api.uis.unesco.org/api/public/data/indicators?indicator=26578&start=${year - 10}&end=${year}`, { signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new Error(`UNESCO answered ${response.status}. Nothing was changed.`);
  const records = (await response.json()).records.filter((r) => r.value !== null).sort((a, b) => b.year - a.year);
  return Object.fromEntries(
    Object.entries(codes).sort().flatMap(([country, code]) => {
      const newest = records.find((r) => r.geoUnit === code);
      return newest ? [[country, { year: newest.year, count: Math.round(newest.value) }]] : [];
    }),
  );
}

const abroad = await students();
const result = {};
for (const [id, { bg, en }] of Object.entries(articles)) {
  if (!bg && !en) continue;
  result[id] = { bg: await readers("bg", bg), en: await readers("en", en) };
}
writeFileSync(out, `${JSON.stringify({ from, to, readers: result, students: abroad }, null, 1)}\n`);
console.log(`${Object.keys(result).length} universities, ${from} to ${to}`);
