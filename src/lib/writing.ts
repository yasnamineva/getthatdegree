// Writing Studio (M7): document formats, brainstorm prompts and rule-based
// checks. The checks give feedback on the student's own writing; nothing
// here writes text for them. Formats change between cycles, so each carries
// a source to confirm against.

import { getProgramme, getUniversity, universities } from "@/lib/catalog";
import { makeT, type T } from "@/i18n/translate";
import type { Activity, Letter, LetterKind } from "@/lib/types";

export type LetterFormat = {
  kind: LetterKind;
  label: string;
  description: string;
  /** Limits apply to the whole text unless sections are given. */
  maxWords?: number;
  minWords?: number;
  maxChars?: number;
  /** Separate answers, e.g. the UCAS question-based statement. */
  sections?: { id: string; label: string; minChars?: number }[];
  structure: string[];
  source?: string;
};

export const formats: Record<LetterKind, LetterFormat> = {
  motivation: {
    kind: "motivation",
    label: "Motivation letter",
    description: "The standard European letter: why this programme, why this university, why you. Usually one page.",
    minWords: 400,
    maxWords: 800,
    structure: [
      "Opening: what you want to study and the spark behind it, in one or two sentences",
      "Academic preparation: subjects, projects or results that prove readiness",
      "Beyond the classroom: one or two experiences, with what you learned",
      "Why this programme and university: specific courses, teaching style or research",
      "Goals: where the degree leads, and a short close",
    ],
  },
  scholarship: {
    kind: "scholarship",
    label: "Scholarship essay",
    description: "Answers why you deserve the award and what you'll do with it. Read the funder's criteria first.",
    minWords: 300,
    maxWords: 600,
    structure: [
      "Mirror the funder's criteria (merit, need, leadership, field)",
      "Concrete evidence for each criterion",
      "How the award changes what you can do, and how you'll give back",
    ],
  },
  ucas: {
    kind: "ucas",
    label: "UCAS personal statement",
    description: "One statement for all five UCAS choices, written as answers to three questions. Confirm the current format on UCAS before submitting.",
    maxChars: 4000,
    sections: [
      { id: "q1", label: "Why do you want to study this course or subject?", minChars: 350 },
      { id: "q2", label: "How have your qualifications and studies helped you prepare for this course or subject?", minChars: 350 },
      { id: "q3", label: "What else have you done to prepare outside of education, and why are these experiences useful?", minChars: 350 },
    ],
    structure: [
      "Keep it about the subject, not one university: all five choices read it",
      "Show, don't tell: each claim backed by a book, project, result or experience",
      "Reflect: say what each experience taught you about the subject",
    ],
    source: "https://www.ucas.com/applying/applying-to-university/writing-your-personal-statement",
  },
  supplemental: {
    kind: "supplemental",
    label: "Supplemental answer",
    description: "Short university-specific questions such as \"Why us?\". Check each university's own limit.",
    maxWords: 300,
    structure: ["Answer the exact question asked", "Be specific to this university: name courses, labs, societies or places"],
  },
  referee: {
    kind: "referee",
    label: "Notes for my referee",
    description: "A brief for the teacher writing your reference: what you're applying for and the evidence they may not know. Share it with them for review.",
    sections: [
      { id: "r1", label: "What I'm applying for, where, and the deadline for the reference", minChars: 80 },
      { id: "r2", label: "Achievements and results my referee may not know about", minChars: 150 },
      { id: "r3", label: "Qualities I hope they can confirm, each with an example from their lessons", minChars: 150 },
      { id: "r4", label: "Anything else they should know (context, circumstances, how to submit)" },
    ],
    structure: [
      "Ask early: give your referee at least three to four weeks",
      "Be factual: dates, results, rankings, links to work",
      "Suggest examples they saw themselves; they decide what to write",
      "Say how the reference is submitted (UCAS, Common App, email or letter) and in which language",
    ],
  },
  "common-app": {
    kind: "common-app",
    label: "Common App essay",
    description: "A personal essay for US colleges on one of the Common App prompts. It's about who you are, not your CV.",
    minWords: 250,
    maxWords: 650,
    structure: [
      "Pick one moment, place or idea and go deep rather than wide",
      "Let the reader see you think: reflection matters more than achievement",
      "End with what changed in you, not a summary",
    ],
    source: "https://www.commonapp.org/apply/essay-prompts",
  },
};

