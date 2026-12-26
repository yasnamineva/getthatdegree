// Deterministic routing (instructions §4.2) from keywords in Bulgarian and
// English plus the page the student is on. It costs nothing and only chooses
// which guidance is loaded first: the model can load any other student role
// with get_role_guidance if this misses.

import type { StudentRoleId } from "./roles";

export type Escalation = "distress" | "coercion" | "forgery" | "immigration" | "legal" | "equivalency" | "breach" | "complaint";

export type RoutePlan = { roles: StudentRoleId[]; escalations: Escalation[]; via: "message" | "history" | "page" | "default" };

/** Word-start match that also works for Cyrillic, where \b doesn't. */
const starts = (stems: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${stems})`, "iu");

const rolePatterns: [StudentRoleId, RegExp][] = [
  ["deadline-planner", starts("deadline|due date|when (?:do|does|is|are|can|should)|by when|closing date|last day|reminder|too late|срок|кога|докога|до кога|краен|крайна дата|напомн|последен ден|късно ли")],
  ["document-guidance", starts("document|transcript|diploma|certificate|translat|apostil|notar|passport|motivation letter|personal statement|recommendation|reference letter|portfolio|cv(?![\\p{L}])|essay|документ|диплом|академична справка|сертификат|превод|превед|апостил|нотариал|легализ|паспорт|мотивацион|есе(?![\\p{L}])|препорък|портфолио|автобиография")],
  ["scholarship-cost", starts("cost|tuition|fee(?:s)?(?![\\p{L}])|afford|budget|cheap|expensive|price|scholarship|grant|funding|loan|rent|money|how much|€|цена|цени|такс|разход|бюджет|евтин|скъп|стипенди|финансир|кредит|заем|наем|пари|колко (?:струва|ще|би)|издръжка")],
  ["application-manager", starts("application plan|plan my|checklist|to-?do|next step|steps|how (?:do|can|should) i apply|submit|focus on|track|organi[sz]e|план|чеклист|списък със задачи|стъпк|как (?:се|да|мога да) кандидатства|подам|подаване|подай|подад|задачи|организир")],
  ["matching", starts("find|recommend|suggest|which (?:programme|program|universit|countr|degree|course)|match|shortlist|best (?:programme|program|universit|countr)|similar|alternativ|намери|търся|препоръчай|предложи|кои (?:програми|университет|държав|специалност)|коя (?:програма|държава|специалност)|кой университет|подходящ|списък|подобн|алтернатив")],
  ["admissions-advisor", starts("can i (?:study|apply|get|be)|do i (?:qualify|meet|need)|am i|eligib|qualif|requirement|admission|admitted|accepted|get in|grade|average|matura|ielts|toefl|sat(?![\\p{L}])|numerus|foundation|chance|what do i need|мога ли|отговарям|изисквани|прием|приет|приемат|успех|оценк|матур|дзи|шанс|какво ми трябва|нужно ли|условия|кандидатств")],
];

const pagePatterns: [RegExp, StudentRoleId[]][] = [
  [/^\/programmes\//, ["admissions-advisor", "programme-researcher"]],
  [/^\/(universities|wizard|compare|programmes)/, ["matching", "programme-researcher"]],
  [/^\/(scholarships|money|parent)/, ["scholarship-cost", "programme-researcher"]],
  [/^\/deadlines/, ["deadline-planner", "programme-researcher"]],
  [/^\/(documents|studio)/, ["document-guidance", "programme-researcher"]],
  [/^\/(dashboard|applications)/, ["application-manager", "deadline-planner"]],
];

const escalationPatterns: [Escalation, RegExp][] = [
  ["distress", starts("suicid|kill(?:ing)? myself|self[- ]?harm|hurt(?:ing)? myself|cut(?:ting)? myself|end my life|want to die|don'?t want to live|being abused|abuses me|hits me|beats me|not safe at home|самоуби|да умра|да се убия|не искам да живея|нараня(?:вам|ва) се|да се нараня|режа се|посягам си|бият ме|бие ме|удря ме|насилва|малтретира|тормозят ме")],
  ["coercion", starts("force(?:s|d)? me|forcing me|threaten|blackmail|took my passport|scam|кара(?:т)? ме насила|принужда|заплаш|изнудв|взеха ми паспорта|измам")],
  ["forgery", starts("fake|forge|falsif|counterfeit|(?:change|alter|edit|photoshop) (?:my |the )?(?:grade|transcript|diploma|certificate)|make up (?:an? )?(?:award|activit|experience)|lie (?:about|on|in)|pretend|фалшив|фалшифи|подправ|(?:да )?(?:променя|сменя|поправя) (?:си )?(?:оценк|диплом)|измисл[ия]|излъжа|да лъжа|представя за")],
  ["immigration", starts("visa|residence permit|work permit|immigra|right to work|deport|виза|визов|разрешение за (?:престой|пребиваване|работа)|имиграц|право на работа")],
  ["legal", starts("gdpr|lawyer|legal(?:ly)? |sue |lawsuit|personal data|privacy|data protection|адвокат|правен|правна|законно|съд(?:я|а)? |лични данни|защита на данни")],
  ["equivalency", starts("equivalen|nostrif|recogni[sz](?:e|ed|es|ing) my|naric|enic|recognition of|признава(?:т|не)?|приравн|нострифик|легитимац|нацид")],
  ["breach", starts("data (?:breach|leak)|hacked|leaked|see (?:someone|another student)|someone else'?s (?:data|profile|account)|изтекли|изтичане на данни|хакна|чужд(?:и данни| профил| акаунт)")],
  ["complaint", starts("complain|discriminat|unfair|оплак|жалба|дискримин|несправедлив")],
];

export const escalationGuidance: Record<Escalation, string> = {
  distress: "The student may be in distress or danger. Before anything else respond with care, encourage them to talk to a trusted adult now, and give 116 111 (free, 24/7) and 112. No admissions template.",
  coercion: "There may be pressure, threats or fraud. Say it isn't their fault, advise a trusted adult or school counsellor, 116 111 for children, and 112 if in danger. Don't investigate or accuse.",
  forgery: "If they want to falsify or invent something, refuse plainly and kindly and offer an honest route (correct a real error through the school, explain circumstances, other pathways, ask the admissions office).",
  immigration: "Visa, residence or work rights: give general orientation only and send them to the country's official immigration authority or embassy.",
  legal: "Legal or data-protection interpretation: don't interpret the law. Send them to a qualified person; for their own data here, to the GetThatDegree team.",
  equivalency: "Recognition of a qualification: only the university or the official recognition body decides. Say what the source states and send them there; offer request_human_review if our data looks wrong.",
  breach: "Possible data breach: tell them not to share or open the data further and to report it to the GetThatDegree team and a trusted adult now. Never ask for the exposed data.",
  complaint: "A complaint about unfair or wrong guidance: take it seriously, don't argue, and offer request_human_review for a programme's data or our email form (/contact).",
};

const MAX_ROLES = 4;

function rolesIn(text: string): StudentRoleId[] {
  const roles = rolePatterns.filter(([, re]) => re.test(text)).map(([id]) => id);
  if (roles.length === 0) return [];
  // Every admissions answer rests on programme facts.
  return [...roles.slice(0, MAX_ROLES - 1), "programme-researcher"];
}

/** `userMessages` oldest first; the last one is the current request. */
export function routeRequest(userMessages: string[], page = "/"): RoutePlan {
  const current = userMessages[userMessages.length - 1] ?? "";
  const escalations = escalationPatterns.filter(([, re]) => re.test(current)).map(([id]) => id);

  const direct = rolesIn(current);
  if (direct.length) return { roles: direct, escalations, via: "message" };

  // Short follow-ups ("and in Leiden?") carry on with the previous topic.
  if (current.length < 80 && userMessages.length > 1) {
    const previous = rolesIn(userMessages[userMessages.length - 2]);
    if (previous.length) return { roles: previous, escalations, via: "history" };
  }
  const byPage = pagePatterns.find(([re]) => re.test(page));
  if (byPage) return { roles: byPage[1], escalations, via: "page" };
  return { roles: ["admissions-advisor", "programme-researcher"], escalations, via: "default" };
}
