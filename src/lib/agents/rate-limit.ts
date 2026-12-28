// Limits for the AI routes. A flood stops at the counter in this server's
// memory; the rest is counted in the database, across all servers. The IP comes
// from proxy headers, which only a trusted host (e.g. Vercel) sets reliably. A
// whole school can share one IP, so the numbers leave room for a class. The
// ceiling on money is in budget.ts.

import { tooMany } from "@/lib/server/shared-limiter";

const WINDOW_MS = 10 * 60_000;
const MAX_KEYS = 10_000;
/** All AI routes together, per address and day. */
const PER_DAY = 300;

export const aiLimits = { assistant: 90, coach: 90, "essay-coach": 45, "counsellor-brief": 30 } as const;
export type AiRoute = keyof typeof aiLimits;

const hits = new Map<string, { count: number; resetAt: number }>();

export function clientIp(request: Request) {
  const h = request.headers;
  return h.get("x-real-ip")?.trim() || h.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}

/** Counts one request. Returns the seconds to wait when over the limit, otherwise 0. */
export function hit(route: AiRoute, ip: string, now = Date.now()) {
  const key = `${route}:${ip}`;
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    if (hits.size >= MAX_KEYS) {
      for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
      if (hits.size >= MAX_KEYS) hits.delete(hits.keys().next().value!);
    }
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return 0;
  }
  entry.count += 1;
  return entry.count > aiLimits[route] ? Math.ceil((entry.resetAt - now) / 1000) : 0;
}

/** A 429 response when the caller is over the limit, otherwise null. */
export async function rateLimited(route: AiRoute, request: Request): Promise<Response | null> {
  const wait = hit(route, clientIp(request));
  if (wait) return Response.json({ error: "busy" }, { status: 429, headers: { "Retry-After": String(wait) } });
  return tooMany(request, [
    { name: `ai.${route}`, max: aiLimits[route], windowSeconds: WINDOW_MS / 1000 },
    { name: "ai.day", max: PER_DAY, windowSeconds: 86_400 },
  ]);
}

export const resetRateLimits = () => hits.clear();
