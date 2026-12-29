// Tools for the site-wide assistant (ROADMAP §14; instructions §7.3, §7.4).
// Lookups are read-only over GetThatDegree's own data. Tools that would change
// something only propose it: the student presses a button in the browser and
// the page reports the outcome. Results are wrapped as data (§12.4), values we
// couldn't source read "not verified", and every lookup returns the pages the
// chat lists as sources with the date they were checked.

import { validLanguageScore } from "@/lib/limits";
import { makeT } from "@/i18n/translate";
import { scoreFormulas } from "@/lib/scores";
import { getSubject, subjectsOf } from "@/lib/subjects";
import { getStudentRole, studentRoles } from "@/lib/agents/roles";
import { costFacts, dataStatus, deadlineFacts, languageFact, missingFacts, NOT_VERIFIED, programmeFacts } from "@/lib/agents/programme-facts";
import { wrapData } from "@/lib/agents/prompt";
import { countries as catalogCountries, getProgramme, getUniversity, programmes } from "@/lib/catalog";
import { careers, getCareer } from "@/lib/careers";
import { countryFacts, getCountry } from "@/lib/countries";
import { compareWithProfile, type ComparisonStatus } from "@/lib/eligibility";
import { effectiveDateStatus, type Evidence } from "@/lib/evidence";
import { fields } from "@/lib/fields";
import { tuitionFee } from "@/lib/records";
import { getRoute, routeFor } from "@/lib/routes";
import { awardText, conditionsOf, deadlineOf, documentsOf, openToBulgarians, scholarships } from "@/lib/scholarships";
import type { FieldId, LanguageTestId, Programme, ProfileDetails, StudyLevel } from "@/lib/types";

/** `checkedAt`: ISO date the page was read; absent when the page has no dated check. */
export type Source = { path: string; label: string; external?: boolean; checkedAt?: string };
export type ProposedAction =
  | { kind: "shortlist" | "start_application" | "save_career"; id: string; label: string }
  | { kind: "report"; id: string; label: string; field: ReportField; message: string };
export type ToolOutcome = { content: string; sources: Source[]; action?: ProposedAction; isError?: boolean };

const fieldIds = fields.map((f) => f.id) as FieldId[];

/** What a report can be about; sent as `field` to /api/v1/reports. */
export const reportFields = ["requirements", "fees", "dates", "language", "link", "other"] as const;
export type ReportField = (typeof reportFields)[number];
export const MAX_REPORT_CHARS = 1000;

const languageTests: LanguageTestId[] = ["ielts", "toefl", "cambridge", "pte", "duolingo", "testdaf", "dsh", "goethe", "delf-dalf", "dele", "cils", "nt2"];
const idsSchema = (max: number) => ({ type: "array", items: { type: "string" }, minItems: 1, maxItems: max, description: "Programme ids from search results, the page or the student's shortlist." });

