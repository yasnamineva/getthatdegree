import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { accountAge, isTooYoung } from "@/lib/account-age";

const today = new Date("2026-12-24T12:00:00Z");

it("opens accounts from the 16th birthday", () => {
  expect(isTooYoung("2010-12-25", today)).toBe(true);
  expect(isTooYoung("2010-12-24", today)).toBe(false);
  expect(isTooYoung("2008-01-01", today)).toBe(false);
});

it("doesn't decide without a date of birth", () => {
  expect(isTooYoung(null, today)).toBe(false);
});

it("uses the same age as the database", () => {
  expect(readFileSync("supabase/migrations/20261229130000_accounts_from_16.sql", "utf8")).toContain(`interval '${accountAge} years'`);
});
