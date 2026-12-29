// Countries where many universities share one national application system.
// The programme data only says "eu-direct" for them; routeFor() in routes.ts
// sends each programme here by country and portal.

import type { ApplicationRoute } from "@/lib/routes";

const reviewed = { lastVerified: "2026-12-29", status: "needs-review" as const };

const sweden: ApplicationRoute = {
  id: "se",
  name: "University Admissions (Sweden)",
  url: "https://www.universityadmissions.se/en/key-dates-and-deadlines/autumn-semester-dates/",
  description:
    "Sweden has one application for all universities, with two rounds. If you're still in 12th grade, the second round (15 March to 15 April) is the one that suits you: in the first, places are given out in April, before you have a diploma.",
  choices: "One application. You rank your programmes, and the order decides which place you're offered.",
  fees: "No fee for EU citizens, but you must upload proof of citizenship.",
  steps: [
    { id: "round", title: "Choose the right round", detail: "Already have your diploma? Apply by 15 January and send your documents by 1 February. Finishing school in 2027? Apply from 15 March to 15 April. Check in March that your programme is open in that round.", source: "https://www.universityadmissions.se/en/apply-to-bachelors/provide-application-documents-bachelors/students-in-their-final-year-of-upper-secondary-studies/" },
    { id: "account", title: "Create an account and apply", detail: "Your name and birth date must be the same on every document. Rank the programme you want most first.", offsetDays: -14 },
    { id: "documents", title: "Upload your documents", detail: "Sweden wants the diploma, the certificate for the first stage of upper secondary school (after 10th grade), an official translation into English or Swedish, and your ID card.", offsetDays: -7, source: "https://universityadmissions.se/en/apply-to-bachelors/provide-application-documents-bachelors/country-instructions/bulgaria" },
    { id: "final-diploma", title: "Send your final diploma", detail: "In the second round, pupils finishing school in the EU have until 5 July. This is tight after the matura results on 10 June, so book the translation in May.", on: "2027-07-05", onAfter: "2027-03-15" },
    { id: "reply", title: "Reply to the offer", detail: "Second-round results come out on 9 July. Reply by 16 July or you lose the place.", on: "2027-07-16", onAfter: "2027-03-15" },
  ],
  ...reviewed,
};

const finland: ApplicationRoute = {
  id: "fi",
  name: "Studyinfo (Finland)",
  url: "https://www.studyinfinland.fi/news-events/January-2027-joint-application",
  description:
    "Most bachelor's programmes in English share one joint application on Studyinfo.fi, open from 7 to 21 January 2027. You can apply while still at school.",
  choices: "Up to six programmes in one application. You can accept only one place in Finland per semester.",
  fees: "No application fee for EU citizens.",
  steps: [
    { id: "test", title: "Check how the programme chooses students", detail: "Universities often want SAT or ACT scores. Universities of applied sciences use their own online exam. The scores must arrive within a week or so after applications close.", offsetDays: -90 },
    { id: "submit", title: "Apply on Studyinfo.fi", detail: "The joint application closes on 21 January at 15:00 Finnish time, the same hour as in Bulgaria. Helsinki and Aalto have slightly different dates.", offsetDays: -7 },
    { id: "documents", title: "Upload the attachments", detail: "A stamped certificate from school that says when you'll finish, with your grades and a translation. The last day is usually about a week after applications close." },
    { id: "decision", title: "Accept one place", detail: "Everyone hears by 6 July 2027. Accept by the date in the offer." },
    { id: "final-diploma", title: "Send your final diploma", detail: "Your place is conditional until the university has it. Some want certified paper copies, so allow time for the post." },
  ],
  ...reviewed,
};

