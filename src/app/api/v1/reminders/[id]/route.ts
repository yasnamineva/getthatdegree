import { route } from "@/lib/server/api";
import { ApiError, fromDb } from "@/lib/server/errors";
import { toReminder, type ReminderRow } from "@/lib/server/reminders";
import { uuid } from "@/lib/server/validate";

/** Cancels a scheduled or paused reminder. Repeating it returns the reminder as it now stands. */
export const DELETE = route({ name: "reminders.cancel", access: "user", limit: { max: 60, windowSeconds: 600 } }, async ({ params, db }) => {
  const id = uuid(params.id, "id");
  const { error } = await db().from("reminders").update({ status: "cancelled" }).eq("id", id).in("status", ["scheduled", "suppressed"]);
  if (error) throw fromDb(error);
  const { data, error: readError } = await db().from("reminders").select("*").eq("id", id).maybeSingle();
  if (readError) throw fromDb(readError);
  if (!data) throw new ApiError("not_found");
  return { data: toReminder(data as ReminderRow) };
});
