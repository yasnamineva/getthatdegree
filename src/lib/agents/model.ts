// One place for the model id and error mapping used by every AI route.

import Anthropic from "@anthropic-ai/sdk";

/** Kept on 5.5: claude-opus-5-6 needs 30-day data retention, which the owner must approve first because students can be minors. */
export const MODEL = "claude-opus-5-5";

export type AiErrorCode = "not_configured" | "busy" | "error";

export function aiErrorCode(error: unknown): AiErrorCode {
  // SDK errors without an HTTP status come from client configuration (no credentials).
  if (
    error instanceof Anthropic.AuthenticationError ||
    error instanceof Anthropic.PermissionDeniedError ||
    (error instanceof Anthropic.AnthropicError && !(error instanceof Anthropic.APIError))
  )
    return "not_configured";
  if (error instanceof Anthropic.RateLimitError || error instanceof Anthropic.APIConnectionError) return "busy";
  return "error";
}
