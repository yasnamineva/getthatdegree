import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import bg from "@/i18n/bg";
import { scholarships } from "@/lib/scholarships";
import { programmes } from "@/lib/catalog";
import { comparedProgrammes, guides, openRows, programmesClosing } from "@/lib/guides";
import admin from "@/i18n/bg/admin";

it("the scholarships, guides and plan are fully translated", () => {
  const files = [
    ...["scholarships", "guides", "plan"].flatMap((d) => readdirSync(`src/app/[lang]/${d}`, { recursive: true }).map((f) => `src/app/[lang]/${d}/${f}`)).filter((f) => f.endsWith(".tsx")),
    ...["my-scholarships", "scholarship-deadline", "save-scholarship", "guide-exercise", "install-app"].map((f) => `src/components/${f}.tsx`),
    "src/lib/scholarships.ts",
  ];
  const keys = files.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/\bt\(\s*"([^"]+)"/g)].map((m) => m[1]));
  const facts = scholarships.flatMap((s) => [s.who, s.covers, ...s.countries, ...[...s.awards, ...s.dates].map((x) => x.label), ...s.dates.map((d) => d.note), ...s.requirements.map((r) => r.summary)]).filter((x) => x !== undefined);
  const missing = [...keys, ...facts].filter((k) => !(k in bg));
  expect([...new Set(missing)]).toEqual([]);
});

it("every guide has the same parts in both languages, and titles that fit in search results", () => {
  for (const { slug, content } of guides) {
    const shape = (g: typeof content.bg) => [g.sections.length, ...g.sections.map((s) => [s.text?.length, s.list?.length, s.source?.url]), g.mistakes.length, g.example?.weak?.notes.length, g.example?.good.notes.length];
    expect(shape(content.bg), slug).toEqual(shape(content.en));
    expect(content.bg.example?.good.text, slug).toBe(content.en.example?.good.text);
    for (const g of Object.values(content)) {
      expect(g.searchTitle.length, g.searchTitle).toBeLessThanOrEqual(60);
      expect(g.description.length, g.description).toBeLessThanOrEqual(170);
    }
  }
});

it("the console and the reminder email are fully translated", () => {
  const known = { ...bg, ...admin };
  const dir = "src/app/[lang]/admin/";
  const files = [...readdirSync(dir, { recursive: true }).map((f) => dir + f).filter((f) => f.endsWith(".tsx")), "src/lib/server/reminder-email.ts"];
  const missing = files.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/\bt\(\s*"([^"]+)"/g)].map((m) => m[1])).filter((k) => !(k in known));
  expect([...new Set(missing)]).toEqual([]);
});

it("the table of programmes that close soon is sourced and translated", () => {
  const guide = guides.find((g) => g.closing)!;
  const rows = programmesClosing(guide, programmes);
  expect(rows.length).toBeGreaterThanOrEqual(10);
  for (const r of rows) {
    expect(r.source.url, r.programme.id).toMatch(/^https:/);
    for (const text of [r.selection.summary, ...r.next.map((d) => d.label)]) expect(text in bg, text).toBe(true);
  }
});

it("the list of open programmes is confirmed, sourced and translated", () => {
  const guide = guides.find((g) => g.openAfter)!;
  const rows = openRows(guide, programmes);
  expect(rows.length).toBeGreaterThan(50);
  for (const r of rows) {
    expect(r.date > guide.openAfter!).toBe(true);
    expect(r.source.url).toMatch(/^https:/);
    for (const text of [r.label, r.applicants, r.university.country]) expect(text in bg, text).toBe(true);
  }
});

it("the medicine comparison is sourced and translated", () => {
  const guide = guides.find((g) => g.compares)!;
  const rows = comparedProgrammes(guide, programmes);
  expect(rows.length).toBeGreaterThan(30);
  expect(rows.some((r) => r.country === "Bulgaria")).toBe(true);
  expect(rows.some((r) => ["United Kingdom", "Switzerland", "Norway", "Turkey", "United Arab Emirates"].includes(r.country))).toBe(false);
  // The page says the lowest fee is a maximum that depends on income.
  expect(rows[0].programme.record!.fees.find((f) => f.kind === "tuition")!.isMaximum).toBe(true);
  for (const r of rows) {
    expect(r.source.url, r.programme.id).toMatch(/^https:/);
    for (const text of [r.country, ...r.how.map((x) => x.summary), ...r.dates.map((d) => d.label)]) expect(text in bg, text).toBe(true);
  }
});
