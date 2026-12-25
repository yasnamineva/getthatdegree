import { describe, expect, it, vi } from "vitest";
import { records } from "@/lib/records";
import { reminderEmail, resendSender } from "@/lib/server/reminder-email";
import { runReminders, RETRY_WINDOW_MS, type JobDeps, type ReminderStore, type SendResult } from "@/lib/server/reminder-job";
import type { ReminderRow } from "@/lib/server/reminders";
import { date, evidence, record } from "./fixtures";

const NOW = new Date("2026-12-23T06:00:00Z");

const row = (over: Partial<ReminderRow> = {}): ReminderRow => ({
  id: "r1",
  user_id: "u1",
  programme_id: "uva-psychology",
  date_id: "application-close",
  date_value: "2027-05-01",
  days_before: 129,
  scheduled_for: "2026-12-23",
  status: "scheduled",
  attempted_at: null,
  locked_until: null,
  ...over,
});

/** Behaves like the reminders table; `inbox` behaves like Resend, which drops a repeated key. */
function world(rows: ReminderRow[], answers: SendResult[] = []) {
  let now = NOW;
  const inbox = new Map<string, string>();
  const issues: string[] = [];
  const reasons: string[] = [];
  const find = (id: string) => rows.find((r) => r.id === id)!;
  const store: ReminderStore = {
    due: async (today) => rows.filter((r) => r.status === "scheduled" && r.scheduled_for <= today).map((r) => ({ ...r })),
    recipient: async () => ({ email: "student@example.com", locale: "en" }),
    claim: async (r, at) => {
      const current = find(r.id);
      if (current.status !== "scheduled" || (current.locked_until && current.locked_until > at.toISOString())) return false;
      current.locked_until = new Date(at.getTime() + 600_000).toISOString();
      current.attempted_at ??= at.toISOString();
      return true;
    },
    markSent: async (id) => void (find(id).status = "sent"),
    release: async (id) => void Object.assign(find(id), { attempted_at: null, locked_until: null }),
    suppress: async (id, reason) => {
      find(id).status = "suppressed";
      reasons.push(reason);
    },
    openIssue: async (i) => void issues.push(i.type),
  };
  const send = vi.fn(async (email: { idempotencyKey: string; subject: string }): Promise<SendResult> => {
    const answer = answers.shift() ?? { result: "sent", ref: "ref" };
    if (answer.result !== "refused") inbox.set(email.idempotencyKey, email.subject);
    return answer;
  });
  const deps: JobDeps = { store, record: () => record(), render: () => ({ subject: "s", html: "h" }), send, now: () => now, dry: false };
  return { rows, store, send, inbox, issues, reasons, deps, later: (ms: number) => (now = new Date(now.getTime() + ms)) };
}

describe("sending", () => {
  it("sends once, however often the job runs", async () => {
    const w = world([row()]);
    expect(await runReminders(w.deps)).toMatchObject({ sent: 1, failed: 0 });
    expect(await runReminders(w.deps)).toMatchObject({ due: 0, sent: 0 });
    expect(w.send).toHaveBeenCalledTimes(1);
    expect(w.rows[0].status).toBe("sent");
  });

  it("sends once when two runs overlap", async () => {
    const w = world([row()]);
    const [a, b] = await Promise.all([runReminders(w.deps), runReminders(w.deps)]);
    expect(a.sent + b.sent).toBe(1);
    expect(w.send).toHaveBeenCalledTimes(1);
  });

  it("repeats the same key when the answer was lost, so only one email arrives", async () => {
    const w = world([row()], [{ result: "unknown" }]);
    expect(await runReminders(w.deps)).toMatchObject({ sent: 0, failed: 1 });
    expect(w.rows[0].status).toBe("scheduled");
    w.later(3_600_000);
    await runReminders(w.deps);
    expect(w.rows[0].status).toBe("sent");
    expect(w.inbox.size).toBe(1);
  });

  it("gives up instead of risking a second email once the provider has forgotten the key", async () => {
    const w = world([row()], [{ result: "unknown" }]);
    await runReminders(w.deps);
    w.later(RETRY_WINDOW_MS + 1);
    await runReminders(w.deps);
    expect(w.send).toHaveBeenCalledTimes(1);
    expect(w.reasons).toEqual(["delivery_unknown"]);
  });

  it("isn't marked sent until the provider confirms, and tries again after a refusal", async () => {
    const w = world([row()], [{ result: "refused" }]);
    await runReminders(w.deps);
    expect(w.rows[0]).toMatchObject({ status: "scheduled", attempted_at: null });
    w.later(24 * 3_600_000);
    await runReminders(w.deps);
    expect(w.rows[0].status).toBe("sent");
  });

  it("keeps one failure from stopping the others", async () => {
    const w = world([row(), row({ id: "r2", user_id: "u2" })]);
    w.store.recipient = async (id) => {
      if (id === "u1") throw new Error("down");
      return { email: "b@example.com", locale: "bg" };
    };
    expect(await runReminders(w.deps)).toMatchObject({ sent: 1, failed: 1 });
    expect(w.rows.map((r) => r.status)).toEqual(["scheduled", "sent"]);
  });

  it("changes nothing in a dry run", async () => {
    const w = world([row(), row({ id: "r2", date_value: "2027-04-01" })]);
    expect(await runReminders({ ...w.deps, dry: true })).toMatchObject({ sent: 1, suppressed: 1, preview: "h" });
    expect(w.send).not.toHaveBeenCalled();
    expect(w.rows.every((r) => r.status === "scheduled")).toBe(true);
  });
});

