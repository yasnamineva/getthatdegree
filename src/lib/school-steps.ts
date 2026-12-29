// What a 12th-grader in Bulgaria does at school, whichever university they
// choose. The same tasks appear in every application and share one status.

import { matura, maturaSource } from "@/lib/matura";
import type { ResponsibleParty } from "@/lib/evidence";

export type SchoolStep = {
  id: string;
  title: string;
  detail: string;
  who?: ResponsibleParty;
  /** Official date for the class of 2027. */
  on?: string;
  /** Exam and result days pass by themselves; only real duties can be missed. */
  event?: boolean;
  source: string;
  checkedAt?: string;
  abroadOnly?: boolean;
};

/** Prefix of shared tasks; their status is stored once, not per application. */
export const SCHOOL_PREFIX = "school:";
const SHARED_OWNER = "all";

/** Where a task's status is saved: once for school tasks, else per application. */
export const taskKey = (programmeId: string, taskId: string) => `${taskId.startsWith(SCHOOL_PREFIX) ? SHARED_OWNER : programmeId}:${taskId}`;

const nacid = "https://apostille.bg";

export const schoolSteps: SchoolStep[] = [
  {
    id: "interim",
    title: "Ask your school for a certificate with your grades",
    detail: "You don't have a diploma yet, so universities look at your grades so far. Ask the school office for an official document with your grades from grades 8 to 12, a signature and a stamp. Ask early: before the holidays the office is busy.",
    who: "school",
    source: "https://www.mon.bg",
    abroadOnly: true,
  },
  {
    id: "matura-signup",
    title: "Choose your second matura and sign up",
    detail: "You sign up at your school from 4 to 19 February 2027. Check first which second matura your universities count. You can also add extra maturas of your choice.",
    on: matura.signUpTo,
    source: maturaSource.url,
    checkedAt: maturaSource.checkedAt,
  },
  {
    id: "matura-bulgarian",
    title: "Matura in Bulgarian Language and Literature",
    detail: "Starts at 8:30. Bring your ID card and the exam note from school.",
    on: matura.bulgarian,
    event: true,
    source: maturaSource.url,
    checkedAt: maturaSource.checkedAt,
  },
  {
    id: "matura-second",
    title: "Second compulsory matura",
    detail: "Starts at 8:30. Extra maturas are from 26 May to 2 June.",
    on: matura.second,
    event: true,
    source: maturaSource.url,
    checkedAt: maturaSource.checkedAt,
  },
  {
    id: "matura-results",
    title: "Check your matura results",
    detail: "They come out by 10 June. If you failed or missed one, sign up for the August session from 21 June to 2 July. Tell your universities at once: many need your diploma before then.",
    on: matura.results,
    event: true,
    source: maturaSource.url,
    checkedAt: maturaSource.checkedAt,
  },
  {
    id: "diploma",
    title: "Collect your diploma and check every line",
    detail: "Your school gives it out after the results and tells you the day. Compare names, birth date and grades with your ID card and mark book: a mistake is much easier to fix before you send it anywhere. Take the certificate for the first stage of upper secondary school (after 10th grade) too.",
    who: "school",
    source: "https://www.mon.bg",
  },
  {
    id: "diploma-abroad",
    title: "Get your diploma ready for abroad",
    detail: "Check what your university wants: usually a translation, in some countries an apostille first. Then send the final diploma by its deadline. If time is short, book the translator before the results.",
    who: "translator",
    source: nacid,
    abroadOnly: true,
  },
];
