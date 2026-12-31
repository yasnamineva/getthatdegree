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
    "Public universities want an accreditation of your Bulgarian diploma from UNEDasiss, which turns your matura marks into a Spanish admission grade of up to 10. Your school average doesn't count for it. Some also have an early route with their own form.",
  choices: "Each university or region has its own application.",
  fees: "UNEDasiss charges for the accreditation; the university may charge for the application.",
  steps: [
    { id: "requirements", title: "Read the university's rules for EU diplomas", detail: "Check whether you need extra subject exams (PCE) to reach the grade it wants, and whether there is an early route.", source: "https://unedasiss.uned.es/archivos_publicos/qweb_paginas/16730/Eq_ad_BOE-A-2025-10777.pdf", offsetDays: -90 },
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

const poland: ApplicationRoute = {
  id: "pl",
  name: "Universities in Poland",
  url: "https://nawa.gov.pl/en/recognition/how-to-obtain-a-recognition-statement/secondary-school-certificate",
  ownPortal: true,
  description:
    "Poland has no shared system: you apply online to each university. Your Bulgarian diploma is recognised by law, so you don't need a statement from the Polish agency NAWA. Most universities do want an apostille.",
  choices: "One form per university. You can often list several programmes in it: up to 3 at Warsaw University of Technology, up to 6 at Wrocław Tech.",
  fees: "The application fee is usually 85 to 100 PLN. Full-time programmes in Polish are free for EU citizens at public universities. Those in English usually aren't.",
  steps: [
    { id: "requirements", title: "Check how the programme chooses students", detail: "Some use the grades on your diploma. Others have an online exam or interview: Wrocław Tech tests every foreign applicant in maths, and Jagiellonian University doesn't count your grades in the programmes we checked.", offsetDays: -90 },
    { id: "language", title: "Check which language certificate you need", detail: "Usually B2 in the language of the programme. AGH doesn't ask for one from EU citizens with a Bulgarian diploma.", offsetDays: -60 },
    { id: "submit", title: "Apply in the university's system", detail: "Dates differ a lot. At Jagiellonian University some programmes in English close in March, while the technical universities take applications between May and July.", offsetDays: -7 },
    { id: "apostille", title: "Get the apostille first, then the translation", detail: "The apostille goes on the original diploma, not on a copy, and is translated together with it. Ask whose translation counts: Wroclaw Medical University accepts only sworn translators registered in Poland.", source: "https://admission.umw.edu.pl/documents/" },
    { id: "enrol", title: "Enrol with the originals", detail: "Hand in the diploma, the translation and your ID by the date the university gives. If the apostille isn't ready, ask whether you can bring it later. If you're under 18, you also need a parent's written consent." },
  ],
  ...reviewed,
};

const austria: ApplicationRoute = {
  id: "at",
  name: "Universities in Austria",
  url: "https://www.oesterreich.gv.at/en/themen/bildung_und_ausbildung/hochschulen/universitaet/Seite.160104.html",
  ownPortal: true,
  description:
    "Austria has no shared system: you apply to each university. Most bachelor's programmes are in German. Popular ones have an entrance test, with a deadline in spring, before the maturas.",
  choices: "You can apply to several universities and programmes. Compare the test dates first, so that two don't fall on the same day.",
  fees: "Public universities: no tuition for EU citizens for the normal length of the degree plus two semesters, only the student union fee of €26.20 a semester. An entrance test often costs €50 to €90. Universities of applied sciences such as FHWien and MCI charge €363.36 a semester.",
  steps: [
    { id: "test", title: "See if there is an entrance test", detail: "At the University of Vienna only the test counts then, not your school grades. You register from 1 March to 4 May 2027 and sit the test there in July.", offsetDays: -90, source: "https://aufnahmeverfahren.univie.ac.at/zulassungs-info/eu" },
    { id: "language", title: "Get your language certificate", detail: "For programmes in German, Vienna and Innsbruck want A2 when you apply. To be admitted you need C1 in Vienna and B2 in Innsbruck. For programmes in English you usually need B2 English.", offsetDays: -60 },
    { id: "diploma-type", title: "Ask about your diploma if your school is vocational", detail: "TU Wien admits you directly with a general-education diploma and C1 German. For other diplomas you may have to write to its admission office first, and the answer takes 10 to 12 weeks.", offsetDays: -60, source: "https://www.tuwien.at/en/studies/admission/bachelors-programmes/admission-with-an-international-school-leaving-certificate" },
    { id: "submit", title: "Apply before you have your diploma", detail: "Upload your ID and pay the test fee, if there is one. Universities of applied sciences may also want a CV, a motivation letter or an interview.", offsetDays: -7 },
    { id: "final-diploma", title: "Translate your diploma and send it", detail: "Into German or English, by a certified translator. A Bulgarian diploma doesn't need an apostille." },
    { id: "enrol", title: "Accept the place and enrol", detail: "Enrolment at public universities starts in July. Without an entrance test, the usual last day is 5 September. Universities of applied sciences give you only a few days to confirm the place." },
  ],
  ...reviewed,
};

const hungary: ApplicationRoute = {
  id: "hu",
  name: "Universities in Hungary",
  url: "https://education.ec.europa.eu/study-in-europe/country-profiles/hungary",
  ownPortal: true,
  description:
    "For programmes in English you apply online to each university. Most have an entrance exam or an interview, usually online. These programmes are paid, for EU citizens too.",
  choices: "You apply to each university separately and pay each one's fee.",
  fees: "The application fee is between €100 and €340 at most universities, and you don't get it back. Some charge less if you apply early. Some also charge for the exam: in Debrecen it's $350.",
  steps: [
    { id: "exam", title: "Check the exam and start preparing", detail: "Medicine tests biology, chemistry and English. Economics and computer science usually test maths. At Corvinus University, a 5 in maths on your Bulgarian diploma can replace the test.", offsetDays: -90 },
    { id: "documents", title: "Collect your documents", detail: "Usually your grades so far, a passport, a CV, a motivation letter and a B2 English certificate. Many also want a medical certificate. ELTE asks for a passport, so check that yours is valid.", offsetDays: -45 },
    { id: "submit", title: "Apply early", detail: "Most universities invite you to the exam only once your documents and fee are in, so an early application leaves you more time.", offsetDays: -30 },
    { id: "deposit", title: "Accept the place in time", detail: "You may have only days to pay. Semmelweis University wants €2,000 within 14 days and doesn't return it.", source: "https://semmelweis.hu/admission/programs/medicine/" },
    { id: "final-diploma", title: "Translate your diploma into English and send it", detail: "Corvinus University wants it by 1 August and Semmelweis University, for medicine, by 21 August. The universities we checked don't list an apostille for Bulgarian documents." },
    { id: "enrol", title: "Enrol with the original diploma", detail: "Bring the original, its translation and your passport or ID card. Classes start in September." },
  ],
  ...reviewed,
};

const romania: ApplicationRoute = {
  id: "ro",
  name: "Universities in Romania",
  url: "https://studyinromania.gov.ro/recognition",
  ownPortal: true,
  description:
    "You apply to each university separately, under the same rules and for the same fees as Romanians. Your Bulgarian diploma must also be recognised in Romania, but it doesn't need an apostille.",
  choices: "You can apply to several universities. Each has its own form, documents and dates.",
  fees: "Every university sets its own application fee: €200 in Iași and 2,500 lei at Carol Davila in Bucharest. You don't get either back.",
  steps: [
    { id: "session", title: "Choose the session", detail: "Medicine in English opens between February and April. At Babeș-Bolyai University there are two sessions, in July and in September.", offsetDays: -90 },
    { id: "translation", title: "Order the translations", detail: "They must be notarised. Carol Davila in Bucharest accepts only Romanian. The medical universities in Iași and Cluj also accept English and French. Your birth certificate is usually needed too.", offsetDays: -45 },
    { id: "id", title: "Check your passport and medical certificate", detail: "The medical university in Cluj doesn't accept an ID card, only a passport. In Iași the medical certificate can't be older than 60 days.", offsetDays: -30 },
    { id: "submit", title: "Apply and prepare for the exam or interview", detail: "Medicine in Iași and Bucharest has an online interview. Computer science at Babeș-Bolyai has a written exam in maths or informatics.", offsetDays: -7 },
    { id: "recognition", title: "Have your diploma recognised", detail: "The national centre CNRED decides within 30 working days. Babeș-Bolyai University wants recognition before you apply. With a diploma from June you may miss July, so ask the faculty about the September session.", source: "https://cnred.edu.ro/en/preuniversity-studies/" },
    { id: "confirm", title: "Pay to keep your place", detail: "In Iași you pay two thirds of the yearly fee by 14 June 2027. In Bucharest in 2026 it was half the fee, within three days of the results." },
    { id: "enrol", title: "Enrol with the original diploma", detail: "Universities want the original on paper around the start of the academic year. Ask for the exact date." },
  ],
  ...reviewed,
};

const czechRepublic: ApplicationRoute = {
  id: "cz",
  name: "Universities in the Czech Republic",
  url: "https://www.studyin.cz",
  ownPortal: true,
  description:
    "You apply online to each faculty separately. Programmes in English are paid, for EU citizens too. Your Bulgarian diploma must be recognised before you enrol, but it doesn't need an apostille.",
  choices: "Each faculty has its own application and fee. The medical faculty in Brno takes applications only through its representatives abroad and lists none for Bulgaria, so write to it first.",
  fees: "The application fee is usually between 850 CZK (about €35) and €100. For medicine in Prague it's €285.",
  steps: [
    { id: "exam", title: "Check the exam and sign up for it", detail: "VŠE, Masaryk University and CTU accept the online Scio test for some programmes. You sign up weeks before: by 8 April for the test on 24 April, for example, and some faculties set an earlier day. Medicine in Prague has its own exam on 25 May.", offsetDays: -60, source: "https://www.econ.muni.cz/en/admissions/bachelor-studies/application-requirements" },
    { id: "documents", title: "Collect your documents", detail: "Usually a passport or ID card and an English certificate. Economics faculties also want a CV or a short motivation video. If you're still at school, ask for a letter that you will graduate.", offsetDays: -30 },
    { id: "submit", title: "Apply and pay the fee", detail: "Do both before the deadline. At VŠE, CTU and Charles University an application without a paid fee doesn't count.", offsetDays: -7 },
    { id: "school-letter", title: "Ask your school for a letter", detail: "VŠE and Charles University want a letter that your diploma lets you apply to university in Bulgaria. Ask for it in June, together with your diploma.", source: "https://www.vse.cz/english/study-at-vse/assessing-foreign-education-in-the-admissions-process/" },
    { id: "translation", title: "Make a notarised copy and translate it", detail: "You need an official translation into Czech or English. CTU accepts only Czech sworn translators. For Charles University the translation must be attached to the certified copy.", source: "https://www.cvut.cz/en/assessment-of-education-for-applying-to-ctu" },
    { id: "recognition", title: "Have your diploma recognised", detail: "The university does it for its own admission. At VŠE and the economics faculty in Brno it's free. At CTU it costs 950 CZK and you apply by 23 August. At Charles University it costs 990 CZK, with documents by 31 August.", source: "https://en.lf1.cuni.cz/for-admitted-students" },
    { id: "enrol", title: "Pay the tuition fee and enrol", detail: "Dates differ: 31 July for Business Administration at VŠE, 31 August for Economics there and 15 September for Informatics at CTU. Classes start in September." },
  ],
  ...reviewed,
};

const malta: ApplicationRoute = {
  id: "mt",
  name: "University of Malta",
  url: "https://www.um.edu.mt/apply",
  ownPortal: true,
  description:
    "Everything is taught in English and the bachelor's is free for EU citizens. With a Bulgarian diploma, though, the university offers you a one-year foundation course first, and that costs €6,600.",
  choices: "One online application. For October 2027 choose the foundation course in the subject area that leads to your degree.",
  fees: "The application costs €100 with a Bulgarian diploma, and €200 if you apply late.",
  steps: [
    { id: "ask", title: "Ask whether you need the foundation year", detail: "Write to intadmissions@um.edu.mt with your grades and the degree you want. Ask which foundation subject area leads to it. Count on four years in total, not three.", offsetDays: -120, source: "https://www.um.edu.mt/study/admissionsadvice/international/country-specificqualifications/bulgaria/" },
    { id: "english", title: "Take an English test", detail: "For the foundation year IELTS 5.5 is enough, with at least 5.0 in reading and writing. For the bachelor's you need 6.0. The result must reach the university by 30 September.", offsetDays: -90, source: "https://www.um.edu.mt/study/admissionsadvice/international/englishlanguagerequirements/" },
    { id: "documents", title: "Get certified copies and translations", detail: "You upload certified copies of your diploma and grades, a certified English translation and a detailed CV. If you haven't taken the English test yet, upload a note from the test centre with the date.", offsetDays: -14, source: "https://www.um.edu.mt/study/admissionsadvice/admissionsfaqs/" },
    { id: "submit", title: "Apply by 21 July", detail: "For October 2027 the deadline is 21 July 2027 at 14:00. If you get your diploma in June, order the translation straight away.", offsetDays: -3, source: "https://www.um.edu.mt/study/datesdeadlines/" },
    { id: "originals", title: "Show the originals in Malta", detail: "Bring your ID card or passport, your diploma and your grades. The university checks them in September and October, and only then registers you fully.", source: "https://www.um.edu.mt/study/admissionsadvice/international/verification/" },
  ],
  ...reviewed,
};

const mcast: ApplicationRoute = {
  id: "mcast",
  name: "MCAST, Malta",
  url: "https://mcast.edu.mt/how-to-apply-online-2/",
  ownPortal: true,
  description:
    "MCAST is a college with practical bachelor's degrees in English, free for EU citizens. EU citizens apply in the summer, not in the earlier round for students from outside the EU.",
  choices: "You apply on MCAST's own site. The University of Malta is a separate application.",
  fees: "Tuition is free for EU citizens. We found no application fee on the pages we read.",
  steps: [
    { id: "ask", title: "Ask how your maturas compare", detail: "The degrees ask for two A-levels and two Intermediate levels in set subjects. MCAST doesn't say how it counts Bulgarian maturas, so write to information@mcast.edu.mt before you plan on it.", offsetDays: -150 },
    { id: "mqric", title: "Get the MQRIC statement", detail: "The Maltese recognition centre MQRIC compares your diploma with the Maltese levels. MCAST doesn't process incomplete applications, so ask for it as soon as you have your diploma.", offsetDays: -30, source: "https://mcast.edu.mt/application-online-ft-mcast-courses/" },
    { id: "account", title: "Sort out your online account", detail: "The application asks for a Maltese electronic ID. In 2026 EU citizens abroad without one had to write to mcast7888@mcast.edu.mt.", offsetDays: -14, source: "https://mcast.edu.mt/application-online-ft-mcast-courses/" },
    { id: "submit", title: "Apply in July or August", detail: "In 2026 EU citizens could apply from 13 July to 14 August. MCAST hasn't published the 2027 dates yet. Upload everything before you send it.", offsetDays: -3, source: "https://mcast.edu.mt/application-online-ft-mcast-courses/" },
  ],
  ...reviewed,
};

export const nationalRoutes: ApplicationRoute[] = [austria, poland, hungary, romania, czechRepublic, malta, mcast, sweden, finland, ireland, slovenia, croatia, lithuania, portugal, spain, switzerland];

/** Null when the programme has its own portal. `portal` is the name in the programme's record. */
export function nationalRoute(country: string, portal: string): ApplicationRoute | null {
  switch (country) {
    case "Austria":
      return austria;
    case "Hungary":
      return hungary;
    case "Romania":
      return romania;
    case "Czech Republic":
      return czechRepublic;
    case "Malta":
      return /University of Malta/i.test(portal) ? malta : mcast;
    case "Poland":
      return poland;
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
