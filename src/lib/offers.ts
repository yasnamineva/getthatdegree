// Offers and the decision (M12). Modelled on UCAS firm/insurance replies, the
// US 1 May National Candidate Reply Date and the post-offer trackers in IDP Live
// and ApplyBoard. Reply rules and work-rights notes are summaries that change
// often: they are marked needs-review and link to the official source.

import { estimate, degree } from "@/lib/budget";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { getCountry } from "@/lib/countries";
import type { Application, StudentState } from "@/lib/student-state";
import type { RouteId, VerificationStatus } from "@/lib/types";

export type OfferCondition = { id: string; text: string; due?: string; met: boolean };

export type OfferDetails = {
  /** Date the student must reply by (YYYY-MM-DD). */
  replyBy?: string;
  /** Deposit to secure the place, in EUR. */
  deposit?: number;
  depositDue?: string;
  /** Scholarship or fee waiver offered, EUR per year. */
  scholarship?: number;
  conditions: OfferCondition[];
  ucasChoice?: "firm" | "insurance" | null;
  /** The student's own 1–5 ratings for the decision helper. */
  ratings?: { course?: number; life?: number };
  notes?: string;
};

export const offersMeta = { lastVerified: "2026-11-05", status: "needs-review" as VerificationStatus };

/** Belongs in the offers inbox: an offer, a taken place or a waiting-list place. */
const inInbox = (a: Application) => a.status === "offer_received" || a.status === "enrolled" || isWaitlisted(a);

export const isWaitlisted = (a: Application) => a.status === "awaiting_decision" && a.outcome === "waitlisted";

/** The student told us they took this place. */
export const hasAcceptedPlace = (a: Application) => a.status === "enrolled" || (a.status === "offer_received" && a.outcome === "accepted");

export function offerApplications(state: StudentState) {
  return state.applications.filter((a) => inInbox(a) && getProgramme(a.programmeId));
}

export function offerFor(state: StudentState, programmeId: string): OfferDetails {
  return state.offers[programmeId] ?? { conditions: [] };
}

export type ReplyRule = { title: string; text: string; source: string };

/** How replying works on each route. English keys; translate at render. */
export const replyRules: Partial<Record<RouteId, ReplyRule>> & { default: ReplyRule } = {
  ucas: {
    title: "UCAS: one firm, one insurance",
    text: "Once all your decisions are in, choose one firm place and, if you like, one insurance place with lower conditions. All other offers are declined automatically. For 2027 you reply by 5 May if your last decision came by 31 March, by 2 June if it came by 12 May, and by 21 July if it came by 14 July. If you miss your date, UCAS declines every offer for you.",
    source: "https://www.ucas.com/replies",
  },
  "common-app": {
    title: "US: commit by 1 May",
    text: "Most US colleges ask you to commit by 1 May with an enrolment deposit. Pay a deposit at one college only, and decline the others so waitlisted students can get a place. Early Decision offers are binding.",
    source: "https://www.nacacnet.org/",
  },
  studielink: {
    title: "Netherlands: accept in Studielink",
    text: "Confirm your place in Studielink. A numerus fixus offer must be accepted within two weeks, or it passes to the next applicant. After accepting, finish the university's enrolment steps and pay the tuition fee.",
    source: "https://www.studyinnl.org/plan-your-stay/how-to-apply",
  },
  "uni-assist": {
    title: "Germany: accept, then enrol",
    text: "The admission letter (Zulassungsbescheid) gives a date to accept and enrol (Immatrikulation). Enrolment usually needs your documents, proof of health insurance and the semester contribution.",
    source: "https://www.study-in-germany.de/en/plan-your-studies/requirements/",
  },
  "de-direct": {
    title: "Germany: accept, then enrol",
    text: "The admission letter (Zulassungsbescheid) gives a date to accept and enrol (Immatrikulation). Enrolment usually needs your documents, proof of health insurance and the semester contribution.",
    source: "https://www.study-in-germany.de/en/plan-your-studies/requirements/",
  },
  ouac: {
    title: "Ontario: respond on OUAC",
    text: "Accept one offer on OUAC by the date in the offer. Ontario universities can't make you reply before 1 June unless you applied for an early programme.",
    source: "https://www.ouac.on.ca/",
  },
  "bg-direct": {
    title: "Bulgaria: confirm after the ranking",
    text: "Got your first choice? Enrol by the date announced. Got a lower one? Enrol, or stay in the next ranking by handing in your original diploma and a declaration. If you do neither, you lose the place. Each university publishes its own rules, so read them before the first ranking.",
    source: "https://www.uni-sofia.bg/index.php/bul/novini/novini_i_s_bitiya/p_rvo_klasirane_na_kandidat_studentite_za_uchebnata_2026_2027_g_v_sofijskiya_universitet",
  },
  default: {
    title: "Reply by the date in your offer",
    text: "Accept in the university's portal or by the method in the offer letter, pay any deposit, and decline the offers you won't take so others can get those places.",
    source: "",
  },
};

