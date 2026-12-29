import { describe, expect, it } from "vitest";
import { countedUrl, postFrom } from "./visits";

const site = "https://getthatdegree.com";

describe("visit counter", () => {
  it("drops searches, budgets and grades from the address", () => {
    expect(countedUrl(`${site}/bg/wizard/results?budget=6000&grade=5.2#top`)).toBe(`${site}/bg/wizard/results`);
    expect(countedUrl(`${site}/bg/universities?q=my+name`)).toBe(`${site}/bg/universities`);
  });

  it("doesn't say which programme someone applies to, and skips staff pages", () => {
    expect(countedUrl(`${site}/bg/applications/ctu-informatics`)).toBe(`${site}/bg/applications`);
    expect(countedUrl(`${site}/en/admin`)).toBeNull();
    expect(countedUrl(`${site}/en/admin/records/x`)).toBeNull();
    expect(countedUrl(`${site}/bg/programmes/ctu-informatics`)).toBe(`${site}/bg/programmes/ctu-informatics`);
  });

  it("reads our own post ids and nothing else", () => {
    expect(postFrom("?utm_source=instagram&utm_medium=social&utm_campaign=2026-12-29-vtora-matura")).toEqual({ post: "2026-12-29-vtora-matura", from: "instagram" });
    expect(postFrom("?utm_campaign=2026-12-29-x&utm_source=ivan@example.com")).toEqual({ post: "2026-12-29-x", from: "other" });
    expect(postFrom("?utm_campaign=ivan@example.com")).toBeNull();
    expect(postFrom("")).toBeNull();
  });
});
