import { NextResponse, type NextRequest } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server";

/** Only send people back to pages of this site. */
function safeNext(next: string | null) {
  return next && /^\/(bg|en)(\/[\w\-/?=&#%.]*)?$/.test(next) && !next.startsWith("//") ? next : "/bg/account";
}

/** Completes magic-link, invite and Google sign-ins (PKCE code exchange). */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNext(searchParams.get("next"));
  const code = searchParams.get("code");
  const supabase = await getServerSupabase();
  if (supabase && code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  const lang = next.slice(1, 3);
  return NextResponse.redirect(`${origin}/${lang}/login?error=callback`);
}
