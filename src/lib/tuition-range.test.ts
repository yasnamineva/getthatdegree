import { describe, expect, it } from "vitest";
import { programmesInCountry, withListedFees } from "@/lib/catalog";
import { countryFacts } from "@/lib/countries";

describe("the fee range of a country", () => {
  it("holds every fee we list there, so the page can't contradict its own programmes", () => {
    for (const country of countryFacts) {
      const { tuitionEu, tuitionNonEu } = withListedFees(country);
      for (const p of programmesInCountry(country.name)) {
        if (p.tuitionEurPerYear === null) continue;
        expect(p.tuitionEurPerYear, p.id).toBeGreaterThanOrEqual(tuitionEu[0]);
        expect(p.tuitionEurPerYear, p.id).toBeLessThanOrEqual(tuitionEu[1]);
      }
      expect(tuitionNonEu[1], country.name).toBeGreaterThanOrEqual(tuitionEu[1]);
    }
  });

  it("keeps the usual range where nothing we list goes beyond it", () => {
    const denmark = { name: "Denmark", tuitionEu: [0, 0] as [number, number], tuitionNonEu: [6000, 16000] as [number, number] };
    expect(withListedFees(denmark)).toEqual(denmark);
  });
});
