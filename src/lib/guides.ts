// The guides (tutorials). Texts are written separately in each language in
// src/data/guides. What programmes and scholarships ask for is never typed into a
// guide: it comes from the sourced records, so the source check keeps it right.

import cv from "@/data/guides/cv";
import examDates from "@/data/guides/entrance-exam-dates";
import numerusFixus from "@/data/guides/numerus-fixus";
import stillOpen from "@/data/guides/still-open";
import medicine from "@/data/guides/medicine-in-english";
import motivation from "@/data/guides/motivation-letter";
import portfolio from "@/data/guides/portfolio";
import recommendation from "@/data/guides/recommendation-letter";
import scholarshipEssay from "@/data/guides/scholarship-essay";
import type { GuideContent } from "@/data/guides/types";
import ucas from "@/data/guides/ucas-personal-statement";
import interview from "@/data/guides/university-interview";
import type { DateRecord, Evidence, RequirementRecord } from "@/lib/evidence";
import { getUniversity } from "@/lib/catalog";
import { countriesByRegion } from "@/lib/countries";
import { confirmedDates, isConfirmedDate, type DeadlineItem } from "@/lib/deadlines";
import type { FieldId, LetterKind, Programme } from "@/lib/types";

export type GuideExercise =
  /** Prompts whose answers open in the studio. */
  | { kind: "letter"; letter: LetterKind }
  | { kind: "checklist"; items: string; href?: string }
  | { kind: "interview" };

export type Guide = {
  slug: string;
  photo: string;
  /** Last real change to the text. */
  updated: string;
  content: GuideContent;
  exercise: GuideExercise;
  /** Finds the requirements this guide helps with, in our English summaries. */
  asksFor?: RegExp;
  /** Shows the programmes in one country that choose among applicants and close on this day. */
  closing?: { country: string; date: string };
  /** Lists the bachelor's programmes in Europe that close after this day. Move the day forward as months pass. */
  openAfter?: string;
  /** Compares the English-taught bachelor's programmes of one field in the EU. */
  compares?: FieldId;
  /** Shows the dates of the maturas and the entrance exams in Bulgaria. */
  examDates?: true;
};

const updated = "2026-12-26";

export const guides: Guide[] = [
  { slug: "entrance-exam-dates", photo: "exam-writing", updated: "2026-12-29", content: examDates, exercise: { kind: "checklist", items: "examDates" }, examDates: true },
  { slug: "netherlands-numerus-fixus", photo: "country-netherlands", updated: "2026-12-28", content: numerusFixus, exercise: { kind: "checklist", items: "numerusFixus" }, closing: { country: "Netherlands", date: "2027-01-15" } },
  { slug: "deadlines-after-january", photo: "calendar-writing", updated: "2026-12-28", content: stillOpen, exercise: { kind: "checklist", items: "stillOpen" }, openAfter: "2027-01-15" },
  { slug: "medicine-in-english", photo: "medical-students", updated: "2026-12-29", content: medicine, exercise: { kind: "checklist", items: "medicine" }, compares: "medicine" },
  { slug: "motivation-letter", photo: "guide-letter", updated, content: motivation, exercise: { kind: "letter", letter: "motivation" }, asksFor: /motivation(al)? (letter|statement|essay)|letter of motivation|statement of purpose|personal letter/i },
  { slug: "portfolio", photo: "guide-portfolio", updated, content: portfolio, exercise: { kind: "checklist", items: "portfolio" }, asksFor: /portfolio/i },
  { slug: "cv", photo: "documents", updated, content: cv, exercise: { kind: "checklist", items: "cv", href: "/studio/cv" }, asksFor: /\bCV\b|résumé|\bresume\b/ },
  { slug: "ucas-personal-statement", photo: "country-united-kingdom", updated, content: ucas, exercise: { kind: "letter", letter: "ucas" }, asksFor: /personal statement[^.]*UCAS|UCAS[^.]*personal statement/i },
  { slug: "recommendation-letter", photo: "meeting", updated, content: recommendation, exercise: { kind: "letter", letter: "referee" }, asksFor: /recommendation letter|letters? of recommendation|(academic|teacher|your|a|two|one) references?\b|recommendations?\b(?! procedure)/i },
  { slug: "university-interview", photo: "meeting", updated, content: interview, exercise: { kind: "interview" }, asksFor: /\binterviews?\b/i },
  { slug: "scholarship-essay", photo: "guide-essay", updated, content: scholarshipEssay, exercise: { kind: "letter", letter: "scholarship" }, asksFor: /\bessay\b/i },
];

export const getGuide = (slug: string) => guides.find((g) => g.slug === slug);

/** "It does not read motivation letters" is not a request for one. */
const refused = /(does not|doesn't|do not|don't) (read|accept|need|use|consider)|not (required|needed|considered)/i;

const asked = (g: Guide, r: RequirementRecord) => r.status === "sourced" && r.mandatory !== "optional" && r.type !== "academic" && r.type !== "subject" && Boolean(g.asksFor?.test(r.summary)) && !refused.test(r.summary);

/** The guide for one requirement of a programme, if we have one. */
export function guideForRequirement(r: RequirementRecord) {
  return guides.find((g) => g.slug !== "scholarship-essay" && asked(g, r));
}

export type GuideNeed = { programme: Programme; requirement: RequirementRecord };

/** Programmes whose official page asks for what this guide explains. */
export function programmesAsking(g: Guide, programmes: Programme[]): GuideNeed[] {
  if (g.slug === "scholarship-essay") return [];
  return programmes.flatMap((programme) => {
    const requirement = programme.record?.requirements.find((r) => asked(g, r));
    return requirement ? [{ programme, requirement }] : [];
  });
}

