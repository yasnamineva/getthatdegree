// How much interest a university gets from Bulgaria, from public figures in src/data/popularity.json
// (remade by scripts/popularity.mjs). Orders the finder; says nothing about quality.
// Described on /independence. Update that page when the rule changes.

import data from "@/data/popularity.json";
import type { University } from "@/lib/types";

const readers: Record<string, { bg: number; en: number } | undefined> = data.readers;
const students: Record<string, { year: number; count: number } | undefined> = data.students;

/**
 * Readers of the Bulgarian Wikipedia article, plus, abroad, readers of the English one weighted by how many
 * Bulgarians study in that country: with 1,000 of them there, 100 English readers count as one Bulgarian reader.
 */
export function popularityOf({ id, country }: Pick<University, "id" | "country">): number {
  const r = readers[id];
  if (!r) return 0;
  return r.bg + (r.en / 100) * ((students[country]?.count ?? 0) / 1000);
}

/** Most popular first; for sort(). */
export const byPopularity = (a: University, b: University) => popularityOf(b) - popularityOf(a);
