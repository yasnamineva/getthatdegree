// What a student with a Bulgarian diploma does on each application route.
// Every step names the page it comes from; without one, the task links to the
// programme's own admissions page. Offsets count back from the programme's
// deadline. National systems that many universities share live in
// national-routes.ts; routeFor() picks the right one for a programme.

import { nationalRoute } from "@/lib/national-routes";
import type { ResponsibleParty } from "@/lib/evidence";
import type { Programme, RouteId, VerificationStatus } from "@/lib/types";

export type RouteStep = {
  id: string;
  title: string;
  detail: string;
  /** Days relative to the programme's application deadline (negative = before). No offset: no fixed date. */
  offsetDays?: number;
  /** The official date in the 2027 cycle, when the same day applies to everyone on this route. */
  on?: string;
  /** `on` counts only when planning for a deadline on or after this day (a later round). */
  onAfter?: string;
  /** Who does it; the student when missing. */
  who?: ResponsibleParty;
  /** Official page for this step, when it isn't the route's own site. */
  source?: string;
};

export type ApplicationRoute = {
  id: string;
  name: string;
  url: string;
  /** Each university runs its own admission: tasks link to the programme's page instead of `url`. */
  ownPortal?: boolean;
  description: string;
  /** How many choices this route allows and how they are grouped. */
  choices: string;
  fees: string;
  steps: RouteStep[];
  lastVerified: string;
  status: VerificationStatus;
};

const reviewed = { lastVerified: "2026-12-29", status: "needs-review" as const };

