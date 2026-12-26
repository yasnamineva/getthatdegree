import { describe, expect, it } from "vitest";
import { aiClient, stopsTheRun } from "../scripts/lib/ai-client.mjs";

const github = {
  ACTIONS_ID_TOKEN_REQUEST_URL: "https://github.example/token?v=1",
  ACTIONS_ID_TOKEN_REQUEST_TOKEN: "run-token",
  ANTHROPIC_FEDERATION_RULE_ID: "fdrl_1",
  ANTHROPIC_ORGANIZATION_ID: "org-1",
  ANTHROPIC_SERVICE_ACCOUNT_ID: "svac_1",
  ANTHROPIC_WORKSPACE_ID: "wrkspc_1",
};

function fakeFetch(exchangeStatus = 200) {
  const calls: { url: string; headers: Headers; body: string }[] = [];
  const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });
  const fetch = async (input: string | URL | Request, init: RequestInit = {}) => {
    const url = String(input instanceof Request ? input.url : input);
    calls.push({ url, headers: new Headers(init.headers), body: String(init.body ?? "") });
    if (url.startsWith("https://github.example")) return reply({ value: "github-jwt" });
    if (url.endsWith("/v1/oauth/token")) return exchangeStatus === 200 ? reply({ access_token: "short-lived", token_type: "Bearer", expires_in: 600 }) : reply({ type: "error", error: { type: "authentication_error", message: "Authentication failed" } }, exchangeStatus);
    return reply({ data: [], has_more: false });
  };
  return { calls, fetch };
}

describe("signing in to the AI", () => {
  it("exchanges GitHub's token on GitHub, even if a key is set", async () => {
    const { calls, fetch } = fakeFetch();
    await aiClient({ ...github, ANTHROPIC_API_KEY: "old-key" }, fetch)!.models.list();
    expect(calls[0].url).toBe("https://github.example/token?v=1&audience=https%3A%2F%2Fapi.anthropic.com");
    expect(calls[0].headers.get("authorization")).toBe("Bearer run-token");
    expect(JSON.parse(calls[1].body)).toMatchObject({ assertion: "github-jwt", federation_rule_id: "fdrl_1", organization_id: "org-1", service_account_id: "svac_1", workspace_id: "wrkspc_1" });
    expect(calls[2].headers.get("authorization")).toBe("Bearer short-lived");
    expect(calls[2].headers.get("x-api-key")).toBeNull();
  });

  it("stops the run when the sign-in is refused, but not for a passing error", async () => {
    const error = await aiClient(github, fakeFetch(401).fetch)!.models.list().catch((e: unknown) => e);
    expect(String(error)).toContain("Token exchange failed");
    expect(stopsTheRun(error)).toBe(true);
    expect(stopsTheRun(new Error("network"))).toBe(false);
  });

  it("uses a key elsewhere, and nothing without one", async () => {
    const { calls, fetch } = fakeFetch();
    await aiClient({ ANTHROPIC_API_KEY: "key" }, fetch)!.models.list();
    expect(calls).toHaveLength(1);
    expect(calls[0].headers.get("authorization")).toBe("Bearer key");
    expect(aiClient({}, fetch)).toBeNull();
  });
});
