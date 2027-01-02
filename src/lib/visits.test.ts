import { describe, expect, it } from "vitest";
import { operator } from "./operator";
import { actionOf, actionUrl, countedUrl, postFrom } from "./visits";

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

  it("sends only the language with an action, never the programme or scholarship", () => {
    expect(actionUrl(`${site}/bg/programmes/ctu-informatics?utm_campaign=x`)).toBe(`${site}/bg`);
    expect(actionUrl(`${site}/en/scholarships/daad`)).toBe(`${site}/en`);
    expect(actionUrl(`${site}/bg`)).toBe(`${site}/bg`);
    expect(actionUrl(`${site}/bg/admin/records/x`)).toBeNull();
  });

  it("knows which links are useful actions", () => {
    const of = (href: string) => actionOf(href, "getthatdegree.com");
    expect(of("https://www.trakya.edu.tr/en")).toBe("Opened an official page");
    expect(of(`mailto:${operator.email}?subject=x`)).toBe("Started an email to us");
    expect(of(`https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(operator.email)}`)).toBe("Started an email to us");
    expect(of("https://calendar.google.com/calendar/render?x=1")).toBe("Added a date to a calendar");
    expect(of(`${site}/api/calendar/bg/ctu-informatics/x`)).toBe("Added a date to a calendar");
    for (const href of [`${site}/bg/universities`, "https://commons.wikimedia.org/wiki/File:X.jpg", "https://www.pexels.com/photo/1", "https://vercel.com/legal/privacy-notice", "mailto:someone@example.com", "tel:+359", "blob:https://getthatdegree.com/x", ""]) expect(of(href), href).toBeNull();
  });
});
