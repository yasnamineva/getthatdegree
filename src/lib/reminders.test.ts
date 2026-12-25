import { describe, expect, it, vi } from "vitest";
import type { DeadlineItem } from "@/lib/deadlines";
import { cancelReminder, createReminders, isUsefulDay, listReminders, mergeReminders, reminderBlock, reminderDay, type Reminder } from "@/lib/reminders";

const reply = (status: number, body: unknown) => vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch & ReturnType<typeof vi.fn>;
const input = { programmeId: "p", dateId: "d", daysBefore: [14, 7] };
const reminder: Reminder = { id: "1", programmeId: "p", dateId: "d", dateValue: "2027-05-01", daysBefore: 14, scheduledFor: "2027-04-17", status: "scheduled" };

describe("reminder API", () => {
  it("counts only a 201 with reminders as scheduled", async () => {
    const ok = reply(201, { data: [reminder] });
    expect(await createReminders(input, "key-1", ok)).toEqual({ ok: true, data: [reminder] });
    expect(ok.mock.calls[0][1]).toMatchObject({ method: "POST", headers: { "Idempotency-Key": "key-1" } });
    expect((await createReminders(input, "k", reply(200, { data: [reminder] }))).ok).toBe(false);
    expect((await createReminders(input, "k", reply(201, {}))).ok).toBe(false);
  });

  it("maps errors", async () => {
    expect(await createReminders(input, "k", reply(409, { error: { code: "stale_date", message: "x" } }))).toEqual({ ok: false, code: "stale_date" });
    expect(await listReminders(reply(401, {}))).toEqual({ ok: false, code: "unauthenticated" });
    expect(await listReminders(reply(404, "<html>"))).toEqual({ ok: false, code: "unknown" });
    const down = vi.fn(async () => Promise.reject(new Error("offline"))) as unknown as typeof fetch;
    expect(await cancelReminder("1", down)).toEqual({ ok: false, code: "network" });
  });

  it("merges by id", () => {
    expect(mergeReminders([reminder], [{ ...reminder, status: "cancelled" }])).toHaveLength(1);
  });
});

describe("eligible dates", () => {
  const today = "2026-12-23";
  const item = (d: Partial<DeadlineItem>) => ({ date: "2027-01-10", intake: "September 2027", checkedAt: "2026-12-20", ...d }) as DeadlineItem;

  it("blocks past, stale and unspecific dates", () => {
    expect(reminderBlock(item({}), today)).toBeNull();
    expect(reminderBlock(item({ date: "2026-12-01" }), today)).toBe("passed");
    expect(reminderBlock(item({ checkedAt: "2026-11-01" }), today)).toBe("stale");
    expect(reminderBlock(item({ intake: "Autumn" }), today)).toBe("no_intake");
  });

  it("offers only days still ahead", () => {
    expect(reminderDay("2027-01-10", 14)).toBe("2026-12-27");
    expect([30, 14, 7, 2, 0, 1.5].map((d) => isUsefulDay("2027-01-10", d, today))).toEqual([false, true, true, true, false, false]);
  });
});

it("explains a missing consent instead of a generic error", async () => {
  const refuse = async () => Response.json({ error: { code: "consent_required" } }, { status: 403 });
  expect(await createReminders({ programmeId: "a", dateId: "b", daysBefore: [7] }, "k", refuse as typeof fetch)).toEqual({ ok: false, code: "consent_required" });
});
