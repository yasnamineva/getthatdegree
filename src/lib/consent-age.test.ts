import { expect, it } from "vitest";
import { isUnderConsentAge } from "@/lib/consent-age";
import { homeCountries } from "@/lib/home-country";

const today = new Date("2026-12-24T12:00:00Z");

it("asks a parent until the 14th birthday in Bulgaria", () => {
  expect(isUnderConsentAge("2012-12-25", today)).toBe(true);
  expect(isUnderConsentAge("2012-12-24", today)).toBe(false);
  expect(isUnderConsentAge("2008-01-01", today)).toBe(false);
});

it("doesn't decide without a date of birth", () => {
  expect(isUnderConsentAge(null, today)).toBe(false);
});

it("takes the age from the country", () => {
  expect(isUnderConsentAge("2010-12-25", today, homeCountries.romania)).toBe(true);
  expect(isUnderConsentAge("2010-12-24", today, homeCountries.romania)).toBe(false);
});
