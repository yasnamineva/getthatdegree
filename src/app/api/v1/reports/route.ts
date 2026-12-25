import { route } from "@/lib/server/api";
import { fromDb } from "@/lib/server/errors";
import { reportInput, reportTicket } from "@/lib/server/reports";

/** Anyone can report wrong data. Creates a ticket for a person to look at. */
export const POST = route({ name: "reports.create", access: "public", limit: { max: 5, windowSeconds: 3600 }, idempotent: true }, async ({ body, service }) => {
  const ticket = reportTicket(reportInput(body, ""));
  const { data, error } = await service().from("human_review_tickets").insert(ticket).select("id").single();
  if (error) throw fromDb(error);
  return { data: { ticketId: data.id }, status: 201 };
});
