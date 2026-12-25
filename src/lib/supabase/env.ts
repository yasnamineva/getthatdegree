// Supabase connection settings. The publishable key is safe in the browser:
// row-level security in supabase/migrations is the access control.
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** False until the project's URL and key are set; the app then runs on local storage only. */
export const supabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);
