// Data access for the admin console. Every function here runs as the
// signed-in user, so row-level security applies on top of the page's own gate.

import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProgrammeRecord, RecordStatus } from "@/lib/evidence";
import { getSession } from "./api";
import { ApiError, fromDb } from "./errors";
import { authorise, type Role } from "./gateway";

export type AdminGate =
  | { state: "not_configured" | "signed_out" | "forbidden" | "mfa" | "error" }
  | { state: "ok"; db: SupabaseClient; userId: string; role: Role };

/** Every admin page calls this itself: a layout isn't re-run on navigation, so it can't guard anything. */
export async function adminGate(): Promise<AdminGate> {
  try {
    const session = await getSession();
    if (!session) return { state: "not_configured" };
    if (!session.user) return { state: "signed_out" };
    authorise("staff", session.user);
    // Proves the migration has been run before any page relies on its tables.
    const { error } = await session.db.from("programme_records").select("id", { head: true, count: "exact" }).limit(1);
    if (error) throw fromDb(error.code ? error : { code: "PGRST205" });
    return { state: "ok", db: session.db, userId: session.user.id, role: session.user.role! };
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.code === "not_configured") return { state: "not_configured" };
    if (error.code === "unauthenticated") return { state: "signed_out" };
    if (error.code === "forbidden") return { state: "forbidden" };
    if (error.code === "mfa_required") return { state: "mfa" };
    return { state: "error" };
  }
}

export type RecordVersion = {
  id: string;
  programme_id: string;
  version: number;
  payload: ProgrammeRecord;
  status: RecordStatus;
  created_by: string | null;
  submitted_by: string | null;
  submitted_at: string | null;
  reviewed_at: string | null;
  created_at: string;
};

export type Ticket = {
  id: string;
  category: string;
  severity: "low" | "medium" | "high";
  entity_type: string;
  entity_id: string;
  field_name: string | null;
  summary: string;
  evidence: { url: string; finding: string }[];
  recommended_action: string | null;
  user_impact: string | null;
  origin: string;
  status: "open" | "in_progress" | "resolved" | "dismissed";
  resolution: string | null;
  created_at: string;
};

export type Review = { id: string; record_id: string; decision: string; reason: string; created_at: string };
export type AuditEvent = { id: string; actor_id: string | null; action: string; entity_type: string; entity_id: string; metadata_redacted: Record<string, unknown>; created_at: string };

const rows = <T>({ data, error }: { data: unknown; error: { code?: string; message?: string } | null }) => {
  if (error) throw fromDb(error);
  return (data ?? []) as T[];
};

const versionColumns = "id, programme_id, version, payload, status, created_by, submitted_by, submitted_at, reviewed_at, created_at";

export const currentVersions = async (db: SupabaseClient) => rows<RecordVersion>(await db.from("current_programme_records").select(versionColumns).order("programme_id").limit(1000));

export const versionsOf = async (db: SupabaseClient, programmeId: string) =>
  rows<RecordVersion>(await db.from("programme_records").select(versionColumns).eq("programme_id", programmeId).order("version", { ascending: false }).limit(20));

export const reviewsOf = async (db: SupabaseClient, recordIds: string[]) =>
  recordIds.length ? rows<Review>(await db.from("record_reviews").select("id, record_id, decision, reason, created_at").in("record_id", recordIds).order("created_at", { ascending: false })) : [];

export async function openCounts(db: SupabaseClient) {
  const count = async (table: string, statuses: string[]) => {
    const { count: n, error } = await db.from(table).select("id", { head: true, count: "exact" }).in("status", statuses);
    if (error) throw fromDb(error);
    return n ?? 0;
  };
  const [tickets, issues] = await Promise.all([count("human_review_tickets", ["open", "in_progress"]), count("data_quality_issues", ["open"])]);
  return { tickets, issues };
}

export const ticketQueue = async (db: SupabaseClient, closed: boolean) =>
  rows<Ticket>(
    await db
      .from("human_review_tickets")
      .select("*")
      .in("status", closed ? ["resolved", "dismissed"] : ["open", "in_progress"])
      .order("created_at", { ascending: !closed })
      .limit(100),
  );

export type Issue = { id: string; entity_type: string; entity_id: string; field_name: string; issue_type: string; description: string; created_at: string };
export const openIssues = async (db: SupabaseClient) =>
  rows<Issue>(await db.from("data_quality_issues").select("*").eq("status", "open").order("created_at", { ascending: false }).limit(50));

export const auditTrail = async (db: SupabaseClient) => rows<AuditEvent>(await db.from("audit_events").select("*").order("created_at", { ascending: false }).limit(100));
