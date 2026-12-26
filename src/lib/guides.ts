// The guides (tutorials). Texts are written separately in each language in
// src/data/guides. What programmes and scholarships ask for is never typed into a
// guide: it comes from the sourced records, so the source check keeps it right.

import cv from "@/data/guides/cv";
import motivation from "@/data/guides/motivation-letter";
import portfolio from "@/data/guides/portfolio";
import recommendation from "@/data/guides/recommendation-letter";
import scholarshipEssay from "@/data/guides/scholarship-essay";
import type { GuideContent } from "@/data/guides/types";
import ucas from "@/data/guides/ucas-personal-statement";
import interview from "@/data/guides/university-interview";
import type { RequirementRecord } from "@/lib/evidence";
import type { LetterKind, Programme } from "@/lib/types";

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
};

const updated = "2026-12-26";

export const guides: Guide[] = [
  { slug: "motivation-letter", photo: "guide-letter", updated, content: motivation, exercise: { kind: "letter", letter: "motivation" }, asksFor: /motivation(al)? (letter|statement|essay)|letter of motivation|statement of purpose|personal letter/i },
  { slug: "portfolio", photo: "guide-portfolio", updated, content: portfolio, exercise: { kind: "checklist", items: "portfolio" }, asksFor: /portfolio/i },
  { slug: "cv", photo: "documents", updated, content: cv, exercise: { kind: "checklist", items: "cv", href: "/studio/cv" }, asksFor: /\bCV\b|résumé|\bresume\b/ },
  { slug: "ucas-personal-statement", photo: "country-united-kingdom", updated, content: ucas, exercise: { kind: "letter", letter: "ucas" }, asksFor: /personal statement[^.]*UCAS|UCAS[^.]*personal statement/i },
  { slug: "recommendation-letter", photo: "guide-reference", updated, content: recommendation, exercise: { kind: "letter", letter: "referee" }, asksFor: /recommendation letter|letters? of recommendation|(academic|teacher|your|a|two|one) references?\b|recommendations?\b(?! procedure)/i },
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

/** Guides for the documents and interviews a scholarship asks for. */
export function guidesFor(s: { requirements: RequirementRecord[] }) {
  return guides.filter((g) => s.requirements.some((r) => (r.type === "document" || r.type === "interview" || r.type === "selection") && asked(g, r)) || (g.slug === "scholarship-essay" && s.requirements.some((r) => r.type === "document" && /motivation letter|essay|answers/i.test(r.summary))));
}
