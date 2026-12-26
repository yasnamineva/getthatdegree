import type { GuideContent } from "./types";

const weak = `I deserve this scholarship because I am an excellent student and my family cannot afford my education. Studying abroad has always been my dream. If I receive the scholarship, I will work very hard and I will be very grateful.`;
const good = `Your foundation supports students who bring what they learn back to small towns. I come from one. Our town has 9,000 people and one speech therapist, who sees each child for 20 minutes every second week.

For two years I have helped in her office on Fridays. I prepare the cards and note which exercises a child has done at home. Last spring I made a simple weekly sheet with pictures for the parents. Before it, 5 of 14 families practised regularly. In June, 11 did.

I have been accepted for a degree in Speech Therapy. Tuition is covered by the state, but rent is not: it would take about half of what my mother earns. With the scholarship I could spend my free days in practice instead of in a shop.

In the third year I plan to test the parent sheet with a larger group and publish it free of charge in Bulgarian.`;

const guide: GuideContent = {
  en: {
    title: "Scholarship essay",
    searchTitle: "Scholarship essay: structure, example and exercise",
    description: "How to write a scholarship essay: how to use the funder's criteria, how to write about money, a weak and an improved example, and scholarships that ask for one.",
    summary: "How to answer the funder's criteria, with a weak and an improved example.",
    lead: "A scholarship essay isn't a motivation letter with another title. The university asks if you can study. The funder asks if its money will achieve what it was given for.",
    sections: [
      { heading: "Start with the criteria", text: ["Copy the conditions from the official page into a table with two columns. On the left, what they want: grades, need, leadership, a field, a return to Bulgaria. On the right, your proof for each. An empty row shows you where to look for an example, or that this isn't your scholarship."] },
      { heading: "A structure that works", list: ["The link: what the funder wants to achieve and where you stand in it.", "Proof: one thing you did, with a result.", "The need: what it costs, what is covered, what is missing.", "The use: what exactly the money changes.", "What comes after: who else will benefit."] },
      { heading: "How to write about money", text: ["Be exact and calm. “Rent would take about half of what my mother earns” says more than “we are in a difficult situation”. Write only what you can show with a document. Our budget calculator can help you work out the numbers."] },
      { heading: "Length and language", text: ["Follow the limit exactly. If there is none, 300 to 600 words are usually enough. Bulgarian foundations usually want Bulgarian, foreign ones the language of the programme."] },
    ],
    example: {
      intro: "We wrote both texts for this guide. The person and the foundation are not real.",
      weak: { label: "Weak version", text: weak, notes: ["It says “I deserve” but gives no proof.", "It doesn't mention what the funder wants.", "The need is a general sentence with no numbers.", "Gratitude isn't a plan."] },
      good: { label: "Improved version", text: good, notes: ["The first sentence answers the foundation's aim.", "The result has numbers: from 5 to 11 of 14 families.", "The need is exact and has no complaint in it.", "The last sentence shows who else benefits."] },
    },
    exercise: { heading: "Collect the material for your essay", text: "Answer briefly. When you continue, your answers open in the studio next to an empty page." },
    mistakes: ["The same essay for every scholarship.", "Writing only about how hard things are.", "Promises that don't depend on you.", "Missing one document because the essay took all the time.", "Going over the limit “only a little”."],
  },
  bg: {
    title: "Есе за стипендия",
    searchTitle: "Есе за стипендия: структура, пример и упражнение",
    description: "Как се пише есе за стипендия: как да използваш критериите, как да пишеш за пари, слаб и подобрен пример и стипендии, които искат такъв текст.",
    summary: "Как да отговориш на критериите, със слаб и подобрен пример.",
    lead: "Есето за стипендия не е мотивационно писмо с друго заглавие. Университетът пита дали можеш да учиш. Фондацията пита дали парите ѝ ще постигнат това, за което са дадени.",
    sections: [
      { heading: "Започни от критериите", text: ["Препиши условията от официалната страница в таблица с две колони. Вляво е какво искат: успех, нужда, лидерство, област, връщане в България. Вдясно е твоето доказателство за всяко. Празният ред показва къде да търсиш пример или че това не е твоята стипендия."] },
      { heading: "Структура, която работи", list: ["Връзката: какво иска да постигне фондацията и къде си ти в това.", "Доказателство: едно нещо, което си направил, с резултат.", "Нуждата: колко струва, какво е покрито, какво липсва.", "Употребата: какво точно променят парите.", "След това: кой още ще има полза."] },
      { heading: "Как да пишеш за пари", text: ["Бъди точен и спокоен. „Наемът би взел около половината от заплатата на майка ми“ казва повече от „в тежко положение сме“. Пиши само това, което можеш да докажеш с документ. Калкулаторът ни за бюджет помага с числата."] },
      { heading: "Дължина и език", text: ["Спази ограничението точно. Ако няма такова, обикновено стигат 300 до 600 думи. Българските фондации обикновено искат български, а чуждестранните езика на програмата."] },
    ],
    example: {
      intro: "И двата текста сме написали ние за това ръководство. Човекът и фондацията не са истински. На английски са, но същата структура работи и на български.",
      weak: { label: "Слаб вариант", text: weak, notes: ["Казва „I deserve“, но не дава доказателство.", "Не споменава какво иска фондацията.", "Нуждата е общо изречение без числа.", "Благодарността не е план."] },
      good: { label: "Подобрен вариант", text: good, notes: ["Първото изречение отговаря на целта на фондацията.", "Резултатът е с числа: от 5 на 11 от 14 семейства.", "Нуждата е точна и в нея няма оплакване.", "Последното изречение показва кой още има полза."] },
    },
    exercise: { heading: "Събери материала за есето си", text: "Отговори накратко. Когато продължиш, отговорите се отварят в студиото до празен лист." },
    mistakes: ["Едно и също есе за всички стипендии.", "Писане само за това колко е трудно.", "Обещания, които не зависят от теб.", "Липсващ документ, защото есето е отнело цялото време.", "Надхвърляне на ограничението „само малко“."],
  },
};

export default guide;
