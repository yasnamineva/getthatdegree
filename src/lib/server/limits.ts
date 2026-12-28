// Rate limits and idempotency. Both live in Postgres so they hold across
// server instances. The limiter falls back to memory (per instance) when the
// database can't be used, and always for cheap public reads.

import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { fromDb } from "./errors";

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

/** The platform sets x-real-ip; the first x-forwarded-for hop is the fallback. Stored only as a hash. */
export const addressHash = (h: Headers) => sha256(`ip:${h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown"}`).slice(0, 24);

export type Limiter = { take(bucket: string, max: number, windowSeconds: number, shared: boolean): Promise<boolean> };

export function memoryLimiter(now: () => number = Date.now) {
  const hits = new Map<string, { until: number; count: number }>();
  return {
    take(bucket: string, max: number, windowSeconds: number) {
      const t = now();
      if (hits.size > 10_000) for (const [k, v] of hits) if (v.until <= t) hits.delete(k);
      const entry = hits.get(bucket);
      if (!entry || entry.until <= t) {
        hits.set(bucket, { until: t + windowSeconds * 1000, count: 1 });
        return max >= 1;
      }
      return ++entry.count <= max;
    },
  };
}

export function createLimiter(service: () => SupabaseClient | null): Limiter {
  const memory = memoryLimiter();
  return {
    async take(bucket, max, windowSeconds, shared) {
      const db = shared ? service() : null;
      if (db) {
        const { data, error } = await db.rpc("take_rate_limit", { p_bucket: bucket, p_max: max, p_window_seconds: windowSeconds });
        if (!error) return data === true;
      }
      return memory.take(bucket, max, windowSeconds);
    },
  };
}

export type StoredResponse = { status: number; body: unknown };
export type IdempotencyRef = { scope: string; route: string; key: string };
export type IdempotencyStore = {
  begin(ref: IdempotencyRef, requestHash: string, userId: string | null): Promise<{ state: "new" | "busy" | "mismatch" } | ({ state: "replay" } & StoredResponse)>;
  finish(ref: IdempotencyRef, response: StoredResponse): Promise<void>;
  /** The action failed cleanly, so the same key may be used again. */
  abandon(ref: IdempotencyRef): Promise<void>;
};

/** A claim older than this without a result belongs to a crashed request. */
const ABANDONED_MS = 60_000;

export function dbIdempotency(db: SupabaseClient, now: () => number = Date.now): IdempotencyStore {
  const table = () => db.from("idempotency_keys");
  return {
    async begin(ref, requestHash, userId) {
      const claim = { ...ref, user_id: userId, request_hash: requestHash, created_at: new Date(now()).toISOString() };
      const { error } = await table().insert(claim);
      if (!error) return { state: "new" };
      if (error.code !== "23505") throw fromDb(error);
      const { data: row, error: readError } = await table().select("request_hash, response_status, response_body, created_at").match(ref).maybeSingle();
      if (readError) throw fromDb(readError);
      if (!row) return { state: "busy" };
      if (row.request_hash !== requestHash) return { state: "mismatch" };
      if (row.response_status !== null) return { state: "replay", status: row.response_status, body: row.response_body };
      if (now() - Date.parse(row.created_at) < ABANDONED_MS) return { state: "busy" };
      // Take over, but only if nobody else just did.
      const { data: taken } = await table().update({ created_at: claim.created_at }).match({ ...ref, created_at: row.created_at }).select("key");
      return { state: taken?.length ? "new" : "busy" };
    },
    async finish(ref, response) {
      await table().update({ response_status: response.status, response_body: response.body }).match(ref);
    },
    async abandon(ref) {
      await table().delete().match(ref).is("response_status", null);
    },
  };
}
