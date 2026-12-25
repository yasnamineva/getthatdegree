import { isDeepStrictEqual } from "node:util";

/** A record without its workflow state: what "the same content" means here and in the database. */
export function contentOf(record) {
  const content = { ...record };
  delete content.status;
  delete content.review;
  return content;
}

const approved = new Set(["verified", "published"]);

/**
 * Decides what the human decisions in the database change in the JSON files.
 * `versions` are all programme_records rows. Per programme the newest approved
 * or withdrawn version wins, unless the file already holds newer content.
 */
export function planPull(files, versions) {
  const next = structuredClone(files);
  const report = { updated: [], unchanged: [], skipped: [] };
  const byProgramme = Map.groupBy(versions, (v) => v.programme_id);

  for (const [programmeId, list] of byProgramme) {
    const decided = list.filter((v) => approved.has(v.status) || v.status === "withdrawn").sort((a, b) => b.version - a.version)[0];
    if (!decided) continue;
    const file = Object.keys(next).find((name) => next[name].some((r) => r.programmeId === programmeId));
    if (!file) {
      report.skipped.push(`${programmeId}: not in any JSON file. Add the record to the right file first.`);
      continue;
    }
    const index = next[file].findIndex((r) => r.programmeId === programmeId);
    const current = next[file][index];
    const known = list.find((v) => isDeepStrictEqual(contentOf(v.payload), contentOf(current)));
    if (!known) {
      report.skipped.push(`${programmeId}: the file has content the database hasn't seen. Run push-records first.`);
      continue;
    }
    if (known.version > decided.version) {
      report.skipped.push(`${programmeId}: the file is newer (version ${known.version}) than the decision (version ${decided.version}).`);
      continue;
    }
    const exported = {
      ...contentOf(decided.payload),
      status: decided.status,
      ...(approved.has(decided.status) && { review: { decision: "approved", reviewedAt: decided.reviewed_at.slice(0, 10) } }),
    };
    if (isDeepStrictEqual(exported, current)) report.unchanged.push(programmeId);
    else {
      next[file][index] = exported;
      report.updated.push(`${programmeId}: ${decided.status} (version ${decided.version})`);
    }
  }
  return { files: next, changed: Object.keys(next).filter((n) => !isDeepStrictEqual(next[n], files[n])), report };
}
