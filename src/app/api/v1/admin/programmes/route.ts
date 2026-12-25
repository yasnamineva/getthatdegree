import { getProgramme, getUniversity } from "@/lib/catalog";
import { route } from "@/lib/server/api";
import { ApiError, fromDb } from "@/lib/server/errors";
import { recordContent } from "@/lib/server/record-schema";
import { nextCursor, obj, oneOf, pageParams } from "@/lib/server/validate";

const status = oneOf("draft", "researching", "needs_review", "verified", "published", "stale", "withdrawn", "archived");

/** Latest version of every record, ?status= to filter. */
export const GET = route({ name: "admin.programmes.list", access: "staff", limit: { max: 120, windowSeconds: 60 } }, async ({ url, db }) => {
  const page = pageParams(url.searchParams);
  const wanted = url.searchParams.get("status");
  let query = db()
    .from("current_programme_records")
    .select("id, programme_id, version, status, country, field_id, next_deadline, checked_at, submitted_at, reviewed_at", { count: "exact" })
    .order("programme_id")
    .range(page.offset, page.offset + page.limit - 1);
  if (wanted) query = query.eq("status", status(wanted, "status"));
  const { data, error, count } = await query;
  if (error) throw fromDb(error);
  const total = count ?? data.length;
  return { data, page: { limit: page.limit, nextCursor: nextCursor(page, total), total } };
});

/** { record } -> a first draft for a programme that has no record in the database. */
export const POST = route(
  { name: "admin.programmes.create", access: "staff", limit: { max: 60, windowSeconds: 600 }, idempotent: true, maxBody: 400_000 },
  async ({ body, db, requestId }) => {
    const { record } = obj({ record: recordContent })(body, "");
    const programme = getProgramme(record.programmeId);
    if (!programme) throw new ApiError("invalid", "programmeId: isn't in the catalogue");
    const { data, error } = await db().rpc("save_programme_record", {
      p_payload: record,
      p_country: getUniversity(programme.universityId).country,
      p_field: programme.fieldId,
      p_base_version: 0,
      p_request_id: requestId,
    });
    if (error) throw fromDb(error);
    return { data: { id: data.id, programmeId: data.programme_id, version: data.version, status: data.status }, status: 201 };
  },
);
