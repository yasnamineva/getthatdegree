import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { ApiError, fromDb } from "@/lib/server/errors";
import { authorise, createGateway, type GatewayDeps, type LogEntry, type SessionUser } from "@/lib/server/gateway";
import { memoryLimiter, type IdempotencyStore, type StoredResponse } from "@/lib/server/limits";

const student: SessionUser = { id: "student-1", aal: "aal1", role: "student" };

function memoryIdempotency(): IdempotencyStore {
  const rows = new Map<string, { hash: string; response?: StoredResponse }>();
  const id = (r: { scope: string; route: string; key: string }) => `${r.scope}|${r.route}|${r.key}`;
  return {
    async begin(ref, hash) {
      const row = rows.get(id(ref));
      if (!row) {
        rows.set(id(ref), { hash });
        return { state: "new" };
      }
      if (row.hash !== hash) return { state: "mismatch" };
      return row.response ? { state: "replay", ...row.response } : { state: "busy" };
    },
    async finish(ref, response) {
      rows.get(id(ref))!.response = response;
    },
    async abandon(ref) {
      rows.delete(id(ref));
    },
  };
}

function setup(user: SessionUser | null = student, over: Partial<GatewayDeps> = {}) {
  const logs: LogEntry[] = [];
  const limiter = memoryLimiter();
  const store = memoryIdempotency();
  const db = {} as SupabaseClient;
  const route = createGateway({
    session: async () => ({ user, db }),
    service: () => db,
    limiter: { take: async (...args) => limiter.take(args[0], args[1], args[2]) },
    idempotency: () => store,
    log: (e) => logs.push(e),
    now: () => new Date("2026-12-23T10:00:00Z"),
    ...over,
  });
  return { route, logs };
}

