import { routeFor } from "@/lib/routes";
import bg from "@/i18n/bg";
import { checkApplication } from "./readiness";
import { describe, expect, it } from "vitest";
import { programmes } from "@/lib/catalog";
import { datesToConfirm, deadlinesFor, openDates, confirmedDates, taskItems, timeText, toIcs } from "@/lib/deadlines";
import { documentNeedsFor, documentTypesOf } from "@/lib/documents";
import type { DateRecord, ProgrammeRecord, RequirementRecord } from "@/lib/evidence";
import { confirmedDeadlines, documentRequirements } from "@/lib/records";
import { completeState, type Application } from "@/lib/student-state";
import { applyProgress, draftChecklist, isLate, progress, targetRound, tasksFor, waitingFor } from "@/lib/tasks";
import type { Programme } from "@/lib/types";

const today = "2026-12-23";
const evidence = (checkedAt = "2026-12-20") => [{ url: "https://uni.example/admissions", title: "Admissions", tier: 1 as const, checkedAt, excerpt: "quote" }];
const requirement = (r: Partial<RequirementRecord>): RequirementRecord => ({
  id: "x", type: "document", summary: "", mandatory: "required", applicantCategory: "EU applicants", status: "sourced", evidence: evidence(), ...r,
});
const date = (d: Partial<DateRecord>): DateRecord => ({
  id: "close", label: "Application deadline", type: "application_close", date: "2027-05-01", time: null, timezone: null, academicYear: "2027/28", intake: "September 2027", applicantCategory: "EU applicants", status: "confirmed", evidence: evidence(), ...d,
});

/** A catalogue programme with a made-up record, for testing only. */
function withRecord(record: Partial<ProgrammeRecord> | null): Programme {
  const base = { ...programmes[0], record: undefined, deadlines: [], documents: [], entry: undefined };
  if (!record) return base;
  const full = {
    programmeId: base.id, requirements: [], dates: [], fees: [], admissionsUrl: "https://uni.example/admissions", programmeUrl: "https://uni.example/p", applicationPortal: { name: "Portal", url: "https://portal.example" }, intake: "September 2027", ...record,
  } as unknown as ProgrammeRecord;
  return { ...base, record: full, deadlines: confirmedDeadlines(full), documents: documentRequirements(full).map((r) => r.summary) };
}