export function replyRuleFor(routeId: RouteId) {
  return replyRules[routeId] ?? replyRules.default;
}

// ---------------------------------------------------------------------------
// Work after graduating (what LeapScholar's 2026 survey found students weigh
// most after cost). Written for EU citizens, the default user.

type WorkRights = { score: number; text: string; source: string };

const eu: WorkRights = {
  score: 3,
  text: "As an EU citizen you can stay and work without a visa.",
  source: "https://europa.eu/youreurope/citizens/work/",
};

const workRights: Record<string, WorkRights> = {
  "united-kingdom": {
    score: 2,
    text: "Graduate visa: a period of work after graduating, currently up to 2 years and being shortened. You need a Student visa first.",
    source: "https://www.gov.uk/graduate-visa",
  },
  usa: {
    score: 1,
    text: "OPT: usually 12 months of work after graduating (up to 36 for STEM). Staying longer needs an employer-sponsored visa.",
    source: "https://studyinthestates.dhs.gov/students/prepare/students-and-employment",
  },
  canada: {
    score: 2,
    text: "Post-graduation work permit: up to 3 years, depending on the length of your programme.",
    source: "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/work/after-graduation.html",
  },
  australia: {
    score: 2,
    text: "Temporary Graduate visa: usually 2 years of work after a bachelor's.",
    source: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/temporary-graduate-485",
  },
  switzerland: {
    score: 3,
    text: "Free movement with the EU: you can stay and work with a residence permit.",
    source: "https://www.sem.admin.ch/sem/en/home/themen/fza_schweiz-eu-efta.html",
  },
  bulgaria: { score: 3, text: "You can work in Bulgaria and anywhere in the EU.", source: "" },
};

export function workRightsFor(countryName: string, euCitizen: boolean): WorkRights {
  const country = getCountry(countryName);
  const id = country?.id ?? "";
  if (workRights[id]) return workRights[id];
  if (country?.euEea) {
    return euCitizen ? eu : { score: 1.5, text: "Work rights after graduating depend on your citizenship. Check the national immigration site.", source: "" };
  }
  return { score: 1.5, text: "Check the national immigration site for work rights after graduating.", source: "" };
}

// ---------------------------------------------------------------------------
// Decision helper: a transparent weighted score, never a recommendation.

export type Factor = "cost" | "certainty" | "work" | "course" | "life";
export type DecisionWeights = Record<Factor, number>;

export const defaultWeights: DecisionWeights = { cost: 2, certainty: 2, work: 1, course: 3, life: 2 };

export const factorLabels: Record<Factor, { label: string; help: string }> = {
  cost: { label: "Cost", help: "Whole-degree cost after any scholarship, from the budget calculator." },
  certainty: { label: "Certainty", help: "Unconditional offers score highest; each unmet condition lowers the score." },
  work: { label: "Work after graduating", help: "How easy it is to stay and work in the country afterwards." },
  course: { label: "Course", help: "Your own rating of the programme content." },
  life: { label: "City and life", help: "Your own rating of the city, campus and how you'd feel living there." },
};

export type ScoredOffer = {
  application: Application;
  offer: OfferDetails;
  title: string;
  university: string;
  country: string;
  degreeCost: number | null;
  /** The fee depends on family income, so the cost is a ceiling: say "up to". */
  costIsMaximum: boolean;
  scholarshipTotal: number;
  netCost: number | null;
  unmet: number;
  work: WorkRights;
  /** 0–1 per factor; null when the student hasn't given that input yet. */
  parts: Record<Factor, number | null>;
  /** Weighted 0–100. */
  total: number;
};

