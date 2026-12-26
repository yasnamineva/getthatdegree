import type { GuideContent } from "./types";

const source = { label: "University of the Arts London", url: "https://www.arts.ac.uk/study-at-ual/apply/portfolio-advice" };
const page = `Project 3 of 5: A bench for my grandmother's street
March to May 2026. Cardboard, then pine. Scale model 1:5.

The problem: people wait 20 minutes for the bus and there is nowhere to sit.
What I tried: I measured how high my grandmother and four neighbours sit comfortably. The first model was too low for all of them.
What changed: I raised the seat by 6 cm and added an arm to push up from.
What I would do next: test it outside, in the rain.

[Photo 1: sketches and measurements]  [Photo 2: failed cardboard model]  [Photo 3: final model]`;

const guide: GuideContent = {
  en: {
    title: "Portfolio for art, design and architecture",
    searchTitle: "University portfolio: art, design and architecture",
    description: "How to build a portfolio for art, design or architecture: how many projects, what each page should show, an example page and what real programmes ask for.",
    summary: "How many projects to show, what goes on a page and what programmes really ask for.",
    lead: "A portfolio shows how you think, not only what you can draw. Universities want to see how an idea starts, changes and ends. Unfinished work and mistakes belong in it, if you explain them.",
    sections: [
      { heading: "Start with the programme's rules", text: ["Every programme sets its own number of pages, format and upload system. Write them down before you choose any work. Below you'll find what programmes in our catalogue ask for, with the official page."] },
      {
        heading: "Choose the work",
        text: ["The University of the Arts London advises work from 3 to 5 projects that shows a range of ideas and skills. It also says to include experiments and mistakes, and to state your role in group work."],
        list: ["One project you can talk about for ten minutes.", "One where you changed direction halfway.", "One in a different material or medium.", "Drawings from life, if you apply for art or architecture.", "Something you made outside school."],
        source,
      },
      { heading: "Build each project page", list: ["A title, date, material and size.", "The question you started with, in one sentence.", "Two or three pictures of the process.", "The result, as the largest picture.", "One sentence on what you would change."] },
      { heading: "Prepare the files", text: ["Photograph work in daylight, straight from the front, on a plain background. Use landscape pages and leave empty space around the pictures. The University of the Arts London asks for at least size 12 for notes on the page.", "Check the size of the file before the last day. Upload it early, then open it again on another device."], source },
      { heading: "How long it takes", text: ["Plan at least three months: one to collect and choose, one to finish what is missing, and one for photos, layout and feedback. If you prepare for a Bulgarian drawing exam too, start earlier: they are different tasks."] },
    ],
    example: {
      intro: "We wrote this page for the guide. It shows the text of one project, not a real student's work.",
      good: { label: "One project page", text: page, notes: ["The idea comes from a real person, not from “I wanted to make a bench”.", "The failed model is shown and explained.", "The numbers show that something was measured.", "It takes 20 seconds to read. The pictures do the rest."] },
    },
    exercise: { heading: "Check your portfolio", text: "Go through your pages and tick what is true." },
    mistakes: ["Only finished, perfect pieces with no process.", "Copies of photos or of other artists' work without saying so.", "Many similar drawings that show the same skill.", "Long texts nobody can read on a screen.", "The same portfolio for every programme."],
  },
  bg: {
    title: "Портфолио за изкуство, дизайн и архитектура",
    searchTitle: "Портфолио за кандидатстване: дизайн, изкуство, архитектура",
    description: "Как да направиш портфолио за дизайн, изкуство или архитектура: колко проекта, какво има на всяка страница, пример и какво искат реални програми.",
    summary: "Колко проекта да покажеш, какво има на една страница и какво наистина искат програмите.",
    lead: "Портфолиото показва как мислиш, а не само какво можеш да нарисуваш. Университетите искат да видят как една идея започва, променя се и завършва. Незавършената работа и грешките имат място в него, ако ги обясниш.",
    sections: [
      { heading: "Започни от правилата на програмата", text: ["Всяка програма сама определя броя страници, формата и системата за качване. Запиши ги, преди да избираш работи. По-долу виждаш какво искат програмите в каталога ни, с официалната страница."] },
      {
        heading: "Избери работите",
        text: ["University of the Arts London съветва да покажеш работи от 3 до 5 проекта с различни идеи и умения. Там препоръчват да включиш и опити и грешки, а при групова работа да кажеш каква е била твоята роля."],
        list: ["Един проект, за който можеш да говориш десет минути.", "Един, в който по средата си сменил посоката.", "Един с друг материал или техника.", "Рисунки от натура, ако кандидатстваш за изкуство или архитектура.", "Нещо, което си направил извън училище."],
        source,
      },
      { heading: "Подреди страницата на всеки проект", list: ["Заглавие, дата, материал и размер.", "Въпросът, от който си тръгнал, в едно изречение.", "Две-три снимки от процеса.", "Резултатът като най-голяма снимка.", "Едно изречение какво би променил."] },
      { heading: "Подготви файловете", text: ["Снимай на дневна светлина, право отпред, на едноцветен фон. Използвай хоризонтални страници и остави празно място около снимките. University of the Arts London иска поне 12 размер на шрифта за бележките.", "Провери размера на файла преди последния ден. Качи го рано и после го отвори на друго устройство."], source },
      { heading: "Колко време отнема", text: ["Предвиди поне три месеца: един за събиране и избор, един, за да довършиш липсващото, и един за снимки, подредба и мнения. Ако се готвиш и за изпит по рисуване в България, започни по-рано: това са различни задачи."] },
    ],
    example: {
      intro: "Тази страница сме написали ние за ръководството. Тя показва текста към един проект, а не работа на реален ученик. На английски е, защото така се иска в повечето програми в чужбина.",
      good: { label: "Страница за един проект", text: page, notes: ["Идеята идва от истински човек, а не от „исках да направя пейка“.", "Неуспешният модел е показан и обяснен.", "Числата доказват, че нещо е било измерено.", "Чете се за 20 секунди. Останалото го казват снимките."] },
    },
    exercise: { heading: "Провери портфолиото си", text: "Мини през страниците си и отметни какво е вярно." },
    mistakes: ["Само завършени, съвършени работи без процес.", "Копия на снимки или на чужди творби, без да го кажеш.", "Много подобни рисунки, които показват едно и също умение.", "Дълги текстове, които не се четат на екран.", "Едно и също портфолио за всички програми."],
  },
};

export default guide;
