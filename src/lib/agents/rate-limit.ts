// Small in-memory limiter for the AI routes. Limits: counters live in one
// server instance, so they reset on deploy and each serverless instance counts
// separately; it slows abuse and accidents, it is not a hard quota. The IP comes
// from proxy headers, which only a trusted host (e.g. Vercel) sets reliably. A
// whole school can share one IP, so the numbers leave room for a class.

const WINDOW_MS = 10 * 60_000;
const MAX_KEYS = 10_000;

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
export function rateLimited(route: AiRoute, request: Request): Response | null {
  const wait = hit(route, clientIp(request));
  return wait ? Response.json({ error: "busy" }, { status: 429, headers: { "Retry-After": String(wait) } }) : null;
}

export const resetRateLimits = () => hits.clear();
