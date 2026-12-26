import type { GuideContent } from "./types";

const request = `Dear Ms Ivanova,

I am applying for Biology at three universities, and the first deadline is 15 January. You have taught me for three years and saw my project on river water, so I would be very grateful if you would write my recommendation.

It should be in English, about one page, and you upload it through a link that comes to your email. I can help with the form.

I attach my CV, a page about the programmes, and a list of things you may want to mention. Please write only what you agree with. If you are too busy, tell me, and I will ask someone else.

Could you let me know by Friday?

Thank you,
Elena`;
const letter = `I have taught Elena Petrova Biology for three years, four hours a week, in a class of 26. She is among the three strongest students I have taught in this subject.

In March 2026 she led a study of water in the Maritsa river. The first results contradicted the public data. Most students would have removed the odd values. Elena repeated the samples, found that one bottle had been contaminated, and explained the error openly in front of 80 people.

She can be impatient with slow group work. This year she has learned to hand over tasks, and two younger students now run the measurements themselves.

I recommend her for a demanding degree in Biology.`;

const guide: GuideContent = {
  en: {
    title: "Recommendation letter for university",
    searchTitle: "Recommendation letter for university: how to ask, example",
    description: "How to ask a teacher for a recommendation letter for university, what to give them, a sample request and letter, and which programmes need one.",
    summary: "Whom to ask, when, and what your teacher needs from you.",
    lead: "A recommendation is written by someone who has taught you. Your job is to choose the right person, ask early and make it easy. What they write is their decision.",
    sections: [
      { heading: "Whom to ask", text: ["Ask a teacher who has taught you recently in a subject close to the programme and who can describe something you did. A teacher who knows you well is better than a headteacher who has never taught you.", "Some programmes say exactly who must write it, for example one teacher and one school counsellor. Relatives and family friends are not accepted."] },
      { heading: "When to ask", list: ["Two months before: choose the person and ask.", "Six weeks before: send the documents below.", "Two weeks before: send one friendly reminder.", "After the decision: say thank you and tell them the result."] },
      { heading: "What to give your teacher", list: ["The programme, the deadline and the language of the letter.", "How it is sent: a link to an email, a form or a signed PDF.", "Your CV and your draft motivation letter.", "Three or four moments they saw themselves, for example a project or a question you asked.", "Anything the university asks them to comment on."] },
      { heading: "If your teacher doesn't write in English", text: ["Ask the English teacher at your school to help, or have the letter translated. Check whether the university wants the translation to be official. Your teacher must read and approve the final text."] },
      { heading: "Don't write it yourself", text: ["Some teachers may offer to sign a letter that you write. It is not honest, and universities can contact the author. Send notes with facts instead, and let them choose."] },
      { heading: "The UCAS reference", text: ["For the United Kingdom, the reference is part of the UCAS form and comes from your school. If you apply on your own, without a school, UCAS advises asking your referee well before the deadline."], source: { label: "UCAS dates and deadlines", url: "https://www.ucas.com/applying/applying-university/dates-and-deadlines-uni-applications" } },
    ],
    example: {
      intro: "We wrote the request and the letter for this guide. The people are not real.",
      weak: { label: "The request to a teacher", text: request, notes: ["It says why this teacher and not another.", "Deadline, language, length and way of sending are in one place.", "It leaves an easy way to say no.", "It asks for an answer by a certain day."] },
      good: { label: "A useful letter", text: letter, notes: ["It says how long and how well the teacher knows the student.", "It compares: “among the three strongest”.", "One described situation shows more than ten adjectives.", "It also names a weakness, which makes the rest believable."] },
    },
    exercise: { heading: "Prepare the notes for your teacher", text: "Answer briefly. When you continue, your answers open in the studio as notes you can share with your teacher." },
    mistakes: ["Asking a week before the deadline.", "Asking by a message with no details.", "Choosing the most famous person instead of the one who knows you.", "Not checking whether the letter was received.", "Forgetting to say thank you."],
  },
  bg: {
    title: "Препоръка за университет",
    searchTitle: "Препоръка за университет: как да я поискаш, с пример",
    description: "Как да поискаш препоръка за университет от учител, какво да му дадеш, примерна молба и писмо и кои програми искат препоръка.",
    summary: "Кого да помолиш, кога и какво му е нужно от теб.",
    lead: "Препоръката я пише човек, който те е учил. Твоята работа е да избереш правилния човек, да го помолиш рано и да го улесниш. Какво ще напише решава той.",
    sections: [
      { heading: "Кого да помолиш", text: ["Учител, който те е учил скоро по предмет, близък до програмата, и може да опише нещо, което си направил. Учител, който те познава добре, е по-добър избор от директор, който никога не ти е преподавал.", "Някои програми казват точно кой трябва да я напише, например един учител и един училищен консултант. Роднини и семейни приятели не се приемат."] },
      { heading: "Кога да помолиш", list: ["Два месеца по-рано: избери човека и го помоли.", "Шест седмици по-рано: изпрати материалите по-долу.", "Две седмици по-рано: едно учтиво напомняне.", "След решението: благодари и кажи резултата."] },
      { heading: "Какво да дадеш на учителя", list: ["Програмата, крайния срок и езика на писмото.", "Как се изпраща: линк на имейл, формуляр или подписан PDF.", "CV-то си и черновата на мотивационното писмо.", "Три-четири момента, които е видял лично, например проект или въпрос, който си задал.", "Всичко, което университетът иска да коментира."] },
      { heading: "Ако учителят не пише на английски", text: ["Помоли учителя по английски в училището да помогне или дай писмото за превод. Провери дали университетът иска официален превод. Учителят трябва да прочете и одобри крайния текст."] },
      { heading: "Не я пиши сам", text: ["Някои учители може да предложат да подпишат писмо, което ти си написал. Това не е честно, а университетът може да се свърже с автора. Изпрати бележки с факти и остави избора на тях."] },
      { heading: "Препоръката в UCAS", text: ["За Великобритания препоръката е част от формуляра на UCAS и идва от училището. Ако кандидатстваш сам, без училище, UCAS съветва да помолиш препоръчителя си доста преди срока."], source: { label: "UCAS: срокове", url: "https://www.ucas.com/applying/applying-university/dates-and-deadlines-uni-applications" } },
    ],
    example: {
      intro: "Молбата и писмото сме написали ние за това ръководство. Хората не са истински. Молбата до учителя можеш да пратиш на български, а самото писмо обикновено е на английски.",
      weak: { label: "Молбата до учителя", text: request, notes: ["Казва защо точно този учител.", "Срок, език, дължина и начин на изпращане са на едно място.", "Оставя лесен начин да откаже.", "Иска отговор до определен ден."] },
      good: { label: "Полезно писмо", text: letter, notes: ["Казва откога и колко добре учителят познава ученика.", "Сравнява: „among the three strongest“.", "Една описана ситуация показва повече от десет прилагателни.", "Назовава и слабост, а това прави останалото достоверно."] },
    },
    exercise: { heading: "Подготви бележките за учителя", text: "Отговори накратко. Когато продължиш, отговорите се отварят в студиото като бележки, които можеш да споделиш с учителя си." },
    mistakes: ["Молба седмица преди срока.", "Молба със съобщение без подробности.", "Избор на най-известния човек вместо на този, който те познава.", "Да не провериш дали писмото е получено.", "Да забравиш да благодариш."],
  },
};

export default guide;
