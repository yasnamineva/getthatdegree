import { afterEach, beforeEach, expect, it, vi } from "vitest";

const claims = { sub: "child", email: "child@example.com" };
const invite = vi.fn(async () => ({ error: null }));
const counts = new Map<string, number>();
const spend = { total: 0, down: false };

// The database's counters, in memory.
const rpc = vi.fn(async (name: string, args: Record<string, number | string>) => {
  if (name === "take_rate_limit") {
    const used = (counts.get(String(args.p_bucket)) ?? 0) + 1;
    counts.set(String(args.p_bucket), used);
    return { data: used <= Number(args.p_max), error: null };
  }
  if (spend.down) return { data: null, error: { message: "down" } };
  if (name === "reserve_ai_spend") {
    if (spend.total + Number(args.p_micros) > Number(args.p_cap)) return { data: null, error: null };
    spend.total += Number(args.p_micros);
    return { data: "2027-01-01", error: null };
  }
  spend.total += Number(args.p_actual) - Number(args.p_reserved);
  return { data: null, error: null };
});
const admin = {
  rpc,
  auth: { admin: { inviteUserByEmail: invite } },
  from: () => ({ delete: () => ({ eq: () => ({ eq: async () => ({}) }) }), insert: async () => ({ error: null }) }),
};
let database: typeof admin | null = admin;
vi.mock("@/lib/supabase/admin", () => ({ getAdminSupabase: () => database }));
vi.mock("@/lib/supabase/server", () => ({
  getServerSupabase: async () => ({
    auth: { getClaims: async () => ({ data: { claims } }) },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { birth_date: "2020-01-01" } }) }) }) }),
  }),
}));

import { POST as askParent } from "@/app/api/consent/request/route";
import { POST as essay } from "@/app/api/essay-coach/route";
import { costOf, dailyCap, reserveAi } from "@/lib/agents/budget";
import { resetRateLimits } from "@/lib/agents/rate-limit";

const post = (body: unknown, ip = "1.1.1.1") => new Request("http://localhost/api", { method: "POST", headers: { "x-real-ip": ip }, body: JSON.stringify(body) });

beforeEach(() => {
  counts.clear();
  Object.assign(spend, { total: 0, down: false });
  database = admin;
  invite.mockClear();
  resetRateLimits();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it("emails parents at most three times a day for one child, and for one address", async () => {
  const ask = (n: number) => askParent(post({ parentEmail: `parent${n}@example.com` }, `1.1.1.${n}`));
  for (let i = 0; i < 3; i++) expect((await ask(i)).status).toBe(200);
  expect((await ask(4)).status).toBe(429);
  expect(invite).toHaveBeenCalledTimes(3);

  counts.clear();
  for (let i = 0; i < 4; i++) {
    claims.sub = `child${i}`;
    expect((await askParent(post({ parentEmail: "victim@example.com" }, `2.2.2.${i}`))).status).toBe(i < 3 ? 200 : 429);
  }
});

it("refuses AI work over the day's ceiling and gives unused money back", async () => {
  vi.stubEnv("AI_DAILY_BUDGET_USD", "0.30");
  const first = await reserveAi("essay-coach", 0);
  if (first instanceof Response) throw new Error("refused");
  expect(((await reserveAi("essay-coach", 0)) as Response).status).toBe(503);
  await first.settle([{ input_tokens: 1000, output_tokens: 1000 }]);
  expect(spend.total).toBe(30_000);
  expect(await reserveAi("essay-coach", 0)).not.toBeInstanceOf(Response);
});

it("refuses AI work when the count can't be kept", async () => {
  spend.down = true;
  expect(((await reserveAi("coach", 0)) as Response).status).toBe(503);
  database = null;
  vi.stubEnv("NODE_ENV", "production");
  expect(((await reserveAi("coach", 0)) as Response).status).toBe(503);
});

it("stops before calling the AI service when the ceiling is 0", async () => {
  vi.stubEnv("AI_DAILY_BUDGET_USD", "0");
  const response = await essay(post({ kind: "motivation", text: "Hello", focus: "overall", programmeIds: [], locale: "en" }));
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ error: "busy" });
});

it("keeps a ceiling when the setting is missing or mistyped", () => {
  for (const bad of [undefined, "", "five", "-1", "Infinity"]) expect(dailyCap(bad)).toBe(5_000_000);
  expect(dailyCap("0")).toBe(0);
  expect(dailyCap("2.5")).toBe(2_500_000);
  expect(costOf({ input_tokens: 0, output_tokens: 1_000_000 })).toBe(25_000_000);
});
