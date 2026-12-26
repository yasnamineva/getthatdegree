import type { GuideContent } from "./types";

const weak = `Dear Sir or Madam,

I have always been passionate about computers since I was a child. I am a hard-working, motivated and responsible person who loves challenges. Your prestigious university is one of the best in the world and it would be a dream come true to study there.

At school I have excellent grades. I also like sports and travelling. I believe that I am the perfect candidate for your programme and I will not disappoint you.

Thank you for your time.`;

const good = `Dear Admissions Committee,

Last winter the heating in my school kept failing, and nobody could say which rooms were cold. I built six temperature sensors with a classmate and wrote a small program that showed the readings on one page. I want to study Computer Science because of what went wrong: half of the readings were lost, and I did not know why.

To find out, I read about networks and learned that my program did not check whether a message had arrived. Fixing it took three weeks. In my maths class I had met proofs as something finished; here I had to argue with myself about every case. This is the kind of work I want to do more of.

At school I take advanced mathematics and informatics, with an average of 5.70. I also run a Saturday club where I teach ten younger students to program. Explaining a loop to a 12-year-old showed me which things I only thought I understood.

I am applying to your programme because the first year combines programming with discrete mathematics, and because the second-year project is done with a company. I would like to work on systems that keep running when a part of them fails, as my sensors did not.

After my degree I plan to work with energy data. Bulgaria has many old public buildings like my school, and I know at least one that would be glad to have me back.

Yours faithfully,
[Name]`;

