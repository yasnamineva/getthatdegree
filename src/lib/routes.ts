// Application-route templates (ROADMAP M6). A programme inherits the steps of
// its route; offsets are counted from the programme's application deadline.
// Processes change every cycle: everything here is "needs-review" until an
// adviser checks it against the official source for the current intake.

import type { RouteId, VerificationStatus } from "@/lib/types";

export type RouteStep = {
  id: string;
  title: string;
  detail: string;
  /** Days relative to the programme's application deadline (negative = before). No offset: no fixed date. */
  offsetDays?: number;
};

export type ApplicationRoute = {
  id: RouteId;
  name: string;
  url: string;
  description: string;
  /** How many choices this route allows and how they are grouped. */
  choices: string;
  fees: string;
  steps: RouteStep[];
  lastVerified: string;
  status: VerificationStatus;
};

const reviewed = { lastVerified: "2026-10-30", status: "needs-review" as const };

export const routes: Record<RouteId, ApplicationRoute> = {
  "bg-direct": {
    id: "bg-direct",
    name: "Bulgarian university admission",
    url: "https://www.mon.bg",
    description:
      "Each Bulgarian university runs its own admission campaign (кандидатстудентска кампания) with an online candidate portal. Places are allocated by a competitive score built from entrance exams and/or matriculation (Matura) results and school grades, in several ranking rounds.",
    choices: "Apply to each university separately. Within one university you can usually rank several programmes in one application.",
    fees: "Each university charges its own candidate fee per application or exam.",
    steps: [
      { id: "check-formula", title: "Check the admission score formula", detail: "Find which exams, Matura subjects and school grades count towards the score for this programme.", offsetDays: -120 },
      { id: "register-exam", title: "Register for entrance exams", detail: "Register in the university's candidate portal for any pre-exams or entrance exams and pay the exam fee.", offsetDays: -90 },
      { id: "sit-exams", title: "Sit the entrance exams or Matura", detail: "Take the exams that count towards your score. Matura results are added automatically by most universities; check yours.", offsetDays: -30 },
      { id: "submit", title: "Submit the online application", detail: "Rank your preferred programmes in the candidate portal and upload your diploma and any other documents.", offsetDays: 0 },
      { id: "ranking", title: "Check the ranking lists", detail: "Results are published in rounds. Check each round and confirm your place by the stated date, or you lose it." },
      { id: "enrol", title: "Enrol", detail: "Enrol in person or online with your original diploma and pay the semester fee by the enrolment deadline." },
    ],
    ...reviewed,
  },
  ucas: {
    id: "ucas",
    name: "UCAS (United Kingdom)",
    url: "https://www.ucas.com",
    description:
      "Undergraduate applications to UK universities go through one UCAS application with up to five choices, one personal statement and one school reference.",
    choices: "Up to 5 choices in one application (at most 4 in medicine, dentistry or veterinary science). One personal statement is shared by all choices, so choose courses in the same subject area.",
    fees: "One UCAS fee per cycle covers all your choices. Check the current amount on ucas.com.",
    steps: [
      { id: "register", title: "Register in UCAS Hub", detail: "Create your account, link it to your school (buzzword) if it is a UCAS centre, and fill in personal details.", offsetDays: -90 },
      { id: "choices", title: "Add your course choices", detail: "Add up to five courses. Oxford or Cambridge, and medicine, dentistry and veterinary courses have an earlier October deadline.", offsetDays: -45 },
      { id: "statement", title: "Write the personal statement", detail: "Answer the three personal statement questions. It is shared across all your choices, so keep it focused on the subject.", offsetDays: -45 },
      { id: "admission-tests", title: "Book any admission tests", detail: "Some courses require tests such as UCAT, LNAT, TMUA or ESAT, with their own registration deadlines. Check each course page.", offsetDays: -60 },
      { id: "reference", title: "Request your school reference", detail: "Your referee needs time to write and upload the reference, and predicted grades are added with it.", offsetDays: -30 },
      { id: "education", title: "Enter education and predicted grades", detail: "Enter all qualifications, including Bulgarian school grades and any certificates. Mark pending results.", offsetDays: -21 },
      { id: "submit", title: "Pay and submit", detail: "Check every section, pay the application fee and send it before the deadline (your school may set an earlier internal date).", offsetDays: -3 },
      { id: "track", title: "Track decisions and interviews", detail: "Universities reply in UCAS Hub. Some invite you to interviews or ask for extra work." },
      { id: "reply", title: "Choose Firm and Insurance", detail: "Once you have all decisions, choose one Firm and optionally one Insurance offer by your reply date." },
      { id: "conditions", title: "Meet your offer conditions", detail: "Send final grades and language certificates if the offer is conditional. Results Day confirms your place." },
      { id: "accommodation", title: "Apply for accommodation and student status", detail: "Apply for university housing and check your immigration and fee status for the UK." },
    ],
    ...reviewed,
  },
  studielink: {
    id: "studielink",
    name: "Studielink (Netherlands)",
    url: "https://www.studielink.nl",
    description:
      "Dutch programmes start with an enrolment request in Studielink, the national registration system. The university then invites you to its own portal to complete the application and upload documents.",
    choices: "Up to 4 enrolment requests per academic year, of which at most 2 for numerus fixus (limited-place) programmes.",
    fees: "No Studielink fee for EU/EEA students. Some universities charge non-EU applicants an application fee.",
    steps: [
      { id: "account", title: "Create a Studielink account", detail: "Students without a Dutch DigiD can create an account with a username and password.", offsetDays: -60 },
      { id: "enrol", title: "Submit the enrolment request", detail: "Add the programme in Studielink. For numerus fixus programmes this must be done by the national deadline, usually 15 January.", offsetDays: -30 },
      { id: "portal", title: "Complete the university portal", detail: "Activate the university's own applicant portal from the email you receive and fill in the application there.", offsetDays: -21 },
      { id: "upload", title: "Upload your documents", detail: "Upload transcripts, diploma or predicted grades, CV, motivation letter and language certificates.", offsetDays: -7 },
      { id: "matching", title: "Do the study choice check (matching)", detail: "Most Dutch bachelor's programmes ask new applicants to do a study choice check: a questionnaire, an assignment, an online lecture or a trial day. If you apply by 1 May you're entitled to one, and some programmes can refuse you if you skip it." },
      { id: "selection", title: "Complete the selection procedure", detail: "Numerus fixus and selective programmes run tests, assignments or interviews. Watch your email for dates." },
      { id: "decision", title: "Accept your place", detail: "Accept the offer or ranking number by the stated date. Numerus fixus results are usually published around mid-April." },
      { id: "finish", title: "Finish enrolment and housing", detail: "Send final diploma proof, set up tuition payment and look for housing early, which is scarce in most Dutch cities." },
    ],
    ...reviewed,
  },
  "uni-assist": {
    id: "uni-assist",
    name: "uni-assist (Germany)",
    url: "https://www.uni-assist.de",
    description:
      "Many German universities have international applications checked by uni-assist, which evaluates your school certificate and forwards the application to the university.",
    choices: "One uni-assist account per semester; each programme is a separate application.",
    fees: "uni-assist charges a handling fee for the first programme and a lower fee for each additional one in the same semester.",
    steps: [
      { id: "check", title: "Check your entry qualification", detail: "Confirm in the DAAD admission database that your Bulgarian diploma gives direct access, and whether German or English proof is needed.", offsetDays: -90 },
      { id: "account", title: "Register in My assist", detail: "Create your uni-assist account and fill in your personal and education details.", offsetDays: -45 },
      { id: "documents", title: "Prepare certified copies and translations", detail: "Upload certified copies of your diploma and transcript with certified German or English translations.", offsetDays: -30 },
      { id: "submit", title: "Submit and pay the fee", detail: "Select the programme, submit and pay. Processing takes several weeks, so submit well before the deadline.", offsetDays: -28 },
      { id: "forwarded", title: "Confirm the university received it", detail: "uni-assist forwards complete applications to the university. Some universities ask for an extra step in their own portal." },
      { id: "admission", title: "Accept the admission letter", detail: "Accept your place in the university portal within the given time." },
      { id: "enrol", title: "Enrol (Immatrikulation)", detail: "Enrol by the deadline, pay the semester contribution and arrange health insurance." },
    ],
    ...reviewed,
  },
  "de-direct": {
    id: "de-direct",
    name: "German university portal",
    url: "https://www.study-in-germany.de",
    description:
      "Some German universities take applications directly in their own portal, sometimes with an aptitude assessment (Eignungsverfahren). Some restricted programmes use Hochschulstart instead.",
    choices: "Each programme is a separate application in the university's portal.",
    fees: "Usually no application fee; check the university's page.",
    steps: [
      { id: "check", title: "Check entry qualification and language", detail: "Confirm your diploma gives direct access and which German or English certificate is needed.", offsetDays: -90 },
      { id: "account", title: "Create a portal account", detail: "Register in the university's application portal.", offsetDays: -45 },
      { id: "documents", title: "Prepare documents", detail: "Collect transcripts, CV, motivation letter and, for many programmes, certified translations.", offsetDays: -30 },
      { id: "submit", title: "Submit the online application", detail: "Upload documents and submit before the deadline. Some programmes also need documents by post.", offsetDays: -7 },
      { id: "assessment", title: "Aptitude assessment", detail: "Some programmes score your documents or invite you to an interview or test." },
      { id: "admission", title: "Accept the offer", detail: "Accept your place in the portal within the given time." },
      { id: "enrol", title: "Enrol (Immatrikulation)", detail: "Enrol by the deadline, pay the semester contribution and arrange health insurance." },
    ],
    ...reviewed,
  },
  universitaly: {
    id: "universitaly",
    name: "Italian university admission",
    url: "https://www.universitaly.it",
    description:
      "EU citizens usually apply directly to the Italian university. Non-EU applicants living abroad also file a pre-enrolment on Universitaly for their visa. Many programmes need an admission test such as TOLC or IMAT.",
    choices: "Each programme is a separate application.",
    fees: "Some universities charge an application or test fee.",
    steps: [
      { id: "test", title: "Register for the admission test", detail: "Check whether the programme needs TOLC, IMAT or its own test, and book a date in time.", offsetDays: -90 },
      { id: "comparability", title: "Request diploma comparability", detail: "Request a CIMEA statement of comparability (or a Declaration of Value) for your diploma.", offsetDays: -60 },
      { id: "portal", title: "Apply in the university portal", detail: "Create an account and submit the application with your documents.", offsetDays: -7 },
      { id: "pre-enrol", title: "Pre-enrol on Universitaly (non-EU only)", detail: "Applicants who need a student visa file the pre-enrolment request on Universitaly." },
      { id: "enrol", title: "Enrol and set your fee band", detail: "Enrol by the deadline and submit income documents if you want reduced, income-based tuition." },
    ],
    ...reviewed,
  },
  optagelse: {
    id: "optagelse",
    name: "optagelse.dk (Denmark)",
    url: "https://www.optagelse.dk",
    description:
      "Danish bachelor's programmes use the national portal optagelse.dk. Applicants with foreign qualifications apply under quota 2, with a deadline in mid-March.",
    choices: "Up to 8 prioritised programmes in one application.",
    fees: "No application fee for EU/EEA citizens.",
    steps: [
      { id: "requirements", title: "Check specific admission requirements", detail: "Danish programmes require certain subjects at certain levels. Check how your Bulgarian subjects match.", offsetDays: -90 },
      { id: "english", title: "Get your English proof", detail: "Most English-taught programmes need English at Danish level B or A, usually shown with IELTS or TOEFL.", offsetDays: -60 },
      { id: "apply", title: "Apply on optagelse.dk", detail: "Create the application, list your priorities and upload documents.", offsetDays: -7 },
      { id: "sign", title: "Sign and submit", detail: "Submit before 12:00 noon Danish time on the deadline day.", offsetDays: -1 },
      { id: "answer", title: "Receive the answer", detail: "All applicants get their answer on the same day in late July." },
      { id: "accept", title: "Accept and arrange housing", detail: "Accept your place and apply for housing straight away." },
    ],
    ...reviewed,
  },
  dreamapply: {
    id: "dreamapply",
    name: "DreamApply",
    url: "https://dreamapply.com",
    description:
      "Many European universities run their own DreamApply application site. You create an account on each university's site, not one central account.",
    choices: "Usually several prioritised programmes per university application.",
    fees: "Some universities charge an application fee inside DreamApply.",
    steps: [
      { id: "account", title: "Create an account on the university's site", detail: "Each university has its own DreamApply address.", offsetDays: -45 },
      { id: "fill", title: "Fill in the application", detail: "Add education, programme choices and motivation.", offsetDays: -21 },
      { id: "upload", title: "Upload documents", detail: "Upload transcripts, language certificate and other required files.", offsetDays: -10 },
      { id: "submit", title: "Pay the fee and submit", detail: "Submit before the deadline; some programmes then invite you to an interview or test.", offsetDays: -3 },
      { id: "decision", title: "Accept the offer", detail: "Confirm your place in DreamApply." },
    ],
    ...reviewed,
  },
  "eu-direct": {
    id: "eu-direct",
    name: "University application portal",
    url: "https://european-union.europa.eu",
    description: "The university takes applications in its own online portal. Check the programme page for its exact steps.",
    choices: "Each programme is a separate application.",
    fees: "Some universities charge an application fee.",
    steps: [
      { id: "requirements", title: "Check requirements and documents", detail: "Read the programme's admission page: entry qualification, language, documents and any test.", offsetDays: -60 },
      { id: "account", title: "Create a portal account", detail: "Register in the university's application portal.", offsetDays: -30 },
      { id: "submit", title: "Complete and submit the application", detail: "Upload documents and submit before the deadline.", offsetDays: -7 },
      { id: "decision", title: "Respond to the decision", detail: "Accept the offer, or complete any extra selection step." },
      { id: "enrol", title: "Enrol", detail: "Enrol by the deadline with your final diploma and pay any fees." },
    ],
    ...reviewed,
  },
  "common-app": {
    id: "common-app",
    name: "Common App (United States)",
    url: "https://www.commonapp.org",
    description:
      "Most US colleges accept the Common App: one main essay, an activities list, school reports and teacher recommendations, plus each college's supplemental questions.",
    choices: "Up to 20 colleges in one Common App account.",
    fees: "Each college sets its own application fee; fee waivers exist. Financial aid forms such as the CSS Profile may cost extra.",
    steps: [
      { id: "tests", title: "Plan SAT/ACT and English tests", detail: "Check whether each college is test-optional or test-required, and whether it needs TOEFL, IELTS or Duolingo.", offsetDays: -120 },
      { id: "account", title: "Create your Common App account", detail: "Add your colleges and invite your counselor and teachers.", offsetDays: -90 },
      { id: "essay", title: "Write the main essay", detail: "Choose one of the prompts; the essay has a 650-word limit.", offsetDays: -45 },
      { id: "activities", title: "Fill in the activities list", detail: "Up to 10 activities with short descriptions.", offsetDays: -30 },
      { id: "recommendations", title: "Request recommendations", detail: "Ask your counselor and usually two teachers, giving them at least a month.", offsetDays: -45 },
      { id: "supplements", title: "Write the supplemental essays", detail: "Each college's own questions, inside the Common App.", offsetDays: -21 },
      { id: "aid", title: "Submit financial aid forms", detail: "International students usually file the CSS Profile or the college's own form, often by the same deadline.", offsetDays: -7 },
      { id: "submit", title: "Pay and submit", detail: "Submit each college's application and send official test scores.", offsetDays: -3 },
      { id: "decide", title: "Decide and pay the deposit", detail: "Compare offers and aid, then confirm one college, typically by 1 May." },
      { id: "visa", title: "I-20 and student visa", detail: "Receive your I-20, pay the SEVIS fee and book the F-1 visa interview." },
    ],
    ...reviewed,
  },
  ouac: {
    id: "ouac",
    name: "OUAC (Ontario, Canada)",
    url: "https://www.ouac.on.ca",
    description:
      "Undergraduate applicants from outside Canada apply to Ontario universities with the OUAC 105 form, then complete each university's own portal.",
    choices: "One OUAC application with several programme choices.",
    fees: "A base OUAC fee plus a fee for each additional choice.",
    steps: [
      { id: "ouac", title: "Submit the OUAC 105 application", detail: "Choose your programmes and pay the OUAC fee.", offsetDays: -14 },
      { id: "portal", title: "Activate the university portal", detail: "Each university then sends access to its own portal, such as JOIN U of T.", offsetDays: -7 },
      { id: "documents", title: "Send transcripts and supplementary forms", detail: "Upload school transcripts, English proof and any supplementary application.", offsetDays: 14 },
      { id: "decision", title: "Accept your offer", detail: "Accept the offer through OUAC by the reply date." },
      { id: "permit", title: "Apply for a study permit", detail: "Use your letter of acceptance to apply for a Canadian study permit early." },
    ],
    ...reviewed,
  },
  "intl-direct": {
    id: "intl-direct",
    name: "Direct international application",
    url: "https://www.studyaustralia.gov.au",
    description:
      "The university accepts international applications directly online. After an offer you confirm, pay a deposit and apply for a student visa.",
    choices: "Each programme is a separate application.",
    fees: "Some universities charge an application fee.",
    steps: [
      { id: "requirements", title: "Check requirements", detail: "Check academic entry scores, English requirements and documents for international students.", offsetDays: -60 },
      { id: "submit", title: "Submit the online application", detail: "Upload transcripts, passport and English results.", offsetDays: -14 },
      { id: "offer", title: "Accept the offer and pay the deposit", detail: "Accepting confirms your enrolment, for example a Confirmation of Enrolment in Australia." },
      { id: "visa", title: "Apply for the student visa", detail: "Apply for the student visa and the required health cover." },
    ],
    ...reviewed,
  },
};

export function getRoute(id: RouteId) {
  return routes[id];
}
