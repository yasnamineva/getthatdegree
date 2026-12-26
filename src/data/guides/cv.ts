import type { GuideContent } from "./types";

const source = { label: "Europass", url: "https://europass.europa.eu/en/create-europass-cv" };
const cv = `ELENA PETROVA (example)
Plovdiv, Bulgaria | name@example.com

EDUCATION
2022 to 2027  Mathematics High School, Plovdiv. Expected graduation: May 2027
  Average grade so far: 5.80 out of 6.00 (6.00 is the highest)
  Advanced subjects: Mathematics, Biology

PROJECTS
2026  Water quality in the Maritsa river, school research project
  Took 24 samples with two classmates and compared them with public data
  Presented the results to 80 people at a regional youth conference

ACTIVITIES
2024 to now  Volunteer, animal shelter, 3 hours a week
  Train new volunteers and keep the feeding schedule

LANGUAGES
Bulgarian: native | English: C1 (IELTS 7.5, October 2026) | German: A2

SKILLS
Excel (charts, formulas), basic Python, first aid certificate (2025)`;

const guide: GuideContent = {
  en: {
    title: "CV in English for university",
    searchTitle: "CV in English for university: example for students",
    description: "How to write a CV in English for university when you have no work experience: sections, order, an example for a school student and common mistakes.",
    summary: "What to put in it when you have no work experience, with an example.",
    lead: "A university CV is a one-page list of facts. The letter tells your story, the CV lets the reader check it. You don't need work experience: school projects, volunteering and competitions count.",
    sections: [
      { heading: "Sections, in this order", list: ["Name, town, email. No ID number and no full address.", "Education: school, expected graduation, average grade with the scale, advanced subjects.", "Projects and competitions, with your result.", "Activities, volunteering and jobs.", "Languages with a level and a certificate if you have one.", "Skills you can show, for example a program or a driving licence."] },
      { heading: "Explain the Bulgarian grades", text: ["Outside Bulgaria few people know our scale. Write “5.80 out of 6.00 (6.00 is the highest)”. Don't convert it yourself to another country's scale: the university does that."] },
      { heading: "Write each line as a result", text: ["Start with a verb and add a number where you can. “Helped at a shelter” becomes “Train new volunteers, 3 hours a week since 2024”. Europass gives the same advice: clear and simple language, strong verbs, and the newest experience first."], source },
      { heading: "Europass or your own template?", text: ["Both are fine unless the programme asks for one of them. Some ask for a certain length or their own form, so read the page first. Our builder makes a clean CV from your profile."] },
    ],
    example: {
      intro: "We made this CV up for the guide. The person isn't real.",
      good: { label: "CV of a 12th grader", text: cv, notes: ["One page and no photo. Add a photo only if the page asks for it.", "The scale of the grade is explained.", "Every line has a date and a fact.", "Languages have a level, not “very good”."] },
    },
    exercise: { heading: "Check your CV", text: "Read it once, then tick what is true." },
    mistakes: ["A CV of three pages with every course since fifth grade.", "“Communicative, responsible, team player” with no example.", "An email address you made when you were twelve.", "Different dates in the CV and in the application form.", "Sending a Word file that looks different on another computer. Send a PDF."],
  },
  bg: {
    title: "CV на английски за университет",
    searchTitle: "CV на английски за университет: пример за ученици",
    description: "Как да напишеш CV на английски за университет без трудов опит: раздели, подредба, пример за ученик и чести грешки.",
    summary: "Какво да включиш, ако нямаш трудов опит, с пример.",
    lead: "CV-то за университет е списък с факти на една страница. Писмото разказва историята ти, а CV-то позволява да се провери. Не ти трябва трудов опит: броят се училищни проекти, доброволчество и състезания.",
    sections: [
      { heading: "Раздели в този ред", list: ["Име, град, имейл. Без ЕГН и без точен адрес.", "Образование: училище, кога завършваш, среден успех със скалата, профилирани предмети.", "Проекти и състезания, с твоя резултат.", "Дейности, доброволчество и работа.", "Езици с ниво и сертификат, ако имаш.", "Умения, които можеш да покажеш, например програма или шофьорска книжка."] },
      { heading: "Обясни българските оценки", text: ["Извън България малко хора познават нашата скала. Напиши „5.80 out of 6.00 (6.00 is the highest)“. Не превръщай оценката сам в скалата на друга държава: това го прави университетът."] },
      { heading: "Пиши всеки ред като резултат", text: ["Започни с глагол и добави число, където можеш. „Помагах в приют“ става „Train new volunteers, 3 hours a week since 2024“. Europass съветва същото: ясен и прост език, силни глаголи и най-новото отгоре."], source },
      { heading: "Europass или собствен шаблон?", text: ["И двете стават, освен ако програмата не иска едното. Някои искат точна дължина или собствен формуляр, затова първо прочети страницата. Нашият инструмент прави чисто CV от профила ти."] },
    ],
    example: {
      intro: "Това CV сме измислили ние за ръководството. Човекът не е истински.",
      good: { label: "CV на дванайсетокласник", text: cv, notes: ["Една страница без снимка. Сложи снимка само ако я искат.", "Скалата на оценката е обяснена.", "Всеки ред има дата и факт.", "Езиците са с ниво, а не с „много добър“."] },
    },
    exercise: { heading: "Провери CV-то си", text: "Прочети го веднъж и отметни какво е вярно." },
    mistakes: ["CV от три страници с всеки курс от пети клас насам.", "„Комуникативен, отговорен, работя в екип“ без пример.", "Имейл адрес, който си направил на дванайсет.", "Различни дати в CV-то и във формуляра.", "Изпращане на Word файл, който на друг компютър изглежда различно. Изпрати PDF."],
  },
};

export default guide;
