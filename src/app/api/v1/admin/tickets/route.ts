import { route } from "@/lib/server/api";
import { fromDb } from "@/lib/server/errors";
import { nextCursor, oneOf, pageParams } from "@/lib/server/validate";

const status = oneOf("open", "in_progress", "resolved", "dismissed");

/** The review queue, oldest first. ?status= to filter. */
export const GET = route({ name: "admin.tickets.list", access: "staff", limit: { max: 120, windowSeconds: 60 } }, async ({ url, db }) => {
  const page = pageParams(url.searchParams);
  const wanted = url.searchParams.get("status");
  let query = db()
    .from("human_review_tickets")
    .select("*", { count: "exact" })
    .order("created_at")
    .order("id")
    .range(page.offset, page.offset + page.limit - 1);
  if (wanted) query = query.eq("status", status(wanted, "status"));
  const { data, error, count } = await query;
  if (error) throw fromDb(error);
  const total = count ?? data.length;
  return { data, page: { limit: page.limit, nextCursor: nextCursor(page, total), total } };
});