const limit = { max: 100, windowSeconds: 60 };
const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("https://app.example/api/v1/x", { method: "POST", headers: { "content-type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });

describe("gateway responses", () => {
  it("wraps success with the request id", async () => {
    const { route } = setup();
    const res = await route({ name: "x", access: "public", limit }, async () => ({ data: [1], status: 201 }))(post({}));
    const body = await res.json();
    expect(res.status).toBe(201);
    expect(body).toEqual({ data: [1], requestId: res.headers.get("x-request-id") });
  });

  it("hides unexpected errors and never logs what the user sent", async () => {
    const { route, logs } = setup();
    const res = await route({ name: "x", access: "user", limit }, async () => {
      throw new Error("secret-key maria@example.com");
    })(post({ message: "maria@example.com" }));
    const text = await res.text();
    expect(res.status).toBe(500);
    expect(JSON.parse(text).error.code).toBe("internal");
    expect(text + JSON.stringify(logs)).not.toMatch(/secret-key|maria|student-1/);
  });

  it("refuses broken JSON, other content types and large bodies", async () => {
    const { route } = setup();
    const h = route({ name: "x", access: "public", limit, maxBody: 50 }, async () => ({ data: 1 }));
    expect((await h(post("{oops"))).status).toBe(400);
    expect((await h(post({}, { "content-type": "text/plain" }))).status).toBe(400);
    expect((await h(post({ a: "x".repeat(100) }))).status).toBe(413);
  });

  it("refuses writes from another site", async () => {
    const { route } = setup();
    expect((await route({ name: "x", access: "user", limit }, async () => ({ data: 1 }))(post({}, { "sec-fetch-site": "cross-site" }))).status).toBe(403);
  });

  it("times out", async () => {
    const { route } = setup(student, { timeoutMs: 5 });
    expect((await route({ name: "x", access: "public", limit }, () => new Promise(() => {}))(post({}))).status).toBe(504);
  });
});

describe("permissions", () => {
  const code = (access: Parameters<typeof authorise>[0], user: SessionUser | null) => {
    try {
      authorise(access, user);
      return "ok";
    } catch (e) {
      return (e as ApiError).code;
    }
  };

  it("lets only the right roles in, and staff only with MFA", () => {
    expect(code("user", null)).toBe("unauthenticated");
    expect(code("user", student)).toBe("ok");
    for (const role of ["student", "parent", "adviser", "counsellor", "support", null] as const) expect(code("staff", { id: "a", aal: "aal2", role })).toBe("forbidden");
    expect(code("staff", { id: "a", aal: "aal1", role: "researcher" })).toBe("mfa_required");
    expect(code("staff", { id: "a", aal: "aal2", role: "researcher" })).toBe("ok");
    expect(code("admin", { id: "a", aal: "aal2", role: "researcher" })).toBe("forbidden");
    expect(code("admin", { id: "a", aal: "aal2", role: "admin" })).toBe("ok");
  });

  it("never runs the handler for someone without access", async () => {
    const handler = vi.fn(async () => ({ data: 1 }));
    expect((await setup().route({ name: "x", access: "staff", limit }, handler)(post({}))).status).toBe(403);
    expect((await setup(null).route({ name: "x", access: "user", limit }, handler)(post({}))).status).toBe(401);
    expect((await setup(null, { session: async () => null }).route({ name: "x", access: "user", limit }, handler)(post({}))).status).toBe(503);
    expect(handler).not.toHaveBeenCalled();
  });
});

describe("rate limits", () => {
  it("stops one address on public routes and tells it when to come back", async () => {
    const { route } = setup();
    const h = route({ name: "x", access: "public", limit: { max: 2, windowSeconds: 60 } }, async () => ({ data: 1 }));
    const from = (ip: string) => h(post({}, { "x-real-ip": ip })).then((r) => r.status);
    expect([await from("1"), await from("1"), await from("1"), await from("2")]).toEqual([200, 200, 429, 200]);
  });

  it("stops one user wherever they connect from", async () => {
    const { route } = setup();
    const h = route({ name: "x", access: "user", limit: { max: 1, windowSeconds: 60 } }, async () => ({ data: 1 }));
    expect((await h(post({}, { "x-real-ip": "1" }))).status).toBe(200);
    expect((await h(post({}, { "x-real-ip": "2" }))).status).toBe(429);
  });

  it("opens a new window", () => {
    let now = 0;
    const l = memoryLimiter(() => now);
    expect([l.take("a", 1, 10), l.take("a", 1, 10)]).toEqual([true, false]);
    now = 10_001;
    expect(l.take("a", 1, 10)).toBe(true);
  });
});

describe("idempotency", () => {
  const key = { "idempotency-key": "12345678-abc" };

  it("runs once and replays the first answer", async () => {
    const { route } = setup();
    let runs = 0;
    const h = route({ name: "x", access: "user", limit, idempotent: true }, async () => ({ data: ++runs, status: 201 }));
    const first = await h(post({ a: 1 }, key));
    const second = await h(post({ a: 1 }, key));
    expect(runs).toBe(1);
    expect(second.status).toBe(201);
    expect(await second.json()).toEqual(await first.json());
  });

  it("refuses the same key for another request", async () => {
    const { route } = setup();
    const h = route({ name: "x", access: "user", limit, idempotent: true }, async () => ({ data: 1 }));
    await h(post({ a: 1 }, key));
    expect((await h(post({ a: 2 }, key))).status).toBe(409);
  });

  it("lets a request run again after it failed", async () => {
    const { route } = setup();
    let runs = 0;
    const h = route({ name: "x", access: "user", limit, idempotent: true }, async () => {
      if (++runs === 1) throw new ApiError("stale_date");
      return { data: runs };
    });
    expect((await h(post({}, key))).status).toBe(422);
    expect((await h(post({}, key))).status).toBe(200);
  });

  it("refuses a malformed key", async () => {
    const { route } = setup();
    expect((await route({ name: "x", access: "user", limit, idempotent: true }, async () => ({ data: 1 }))(post({}, { "idempotency-key": "short" }))).status).toBe(400);
  });
});

describe("database errors", () => {
  it("turns a missing migration into not_configured and hides the rest", () => {
    for (const code of ["42P01", "PGRST202", "PGRST205"]) expect(fromDb({ code }).code).toBe("not_configured");
    expect(fromDb({ code: "P0001", message: "self_approval" }).code).toBe("forbidden");
    expect(fromDb({ code: "P0001", message: "consent_required" }).code).toBe("consent_required");
    const other = fromDb({ code: "XX000", message: "relation secrets" });
    expect(other.code).toBe("internal");
    expect(other.message).not.toContain("secrets");
  });
});