describe("holding back", () => {
  it.each([
    ["stale", record({ dates: [date({ evidence: [evidence({ checkedAt: "2026-11-01" })] })] })],
    ["changed", record({ dates: [date({ date: "2027-04-15" })] })],
    ["conflict", record({ dates: [date({ date: null, status: "unverified", conflict: "differs" })] })],
    ["missing", undefined],
  ] as const)("suppresses a %s date and opens an issue", async (reason, r) => {
    const w = world([row()]);
    expect(await runReminders({ ...w.deps, record: () => r })).toMatchObject({ sent: 0, suppressed: 1 });
    expect(w.send).not.toHaveBeenCalled();
    expect(w.reasons).toEqual([reason]);
    expect(w.issues).toEqual([`reminder_${reason}`]);
  });

  it("suppresses an expired date", async () => {
    const w = world([row({ date_value: "2026-12-22" })]);
    await runReminders({ ...w.deps, record: () => record({ dates: [date({ date: "2026-12-22" })] }) });
    expect(w.reasons).toEqual(["expired"]);
  });

  it("doesn't write to an account that may no longer store data", async () => {
    const w = world([row()]);
    w.store.recipient = async () => null;
    await runReminders(w.deps);
    expect(w.send).not.toHaveBeenCalled();
    expect(w.reasons).toEqual(["no_recipient"]);
  });
});

describe("the email", () => {
  const render = reminderEmail("https://app.example");
  const check = { date: { ...date(), date: "2027-05-01" }, source: evidence({ title: "<b>Dates</b>" }) };

  it("names the date, intake, source, check and how to turn reminders off", () => {
    const { html } = render({ row: row(), record: record(), ...check, locale: "en", today: "2026-12-23" });
    for (const part of ["1 May 2027", "September 2027", "https://uni.example/dates", "Checked on 20 Dec 2026", "turn reminders off", "https://app.example/en/deadlines", "Universities can change dates"]) expect(html).toContain(part);
    expect(html).not.toContain("<b>Dates</b>");
  });

  it("can be written for every confirmed date we publish", () => {
    for (const r of records) for (const d of r.dates) if (d.date && d.evidence[0]) expect(render({ row: row(), record: r, date: { ...d, date: d.date }, source: d.evidence[0], locale: "bg", today: "2026-12-23" }).subject).toBeTruthy();
  });
});

describe("Resend", () => {
  const email = { to: "a@example.com", idempotencyKey: "reminder-r1", subject: "s", html: "h" };
  const answer = (status: number, body: unknown = {}) => new Response(JSON.stringify(body), { status });
  const run = (...replies: (Response | Error)[]) => {
    const http = vi.fn(async (...args: unknown[]) => {
      void args;
      const r = replies.shift()!;
      if (r instanceof Error) throw r;
      return r;
    });
    return { http, result: resendSender("key", "from", http as never, async () => {})(email) };
  };

  it("passes the idempotency key and reads each answer correctly", async () => {
    const ok = run(answer(200, { id: "re_1" }));
    expect(await ok.result).toEqual({ result: "sent", ref: "re_1" });
    expect((ok.http.mock.calls[0][1] as RequestInit).headers).toMatchObject({ "Idempotency-Key": "reminder-r1" });
    expect(await run(answer(409, { name: "invalid_idempotent_request" })).result).toEqual({ result: "sent", ref: null });
    expect(await run(answer(422)).result).toEqual({ result: "refused" });
    expect(await run(answer(500)).result).toEqual({ result: "unknown" });
    expect(await run(new Error("timeout")).result).toEqual({ result: "unknown" });
    expect(await run(answer(429), answer(200, { id: "x" })).result).toEqual({ result: "sent", ref: "x" });
  });
});