const guide: GuideContent = {
  en: {
    title: "Motivation letter for university",
    searchTitle: "Motivation letter for university: structure and example",
    description: "How to write a motivation letter for university: what goes in each paragraph, a weak and an improved example with notes, and programmes that ask for one.",
    summary: "What goes in each paragraph, with a weak and an improved example.",
    lead: "A motivation letter answers three questions: why this subject, why this programme, and why you. It is usually one page. Most weak letters fail for the same reason: they could be sent to any university.",
    sections: [
      {
        heading: "What to write in each paragraph",
        list: [
          "Opening: one real moment that made you interested. Two or three sentences.",
          "Preparation: what you did about that interest. School subjects, a project, a competition, a book, a job.",
          "What you learned: one thing that surprised you or that you got wrong at first.",
          "Why this programme: two details you can only know if you read its page, for example a course or a project.",
          "Where it leads: a direction is enough. You don't need a job title.",
        ],
      },
      {
        heading: "How to make it specific",
        text: [
          "Take each sentence and ask: could a classmate have written this? If yes, add a detail or delete it. “I am responsible” becomes “I run a Saturday club for ten younger students”.",
          "Then open the programme page and write down three things that exist only there. Use the two that fit your story best.",
        ],
      },
      {
        heading: "Length, language and format",
        text: [
          "Follow the limit on the programme page. If there is none, aim for one page, about 400 to 600 words.",
          "Write in the teaching language of the programme, unless the page says otherwise. Use one normal font, short paragraphs and no decorations. Save it as a PDF with your name in the file name.",
        ],
      },
      {
        heading: "Can you use AI?",
        text: [
          "Check the university's rules first. Some forbid it, others allow help with language. Never send a text that AI wrote: it sounds like everyone else's, and you may be asked about it in an interview.",
          "Our studio asks questions and comments on your draft. It doesn't write the letter for you.",
        ],
      },
    ],
    example: {
      intro: "We wrote both letters for this guide. They are not from a real applicant, so don't copy them.",
      weak: {
        label: "Weak version",
        text: weak,
        notes: ["Nothing here is about one person or one university.", "“Passionate since I was a child” and “dream come true” appear in thousands of letters.", "It lists qualities but shows no proof.", "It praises the university instead of naming something from the programme."],
      },
      good: {
        label: "Improved version",
        text: good,
        notes: ["It opens with a real problem, and the problem returns at the end.", "It admits a mistake and says what came from it.", "The grade is there, but it is one short sentence.", "It names two things from the programme page. In your letter they must be real ones.", "The ending gives a direction without big promises."],
      },
    },
    exercise: { heading: "Write your first draft in 20 minutes", text: "Answer briefly. When you continue, your answers open in the studio next to an empty page." },
    mistakes: ["The name of another university left in the text.", "Retelling the CV line by line.", "Quotes from famous people.", "Explaining why the city is nice instead of why the programme fits.", "Sending it without another person reading it."],
  },
  bg: {
    title: "Мотивационно писмо за университет",
    searchTitle: "Мотивационно писмо за университет: структура и пример",
    description: "Как се пише мотивационно писмо за университет: какво съдържа всеки абзац, слаб и подобрен пример с бележки и програми, които го искат.",
    summary: "Какво съдържа всеки абзац, със слаб и подобрен пример.",
    lead: "Мотивационното писмо отговаря на три въпроса: защо тази специалност, защо тази програма и защо ти. Обикновено е една страница. Повечето слаби писма имат един и същ проблем: могат да се изпратят до всеки университет.",
    sections: [
      {
        heading: "Какво да напишеш във всеки абзац",
        list: [
          "Начало: един истински момент, който е събудил интереса ти. Две-три изречения.",
          "Подготовка: какво направи с този интерес. Предмети в училище, проект, състезание, книга, работа.",
          "Какво научи: нещо, което те изненада или което в началото сбърка.",
          "Защо тази програма: две подробности, които се знаят само ако си чел страницата ѝ, например дисциплина или проект.",
          "Накъде води: стига посока. Не е нужно да назовеш длъжност.",
        ],
      },
      {
        heading: "Как да стане конкретно",
        text: [
          "Вземи всяко изречение и се запитай: може ли да го е написал съученик? Ако да, добави подробност или го изтрий. „Отговорен съм“ става „Водя съботен клуб за десет по-малки ученици“.",
          "После отвори страницата на програмата и запиши три неща, които ги има само там. Използвай двете, които най-добре пасват на историята ти.",
        ],
      },
      {
        heading: "Дължина, език и формат",
        text: [
          "Спазвай ограничението на страницата на програмата. Ако няма такова, цели се в една страница, около 400 до 600 думи.",
          "Пиши на езика на обучение, освен ако на страницата не пише друго. Един обикновен шрифт, кратки абзаци, без украса. Запази го като PDF с името си във файла.",
        ],
      },
      {
        heading: "Може ли с изкуствен интелект?",
        text: [
          "Първо виж правилата на университета. Някои го забраняват, други допускат помощ за езика. Не изпращай текст, написан от AI: звучи като всички останали, а на интервю могат да те питат за него.",
          "Студиото ни задава въпроси и коментира черновата ти. То не пише писмото вместо теб.",
        ],
      },
    ],
    example: {
      intro: "И двете писма сме написали ние за това ръководство. Не са от реален кандидат, затова не ги преписвай. Те са на английски, защото така се пише за повечето програми в чужбина.",
      weak: {
        label: "Слаб вариант",
        text: weak,
        notes: ["Нищо тук не е за един човек или един университет.", "„Passionate since I was a child“ и „dream come true“ ги има в хиляди писма.", "Изброява качества, но не дава доказателство.", "Хвали университета, вместо да назове нещо от програмата."],
      },
      good: {
        label: "Подобрен вариант",
        text: good,
        notes: ["Започва с истински проблем, който се връща и накрая.", "Признава грешка и казва какво е излязло от нея.", "Успехът е споменат, но само с едно кратко изречение.", "Назовава две неща от страницата на програмата. В твоето писмо те трябва да са истински.", "Краят дава посока без големи обещания."],
      },
    },
    exercise: { heading: "Първа чернова за 20 минути", text: "Отговори накратко. Когато продължиш, отговорите ти се отварят в студиото до празен лист." },
    mistakes: ["Останало име на друг университет.", "Преразказване на CV-то ред по ред.", "Цитати от известни хора.", "Обяснение защо градът е хубав, вместо защо програмата ти подхожда.", "Изпращане, без друг човек да го е прочел."],
  },
};

export default guide;
