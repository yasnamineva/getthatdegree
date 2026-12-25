// Email reminders (instructions §5.5, §6.6). Opt-in only: the student picks
// the days, and nothing counts as scheduled until the server answers 201.

import { isStaleItem, type DeadlineItem } from "@/lib/deadlines";

/** Offered, never preselected. Days before the date. */
export const suggestedDays = [30, 14, 7, 2];
export const MAX_DAYS_BEFORE = 180;
/** The server accepts at most this many days in one request. */
export const MAX_DAYS_PER_REQUEST = 10;

export type Reminder = {
  id: string;
  programmeId: string;
  dateId: string;
  dateValue: string;
  daysBefore: number;
  scheduledFor: string;
  status: "scheduled" | "sent" | "cancelled" | "suppressed";
};

export type ReminderErrorCode =
  | "unauthenticated"
  | "not_configured"
  | "email_not_configured"
  | "date_not_confirmed"
  | "stale_date"
  | "consent_required"
  | "invalid"
  | "rate_limited"
  | "network"
  | "unknown";

export const reminderErrors: Record<ReminderErrorCode, string> = {
  unauthenticated: "Sign in to get email reminders.",
  not_configured: "Email reminders aren't switched on on this server yet.",
  email_not_configured: "Email reminders aren't switched on on this server yet.",
  date_not_confirmed: "This date isn't confirmed, so we can't remind you about it. Check the official page.",
  stale_date: "We checked this date too long ago to rely on it. Check the official page.",
  consent_required: "We can't store reminders for your account yet. Add your date of birth in your account. If you're under 14, a parent has to approve it first.",
  invalid: "These days don't work for this date. Choose others.",
  rate_limited: "Too many requests. Wait a minute and try again.",
  network: "We couldn't reach the server. Nothing was scheduled. Try again.",
  unknown: "Something went wrong and we can't confirm that anything was scheduled. Try again.",
};

/** Reminders can't work here at all; offer the calendar file instead. */
export const isUnavailable = (code: ReminderErrorCode) => code === "unauthenticated" || code === "not_configured" || code === "email_not_configured";

export type ReminderResult<D> = { ok: true; data: D } | { ok: false; code: ReminderErrorCode };

async function call<D>(expected: number, request: () => Promise<Response>): Promise<ReminderResult<D>> {
  try {
    const response = await request();
    const body = (await response.json().catch(() => null)) as { data?: D; error?: { code?: string } } | null;
    if (response.status === expected && (expected === 200 || Array.isArray(body?.data))) return { ok: true, data: body?.data as D };
    const code = body?.error?.code;
    return { ok: false, code: code && code in reminderErrors ? (code as ReminderErrorCode) : response.status === 401 ? "unauthenticated" : "unknown" };
  } catch {
    return { ok: false, code: "network" };
  }
}

export async function listReminders(fetcher: typeof fetch = fetch): Promise<ReminderResult<Reminder[]>> {
  const result = await call<Reminder[] | undefined>(200, () => fetcher("/api/v1/me/reminders", { cache: "no-store" }));
  if (!result.ok) return result;
  return Array.isArray(result.data) ? { ok: true, data: result.data } : { ok: false, code: "unknown" };
}

/** Reuse `key` when retrying the same request, so a lost answer can't schedule twice. */
export const createReminders = (input: { programmeId: string; dateId: string; daysBefore: number[] }, key: string, fetcher: typeof fetch = fetch) =>
  call<Reminder[]>(201, () =>
    fetcher("/api/v1/me/reminders", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": key }, body: JSON.stringify(input) }),
  );

export const cancelReminder = (id: string, fetcher: typeof fetch = fetch) =>
  call<unknown>(200, () => fetcher(`/api/v1/reminders/${encodeURIComponent(id)}`, { method: "DELETE" }));

/** Adds or replaces by id. */
export const mergeReminders = (list: Reminder[], changed: Reminder[]) => [...list.filter((r) => !changed.some((c) => c.id === r.id)), ...changed];

/** Why a date can't have a reminder today; null when it can. */
export function reminderBlock(d: DeadlineItem, today: string): "passed" | "stale" | "no_intake" | null {
  if (d.date <= today) return "passed";
  if (isStaleItem(d, today)) return "stale";
  return /\d{4}/.test(d.intake) ? null : "no_intake";
}

export function reminderDay(date: string, daysBefore: number) {
  return new Date(Date.parse(`${date}T00:00:00Z`) - daysBefore * 86_400_000).toISOString().slice(0, 10);
}

/** Whole days whose reminder would still be in the future. */
export function isUsefulDay(date: string, daysBefore: number, today: string) {
  return Number.isInteger(daysBefore) && daysBefore >= 1 && daysBefore <= MAX_DAYS_BEFORE && reminderDay(date, daysBefore) > today;
}
