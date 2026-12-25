import type { ProgrammeRecord } from "@/lib/evidence";
import { route } from "@/lib/server/api";
import { ApiError, fromDb } from "@/lib/server/errors";
import { assertReviewable } from "@/lib/server/review-rules";
import { slug } from "@/lib/server/validate";

/** Sends the latest draft to review. The reviewId names the exact version under review. */
export const POST = route({ name: "admin.programmes.submit", access: "staff", limit: { max: 60, windowSeconds: 600 }, idempotent: true }, async ({ params, db, requestId }) => {
  const id = slug(params.id, "id");
  const { data: latest, error: readError } = await db().from("current_programme_records").select("payload").eq("programme_id", id).maybeSingle();
  if (readError) throw fromDb(readError);
  if (!latest) throw new ApiError("not_found");
  assertReviewable(latest.payload as ProgrammeRecord);
  const { data, error } = await db().rpc("submit_programme_record", { p_programme_id: id, p_request_id: requestId });
  if (error) throw fromDb(error);
  return { data: { reviewId: data.id, programmeId: id, version: data.version, status: data.status } };
});
