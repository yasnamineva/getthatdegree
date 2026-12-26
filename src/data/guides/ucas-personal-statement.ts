import type { GuideContent } from "./types";

const source = { label: "UCAS", url: "https://www.ucas.com/applying/applying-to-university/writing-your-personal-statement/the-new-personal-statement-for-2026-entry" };
const weak = `I am applying for Psychology because I find people very interesting and I love helping others. Psychology is a fascinating subject which is important in today's society.`;
const good = `My cousin stopped speaking for two months after a car accident, although the doctors found nothing wrong with his throat. I wanted to know how a mind can switch off a skill. Reading Oliver Sacks's "The Man Who Mistook His Wife for a Hat" gave me cases but few explanations, so I started an online introduction to neuroscience. What interests me most is the gap between the two: a story about one patient, and an experiment that must work for many. I would like to learn how psychologists move from one to the other, and when they should not.`;

const guide: GuideContent = {
  en: {
    title: "UCAS personal statement",
    searchTitle: "UCAS personal statement: the three questions, with examples",
    description: "The UCAS personal statement now has three questions and 4,000 characters in total. What to write in each, a weak and an improved answer, and an exercise.",
    summary: "The three questions, the character limit and an improved answer.",
    lead: "If you apply to the United Kingdom, one personal statement goes to all your choices. It is no longer one long essay. You answer three questions, and together they can have 4,000 characters with spaces.",
    sections: [
      { heading: "The rules", list: ["Three separate answers.", "At least 350 characters in each.", "No more than 4,000 characters in total, including spaces.", "You decide how to split them. Universities read the three answers as one text, so don't repeat yourself."], source },
      { heading: "Question 1: Why do you want to study this course or subject?", text: ["Start with a question or a problem inside the subject, not with yourself as a child. Name something you read, watched or made, and say what you think about it."] },
      { heading: "Question 2: How have your qualifications and studies helped you to prepare?", text: ["Choose two or three school subjects and link each to a skill the course needs. The form already shows your grades, so write about what you did in class: an experiment, an essay, a proof.", "UK readers may not know the Bulgarian system. One short explanation, such as “my advanced subject, seven hours a week”, helps."] },
      { heading: "Question 3: What else have you done to prepare outside of education?", text: ["Work, volunteering, caring for someone, a club, a competition. One experience with a clear lesson is better than a list of six."] },
      { heading: "How to divide the characters", text: ["Our suggestion, not a UCAS rule: about 1,600 for the first question, 1,300 for the second and 1,100 for the third. For a course with practical work, such as nursing, give more to the third."] },
      { heading: "When to send it", text: ["For autumn 2027, UCAS guarantees equal consideration to applications sent by 13 January 2027. Oxford, Cambridge and most medicine courses close in October of the year before."], source: { label: "UCAS dates and deadlines", url: "https://www.ucas.com/applying/applying-university/dates-and-deadlines-uni-applications" } },
    ],
    example: {
      intro: "We wrote both answers to question 1 for this guide. They are not from a real applicant. UCAS compares statements with each other, so don't copy them.",
      weak: { label: "Weak answer", text: weak, notes: ["It would fit any subject about people.", "“In today's society” says nothing.", "At about 170 characters it is under the minimum of 350."] },
      good: { label: "Improved answer", text: good, notes: ["It starts with a concrete question.", "The book is there because of what the writer thought about it.", "It names a real problem inside psychology.", "No university is named, because all choices read the same text."] },
    },
    exercise: { heading: "Collect your material", text: "Answer the three prompts. When you continue, they open in the studio next to the three questions and a character counter." },
    mistakes: ["Naming one university.", "Retelling the plot of a book.", "Leaving question 2 as a list of grades.", "Writing in Bulgarian first and translating word for word.", "Finishing on the last evening."],
  },
  bg: {
    title: "UCAS personal statement",
    searchTitle: "UCAS personal statement: трите въпроса, с пример",
    description: "Personal statement в UCAS вече е с три въпроса и общо 4000 знака. Какво да напишеш във всеки, слаб и подобрен отговор и упражнение.",
    summary: "Трите въпроса, ограничението за знаци и подобрен отговор.",
    lead: "Ако кандидатстваш във Великобритания, един personal statement отива при всичките ти избори. Той вече не е едно дълго есе. Отговаряш на три въпроса, които заедно могат да имат 4000 знака с интервалите.",
    sections: [
      { heading: "Правилата", list: ["Три отделни отговора.", "Поне 350 знака във всеки.", "Не повече от 4000 знака общо, с интервалите.", "Ти решаваш как да ги разпределиш. Университетите четат трите отговора като един текст, затова не се повтаряй."], source },
      { heading: "Въпрос 1: Why do you want to study this course or subject?", text: ["Защо искаш да учиш тази специалност? Започни с въпрос или проблем от самата област, а не с детството си. Назови нещо, което си чел, гледал или направил, и кажи какво мислиш за него."] },
      { heading: "Въпрос 2: How have your qualifications and studies helped you to prepare?", text: ["Как те е подготвило училището? Избери два-три предмета и свържи всеки с умение, нужно за специалността. Оценките ти вече са във формуляра, затова пиши какво си правил в час: опит, есе, доказателство.", "Във Великобритания може да не познават българската система. Помага едно кратко обяснение, например „my advanced subject, seven hours a week“."] },
      { heading: "Въпрос 3: What else have you done to prepare outside of education?", text: ["Какво друго си направил извън училище? Работа, доброволчество, грижа за близък, клуб, състезание. Едно преживяване с ясен извод е по-добро от списък с шест."] },
      { heading: "Как да разпределиш знаците", text: ["Това е наше предложение, а не правило на UCAS: около 1600 за първия въпрос, 1300 за втория и 1100 за третия. За специалност с практика, например сестринство, дай повече на третия."] },
      { heading: "Кога да го изпратиш", text: ["За есента на 2027 г. UCAS гарантира равно разглеждане на кандидатурите, изпратени до 13 януари 2027 г. За Оксфорд, Кеймбридж и повечето медицински специалности срокът е през октомври предходната година."], source: { label: "UCAS: срокове", url: "https://www.ucas.com/applying/applying-university/dates-and-deadlines-uni-applications" } },
    ],
    example: {
      intro: "И двата отговора на въпрос 1 сме написали ние за това ръководство. Не са от реален кандидат. UCAS сравнява текстовете помежду им, затова не ги преписвай.",
      weak: { label: "Слаб отговор", text: weak, notes: ["Подхожда за всяка специалност, свързана с хора.", "„In today's society“ не казва нищо.", "С около 170 знака е под минимума от 350."] },
      good: { label: "Подобрен отговор", text: good, notes: ["Започва с конкретен въпрос.", "Книгата е там заради това, което авторът е помислил за нея.", "Назовава истински проблем в психологията.", "Не споменава университет, защото всички избори четат един и същ текст."] },
    },
    exercise: { heading: "Събери материала си", text: "Отговори на трите въпроса. Когато продължиш, отговорите се отварят в студиото до трите полета и брояч на знаците." },
    mistakes: ["Споменаване на един конкретен университет.", "Преразказ на книга.", "Списък с оценки във въпрос 2.", "Писане първо на български и превод дума по дума.", "Завършване в последната вечер."],
  },
};

export default guide;
