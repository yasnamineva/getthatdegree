import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ figures: vi.fn(), auth: {} as Record<string, unknown> }));
const fill = (key: string, vars: Record<string, string | number> = {}) => key.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
vi.mock("next/cache", () => ({ cacheLife: () => {} }));
vi.mock("@/i18n/server", () => ({ getT: async () => fill }));
vi.mock("@/i18n/client", () => ({ useT: () => fill, useLocale: () => "en" }));
vi.mock("@/components/link", () => ({ default: () => null }));
vi.mock("@/lib/auth", () => ({ useAuth: () => mocks.auth }));
vi.mock("@/lib/supabase/admin", () => ({ getAdminSupabase: () => ({ rpc: mocks.figures }) }));

import { ProgrammeOutcomes } from "@/components/outcome-figures";
import { SharingChoice } from "@/components/outcome-sharing";

describe("figures on a programme page", () => {
  const html = async (data: unknown, error: unknown = null) => {
    mocks.figures.mockResolvedValue({ data, error });
    return renderToStaticMarkup((await ProgrammeOutcomes({ programmeId: "p" })) as ReactElement);
  };

  it("show nothing before a release or when the database fails", async () => {
    expect(await html([])).toBe("");
    expect(await html(null, { code: "42883" })).toBe("");
  });

  it("always say that students reported them, and how many", async () => {
    const text = await html([{ intake_year: 2027, students: 25, offers: 10, not_admitted: 15 }]);
    expect(text).toContain("Self-reported by at least 25 students who applied to start in 2027.");
    expect(text).toContain("They are not your chance of getting in.");
  });
});

describe("the opt-in", () => {
  const html = () => renderToStaticMarkup(createElement(SharingChoice, { checked: false, onChange: () => {} }));
  beforeEach(() => {
    mocks.auth = { ready: true, configured: true, user: { id: "u" }, profile: { role: "student", birth_date: "2008-01-01" }, consent: "not-needed" };
  });

  it("is an empty checkbox with the full explanation next to it", () => {
    expect(html()).toMatch(/<input type="checkbox"(?![^>]*checked)/);
    expect(html()).toContain("The copy behind them is not anonymous.");
  });

  it("isn't offered without an account or without the parent's approval, and says nothing is sent", () => {
    for (const over of [{ configured: false }, { user: null }, { consent: "needed" }]) {
      Object.assign(mocks.auth, { configured: true, user: { id: "u" }, consent: "not-needed" }, over);
      expect(html()).not.toContain("checkbox");
      expect(html()).toContain("Nothing is sent to us.");
    }
  });
});
