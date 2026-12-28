// Daily ceiling on what the AI features may cost, for the whole site. Money is
// set aside in the database before each call and corrected afterwards. When the
// ceiling is reached, or the database can't answer, the AI features pause and
// the rest of the site carries on. The estimate isn't an exact upper bound, so
// also set a monthly limit with the AI provider.

import { getAdminSupabase } from "@/lib/supabase/admin";
import type { AiRoute } from "./rate-limit";

const DEFAULT_USD = 5;

/** Today's ceiling in millionths of a dollar. AI_DAILY_BUDGET_USD changes it; 0 turns AI off. */
export function dailyCap(value = process.env.AI_DAILY_BUDGET_USD) {
  const usd = value?.trim() ? Number(value) : DEFAULT_USD;
  // A typo must not remove the ceiling.
  return Math.round((Number.isFinite(usd) && usd >= 0 ? usd : DEFAULT_USD) * 1_000_000);
}

export type Usage = {
  input_tokens: number;
  output_tokens: number;
  cache_creation_input_tokens?: number | null;
  cache_read_input_tokens?: number | null;
};

/** Dollars per million tokens, which is also millionths of a dollar per token. The dearest fallback model's prices, so we never count too little. */
const PRICE = { input: 5, output: 25, cacheWrite: 6.25, cacheRead: 0.5 };

export const costOf = (u: Usage) =>
  Math.ceil(
    u.input_tokens * PRICE.input +
      u.output_tokens * PRICE.output +
      (u.cache_creation_input_tokens ?? 0) * PRICE.cacheWrite +
      (u.cache_read_input_tokens ?? 0) * PRICE.cacheRead,
  );

/** Instructions, our data and a long answer. The student's own text is added per character. */
const BASE: Record<AiRoute, number> = { assistant: 400_000, coach: 300_000, "essay-coach": 250_000, "counsellor-brief": 150_000 };
/** Cyrillic can take a token for every two characters, or fewer. */
const PER_CHAR = 4;

export type Reservation = {
  /** Call once, after a finished answer. Without it the full amount stays counted. */
  settle(usage: Usage[]): Promise<void>;
};

/** Sets money aside for one request, or returns the response that refuses it. */
export async function reserveAi(route: AiRoute, chars: number): Promise<Reservation | Response> {
  const db = getAdminSupabase();
  if (!db) {
    // Without a shared count there is no ceiling, so the live site refuses.
    if (process.env.NODE_ENV === "production") return Response.json({ error: "not_configured" }, { status: 503 });
    return { settle: async () => {} };
  }
  const reserved = BASE[route] + chars * PER_CHAR;
  const { data: day, error } = await db.rpc("reserve_ai_spend", { p_micros: reserved, p_cap: dailyCap() });
  if (error || !day) {
    console.warn(JSON.stringify({ type: "ai-budget", route, reason: error ? "unavailable" : "reached" }));
    return Response.json({ error: "busy" }, { status: 503, headers: { "Retry-After": "3600" } });
  }
  return {
    async settle(usage) {
      const actual = usage.reduce((sum, u) => sum + costOf(u), 0);
      await db.rpc("settle_ai_spend", { p_day: day, p_reserved: reserved, p_actual: actual });
    },
  };
}
