import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import bg from "@/i18n/bg";
import { countryInfo } from "@/lib/country-info";
import { departureChecklist } from "@/lib/departure";
import { apostilleLabels, diplomaRules, translationSources } from "@/lib/diploma-abroad";
import { bulgarianSteps, countryRules, formLabels } from "@/lib/documents";
import { terms, findTerms } from "@/lib/glossary";
import { nationalRoutes } from "@/lib/national-routes";
import { replyRules } from "@/lib/offers";
import { processCountries } from "@/lib/process";
import { routes } from "@/lib/routes";
import { schoolSteps } from "@/lib/school-steps";
import { countryFacts } from "@/lib/countries";
import { footerNav, mainNav, moreNavGroups } from "@/lib/site";

/** Texts kept in data or passed as t(variable), which the literal t("…") check can't see. */
function dynamicTexts() {
  const allRoutes = [...Object.values(routes), ...nationalRoutes];
  const inFile = (file: string, keys: string) =>
    [...readFileSync(file, "utf8").matchAll(new RegExp(`\\b(?:${keys}):\\s*(?:[^",{}]*\\? )?"((?:[^"\\\\]|\\\\.)+)"(?: : "((?:[^"\\\\]|\\\\.)+)")?`, "g"))].flatMap((m) => [m[1], m[2]].filter(Boolean).map((x) => JSON.parse(`"${x}"`) as string));
  const plain = [...readFileSync("src/app/[lang]/diploma-translation/page.tsx", "utf8").matchAll(/^ {2}"(.+)",$/gm)].map((m) => m[1]);
  return [
    ...allRoutes.flatMap((r) => [r.name, r.description, r.choices, r.fees, ...r.steps.flatMap((s) => [s.title, s.detail])]),
    ...schoolSteps.flatMap((s) => [s.title, s.detail]),
    ...terms.flatMap((x) => [x.label, x.text]),
    ...diplomaRules.flatMap((r) => [r.country, r.language, r.translation, r.apostilleNote]),
    ...Object.values(apostilleLabels),
    translationSources.apostille.label,
    ...countryRules.flatMap((r) => [r.country, r.summary, r.translationInto, ...r.notes]),
    ...bulgarianSteps.flatMap((s) => [s.title, s.detail, s.when]),
    ...Object.values(formLabels).flatMap((f) => [f.label, f.detail]),
    ...Object.values(replyRules).flatMap((r) => [r.title, r.text]),
    ...countryFacts.flatMap((c) => departureChecklist(c.id).flatMap((i) => [i.title, i.detail])),
    ...processCountries.map((c) => c.by),
    ...[...mainNav, ...footerNav, ...moreNavGroups.flatMap((g) => [{ label: g.title }, ...g.links])].map((l) => l.label),
    ...inFile("src/lib/guardrails.ts", "text"),
    ...inFile("src/lib/tasks.ts", "why|title"),
    ...inFile("src/app/[lang]/nextsteps/page.tsx", "when|title|text|label"),
    ...inFile("src/app/[lang]/diploma-translation/page.tsx", "title|text"),
    ...plain,
  ];
}

it("has Bulgarian for every step, term, rule and warning in the process guide", () => {
  const missing = [...new Set(dynamicTexts())].filter((x) => /\p{L}{2}/u.test(x) && !(x in bg));
  if (process.env.LIST_MISSING) console.log(JSON.stringify(missing));
  expect(missing).toEqual([]);
});

it("keeps Bulgarian words out of the English texts", () => {
  expect([...new Set(dynamicTexts())].filter((x) => /\p{Script=Cyrillic}/u.test(x))).toEqual([]);
  expect(countryInfo.length).toBeGreaterThan(0);
});

it("explains the main terms where they appear, in both languages", () => {
  const all = nationalRoutes.concat(Object.values(routes)).flatMap((r) => [r.description, r.choices, ...r.steps.map((s) => s.detail)]);
  const found = (locale: string) => new Set(all.flatMap((x) => findTerms(locale === "bg" ? (bg[x] ?? "") : x, locale, 99).map((m) => m.term.id)));
  for (const id of ["numerus-fixus", "apostille", "certified-translation", "recognition", "digid", "reference", "predicted-grades", "firm-insurance", "cimea", "unedasiss", "vpd", "ehic", "ranking"]) {
    expect(found("en"), id).toContain(id);
    expect(found("bg"), id).toContain(id);
  }
});
