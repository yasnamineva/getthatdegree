import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import bg from "@/i18n/bg";
import en from "@/i18n/en";
import { demoStudents } from "@/lib/caseload-demo";
import { programmes } from "@/lib/catalog";
import { scholarships } from "@/lib/scholarships";
import { scoreNames } from "@/lib/score-names";
import { scoreFormulas } from "@/lib/scores";

const bulgarian = /\p{Script=Cyrillic}/u;

it("the English pages have no Bulgarian words", () => {
  const found = new Set<string>();
  const check = (text: unknown) => {
    if (typeof text === "string" && bulgarian.test(en[text] ?? text)) found.add(text);
  };
  Object.keys(bg).forEach(check);
  // Source titles and exact quotes stay in the language of the official page.
  const walk = (value: unknown) => {
    if (typeof value === "string") check(value);
    else if (value && typeof value === "object") for (const [key, v] of Object.entries(value)) if (key !== "evidence" && key !== "officialTitle") walk(v);
  };
  programmes.forEach(walk);
  scholarships.forEach(walk);
  demoStudents("en").forEach(walk);
  expect([...found]).toEqual([]);
});

it("the score calculator has English names for every speciality and exam", () => {
  const names = scoreFormulas.flatMap((f) => [
    ...f.specialties, ...f.cutoffs.map((c) => c.specialty), ...f.notes, ...f.options.map((o) => o.label),
    ...f.options.flatMap((o) => o.terms.flatMap((term) => term.anyOf.map((i) => i.name ?? ""))),
  ]);
  const english = (x: string) => scoreNames[x] ?? en[x] ?? x;
  expect([...new Set(names)].filter((x) => bulgarian.test(english(x)))).toEqual([]);
});

it("programme names on screen go through programmeName()", () => {
  const files = (dir: string): string[] => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? files(join(dir, n)) : n.endsWith(".tsx") ? [join(dir, n)] : []));
  const raw = [...files("src/app"), ...files("src/components")].filter((f) => !f.includes("/admin/") && !f.includes("colleagues") && /[{(] ?(\w+\.)*(programme|p)\.name ?[})]/.test(readFileSync(f, "utf8").replace(/\bt\((\w+\.)*(programme|p)\.name\)/g, "")));
  expect(raw).toEqual([]);
});
