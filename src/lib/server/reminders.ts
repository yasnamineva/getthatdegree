// Reminder rules shared by the API and the daily job. A reminder is only
// created or sent while an official page confirms the date and our check of
// that page is recent (instructions §5.5, §6.6).

import type { SupabaseClient } from "@supabase/supabase-js";
import { effectiveDateStatus, isStaleDate, type DateRecord, type Evidence, type ProgrammeRecord } from "@/lib/evidence";
import { ApiError, fromDb } from "./errors";
import { list, num, obj, slug, type Infer } from "./validate";

export type ReminderStatus = "scheduled" | "sent" | "cancelled" | "suppressed";

export type Reminder = {
  id: string;
  programmeId: string;
  dateId: string;
  dateValue: string;
  daysBefore: number;
  scheduledFor: string;
  status: ReminderStatus;
};

export type ReminderRow = {
  id: string;
  user_id: string;
  programme_id: string;
  date_id: string;
  date_value: string;
  days_before: number;
  scheduled_for: string;
  status: ReminderStatus;
  attempted_at: string | null;
  locked_until: string | null;
};

export const toReminder = (r: ReminderRow): Reminder => ({
  id: r.id,
  programmeId: r.programme_id,
  dateId: r.date_id,
  dateValue: r.date_value,
  daysBefore: r.days_before,
  scheduledFor: r.scheduled_for,
  status: r.status,
});

export type UnusableReason = "missing" | "withdrawn" | "unconfirmed" | "conflict" | "expired" | "changed" | "stale";
export type DateCheck =
  | { ok: true; date: DateRecord & { date: string }; source: Evidence }
  | { ok: false; reason: UnusableReason };

const inactive = new Set<ProgrammeRecord["status"]>(["withdrawn", "archived", "stale"]);

/** Can we rely on this date today? `expected` is the value the student asked to be reminded of. */
export function checkDate(record: ProgrammeRecord | undefined, dateId: string, today: string, expected?: string): DateCheck {
  const no = (reason: UnusableReason): DateCheck => ({ ok: false, reason });
  if (!record) return no("missing");
  if (inactive.has(record.status) || record.activeForIntake === false) return no("withdrawn");
  const date = record.dates.find((d) => d.id === dateId);
  if (!date) return no("missing");
  if (date.conflict) return no("conflict");
  // A date for another year says nothing about the intake the student is applying for.
  if (!date.date || date.academicYear !== record.academicYear) return no("unconfirmed");
  if (expected && date.date !== expected) return no("changed");
  const status = effectiveDateStatus(date, today);
  if (status === "expired") return no("expired");
  const source = date.evidence.find((e) => e.tier <= 2);
  if (status !== "confirmed" || !source) return no("unconfirmed");
  if (isStaleDate(source.checkedAt, today)) return no("stale");
  return { ok: true, date: { ...date, date: date.date }, source };
}

export const reminderInput = obj({ programmeId: slug, dateId: slug, daysBefore: list(num({ min: 1, max: 180, int: true }), { min: 1, max: 10 }) });

export const minusDays = (iso: string, days: number) => new Date(Date.parse(`${iso}T00:00:00Z`) - days * 86_400_000).toISOString().slice(0, 10);

/**
 * Schedules through the database as the signed-in user. The database allows
 * one reminder per user, date and number of days, so repeating this is safe.
 */
export async function scheduleReminders(
  input: Infer<typeof reminderInput>,
  { record, today, emailReady, db }: { record: ProgrammeRecord | undefined; today: string; emailReady: boolean; db: Pick<SupabaseClient, "rpc"> },
): Promise<Reminder[]> {
  if (!emailReady) throw new ApiError("email_not_configured");
  const check = checkDate(record, input.dateId, today);
  if (!check.ok) {
    if (check.reason === "stale") throw new ApiError("stale_date");
    throw new ApiError("date_not_confirmed", check.reason === "expired" ? "This date has passed." : undefined);
  }
  const { date } = check.date;
  const days = [...new Set(input.daysBefore)].filter((n) => minusDays(date, n) > today);
  if (!days.length) throw new ApiError("invalid", "Those reminder days have already passed. Choose fewer days before the date.");
  const { data, error } = await db.rpc("schedule_reminders", { p_programme_id: input.programmeId, p_date_id: input.dateId, p_date_value: date, p_days: days });
  if (error) throw fromDb(error);
  return (data as ReminderRow[]).map(toReminder);
}

/** Never accept a reminder we have no way of sending. */
export const emailReady = () => Boolean(process.env.RESEND_API_KEY && process.env.DIGEST_FROM && process.env.CRON_SECRET && process.env.SUPABASE_SECRET_KEY);
