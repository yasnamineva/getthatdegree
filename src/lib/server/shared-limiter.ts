// Limits for routes outside the gateway. Server only.

import { getAdminSupabase } from "@/lib/supabase/admin";
import { addressHash, createLimiter, sha256 } from "./limits";

export const limiter = createLimiter(getAdminSupabase);

type Rule = { name: string; max: number; windowSeconds: number };

/** A 429 response when any rule is used up, otherwise null. `who` is hashed; leave it out to count by address. */
export async function tooMany(request: Request, rules: (Rule & { who?: string })[]): Promise<Response | null> {
  for (const { name, max, windowSeconds, who } of rules) {
    const caller = who === undefined ? addressHash(request.headers) : sha256(who).slice(0, 24);
    if (!(await limiter.take(`${name}:${caller}`, max, windowSeconds, true))) {
      return Response.json({ error: "busy" }, { status: 429, headers: { "Retry-After": String(windowSeconds) } });
    }
  }
  return null;
}
