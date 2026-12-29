import type { GuideContent } from "./types";

const sofia = "https://www.uni-sofia.bg/index.php/novini/novini_i_s_bitiya/akademichniyat_s_vet_prie_dokumentite_za_kandidatstudentskata_kampaniya_na_sofijskiya_universitet_prez_2027_g";
const technical = "https://priem.tu-sofia.bg/media/traki_files/70905fe79e7d4aeaa6ab3909e46d5e09.pdf";

const guide: GuideContent = {
  en: {
    title: "Maturas and entrance exams in Bulgaria in 2027: dates by university",
    searchTitle: "University entrance exams in Bulgaria 2027: all dates",
    description: "Matura and entrance exam dates for 2027 at Bulgarian universities, by month and by university, with sign-up deadlines from the official timetables.",
    summary: "When the maturas and the entrance exams are in 2027, by month and by university, and until when you can sign up.",
    lead: "Every university has its own exam dates and its own sign-up. The first exams are in winter, long before the maturas. Here are the dates from the official timetables for 2027, and which universities haven't published theirs yet.",
    sections: [
      { heading: "Matura or entrance exam?", text: ["Often the matura is enough. Sofia University, for example, accepts a matura grade in place of its own exam for 123 of its 126 bachelor's programmes in 2027.", "Medicine is different. All the medical universities want their own exams in biology and chemistry. For architecture and the arts there are usually drawing exams or other practical tasks."], source: { label: "Sofia University: admission in 2027 (in Bulgarian)", url: sofia } },
      { heading: "Why sit an early exam", list: ["You have one more chance. If it goes badly, you still have the matura in May and usually a regular exam in June.", "You study for the exam and the matura together, because the material is often the same.", "At many universities you can sit the exam more than once and the best grade counts. Check that this is true for yours."] },
      { heading: "Does the exam count at another university?", text: ["Sometimes. The Technical University of Sofia accepts a mathematics exam from another university, but multiplies the grade by 0.9 and only after the second ranking. Don't count on this without asking the university where you want to study."], source: { label: "Technical University of Sofia: admission rules 2027 (in Bulgarian)", url: technical } },
      { heading: "An exam isn't an application", text: ["Signing up for an exam doesn't put you in the ranking. In June or July you apply separately, with your diploma and your list of specialities. If you miss that step, even an excellent grade doesn't count."] },
    ],
    exercise: { heading: "Plan your exams", text: "Tick what you have done. The list is not saved when you close the page." },
    mistakes: ["Looking only at the exam date and missing the last day to sign up.", "Choosing two exams on the same day in different cities.", "Choosing a second matura that doesn't count for your speciality.", "Using last year's timetable.", "Sitting the exam and not applying for the ranking afterwards."],
  },
  bg: {
    title: "Матури и кандидатстудентски изпити 2027: дати по университети",
    searchTitle: "Кандидатстудентски изпити 2027: дати по университети",
    description: "Дати на матурите и кандидатстудентските изпити през 2027 г. по месеци и по университети, със срокове за записване от официалните графици.",
    summary: "Кога са матурите и кандидатстудентските изпити през 2027 г., по месеци и по университети, и докога можеш да се запишеш.",
    lead: "Всеки университет има свои дати за изпитите и отделно записване. Първите изпити са още през зимата, много преди матурите. Тук са датите от официалните графици за 2027 г. и университетите, които още не са обявили своите.",
    sections: [
      { heading: "Матура или кандидатстудентски изпит?", text: ["Често матурата е достатъчна. Софийският университет например приема оценка от матура вместо свой изпит за 123 от общо 126 бакалавърски програми през 2027 г.", "При медицината е различно. Всички медицински университети искат свои изпити по биология и химия. За архитектура и изкуства обикновено има изпити по рисуване или други практически задачи."], source: { label: "Софийски университет: кандидатстудентска кампания 2027", url: sofia } },
      { heading: "Защо да се явиш на предварителен изпит", list: ["Имаш още един шанс. Ако не се получи, остават матурата през май и обикновено редовен изпит през юни.", "Учиш за изпита и за матурата едновременно, защото материалът често е един и същ.", "В много университети можеш да се явиш няколко пъти и се брои най-високата оценка. Провери дали и при твоя е така."] },
      { heading: "Важи ли изпитът в друг университет?", text: ["Понякога. Техническият университет в София признава изпит по математика от друг университет, но умножава оценката по 0,9 и го прави чак след второто класиране. Не разчитай на това, без да попиташ университета, в който искаш да учиш."], source: { label: "ТУ – София: правилник за прием 2027", url: technical } },
      { heading: "Изпитът не е кандидатстване", text: ["Записването за изпит не те включва в класирането. През юни или юли подаваш отделно документи, с дипломата и подредените специалности. Ако пропуснеш тази стъпка, и отличната оценка не се брои."] },
    ],
    exercise: { heading: "Планирай изпитите си", text: "Отбележи какво си направил. Списъкът не се запазва, когато затвориш страницата." },
    mistakes: ["Гледаш само датата на изпита и пропускаш последния ден за записване.", "Избираш два изпита в един и същи ден в различни градове.", "Избираш втора матура, която не се брои за твоята специалност.", "Следваш графика от миналата година.", "Явяваш се на изпита, но после не подаваш документи за класиране."],
  },
};

export default guide;
