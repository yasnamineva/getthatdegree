import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { GET } from "@/app/api/cron/awake/route";

const call = (secret = "s") => GET(new Request("http://localhost/api/cron/awake", { headers: { authorization: `Bearer ${secret}` } }));

beforeEach(() => {
  vi.stubEnv("CRON_SECRET", "s");
  vi.stubEnv("AWAKE_SUPABASE_URL", "https://project.test");
  vi.stubEnv("AWAKE_SUPABASE_KEY", "key");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("asks the database a few times", async () => {
  const fetched = vi.fn(async () => new Response("true"));
  vi.stubGlobal("fetch", fetched);
  expect(await (await call()).json()).toEqual({ answered: 5 });
  expect(fetched).toHaveBeenCalledWith("https://project.test/rest/v1/rpc/awake", expect.anything());
});

it("reports a database that doesn't answer", async () => {
  vi.stubGlobal("fetch", async () => new Response("", { status: 503 }));
  expect((await call()).status).toBe(502);
  vi.stubGlobal("fetch", async () => { throw new Error("offline"); });
  expect((await call()).status).toBe(502);
});

it("refuses strangers", async () => {
  expect((await call("wrong")).status).toBe(401);
});
