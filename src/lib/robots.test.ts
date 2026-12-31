import { describe, expect, it } from "vitest";
import { mayRead } from "../../scripts/lib/pages.mjs";

const page = "https://uni.test/en/fees?year=2027";

describe("the source check and robots.txt", () => {
  it("reads a site without rules, or with rules for others", () => {
    expect(mayRead("", page)).toBe(true);
    expect(mayRead("User-agent: *\nDisallow:\n\nUser-agent: GPTBot\nDisallow: /", page)).toBe(true);
  });

  it("stays out when the site names Claude, alone or in a shared group", () => {
    expect(mayRead("User-agent: *\nAllow: /\n\nUser-agent: ClaudeBot\nDisallow: /", page)).toBe(false);
    expect(mayRead("User-agent: GPTBot\nUser-agent: anthropic-ai\nCrawl-delay: 5\nDisallow: / # no AI", page)).toBe(false);
  });

  it("lets the longest rule decide, with * and $", () => {
    expect(mayRead("User-agent: *\nDisallow: /en/\nAllow: /en/fees", page)).toBe(true);
    expect(mayRead("User-agent: *\nDisallow: /*?", page)).toBe(false);
    expect(mayRead("User-agent: *\nDisallow: /*.pdf$", "https://uni.test/a.pdf")).toBe(false);
    expect(mayRead("User-agent: *\nDisallow: /*.pdf$", "https://uni.test/a.pdf.html")).toBe(true);
  });
});
