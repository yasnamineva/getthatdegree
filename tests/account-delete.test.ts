import { beforeEach, expect, it, vi } from "vitest";

const deleteUser = vi.fn(async () => ({ error: null as unknown }));
const claims: { sub?: string } = {};
vi.mock("@/lib/server/shared-limiter", () => ({ tooMany: async () => null }));
vi.mock("@/lib/supabase/admin", () => ({ getAdminSupabase: () => ({ auth: { admin: { deleteUser } } }) }));
vi.mock("@/lib/supabase/server", () => ({ getServerSupabase: async () => ({ auth: { getClaims: async () => ({ data: { claims } }) } }) }));

import { POST } from "@/app/api/account/delete/route";

const ask = (origin = "http://localhost") => POST(new Request("http://localhost/api/account/delete", { method: "POST", headers: { origin }, body: JSON.stringify({ id: "someone-else" }) }));

beforeEach(() => {
  deleteUser.mockClear();
  claims.sub = "me";
});

it("deletes only the account of the person who is signed in", async () => {
  expect((await ask()).status).toBe(200);
  expect(deleteUser).toHaveBeenCalledExactlyOnceWith("me");
});

it("refuses visitors and other sites", async () => {
  expect((await ask("https://evil.example")).status).toBe(403);
  claims.sub = undefined;
  expect((await ask()).status).toBe(401);
  expect(deleteUser).not.toHaveBeenCalled();
});

it("says when the account is still there", async () => {
  deleteUser.mockResolvedValueOnce({ error: {} });
  expect((await ask()).status).toBe(500);
});
