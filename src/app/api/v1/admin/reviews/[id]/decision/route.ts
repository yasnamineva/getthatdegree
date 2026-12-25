import type { ProgrammeRecord } from "@/lib/evidence";
import { route } from "@/lib/server/api";
import { ApiError, fromDb } from "@/lib/server/errors";
import { assertApprovable, decisionInput } from "@/lib/server/review-rules";
import { uuid } from "@/lib/server/validate";

/** { decision, reason }. Admins only; the database refuses approval of your own work. */
export const POST = route({ name: "admin.reviews.decide", access: "admin", limit: { max: 120, windowSeconds: 600 }, idempotent: true }, async ({ params, body, db, requestId, today }) => {
  const id = uuid(params.id, "id");
  const { decision, reason } = decisionInput(body, "");
  if (decision === "approve") {
    const { data: version, error: readError } = await db().from("programme_records").select("payload").eq("id", id).maybeSingle();
    if (readError) throw fromDb(readError);
    if (!version) throw new ApiError("not_found");
    assertApprovable(version.payload as ProgrammeRecord, today);
  }
  const { data, error } = await db().rpc("decide_programme_record", { p_record_id: id, p_decision: decision, p_reason: reason, p_request_id: requestId });
  if (error) throw fromDb(error);
  return { data: { reviewId: data.id, programmeId: data.programme_id, version: data.version, status: data.status } };
});
