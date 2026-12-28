import type { GuideContent } from "./types";

const apply = "https://www.studyinnl.org/plan-your-stay/how-to-apply";
const time = "https://info.studielink.nl/en/how-to-use-studielink/make-sure-you-are-on-time";
const id = "https://info.studielink.nl/en/how-to-use-studielink/verification-personal-details-studielink";
const year = "https://info.studielink.nl/en/news/submit-enrolment-application-for-2027-2028";
const fees = "https://www.studyinnl.org/finances/tuition-fees";

const guide: GuideContent = {
  en: {
    title: "Netherlands: apply by 15 January (numerus fixus)",
    searchTitle: "Numerus fixus 2027: Dutch degrees closing on 15 January",
    description: "Dutch bachelor's programmes with limited places close on 15 January 2027. Which ones, how selection works, and what to do in Studielink before then.",
    summary: "Which programmes close on 15 January, how selection works and what comes after.",
    lead: "Some Dutch bachelor's programmes have a fixed number of places. This is called numerus fixus. For September 2027 you must apply by 15 January 2027. Most other Dutch programmes stay open longer.",
    sections: [
      { heading: "The deadline", text: ["Studielink, the Dutch application site, closes for these programmes on 15 January 2027 at 23:59 Dutch time. That is 00:59 on 16 January in Bulgaria.", "Don't leave it for the last evening. Some universities also want the application in their own portal finished by the same date, so read the page of your programme first."], source: { label: "Studielink: applying for 2027-2028", url: year } },
      { heading: "How many you can choose", list: ["At most two numerus fixus programmes for one academic year.", "For medicine, dentistry, dental hygiene and physiotherapy: only one application for each of these programmes. You can't apply for medicine at two universities, but you can apply for medicine and dentistry.", "Each university decides how many times you may take part in the selection for the same programme."], source: { label: "Study in NL: how to apply", url: apply } },
      { heading: "How to apply from Bulgaria", list: ["Create an account in Studielink. If you don't have an address in the Netherlands, you don't need a DigiD.", "Upload a photo or scan of your passport or identity card. It is checked automatically.", "Choose the programme and send the application.", "Watch your email. The university writes to you about its own portal, documents and selection."], source: { label: "Studielink: checking your identity", url: id } },
      { heading: "What happens after 15 January", list: ["Selection takes place between 15 January and 15 April. Each university chooses how: tests, grades, questionnaires or an online task.", "On 15 April you get a ranking number in Studielink.", "If you are offered a place, you have two weeks to accept it in Studielink. After that it goes to the next person automatically.", "If your number is too low at first, you can still get a place when others say no."], source: { label: "Study in NL: how to apply", url: apply } },
      { heading: "If you miss it", text: ["Look at Dutch programmes without a fixed number of places. If you send your first application by 1 May and meet the requirements, you have the right to be admitted. You also have the right to a study choice check, which shows whether the programme suits you.", "Some programmes and universities close earlier, so check the date on each page."], source: { label: "Studielink: make sure you are on time", url: time } },
      { heading: "What it costs", text: ["Students from the EU pay the statutory fee at public universities. It is €2,694 for 2026-2027. We didn't find an official figure for 2027-2028 yet."], source: { label: "Study in NL: tuition fees", url: fees } },
    ],
    exercise: { heading: "Before you press send", text: "Tick what you have done. The list is not saved when you close the page." },
    mistakes: ["Sending the Studielink application and forgetting the university's own portal.", "Choosing three programmes with limited places.", "Not checking your email in January and February, when the tests are announced.", "Having no second plan without a fixed number of places.", "Missing the two weeks for accepting your place in April."],
  },
  bg: {
    title: "Нидерландия: кандидатстване до 15 януари (numerus fixus)",
    searchTitle: "Numerus fixus 2027: специалности със срок 15 януари",
    description: "Бакалавърските програми с ограничени места в Нидерландия приемат кандидатури до 15 януари 2027 г. Кои са те, как избират и какво да направиш в Studielink.",
    summary: "Кои специалности приемат до 15 януари, как избират студентите и какво следва.",
    lead: "Някои бакалавърски програми в Нидерландия имат ограничен брой места. Това се нарича numerus fixus. За септември 2027 г. трябва да кандидатстваш до 15 януари 2027 г. Повечето други нидерландски програми приемат кандидатури по-дълго.",
    sections: [
      { heading: "Крайният срок", text: ["Studielink е нидерландският сайт за кандидатстване. За тези програми той затваря на 15 януари 2027 г. в 23:59 нидерландско време. В България това е 00:59 на 16 януари.", "Не го оставяй за последната вечер. Някои университети искат до същата дата да е готова и кандидатурата в техния собствен портал, затова първо прочети страницата на програмата."], source: { label: "Studielink: кандидатстване за 2027-2028 (на английски)", url: year } },
      { heading: "Колко програми можеш да избереш", list: ["Най-много две програми с numerus fixus за една учебна година.", "За медицина, дентална медицина, дентална хигиена и физиотерапия: само по една кандидатура за всяка от тези специалности. Не можеш да кандидатстваш медицина в два университета, но можеш да кандидатстваш медицина и дентална медицина.", "Всеки университет решава колко пъти можеш да участваш в подбора за една и съща програма."], source: { label: "Study in NL: как се кандидатства (на английски)", url: apply } },
      { heading: "Как се кандидатства от България", list: ["Създай профил в Studielink. Ако нямаш адрес в Нидерландия, не ти трябва DigiD.", "Качи снимка или скан на паспорта или личната си карта. Проверява се автоматично.", "Избери програмата и изпрати кандидатурата.", "Следи имейла си. Университетът ще ти пише за своя портал, документите и подбора."], source: { label: "Studielink: проверка на самоличността (на английски)", url: id } },
      { heading: "Какво следва след 15 януари", list: ["Подборът е между 15 януари и 15 април. Всеки университет сам решава как да избира: с тестове, оценки, въпросници или онлайн задача.", "На 15 април получаваш номер в класирането в Studielink.", "Ако ти предложат място, имаш две седмици да го приемеш в Studielink. След това то автоматично отива при следващия.", "Дори номерът ти да не стига в началото, може да получиш място, когато други се откажат."], source: { label: "Study in NL: как се кандидатства (на английски)", url: apply } },
      { heading: "Ако изпуснеш срока", text: ["Разгледай нидерландските програми без ограничен брой места. Ако изпратиш първата си кандидатура до 1 май и покриваш изискванията, имаш право да бъдеш приет. Имаш право и на проверка на избора (study choice check), която показва дали програмата е подходяща за теб.", "Някои програми и университети затварят по-рано, затова провери датата на всяка страница."], source: { label: "Studielink: кандидатствай навреме (на английски)", url: time } },
      { heading: "Колко струва", text: ["Студентите от ЕС плащат законово определената такса в държавните университети. За 2026-2027 г. тя е 2694 евро. Още не открихме официална сума за 2027-2028 г."], source: { label: "Study in NL: такси (на английски)", url: fees } },
    ],
    exercise: { heading: "Преди да натиснеш „Изпрати“", text: "Отбележи какво си направил. Списъкът не се запазва, когато затвориш страницата." },
    mistakes: ["Изпращаш кандидатурата в Studielink и забравяш портала на университета.", "Избираш три програми с ограничени места.", "Не проверяваш имейла си през януари и февруари, когато обявяват тестовете.", "Нямаш втори план с програма без ограничен брой места.", "Пропускаш двете седмици за приемане на мястото през април."],
  },
};

export default guide;
