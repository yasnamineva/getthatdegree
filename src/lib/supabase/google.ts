import { supabaseConfigured, supabasePublishableKey, supabaseUrl } from "./env";

/** Whether "Sign in with Google" is switched on in the Supabase project. The button stays hidden until it is. */
export async function googleSignInOn(): Promise<boolean> {
  if (!supabaseConfigured) return false;
  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/settings`, { headers: { apikey: supabasePublishableKey } });
    return response.ok && (await response.json())?.external?.google === true;
  } catch {
    return false;
  }
}
