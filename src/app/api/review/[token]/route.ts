// Public endpoints for review links. Reviewers have no account; the link id is
// the secret. GET returns the shared snapshot and its comments; POST adds a
// comment. Expired or revoked links answer 404, like unknown ones.

import { tooMany } from "@/lib/server/shared-limiter";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { isToken, MAX_COMMENTS_PER_LINK, type ReviewSnapshot } from "@/lib/review";

async function openLink(token: string) {
  const admin = getAdminSupabase();
  if (!admin) return { admin: null, link: null };
  const { data: link } = await admin
    .from("review_links")
    .select("id, title, kind, body, student_name, message, expires_at, revoked_at")
    .eq("id", token)
    .maybeSingle();
  const usable = link && !link.revoked_at && new Date(link.expires_at) > new Date();
  return { admin, link: usable ? link : null };
}

export async function GET(request: Request, ctx: RouteContext<"/api/review/[token]">) {
  const { token } = await ctx.params;
  if (!isToken(token)) return Response.json({ error: "not_found" }, { status: 404 });
  const limited = await tooMany(request, [{ name: "review.read", max: 120, windowSeconds: 600 }]);
  if (limited) return limited;
  const { admin, link } = await openLink(token);
  if (!admin) return Response.json({ error: "not_configured" }, { status: 503 });
  if (!link) return Response.json({ error: "not_found" }, { status: 404 });

  const { data: comments } = await admin
    .from("review_comments")
    .select("id, quote, comment, author, created_at")
    .eq("link_id", link.id)
    .order("created_at");
  const snapshot: ReviewSnapshot = {
    title: link.title,
    kind: link.kind,
    body: link.body,
    studentName: link.student_name,
    message: link.message,
    expiresAt: link.expires_at,
    comments: comments ?? [],
  };
  return Response.json(snapshot, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}

export async function POST(request: Request, ctx: RouteContext<"/api/review/[token]">) {
  const { token } = await ctx.params;
  if (!isToken(token)) return Response.json({ error: "not_found" }, { status: 404 });
  const limited = await tooMany(request, [{ name: "review.comment", max: 30, windowSeconds: 600 }]);
  if (limited) return limited;
  const body = (await request.json().catch(() => ({}))) as { quote?: unknown; comment?: unknown; author?: unknown };
  const comment = typeof body.comment === "string" ? body.comment.trim() : "";
  const author = typeof body.author === "string" ? body.author.trim() : "";
  const quote = typeof body.quote === "string" && body.quote.trim() ? body.quote.trim() : null;
  if (!comment || comment.length > 2000 || !author || author.length > 80 || (quote && quote.length > 600)) {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }

  const { admin, link } = await openLink(token);
  if (!admin) return Response.json({ error: "not_configured" }, { status: 503 });
  if (!link) return Response.json({ error: "not_found" }, { status: 404 });
  // Quotes must come from the shared text, so a comment always points at real words.
  if (quote && !link.body.replace(/\s+/g, " ").includes(quote.replace(/\s+/g, " "))) {
    return Response.json({ error: "bad_quote" }, { status: 400 });
  }

  const { count } = await admin.from("review_comments").select("id", { count: "exact", head: true }).eq("link_id", link.id);
  if ((count ?? 0) >= MAX_COMMENTS_PER_LINK) return Response.json({ error: "full" }, { status: 429 });

  const { data, error } = await admin
    .from("review_comments")
    .insert({ link_id: link.id, quote, comment, author })
    .select("id, quote, comment, author, created_at")
    .single();
  if (error) return Response.json({ error: "failed" }, { status: 500 });
  return Response.json(data, { status: 201 });
}