export const assistantTools = [
  {
    name: "search_programmes",
    description:
      "Search GetThatDegree's programme catalogue. All filters are optional; combine them. Use English search words (the catalogue is in English). Returns programmes with id, university, country, language, yearly tuition for Bulgarian (EU) citizens and the next confirmed deadline. A value we couldn't source reads 'not verified'. With max_tuition_eur, programmes whose tuition isn't verified come back in a separate list: they are neither cheap nor excluded.",
    input_schema: {
      type: "object" as const,
      properties: {
        query: { type: "string", description: "Free-text words matched against programme, field, university and city names, e.g. 'computer science', 'medicine Sofia'." },
        country: { type: "string", enum: catalogCountries },
        field: { type: "string", enum: fieldIds },
        level: { type: "string", enum: ["bachelor", "master"] },
        language: { type: "string", description: "Teaching language, e.g. English, Bulgarian, German." },
        max_tuition_eur: { type: "integer", description: "Maximum yearly tuition only (not living costs) for EU citizens in euros." },
        limit: { type: "integer", minimum: 1, maximum: 12 },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_programme",
    description: "Full record of one programme: requirements, documents, fees and dates, each with its status, source URL and checked date, plus the application route and what is still not verified.",
    input_schema: {
      type: "object" as const,
      properties: { id: { type: "string", description: "Programme id from search results or the student's shortlist." } },
      required: ["id"],
      additionalProperties: false,
    },
  },
  {
    name: "get_country",
    description: "General orientation about studying in one country: teaching languages, application routes, typical tuition and living-cost ranges. Approximate country-level figures, never a programme's own fee or deadline.",
    input_schema: {
      type: "object" as const,
      properties: { country: { type: "string", enum: countryFacts.map((c) => c.name) } },
      required: ["country"],
      additionalProperties: false,
    },
  },
  {
    name: "search_scholarships",
    description: "Search scholarships, grants and loans in the database. All filters optional. Returns who can apply, conditions, documents, the amount, the deadline (open, passed, waiting for the next round, or unknown) and the official link.",
    input_schema: {
      type: "object" as const,
      properties: {
        query: { type: "string", description: "Words matched against name, provider, eligibility and coverage." },
        country: { type: "string", description: "Destination country name, e.g. Germany." },
        level: { type: "string", enum: ["bachelor", "master"] },
        field: { type: "string", enum: fieldIds },
      },
      additionalProperties: false,
    },
  },
  {
    name: "search_careers",
    description: "Search the career library (49 careers) by words, field or outlook. Returns id, title, summary, outlook and how AI affects it.",
    input_schema: {
      type: "object" as const,
      properties: {
        query: { type: "string" },
        field: { type: "string", enum: fieldIds },
        outlook: { type: "string", enum: ["growing", "stable", "shrinking"], description: "Matches the Bulgarian or EU outlook." },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_career",
    description: "Full profile of one career: tasks and how AI changes each, outlook, pay band, study route and related careers.",
    input_schema: {
      type: "object" as const,
      properties: { id: { type: "string" } },
      required: ["id"],
      additionalProperties: false,
    },
  },
  {
    name: "check_requirements",
    description:
      "Compare what the student has told us with one programme's published requirements. Preliminary, never an admissions decision. Pass only details the student gave (in the chat or profile); leave the rest out, never guess.",
    input_schema: {
      type: "object" as const,
      properties: {
        id: { type: "string", description: "Programme id." },
        average_grade: { type: "number", description: "Overall diploma average on the Bulgarian 2-6 scale." },
        subject_grades: {
          type: "array",
          maxItems: 30,
          items: { type: "object", properties: { subject: { type: "string", description: "Subject name in English." }, grade: { type: "number" } }, required: ["subject", "grade"], additionalProperties: false },
        },
        language_tests: {
          type: "array",
          maxItems: 10,
          items: { type: "object", properties: { test: { type: "string", enum: languageTests }, score: { type: "number" } }, required: ["test", "score"], additionalProperties: false },
        },
        diploma: { type: "string", enum: ["bulgarian", "ib", "foreign"], description: "Leave out if unknown." },
        eu_citizen: { type: "boolean", description: "Leave out if unknown." },
        tests_taken: { type: "array", maxItems: 10, items: { type: "string" }, description: "Admission tests already taken, e.g. a matura or a university entrance exam." },
      },
      required: ["id"],
      additionalProperties: false,
    },
  },
  {
    name: "compare_costs",
    description: "Yearly tuition, estimated living costs, other fees and the total for one to four programmes, side by side. The total is missing when tuition isn't verified.",
    input_schema: { type: "object" as const, properties: { ids: idsSchema(4) }, required: ["ids"], additionalProperties: false },
  },
  {
    name: "get_deadlines",
    description: "All dates for up to twelve programmes, each marked upcoming, passed, conflicting or not verified, with intake, time zone, source and suggested reminder points for confirmed dates.",
    input_schema: { type: "object" as const, properties: { ids: idsSchema(12) }, required: ["ids"], additionalProperties: false },
  },
  {
    name: "request_human_review",
    description:
      "Offer a button that reports a problem with one programme's data to the GetThatDegree team (wrong, missing or conflicting information). Nothing is sent until the student reads it and presses the button, so never say it was reported.",
    input_schema: {
      type: "object" as const,
      properties: {
        id: { type: "string", description: "Programme id." },
        field: { type: "string", enum: [...reportFields] },
        message: { type: "string", description: "One or two sentences for our team on what to check, in the student's language. No personal details." },
      },
      required: ["id", "field", "message"],
      additionalProperties: false,
    },
  },
  {
    name: "get_role_guidance",
    description: "Load the detailed working instructions of another student-support role when the request needs it and it isn't already loaded.",
    input_schema: {
      type: "object" as const,
      properties: { role: { type: "string", enum: studentRoles.map((r) => r.id) } },
      required: ["role"],
      additionalProperties: false,
    },
  },
  {
    name: "suggest_action",
    description:
      "Offer the student a button to do something in the app. Nothing happens until they press it. Use only when it clearly helps, at most two per reply. Kinds: shortlist (add a programme to their shortlist), start_application (start tracking an application for a programme), save_career (save a career).",
    input_schema: {
      type: "object" as const,
      properties: {
        kind: { type: "string", enum: ["shortlist", "start_application", "save_career"] },
        id: { type: "string", description: "Programme id, or career id for save_career." },
      },
      required: ["kind", "id"],
      additionalProperties: false,
    },
  },
];

const str = (v: unknown, max = 200) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined);
const int = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : undefined);

function words(query: string | undefined) {
  return (query ?? "")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length > 1);
}

/** Share of query words found in the haystack; 1 when there is no query. */
function score(haystack: string, query: string[]) {
  if (query.length === 0) return 1;
  const h = haystack.toLowerCase();
  return query.filter((w) => h.includes(w)).length / query.length;
}

const num = (v: unknown, min: number, max: number) => (typeof v === "number" && v >= min && v <= max ? v : undefined);
const objects = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => Boolean(x) && typeof x === "object") : []);

