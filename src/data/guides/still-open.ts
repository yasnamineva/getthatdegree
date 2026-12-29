import type { GuideContent } from "./types";

const cao = "https://www.cao.ie/index.php?page=timetableevents&bb=importantdates";
const ucas = "https://www.ucas.com/undergraduate/applying-university/ucas-undergraduate-when-apply";
const studielink = "https://info.studielink.nl/en/how-to-use-studielink/make-sure-you-are-on-time";
const sweden = "https://www.universityadmissions.se/en/key-dates-and-deadlines/admission-rounds-and-spring-semester-availability/";

const guide: GuideContent = {
  en: {
    title: "Studying in Europe: what is still open after 15 January",
    searchTitle: "University deadlines in Europe after 15 January 2027",
    description: "Missed the January deadlines? See bachelor's programmes in Europe that still take applications for autumn 2027, by month, with dates from official pages.",
    summary: "Bachelor's programmes in Europe you can still apply to for autumn 2027, month by month.",
    lead: "Missing the January deadlines doesn't mean losing a year. Many bachelor's programmes in Europe take applications in February, in spring and even in July. Below are the ones in our catalogue with a confirmed date for autumn 2027.",
    sections: [
      { heading: "Netherlands: 1 May", text: ["Programmes without a fixed number of places usually stay open longer. If you send your first application in Studielink by 1 May and meet the requirements, you have the right to be admitted. After 1 May the university may refuse you.", "Some programmes close earlier or also want an application in their own portal."], source: { label: "Studielink: make sure you are on time", url: studielink } },
      { heading: "Ireland: 1 February", text: ["You apply through CAO, the Irish application site. The normal deadline is 1 February at 17:00 Irish time, which is 19:00 in Bulgaria.", "Late applications open on 5 March and close on 1 May at 17:00 Irish time. Check with the university first whether your course accepts them."], source: { label: "CAO: important dates", url: cao } },
      { heading: "United Kingdom: until 30 June, but earlier is better", text: ["For most courses 13 January 2027 is the date by which all applications are considered equally. UCAS still sends applications to universities if they arrive by 30 June at 18:00 UK time. By then some courses may be full.", "After 30 June you go into Clearing, where universities offer the places they have left. It opens on 2 July."], source: { label: "UCAS: dates and deadlines", url: ucas } },
      { heading: "Sweden: the second round", text: ["Swedish universities have two admission rounds. EU citizens can also apply in the second one. Not every programme takes part, so look at the programme's page."], source: { label: "University Admissions in Sweden: admission rounds", url: sweden } },
      { heading: "How to choose now", list: ["Start with the date, then look at the documents. A programme that closes in two weeks is only realistic if your papers are ready.", "Check whether you need an entrance test. Registration for it can close before the application does.", "If a programme has several rounds, read what the university says about each one. Don't wait for the last round without a reason.", "Choose programmes with different deadlines, so one problem doesn't affect them all."] },
    ],
    exercise: { heading: "Make your new plan", text: "Tick what you have done. The list is not saved when you close the page." },
    mistakes: ["Looking only at the last date and missing an earlier test registration.", "Thinking that an open application means there are still places.", "Applying in the national system and forgetting the university's own portal.", "Leaving the language certificate for the end.", "Reading the date for students from outside the EU. Bulgarian citizens usually have a different one."],
  },
  bg: {
    title: "Следване в Европа: какво още приема след 15 януари",
    searchTitle: "Кандидатстване в чужбина 2027: срокове след 15 януари",
    description: "Изпусна януарските срокове? Виж бакалавърски програми в Европа, които още приемат за есента на 2027 г., по месеци и с дати от официалните страници.",
    summary: "Бакалавърски програми в Европа, за които още можеш да кандидатстваш за есента на 2027 г., по месеци.",
    lead: "Ако си изпуснал януарските срокове, не си изгубил година. Много бакалавърски програми в Европа приемат кандидатури през февруари, през пролетта и дори през юли. По-долу са тези от нашия каталог с потвърдена дата за есента на 2027 г.",
    sections: [
      { heading: "Нидерландия: 1 май", text: ["Програмите без ограничен брой места обикновено приемат кандидатури по-дълго. Ако изпратиш първата си кандидатура в Studielink до 1 май и покриваш изискванията, имаш право да бъдеш приет. След 1 май университетът може да ти откаже.", "Някои програми затварят по-рано или искат кандидатура и в собствения си портал."], source: { label: "Studielink: кандидатствай навреме (на английски)", url: studielink } },
      { heading: "Ирландия: 1 февруари", text: ["Кандидатства се през CAO, ирландския сайт за прием. Обичайният срок е 1 февруари в 17:00 ирландско време, което е 19:00 в България.", "Късните кандидатури започват на 5 март и приключват на 1 май в 17:00 ирландско време. Първо попитай университета дали твоята специалност ги приема."], source: { label: "CAO: важни дати (на английски)", url: cao } },
      { heading: "Великобритания: до 30 юни, но по-рано е по-добре", text: ["За повечето специалности 13 януари 2027 г. е датата, до която всички кандидатури се разглеждат наравно. UCAS изпраща на университетите и кандидатурите, получени до 30 юни в 18:00 британско време. Дотогава някои специалности може вече да са запълнени.", "След 30 юни влизаш в Clearing. Там университетите предлагат останалите си свободни места. Започва на 2 юли."], source: { label: "UCAS: дати и срокове (на английски)", url: ucas } },
      { heading: "Швеция: вторият кръг", text: ["Шведските университети имат два кръга за прием. Гражданите на ЕС могат да кандидатстват и във втория. Не всяка програма участва в него, затова виж страницата ѝ."], source: { label: "University Admissions: кръгове за прием в Швеция (на английски)", url: sweden } },
      { heading: "Как да избереш сега", list: ["Започни от датата, после виж документите. Програма, която затваря след две седмици, е реална само ако документите ти са готови.", "Провери дали има приемен изпит. Записването за него може да приключи преди кандидатстването.", "Ако програмата има няколко кръга, прочети какво пише университетът за всеки от тях. Не чакай последния без причина.", "Избери програми с различни срокове, за да не зависи всичко от една дата."] },
    ],
    exercise: { heading: "Направи новия си план", text: "Отбележи какво си направил. Списъкът не се запазва, когато затвориш страницата." },
    mistakes: ["Гледаш само последната дата и пропускаш по-ранното записване за изпит.", "Мислиш, че щом приемат кандидатури, още има свободни места.", "Кандидатстваш в националната система и забравяш портала на университета.", "Оставяш езиковия сертификат за накрая.", "Четеш срока за студенти извън ЕС. За българските граждани обикновено има друг."],
  },
};

export default guide;