const ireland: ApplicationRoute = {
  id: "ie",
  name: "CAO (Ireland)",
  url: "https://www.cao.ie/euefta/",
  description:
    "All Irish universities use the Central Applications Office. It turns the average on your Bulgarian diploma into points: 6.00 is 505 points, 5.50 is 406, 5.00 is 369. The points and required subjects decide.",
  choices: "Up to 10 honours degree courses (level 8) and 10 shorter ones (level 7/6), each list in order of preference.",
  fees: "€35 until 20 January at 17:00, then €50 until 1 February. A late application costs more and isn't possible for every course.",
  steps: [
    { id: "requirements", title: "Check points and subjects", detail: "You need passes in at least five subjects, two of them examined at the matura, and usually a grade of 5 or better in two or three. A grade of 5 or more at the maths matura (profiled level) adds 25 points.", offsetDays: -60 },
    { id: "english", title: "Check which English proof you need", detail: "The usual minimum is IELTS Academic 6.5, with at least 6.0 in each part. Some universities may accept English from your school-leaving exams, so ask before you pay for a test.", offsetDays: -45 },
    { id: "submit", title: "Apply at cao.ie", detail: "Apply and pay by 1 February at 17:00 Irish time (19:00 in Bulgaria).", offsetDays: -7 },
    { id: "documents", title: "Send the documents you already have", detail: "Within 10 days of applying, with an English translation." },
    { id: "change", title: "Put your courses in the final order", detail: "You can change most choices for free from May until 1 July at 17:00.", on: "2027-07-01" },
    { id: "final-diploma", title: "Send your diploma and matura results", detail: "They should reach CAO by 1 August, translated into English, to count for the first round of offers.", on: "2027-08-01" },
    { id: "decision", title: "Accept the offer", detail: "Offers come in rounds and stay open only a few days. Watch your email in August." },
  ],
  ...reviewed,
};

const slovenia: ApplicationRoute = {
  id: "si",
  name: "eVŠ (Slovenia)",
  url: "https://studyinslovenia.si/how-to-apply/recognition-of-foreign-education/",
  description:
    "You apply in the national portal eVŠ. The same application asks for recognition of your Bulgarian diploma.",
  choices: "You list your programmes in order of preference in one application.",
  fees: "EU citizens pay no tuition for full-time study at public universities.",
  steps: [
    { id: "account", title: "Create an eVŠ account", detail: "Read the current call for enrolment first: it lists dates, places and language requirements.", offsetDays: -30 },
    { id: "submit", title: "Apply and ask for recognition", detail: "Tick the request for recognition of your school diploma in the same application. The University of Ljubljana takes applications from 18 February to 18 March 2027.", offsetDays: -7 },
    { id: "final-diploma", title: "Send your final documents", detail: "Your diploma and its translation after the maturas. Ljubljana's last day is 30 July 2027; other universities set their own." },
    { id: "enrol", title: "Enrol", detail: "You can enrol once the diploma is recognised and you've been given a place." },
  ],
  ...reviewed,
};

const croatia: ApplicationRoute = {
  id: "hr",
  name: "Postani student (Croatia)",
  url: "https://www.studyincroatia.hr/study-in-croatia/recognition-of-previous-education/",
  description:
    "Croatia has a national system, Postani student. It is where you choose programmes and where your Bulgarian diploma is recognised.",
  choices: "You list your programmes in order of preference.",
  fees: "Some faculties charge for the entrance exam.",
  steps: [
    { id: "account", title: "Register in Postani student", detail: "Register as an applicant with a school diploma from abroad.", offsetDays: -45 },
    { id: "documents", title: "Ask for recognition of your diploma", detail: "Send the diploma and grades with a certified translation. If you finish school this year, ask what to send before you have the diploma.", offsetDays: -30 },
    { id: "test", title: "Sign up for the entrance exam", detail: "Medicine and dentistry have their own exams with separate deadlines from April to June.", offsetDays: -14 },
    { id: "submit", title: "Choose your programmes", detail: "Put them in order in the system before it closes.", offsetDays: -7 },
    { id: "enrol", title: "Enrol", detail: "You can enrol only once the diploma is recognised." },
  ],
  ...reviewed,
};

const lithuania: ApplicationRoute = {
  id: "lt",
  name: "LAMA BPO (Lithuania)",
  url: "https://lamabpo.lt",
  description:
    "State-funded places in Lithuania go through the national system LAMA BPO, open from 1 June to 23 July 2027. As an EU citizen you compete for them like a Lithuanian.",
  choices: "You list your programmes in order of preference in one application.",
  fees: "The system is national; check the current fee on its site.",
  steps: [
    { id: "requirements", title: "Have your diploma recognised", detail: "The Lithuanian centre SKVC or an authorised university checks it. Ask the university how to do it before you have the diploma.", offsetDays: -60 },
    { id: "submit", title: "Apply in LAMA BPO", detail: "Your matura results come out by 10 June, so you can enter final grades.", offsetDays: -7 },
    { id: "decision", title: "Get the offer and sign", detail: "Offers come out on 28 July 2027. Sign the study agreement in the days that follow." },
  ],
  ...reviewed,
};

