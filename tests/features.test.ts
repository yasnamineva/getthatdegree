import { afterEach, expect, it, vi } from "vitest";
import { POST as assistant } from "@/app/api/assistant/route";
import { POST as coach } from "@/app/api/coach/route";
import { features } from "@/lib/features";

afterEach(() => {
  features.aiChat = false;
  vi.unstubAllEnvs();
});

const ask = () => new Request("http://localhost/api", { method: "POST", body: "{}" });

it("answers no chat request while the chats are switched off", async () => {
  vi.stubEnv("ANTHROPIC_API_KEY", "test");
  for (const post of [assistant, coach]) {
    const response = await post(ask());
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "not_configured" });
  }
});

it("reads chat requests again once they are switched on", async () => {
  features.aiChat = true;
  for (const post of [assistant, coach]) expect((await post(ask())).status).toBe(400);
});
