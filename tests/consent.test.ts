import { beforeEach, expect, it, vi } from "vitest";

const claims = { sub: "", email: "" };
const update = vi.fn();
const consent = { id: "c1", student_id: "child", parent_email: "Parent@example.com" };
const verifyOtp = vi.fn(async () => ({ error: null }));

// What row-level security shows: the child and the parent both see the request.
vi.mock("@/lib/supabase/server", () => ({
  getServerSupabase: async () => ({
    auth: { getClaims: async () => ({ data: { claims } }), verifyOtp },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: consent }) }) }) }),
  }),
}));
vi.mock("@/lib/supabase/admin", () => ({
  getAdminSupabase: () => ({
    rpc: async () => ({ data: true, error: null }),
    from: () => ({ update: (row: unknown) => (update(row), { eq: async () => ({ error: null }) }), upsert: async () => ({}) }),
  }),
}));

import { NextRequest } from "next/server";
import { GET as callback } from "@/app/api/auth/callback/route";
import { POST } from "@/app/api/consent/decide/route";

const decide = () => POST(new Request("http://localhost", { method: "POST", body: JSON.stringify({ id: "c1", decision: "granted" }) }));

beforeEach(() => update.mockClear());

it("lets only the parent the request was sent to decide", async () => {
  Object.assign(claims, { sub: "child", email: "child@example.com" });
  expect((await decide()).status).toBe(404);
  Object.assign(claims, { sub: "child", email: "parent@example.com" });
  expect((await decide()).status).toBe(404);
  expect(update).not.toHaveBeenCalled();

  Object.assign(claims, { sub: "parent", email: "parent@example.com" });
  expect((await decide()).status).toBe(200);
  expect(update).toHaveBeenCalledOnce();
});

it("signs an invited parent in from the link in the email", async () => {
  const response = await callback(new NextRequest("http://localhost/api/auth/callback?next=/bg/parent&token_hash=abc&type=invite"));
  expect(verifyOtp).toHaveBeenCalledWith({ token_hash: "abc", type: "invite" });
  expect(response.headers.get("location")).toBe("http://localhost/bg/parent");
});

it("refuses other kinds of link", async () => {
  verifyOtp.mockClear();
  const response = await callback(new NextRequest("http://localhost/api/auth/callback?next=/en/parent&token_hash=abc&type=recovery"));
  expect(verifyOtp).not.toHaveBeenCalled();
  expect(response.headers.get("location")).toBe("http://localhost/en/login?error=callback");
});
