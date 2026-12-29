// Fictional students for the counsellor dashboard demo (/counsellor?demo=1),
// so schools can try it before creating an account. Names are invented.

import type { StudentState } from "@/lib/student-state";

type DemoStudent = { id: string; name: string; classLabel: string; updatedAt: string; state: Partial<StudentState> };

const app = (programmeId: string, status: StudentState["applications"][number]["status"], startedAt = "2026-09-20") => ({
  programmeId,
  status,
  documents: {},
  startedAt,
});

const details = (grade: number, averageGrade: number, extra: Partial<StudentState["details"]> = {}) =>
  ({ grade, averageGrade, grades: [], languages: [], tests: [], activities: [], ...extra }) as StudentState["details"];

const inEnglish: Record<string, string> = {
  "Мария Иванова": "Maria Ivanova",
  "Георги Петров": "Georgi Petrov",
  "Виктория Стоянова": "Viktoria Stoyanova",
  "Николай Димитров": "Nikolay Dimitrov",
  "Елена Колева": "Elena Koleva",
  "Александър Тодоров": "Aleksandar Todorov",
  "Йоана Михайлова": "Yoana Mihaylova",
  "Калоян Василев": "Kaloyan Vasilev",
  "12а": "12A",
  "12б": "12B",
  "11а": "11A",
  "11б": "11B",
  "Олимпиада по информатика": "Informatics olympiad",
  "Областен кръг, 2026; второ място в област Пловдив.": "Regional round, 2026; second place in Plovdiv region.",
};

/** `now` can be fixed, so the example on /schools doesn't change with the build date. */
export function demoStudents(locale: string, now = Date.now()): DemoStudent[] {
  const students = bulgarianStudents(now);
  if (locale === "bg") return students;
  return JSON.parse(JSON.stringify(students), (_, value) => (typeof value === "string" ? (inEnglish[value] ?? value) : value));
}

function bulgarianStudents(now: number): DemoStudent[] {
  const daysAgo = (n: number) => new Date(now - n * 86_400_000).toISOString();
  return [
    {
      id: "demo-1",
      name: "Мария Иванова",
      classLabel: "12а",
      updatedAt: daysAgo(1),
      state: {
        details: details(12, 5.82, { languages: [{ id: "l1", test: "ielts", score: 7.5, date: "2026-06-10" }], activities: [{ id: "a1", kind: "olympiad", title: "Олимпиада по информатика", description: "Областен кръг, 2026; второ място в област Пловдив." }] }),
        shortlist: ["bocconi-bemacs", "tudelft-aerospace", "edinburgh-informatics", "su-computer-science"],
        applications: [app("bocconi-bemacs", "preparing"), app("edinburgh-informatics", "preparing"), app("su-computer-science", "considering")],
        savedCareers: ["software-developer", "data-scientist"],
      },
    },
    {
      id: "demo-2",
      name: "Георги Петров",
      classLabel: "12а",
      updatedAt: daysAgo(3),
      state: {
        details: details(12, 5.4, { languages: [{ id: "l1", test: "ielts", score: 6.5, date: "2026-05-20" }] }),
        shortlist: ["kcl-law", "maastricht-european-law", "su-computer-science"],
        applications: [app("kcl-law", "preparing"), app("maastricht-european-law", "considering")],
      },
    },
    {
      id: "demo-3",
      name: "Виктория Стоянова",
      classLabel: "12б",
      updatedAt: daysAgo(2),
      state: {
        details: details(12, 5.95, { languages: [{ id: "l1", test: "cambridge", score: 200, date: "2026-03-14" }] }),
        shortlist: ["uva-psychology", "leiden-international-studies", "ucl-education-studies"],
        applications: [app("uva-psychology", "submitted", "2026-09-01"), app("ucl-education-studies", "ready_to_submit", "2026-09-05")],
        letters: [{ id: "x", kind: "ucas", title: "UCAS statement", programmeIds: [], body: "", notes: {}, updatedAt: daysAgo(4), versions: [] }],
      },
    },
    {
      id: "demo-4",
      name: "Николай Димитров",
      classLabel: "12б",
      updatedAt: daysAgo(46),
      state: { details: details(12, 4.9), shortlist: [], applications: [] },
    },
    {
      id: "demo-5",
      name: "Елена Колева",
      classLabel: "12б",
      updatedAt: daysAgo(6),
      state: {
        details: details(12, 5.6),
        shortlist: ["mup-medicine-en", "mus-dental-medicine"],
        applications: [app("mup-medicine-en", "considering")],
        savedCareers: ["physician"],
      },
    },
    {
      id: "demo-6",
      name: "Александър Тодоров",
      classLabel: "11а",
      updatedAt: daysAgo(9),
      state: {
        details: details(11, 5.1),
        shortlist: ["rwth-mechanical", "tu-sofia-engineering-en", "dtu-general-engineering"],
        assessment: { code: ["R", "I", "C"], scores: { R: 30, I: 26, A: 8, S: 10, E: 12, C: 22 }, fields: ["engineering"], completedAt: "2026-10-01" } as never,
      },
    },
    {
      id: "demo-7",
      name: "Йоана Михайлова",
      classLabel: "11а",
      updatedAt: daysAgo(12),
      state: { details: details(11, 5.7), shortlist: ["ual-graphic-communication", "polimi-product-design"], savedCareers: ["graphic-designer"] },
    },
    {
      id: "demo-8",
      name: "Калоян Василев",
      classLabel: "11б",
      updatedAt: daysAgo(35),
      state: { details: details(11, 4.6) },
    },
  ];
}

const briefs = {
  en: {
    summary:
      "Sample brief. Maria has a strong profile (average 5.82, IELTS 7.5) and three applications started, but the Bocconi deadline still has to be confirmed on the official site and the application is in preparation.",
    risks: ["No confirmed deadline yet for the Bocconi application", "No UCAS personal statement draft yet for Edinburgh"],
    questions: [
      "Which of your three applications matters most to you, and why?",
      "What is left before you can submit to Bocconi?",
      "Have you asked a teacher for a reference yet?",
    ],
    nextSteps: ["Check the Bocconi deadline on the official site together", "Start the UCAS statement in the Writing Studio", "Ask the maths teacher for a reference this week"],
  },
  bg: {
    summary:
      "Примерно обобщение. Мария има силен профил (успех 5.82, IELTS 7.5) и три започнати кандидатури, но срокът за Бокони още трябва да се потвърди на официалния сайт, а кандидатурата е в подготовка.",
    risks: ["Още няма потвърден краен срок за кандидатурата в Бокони", "Още няма чернова на личното есе за UCAS (Единбург)"],
    questions: [
      "Коя от трите кандидатури е най-важна за теб и защо?",
      "Какво остава, преди да подадеш в Бокони?",
      "Помоли ли вече учител за препоръка?",
    ],
    nextSteps: ["Проверете заедно срока за Бокони на официалния сайт", "Започни есето за UCAS в Студиото за писане", "Помоли учителя по математика за препоръка тази седмица"],
  },
};

export const demoBrief = (locale: string) => (locale === "bg" ? briefs.bg : briefs.en);