function programmesFrom(v: unknown, max: number): Programme[] {
  const ids = Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string"))].slice(0, max) : [];
  return ids.map((id) => getProgramme(id)).filter((p) => p !== undefined);
}

const programmeLabel = (p: Programme) => `${p.name} · ${getUniversity(p.universityId).name}`;
const programmePage = (p: Programme): Source => ({ path: `/programmes/${p.id}`, label: programmeLabel(p), ...(p.lastVerified && { checkedAt: p.lastVerified }) });

/** The official pages behind some evidence, one entry per page with its latest check. */
function evidenceSources(p: Programme, evidence: Evidence[], max = 5): Source[] {
  const pages = new Map<string, Source>();
  for (const e of evidence) {
    if (!/^https:\/\//.test(e.url)) continue;
    const seen = pages.get(e.url);
    if (!seen || (seen.checkedAt ?? "") < e.checkedAt) pages.set(e.url, { path: e.url, label: e.title || getUniversity(p.universityId).name, external: true, checkedAt: e.checkedAt });
  }
  // Without a record there is only the official site, and nobody has checked it.
  return pages.size ? [...pages.values()].slice(0, max) : [{ path: p.sourceUrl, label: getUniversity(p.universityId).name, external: true }];
}

/** Upcoming confirmed closing dates, one per round, or why there is none. */
function applicationDeadlines(p: Programme, today: string): string | { label: string; date: string; intake: string; for: string }[] {
  const closing = (p.record?.dates ?? []).filter((d) => d.type === "application_close");
  const next = closing
    .filter((d) => !d.conflict && effectiveDateStatus(d, today) === "confirmed")
    .sort((a, b) => a.date!.localeCompare(b.date!))
    .map((d) => ({ label: d.label, date: d.date!, intake: d.intake, for: d.applicantCategory }));
  if (next.length) return next.slice(0, 4);
  if (closing.some((d) => d.conflict)) return "conflicting: official pages disagree";
  return closing.length && closing.every((d) => effectiveDateStatus(d, today) === "expired") ? "passed for this intake" : NOT_VERIFIED;
}

const data = (value: unknown) => wrapData(JSON.stringify(value), "uniplatform");
/** Reply to the model for anything that needs the student's press. Never worded as done. */
const PROPOSED = "Proposed only: the student now sees a button. Nothing has been changed, saved or sent, and it won't be unless they press it. Say that you added a button, not that it's done.";

const countryWithoutDates = (c: (typeof countryFacts)[number]) => ({ ...c, lastVerified: undefined, status: undefined });

export type FitLabel = "strong_fit" | "possible_fit" | "needs_information" | "not_currently_matching" | "cannot_compare";

/** §5.3 label from the row-by-row comparison. Anything unverified keeps it below a strong fit. */
export function requirementCheck(p: Programme, details: ProfileDetails, today: string) {
  const { rows, headline } = compareWithProfile(p, details);
  const main = rows.filter((r) => r.requirement.mandatory !== "optional" && r.requirement.type !== "document");
  const missing = missingFacts(p, today).filter((m) => !m.includes("tuition"));
  const has = (status: ComparisonStatus) => main.some((r) => r.status === status);
  const label: FitLabel =
    main.length === 0
      ? "cannot_compare"
      : has("appears_not_met")
        ? "not_currently_matching"
        : has("unknown")
          ? "needs_information"
          : has("requires_university_confirmation") || missing.some((m) => /entry requirements|language/.test(m))
            ? "possible_fit"
            : "strong_fit";
  return {
    programme: { id: p.id, name: p.name, university: getUniversity(p.universityId).name, intake: p.intake },
    label,
    labelNote:
      label === "cannot_compare"
        ? "We hold no comparable published requirement, so nothing can be said about fit yet."
        : "Guidance from published requirements only. Preliminary, not an admissions decision; the university decides.",
    summary: `${headline.title}. ${headline.text}`,
    comparison: rows.map((r) => ({
      requirement: r.label,
      published: r.requirement.summary,
      mandatory: r.requirement.mandatory,
      applicantCategory: r.requirement.applicantCategory,
      result: r.status,
      detail: r.detail,
      source: r.source ?? NOT_VERIFIED,
    })),
    notVerified: missing,
    upcomingApplicationDeadlines: applicationDeadlines(p, today),
    dataStatus: dataStatus(p, today),
    checkedAt: p.lastVerified ?? NOT_VERIFIED,
    officialPage: p.record?.admissionsUrl ?? p.sourceUrl,
  };
}

const fail = (content: string): ToolOutcome => ({ content, sources: [], isError: true });

export function runAssistantTool(name: string, input: Record<string, unknown>, today: string): ToolOutcome {
  switch (name) {
    case "search_programmes": {
      const q = words(str(input.query));
      const country = str(input.country);
      const field = str(input.field);
      const level = str(input.level) as StudyLevel | undefined;
      const language = str(input.language)?.toLowerCase();
      const maxTuition = int(input.max_tuition_eur);
      const limit = Math.min(Math.max(int(input.limit) ?? 8, 1), 12);
      const hits = programmes
        .map((p) => {
          const u = getUniversity(p.universityId);
          return { p, u, s: score(`${p.name} ${p.field} ${subjectsOf(p).map((id) => getSubject(id)!.label).join(" ")} ${p.fieldId} ${u.name} ${u.city} ${u.country}`, q) };
        })
        .filter(
          ({ p, u, s }) =>
            s >= 0.5 &&
            (!country || u.country === country) &&
            (!field || p.fieldId === field) &&
            (!level || p.level === level) &&
            (!language || p.language.toLowerCase().includes(language)),
        )
        // Unknown tuition sorts after known tuition: it is not a low price.
        .sort((a, b) => b.s - a.s || (a.p.tuitionEurPerYear ?? Infinity) - (b.p.tuitionEurPerYear ?? Infinity) || a.p.name.localeCompare(b.p.name));
      const matches = hits.filter(({ p }) => maxTuition === undefined || (p.tuitionEurPerYear !== null && p.tuitionEurPerYear <= maxTuition)).slice(0, limit);
      const toCheck = maxTuition === undefined ? [] : hits.filter(({ p }) => p.tuitionEurPerYear === null).slice(0, limit);
      if (matches.length + toCheck.length === 0) return { content: "No programmes match. Try fewer filters.", sources: [] };
      const row = ({ p, u }: (typeof hits)[number]) => ({
        id: p.id,
        name: p.name,
        university: u.name,
        city: u.city,
        country: u.country,
        level: p.level,
        language: languageFact(p),
        intake: p.intake,
        tuitionEurPerYearForBulgarians: p.tuitionEurPerYear === null ? NOT_VERIFIED : tuitionFee(p.record)?.isMaximum ? `up to ${p.tuitionEurPerYear}, depending on income` : p.tuitionEurPerYear,
        upcomingApplicationDeadlines: applicationDeadlines(p, today),
        dataStatus: dataStatus(p, today),
        checkedAt: p.lastVerified ?? NOT_VERIFIED,
      });
      return {
        content: data(
          maxTuition === undefined
            ? { matches: matches.map(row) }
            : { withinBudget: matches.map(row), tuitionNotVerified: toCheck.map(row), note: "Programmes under tuitionNotVerified may cost more than the budget. Say so." },
        ),
        sources: [...matches, ...toCheck].map(({ p }) => programmePage(p)),
      };
    }

    case "get_programme": {
      const p = getProgramme(str(input.id) ?? "");
      if (!p) return fail("Unknown programme id. Use search_programmes first.");
      const route = routeFor(p, getUniversity(p.universityId).country);
      const r = p.record;
      const calculator = scoreFormulas.some((f) => f.programmeIds.includes(p.id)) ? `/score#${p.id}` : null;
      return {
        content: data({ ...programmeFacts(p, today), ...(calculator && { admissionScoreCalculator: { path: calculator, note: "Send the student here to work out their score. Never calculate it yourself or say whether it is enough." } }), routeSteps: { name: route.name, steps: route.steps.map((s) => s.title), note: "general steps for this route, not dates" } }),
        sources: [programmePage(p), ...(calculator ? [{ path: calculator, label: "Admission score calculator" }] : []), ...evidenceSources(p, r ? [...r.requirements, ...r.fees, ...r.dates].flatMap((x) => x.evidence) : [])],
      };
    }

    case "check_requirements": {
      const p = getProgramme(str(input.id) ?? "");
      if (!p) return fail("Unknown programme id. Use search_programmes first.");
      const details: ProfileDetails = {
        averageGrade: num(input.average_grade, 2, 6),
        grades: objects(input.subject_grades).flatMap((g) => {
          const subject = str(g.subject, 60);
          const grade = num(g.grade, 2, 6);
          return subject && grade ? [{ subject, grade }] : [];
        }),
        languages: objects(input.language_tests).flatMap((l, i) => {
          const test = languageTests.find((x) => x === l.test);
          const score = num(l.score, 0, 1000);
          return test && score !== undefined && validLanguageScore(test, score) ? [{ id: String(i), test, score, date: "" }] : [];
        }),
        tests: (Array.isArray(input.tests_taken) ? input.tests_taken : []).flatMap((x, i) => {
          const test = str(x, 60);
          return test ? [{ id: String(i), test, status: "taken" as const }] : [];
        }),
        activities: [],
        ...((input.diploma === "ib" || input.diploma === "foreign") && { schoolType: input.diploma }),
        ...(typeof input.eu_citizen === "boolean" && { euCitizen: input.eu_citizen }),
      };
      return { content: data(requirementCheck(p, details, today)), sources: [programmePage(p), ...evidenceSources(p, p.record?.requirements.flatMap((q) => q.evidence) ?? [])] };
    }

    case "compare_costs": {
      const list = programmesFrom(input.ids, 4);
      if (list.length === 0) return fail("No known programme ids. Use search_programmes first.");
      return {
        content: data(list.map(costFacts)),
        sources: list.flatMap((p) => [programmePage(p), ...evidenceSources(p, p.record?.fees.flatMap((f) => f.evidence) ?? [], 2)]),
      };
    }

    case "get_deadlines": {
      const list = programmesFrom(input.ids, 12);
      if (list.length === 0) return fail("No known programme ids. Use search_programmes first.");
      return {
        content: data({ today, programmes: list.map((p) => deadlineFacts(p, today)), note: "Reminder points are our recommendation, not official dates, and nothing is scheduled." }),
        sources: list.flatMap((p) => [programmePage(p), ...evidenceSources(p, p.record?.dates.flatMap((d) => d.evidence) ?? [], 2)]),
      };
    }

    case "request_human_review": {
      const p = getProgramme(str(input.id) ?? "");
      if (!p) return fail("Unknown programme id.");
      const message = str(input.message, MAX_REPORT_CHARS);
      if (!message) return fail("The report needs a short message.");
      const field = reportFields.find((f) => f === input.field) ?? "other";
      return { content: PROPOSED, sources: [], action: { kind: "report", id: p.id, label: programmeLabel(p), field, message } };
    }

    case "get_role_guidance": {
      const role = getStudentRole(str(input.role) ?? "");
      if (!role) return fail("That role isn't available here.");
      return { content: `Guidance for ${role.name}: ${role.mission}\n${role.instructions}`, sources: [] };
    }

    case "get_country": {
      const c = getCountry(str(input.country) ?? "");
      if (!c) return fail("Unknown country.");
      return {
        content: data({ note: "Approximate country-level orientation, not checked against this year's official pages. Never quote it as a programme's fee or deadline.", ...countryWithoutDates(c), mainRoutes: c.mainRoutes.map((r) => getRoute(r).name), programmesInCatalogue: programmes.filter((p) => getUniversity(p.universityId).country === c.name).length }),
        sources: [
          { path: `/countries/${c.id}`, label: c.name },
          { path: c.sourceUrl, label: `${c.name}: official site`, external: true },
        ],
      };
    }

    case "search_scholarships": {
      const q = words(str(input.query));
      const country = str(input.country);
      const level = str(input.level);
      const field = str(input.field);
      const today = new Date().toISOString().slice(0, 10);
      const plain = makeT({});
      const hits = scholarships
        .map((s) => ({ s, score: score(`${s.name} ${s.provider} ${s.who ?? ""} ${s.covers ?? ""} ${s.countries.join(" ")}`, q) }))
        .filter(
          ({ s, score }) =>
            score >= 0.5 &&
            (!country || s.countries.includes(country)) &&
            (!level || s.levels.includes(level as StudyLevel)) &&
            (!field || s.fields === "any" || s.fields.includes(field as FieldId)),
        )
        .sort((a, b) => b.score - a.score)
        .slice(0, 8)
        .map(({ s }) => s);
      if (hits.length === 0) return { content: "No scholarships match. Try fewer filters.", sources: [] };
      return {
        content: data({
          note: "Each fact is quoted from an official page on the date in checkedOn. Conditions change every round: tell the student to confirm on the official page. An award is never guaranteed.",
          scholarships: hits.map((s) => ({
            id: s.id,
            name: s.name,
            provider: s.provider,
            kind: s.kind,
            countries: s.countries,
            levels: s.levels,
            fields: s.fields,
            openToBulgarianCitizens: openToBulgarians(s),
            basis: s.basis,
            who: s.who,
            covers: s.covers,
            amount: awardText(s, plain, "en") ?? NOT_VERIFIED,
            deadline: deadlineOf(s, today),
            conditions: conditionsOf(s).map((r) => r.summary),
            documents: documentsOf(s).map((r) => r.summary),
            officialPage: s.url,
            checkedOn: s.checkedAt,
          })),
        }),
        sources: [
          { path: "/scholarships", label: "Scholarship finder" },
          ...hits.slice(0, 4).map((s) => (s.who ? { path: `/scholarships/${s.id}`, label: s.name, checkedAt: s.checkedAt } : { path: s.url, label: s.name, external: true })),
        ],
      };
    }

    case "search_careers": {
      const q = words(str(input.query));
      const field = str(input.field);
      const outlook = str(input.outlook);
      const hits = careers
        .map((c) => ({ c, s: score(`${c.title} ${c.summary} ${c.fields.join(" ")} ${c.tasks.map((t) => t.task).join(" ")}`, q) }))
        .filter(({ c, s }) => s >= 0.5 && (!field || c.fields.includes(field as FieldId)) && (!outlook || c.outlook.bg === outlook || c.outlook.eu === outlook))
        .sort((a, b) => b.s - a.s)
        .slice(0, 8)
        .map(({ c }) => c);
      if (hits.length === 0) return { content: "No careers match.", sources: [] };
      return {
        content: data(hits.map((c) => ({ id: c.id, title: c.title, summary: c.summary, outlook: c.outlook, ai: { exposure: c.ai.exposure, tendency: c.ai.tendency, note: c.ai.note }, fields: c.fields }))),
        sources: hits.slice(0, 5).map((c) => ({ path: `/careers/${c.id}`, label: c.title })),
      };
    }

    case "get_career": {
      const c = getCareer(str(input.id) ?? "");
      if (!c) return fail("Unknown career id. Use search_careers first.");
      return { content: data(c), sources: [{ path: `/careers/${c.id}`, label: c.title }] };
    }

    case "suggest_action": {
      const kind = str(input.kind) as ProposedAction["kind"] | undefined;
      const id = str(input.id) ?? "";
      if (kind === "save_career") {
        const c = getCareer(id);
        if (!c) return fail("Unknown career id.");
        return { content: PROPOSED, sources: [], action: { kind, id, label: c.title } };
      }
      if (kind === "shortlist" || kind === "start_application") {
        const p = getProgramme(id);
        if (!p) return fail("Unknown programme id.");
        return {
          content: PROPOSED,
          sources: [],
          action: { kind, id, label: `${p.name} · ${getUniversity(p.universityId).name}` },
        };
      }
      return fail("Unknown action kind.");
    }
  }
  return fail(`Unknown tool ${name}.`);
}

/** Short description of the catalogue for the system prompt. */
export const catalogueOverview = `Catalogue: ${programmes.length} programmes in ${catalogCountries.length} countries (${catalogCountries.join(", ")}); ${scholarships.length} scholarships and grants; ${careers.length} careers; country guides for ${countryFacts.length} countries. Fields: ${fields.map((f) => `${f.id} (${f.label})`).join(", ")}.`;
