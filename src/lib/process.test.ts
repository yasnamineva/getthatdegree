import { describe, expect, it } from "vitest";
import { getUniversity, programmes } from "@/lib/catalog";
import { guardrails, isNumerusFixus } from "@/lib/guardrails";
import { matura } from "@/lib/matura";
import { nationalRoutes } from "@/lib/national-routes";
import { routeFor, routes } from "@/lib/routes";
import { schoolSteps, taskKey } from "@/lib/school-steps";
import { completeState, type Application } from "@/lib/student-state";
import { datedTasks, draftChecklist, isLate, overdue, targetRound, tasksFor, thisWeek } from "@/lib/tasks";

const today = "2026-12-29";
const bachelors = programmes.filter((p) => p.level === "bachelor");
const country = (id: string) => getUniversity(programmes.find((p) => p.id === id)!.universityId).country;
const inCountry = (name: string) => bachelors.filter((p) => getUniversity(p.universityId).country === name);
const app = (programmeId: string, more: Partial<Application> = {}): Application => ({ programmeId, status: "preparing", documents: {}, startedAt: today, ...more });
const plan = (ids: string[], more = {}) => completeState({ applications: ids.map((id) => app(id)), ...more });

describe("routeFor", () => {
  it("sends every programme to the system its country really uses", () => {
    const id = (name: string) => new Set(inCountry(name).map((p) => routeFor(p, name).id));
    expect(id("Sweden")).toEqual(new Set(["se"]));
    expect(id("Finland")).toEqual(new Set(["fi"]));
    expect(id("Ireland")).toEqual(new Set(["ie"]));
    expect(id("Estonia")).toEqual(new Set(["dreamapply"]));
    expect(id("United Kingdom")).toEqual(new Set(["ucas"]));
    expect(id("Bulgaria")).toEqual(new Set(["bg-direct"]));
  });

  it("gives each route unique steps, a link and an official date only in the 2027 cycle", () => {
    for (const r of [...Object.values(routes), ...nationalRoutes]) {
      expect(new Set(r.steps.map((s) => s.id)).size, r.id).toBe(r.steps.length);
      expect(r.url, r.id).toMatch(/^https:/);
      for (const s of r.steps) if (s.on) expect(s.on, `${r.id} ${s.id}`).toMatch(/^2027-/);
    }
  });
});

describe("admission tests held after applications close", () => {
  const testTask = (id: string) => draftChecklist(programmes.find((p) => p.id === id)!, "2026-12-31", { grade: 12 }).filter((t) => t.title === "Take the test: {test}");

  it("have no suggested day before the deadline, because the day is official and later", () => {
    for (const id of ["univie-psychology", "tudelft-computer-science", "tcd-medicine", "uva-business-administration", "lse-finance"]) {
      expect(testTask(id).length, id).toBeGreaterThan(0);
      for (const t of testTask(id)) expect([t.due, t.afterApplying], id).toEqual([undefined, true]);
    }
  });

  it("keep a day when the result must be ready before the deadline", () => {
    expect(testTask("durham-law")[0].due).toBeDefined();
  });
});

describe("school steps", () => {
  const nl = inCountry("Netherlands")[0].id;
  const bg = inCountry("Bulgaria")[0].id;
  const school = (id: string, grade?: number) => draftChecklist(programmes.find((p) => p.id === id)!, today, { grade }).filter((t) => t.kind === "school");

  it("covers sign-up, both maturas, results and diploma, with abroad-only steps left out at home", () => {
    expect(school(bg).map((t) => t.id)).toEqual(["matura-signup", "matura-bulgarian", "matura-second", "matura-results", "diploma"].map((x) => `school:${x}`));
    expect(school(nl).map((t) => t.id)).toContain("school:diploma-abroad");
    expect(school(bg).find((t) => t.id === "school:matura-signup")!.due).toBe(matura.signUpTo);
  });

  it("leaves them out for graduates and gives no 2027 dates to younger pupils", () => {
    expect(school(nl, 13)).toEqual([]);
    expect(school(bg, 11).filter((t) => t.dueKind === "official")).toEqual([]);
    expect(school(bg, 12).filter((t) => t.dueKind === "official")).toHaveLength(schoolSteps.filter((s) => s.on).length);
  });

  it("are ticked once for every application and listed once", () => {
    const taskStates = { [taskKey(bg, "school:matura-signup")]: { status: "completed" as const, updatedAt: "" } };
    const state = plan([bg, nl], { taskStates });
    for (const a of state.applications) expect(tasksFor(state, a, today).find((t) => t.id === "school:matura-signup")!.done).toBe(true);
    const both = plan([bg, nl]);
    expect(thisWeek(both, "2027-02-15").filter((t) => t.id === "school:matura-signup")).toHaveLength(1);
    expect(datedTasks(both, today).filter((t) => t.id === "school:matura-bulgarian")).toHaveLength(1);
  });

  it("report a missed sign-up but not an exam day that is over", () => {
    const state = plan([bg]);
    expect(overdue(state, "2027-03-01").map((t) => t.id)).toContain("school:matura-signup");
    expect(overdue(state, "2027-07-01").filter((t) => t.kind === "school")).toEqual([]);
  });
});

