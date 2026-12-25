import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import bg from "@/i18n/bg";
import { programmes } from "@/lib/catalog";
import { pageMeta, programmeIsForSearch, searchPages, siteUrl } from "@/lib/seo";

const t = (key: string) => key;
const urls = sitemap().map((p) => p.url);

describe("search indexing", () => {
  it("never offers a programme without official information", () => {
    for (const p of programmes) if (!p.record) expect(programmeIsForSearch(p), p.id).toBe(false);
    expect(programmes.some(programmeIsForSearch)).toBe(true);
  });

  it("lists a programme in the sitemap exactly when its page allows indexing", () => {
    for (const p of programmes) {
      const listed = urls.includes(`${siteUrl}/bg/programmes/${p.id}`);
      const meta = pageMeta(t, "bg", `/programmes/${p.id}`, p.name, { index: programmeIsForSearch(p) });
      expect(listed, p.id).toBe(!meta.robots);
    }
  });

  it("keeps personal pages out, without cross-language links", () => {
    for (const path of ["/dashboard", "/account", "/profile", "/compare", "/offers"]) {
      const meta = pageMeta(t, "en", path, "x");
      expect(meta.robots).toEqual({ index: false, follow: true });
      expect(meta.alternates?.languages).toBeUndefined();
      expect(urls.some((u) => u.endsWith(path))).toBe(false);
    }
  });

  it("has no duplicate or parameter URLs, and both languages for every page", () => {
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.every((u) => !u.includes("?"))).toBe(true);
    for (const u of urls) expect(urls).toContain(u.includes("/bg") ? u.replace("/bg", "/en") : u.replace("/en", "/bg"));
  });

  it("does not block a noindex page in robots.txt", () => {
    const rules = [robots().rules].flat()[0];
    for (const rule of [rules.disallow].flat()) expect(rule === "/api/" || rule!.endsWith("?")).toBe(true);
  });

  it("has a Bulgarian description of sensible length for every search page", () => {
    for (const text of Object.values(searchPages)) {
      expect(bg[text], text).toBeTruthy();
      expect(text.length, text).toBeLessThanOrEqual(170);
    }
  });
});