export const brainstorm: Record<LetterKind, { id: string; prompt: string; hint: string }[]> = {
  motivation: [
    { id: "spark", prompt: "When did you first get interested in this subject?", hint: "A specific moment beats \"since I was a child\"." },
    { id: "evidence", prompt: "What have you done that shows this interest?", hint: "Projects, olympiads, books, courses, work. Pick from your activities." },
    { id: "learned", prompt: "What did one of those experiences teach you?", hint: "A skill, a surprise, a question you still have." },
    { id: "why-here", prompt: "What exactly attracts you to this programme?", hint: "Name a module, method, professor's research area or city advantage." },
    { id: "goal", prompt: "Where do you want this degree to take you?", hint: "A direction is enough; it doesn't have to be a job title." },
  ],
  ucas: [
    { id: "spark", prompt: "What about the subject excites you right now?", hint: "An idea, problem or debate within it." },
    { id: "school", prompt: "Which school subjects or projects prepared you?", hint: "Link each to a skill the course needs." },
    { id: "beyond", prompt: "What have you read, watched, built or done outside school?", hint: "Say what each taught you about the subject." },
  ],
  "common-app": [
    { id: "moment", prompt: "Describe a moment that changed how you see something.", hint: "Small and specific works best." },
    { id: "values", prompt: "What do you care about that your grades don't show?", hint: "Think of what you do when nobody asks you to." },
    { id: "growth", prompt: "How are you different now from a year ago?", hint: "Reflection is the heart of the essay." },
  ],
  scholarship: [
    { id: "criteria", prompt: "Which of the funder's criteria do you meet best?", hint: "Copy their criteria list in, then match evidence to it." },
    { id: "impact", prompt: "What will the scholarship make possible?", hint: "Be concrete and honest about need where relevant." },
  ],
  supplemental: [{ id: "specific", prompt: "Three things only this university offers you", hint: "Look at the programme page and course catalogue." }],
  referee: [
    { id: "who", prompt: "Who knows your work best, and in which subject?", hint: "A teacher of a subject related to your course is usually strongest." },
    { id: "moments", prompt: "Which moments in their lessons showed you at your best?", hint: "A project, a question you asked, help you gave classmates." },
  ],
};

export function newLetter(kind: LetterKind, programmeIds: string[], now: string): Letter {
  return {
    id: Math.random().toString(36).slice(2, 10),
    kind,
    title: formats[kind].label,
    programmeIds,
    body: "",
    notes: {},
    updatedAt: now,
    versions: [],
  };
}

/** Full text of a letter; sectioned formats join their answers. */
export function letterText(letter: Letter) {
  const sections = formats[letter.kind].sections;
  if (!sections) return letter.body;
  return sections.map((s) => letter.notes[`section:${s.id}`] ?? "").filter(Boolean).join("\n\n");
}

export const countWords = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0);

export type Check = { level: "good" | "tip" | "warning"; title: string; detail?: string };

const genericPhrases = [
  "since i was a child",
  "ever since i was",
  "i have always been passionate",
  "i have always been fascinated",
  "my passion for",
  "from a young age",
  "in today's world",
  "in today's society",
  "prestigious university",
  "world-renowned",
  "i am a hard-working",
  "hardworking person",
  "dream come true",
  "i believe that i am the perfect",
];

