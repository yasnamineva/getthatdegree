// The only errors an API caller ever sees. Anything else becomes "internal"
// with no detail; the server log has the request id to look it up.

export const errorStatus = {
  invalid: 400,
  unauthenticated: 401,
  forbidden: 403,
  mfa_required: 403,
  consent_required: 403,
  not_found: 404,
  conflict: 409,
  too_large: 413,
  date_not_confirmed: 422,
  stale_date: 422,
  not_ready: 422,
  rate_limited: 429,
  internal: 500,
  not_configured: 503,
  email_not_configured: 503,
  timeout: 504,
} as const;

export type ErrorCode = keyof typeof errorStatus;

const defaults: Record<ErrorCode, string> = {
  invalid: "The request isn't valid.",
  unauthenticated: "Sign in first.",
  forbidden: "Your account can't do this.",
  mfa_required: "Confirm your sign-in with your authenticator app first.",
  consent_required: "This account can't store data yet. Add a date of birth, or ask a parent to approve it if you're under 14.",
  not_found: "We couldn't find that.",
  conflict: "Someone changed this in the meantime. Reload and try again.",
  too_large: "The request is too large.",
  date_not_confirmed: "This date isn't confirmed by an official page.",
  stale_date: "We haven't checked this date recently enough to rely on it.",
  not_ready: "This isn't ready yet.",
  rate_limited: "Too many requests. Please wait a while.",
  internal: "Something went wrong on our side.",
  not_configured: "This isn't switched on yet.",
  email_not_configured: "Reminder emails aren't switched on yet.",
  timeout: "This took too long. Check whether it worked before trying again.",
};

export class ApiError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string = defaults[code],
  ) {
    super(message);
  }
}

type DbError = { code?: string; message?: string };

// Raised by the functions in supabase/migrations/20261223120000_admissions_data.sql.
const raised: Record<string, ErrorCode> = {
  unauthenticated: "unauthenticated",
  forbidden: "forbidden",
  mfa_required: "mfa_required",
  consent_required: "consent_required",
  not_found: "not_found",
  conflict: "conflict",
  invalid: "invalid",
};

/** Missing table, view, function or column: the migration hasn't been run. */
export const isMissingSchema = (e: DbError | null | undefined) =>
  ["42P01", "42883", "42703", "PGRST202", "PGRST204", "PGRST205"].includes(e?.code ?? "");

export function fromDb(error: DbError): ApiError {
  if (isMissingSchema(error)) return new ApiError("not_configured");
  if (error.code === "P0001") {
    if (error.message === "self_approval") return new ApiError("forbidden", "You can't approve a record you wrote or submitted. Ask another admin.");
    if (error.message === "invalid_state") return new ApiError("conflict", "This version is no longer waiting for that step. Reload the page.");
    if (error.message === "too_many") return new ApiError("rate_limited", "You have reached the maximum number of reminders. Cancel some first.");
    const code = raised[error.message ?? ""];
    if (code) return new ApiError(code);
  }
  if (error.code === "42501") return new ApiError("forbidden");
  if (["22P02", "22007", "22008", "23502", "23514"].includes(error.code ?? "")) return new ApiError("invalid");
  if (error.code === "23505") return new ApiError("conflict");
  return new ApiError("internal");
}
