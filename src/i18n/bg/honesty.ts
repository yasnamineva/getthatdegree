// Public copy that describes how far our admissions data can be relied on.
import type { Messages } from "../translate";

const honesty: Messages = {
  "Every value links to the official page it comes from. We open these pages again at least once a month. Check the source before you rely on it.": "Всяка стойност води към официалната страница, от която е взета. Отваряме тези страници отново поне веднъж месечно. Провери източника, преди да разчиташ на нея.",
  "Link": "Източник",
  "Every value keeps the exact words and a link to the official page it comes from, so you can check it yourself.": "До всяка стойност стоят точният текст и връзка към официалната страница, за да можеш да провериш сам(а).",
  "Each record shows its source link, academic year and the date it was last checked.": "Всеки запис показва източника, учебната година и датата на последната проверка.",
  "At least once a month AI opens the same official pages again and updates what has changed. If a page can't be opened, the older check date stays, and we flag dates checked more than a month ago.": "Поне веднъж месечно AI отваря отново същите официални страници и обновява промененото. Ако някоя страница не се отвори, остава старата дата на проверка, а датите, проверени преди повече от месец, се отбелязват.",
  "Automatic at least once a month, against the official pages": "Автоматично поне веднъж месечно, по официалните страници",
  "From official pages": "От официални страници",
  "We'll check it against the official page.": "Ще го сверим с официалната страница.",
  "It needs Supabase and one database migration. The regular check of the official pages works without it.": "Нужни са Supabase и една миграция на базата. Редовната проверка на официалните страници работи и без тях.",
  "Searchable, with a source for every requirement we show": "С търсене и източник за всяко показано изискване",
  "Information you can trace": "Информация, която можеш да проследиш",
  "Every requirement, fee and deadline we show links to its official source and the date we checked it. If we couldn't confirm something, we say so.": "Всяко изискване, такса и краен срок, които показваме, водят към официалния източник и датата на проверката. Ако не сме успели да потвърдим нещо, казваме го.",
  "AI explains and organises sourced information. It can make mistakes, so its answers show the sources for you to check.": "AI обяснява и подрежда информация с посочен източник. Може да греши, затова отговорите показват източниците, за да ги провериш.",
  "We combine self-service tools, admissions data with official sources and AI guidance with optional human expertise, so every student can manage their own applications.": "Съчетаваме инструменти за самостоятелна работа, данни за приема с официални източници и насоки от AI с човешка експертиза по желание, за да може всеки ученик сам да управлява кандидатурите си.",
  "Tell us your destination, language, budget and grades, and get a shortlist that explains each fit and what still needs confirming.": "Посочи дестинация, език, бюджет и оценки и получи списък, който обяснява защо всяка програма ти подхожда и какво остава да се потвърди.",
  "Each application gets a step-by-step checklist for its application system, with reminders if you turn them on.": "Всяка кандидатура получава списък със стъпки за своята система за кандидатстване и напомняния, ако ги включиш.",
  "Every requirement on the platform shows its official source and the date it was last checked.": "Всяко изискване в платформата показва официалния си източник и датата на последната проверка.",
  "Your calendar uses only dates confirmed by an official page for your intake. Other dates stay on a list to confirm.": "Календарът ти използва само дати, потвърдени от официална страница за твоя прием. Останалите дати стоят в списък за потвърждаване.",
  "Profile details, academic background, application preferences and the texts you write here. We don't ask for passport scans, identity numbers or document uploads.": "Данни от профила, образование, предпочитания за кандидатстване и текстовете, които пишеш тук. Не искаме сканиран паспорт, ЕГН или качване на документи.",
  "Applying to university, especially abroad, means juggling requirements that differ by country, deadlines spread across application portals, and paperwork that has to be translated and certified on time. Traditional consultancies handle this by hand and charge for every hour. We automate the routine work, show the official source behind every requirement, and bring in human experts only where they add real value.": "Кандидатстването в университет, особено в чужбина, означава различни изисквания във всяка държава, срокове, разпръснати из различни портали, и документи, които трябва да се преведат и заверят навреме. Традиционните агенции вършат това ръчно и таксуват всеки час. Ние автоматизираме рутинната работа, показваме официалния източник зад всяко изискване и включваме експерти само там, където наистина помагат.",
  "Sciences Po admissions portal": "Портал за прием на Sciences Po",
  "Studyinfo.fi (separate application)": "Studyinfo.fi (отделно кандидатстване)",
  "Add to shortlist": "Добави в списъка",
  "e.g. The admissions office told me by email": "напр. От приемния отдел ми казаха по имейл",
  "The career coach isn't switched on yet on this server. The rest of the careers tools work without it.": "Кариерният съветник още не е включен на този сървър. Останалите инструменти за професии работят и без него.",
  "The coach couldn't answer that. Try asking in a different way, or talk to a teacher or counsellor.": "Съветникът не можа да отговори на това. Попитай по друг начин или говори с учител или педагогически съветник.",
  "You're talking to an AI, not a person. It can be wrong, so check important facts and talk your choices through with people you trust.": "Говориш с AI, а не с човек. Може да греши, затова проверявай важните факти и обсъждай решенията си с хора, на които вярваш.",
  "What you'd study": "Какво би учил(а)",
  "Grade": "Оценка",
  "Not verified yet": "Още непроверено",
};

export default honesty;
