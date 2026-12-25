// The daily reminder run, apart from the network so it can be tested.
//
// No double sends: a reminder is locked before it is sent, every email carries
// the reminder's id as the provider's idempotency key, and it is marked sent
// only after the provider confirms. If an attempt ended without an answer, it
// is retried only while the provider still remembers that key; after that we
// give up rather than risk a second email.

import type { DateRecord, Evidence, ProgrammeRecord } from "@/lib/evidence";
import { checkDate, type ReminderRow, type UnusableReason } from "./reminders";

/** Resend keeps idempotency keys for 24 hours; stay an hour inside that. */
export const RETRY_WINDOW_MS = 23 * 3_600_000;
export const LOCK_MS = 10 * 60_000;

export type Recipient = { email: string; locale: "bg" | "en" };

export type SuppressReason = UnusableReason | "no_recipient" | "delivery_unknown";

export type ReminderStore = {
  due(today: string): Promise<ReminderRow[]>;
  /** Null when the account has no address or may no longer store data (parental consent withdrawn). */
  recipient(userId: string): Promise<Recipient | null>;
  /** Atomically locks a reminder that is still scheduled and unlocked. False when another run has it. */
  claim(row: ReminderRow, now: Date): Promise<boolean>;
  markSent(id: string, providerRef: string | null, now: Date): Promise<void>;
  /** The provider definitely refused it, so a later run may try afresh. */
  release(id: string): Promise<void>;
  suppress(id: string, reason: SuppressReason): Promise<void>;
  openIssue(issue: { entityType: "programme" | "reminder"; entityId: string; field: string; type: string; description: string }): Promise<void>;
};

export type ReminderEmail = { to: string; idempotencyKey: string; subject: string; html: string };
/** `unknown`: no clear answer, so the email may or may not have gone out. */
export type SendResult = { result: "sent"; ref: string | null } | { result: "refused" } | { result: "unknown" };

export type JobDeps = {
  store: ReminderStore;
  record(programmeId: string): ProgrammeRecord | undefined;
  render(input: { row: ReminderRow; record: ProgrammeRecord; date: DateRecord & { date: string }; source: Evidence; locale: "bg" | "en"; today: string }): { subject: string; html: string };
  send(email: ReminderEmail): Promise<SendResult>;
  now(): Date;
  dry: boolean;
  /** Stop starting new work after this long. */
  budgetMs?: number;
};

const why: Record<UnusableReason, string> = {
  missing: "The date or its record is gone.",
  withdrawn: "The record is withdrawn or no longer current.",
  unconfirmed: "The date is no longer confirmed for this intake.",
  conflict: "Official pages disagree about the date.",
  expired: "The date had passed before the reminder could go out.",
  changed: "The date changed after the reminder was set.",
  stale: "The date hasn't been checked recently enough.",
};

export async function runReminders({ store, record, render, send, now, dry, budgetMs = 240_000 }: JobDeps) {
  const started = now().getTime();
  const today = now().toISOString().slice(0, 10);
  const out = { due: 0, sent: 0, suppressed: 0, failed: 0, skipped: 0, remaining: 0, preview: null as string | null };
  const rows = await store.due(today);
  out.due = rows.length;

  for (const [i, row] of rows.entries()) {
    if (now().getTime() - started > budgetMs) {
      out.remaining = rows.length - i;
      break;
    }
    try {
      const programme = record(row.programme_id);
      const check = checkDate(programme, row.date_id, today, row.date_value);
      if (!check.ok) {
        out.suppressed++;
        if (dry) continue;
        await store.suppress(row.id, check.reason);
        await store.openIssue({
          entityType: "programme",
          entityId: row.programme_id,
          field: `dates.${row.date_id}`,
          type: `reminder_${check.reason}`,
          description: `Reminders for ${row.date_value} were held back. ${why[check.reason]}`,
        });
        continue;
      }
      if (row.attempted_at && now().getTime() - Date.parse(row.attempted_at) > RETRY_WINDOW_MS) {
        out.suppressed++;
        if (dry) continue;
        await store.suppress(row.id, "delivery_unknown");
        await store.openIssue({ entityType: "reminder", entityId: row.id, field: "delivery", type: "delivery_unknown", description: "The email provider never confirmed this reminder, so it wasn't sent again." });
        continue;
      }
      const recipient = await store.recipient(row.user_id);
      if (!recipient) {
        out.suppressed++;
        if (!dry) await store.suppress(row.id, "no_recipient");
        continue;
      }
      const email = render({ row, record: programme!, date: check.date, source: check.source, locale: recipient.locale, today });
      if (dry) {
        out.preview ??= email.html;
        out.sent++;
        continue;
      }
      if (!(await store.claim(row, now()))) {
        out.skipped++;
        continue;
      }
      const outcome = await send({ to: recipient.email, idempotencyKey: `reminder-${row.id}-${row.date_value}`, ...email });
      if (outcome.result === "sent") {
        // Counted first: if saving fails, the next run repeats the same key and the provider drops it.
        out.sent++;
        await store.markSent(row.id, outcome.ref, now());
      } else {
        out.failed++;
        if (outcome.result === "refused") await store.release(row.id);
      }
    } catch {
      // One bad row must not stop everyone else's reminders; it stays scheduled.
      out.failed++;
    }
  }
  return out;
}
