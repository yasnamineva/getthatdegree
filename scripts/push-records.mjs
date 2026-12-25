// Sends src/data/records/*.json to the database for review:
//   node --env-file=.env.local scripts/push-records.mjs [--dry]
// New or changed content becomes a new version waiting for review. Content the
// database already holds is left alone, so earlier human decisions stand.

import { connect, readCatalogue, readRecordFiles, stopOn } from "./lib/records-files.mjs";

const records = Object.values(await readRecordFiles()).flat();
const catalogue = await readCatalogue();
const unknown = records.filter((r) => !catalogue.has(r.programmeId));
if (unknown.length) {
  console.error(`Not in the catalogue: ${unknown.map((r) => r.programmeId).join(", ")}`);
  process.exit(1);
}
if (process.argv.includes("--dry")) {
  console.log(`${records.length} records would be sent. Nothing was sent.`);
  process.exit(0);
}

const db = connect();
const counts = {};
for (const record of records) {
  const { country, field } = catalogue.get(record.programmeId);
  const { data, error } = await db.rpc("import_programme_record", { p_payload: record, p_country: country, p_field: field });
  stopOn(error);
  counts[data] = (counts[data] ?? 0) + 1;
  if (data === "open_draft") console.warn(`${record.programmeId}: skipped, someone is working on a newer draft in the admin console.`);
}
console.log(counts);
