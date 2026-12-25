// Text of the page for schools. It describes the counsellor dashboard and the
// access rules in supabase/migrations/20261103120000_schools.sql as they are;
// change both together. docs/pilot follows the same weeks.

import type { IconName } from "@/components/icons";

export const gets: { icon: IconName; title: string; text: string }[] = [
  { icon: "chart", title: "One list of your students", text: "Who has started, who has a deadline soon and who may need help, by class." },
  { icon: "calendar", title: "Every deadline together", text: "The next 90 days for all students, taken from the programmes they are applying to." },
  { icon: "pencil", title: "Private notes", text: "Write down what you agreed with a student. Only staff who joined your school on GetThatDegree can read it." },
  { icon: "book", title: "Paper and spreadsheets", text: "Print a class overview or a sheet with the join code, or export the list for Excel." },
];

export const counsellorSees = [
  "Shortlist, applications and what is overdue",
  "Grades, language certificates and test results the student has entered",
  "A flag with the reason next to it, for example \"Final year and no applications yet\"",
  "An AI summary before a meeting, if you ask for one and it is switched on",
];

export const studentSees = [
  "Programmes in Bulgaria and abroad, with links to the official pages",
  "A quiz about interests, a cost calculator and a comparison of programmes",
  "A list of tasks, documents and dates for each application",
  "The name of the school they joined, what staff can see and a button to leave",
];

export const weeks: { when: string; title: string; text: string }[] = [
  { when: "Before the start", title: "Agree on the rules", text: "The head teacher agrees, the data agreement is signed and parents get a letter. No student joins before that." },
  { when: "Week 1", title: "Set up", text: "The counsellor creates the school and gets the codes. We do a 30-minute training." },
  { when: "Week 2", title: "One lesson", text: "A 45-minute lesson with one or two classes. Students try the free tools. Those who want to can join with the code." },
  { when: "Weeks 3 and 4", title: "First plans", text: "Students choose programmes to compare. You put them in classes and see who hasn't started." },
  { when: "Weeks 5 to 8", title: "Short meetings", text: "You use the list to decide who to talk to first, and write down the next step." },
  { when: "Weeks 9 and 10", title: "Look back and decide", text: "A short survey, the numbers we agreed on, and a decision: stop, change something or continue in autumn." },
];

export const dataRows: { what: string; who: string; note: string }[] = [
  { what: "The student's plan: profile, date of birth, grades, shortlist, applications, tasks and drafts", who: "The student. Staff of the school they joined. A linked parent.", note: "Staff can read it but not change it. The dashboard doesn't show the text of drafts, but staff access covers the whole saved plan." },
  { what: "Notes by staff", who: "Staff of the same school", note: "Students don't see them in the app, but they may have the right to ask for them. Write only what you would say to the student." },
  { what: "Class", who: "The student's school staff", note: "Entered by staff, not by the student." },
  { what: "AI summary before a meeting", who: "The staff member who asked for it", note: "The plan goes to an AI service without the student's name or the text of drafts. Your last five notes are sent as you wrote them, so leave names out." },
  { what: "Data of students who haven't joined", who: "The school sees nothing", note: "They can use GetThatDegree without joining a school." },
];

export const asks = [
  "The head teacher's agreement and one person who leads the pilot",
  "Your data protection officer reads the data agreement before anyone joins",
  "A letter to parents before the first lesson",
  "One lesson of 45 minutes, and about an hour a week from the counsellor",
  "Joining stays a free choice and has no effect on grades",
  "Honest answers at the end, also if it didn't help",
];

export const faqs: { q: string; a: string }[] = [
  { q: "What does it cost?", a: "Nothing for the school. Students can search, compare, plan any number of Bulgarian programmes and one country abroad at a time for free. Paid plans for families exist on our site, but payments aren't switched on yet. The school never has to recommend them." },
  { q: "Do all students have to take part?", a: "No. Each student decides, can say no without a reason and can leave at any time. They can also use the tools without joining." },
  { q: "What about parents?", a: "A child under 14 can't save data in an account or join a school until a parent agrees in GetThatDegree. For older students we suggest a letter to every parent. Your data protection officer can tell you whether you need more." },
  { q: "Which classes are best to start with?", a: "Grade 11. They have time to choose before applications open in autumn, and the Matura isn't in the way yet." },
  { q: "Do you apply for the students?", a: "No. Students apply themselves on the university's or the country's official site. We can't promise anyone a place." },
  { q: "Are the dates and fees always right?", a: "No. We read them from official pages and show the source and the day we checked. Some are missing and some can change, so check the official page before you act." },
  { q: "What happens to the data when a student leaves?", a: "Staff stop seeing the plan straight away. Notes that staff wrote aren't deleted automatically yet, so when they are deleted has to be in the data agreement." },
];
