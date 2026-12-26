// Signs the source check in to the Claude API.
// On GitHub there is no stored key: each run proves which repository it is with a
// short-lived token from GitHub (Workload Identity Federation). On your own computer
// it uses ANTHROPIC_API_KEY.
import Anthropic from "@anthropic-ai/sdk";
import { oidcFederationProvider } from "@anthropic-ai/sdk/lib/credentials/oidc-federation";
import { WorkloadIdentityError } from "@anthropic-ai/sdk/lib/credentials/types";

const API = "https://api.anthropic.com";

/** A new token each time: one can be exchanged only once and lasts about 5 minutes. */
const githubToken = (env, fetch) => async () => {
  const response = await fetch(`${env.ACTIONS_ID_TOKEN_REQUEST_URL}&audience=${encodeURIComponent(API)}`, {
    headers: { Authorization: `Bearer ${env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}` },
  });
  if (!response.ok) throw new Error(`GitHub gave no identity token (${response.status})`);
  return (await response.json()).value;
};

/** Our own problem (no credit, refused sign-in): it would repeat on every page. */
export const stopsTheRun = (error) =>
  [WorkloadIdentityError, Anthropic.AuthenticationError, Anthropic.PermissionDeniedError, Anthropic.BadRequestError].some((type) => error instanceof type);

/**
 * Null when there is no way to sign in; the check then runs without the AI step.
 * @param {Record<string, string | undefined>} env
 */
export function aiClient(env = process.env, fetch = globalThis.fetch) {
  if (env.ACTIONS_ID_TOKEN_REQUEST_URL && env.ANTHROPIC_FEDERATION_RULE_ID) {
    return new Anthropic({
      apiKey: null,
      authToken: null,
      baseURL: API,
      fetch,
      credentials: oidcFederationProvider({
        identityTokenProvider: githubToken(env, fetch),
        federationRuleId: env.ANTHROPIC_FEDERATION_RULE_ID,
        organizationId: env.ANTHROPIC_ORGANIZATION_ID,
        serviceAccountId: env.ANTHROPIC_SERVICE_ACCOUNT_ID,
        workspaceId: env.ANTHROPIC_WORKSPACE_ID,
        baseURL: API,
        fetch,
      }),
    });
  }
  return env.ANTHROPIC_API_KEY ? new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, fetch }) : null;
}