export function scoreOffers(state: StudentState, weights: DecisionWeights = state.decisionWeights ?? defaultWeights): ScoredOffer[] {
  const euCitizen = state.details.euCitizen ?? true;
  const rows = offerApplications(state)
    .filter((a) => !isWaitlisted(a))
    .map((application) => {
      const programme = getProgramme(application.programmeId)!;
      const university = getUniversity(programme.universityId);
      const offer = offerFor(state, programme.id);
      const est = estimate({ kind: "programme", id: programme.id }, euCitizen);
      // No sourced fee means the cost is unknown, not zero.
      const degreeCost: number | null = est ? degree(est) : null;
      const scholarshipTotal = (offer.scholarship ?? 0) * programme.durationYears;
      const netCost = degreeCost === null ? null : Math.max(0, degreeCost - scholarshipTotal);
      const open = offer.conditions.filter((c) => !c.met).length;
      const unmet = application.outcome === "conditional" ? open || 1 : open;
      return {
        application,
        offer,
        title: programme.name,
        university: university.name,
        country: university.country,
        degreeCost,
        costIsMaximum: est?.tuitionIsMaximum ?? false,
        scholarshipTotal,
        netCost,
        unmet,
        work: workRightsFor(university.country, euCitizen),
      };
    });

  // A ceiling can't be ranked against exact costs, so it is shown but not scored.
  const costs = rows.flatMap((r) => (r.netCost === null || r.costIsMaximum ? [] : [r.netCost]));
  const min = Math.min(...costs);
  const max = Math.max(...costs);

  return rows
    .map((r) => {
      const parts: Record<Factor, number | null> = {
        cost: r.netCost === null || r.costIsMaximum ? null : max === min ? 1 : 1 - (r.netCost - min) / (max - min),
        certainty: r.unmet === 0 ? 1 : Math.max(0.2, 0.75 - 0.15 * (r.unmet - 1)),
        work: r.work.score / 3,
        course: r.offer.ratings?.course ? (r.offer.ratings.course - 1) / 4 : null,
        life: r.offer.ratings?.life ? (r.offer.ratings.life - 1) / 4 : null,
      };
      let sum = 0;
      let weight = 0;
      (Object.keys(parts) as Factor[]).forEach((f) => {
        const v = parts[f];
        if (v === null || weights[f] === 0) return;
        sum += v * weights[f];
        weight += weights[f];
      });
      return { ...r, parts, total: weight ? Math.round((sum / weight) * 100) : 0 };
    })
    .sort((a, b) => b.total - a.total);
}

/** UCAS sanity check: an insurance choice should be easier to get than the firm one. */
export function ucasWarnings(state: StudentState): string[] {
  const ucas = offerApplications(state).filter((a) => getProgramme(a.programmeId)?.routeId === "ucas");
  const firm = ucas.find((a) => offerFor(state, a.programmeId).ucasChoice === "firm");
  const insurance = ucas.find((a) => offerFor(state, a.programmeId).ucasChoice === "insurance");
  const warnings: string[] = [];
  if (insurance && !firm) warnings.push("You have an insurance choice but no firm choice yet.");
  if (firm && insurance) {
    const fMin = getProgramme(firm.programmeId)?.entry?.minGradeBg;
    const iMin = getProgramme(insurance.programmeId)?.entry?.minGradeBg;
    if (fMin !== undefined && iMin !== undefined && iMin > fMin) warnings.push("Your insurance choice asks for higher grades than your firm choice, so it may not protect you if you miss your firm conditions.");
  }
  return warnings;
}

/** Dated items the dashboard and calendar can show. */
export function offerDeadlines(state: StudentState) {
  return offerApplications(state).flatMap((a) => {
    const o = offerFor(state, a.programmeId);
    const name = getProgramme(a.programmeId)!.name;
    return [
      o.replyBy && { date: o.replyBy, label: "Reply to offer", programme: name },
      o.depositDue && { date: o.depositDue, label: "Pay deposit", programme: name },
      ...o.conditions.filter((c) => c.due && !c.met).map((c) => ({ date: c.due!, label: c.text, programme: name })),
    ].filter(Boolean) as { date: string; label: string; programme: string }[];
  }).sort((x, y) => x.date.localeCompare(y.date));
}
