// Limits of the application systems, checked against everything the student is
// applying to. Each warning names the rule's own page. Nothing is blocked: the
// student may know something we don't.

import { getProgramme, getUniversity } from "@/lib/catalog";
import { hasAcceptedPlace } from "@/lib/offers";
import { routeFor } from "@/lib/routes";
import type { StudentState } from "@/lib/student-state";
import { isOpenApplication, targetRound } from "@/lib/tasks";
import type { Programme } from "@/lib/types";
import { isSubmitted } from "@/lib/application-status";

export type Guardrail = {
  id: string;
  /** "stop" breaks a rule of the system; "warn" is a likely problem. */
  level: "stop" | "warn";
  text: string;
  vars?: Record<string, string | number>;
  source?: string;
  /** Programmes it is about. Empty = the whole plan. */
  programmeIds: string[];
};

const source = {
  ucas: "https://www.ucas.com/applying/applying-to-university/filling-in-your-ucas-application",
  nl: "https://www.studyinnl.org/plan-your-stay/how-to-apply",
  studielink: "https://www.uu.nl/en/bachelors/general-information/how-to-apply/application-procedure",
  dk: "https://studyindenmark.dk/study-options/how-to-apply",
  fi: "https://www.studyinfinland.fi/news-events/January-2027-joint-application",
  se: "https://www.universityadmissions.se/en/apply-to-bachelors/provide-application-documents-bachelors/students-in-their-final-year-of-upper-secondary-studies/",
};

const ukMedicine = /\b(medicine|dentistry|dental surgery|veterinary)\b/i;
const nlMedicine = /\b(medicine|dentistry|dental hygiene|oral hygiene|physiotherapy)\b/i;

/** The national 15 January deadline exists only for numerus fixus programmes. */
export function isNumerusFixus(p: Programme) {
  const closing = (p.record?.dates ?? []).filter((d) => d.type === "application_close" && d.date);
  return closing.length > 0 && closing.every((d) => d.date!.slice(5) === "01-15");
}

/** `extra` is a programme the student is about to add. */
export function guardrails(state: StudentState, today: string, extra?: string): Guardrail[] {
  const current = state.applications.filter(isOpenApplication);
  const ids = [...new Set([...current.map((a) => a.programmeId), ...(extra ? [extra] : [])])];
  const all = ids.flatMap((id) => {
    const programme = getProgramme(id);
    if (!programme || programme.level !== "bachelor") return [];
    const university = getUniversity(programme.universityId);
    return [{ programme, university, route: routeFor(programme, university.country).id }];
  });
  const on = (route: string) => all.filter((x) => x.route === route);
  const idsOf = (list: typeof all) => list.map((x) => x.programme.id);
  const out: Guardrail[] = [];
  const graduated = state.details.grade !== undefined && state.details.grade >= 13;

  const uk = on("ucas");
  if (uk.length > 5) out.push({ id: "ucas-5", level: "stop", text: "UCAS allows 5 choices a year and your plan has {n}. Drop the ones you want least.", vars: { n: uk.length }, source: source.ucas, programmeIds: idsOf(uk) });
  const ukMed = uk.filter((x) => ukMedicine.test(x.programme.name));
  if (ukMed.length > 4) out.push({ id: "ucas-medicine", level: "stop", text: "Only 4 of your 5 UCAS choices can be in medicine, dentistry or veterinary science.", source: source.ucas, programmeIds: idsOf(ukMed) });
  const oxbridge = uk.filter((x) => /\b(Oxford|Cambridge)\b/.test(x.university.name));
  if (new Set(oxbridge.map((x) => x.university.id)).size > 1) out.push({ id: "oxbridge", level: "stop", text: "You can't apply to both Oxford and Cambridge in the same year. Choose one.", source: source.ucas, programmeIds: idsOf(oxbridge) });

  const nl = on("studielink");
  if (nl.length > 4) out.push({ id: "studielink-4", level: "stop", text: "Studielink allows 4 applications at a time and your plan has {n}.", vars: { n: nl.length }, source: source.studielink, programmeIds: idsOf(nl) });
  const fixus = nl.filter((x) => isNumerusFixus(x.programme));
  if (fixus.length > 2) out.push({ id: "fixus-2", level: "stop", text: "You can apply to at most 2 numerus fixus programmes a year and your plan has {n}.", vars: { n: fixus.length }, source: source.nl, programmeIds: idsOf(fixus) });
  for (const kind of ["medicine", "dentistry", "dental hygiene", "physiotherapy"]) {
    const same = fixus.filter((x) => nlMedicine.exec(x.programme.name)?.[0].toLowerCase() === kind);
    if (same.length > 1) out.push({ id: `fixus-${kind.replace(" ", "-")}`, level: "stop", text: "In the Netherlands you can apply for {subject} at only one university a year.", vars: { subject: kind }, source: source.nl, programmeIds: idsOf(same) });
  }

  const dk = on("optagelse");
  if (dk.length > 8) out.push({ id: "dk-8", level: "stop", text: "optagelse.dk takes at most 8 programmes and your plan has {n}.", vars: { n: dk.length }, source: source.dk, programmeIds: idsOf(dk) });
  const fi = on("fi");
  if (fi.length > 6) out.push({ id: "fi-6", level: "stop", text: "Finland's joint application takes at most 6 programmes and your plan has {n}.", vars: { n: fi.length }, source: source.fi, programmeIds: idsOf(fi) });

  // Sweden gives out first-round places in April, before a Bulgarian pupil has a diploma.
  const early = graduated ? [] : on("se").filter((x) => {
    const { round, open } = targetRound(x.programme, today);
    return open && round!.date < "2027-03-01" && round!.date > "2026-09-01";
  });
  if (early.length) out.push({ id: "se-round", level: "warn", text: "Still in 12th grade? In Sweden's January round, places are given out before you have a diploma, so your chance is small. Plan for the round from 15 March to 15 April.", source: source.se, programmeIds: idsOf(early) });

  const ch = on("ch");
  if (ch.length && !graduated && !all.some((x) => x.route === "bg-direct"))
    out.push({ id: "ch-proof", level: "warn", text: "Swiss universities also want proof that a Bulgarian university has admitted you to the same subject. Add a Bulgarian university to your plan.", programmeIds: idsOf(ch) });

  const accepted = current.filter(hasAcceptedPlace);
  if (accepted.length > 1) out.push({ id: "accepted", level: "warn", text: "You marked {n} places as accepted. Keep one and decline the others, so that you don't lose a deposit or block someone else's place.", vars: { n: accepted.length }, programmeIds: accepted.map((a) => a.programmeId) });

  // One late decision shouldn't leave a student with nothing.
  if (current.length > 0 && !extra) {
    const closed = current.filter((a) => {
      const p = getProgramme(a.programmeId);
      return p && !isSubmitted(a.status) && targetRound(p, today).round !== undefined && !targetRound(p, today).open;
    });
    if (closed.length) out.push({ id: "closed", level: "warn", text: closed.length === 1 ? "The deadline of 1 application you haven't sent has passed. Ask if you can still apply, or remove it." : "The deadlines of {n} applications you haven't sent have passed. Ask if you can still apply, or remove them.", vars: { n: closed.length }, programmeIds: closed.map((a) => a.programmeId) });
  }
  return out;
}

/** Warnings that concern one programme. */
export const guardrailsFor = (state: StudentState, today: string, programmeId: string, extra = false) =>
  guardrails(state, today, extra ? programmeId : undefined).filter((g) => g.id !== "closed" && g.programmeIds.includes(programmeId));
