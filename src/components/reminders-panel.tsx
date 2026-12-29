"use client";

import { uniName } from "@/lib/university-name";
import { NumberInput } from "@/components/fields";
import { programmeName } from "@/lib/programme-name";
import { useEffect, useRef, useState } from "react";
import Link from "@/components/link";
import { Chip } from "@/components/form";
import { Icon } from "@/components/icons";
import { useLocale, useT } from "@/i18n/client";
import { useAuth } from "@/lib/auth";
import { deadlineKindLabels, deadlinesFor, toIcs, type DeadlineItem } from "@/lib/deadlines";
import { formatDate } from "@/lib/format";
import {
  cancelReminder,
  createReminders,
  isUnavailable,
  isUsefulDay,
  listReminders,
  MAX_DAYS_BEFORE,
  MAX_DAYS_PER_REQUEST,
  mergeReminders,
  reminderBlock,
  reminderDay,
  reminderErrors,
  suggestedDays,
  type Reminder,
  type ReminderErrorCode,
} from "@/lib/reminders";
import { useToday } from "@/lib/use-today";
import type { T } from "@/i18n/translate";

export function downloadCalendar(items: DeadlineItem[], today: string, t: T) {
  const url = URL.createObjectURL(new Blob([toIcs(items, today, t)], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "admissions-dates.ics";
  a.click();
  URL.revokeObjectURL(url);
}

/** Opt-in email reminders for confirmed dates. Nothing is on until the student turns it on and the server confirms. */
export function RemindersPanel({ programmeIds }: { programmeIds: string[] }) {
  const t = useT();
  const auth = useAuth();
  const today = useToday();
  const [reminders, setReminders] = useState<Reminder[] | null>(null);
  const [error, setError] = useState<ReminderErrorCode | null>(null);
  const [attempt, setAttempt] = useState(0);
  const userId = auth.user?.id;

  useEffect(() => {
    if (!auth.ready || !userId) return;
    let current = true;
    listReminders().then((result) => {
      if (!current) return;
      setError(result.ok ? null : result.code);
      if (result.ok) setReminders(result.data);
    });
    return () => {
      current = false;
    };
  }, [auth.ready, userId, attempt]);

  if (!today) return null;
  const upcoming = deadlinesFor(programmeIds).filter((d) => d.date > today);
  const unavailable: ReminderErrorCode | null = !auth.configured ? "not_configured" : auth.ready && !userId ? "unauthenticated" : error && isUnavailable(error) ? error : null;

  return (
    <section aria-labelledby="reminders-title" className="rounded-[18px] border border-line bg-background p-6">
      <h2 id="reminders-title" className="flex items-center gap-2 font-serif text-2xl font-bold">
        <Icon name="clock" className="h-6 w-6 text-primary" /> {t("Email reminders")}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-[1.6] text-muted">
        {t("Off until you turn them on. Pick the days for each date; you can cancel any time. We only remind you about confirmed dates we checked in the last month.")}
      </p>

      {upcoming.length === 0 ? (
        <p className="mt-5 rounded-[18px] border border-dashed border-control px-4 py-4 text-sm text-muted">
          {t("No confirmed upcoming dates yet, so there is nothing to remind you about. Check the official pages for the dates still to confirm.")}
        </p>
      ) : unavailable ? (
        <div className="mt-5 rounded-[18px] bg-sand p-5 text-sm">
          <p className="font-semibold">{t(reminderErrors[unavailable])}</p>
          <p className="mt-1 text-foreground/80">{t("You can add the confirmed dates to your own calendar and set alerts there.")}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => downloadCalendar(upcoming, today, t)}
              className="rounded-full bg-primary px-4 py-2 font-semibold text-white hover:bg-primary-hover"
            >
              {t("Download calendar file (.ics)")}
            </button>
            {unavailable === "unauthenticated" && (
              <Link href="/login" className="rounded-full border border-primary px-4 py-2 font-semibold text-primary hover:bg-primary hover:text-white">
                {t("Sign in")}
              </Link>
            )}
          </div>
        </div>
      ) : error === "consent_required" ? (
        <div role="alert" className="mt-5 rounded-[18px] bg-sand p-5 text-sm">
          <p className="font-semibold">{t(reminderErrors.consent_required)}</p>
          <Link href="/account" className="mt-3 inline-block font-semibold text-primary underline underline-offset-2">
            {t("Open my account")}
          </Link>
        </div>
      ) : error ? (
        <div role="alert" className="mt-5 rounded-[18px] border border-magenta p-5 text-sm">
          <p>{t("We couldn't load your reminders.")}</p>
          <button type="button" onClick={() => setAttempt((n) => n + 1)} className="mt-3 font-semibold text-primary underline underline-offset-2">
            {t("Try again")}
          </button>
        </div>
      ) : reminders === null ? (
        <div role="status" className="mt-5 h-24 animate-pulse rounded-[18px] bg-sand">
          <span className="sr-only">{t("Loading your reminders…")}</span>
        </div>
      ) : (
        <ul className="mt-5 space-y-4">
          {upcoming.map((d) => (
            <DateReminders
              key={`${d.programme.id}:${d.id}`}
              item={d}
              today={today}
              reminders={reminders.filter((r) => r.programmeId === d.programme.id && r.dateId === d.id)}
              onChange={(changed) => setReminders((list) => mergeReminders(list ?? [], changed))}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

const blockText = {
  passed: "This date is too close for a reminder.",
  stale: "We checked this date more than a month ago, so reminders are paused. Check the official page.",
  no_intake: "The source doesn't name the intake year, so we can't remind you about it.",
};

function DateReminders({ item, today, reminders, onChange }: { item: DeadlineItem; today: string; reminders: Reminder[]; onChange: (r: Reminder[]) => void }) {
  const t = useT();
  const locale = useLocale();
  const [days, setDays] = useState<number[]>([]);
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ error: boolean; text: string; account?: boolean } | null>(null);
  // Same choice, same key: a retry after a lost answer must not schedule twice.
  const request = useRef<{ choice: string; key: string } | null>(null);

  const active = reminders.filter((r) => r.status !== "cancelled").sort((a, b) => b.daysBefore - a.daysBefore);
  const taken = new Set(active.filter((r) => r.dateValue === item.date).map((r) => r.daysBefore));
  const block = reminderBlock(item, today);
  const options = [...new Set([...suggestedDays, ...days])].filter((n) => !taken.has(n) && isUsefulDay(item.date, n, today)).sort((a, b) => b - a);
  const customDays = Number(custom);
  const full = days.length >= MAX_DAYS_PER_REQUEST;
  const customOk = !full && custom !== "" && isUsefulDay(item.date, customDays, today) && !taken.has(customDays);

  async function schedule() {
    const choice = [...days].sort((a, b) => b - a).join(",");
    if (request.current?.choice !== choice) request.current = { choice, key: crypto.randomUUID() };
    setBusy(true);
    setMessage(null);
    const result = await createReminders({ programmeId: item.programme.id, dateId: item.id, daysBefore: days }, request.current.key);
    setBusy(false);
    if (!result.ok) return setMessage({ error: true, text: t(reminderErrors[result.code]), account: result.code === "consent_required" });
    request.current = null;
    setDays([]);
    onChange(result.data);
    setMessage({ error: false, text: t("Scheduled. You'll get an email on the days listed.") });
  }

  async function cancel(r: Reminder) {
    setBusy(true);
    setMessage(null);
    const result = await cancelReminder(r.id);
    setBusy(false);
    if (!result.ok) return setMessage({ error: true, text: t("We couldn't cancel this reminder. It is still on. Try again.") });
    onChange([{ ...r, status: "cancelled" }]);
    setMessage({ error: false, text: t("Reminder cancelled.") });
  }

  const statusText: Record<Reminder["status"], string> = { scheduled: t("Scheduled"), sent: t("Sent"), cancelled: t("Cancelled"), suppressed: t("Paused: the date needs checking again") };

  return (
    <li className="rounded-[12px] border border-line p-4 sm:p-5">
      <p className="font-semibold">{t(item.label)}</p>
      <p className="text-sm text-muted">
        {programmeName(item.programme, t)} · {uniName(item.universityName, t)}
      </p>
      <p className="mt-1 text-sm">
        {t(deadlineKindLabels[item.kind])}: <strong>{formatDate(item.date, locale)}</strong> · {item.intake}
      </p>

      {active.length > 0 && (
        <ul className="mt-4 space-y-2">
          {active.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] bg-sand px-3 py-2 text-sm">
              <span>
                <strong>{statusText[r.status]}</strong> · {formatDate(r.scheduledFor.slice(0, 10), locale)} ({r.daysBefore === 1 ? t("1 day before") : t("{n} days before", { n: r.daysBefore })})
              </span>
              {(r.status === "scheduled" || r.status === "suppressed") && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => cancel(r)}
                  aria-label={t("Cancel the reminder {n} days before", { n: r.daysBefore })}
                  className="font-semibold text-primary underline underline-offset-2 disabled:opacity-40"
                >
                  {t("Cancel")}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {block ? (
        <p className="mt-3 text-sm text-muted">
          {t(blockText[block])}{" "}
          <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="prose-link">
            {t("Official page")}
          </a>
        </p>
      ) : (
        <>
          <fieldset className="mt-4">
            <legend className="text-sm font-semibold">{t("Email me")}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {options.map((n) => (
                <Chip key={n} selected={days.includes(n)} onClick={() => setDays((d) => (d.includes(n) ? d.filter((x) => x !== n) : d.length < MAX_DAYS_PER_REQUEST ? [...d, n] : d))}>
                  <span title={formatDate(reminderDay(item.date, n), locale)}>{n === 1 ? t("1 day before") : t("{n} days before", { n })}</span>
                </Chip>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-end gap-2">
              <label className="text-sm">
                <span className="mb-1 block text-muted">{t("Other number of days")}</span>
                <NumberInput
                  limit={{ min: 1, max: MAX_DAYS_BEFORE, decimals: 0 }}
                  value={custom === "" ? undefined : Number(custom)}
                  onChange={(n) => setCustom(n?.toString() ?? "")}
                  className="h-10 w-28 rounded-[12px] border border-control bg-background px-3 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <button
                type="button"
                disabled={!customOk}
                onClick={() => {
                  setDays((d) => [...new Set([...d, customDays])]);
                  setCustom("");
                }}
                className="h-10 rounded-[12px] border border-primary px-4 text-sm font-semibold text-primary hover:bg-primary hover:text-white disabled:opacity-40"
              >
                {t("Add")}
              </button>
            </div>
          </fieldset>
          <button
            type="button"
            disabled={days.length === 0 || busy}
            onClick={schedule}
            className="mt-4 rounded-[12px] bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
          >
            {busy ? t("Working…") : days.length === 0 ? t("Choose at least one day") : t("Turn on these reminders")}
          </button>
        </>
      )}
      <p role={message?.error ? "alert" : "status"} className={`text-sm font-semibold ${message ? "mt-3" : ""} ${message?.error ? "text-magenta" : "text-primary"}`}>
        {message?.text}
        {message?.account && (
          <>
            {" "}
            <Link href="/account" className="text-primary underline underline-offset-2">
              {t("Open my account")}
            </Link>
          </>
        )}
      </p>
    </li>
  );
}
