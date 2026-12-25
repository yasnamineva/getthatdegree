// Static checks on the SQL. tests/outcomes.sql runs it on a local Postgres.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sql = readFileSync(new URL("../supabase/migrations/20261224120000_outcomes.sql", import.meta.url), "utf8").replace(/--[^\n]*/g, "");
const tables = [...sql.matchAll(/create table public\.(\w+)/g)].map((m) => m[1]);
const functions = [...sql.matchAll(/create (?:or replace )?function public\.(\w+)[\s\S]*?as \$\$/g)].map((m) => ({ name: m[1], head: m[0] }));
const policies = [...sql.matchAll(/create policy "([^"]+)" on public\.(\w+)([\s\S]*?);/g)].map((m) => ({ name: m[1], table: m[2], rule: m[3] }));
const body = (name: string) => sql.match(new RegExp(`function public\\.${name}\\b[\\s\\S]*?\\$\\$;`))![0];
const table = (name: string) => sql.match(new RegExp(`create table public\\.${name} \\(([\\s\\S]*?)\\n\\);`))![1];

describe("outcomes migration", () => {
  it("creates the expected tables, closed to everyone by default", () => {
    expect(tables).toEqual(["shared_outcomes", "outcome_releases", "outcome_figures"]);
    const revoked = sql.match(/revoke all on ([\s\S]*?) from public, anon, authenticated, service_role;/)![1];
    for (const t of tables) {
      expect(sql, t).toContain(`alter table public.${t} enable row level security;`);
      expect(revoked, t).toContain(`public.${t}`);
    }
  });

  it("opens only a student's own rows, for reading and deleting", () => {
    const grants = [...sql.matchAll(/grant ([^;]*) on public\.(\w+) to ([^;]*);/g)].map((m) => m.slice(1, 4).join("|"));
    expect(grants).toEqual(["select, delete|shared_outcomes|authenticated"]);
    expect(policies).toHaveLength(2);
    for (const p of policies) {
      expect(p.table).toBe("shared_outcomes");
      expect(p.rule).toMatch(/for (select|delete) to authenticated using \(\(select auth\.uid\(\)\) = user_id\)/);
    }
  });

  it("holds nothing that names a person, and goes with the account", () => {
    const columns = [...table("shared_outcomes").matchAll(/^ {2}(\w+) (?:uuid|text|int|date|timestamptz)/gm)].map((m) => m[1]);
    expect(columns).toEqual(["user_id", "programme_id", "intake_year", "decision", "decided_month", "grade_band", "diploma_type", "score", "consent_version", "consented_at"]);
    expect(table("shared_outcomes")).toContain("references auth.users (id) on delete cascade");
    expect(table("outcome_figures")).not.toContain("user_id");
  });

  it("pins an empty search_path on every function and closes them to the public", () => {
    const revoked = sql.match(/revoke execute on function([\s\S]*?)from public, anon, authenticated, service_role;/)![1];
    for (const f of functions) {
      expect(f.head, f.name).toContain("security definer set search_path = ''");
      expect(revoked, f.name).toContain(`public.${f.name}(`);
    }
    const granted = [...sql.matchAll(/grant execute on function public\.(\w+)\([^)]*\) to (\w+);/g)].map((m) => `${m[1]} ${m[2]}`);
    expect(granted).toEqual(["share_outcomes authenticated", "programme_outcomes service_role"]);
  });

  it("checks the account and parental consent before saving, and again before counting", () => {
    expect(body("share_outcomes")).toContain("if not public.can_store_data(uid) then raise exception 'consent_required'");
    expect(body("release_outcome_figures")).toContain("public.can_store_data(s.user_id)");
    expect(sql).toContain("after update or delete on public.parental_consents");
  });

  it("releases a year once, after it ends, only with two groups of at least 10, rounded", () => {
    const release = body("release_outcome_figures");
    expect(release).toContain("current_date < make_date(p_intake_year + 1, 1, 1)");
    expect(release).toContain("where c.offers >= 10 and c.not_admitted >= 10");
    expect(release).toContain("c.offers / 5 * 5, c.not_admitted / 5 * 5");
    expect(release).not.toContain("on conflict");
    expect(table("outcome_releases")).toContain("intake_year int primary key");
    expect(table("outcome_figures")).toMatch(/offers >= 10[\s\S]*not_admitted >= 10/);
  });

  it("answers from released figures only, never from raw rows", () => {
    expect(body("programme_outcomes")).toContain("from public.outcome_figures");
    expect(body("programme_outcomes")).not.toContain("shared_outcomes");
  });
});
