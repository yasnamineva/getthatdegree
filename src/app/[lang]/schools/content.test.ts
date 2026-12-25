import { expect, it } from "vitest";
import bg from "@/i18n/bg";
import * as content from "./content";

it("has Bulgarian for everything the page for schools says", () => {
  const { gets, weeks, dataRows, faqs, counsellorSees, studentSees, asks } = content;
  const strings = [
    ...gets.flatMap((x) => [x.title, x.text]),
    ...weeks.flatMap((x) => [x.when, x.title, x.text]),
    ...dataRows.flatMap((x) => [x.what, x.who, x.note]),
    ...faqs.flatMap((x) => [x.q, x.a]),
    ...counsellorSees,
    ...studentSees,
    ...asks,
  ];
  expect(strings.filter((s) => !(s in bg))).toEqual([]);
});
