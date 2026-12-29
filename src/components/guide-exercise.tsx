"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "@/components/link";
import { useHref, useT } from "@/i18n/client";
import { studentActions } from "@/lib/student-store";
import type { LetterKind } from "@/lib/types";
import { brainstorm, formats, newLetter } from "@/lib/writing";

const buttonClass = "inline-flex min-h-[46px] items-center justify-center rounded-full bg-primary px-6 font-semibold text-white hover:bg-primary-hover";

/** The studio's own prompts. The answers move into a new draft when the student continues. */
export function LetterExercise({ kind }: { kind: LetterKind }) {
  const t = useT();
  const router = useRouter();
  const localHref = useHref();
  const [notes, setNotes] = useState<Record<string, string>>({});
  // A referee brief has its own sections; everything else starts from the brainstorm prompts.
  const prompts =
    kind === "referee"
      ? formats.referee.sections!.map((s) => ({ id: `section:${s.id}`, prompt: s.label, hint: "" }))
      : brainstorm[kind];

  function open() {
    const letter = { ...newLetter(kind, [], new Date().toISOString()), title: t(formats[kind].label), notes };
    studentActions.saveLetter(letter);
    router.push(localHref(`/studio/write?id=${letter.id}`));
  }

  return (
    <div className="mt-5 space-y-5">
      {prompts.map((p) => (
        <label key={p.id} className="block">
          <span className="font-semibold">{t(p.prompt)}</span>
          {p.hint && <span className="mt-0.5 block text-sm text-muted">{t(p.hint)}</span>}
          <textarea
            rows={3}
            maxLength={2000}
            value={notes[p.id] ?? ""}
            onChange={(e) => setNotes({ ...notes, [p.id]: e.target.value })}
            className="mt-2 w-full rounded-[12px] border border-control bg-background px-4 py-3 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </label>
      ))}
      <button type="button" onClick={open} className={buttonClass}>{t("Continue in the studio")}</button>
      <p className="text-sm text-muted">{t("Your answers stay in this browser.")}</p>
    </div>
  );
}

const checklists: Record<string, string[]> = {
  medicine: [
    "I have chosen three to five universities and opened their official pages",
    "I know which subjects each exam covers",
    "I have written down when registration for each exam closes",
    "I know which English certificate I need, or that the university tests English itself",
    "I have worked out the cost for all the years, not only the first",
    "I have checked that the diploma is on the EU list",
  ],
  examDates: [
    "I know which maturas and exams count for each speciality I want",
    "I have chosen my second matura",
    "I have written down when sign-up closes for each exam",
    "None of my exams clash with each other or with the maturas",
    "I know in which city the exam is, or that it is online",
    "I know the fee and how to pay it",
    "I have written down when I apply for the ranking in June or July",
  ],
  stillOpen: [
    "I have chosen three to five programmes with different deadlines",
    "I have opened the official page of each one and written down its dates",
    "I know which programmes have an entrance test and when registration for it closes",
    "I know which language certificate I need and when I can take the test",
    "My diploma or current grades are ready, with a translation if the university asks for one",
    "I have started with the programme that closes first",
  ],
  numerusFixus: [
    "I have read the official page of each programme and written down its dates",
    "I have a Studielink account and my identity is checked",
    "I have chosen at most two programmes with limited places",
    "I have sent the application in Studielink",
    "I have opened the university's own portal and seen which documents it wants",
    "My diploma or current grades are ready, with a translation if the university asks for one",
    "I know the date of the test or the online task and I am free that day",
    "I have also chosen a programme without a fixed number of places",
  ],
  portfolio: [
    "I have written down the page limit, format and deadline of each programme",
    "I show 3 to 5 projects, and they are different from each other",
    "Every project shows how the idea started and changed",
    "At least one project includes something that didn't work",
    "I say what my part was in group work",
    "All photos are sharp, straight and taken in daylight",
    "Someone who doesn't know my work understood each page in 20 seconds",
    "I opened the uploaded file on another device",
  ],
  cv: [
    "It fits on one page, or the length the programme asks for",
    "The scale of my grades is explained",
    "The newest things come first",
    "Every line has a date and a fact",
    "My languages have a level",
    "There is no ID number and no full address",
    "The dates match the application form",
    "It is saved as a PDF with my name in the file name",
  ],
};

export function ChecklistExercise({ items, href }: { items: string; href?: string }) {
  const t = useT();
  const [done, setDone] = useState<string[]>([]);
  const list = checklists[items];
  return (
    <div className="mt-5">
      <ul className="divide-y divide-line overflow-hidden rounded-[18px] border border-line bg-background">
        {list.map((item) => (
          <li key={item}>
            <label className="flex cursor-pointer gap-3 p-4 hover:bg-sand">
              <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-primary" checked={done.includes(item)} onChange={(e) => setDone(e.target.checked ? [...done, item] : done.filter((x) => x !== item))} />
              <span>{t(item)}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="mt-4 font-semibold" aria-live="polite">{done.length === list.length ? t("Everything is ready.") : t("{done} of {n} done", { done: done.length, n: list.length })}</p>
      {href && <Link href={href} className={`mt-4 ${buttonClass}`}>{t("Build my CV")}</Link>}
    </div>
  );
}

const questions = [
  "Why did you choose this programme and not a similar one?",
  "What did you read, watch or build in this subject recently? What did you think of it?",
  "Tell me about a mistake you made and what you did next.",
  "Which part of our programme will be hardest for you?",
  "Describe a time when you disagreed with someone in a group.",
  "What would you like to be able to do in five years?",
  "Explain something from your favourite school subject to a ten-year-old.",
  "What will you do if we don't accept you?",
  "Why do you want to study in this country?",
  "What question did you hope we would ask?",
];
const SECONDS = 120;

export function InterviewExercise() {
  const t = useT();
  const [index, setIndex] = useState<number | null>(null);
  const [left, setLeft] = useState(SECONDS);

  useEffect(() => {
    if (index === null) return;
    const timer = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [index]);

  function next() {
    setIndex(index === null ? 0 : (index + 1) % questions.length);
    setLeft(SECONDS);
  }

  return (
    <div className="mt-5 rounded-[18px] border border-line bg-background p-6">
      {index !== null && (
        <>
          <p className="text-sm font-semibold text-plum">{t("Question {n} of {total}", { n: index + 1, total: questions.length })}</p>
          <p lang="en" aria-live="polite" className="mt-2 font-serif text-2xl font-bold leading-snug">{questions[index]}</p>
          <p className="mt-4 font-serif text-3xl font-bold tabular-nums text-primary" role="timer">
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
          </p>
          {left === 0 && <p className="mt-1 text-sm">{t("Time is up. Finish your sentence and go to the next one.")}</p>}
        </>
      )}
      <button type="button" onClick={next} className={`${index === null ? "" : "mt-5"} ${buttonClass}`}>{index === null ? t("Start with the first question") : t("Next question")}</button>
    </div>
  );
}