describe("dates for someone who starts late", () => {
  it("never opens an application with tasks already past their suggested date", () => {
    for (const p of programmes)
      for (const day of [today, "2027-01-13", "2027-04-10"]) {
        const state = plan([], { applications: [app(p.id, { startedAt: day })] });
        const late = tasksFor(state, state.applications[0], day).filter((t) => t.dueKind === "suggested" && isLate(t, day));
        expect(late.map((t) => `${p.id} ${t.id}`)).toEqual([]);
        const { round } = targetRound(p, day);
        for (const t of tasksFor(state, state.applications[0], day)) if (t.dueKind === "suggested") expect(t.due! < round!.date || round!.date === day).toBe(true);
      }
  });

  it("uses Sweden's July dates only when planning for the second round", () => {
    const p = inCountry("Sweden").find((x) => x.deadlines.some((d) => d.date === "2027-04-15") && x.deadlines.some((d) => d.date === "2027-01-15"))!;
    const reply = (day: string) => draftChecklist(p, day).find((t) => t.id === "route:reply")!.due;
    expect(reply(today)).toBeUndefined();
    expect(reply("2027-03-20")).toBe("2027-07-16");
  });
});

describe("guardrails", () => {
  const ids = (state: ReturnType<typeof plan>, extra?: string) => guardrails(state, today, extra).map((g) => g.id);

  it("stops a sixth UCAS choice, too much medicine and Oxford with Cambridge", () => {
    const uk = inCountry("United Kingdom");
    const plain = uk.filter((p) => !/medicine|dentist|veterinary/i.test(p.name) && !/Oxford|Cambridge/.test(getUniversity(p.universityId).name)).map((p) => p.id);
    expect(ids(plan(plain.slice(0, 5)))).toEqual([]);
    expect(ids(plan(plain.slice(0, 5)), plain[5])).toContain("ucas-5");
    const ox = uk.find((p) => /Oxford/.test(getUniversity(p.universityId).name));
    const cam = uk.find((p) => /Cambridge/.test(getUniversity(p.universityId).name));
    if (ox && cam) expect(ids(plan([ox.id, cam.id]))).toContain("oxbridge");
  });

  it("knows the Dutch limits", () => {
    const nl = inCountry("Netherlands");
    const fixus = nl.filter(isNumerusFixus);
    expect(fixus.length).toBeGreaterThan(2);
    expect(fixus.length).toBeLessThan(nl.length / 2);
    expect(ids(plan(fixus.slice(0, 2).map((p) => p.id)))).not.toContain("fixus-2");
    expect(ids(plan(fixus.slice(0, 3).map((p) => p.id)))).toContain("fixus-2");
    expect(ids(plan(nl.filter((p) => !isNumerusFixus(p)).slice(0, 5).map((p) => p.id)))).toContain("studielink-4");
  });

  it("warns pupils about Sweden's first round, but not graduates", () => {
    const se = inCountry("Sweden").find((p) => targetRound(p, today).round?.date === "2027-01-15")!;
    expect(ids(plan([se.id]))).toContain("se-round");
    expect(ids(plan([se.id], { details: { grade: 13, grades: [], languages: [], tests: [], activities: [] } }))).not.toContain("se-round");
  });

  it("asks for a Bulgarian place with a Swiss application", () => {
    const ch = inCountry("Switzerland").find((p) => routeFor(p, "Switzerland").id === "ch")!;
    expect(ids(plan([ch.id]))).toContain("ch-proof");
    expect(ids(plan([ch.id, inCountry("Bulgaria")[0].id]))).not.toContain("ch-proof");
  });

  it("notices two accepted places and ignores withdrawn applications", () => {
    const [a, b] = inCountry("Germany");
    const accepted = { status: "offer_received" as const, outcome: "accepted" as const };
    expect(ids(plan([], { applications: [app(a.id, accepted), app(b.id, accepted)] }))).toContain("accepted");
    expect(ids(plan([], { applications: [app(a.id, accepted), app(b.id, { status: "withdrawn" })] }))).toEqual([]);
    expect(country(a.id)).toBe("Germany");
  });
});

describe("papers a pupil doesn't have yet", () => {
  const delft = programmes.find((p) => p.id === "tudelft-aerospace")!;

  it("never asks a 12th-grader for the diploma before June, and doesn't block submitting on it", () => {
    let seen = 0;
    for (const p of bachelors)
      for (const day of [today, "2027-04-02"]) {
        const { round, open } = targetRound(p, day);
        if (!open || !round || round.date > matura.results) continue;
        const tasks = draftChecklist(p, day, { grade: 12, start: day });
        const submit = tasks.find((t) => t.id === "submit")!;
        for (const t of tasks.filter((x) => x.later)) {
          seen++;
          expect(t.due, `${p.id} ${t.id}`).toBeUndefined();
          expect(submit.dependsOn).not.toContain(t.id);
        }
        expect(tasks.filter((t) => t.kind === "document" && !t.later && t.titleVars?.document === "Secondary-school diploma" && !/transcript|interim|your grades|report|if you|final year|or the certificate|graduat\w+ (this|in) /i.test(t.detail ?? "")).map((t) => `${p.id}: ${t.detail}`)).toEqual([]);
      }
    expect(seen).toBeGreaterThan(20);
  });

  it("still asks a graduate for it", () => {
    const tasks = draftChecklist(delft, today, { grade: 13, start: today });
    expect(tasks.some((t) => t.later)).toBe(false);
    expect(tasks.find((t) => t.titleVars?.document === "Secondary-school diploma")!.due).toBeDefined();
  });
});
