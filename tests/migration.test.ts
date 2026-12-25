// Static checks on the SQL. They catch a forgotten policy; they don't replace
// running the migration against a database.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sql = readFileSync(new URL("../supabase/migrations/20261223120000_admissions_data.sql", import.meta.url), "utf8").replace(/--[^\n]*/g, "");
const tables = [...sql.matchAll(/create table public\.(\w+)/g)].map((m) => m[1]);
const functions = [...sql.matchAll(/create (?:or replace )?function public\.(\w+)[\s\S]*?as \$\$/g)].map((m) => ({ name: m[1], head: m[0] }));
const policies = [...sql.matchAll(/create policy "([^"]+)" on public\.(\w+)([\s\S]*?);/g)].map((m) => ({ name: m[1], table: m[2], rule: m[3] }));

describe("admissions data migration", () => {
  it("creates the expected tables", () => {
    expect(tables.sort()).toEqual(
      ["audit_events", "data_quality_issues", "human_review_tickets", "idempotency_keys", "programme_records", "rate_limits", "record_reviews", "reminders", "source_evidence", "sources"].sort(),
    );
  });

  it("turns on row-level security and removes default grants for every table", () => {
    const revoked = sql.match(/revoke all on ([\s\S]*?) from public, anon, authenticated;/)![1];
    for (const t of tables) {
      expect(sql, t).toContain(`alter table public.${t} enable row level security;`);
      expect(revoked, t).toContain(`public.${t}`);
    }
  });

  it("gives signed-out visitors nothing", () => {
    expect(sql).not.toMatch(/grant [^;]* to [^;]*\banon\b/);
    expect(policies.every((p) => / to authenticated /.test(p.rule))).toBe(true);
  });

  it("asks for a staff role and MFA everywhere except your own reminders", () => {
    for (const p of policies.filter((x) => x.table !== "reminders")) {
      expect(p.rule, p.name).toMatch(/is_data_staff\(\)|is_admin\(\)/);
      expect(p.rule, p.name).toContain("has_mfa()");
    }
    for (const p of policies.filter((x) => x.table === "reminders")) expect(p.rule).toContain("auth.uid()) = user_id");
  });

  it("adds no policy on student data", () => {
    expect(policies.filter((p) => !tables.includes(p.table))).toEqual([]);
  });

  it("pins an empty search_path on every function and closes them to the public", () => {
    const revoked = [...sql.matchAll(/revoke execute on function([\s\S]*?)from public, anon, authenticated;/g)].map((m) => m[1]).join();
    for (const f of functions) {
      expect(f.head, f.name).toContain("set search_path = ''");
      if (!["keep_profile_role", "handle_new_user"].includes(f.name)) expect(revoked, f.name).toContain(`public.${f.name}(`);
    }
  });

  it("keeps the audit trail append-only", () => {
    expect(sql).toMatch(/before update or delete on public\.audit_events/);
    expect(sql).toMatch(/before truncate on public\.audit_events/);
    expect(sql).not.toMatch(/grant [^;]*(update|delete)[^;]* on public\.audit_events/);
  });

  it("deletes reminders with the account and allows each one once", () => {
    const reminders = sql.match(/create table public\.reminders \(([\s\S]*?)\n\);/)![1];
    expect(reminders).toMatch(/user_id uuid not null references auth\.users \(id\) on delete cascade/);
    expect(reminders).toContain("unique (user_id, programme_id, date_id, date_value, days_before)");
  });

  it("maps sign-up metadata to student or parent only", () => {
    const signup = sql.match(/function public\.handle_new_user[\s\S]*?\$\$;/)![0];
    expect(signup).toContain("= 'parent' then 'parent' else 'student' end");
  });
});
