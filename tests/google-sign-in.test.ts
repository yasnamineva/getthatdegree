import { afterEach, beforeEach, expect, it, vi } from "vitest";

const update = vi.fn();
const user = { id: "u1", created_at: "", app_metadata: { provider: "google" } };
vi.mock("@/lib/supabase/server", () => ({
  getServerSupabase: async () => ({
    auth: { exchangeCodeForSession: async (code: string) => (code === "good" ? { data: { user }, error: null } : { data: {}, error: {} }) },
    from: (table: string) => ({ update: (row: unknown) => ({ eq: async (_: string, id: string) => update(table, row, id) }) }),
  }),
}));
vi.mock("@/lib/supabase/env", () => ({ supabaseConfigured: true, supabaseUrl: "https://project.test", supabasePublishableKey: "key" }));

import { NextRequest } from "next/server";
import { GET } from "@/app/api/auth/callback/route";
import { googleSignInOn } from "@/lib/supabase/google";

const open = async (query: string) => (await GET(new NextRequest(`http://localhost/api/auth/callback?${query}`))).headers.get("location");

beforeEach(() => {
  update.mockClear();
  user.created_at = new Date().toISOString();
});
afterEach(() => vi.unstubAllGlobals());

it("keeps the language of a new Google account", async () => {
  expect(await open("next=/en/account&code=good")).toBe("http://localhost/en/account");
  expect(update).toHaveBeenCalledWith("profiles", { locale: "en" }, "u1");
});

it("leaves the language of an older account alone", async () => {
  user.created_at = "2026-01-01T00:00:00Z";
  await open("next=/en/account&code=good");
  expect(update).not.toHaveBeenCalled();
});

it("says when Google was closed, and tells it apart from an expired email link", async () => {
  expect(await open("next=/bg/account&error=access_denied")).toBe("http://localhost/bg/login?error=cancelled");
  expect(await open("next=/bg/account&error=access_denied&error_code=otp_expired")).toBe("http://localhost/bg/login?error=callback");
  expect(await open("next=/bg/account&code=bad")).toBe("http://localhost/bg/login?error=callback");
});

it("shows the button only when Google is switched on in Supabase", async () => {
  const answer = (body: unknown, ok = true) => vi.stubGlobal("fetch", async () => ({ ok, json: async () => body }));
  answer({ external: { google: true } });
  expect(await googleSignInOn()).toBe(true);
  answer({ external: { google: false } });
  expect(await googleSignInOn()).toBe(false);
  answer({}, false);
  expect(await googleSignInOn()).toBe(false);
});
