import { describe, expect, it } from "vitest";
import bg from "@/i18n/bg";
import { records } from "@/lib/records";

describe("Bulgarian text for sourced records", () => {
  it("covers every sentence a student sees", () => {
    const text = records.flatMap((r) => [
      r.intake,
      ...r.unresolvedQuestions,
      ...r.requirements.flatMap((q) => [q.summary, q.condition, q.applicantCategory]),
      ...r.fees.flatMap((f) => [f.label, f.feeCategory, f.note]),
      ...r.dates.flatMap((d) => [d.label, d.note, d.conflict, d.applicantCategory]),
    ]);
    const missing = [...new Set(text)].filter((s) => s && !bg[s]);
    expect(missing).toEqual([]);
  });
});
