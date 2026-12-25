import { getRecord } from "@/lib/records";
import { route } from "@/lib/server/api";
import { fromDb } from "@/lib/server/errors";
import { emailReady, reminderInput, scheduleReminders, toReminder, type ReminderRow } from "@/lib/server/reminders";
import { nextCursor, pageParams } from "@/lib/server/validate";

/** The signed-in user's reminders, soonest first. Row-level security limits them to their own. */
export const GET = route({ name: "me.reminders.list", access: "user", limit: { max: 60, windowSeconds: 60 } }, async ({ url, db }) => {
  const page = pageParams(url.searchParams, { fallback: 100 });
  const { data, error, count } = await db()
    .from("reminders")
    .select("*", { count: "exact" })
    .order("scheduled_for")
    .order("id")
    .range(page.offset, page.offset + page.limit - 1);
  if (error) throw fromDb(error);
  const total = count ?? data.length;
  return { data: (data as ReminderRow[]).map(toReminder), page: { limit: page.limit, nextCursor: nextCursor(page, total), total } };
});

/** { programmeId, dateId, daysBefore } -> the reminders that were really scheduled. */
export const POST = route(
  { name: "me.reminders.create", access: "user", limit: { max: 30, windowSeconds: 600 }, idempotent: true },
  async ({ body, db, today }) => {
    const input = reminderInput(body, "");
    const data = await scheduleReminders(input, { record: getRecord(input.programmeId), today, emailReady: emailReady(), db: db() });
    return { data, status: 201 };
  },
);
