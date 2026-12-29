import type { GuideContent } from "./types";

const recognition = "https://employment-social-affairs.ec.europa.eu/policies-and-activities/skills-and-qualifications/recognition-professional-qualifications/automatic-recognition_en";
const masaryk = "https://www.med.muni.cz/en/admissions/admission-information";

const guide: GuideContent = {
  en: {
    title: "Studying medicine in English in the EU",
    searchTitle: "Study medicine in English in the EU 2027: fees and exams",
    description: "Medicine and dentistry programmes taught in English in the EU: yearly fees, entrance exams and deadlines for autumn 2027, each with its official page.",
    summary: "Fees, entrance exams and dates for medicine and dentistry taught in English.",
    lead: "You can study medicine or dentistry in English in many EU countries. The fees are much higher than for a state-funded place in Bulgaria, and almost every university has its own exam. Compare them here before you start preparing.",
    sections: [
      { heading: "Which subjects to prepare", text: ["Biology and chemistry come up in most of the written exams below. Some universities add physics, and Tartu tests only physics and chemistry. Others also test logic or English.", "A few universities have no written exam. They look at your school results, a motivation letter or an online interview. That doesn't make them easier: there you can't make up for weak grades with an exam."] },
      { heading: "Will the diploma count in Bulgaria?", text: ["Basic training as a doctor or dentist is recognised automatically across the EU, if the training meets the EU's minimum requirements and the diploma is on the list in Directive 2005/36/EC.", "Automatic doesn't mean without paperwork. You apply to the authority for the profession in the country where you want to work. Before you enrol, ask the university for the exact name of the diploma and check that it is on the list. Do this carefully if the programme is new."], source: { label: "European Commission: automatic recognition", url: recognition } },
      { heading: "You will still need the local language", text: ["Lectures are in English, but patients usually speak the language of the country. At Masaryk University, for example, you also learn Czech and pass Czech exams at the end of each of the first four years. Ask every university when work with patients starts and which language you need for it."] , source: { label: "Masaryk University: Faculty of Medicine admissions", url: masaryk } },
      { heading: "How to choose", list: ["Count the whole cost: six years of fees for medicine, usually five or six for dentistry, plus rent, travel and insurance.", "Ask whether the fee can go up while you study.", "Choose universities whose exams cover the same subjects, so you prepare once.", "Check when registration for the exam closes. It is often weeks before the exam.", "Compare with studying in Bulgarian. A state-funded place costs far less, but you need the entrance exams in biology and chemistry."] },
    ],
    exercise: { heading: "Check your plan", text: "Tick what you have done. The list is not saved when you close the page." },
    mistakes: ["Comparing only the first year's fee.", "Paying an agency before checking whether you can apply directly on the university's site.", "Preparing for one exam and finding out late that the other university also tests physics.", "Thinking that English is enough for work with patients.", "Reading the fee or the deadline for students from outside the EU."],
  },
  bg: {
    title: "Медицина на английски език в ЕС",
    searchTitle: "Медицина на английски в ЕС 2027: такси и приемни изпити",
    description: "Медицина и дентална медицина на английски в ЕС: годишни такси, приемни изпити и срокове за есента на 2027 г., всяка програма с официалната си страница.",
    summary: "Такси, приемни изпити и дати за медицина и дентална медицина на английски.",
    lead: "Можеш да учиш медицина или дентална медицина на английски в много държави от ЕС. Таксите са много по-високи от тези за държавна поръчка в България и почти всеки университет има свой изпит. Сравни ги тук, преди да започнеш да се готвиш.",
    sections: [
      { heading: "Кои предмети да подготвиш", text: ["Биологията и химията са в повечето писмени изпити по-долу. Някои университети добавят физика, а в Тарту изпитът е само по физика и химия. Други проверяват и логика или английски.", "Няколко университета нямат писмен изпит. Те гледат оценките от училище, мотивационно писмо или онлайн интервю. Това не значи, че там се влиза по-лесно: не можеш да компенсираш слаби оценки с изпит."] },
      { heading: "Ще се признае ли дипломата в България?", text: ["Основното обучение за лекар или лекар по дентална медицина се признава автоматично в целия ЕС, ако отговаря на минималните изисквания на ЕС и дипломата е в списъка към Директива 2005/36/ЕО.", "Автоматично не значи без документи. Подаваш заявление до органа за професията в държавата, в която искаш да работиш. Преди да се запишеш, попитай университета за точното име на дипломата и провери дали е в списъка. Бъди внимателен, ако програмата е нова."], source: { label: "Европейска комисия: автоматично признаване (на английски)", url: recognition } },
      { heading: "Пак ще ти трябва местният език", text: ["Лекциите са на английски, но пациентите обикновено говорят езика на държавата. В университета „Масарик“ например учиш и чешки и полагаш изпит по него в края на всяка от първите четири години. Попитай всеки университет кога започва работата с пациенти и какъв език ти трябва за нея."], source: { label: "Университет „Масарик“: прием в Медицинския факултет (на английски)", url: masaryk } },
      { heading: "Как да избереш", list: ["Сметни цялата цена: шест години такси за медицина, обикновено пет или шест за дентална медицина, плюс наем, пътувания и застраховка.", "Попитай дали таксата може да се повиши, докато учиш.", "Избери университети с изпити по едни и същи предмети, за да се готвиш веднъж.", "Провери кога приключва записването за изпита. Често е седмици преди самия изпит.", "Сравни със следване на български. Държавната поръчка струва много по-малко, но трябва да издържиш изпитите по биология и химия."] },
    ],
    exercise: { heading: "Провери плана си", text: "Отбележи какво си направил. Списъкът не се запазва, когато затвориш страницата." },
    mistakes: ["Сравняваш само таксата за първата година.", "Плащаш на агенция, преди да провериш дали можеш да кандидатстваш направо в сайта на университета.", "Готвиш се за един изпит и късно разбираш, че в другия университет има и физика.", "Мислиш, че английският стига за работа с пациенти.", "Четеш таксата или срока за студенти извън ЕС."],
  },
};

export default guide;
