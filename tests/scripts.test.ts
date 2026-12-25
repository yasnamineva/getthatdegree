import { describe, expect, it } from "vitest";
import { getUniversity, programmes } from "@/lib/catalog";
import { qualityOverview } from "@/lib/server/quality";
import { classify, collectLinks } from "../scripts/check-links.mjs";
import { planPull } from "../scripts/lib/plan-pull.mjs";
import { readCatalogue } from "../scripts/lib/records-files.mjs";
import { record, TODAY } from "./fixtures";

const version = (n: number, status: string, over = {}) => ({ programme_id: "uva-psychology", version: n, status, reviewed_at: "2026-12-22T09:00:00Z", payload: record(over) });
const files = (over = {}) => ({ "a.json": [record({ programmeId: "other" }), record(over)] });

describe("pulling decisions into the JSON files", () => {
  it("adds the review to an approved record and leaves the others alone", () => {
    const { files: next, changed } = planPull(files(), [version(1, "verified")]);
    expect(changed).toEqual(["a.json"]);
    expect(next["a.json"][1]).toEqual({ ...record(), status: "verified", review: { decision: "approved", reviewedAt: "2026-12-22" } });
    expect(next["a.json"][0]).toEqual(record({ programmeId: "other" }));
    expect(planPull(next, [version(1, "verified")]).changed).toEqual([]);
  });

  it("never marks unreviewed content as approved", () => {
    expect(planPull(files(), [version(1, "needs_review"), version(2, "draft", { award: "BA" })]).changed).toEqual([]);
    expect(planPull(files({ award: "BA" }), [version(1, "verified"), version(2, "needs_review", { award: "BA" })]).changed).toEqual([]);
    const unseen = planPull(files({ award: "MA" }), [version(1, "verified")]);
    expect(unseen.changed).toEqual([]);
    expect(unseen.report.skipped[0]).toMatch(/push-records/);
  });

  it("brings in an approved correction, and withdraws a rejected record", () => {
    expect(planPull(files(), [version(1, "needs_review"), version(2, "verified", { award: "BA" })]).files["a.json"][1]).toMatchObject({ award: "BA", status: "verified" });
    const rejected = planPull(files(), [version(1, "withdrawn")]).files["a.json"][1];
    expect(rejected.status).toBe("withdrawn");
    expect(rejected).not.toHaveProperty("review");
  });
});

describe("script helpers", () => {
  it("read the same countries and fields as the catalogue", async () => {
    const parsed = await readCatalogue();
    expect([...parsed]).toEqual(programmes.map((p) => [p.id, { country: getUniversity(p.universityId).country, field: p.fieldId }]));
  });

  it("don't call a site that blocks robots broken", () => {
    const url = "https://uni.example/page";
    expect([200, 403, 429, 404, 410, 503].map((s) => classify(s, url, url))).toEqual(["ok", "blocked", "blocked", "broken", "broken", "unreachable"]);
    expect(classify(200, url, "https://uni.example/")).toBe("moved");
    expect([...collectLinks([record()]).keys()]).toEqual(["https://uni.example/p", "https://uni.example/a", "https://uni.example/dates"]);
  });
});

describe("quality overview", () => {
  it("counts only values with an official source and doesn't invent zeros", () => {
    expect(qualityOverview([], 10, TODAY)).toMatchObject({ recordShare: 0, criticalShare: null, medianDateAge: null, staleShare: null });
    expect(qualityOverview([record(), record({ checkedAt: "2026-01-01", dates: [] })], 4, TODAY)).toMatchObject({ recordShare: 0.5, criticalSourced: 1, criticalTotal: 8, medianDateAge: 3, stale: 1, humanVerified: 0 });
  });
});
