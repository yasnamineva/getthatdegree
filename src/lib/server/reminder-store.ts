// ReminderStore on Supabase, using the secret key. Only the cron route uses it.

import type { SupabaseClient } from "@supabase/supabase-js";
import { fromDb } from "./errors";
import { LOCK_MS, type ReminderStore } from "./reminder-job";
import type { ReminderRow } from "./reminders";

export function dbReminderStore(db: SupabaseClient): ReminderStore {
  const set = async (id: string, values: Record<string, unknown>) => {
    const { error } = await db.from("reminders").update(values).eq("id", id);
    if (error) throw fromDb(error);
  };
  return {
    async due(today) {
      const { data, error } = await db
        .from("reminders")
        .select("id, user_id, programme_id, date_id, date_value, days_before, scheduled_for, status, attempted_at, locked_until")
        .eq("status", "scheduled")
        .lte("scheduled_for", today)
        .order("date_value")
        .limit(1000);
      if (error) throw fromDb(error);
      return data as ReminderRow[];
    },
    async recipient(userId) {
      const [{ data: user, error }, { data: allowed, error: consentError }, { data: profile }] = await Promise.all([
        db.auth.admin.getUserById(userId),
        db.rpc("can_store_data", { uid: userId }),
        db.from("profiles").select("locale").eq("id", userId).maybeSingle(),
      ]);
      // Don't mistake an outage for "no address": that would cancel the reminder for good.
      if (consentError || (error && error.status !== 404)) throw new Error("recipient lookup failed");
      const email = user?.user?.email;
      return email && allowed === true ? { email, locale: profile?.locale === "en" ? "en" : "bg" } : null;
    },
    async claim(row, now) {
      const { data, error } = await db
        .from("reminders")
        .update({ locked_until: new Date(now.getTime() + LOCK_MS).toISOString(), attempted_at: row.attempted_at ?? now.toISOString() })
        .eq("id", row.id)
        .eq("status", "scheduled")
        .or(`locked_until.is.null,locked_until.lt.${now.toISOString()}`)
        .select("id");
      if (error) throw fromDb(error);
      return data.length === 1;
    },
    markSent: (id, providerRef, now) => set(id, { status: "sent", sent_at: now.toISOString(), provider_reference: providerRef, locked_until: null }),
    release: (id) => set(id, { attempted_at: null, locked_until: null }),
    suppress: async (id, reason) => {
      // Not if the student cancelled it meanwhile.
      const { error } = await db.from("reminders").update({ status: "suppressed", suppressed_reason: reason }).eq("id", id).eq("status", "scheduled");
      if (error) throw fromDb(error);
    },
    async openIssue({ entityType, entityId, field, type, description }) {
      const { error } = await db
        .from("data_quality_issues")
        .insert({ entity_type: entityType, entity_id: entityId, field_name: field, issue_type: type, severity: "warning", description });
      // Already open: a unique index keeps one issue per problem.
      if (error && error.code !== "23505") throw fromDb(error);
    },
  };
}