describe("draftChecklist", () => {
  it("invents no dates without a confirmed deadline", () => {
    for (const p of [withRecord(null), withRecord({}), withRecord({ dates: [date({ date: "2027-05-01", status: "estimated" })] }), withRecord({ dates: [date({ date: null, status: "unverified" })] })]) {
      const tasks = draftChecklist(p, today);
      // The state maturas have their own official dates, whatever the programme.
      expect(tasks.filter((t) => t.due && t.kind !== "school")).toEqual([]);
      const confirm = tasks.filter((t) => t.title === "Confirm the deadline");
      expect(confirm).toHaveLength(1);
      expect(confirm[0].source?.url).toMatch(/^https/);
    }
  });

  const p = withRecord({
    dates: [date({})],
    requirements: [
      requirement({ id: "diploma", summary: "Secondary school diploma with a certified English translation.", value: { format: "PDF" } }),
      requirement({ id: "refs", summary: "Two references.", mandatory: "conditional", condition: "If you apply for the honours track" }),
      requirement({ id: "maths", type: "subject", summary: "Mathematics in the final year.", status: "conflicting" }),
    ],
  });
  const tasks = draftChecklist(p, today);
  const by = (id: string) => tasks.find((t) => t.id === id)!;

  it("labels official and suggested dates", () => {
    expect(by("submit")).toMatchObject({ due: "2027-05-01", dueKind: "official", responsible: "student" });
    // Someone who already has the diploma can prepare it now; a pupil gets it in June.
    const graduate = draftChecklist(p, today, { grade: 13 });
    expect(by("req:diploma")).toMatchObject({ due: undefined, later: true });
    expect(graduate.find((t) => t.id === "req:diploma")).toMatchObject({ due: "2027-04-17", dueKind: "suggested", format: "PDF", responsible: "school", necessity: "required" });
    expect(tasks.filter((t) => t.kind === "route").every((t) => t.necessity === "guidance" && t.dueKind !== "official")).toBe(true);
    // Suggestions always stay before the official date.
    expect(tasks.filter((t) => t.dueKind === "suggested").every((t) => t.due! < "2027-05-01")).toBe(true);
  });

  it("keeps conditional and uncertain items recognisable", () => {
    expect(by("req:refs")).toMatchObject({ necessity: "conditional", condition: "If you apply for the honours track", responsible: "referee" });
    expect(by("req:maths").why).toMatch(/disagree/);
  });

  it("orders translation after the original and submission after required documents", () => {
    expect(by("req:diploma:translation")).toMatchObject({ dependsOn: ["req:diploma"], responsible: "translator" });
    const graduate = draftChecklist(p, today, { grade: 13 });
    const submit = graduate.find((t) => t.id === "submit")!;
    expect(submit.dependsOn).toEqual(["req:diploma", "req:diploma:translation"]);
    expect(waitingFor(submit, graduate)).toHaveLength(2);
    expect(by("submit").dependsOn).toEqual([]);
  });

  it("asks to check a stale date again and names a source and owner for every item", () => {
    const stale = draftChecklist(withRecord({ dates: [date({ evidence: evidence("2026-10-01") })] }), today);
    expect(stale.some((t) => t.id === "confirm:close")).toBe(true);
    for (const t of [...tasks, ...stale]) {
      expect(t.why).toBeTruthy();
      expect(t.responsible).toBeTruthy();
      expect(t.source?.url).toBeTruthy();
    }
    expect(new Set(tasks.map((t) => t.id)).size).toBe(tasks.length);
  });
});

describe("applyProgress", () => {
  const p = withRecord({ dates: [date({})], requirements: [requirement({ id: "cv", summary: "A CV." })] });
  const app: Application = { programmeId: p.id, status: "preparing", documents: {}, startedAt: today };
  const draft = () => draftChecklist(p, today);

  it("reads old ticks and lets a new status override them", () => {
    const routeId = draft().find((t) => t.kind === "route")!.id;
    const legacy = completeState({ tasks: { [`${p.id}:${routeId}`]: true } });
    const oldApp = { ...app, documents: { "A CV.": true, "Motivation letter": true, Passport: false } };
    const tasks = applyProgress(draft(), legacy, oldApp);
    expect(tasks.find((t) => t.id === routeId)!.status).toBe("completed");
    expect(tasks.find((t) => t.id === "req:cv")!.status).toBe("completed");
    expect(tasks.filter((t) => t.kind === "saved").map((t) => t.titleVars!.document)).toEqual(["Motivation letter"]);
    const changed = { ...legacy, taskStates: { [`${p.id}:${routeId}`]: { status: "in_progress" as const, note: "n", updatedAt: "2026-12-23T00:00:00Z" } } };
    expect(applyProgress(draft(), changed, oldApp).find((t) => t.id === routeId)).toMatchObject({ status: "in_progress", note: "n", done: false });
  });

  it("completes the submission task only through the application status", () => {
    const ticked = completeState({ taskStates: { [`${p.id}:submit`]: { status: "completed", updatedAt: "" } } });
    expect(applyProgress(draft(), ticked, app).find((t) => t.id === "submit")!.done).toBe(false);
    const sent = applyProgress(draft(), completeState({}), { ...app, status: "submitted" }, "2027-05-01");
    expect(sent.find((t) => t.id === "submit")!.done).toBe(true);
    expect(sent.some((t) => t.kind !== "school" && isLate(t, "2028-01-01"))).toBe(false);
  });

  it("leaves tasks that don't apply out of the count", () => {
    const state = completeState({ taskStates: { [`${p.id}:req:cv`]: { status: "not_applicable", reason: "r", updatedAt: "" } } });
    expect(progress(applyProgress(draft(), state, app)).total).toBe(draft().length - 1);
  });
});

