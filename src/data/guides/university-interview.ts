import type { GuideContent } from "./types";

const source = { label: "University of Oxford", url: "https://www.ox.ac.uk/admissions/undergraduate/applying-to-oxford/guide/interviews" };
const weak = `"I chose Economics because it is very useful and you can find a good job. I am also interested in money and business."`;
const good = `"Two bakeries opened on my street within a year, and the price of bread went up, not down. In class we had learned that competition lowers prices. So I asked both owners. One said flour had become more expensive, the other said people now came for the coffee and noticed the bread price less. I liked that the simple rule was right and still didn't explain my street. I would like to learn how economists decide which part of a story to keep."`;

const guide: GuideContent = {
  en: {
    title: "University interview",
    searchTitle: "University interview: questions, example answer, practice",
    description: "How a university interview works, common questions, a weak and an improved answer, a practice timer and programmes in our catalogue that interview.",
    summary: "What they ask, how to answer, and a practice timer.",
    lead: "An interview checks two things: whether you understand what you are applying for, and how you think when you don't know the answer. It is usually online and lasts 10 to 30 minutes.",
    sections: [
      { heading: "Two kinds of interview", list: ["Motivation interview: why this programme, what you know about it, what you have done. Common in business, hospitality, health and the social sciences.", "Subject interview: a problem, a text or a graph, and you think out loud. Common at Oxford, Cambridge, in medicine and in some technical programmes."] },
      { heading: "What they look for", text: ["Oxford says its tutors look at how you think and respond to new ideas, and not at your manners, appearance or background. So saying “I'm not sure, but I would start with…” is a good answer. Silence is not."], source },
      { heading: "How to prepare in a week", list: ["Day 1: read everything you sent. They may ask about any line in it.", "Day 2: read the programme page and choose two courses you can talk about.", "Day 3: prepare three real stories: a project, a mistake, and work with other people.", "Day 4 and 5: practise out loud with a timer. Record yourself once.", "Day 6: a rehearsal with a person who asks “why?” after each answer.", "Day 7: check the camera, microphone, internet and document. Rest."] },
      { heading: "How to answer", text: ["Give the answer first, then an example, then what you learned from it. One to two minutes are enough. If you didn't understand the question, ask them to repeat it. That is normal, also in English."] },
      { heading: "Ask something yourself", text: ["Prepare two questions whose answers aren't on the website. For example: “Which first-year course do students find hardest, and why?”"] },
    ],
    example: {
      intro: "We wrote both answers for this guide. The question is: “Why do you want to study Economics?”",
      weak: { label: "Weak answer", text: weak, notes: ["It is true for almost every degree.", "It gives the interviewer nothing to ask about.", "It ends after ten seconds."] },
      good: { label: "Improved answer", text: good, notes: ["It starts with something the student saw.", "It compares school theory with real life.", "The student did something: asked the owners.", "It ends with a question that the degree can answer."] },
    },
    exercise: { heading: "Practise out loud", text: "Press the button and answer out loud. You have two minutes for each question. Nothing is recorded." },
    mistakes: ["Learning answers by heart. It is heard at once.", "Reading from the screen.", "Answering “because of the ranking”.", "Pretending to know something.", "Checking the camera one minute before the start."],
  },
  bg: {
    title: "Интервю за университет",
    searchTitle: "Интервю за университет: въпроси, пример и упражнение",
    description: "Как минава интервюто за университет, чести въпроси, слаб и подобрен отговор, упражнение с таймер и програми в каталога ни с интервю.",
    summary: "Какво питат, как да отговаряш и упражнение с таймер.",
    lead: "Интервюто проверява две неща: дали разбираш за какво кандидатстваш и как мислиш, когато не знаеш отговора. Обикновено е онлайн и продължава от 10 до 30 минути.",
    sections: [
      { heading: "Два вида интервю", list: ["За мотивация: защо тази програма, какво знаеш за нея, какво си направил. Често в бизнес, хотелиерство, здравни и социални специалности.", "По предмета: задача, текст или графика, а ти мислиш на глас. Често в Оксфорд, Кеймбридж, медицина и някои технически програми."] },
      { heading: "Какво търсят", text: ["От Оксфорд казват, че преподавателите гледат как мислиш и реагираш на нови идеи, а не обноските, външния вид или произхода ти. Затова „Не съм сигурен, но бих започнал от…“ е добър отговор. Мълчанието не е."], source },
      { heading: "Как да се подготвиш за седмица", list: ["Ден 1: прочети всичко, което си изпратил. Могат да попитат за всеки ред.", "Ден 2: прочети страницата на програмата и избери две дисциплини, за които можеш да говориш.", "Ден 3: подготви три истински истории: проект, грешка и работа с други хора.", "Ден 4 и 5: упражнявай се на глас с таймер. Веднъж се запиши.", "Ден 6: репетиция с човек, който след всеки отговор пита „защо?“.", "Ден 7: провери камерата, микрофона, интернета и документа си. Почини си."] },
      { heading: "Как да отговаряш", text: ["Първо отговора, после пример, накрая какво си научил от него. Една-две минути стигат. Ако не си разбрал въпроса, помоли да го повторят. Това е нормално, и на английски."] },
      { heading: "Попитай и ти нещо", text: ["Подготви два въпроса, чиито отговори ги няма на сайта. Например: „Which first-year course do students find hardest, and why?“"] },
    ],
    example: {
      intro: "И двата отговора сме написали ние за това ръководство. Въпросът е: „Why do you want to study Economics?“",
      weak: { label: "Слаб отговор", text: weak, notes: ["Вярно е за почти всяка специалност.", "Не дава на интервюиращия за какво да попита.", "Свършва след десет секунди."] },
      good: { label: "Подобрен отговор", text: good, notes: ["Започва с нещо, което ученикът е видял.", "Сравнява теорията от училище с живота.", "Ученикът е направил нещо: попитал е собствениците.", "Завършва с въпрос, на който специалността може да отговори."] },
    },
    exercise: { heading: "Упражнявай се на глас", text: "Натисни бутона и отговори на глас. Имаш две минути за всеки въпрос. Нищо не се записва." },
    mistakes: ["Научени наизуст отговори. Чува се веднага.", "Четене от екрана.", "Отговор „заради класацията“.", "Да се правиш, че знаеш нещо.", "Проверка на камерата минута преди началото."],
  },
};

export default guide;