function sentences(text: string) {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const english = makeT({});

/** Rule-based feedback on the student's draft. Pass `t` to get it in the UI language. */
export function checkLetter(letter: Letter, activities: Activity[], t: T = english, locale = "en"): Check[] {
  const num = (n: number) => n.toLocaleString(locale === "bg" ? "bg-BG" : "en-GB");
  const format = formats[letter.kind];
  const text = letterText(letter);
  const lower = text.toLowerCase();
  const words = countWords(text);
  const checks: Check[] = [];

  if (!text.trim()) return [{ level: "tip", title: t("Start with the brainstorm"), detail: t("Answer the prompts first; the draft gets much easier.") }];

  // Length.
  if (format.maxChars && text.length > format.maxChars)
    checks.push({
      level: "warning",
      title: t("Over the {n}-character limit", { n: num(format.maxChars) }),
      detail: t("{n} characters to cut.", { n: num(text.length - format.maxChars) }),
    });
  if (format.maxWords && words > format.maxWords)
    checks.push({ level: "warning", title: t("Over {n} words", { n: format.maxWords }), detail: t("{n} words to cut.", { n: words - format.maxWords }) });
  if (format.minWords && words < format.minWords)
    checks.push({
      level: "tip",
      title: t("Shorter than usual"),
      detail: t("Most texts of this kind ({kind}) are at least {min} words; you have {n}.", { kind: t(format.label), min: format.minWords, n: words }),
    });
  for (const s of format.sections ?? []) {
    const len = (letter.notes[`section:${s.id}`] ?? "").length;
    if (s.minChars && len < s.minChars)
      checks.push({
        level: "tip",
        title: t("Answer {n} is short", { n: s.id.slice(1) }),
        detail: t("At least {min} characters is expected; you have {n}.", { min: s.minChars, n: len }),
      });
  }

  // Clichés.
  const cliches = genericPhrases.filter((p) => lower.includes(p));
  if (cliches.length)
    checks.push({
      level: "warning",
      title: t("Generic phrases"),
      detail: t('Admissions readers see these constantly: "{phrases}". Replace them with a specific example.', { phrases: cliches.join('", "') }),
    });

  // Tailoring: wrong university names are the classic copy-paste mistake.
  const targetUnis = new Set(
    letter.programmeIds.map((id) => getProgramme(id)).filter((p) => p !== undefined).map((p) => getUniversity(p.universityId).id),
  );
  const mentioned = universities.filter((u) => lower.includes(u.name.toLowerCase()));
  const wrong = mentioned.filter((u) => !targetUnis.has(u.id));
  if (wrong.length && targetUnis.size)
    checks.push({
      level: "warning",
      title: t("Mentions another university"),
      detail: t("This text names {names}, but it's linked to a different university. Check for copy-paste.", { names: wrong.map((u) => u.name).join(", ") }),
    });
  if (letter.kind === "motivation" || letter.kind === "supplemental") {
    const missing = [...targetUnis].map((id) => getUniversity(id)).filter((u) => !lower.includes(u.name.toLowerCase()));
    if (targetUnis.size === 1 && missing.length)
      checks.push({
        level: "tip",
        title: t("Not yet tailored"),
        detail: t("Say why {university} specifically: a course, method or opportunity you can't get elsewhere.", { university: missing[0].name }),
      });
    else if (targetUnis.size > 1 && letter.kind === "motivation")
      checks.push({
        level: "tip",
        title: t("Shared across universities"),
        detail: t("One motivation letter for several universities usually reads generic. Duplicate it and tailor each copy."),
      });
  }
  if (letter.kind === "ucas" && mentioned.length)
    checks.push({ level: "warning", title: t("Names a university"), detail: t("All five UCAS choices read the same statement, so keep it about the subject.") });

  // Evidence.
  const used = activities.filter((a) => a.title && lower.includes(a.title.toLowerCase().split(/[,(]/)[0].trim().slice(0, 24)));
  if (used.length) checks.push({ level: "good", title: t("Backed by your activities"), detail: t("You draw on {activities}.", { activities: used.map((a) => a.title).join(", ") }) });
  else if (activities.length)
    checks.push({
      level: "tip",
      title: t("Use your evidence"),
      detail:
        activities.length === 1
          ? t("Your profile lists 1 activity. Mention it by name if it's relevant.")
          : t("Your profile lists {n} activities. Mention the most relevant one by name.", { n: activities.length }),
    });
  if (/\d/.test(text)) checks.push({ level: "good", title: t("Concrete details"), detail: t("Numbers, dates and results make claims believable.") });

  // Style.
  const sents = sentences(text);
  const long = sents.filter((s) => countWords(s) > 35);
  if (long.length)
    checks.push({
      level: "tip",
      title: long.length === 1 ? t("1 very long sentence") : t("{n} very long sentences", { n: long.length }),
      detail: t('Over 35 words: "{sentence}…"', { sentence: long[0].slice(0, 80) }),
    });
  const iStarts = sents.filter((s) => /^i\b/i.test(s)).length;
  if (sents.length >= 6 && iStarts / sents.length > 0.4)
    checks.push({
      level: "tip",
      title: t('Many sentences start with "I"'),
      detail: t("{n} of {total}. Vary the openings so it reads less like a list.", { n: iStarts, total: sents.length }),
    });
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim()).length;
  if (!format.sections && words > 250 && paragraphs < 3)
    checks.push({ level: "tip", title: t("Add paragraph breaks"), detail: t("Three to five paragraphs make the structure easy to follow.") });

  if (!checks.some((c) => c.level === "warning"))
    checks.unshift({ level: "good", title: t("No major problems found"), detail: t("Automated checks only. Ask a teacher or adviser to read it too.") });
  return checks;
}
