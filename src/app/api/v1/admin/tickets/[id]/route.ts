import { route } from "@/lib/server/api";
import { ApiError, fromDb } from "@/lib/server/errors";
import { ticketPatch } from "@/lib/server/review-rules";
import { uuid } from "@/lib/server/validate";

/** { status, resolution? }. Closing a ticket needs a resolution. */
export const PATCH = route({ name: "admin.tickets.update", access: "staff", limit: { max: 120, windowSeconds: 600 } }, async ({ params, body, db, requestId }) => {
  const id = uuid(params.id, "id");
  const { status, resolution } = ticketPatch(body, "");
  if ((status === "resolved" || status === "dismissed") && !resolution) throw new ApiError("invalid", "resolution: say what you found");
  const { data, error } = await db().rpc("update_review_ticket", { p_ticket_id: id, p_status: status, p_resolution: resolution ?? null, p_request_id: requestId });
  if (error) throw fromDb(error);
  return { data };
});
