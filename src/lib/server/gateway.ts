// Tool gateway (instructions §7.3): every /api/v1 route goes through here.
// Order: rate limit by address, session, role and MFA, rate limit by user,
// body size and JSON, idempotency, then the handler. Responses are always
// { data, requestId } or { error: { code, message, requestId } }.

import type { SupabaseClient } from "@supabase/supabase-js";
import { ApiError, errorStatus, type ErrorCode } from "./errors";
import { sha256, type IdempotencyStore, type Limiter } from "./limits";

export type Role = "student" | "parent" | "adviser" | "counsellor" | "researcher" | "support" | "admin";
export type SessionUser = { id: string; aal: string; role: Role | null };
/** `db` acts as the signed-in user, so row-level security applies to everything a handler does with it. */
export type Session = { user: SessionUser | null; db: SupabaseClient };

export type Access = "public" | "user" | "staff" | "admin";

const staffRoles: Partial<Record<Access, readonly Role[]>> = { staff: ["researcher", "admin"], admin: ["admin"] };

/** Throws unless this user may use a route with this access level. Staff routes always need MFA. */
export function authorise(access: Access, user: SessionUser | null) {
  if (access === "public") return;
  if (!user) throw new ApiError("unauthenticated");
  const allowed = staffRoles[access];
  if (!allowed) return;
  if (!user.role || !allowed.includes(user.role)) throw new ApiError("forbidden");
  if (user.aal !== "aal2") throw new ApiError("mfa_required");
}

export type LogEntry = { requestId: string; route: string; method: string; status: number; code?: ErrorCode; ms: number; actor?: string; cause?: string };

export type GatewayDeps = {
  /** Null when accounts aren't configured. */
  session(): Promise<Session | null>;
  /** Secret-key client; null when the key is missing. */
  service(): SupabaseClient | null;
  limiter: Limiter;
  idempotency(db: SupabaseClient): IdempotencyStore;
  log(entry: LogEntry): void;
  now(): Date;
  timeoutMs?: number;
};

type Limit = { max: number; windowSeconds: number };

type Options = {
  /** Stable name for logs, limits and idempotency, e.g. "me.reminders.create". */
  name: string;
  access: Access;
  limit: Limit;
  /** Honour an Idempotency-Key header. */
  idempotent?: boolean;
  maxBody?: number;
};

export type Context = {
  request: Request;
  url: URL;
  params: Record<string, string>;
  body: unknown;
  requestId: string;
  today: string;
  user: SessionUser | null;
  /** The caller's own client. Throws not_configured when accounts are off. */
  db(): SupabaseClient;
  service(): SupabaseClient;
};

export type Result = { data: unknown; status?: number; page?: { limit: number; nextCursor: string | null; total: number } };

type RouteArgs = { params: Promise<Record<string, string>> };

/** The platform sets x-real-ip; the first x-forwarded-for hop is the fallback. Stored only as a hash. */
const addressHash = (h: Headers) => sha256(`ip:${h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown"}`).slice(0, 24);

async function readBody(request: Request, max: number): Promise<{ raw: string; json: unknown }> {
  if (request.method === "GET" || request.method === "DELETE" || request.method === "HEAD") return { raw: "", json: undefined };
  if (Number(request.headers.get("content-length") ?? 0) > max) throw new ApiError("too_large");
  const raw = await request.text();
  if (Buffer.byteLength(raw) > max) throw new ApiError("too_large");
  if (!raw) return { raw, json: undefined };
  // A plain cross-site form can't send this type without a preflight.
  if (!request.headers.get("content-type")?.includes("application/json")) throw new ApiError("invalid", "Send JSON.");
  try {
    return { raw, json: JSON.parse(raw) };
  } catch {
    throw new ApiError("invalid", "The body isn't valid JSON.");
  }
}

function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new ApiError("timeout")), ms);
  });
  return Promise.race([work, limit]).finally(() => clearTimeout(timer));
}

