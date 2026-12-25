import { describe, expect, it, vi } from "vitest";
import type { ProgrammeRecord } from "@/lib/evidence";
import { checkDate, reminderInput, scheduleReminders } from "@/lib/server/reminders";
import { date, evidence, record, TODAY } from "./fixtures";

const reason = (r: ProgrammeRecord | undefined, expected?: string, today = TODAY) => {
  const c = checkDate(r, "application-close", today, expected);
  return c.ok ? "ok" : c.reason;
};
const withDate = (over: Parameters<typeof date>[0]) => record({ dates: [date(over)] });

describe("which dates can have reminders", () => {
  it("accepts a confirmed, recently checked date", () => expect(reason(record())).toBe("ok"));

  it.each([
    ["no record", undefined, "missing"],
    ["no such date", record({ dates: [] }), "missing"],
    ["withdrawn record", record({ status: "withdrawn" }), "withdrawn"],
    ["programme not running", record({ activeForIntake: false }), "withdrawn"],
    ["stale check", withDate({ evidence: [evidence({ checkedAt: "2026-11-21" })] }), "stale"],
    ["conflicting pages", withDate({ date: null, status: "unverified", conflict: "Page A and B differ" }), "conflict"],
    ["estimated date", withDate({ status: "estimated" }), "unconfirmed"],
    ["unpublished date", withDate({ date: null, status: "unverified" }), "unconfirmed"],
    ["another academic year", withDate({ academicYear: "2026/27" }), "unconfirmed"],
    ["only an unofficial source", withDate({ evidence: [evidence({ tier: 3 })] }), "unconfirmed"],
    ["passed date", withDate({ date: "2026-12-22" }), "expired"],
  ] as const)("refuses: %s", (_, r, expected) => expect(reason(r)).toBe(expected));

  it("notices that the date moved", () => expect(reason(record(), "2027-04-01")).toBe("changed"));
  it("keeps a check usable for exactly 31 days", () => {
    expect(reason(withDate({ evidence: [evidence({ checkedAt: "2026-11-22" })] }))).toBe("ok");
  });
});

describe("scheduling", () => {
  const input = { programmeId: "uva-psychology", dateId: "application-close", daysBefore: [30, 7, 7] };
  const rpc = () =>
    vi.fn(async (_: string, args: { p_days: number[]; p_date_value: string }) => ({
      data: args.p_days.map((d) => ({ id: `r${d}`, programme_id: "uva-psychology", date_id: "application-close", date_value: args.p_date_value, days_before: d, scheduled_for: "2027-04-01", status: "scheduled" })),
      error: null,
    }));
  const run = (over: Partial<Parameters<typeof scheduleReminders>[1]> = {}, values = input) => {
    const call = rpc();
    return { call, result: scheduleReminders(values, { record: record(), today: TODAY, emailReady: true, db: { rpc: call } as never, ...over }) };
  };

  it("returns what the database really scheduled, once per day", async () => {
    const { result, call } = run();
    const list = await result;
    expect(list.map((r) => r.daysBefore)).toEqual([30, 7]);
    expect(list[0]).toEqual({ id: "r30", programmeId: "uva-psychology", dateId: "application-close", dateValue: "2027-05-01", daysBefore: 30, scheduledFor: "2027-04-01", status: "scheduled" });
    expect(call).toHaveBeenCalledTimes(1);
  });

  it("schedules nothing when it can't keep the promise", async () => {
    for (const [over, code] of [
      [{ emailReady: false }, "email_not_configured"],
      [{ record: withDate({ evidence: [evidence({ checkedAt: "2026-10-01" })] }) }, "stale_date"],
      [{ record: withDate({ status: "unverified", date: null }) }, "date_not_confirmed"],
      [{ record: withDate({ date: "2026-12-25" }) }, "invalid"],
    ] as const) {
      const { result, call } = run(over);
      await expect(result).rejects.toMatchObject({ code });
      expect(call).not.toHaveBeenCalled();
    }
  });

  it("checks the days asked for", () => {
    for (const daysBefore of [[], [0], [181], [1.5], ["7"]]) expect(() => reminderInput({ ...input, daysBefore }, "")).toThrow();
  });
});
