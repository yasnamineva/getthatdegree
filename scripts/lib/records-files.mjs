// Shared by the record scripts: the JSON files, the catalogue's country and
// field per programme, and the database client.

import { readdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const root = fileURLToPath(new URL("../../", import.meta.url));
export const recordsDir = `${root}src/data/records/`;

/** { "netherlands.json": [record, …], … } */
export async function readRecordFiles() {
  const names = (await readdir(recordsDir)).filter((n) => n.endsWith(".json")).sort();
  return Object.fromEntries(await Promise.all(names.map(async (n) => [n, JSON.parse(await readFile(recordsDir + n, "utf8"))])));
}

export const writeRecordFile = (name, records) => writeFile(recordsDir + name, `${JSON.stringify(records, null, 2)}\n`);

/** Country and field per programme, read from the catalogue source (tests compare it with the real catalogue). */
export async function readCatalogue() {
  const files = await readdir(`${root}src/lib/catalogue`);
  const bulgarian = files.filter((n) => n.startsWith("bg-")).sort();
  // Same order as the catalogue: Bulgaria, the first programmes, then the groups added later.
  const added = ["nl", "uk", "nordic", "dach", "south", "bg", "pl", "hu", "gr", "pt", "no", "eu", "ov", "nl2", "via", "ucas-nl", "jan", "tr"].map((g) => `w-${g}.ts`);
  const source = (await Promise.all([...bulgarian.map((n) => `catalogue/${n}`), "catalog.ts", ...added.map((n) => `catalogue/${n}`)].map((n) => readFile(`${root}src/lib/${n}`, "utf8")))).join("\n");
  const countryOf = new Map([...source.matchAll(/\{\s*id: "([^"]+)",\s*name: "[^"]*",\s*city: "[^"]*",\s*country: "([^"]+)"/g)].map((m) => [m[1], m[2]]));
  const programmes = [...source.matchAll(/\bid: "([^"]+)",\s*universityId: "([^"]+)",([\s\S]*?)\}/g)];
  return new Map(programmes.map(([, id, university, rest]) => [id, { country: countryOf.get(university) ?? null, field: rest.match(/fieldId: "([^"]+)"/)?.[1] ?? null }]));
}

/** Secret-key client. Ends the script with a clear message when the keys are missing. */
export function connect() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) {
    console.error("not_configured: set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY, e.g. node --env-file=.env.local scripts/<name>.mjs");
    process.exit(2);
  }
  return createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Ends the script when the database refuses, naming the usual cause. */
export function stopOn(error) {
  if (!error) return;
  const missing = ["42P01", "42883", "PGRST202", "PGRST205"].includes(error.code);
  console.error(missing ? "not_configured: run supabase/migrations/20261223120000_admissions_data.sql first." : `Database error ${error.code ?? ""}: ${error.message}`);
  process.exit(1);
}
