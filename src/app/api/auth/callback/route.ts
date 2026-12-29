import { NextResponse, type NextRequest } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server";

/** Only send people back to pages of this site. */
function safeNext(next: string | null) {
  return next && /^\/(bg|en)(\/[\w\-/?=&#%.]*)?$/.test(next) && !next.startsWith("//") ? next : "/bg/account";
}

/**
 * Completes sign-ins. Google and same-browser links bring a `code`. Links that open in any browser, like a
 * parent's invite, bring a `token_hash`: the email templates in Supabase must link here with it.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNext(searchParams.get("next"));
  const code = searchParams.get("code");
  const supabase = await getServerSupabase();
  if (supabase && code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Google doesn't tell us which language the person was reading, so a new account would get Bulgarian emails.
      const isNew = Date.now() - Date.parse(data.user.created_at) < 5 * 60_000;
      if (isNew && data.user.app_metadata.provider === "google" && next.startsWith("/en")) {
        await supabase.from("profiles").update({ locale: "en" }).eq("id", data.user.id);
      }
      return NextResponse.redirect(`${origin}${next}`);
    }
  }
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  if (supabase && tokenHash && (type === "invite" || type === "email")) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  const lang = next.slice(1, 3);
  // Expired email links also arrive as "access_denied", but with their own code.
  const cancelled = searchParams.get("error") === "access_denied" && !searchParams.get("error_code")?.startsWith("otp");
  return NextResponse.redirect(`${origin}/${lang}/login?error=${cancelled ? "cancelled" : "callback"}`);
}