export const routes: Record<RouteId, ApplicationRoute> = {
  "bg-direct": {
    id: "bg-direct",
    name: "Bulgarian university admission",
    url: "https://www.mon.bg",
    ownPortal: true,
    description:
      "Each university runs its own admission. Your score comes from your maturas, its own entrance exams or both, plus grades from your diploma. After the results you order the specialities you want, and places are given out in several rankings in July.",
    choices: "You apply to each university separately. In one application you order as many specialities as you like, and you get at most one place per ranking.",
    fees: "Each university charges its own fee for each exam and for taking part in the ranking.",
    steps: [
      { id: "check-formula", title: "Find out what counts towards your score", detail: "See which maturas, entrance exams and diploma grades count for this speciality, and with what weight. Our score calculator has the published formulas.", offsetDays: -120 },
      { id: "register-exam", title: "Sign up for an entrance exam, if you need one", detail: "Many specialities rank you on maturas alone. Others, such as medicine, need the university's own exam. Sign up on the university's site, pay the fee and note the date: early exam sessions start in March.", offsetDays: -100 },
      { id: "sit-exams", title: "Sit the entrance exam", detail: "If you sit both an exam and a matura, many universities use the result that gives you the higher score. Check whether yours does." },
      { id: "submit", title: "Apply for the ranking and order your specialities", detail: "This is separate from signing up for an exam. Pay the ranking fee, enter your diploma and put the speciality you want most first: you can't wait for a better one if you get your first choice.", offsetDays: 0 },
      { id: "ranking", title: "Check every ranking", detail: "Rankings usually come out in July, one or two weeks apart. Each one gives you only a few days to act, so check the dates before you book a holiday." },
      { id: "move-up", title: "Enrol, or wait for a better choice", detail: "If you got your first choice, enrol now. If you got a lower one, you can enrol or stay in the next ranking by handing in your original diploma. If you do neither, you lose the place." },
      { id: "enrol", title: "Enrol", detail: "Bring the original diploma, the certificate for the first stage of upper secondary school (after 10th grade), your ID card, photos and the first semester fee. The faculty lists exactly what it wants." },
    ],
    ...reviewed,
  },
  ucas: {
    id: "ucas",
    name: "UCAS (United Kingdom)",
    url: "https://www.ucas.com/applying/applying-to-university/filling-in-your-ucas-application",
    description:
      "All UK universities take undergraduate applications through UCAS: one application with up to five choices, one personal statement and one reference. You can do it without your school being registered.",
    choices: "Up to 5 choices, at most 4 in medicine, dentistry or veterinary science. Oxford or Cambridge, not both. All your choices share one personal statement, so keep to one subject area.",
    fees: "£34.50 for up to five choices (2027 entry).",
    steps: [
      { id: "register", title: "Create your UCAS account", detail: "Most Bulgarian schools aren't registered with UCAS. If yours is, link to it with its buzzword. If not, apply as an independent applicant.", offsetDays: -90 },
      { id: "reference", title: "Ask a teacher for the reference", detail: "You can't send the application without it. Ask someone who knows your schoolwork and isn't family or a friend. You enter their email, UCAS writes to them, and they send the reference in English with your predicted grades.", offsetDays: -45, who: "referee", source: "https://www.ucas.com/applying/applying-university/how-get-ucas-reference" },
      { id: "admission-tests", title: "Book the admission test, if there is one", detail: "Some courses need UCAT, LNAT, TMUA or ESAT. Each has its own sign-up date, often months before the UCAS deadline.", offsetDays: -60 },
      { id: "choices", title: "Add your choices", detail: "Up to five courses. For each one, check the grade it asks for from a Bulgarian diploma.", offsetDays: -45 },
      { id: "statement", title: "Write the personal statement", detail: "You answer three questions about why you want the subject and how you have prepared. All your choices read the same text.", offsetDays: -45 },
      { id: "education", title: "Enter your school grades", detail: "Add your Bulgarian diploma with every subject. Mark the maturas you haven't sat yet as pending.", offsetDays: -21 },
      { id: "submit", title: "Pay and send it", detail: "Send it before 18:00 UK time (20:00 in Bulgaria) on the last day. It only goes out once the reference is in.", offsetDays: -7, source: "https://www.ucas.com/applying/applying-to-university/dates-and-deadlines-for-uni-applications" },
      { id: "track", title: "Watch for decisions", detail: "Universities reply in your UCAS account. Some invite you to an interview or ask for extra work." },
      { id: "reply", title: "Choose a firm and an insurance place", detail: "Reply once you have every decision. For 2027: by 5 May if the last one came by 31 March, by 2 June if it came by 12 May, by 21 July if it came by 14 July. Miss it and your offers are declined.", source: "https://www.ucas.com/replies" },
      { id: "conditions", title: "Send your final grades", detail: "Send your diploma, matura results and English certificate to the university as soon as you have them. It confirms your place when you meet the conditions." },
      { id: "visa", title: "Apply for the Student visa", detail: "You need one unless you have settled or pre-settled status. The university first sends you a CAS. The visa costs £558, plus the health surcharge.", source: "https://www.gov.uk/student-visa" },
      { id: "accommodation", title: "Apply for a room", detail: "University halls have their own deadline, often soon after you choose your firm place." },
    ],
    ...reviewed,
  },
  studielink: {
    id: "studielink",
    name: "Studielink (Netherlands)",
    url: "https://www.studyinnl.org/plan-your-stay/how-to-apply",
    description:
      "You start in Studielink, the national registration system. The university then sends you a link to its own portal, where you upload your documents. Studielink alone is not enough.",
    choices: "Up to 4 applications a year, at most 2 of them numerus fixus. Medicine, dentistry, dental hygiene and physiotherapy: one university each.",
    fees: "Studielink is free. Some universities charge a fee for a non-Dutch diploma; Groningen asks €100.",
    steps: [
      { id: "account", title: "Create a Studielink account", detail: "Choose the version without DigiD: you only get a DigiD once you live in the Netherlands. Enter your name exactly as on your ID card.", offsetDays: -60, source: "https://info.studielink.nl/en/how-to-use-studielink/step-by-step-plans" },
      { id: "enrol", title: "Add the programme in Studielink", detail: "Numerus fixus closes on 15 January at 23:59 and there are no exceptions. Most other programmes close on 1 May, some earlier.", offsetDays: -30 },
      { id: "portal", title: "Fill in the university's own portal", detail: "The university emails you a login. Check your spam folder. The application counts only when this part is finished too.", offsetDays: -21 },
      { id: "upload", title: "Upload your documents", detail: "Before you graduate this is your grades so far from school, your ID and usually an English certificate. Many universities want a translation.", offsetDays: -14 },
      { id: "matching", title: "Do the study choice check (matching)", detail: "A questionnaire, assignment or trial day that shows whether the programme fits you. Some programmes refuse you if you skip it." },
      { id: "selection", title: "Take part in the selection (numerus fixus only)", detail: "Tests or assignments between 15 January and 15 April. Dates come by email, and a missed round usually can't be repeated." },
      { id: "decision", title: "Accept a numerus fixus place within two weeks", detail: "Ranking numbers come out on 15 April. If you're offered a place, accept it in Studielink within two weeks or it goes to the next person." },
      { id: "finish", title: "Send your diploma and finish enrolling", detail: "The university confirms your place once it has your final diploma. Then set up the tuition payment in Studielink. All of it must be done by 31 August." },
    ],
    ...reviewed,
  },
  "uni-assist": {
    id: "uni-assist",
    name: "uni-assist (Germany)",
    url: "https://www.uni-assist.de/en/how-to-apply/plan-your-application/",
    description:
      "Many German universities let uni-assist check foreign diplomas first. It either sends your application on to the university or gives you a document (VPD) with which you apply to the university yourself.",
    choices: "One account. Each programme is a separate application with its own fee.",
    fees: "uni-assist charges a fee for the first programme and a lower one for each further programme in the same semester. Pay only inside its own portal.",
    steps: [
      { id: "check", title: "Check your diploma and the language", detail: "The DAAD database shows what a Bulgarian diploma gives access to. Most bachelor's degrees are in German and need TestDaF, DSH or an equal certificate.", offsetDays: -120, source: "https://www.daad.de/en/studying-in-germany/requirements/admission-database/" },
      { id: "account", title: "Create a My assist account", detail: "Enter your school years and grades. You can finish the application later.", offsetDays: -60 },
      { id: "documents", title: "Get a translation certified by the Foreign Ministry", detail: "uni-assist accepts translations made in Bulgaria only if the Bulgarian Ministry of Foreign Affairs has certified them. Upload the original and the translation, with every page of grades.", offsetDays: -45, who: "translator", source: "https://www.uni-assist.de/en/tools/info-country-by-country/details-country/country/show/bg/" },
      { id: "submit", title: "Submit and pay", detail: "The check takes weeks and starts only once the fee arrives. Apply at least two months before the university's deadline if you can.", offsetDays: -56 },
      { id: "forwarded", title: "Finish with the university", detail: "If your university uses the VPD procedure, uni-assist sends the result to you, and you still have to apply in the university's own portal before the deadline." },
      { id: "admission", title: "Accept the admission letter", detail: "The letter (Zulassungsbescheid) gives a date. After it, the place goes to someone else." },
      { id: "enrol", title: "Enrol (Immatrikulation)", detail: "You need your original diploma, the semester contribution and proof of health insurance. With a European Health Insurance Card, ask a German public health insurer to confirm you are exempt." },
    ],
    ...reviewed,
  },
  "de-direct": {
    id: "de-direct",
    name: "German university portal",
    url: "https://www.study-in-germany.de/en/plan-your-studies/requirements/",
    ownPortal: true,
    description:
      "You apply in the university's own portal. Some programmes add an aptitude assessment. Popular programmes with limited places also use the national system Hochschulstart.",
    choices: "Each programme is a separate application in the university's portal.",
    fees: "Usually no application fee; check the university's page.",
    steps: [
      { id: "check", title: "Check your diploma and the language", detail: "The DAAD database shows what a Bulgarian diploma gives access to. Then check which German or English certificate the programme wants.", offsetDays: -120, source: "https://www.daad.de/en/studying-in-germany/requirements/admission-database/" },
      { id: "account", title: "Create a portal account", detail: "Register in the university's portal. For programmes with a numerus clausus, check whether you also have to register at Hochschulstart.", offsetDays: -45 },
      { id: "documents", title: "Prepare your documents", detail: "Grades, CV, motivation letter and, in most cases, a sworn translation into German or English.", offsetDays: -30 },
      { id: "submit", title: "Submit the application", detail: "Upload everything before the deadline. Some universities also want papers by post, and then the day they arrive counts.", offsetDays: -7 },
      { id: "assessment", title: "Aptitude assessment", detail: "Some programmes score your documents or invite you to an interview or test (Eignungsverfahren)." },
      { id: "admission", title: "Accept the admission letter", detail: "The letter (Zulassungsbescheid) gives a date. After it, the place goes to someone else." },
      { id: "enrol", title: "Enrol (Immatrikulation)", detail: "You need your original diploma, the semester contribution and proof of health insurance. With a European Health Insurance Card, ask a German public health insurer to confirm you are exempt." },
    ],
    ...reviewed,
  },
  universitaly: {
    id: "universitaly",
    name: "Italian university admission",
    url: "https://www.universitaly.it",
    ownPortal: true,
    description:
      "As an EU citizen you apply straight to the Italian university. The pre-enrolment on Universitaly that agencies mention is for students who need a visa, so not for you.",
    choices: "Each programme is a separate application.",
    fees: "Some universities charge an application or test fee.",
    steps: [
      { id: "test", title: "Book the admission test", detail: "Check whether the programme needs TOLC, IMAT or its own test, and book a date in time.", offsetDays: -90 },
      { id: "portal", title: "Apply in the university's portal", detail: "Create an account and send the application with your school grades. Many universities take applications before you graduate.", offsetDays: -7 },
      { id: "comparability", title: "Get your diploma accepted", detail: "Ask the university which it wants for enrolment: a CIMEA statement, an apostille with an Italian translation, or a Declaration of Value. Don't pay for more than one." },
      { id: "enrol", title: "Enrol and set your fee band", detail: "At public universities the fee depends on family income. Send the income papers (ISEE parificato) by the deadline, or you pay the highest fee." },
    ],
    ...reviewed,
  },
  optagelse: {
    id: "optagelse",
    name: "optagelse.dk (Denmark)",
    url: "https://studyindenmark.dk/study-options/how-to-apply",
    description:
      "Denmark has one national portal, optagelse.dk. With a Bulgarian diploma your deadline is 15 March at 12:00 noon Danish time (13:00 in Bulgaria), whichever quota you apply in.",
    choices: "Up to 8 programmes in order of preference. You get one offer at most: the highest one you qualify for.",
    fees: "No application fee for EU citizens.",
    steps: [
      { id: "requirements", title: "Check subjects and levels", detail: "Danish programmes ask for certain subjects at level A, B or C. Ask the university how your Bulgarian subjects count, and do it before February.", offsetDays: -90 },
      { id: "english", title: "Get your English proof", detail: "Most programmes in English want English at level B or A, usually shown with IELTS or TOEFL.", offsetDays: -60 },
      { id: "apply", title: "Apply on optagelse.dk", detail: "Upload your grades so far and order your programmes. The order matters: you only hear about the highest one you get into.", offsetDays: -14 },
      { id: "sign", title: "Send a signature page for each programme", detail: "Without a Danish MitID you print a signature page for every programme, sign it and send it to that university before noon on the deadline day. Don't upload it to optagelse.dk. Without it the application doesn't count.", offsetDays: -7 },
      { id: "final-diploma", title: "Send your final diploma", detail: "Your place depends on it. Each university says how and by when, usually in early July, so collect the diploma as soon as your school gives it out." },
      { id: "answer", title: "Get the answer", detail: "All answers come out on 28 July.", on: "2027-07-28" },
      { id: "accept", title: "Accept and look for a room", detail: "Accept by the date in the letter, then apply for student housing the same day." },
    ],
    ...reviewed,
  },
  dreamapply: {
    id: "dreamapply",
    name: "DreamApply (Estonia)",
    url: "https://estonia.dreamapply.com",
    description:
      "Estonian universities share one DreamApply site: one account, one set of documents, one list of programmes.",
    choices: "One application with several programmes in order of preference.",
    fees: "Many universities charge a fee of about €100 inside DreamApply. Without it they don't read the application.",
    steps: [
      { id: "account", title: "Create an account", detail: "One account covers every Estonian university.", offsetDays: -45 },
      { id: "fill", title: "Fill in the application", detail: "Add your school, the programmes in order and the motivation letter, if asked.", offsetDays: -21 },
      { id: "upload", title: "Upload your documents", detail: "Grades so far, English certificate and ID. If you finish school this spring, ask when the final diploma is due: it differs by university.", offsetDays: -14 },
      { id: "submit", title: "Pay the fee and submit", detail: "Some programmes then invite you to an online test or interview.", offsetDays: -7 },
      { id: "decision", title: "Accept the offer", detail: "Confirm your place in DreamApply by the date in the offer." },
      { id: "final-diploma", title: "Send your final diploma", detail: "The Estonian recognition centre checks it, which can take up to a month." },
    ],
    ...reviewed,
  },
  "eu-direct": {
    id: "eu-direct",
    name: "University application portal",
    url: "https://education.ec.europa.eu/study-in-europe",
    ownPortal: true,
    description: "The university takes applications itself, usually in an online portal. Its admissions page decides what you send and when.",
    choices: "Each programme is a separate application.",
    fees: "Some universities charge an application fee.",
    steps: [
      { id: "requirements", title: "Read the admissions page to the end", detail: "Note four things: what it wants from a Bulgarian diploma, the language certificate, any test, and whether you can apply before you graduate.", offsetDays: -90 },
      { id: "account", title: "Create a portal account", detail: "Use an email you check every day: questions and invitations arrive there.", offsetDays: -30 },
      { id: "submit", title: "Send the application", detail: "Upload your documents and pay the fee, if there is one. Keep the confirmation email.", offsetDays: -7 },
      { id: "decision", title: "Reply to the decision", detail: "Accept by the date in the offer. Some universities ask for a deposit; check what happens to it if your final grades don't meet the conditions." },
      { id: "enrol", title: "Send your diploma and enrol", detail: "Send the final diploma in the form the university asks for, then enrol and pay by the deadline." },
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
      { id: "account", title: "Create your Common App account", detail: "Add your colleges, then invite your teachers. If your school has no counsellor, your class teacher or head teacher can fill in the school report.", offsetDays: -90 },
      { id: "essay", title: "Write the main essay", detail: "Choose one of the prompts; the essay has a 650-word limit.", offsetDays: -45 },
      { id: "activities", title: "Fill in the activities list", detail: "Up to 10 activities with short descriptions.", offsetDays: -30 },
      { id: "recommendations", title: "Request recommendations", detail: "Usually two teachers and one person who writes for the school. Give them at least a month, and help them with the English form.", offsetDays: -45 },
      { id: "supplements", title: "Write the supplemental essays", detail: "Each college's own questions, inside the Common App.", offsetDays: -21 },
      { id: "aid", title: "Submit financial aid forms", detail: "International students usually file the CSS Profile or the college's own form, often by the same deadline.", offsetDays: -7 },
      { id: "submit", title: "Pay and submit", detail: "Submit each college's application and send official test scores.", offsetDays: -3 },
      { id: "decide", title: "Decide and pay the deposit", detail: "Compare offers and aid, then confirm one college, typically by 1 May." },
      { id: "visa", title: "I-20 and student visa", detail: "The college sends you an I-20. Then pay the SEVIS fee and book the F-1 visa interview in Sofia." },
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

/** The route a student on this programme really uses, including shared national systems. */
export function routeFor(programme: Pick<Programme, "routeId" | "record" | "level">, country: string): ApplicationRoute {
  const portal = programme.record?.applicationPortal?.name ?? "";
  // The national steps are written for school-leavers; a master's follows the university's own page.
  const national = programme.level === "bachelor" ? nationalRoute(country, portal) : null;
  if (national) return national;
  if (programme.routeId === "eu-direct") {
    if (country === "Estonia") return routes.dreamapply;
    if (country === "Italy") return routes.universitaly;
  }
  // Toronto takes international applicants through its own form.
  if (programme.routeId === "ouac" && /toronto/i.test(portal)) return routes["intl-direct"];
  return routes[programme.routeId];
}
