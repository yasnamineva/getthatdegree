import { expect, it } from "vitest";
import bg from "@/i18n/bg";
import { programmes, universities } from "@/lib/catalog";
import { programmeIsForSearch } from "@/lib/seo";
import { fields } from "@/lib/fields";
/** Programmes added in groups: every shown text needs Bulgarian, and every record needs a known field and university. */
it.each(["nl", "uk", "nordic", "dach", "south", "bg", "pl", "hu", "gr", "pt", "no", "eu", "ov", "nl2", "via"])("group %s is complete and translated", async (g) => {
  const c = await import(`../src/lib/catalogue/w-${g}.ts`); const ids = new Set(c.drafts.map((d: { id: string }) => d.id));
  const mine = programmes.filter((p) => ids.has(p.id)); const need = new Set<string>();
  for (const p of mine) { const r = p.record!; if (!r) { throw new Error(`No record for ${p.id}`); }
    [p.field].forEach((x) => x && need.add(x)); [...r.teachingLanguages, ...r.unresolvedQuestions].forEach((x) => need.add(x));
    r.requirements.forEach((x) => { need.add(x.summary); need.add(x.applicantCategory); if (x.condition) need.add(x.condition); if (x.value?.format) need.add(x.value.format); x.value?.subjects?.forEach((s) => need.add(s)); if (x.value?.admissionTest) need.add(x.value.admissionTest); });
    r.fees.forEach((x) => { need.add(x.label); need.add(x.feeCategory); if (x.note) need.add(x.note); });
    r.dates.forEach((x) => { need.add(x.label); need.add(x.applicantCategory); if (x.note) need.add(x.note); if (x.conflict) need.add(x.conflict); }); }
  const missing = [...need].filter((k) => !(k in bg));
  expect(mine.filter((p) => !programmeIsForSearch(p)).map((p) => p.id)).toEqual([]);
  expect(new Set(programmes.map((p) => p.id)).size).toBe(programmes.length); expect(new Set(universities.map((u) => u.id)).size).toBe(universities.length);
  for (const p of mine) { expect(fields.some((f) => f.id === p.fieldId), p.id).toBe(true); expect(universities.some((u) => u.id === p.universityId), p.id).toBe(true); }
  expect(missing).toEqual([]);
});