const portugal: ApplicationRoute = {
  id: "pt",
  name: "National call (Portugal)",
  url: "https://www.study-research.pt/en/",
  description:
    "Public universities fill their places through one national call at the end of the school year, in three phases. Your Bulgarian maturas can stand in for the Portuguese entrance exams when the subjects match.",
  choices: "You list your choices in order of preference in one national application.",
  fees: "The public universities we checked charge EU students €697 a year.",
  steps: [
    { id: "requirements", title: "Check which exams the programme needs", detail: "Then ask whether your maturas in those subjects count. Choose your second matura with this in mind before 19 February.", offsetDays: -120 },
    { id: "documents", title: "Get your diploma declared equal", detail: "You need proof that your diploma equals the Portuguese one, with your exam grades. Some universities want an apostille, and a translation if the papers aren't in Portuguese, Spanish, French or English." },
    { id: "submit", title: "Apply in the national call", detail: "The first phase opens in summer, after the maturas. Check the dates on the DGES site in June.", offsetDays: -7 },
    { id: "enrol", title: "Enrol", detail: "Each phase has its own short enrolment period. If you miss it, you lose the place." },
  ],
  ...reviewed,
};

const spain: ApplicationRoute = {
  id: "es",
  name: "Public universities (Spain)",
  url: "https://unedasiss.uned.es/home",
  description:
    "Public universities want an accreditation of your Bulgarian diploma from UNEDasiss, which turns your average into a Spanish admission grade. Some also have an early route with their own form.",
  choices: "Each university or region has its own application.",
  fees: "UNEDasiss charges for the accreditation; the university may charge for the application.",
  steps: [
    { id: "requirements", title: "Read the university's rules for EU diplomas", detail: "Check whether you need extra subject exams (PCE) to reach the grade it wants, and whether there is an early route.", offsetDays: -90 },
    { id: "submit", title: "Apply to the university", detail: "The early route takes your grades so far. The general one opens in summer, after the maturas.", offsetDays: -7 },
    { id: "comparability", title: "Get the UNEDasiss accreditation", detail: "Send your diploma with a sworn translation into Spanish. Documents from EU countries don't need an apostille.", source: "https://www.uned.es/universidad/facultades/en/politicas-sociologia/bienvenida/facultad/tramites-administrativos/convalidacion-estudios-extranjeros.html" },
    { id: "enrol", title: "Enrol", detail: "Hand in the accreditation and your diploma by the date the university gives." },
  ],
  ...reviewed,
};

const switzerland: ApplicationRoute = {
  id: "ch",
  name: "Swiss university portal",
  url: "https://www.unil.ch/files/live/sites/unil/files/04-etudier/0400-immatriculations/02-bachelor-diplome-etranger/tableau-des-pays-en.pdf",
  description:
    "You apply to each university. Swiss universities add one condition for Bulgarian diplomas: proof that a recognised university in Bulgaria has admitted you to the same subject.",
  choices: "Each programme is a separate application.",
  fees: "Universities charge an application fee.",
  steps: [
    { id: "requirements", title: "Check whether your profile counts", detail: "Swiss universities want a general-education diploma with six subject areas, including maths, a science, history or geography, and a second language. A vocational diploma usually doesn't give access.", offsetDays: -120 },
    { id: "bg-place", title: "Apply in Bulgaria as well", detail: "You have to show an admission to the same subject at a recognised Bulgarian university. Bulgarian rankings come out in July, so ask the Swiss university how you can prove it in time.", offsetDays: -90 },
    { id: "submit", title: "Apply to the university", detail: "Most close on 30 April for the autumn.", offsetDays: -7 },
    { id: "enrol", title: "Send your diploma and register", detail: "The original is checked when you register. Papers that aren't in German, French, Italian or English need an official translation." },
  ],
  ...reviewed,
};

export const nationalRoutes: ApplicationRoute[] = [sweden, finland, ireland, slovenia, croatia, lithuania, portugal, spain, switzerland];

/** Null when the programme has its own portal. `portal` is the name in the programme's record. */
export function nationalRoute(country: string, portal: string): ApplicationRoute | null {
  switch (country) {
    case "Sweden":
      return sweden;
    case "Finland":
      return finland;
    case "Ireland":
      return ireland;
    case "Slovenia":
      return slovenia;
    case "Croatia":
      return croatia;
    case "Lithuania":
      return /LAMA/i.test(portal) ? lithuania : null;
    case "Portugal":
      return /DGES/i.test(portal) ? portugal : null;
    case "Spain":
      return /IE University/i.test(portal) ? null : spain;
    case "Switzerland":
      return /EHL/i.test(portal) ? null : switzerland;
    default:
      return null;
  }
}
