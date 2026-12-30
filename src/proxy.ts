import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, hasLocale, locales } from "@/i18n/config";
import { refreshSession } from "@/lib/supabase/proxy";

const COOKIE = "uniplatform-locale";

/** Short addresses for our profiles: the home page, with the part the visit counter reads. */
const shortLinks = new Map([["/ig", { utm_source: "instagram", utm_medium: "social", utm_campaign: "2026-12-29-profile" }]]);

/** Saved choice first, then the browser's languages, then Bulgarian. */
function pickLocale(request: NextRequest) {
  const saved = request.cookies.get(COOKIE)?.value;
  if (hasLocale(saved)) return saved;
  const accepted = (request.headers.get("accept-language") ?? "")
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { lang: tag.toLowerCase().split("-")[0], q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  return accepted.find((a) => hasLocale(a.lang))?.lang ?? defaultLocale;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return refreshSession(request);
  const url = request.nextUrl.clone();
  const short = shortLinks.get(pathname.toLowerCase());
  for (const [key, value] of Object.entries(short ?? {})) url.searchParams.set(key, value);
  url.pathname = `/${pickLocale(request)}${short || pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, the visit counter and any file with an extension (images, favicon, ...).
  matcher: ["/((?!_next|_vercel|api/|.*\\..*).*)"],
};