export function createGateway(deps: GatewayDeps) {
  return (options: Options, handler: (ctx: Context) => Promise<Result>) =>
    async (request: Request, args?: RouteArgs): Promise<Response> => {
      // Request data first: with Cache Components it marks the route as request-time.
      const address = addressHash(request.headers);
      const requestId = crypto.randomUUID();
      const started = performance.now();
      let user: SessionUser | null = null;
      const respond = (status: number, body: unknown, extra: Partial<LogEntry> = {}, headers: Record<string, string> = {}) => {
        deps.log({
          requestId,
          route: options.name,
          method: request.method,
          status,
          ms: Math.round(performance.now() - started),
          ...(user && { actor: sha256(user.id).slice(0, 12) }),
          ...extra,
        });
        return Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Request-Id": requestId, ...headers } });
      };

      try {
        const { name, access, limit } = options;
        const isPublic = access === "public";
        // Shared (database) limits for everything except cheap public reads.
        const shared = !(isPublic && request.method === "GET");
        const within = (who: string, max: number) => deps.limiter.take(`${name}:${who}`, max, limit.windowSeconds, shared);
        // A whole school can sit behind one address, so signed-in routes get more room per address.
        if (!(await within(address, isPublic ? limit.max : limit.max * 10))) throw new ApiError("rate_limited");
        if (request.method !== "GET" && request.headers.get("sec-fetch-site") === "cross-site") throw new ApiError("forbidden");

        const session = isPublic ? null : await deps.session();
        if (!isPublic) {
          if (!session) throw new ApiError("not_configured");
          user = session.user;
          authorise(access, user);
          if (!(await within(user!.id, limit.max))) throw new ApiError("rate_limited");
        }

        const { raw, json } = await readBody(request, options.maxBody ?? 16_384);
        const params = (await args?.params) ?? {};
        const url = new URL(request.url);
        const service = () => {
          const db = deps.service();
          if (!db) throw new ApiError("not_configured");
          return db;
        };

        const key = options.idempotent ? request.headers.get("idempotency-key") : null;
        if (key !== null && !/^[\w.:-]{8,100}$/.test(key)) throw new ApiError("invalid", "Idempotency-Key must be 8 to 100 letters, numbers, dots, colons or dashes.");
        const ref = key && { scope: user?.id ?? address, route: name, key };
        const store = ref ? deps.idempotency(service()) : null;
        if (ref && store) {
          const claim = await store.begin(ref, sha256(`${url.pathname}\n${raw}`), user?.id ?? null);
          if (claim.state === "replay") return respond(claim.status, claim.body, {}, { "Idempotent-Replayed": "true" });
          if (claim.state === "mismatch") throw new ApiError("conflict", "This Idempotency-Key was used for a different request.");
          if (claim.state === "busy") throw new ApiError("conflict", "The same request is still running. Try again in a moment.");
        }

        try {
          const result = await withTimeout(
            handler({
              request,
              url,
              params,
              body: json,
              requestId,
              today: deps.now().toISOString().slice(0, 10),
              user,
              db: () => {
                if (!session) throw new ApiError("not_configured");
                return session.db;
              },
              service,
            }),
            deps.timeoutMs ?? 15_000,
          );
          const status = result.status ?? 200;
          const body = { data: result.data, ...(result.page && { page: result.page }), requestId };
          if (ref && store) await store.finish(ref, { status, body }).catch(() => {});
          return respond(status, body);
        } catch (error) {
          // After a timeout the work may still finish, so the key stays claimed for a while.
          if (ref && store && !(error instanceof ApiError && error.code === "timeout")) await store.abandon(ref).catch(() => {});
          throw error;
        }
      } catch (error) {
        const known = error instanceof ApiError ? error : new ApiError("internal");
        return respond(
          errorStatus[known.code],
          { error: { code: known.code, message: known.message, requestId } },
          // The class name only: messages can quote what the user typed.
          { code: known.code, ...(known !== error && { cause: error instanceof Error ? error.name : typeof error }) },
          known.code === "rate_limited" ? { "Retry-After": String(options.limit.windowSeconds) } : {},
        );
      }
    };
}
