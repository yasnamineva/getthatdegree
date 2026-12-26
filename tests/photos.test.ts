import { existsSync, readdirSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { posts } from "@/lib/blog";
import { universities } from "@/lib/catalog";
import { countryFacts } from "@/lib/countries";
import { photoCredits } from "@/lib/photos";

const files = readdirSync("public/photos").map((f) => f.replace(/\.webp$/, ""));

describe("photos", () => {
  it("exist for every university, country and guide", () => {
    const needed = [...universities.map((u) => u.id), ...countryFacts.map((c) => `country-${c.id}`), ...posts.map((p) => p.slug)];
    expect(needed.filter((id) => !existsSync(`public/photos/${id}.webp`))).toEqual([]);
  });

  it("all have an author and a licence that allows commercial use", () => {
    expect(files.toSorted()).toEqual(Object.keys(photoCredits).toSorted());
    for (const [id, c] of Object.entries(photoCredits)) {
      // The Pexels licence allows commercial use and needs no credit.
      if (c.licence === "Pexels") {
        expect(c.page, id).toMatch(/^https:\/\/www\.pexels\.com\/photo\//);
        continue;
      }
      expect(c.author, id).toBeTruthy();
      // Generated pictures have no licence or source page; the credits page says what they are.
      if (c.licence === "Made with AI") continue;
      // The Pixabay licence allows commercial use as well.
      if (c.licence === "Pixabay") {
        expect(c.page, id).toMatch(/^https:\/\/pixabay\.com\/photos\//);
        continue;
      }
      expect(c.licence, id).toMatch(/^(CC0|Public domain|CC BY(-SA)? \d\.\d)/i);
      expect(c.licence, id).not.toMatch(/NC|ND/);
      expect(c.page, id).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
    }
  });

  it("stay small enough to load quickly", () => {
    expect(files.filter((f) => statSync(`public/photos/${f}.webp`).size > 600_000)).toEqual([]);
  });
});