export type Closing = { programme: Programme; selection: RequirementRecord; source: Evidence; deadline: DeadlineItem; next: (DateRecord & { date: string })[] };

/** Programmes for a guide's `closing` table, with what follows the deadline. Only confirmed dates. */
export function programmesClosing(g: Guide, programmes: Programme[]): Closing[] {
  if (!g.closing) return [];
  const { country, date } = g.closing;
  return programmes.flatMap((programme) => {
    if (getUniversity(programme.universityId).country !== country) return [];
    const dates = programme.record?.dates.filter((d): d is DateRecord & { date: string } => d.status === "confirmed" && d.date !== null) ?? [];
    const close = dates.find((d) => isConfirmedDate(d) && d.type === "application_close" && d.date === date);
    const selection = programme.record?.requirements.find((r) => r.type === "selection" && r.status === "sourced");
    if (!close || !selection) return [];
    return [{ programme, selection, source: close.evidence[0], deadline: confirmedDates(programme).find((d) => d.id === close.id)!, next: dates.filter((d) => d.date > date).sort((a, b) => a.date.localeCompare(b.date)) }];
  });
}

export type OpenRow = { date: string; label: string; applicants: string; university: ReturnType<typeof getUniversity>; programmes: Programme[]; source: Evidence; deadline: DeadlineItem };

// Dates that don't apply to a Bulgarian citizen applying on their own.
const notForUs = /need a visa$|non-EU|outside the EU|representatives/i;
// Steps for people who have already applied or sat the test.
const lateStep = /^last day to choose/i;
const europe = new Set(countriesByRegion.europe.map((c) => c.name));

/** Application deadlines for bachelor's programmes in Europe after `openAfter` and not before `from`, earliest first. Programmes of one university with the same deadline share a row. */
export function openRows(g: Guide, programmes: Programme[], from = ""): OpenRow[] {
  if (!g.openAfter) return [];
  const after = g.openAfter;
  const rows = new Map<string, OpenRow>();
  for (const programme of programmes) {
    const university = getUniversity(programme.universityId);
    if (programme.level !== "bachelor" || !europe.has(university.country)) continue;
    for (const d of programme.record?.dates ?? []) {
      if (d.type !== "application_close" || !isConfirmedDate(d) || d.date! <= after || d.date! < from || d.date! > `${after.slice(0, 4)}-09-30` || notForUs.test(d.applicantCategory) || lateStep.test(d.label)) continue;
      const key = [d.date, university.id, d.label, d.applicantCategory].join("|");
      const row = rows.get(key);
      if (row) row.programmes.push(programme);
      else rows.set(key, { date: d.date!, label: d.label, applicants: d.applicantCategory, university, programmes: [programme], source: d.evidence[0], deadline: confirmedDates(programme).find((x) => x.id === d.id)! });
    }
  }
  return [...rows.values()].sort((a, b) => a.date.localeCompare(b.date) || a.university.name.localeCompare(b.university.name));
}

export type Compared = { programme: Programme; country: string; how: RequirementRecord[]; dates: DeadlineItem[]; source: Evidence };

const outsideEu = new Set(["United Kingdom", "Switzerland", "Norway", "Turkey"]);
const isCompared = (g: Guide, p: Programme) => {
  const { country } = getUniversity(p.universityId);
  return p.fieldId === g.compares && p.level === "bachelor" && p.language === "English" && (country === "Bulgaria" || europe.has(country)) && !outsideEu.has(country);
};

/** Programmes for a guide's `compares` table, cheapest first: how each chooses its students and which confirmed dates are still ahead. */
export function comparedProgrammes(g: Guide, programmes: Programme[]): Compared[] {
  if (!g.compares) return [];
  return programmes
    .filter((p) => isCompared(g, p))
    .flatMap((programme) => {
      const sourced = programme.record?.requirements.filter((r) => r.status === "sourced" && r.mandatory !== "optional") ?? [];
      const first = (type: RequirementRecord["type"]) => sourced.find((r) => r.type === type);
      const how = [first("admission_test"), first("interview")].filter((r) => r !== undefined);
      if (how.length === 0) how.push(...[first("selection")].filter((r) => r !== undefined));
      const source = how[0]?.evidence[0] ?? programme.record?.fees[0]?.evidence[0];
      if (!source) return [];
      const dates = confirmedDates(programme)
        .filter((d) => (d.kind === "application_close" || d.kind === "selection") && d.date > g.updated && !notForUs.test(d.applicantCategory ?? "") && !lateStep.test(d.label))
        .sort((a, b) => a.date.localeCompare(b.date));
      return [{ programme, country: getUniversity(programme.universityId).country, how, dates, source }];
    })
    .sort((a, b) => (a.programme.tuitionEurPerYear ?? Infinity) - (b.programme.tuitionEurPerYear ?? Infinity) || a.programme.name.localeCompare(b.programme.name));
}

/** The guide that compares this programme with similar ones. */
export const comparingGuide = (p: Programme) => guides.find((g) => g.compares && isCompared(g, p));

/** Guides for the documents and interviews a scholarship asks for. */
export function guidesFor(s: { requirements: RequirementRecord[] }) {
  return guides.filter((g) => s.requirements.some((r) => (r.type === "document" || r.type === "interview" || r.type === "selection") && asked(g, r)) || (g.slug === "scholarship-essay" && s.requirements.some((r) => r.type === "document" && /motivation letter|essay|answers/i.test(r.summary))));
}
