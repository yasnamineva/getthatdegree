// Writes human review decisions back into src/data/records/*.json for the next deploy:
//   node --env-file=.env.local scripts/pull-approved-records.mjs [--dry]
// Approved versions become "verified" with their review date. Rejected ones
// become "withdrawn", so the site stops showing their values.

import { connect, readRecordFiles, stopOn, writeRecordFile } from "./lib/records-files.mjs";
import { planPull } from "./lib/plan-pull.mjs";

const db = connect();
const versions = [];
for (let from = 0; ; from += 500) {
  const { data, error } = await db
    .from("programme_records")
    .select("programme_id, version, payload, status, reviewed_at")
    .order("id")
    .range(from, from + 499);
  stopOn(error);
  versions.push(...data);
  if (data.length < 500) break;
}

const { files, changed, report } = planPull(await readRecordFiles(), versions);
for (const line of report.updated) console.log(`updated  ${line}`);
for (const line of report.skipped) console.warn(`skipped  ${line}`);
console.log(`${report.updated.length} updated, ${report.unchanged.length} already up to date, ${report.skipped.length} skipped.`);
if (process.argv.includes("--dry")) console.log("Dry run: no file was changed.");
else for (const name of changed) await writeRecordFile(name, files[name]);
