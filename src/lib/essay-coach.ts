// Ethical AI essay coach (ROADMAP §14, after CollegeVine Sage / College EssAI,
// with the line drawn where universities draw it: feedback yes, ghost-writing
// no). The coach quotes the student's own sentences and comments on them; it
// never supplies replacement text. Every use is recorded on the letter so the
// student can show exactly how AI was involved.

import type { QaNote } from "@/lib/agents/qa";

export const COACH_FOCUSES = ["overall", "structure", "fit", "evidence", "opening", "clarity"] as const;
export type CoachFocus = (typeof COACH_FOCUSES)[number];

export const focusLabels: Record<CoachFocus, { label: string; hint: string }> = {
  overall: { label: "Overall", hint: "The big picture: what works and the three things to fix first." },
  structure: { label: "Structure and flow", hint: "Order, paragraphing and whether each part earns its place." },
  fit: { label: "Why this programme", hint: "Is it specific to the programme and university, or could it go anywhere?" },
  evidence: { label: "Evidence", hint: "Claims backed by real examples, results and reflection." },
  opening: { label: "Opening and ending", hint: "Does the first paragraph pull the reader in, and does the end land?" },
  clarity: { label: "Clarity and language", hint: "Long sentences, vague words, tone and grammar patterns." },
};

export type CoachComment = {
  /** Exact excerpt from the student's text (verified server-side). */
  quote: string;
  kind: "strength" | "issue" | "question";
  comment: string;
};

export type CoachFeedback = {
  summary: string;
  comments: CoachComment[];
  /** Open questions that help the student think, not answers. */
  questions: string[];
  /** Up to three priorities, most important first. */
  nextSteps: string[];
  /** Automatic cautions about the feedback itself (src/lib/agents/qa.ts). */
  cautions?: QaNote[];
};

export type CoachLogEntry = { at: string; focus: CoachFocus; words: number; comments: number };

export const MIN_WORDS_FOR_COACH = 60;
export const MAX_CHARS_FOR_COACH = 12_000;

const squash = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();

/** Keeps only comments whose quote really is in the text, so nothing the AI wrote can pose as the student's. */
export function verifiedComments(text: string, comments: CoachComment[]): CoachComment[] {
  const haystack = squash(text);
  return comments.filter((c) => c.quote.trim().length >= 3 && haystack.includes(squash(c.quote)));
}

/** Finds a quote in the original text, tolerant of whitespace differences. Returns [start, end) or null. */
export function locateQuote(text: string, quote: string): [number, number] | null {
  const words = quote.trim().split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (words.length === 0) return null;
  const match = new RegExp(words.join("\\s+"), "i").exec(text);
  return match ? [match.index, match.index + match[0].length] : null;
}

/** Plain statement the student can paste into an application's AI-use declaration. */
export function aiUseStatement(log: CoachLogEntry[], format: (iso: string) => string, t: (key: string, vars?: Record<string, string | number>) => string) {
  if (log.length === 0) return t("I wrote this text myself without AI assistance.");
  const first = format(log[0].at);
  const last = format(log[log.length - 1].at);
  return t(
    "I wrote this text myself. I used GetThatDegree's AI coach for feedback {n} times between {first} and {last}. The coach commented on my drafts and asked questions; it did not write, rewrite or translate any part of the text.",
    { n: log.length, first, last },
  );
}