describe("deadlines", () => {
  it("separates confirmed dates from open ones", () => {
    const p = withRecord({ dates: [date({}), date({ id: "docs", type: "document_upload", label: "Documents", date: null, status: "unverified", conflict: "Two dates" })] });
    expect(confirmedDates(p).map((d) => d.id)).toEqual(["close"]);
    expect(openDates(p).map((d) => [d.id, d.reason])).toEqual([["docs", "conflict"]]);
    expect(openDates(withRecord(null))[0].reason).toBe("no_record");
    expect(openDates(withRecord({}))[0].label).toBe("Application deadline");
  });

  it("lists every real programme without a confirmed deadline as open, and never guesses a time", () => {
    const ids = programmes.map((p) => p.id);
    const open = new Set(datesToConfirm(ids).map((d) => d.programme.id));
    for (const p of programmes) if (!p.record) expect(open.has(p.id)).toBe(true);
    expect(deadlinesFor(ids).every((d) => d.checkedAt)).toBe(true);
    expect(timeText({ time: null, timezone: null }, (k) => k)).toBe("time and time zone not stated");
  });

  it("labels calendar entries as official or suggested and folds long lines", () => {
    const items = [...confirmedDates(withRecord({ dates: [date({ evidence: evidence("2026-10-01") })] })), ...taskItems([{ id: "route:x", programmeId: programmes[0].id, title: "Стъпка ".repeat(20), due: "2027-01-01" }])];
    const ics = toIcs(items, today);
    const lines = ics.split("\r\n");
    expect(lines.every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
    const text = ics.replaceAll("\r\n ", "");
    expect(text).toContain("SUMMARY:[Official] Application deadline");
    expect(text).toContain("SUMMARY:[Suggested]");
    expect(text).toContain("check it again");
    expect(text).toContain("Not an official deadline");
  });
});

describe("documents", () => {
  it("recognises common documents", () => {
    expect(documentTypesOf("A motivation letter of 500 words")).toEqual(["letter"]);
    expect(documentTypesOf("Copy of your secondary school diploma")).toEqual(["diploma"]);
    expect(documentTypesOf("Transcript of records")).toEqual(["transcript"]);
    expect(documentTypesOf("Proof of payment")).toEqual([]);
    expect(documentTypesOf("Ask your school for a letter that your diploma lets you apply.")).toEqual([]);
  });

  it("names an apostille only when a source does", () => {
    const plain = withRecord({ requirements: [requirement({ summary: "Diploma." })] });
    expect([...documentNeedsFor([plain, withRecord(null)], false).flatMap((n) => [...n.forms])]).toEqual([]);
    const strict = withRecord({ requirements: [requirement({ summary: "Diploma with an apostille." })] });
    expect([...documentNeedsFor([strict], false)[0].forms]).toEqual(["apostille"]);
  });
});

describe("real records", () => {
  const get = (id: string) => programmes.find((p) => p.id === id)!;
  const recorded = programmes.filter((p) => p.record);

  it("plans from the next open round and never calls an earlier round missed", () => {
    const p = get("aubg-business");
    expect(draftChecklist(p, today).find((t) => t.id === "submit")!.due).toBe("2027-01-15");
    const later = "2027-02-10";
    const tasks = draftChecklist(p, later);
    expect(tasks.find((t) => t.id === "submit")).toMatchObject({ due: "2027-03-15", dueKind: "official" });
    expect(tasks.filter((t) => isLate(t, later) && t.dueKind === "official")).toEqual([]);
    expect(targetRound(p, later).others.map((d) => d.date)).toEqual(["2027-05-15"]);
    expect(targetRound(get("constructor-computer-science"), "2027-03-01").round!.date).toBe("2027-07-31");
  });

  it("treats uploads of a closed round as past, not overdue", () => {
    const now = "2027-03-20";
    const tasks = draftChecklist(get("lund-development-studies"), now);
    expect(tasks.find((t) => t.id === "submit")!.due).toBe("2027-04-15");
    expect(isLate(tasks.find((t) => t.id === "date:round-1-documents")!, now)).toBe(false);
  });

  it("says when every deadline has passed and suggests no dates", () => {
    const p = get("oxford-ppe");
    const tasks = draftChecklist(p, today);
    expect(tasks[0].title).toBe("Ask whether you can still apply");
    expect(tasks.filter((t) => t.dueKind === "suggested")).toEqual([]);
    expect(openDates(p, today)[0].reason).toBe("passed");
  });

  it("keeps the source's own meaning for tests, estimates, conflicts and other date types", () => {
    const lnat = draftChecklist(get("kcl-law"), today).find((t) => t.id === "date:lnat-sit-by")!;
    expect(lnat).toMatchObject({ title: "Last day to sit the LNAT", due: "2026-12-31", necessity: "conditional" });
    expect(lnat.detail).toMatch(/not to book it/);
    expect(openDates(get("tcd-computer-science"), today).find((d) => d.id === "cao-results")).toMatchObject({ reason: "estimated", estimate: "2027-08-01" });
    expect(openDates(get("helsinki-science"), today).find((d) => d.id === "group-1-results")).toMatchObject({ reason: "conflict", conflict: expect.stringContaining("Studyinfo") });
    const kinds = new Set(deadlinesFor(recorded.map((p) => p.id)).map((d) => d.kind));
    for (const kind of ["decision", "enrolment", "selection", "payment"] as const) expect(kinds.has(kind)).toBe(true);
  });

  it("adds a translation only when the source asks for one", () => {
    const has = (id: string) => draftChecklist(get(id), today).filter((t) => t.responsible === "translator" && t.kind !== "school");
    expect(has("kuleuven-philosophy")).toEqual([]);
    expect(has("mannheim-business")).toHaveLength(1);
    expect(has("tudelft-aerospace").every((t) => t.necessity === "conditional")).toBe(true);
    expect(has("tue-computer-science")[0].dependsOn.length).toBeGreaterThan(0);
  });

  it("gives papers for after an offer no date before the deadline", () => {
    const final = draftChecklist(get("bocconi-bemacs"), today).filter((t) => /final diploma by the end of July/.test(t.detail ?? ""));
    expect(final.length).toBeGreaterThan(0);
    expect(final.every((t) => !t.due && t.necessity === "conditional")).toBe(true);
  });

  it("holds for every programme on several days", () => {
    for (const p of programmes)
      for (const day of [today, "2027-01-20", "2027-04-20", "2027-10-01"]) {
        const tasks = draftChecklist(p, day);
        expect(new Set(tasks.map((t) => t.id)).size).toBe(tasks.length);
        const official = new Set((p.record?.dates ?? []).filter((d) => d.status === "confirmed").map((d) => d.date));
        for (const t of tasks) {
          if (t.dueKind === "official" && t.kind !== "school" && t.kind !== "route") expect(official.has(t.due!)).toBe(true);
          if (t.dueKind === "suggested") expect(t.due! < targetRound(p, day).round!.date).toBe(true);
          expect(tasks.filter((x) => t.dependsOn.includes(x.id))).toHaveLength(t.dependsOn.length);
        }
        tasksFor(completeState({}), { programmeId: p.id, status: "submitted", documents: {}, startedAt: day }, day);
      }
  });
});

describe("ready to submit", () => {
  const id = "tudelft-aerospace";
  const application = { programmeId: id, status: "preparing" as const, documents: {}, startedAt: today };
  const programme = programmes.find((p) => p.id === id)!;

  it("is not ready while any required document or requirement is open, and says how many", () => {
    const result = checkApplication(completeState({ applications: [application] }), application, today);
    const open = draftChecklist(programme, today).filter((t) => t.necessity === "required" && ["requirement", "document"].includes(t.kind) && !t.afterApplying).length;
    expect(open).toBeGreaterThan(5);
    expect(result).toMatchObject({ verdict: "fail", required: open });
    expect(result.checks).toContainEqual(expect.objectContaining({ level: "fail", vars: { n: open } }));
  });

  it("isn't blocked by a selection day that happens after applying", () => {
    const taskStates = Object.fromEntries(
      draftChecklist(programme, today).filter((t) => !t.afterApplying).map((t) => [`${id}:${t.id}`, { status: "completed" as const, updatedAt: `${today}T00:00:00Z` }]),
    );
    expect(checkApplication(completeState({ applications: [application], taskStates }), application, today).required).toBe(0);
  });
});

it("dates the language certificate for applying, not the one needed only at enrolment", () => {
  const psychology = programmes.find((p) => p.id === "univie-psychology")!;
  const language = draftChecklist(psychology, "2026-12-29").filter((t) => t.detail && /German at (C1|A2)|A2 level/.test(t.detail) && t.kind === "requirement");
  expect(language.find((t) => t.detail!.includes("C1"))?.due).toBeUndefined();
  expect(language.find((t) => t.detail!.includes("A2"))?.due).toBeDefined();
});

it("doesn't hold back the application for papers needed only after admission", () => {
  for (const id of ["jagiellonian-medicine", "warsaw-tech-mechatronics", "semmelweis-medicine", "umfcd-medicine"]) {
    const tasks = draftChecklist(programmes.find((p) => p.id === id)!, "2026-12-29");
    const after = tasks.filter((t) => t.condition === "Only if you are admitted.").map((t) => t.id);
    expect(after.length, id).toBeGreaterThan(0);
    expect(tasks.find((t) => t.kind === "submit")!.dependsOn.filter((d) => after.includes(d)), id).toEqual([]);
  }
});

it("lists the school transcripts Iași asks for, and their translation, as separate jobs", () => {
  const titles = draftChecklist(programmes.find((p) => p.id === "umf-iasi-medicine")!, "2026-12-29").filter((t) => t.detail?.includes("transcripts for the two")).map((t) => t.title);
  expect(titles).toEqual(["Prepare: {document}", "Get the translation: {document}"]);
});

it("gives Czech and Maltese applications their own translated steps", () => {
  const routeOf = (id: string) => routeFor(programmes.find((p) => p.id === id)!, id.startsWith("um-") || id.startsWith("mcast-") ? "Malta" : "Czech Republic");
  expect(["charles-general-medicine", "ctu-informatics", "um-malta-psychology", "mcast-game-art"].map((id) => routeOf(id).id)).toEqual(["cz", "cz", "mt", "mcast"]);
  for (const id of ["ctu-informatics", "um-malta-psychology", "mcast-game-art"]) {
    const r = routeOf(id);
    for (const text of [r.name, r.description, r.choices, r.fees, ...r.steps.flatMap((s) => [s.title, s.detail])]) expect(text in bg, text).toBe(true);
  }
});

it("keeps the Czech recognition papers for after admission", () => {
  for (const id of ["ctu-informatics", "vse-economics", "charles-general-medicine", "muni-economics-public-policy"]) {
    const tasks = draftChecklist(programmes.find((p) => p.id === id)!, "2026-12-29");
    const after = tasks.filter((t) => t.condition?.startsWith("Only if you are admitted")).map((t) => t.id);
    expect(after.length, id).toBeGreaterThan(0);
    expect(tasks.find((t) => t.kind === "submit")!.dependsOn.filter((d) => after.includes(d)), id).toEqual([]);
  }
});
