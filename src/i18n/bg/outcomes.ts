import type { Messages } from "../translate";

// What happened to applications: the result form, sharing, figures and privacy text.
const outcomes: Messages = {
  "I got an offer": "Приеха ме",
  "I got an offer with conditions": "Получих условно предложение",
  "I'm on a waiting list": "В списък на чакащите съм",
  "I wasn't accepted": "Не ме приеха",
  "I withdrew my application": "Оттеглих кандидатурата си",
  "No answer yet": "Още няма отговор",

  "What did the university answer?": "Какво отговори университетът?",
  "Optional, for your own records. Fill in only what you want.": "По желание, за да го имаш записано. Попълни само каквото искаш.",
  "Month of the decision (optional)": "Месец на решението (по желание)",
  "Your final admission score (optional)": "Крайният ти състезателен бал (по желание)",
  "Did you enrol? (optional)": "Записа ли се? (по желание)",
  "Not decided yet": "Още не съм решил/а",
  "Yes, I enrolled": "Да, записах се",
  "No, I didn't enrol": "Не, не се записах",
  "Remove result": "Премахни резултата",
  "Edit your result": "Промени резултата си",
  "Add your result (optional)": "Добави резултата си (по желание)",
  "Your result is saved, but we couldn't update the copy for the anonymous figures.": "Резултатът ти е запазен, но не успяхме да обновим копието за анонимната статистика.",
  "Your result is removed here, but we couldn't delete its copy for the anonymous figures. Open your account and try again there.":
    "Резултатът ти е премахнат тук, но не успяхме да изтрием копието му за анонимната статистика. Отвори профила си и опитай отново оттам.",

  "Did you hear back?": "Получи ли отговор?",
  "Hide for now": "Скрий засега",
  "The usual time for an answer has passed. If you like, note what happened. It takes a minute.": "Обичайното време за отговор мина. Ако искаш, запиши какво стана. Отнема минута.",
  "Add the result": "Добави резултата",
  "Add the result for {programme}": "Добави резултата за {programme}",

  "This stays in this browser. Nothing is sent to us.": "Това остава в този браузър. Нищо не се изпраща към нас.",
  "This stays in this browser for now, because your account can't store data yet. Nothing is sent to us.":
    "Засега това остава в този браузър, защото профилът ти още не може да пази данни. Нищо не се изпраща към нас.",
  "We save this in your account with the rest of your plan. A parent you linked and your school's counsellors, if you joined a school, can see your plan.":
    "Запазваме това в профила ти заедно с останалата част от плана ти. Планът ти могат да виждат родител, когото си свързал/а, и училищните консултанти, ако си се присъединил/а към училище.",
  "You share your results for the anonymous figures, so a copy of this one is added too.": "Споделяш резултатите си за анонимната статистика, затова се добавя и копие на този.",
  "Change this in your account": "Промени това в профила си",
  "(optional)": "(по желание)",

  "If enough students share, we can show others how applications to a programme went. It's your choice: everything here works the same without it.":
    "Ако достатъчно ученици споделят, ще можем да покажем на другите как са минали кандидатурите за дадена програма. Изборът е твой: всичко тук работи по същия начин и без това.",
  "What we copy for every result you record, now and later:": "Какво копираме за всеки резултат, който записваш, сега и занапред:",
  "the programme and the year it starts": "програмата и годината, в която започва",
  "the decision and its month": "решението и месеца му",
  "your average grade as a band, such as “very good”, not the number": "средния ти успех като група, например „много добър“, а не числото",
  "your type of diploma: Bulgarian, IB or foreign": "вида на дипломата ти: българска, IB или чуждестранна",
  "your admission score, rounded": "бала ти, закръглен",
  "What we don't copy:": "Какво не копираме:",
  "your name, email, school, city, date of birth, anything you wrote, or whether you enrolled.":
    "името, имейла, училището, града, датата ти на раждане, текстовете ти и дали си се записал/а.",
  "The published figures are anonymous: rounded counts, and only when each group has at least 10 students. The copy behind them is not anonymous. It is linked to your account by an internal number, so that you can delete it. Other users, parents and schools can't see it.":
    "Публикуваната статистика е анонимна: закръглен брой, и то само когато във всяка група има поне 10 ученици. Копието, от което я правим, не е анонимно. То е свързано с профила ти чрез вътрешен номер, за да можеш да го изтриеш. Други потребители, родители и училища не могат да го виждат.",
  "You can stop any time in your account. We then delete the copy. Figures we have already published stay, because they are only counts.":
    "Можеш да спреш по всяко време от профила си. Тогава изтриваме копието. Вече публикуваната статистика остава, защото е само брой.",

  "Your results": "Твоите резултати",
  "You haven't recorded any results yet. When a university answers, change the status of your application and you can add the result there.":
    "Още нямаш записани резултати. Когато университет ти отговори, промени статуса на кандидатурата си и ще можеш да добавиш резултата там.",
  "Remove the result for {programme}": "Премахни резултата за {programme}",
  "Result removed.": "Резултатът е премахнат.",
  "Anonymous figures": "Анонимна статистика",
  "Sharing is on.": "Споделянето е включено.",
  "Sharing is off.": "Споделянето е изключено.",
  "We hold a copy of 1 result.": "Пазим копие на 1 резултат.",
  "We hold copies of {n} results.": "Пазим копия на {n} резултата.",
  "You can share once your account has your date of birth. If you're under 14, a parent has to approve your account first.":
    "Можеш да споделяш, след като добавиш датата си на раждане в профила. Ако си под 14 години, първо родител трябва да одобри профила ти.",
  "Add my results to the anonymous figures": "Добави резултатите ми към анонимната статистика",
  "Sharing is on. Thank you.": "Споделянето е включено. Благодарим ти.",
  "Update the copy with my latest results": "Обнови копието с последните ми резултати",
  "The copy is up to date.": "Копието е обновено.",
  "Stop sharing and delete the copy": "Спри споделянето и изтрий копието",
  "Sharing is off and the copy is deleted.": "Споделянето е изключено и копието е изтрито.",
  "Sign in again, then try once more.": "Влез отново и опитай пак.",
  "Your account can't share yet. Add your date of birth in your account. If you're under 14, a parent has to approve it first.":
    "Профилът ти още не може да споделя. Добави датата си на раждане в профила. Ако си под 14 години, първо родител трябва да го одобри.",
  "Sharing isn't switched on yet.": "Споделянето още не е включено.",
  "Too many requests. Wait a few minutes and try again.": "Твърде много заявки. Изчакай няколко минути и опитай отново.",
  "We couldn't reach the server. Try again.": "Не успяхме да се свържем със сървъра. Опитай отново.",

  "What students told us": "Какво ни казаха учениците",
  "Self-reported by at least {n} students who applied to start in {year}.": "По думите на поне {n} ученици, кандидатствали за прием през {year} г.",
  "got an offer, with or without conditions": "са приети или са получили условно предложение",
  "were turned down or put on a waiting list": "не са приети или са в списък на чакащите",
  "at least {n}": "поне {n}",
  "These are GetThatDegree students who chose to share, not all applicants. We don't check what they told us, and we round the numbers down. They are not your chance of getting in.":
    "Това са потребители на GetThatDegree, които са избрали да споделят, а не всички кандидати. Не проверяваме какво са ни казали и закръгляме числата надолу. Те не показват твоя шанс за прием.",

  "Your data is stored in the EU. You can see it, and so can a parent you linked and the counsellors of a school you joined.":
    "Данните ти се съхраняват в ЕС. Можеш да ги виждаш ти, както и родител, когото си свързал/а, и консултантите в училището, към което си се присъединил/а.",
  "The file holds your whole plan, your results and the copy you share for the anonymous figures.": "Файлът съдържа целия ти план, резултатите ти и копието, което споделяш за анонимната статистика.",
  "The file has your plan, but we couldn't load the results you share for the anonymous figures. Try again later for a complete file.":
    "Файлът съдържа плана ти, но не успяхме да заредим резултатите, които споделяш за анонимната статистика. Опитай отново по-късно, за да получиш пълен файл.",
  "Delete your plan and results from your account and from this browser, and the copy for the anonymous figures? This can't be undone. Download your data first if you want to keep it.":
    "Да изтрием ли плана и резултатите ти от профила и от този браузър, както и копието за анонимната статистика? Това не може да се отмени. Първо изтегли данните си, ако искаш да ги запазиш.",
  "Something went wrong and not everything was deleted. Try again.": "Нещо се обърка и не всичко беше изтрито. Опитай отново.",

  "Results of your applications": "Резултати от кандидатурите ти",
  "You can record what a university answered: the decision, the month, your admission score and whether you enrolled. This is optional. Without an account it stays in your browser and is not sent to us. With an account we store it with the rest of your plan, where a parent you linked and the counsellors of a school you joined can see it.":
    "Можеш да запишеш какво е отговорил университетът: решението, месеца, бала си и дали си се записал/а. Това е по желание. Без профил всичко остава в браузъра ти и не се изпраща към нас. С профил го пазим заедно с останалата част от плана ти, където могат да го видят родител, когото си свързал/а, и консултантите в училището, към което си се присъединил/а.",
  "Separately, and only if you turn it on, we keep a reduced copy of your results to make figures about applications: programme, starting year, decision, month, grade band, type of diploma and rounded score. It has no name, email, school, city, date of birth or free text. This copy is not anonymous: it is linked to your account by an internal number so that you can delete it. You can turn it off any time in your account, and then we delete the copy. We also delete it if you delete your account, or if you are under 14 and your parent withdraws their consent.":
    "Отделно, и само ако го включиш, пазим съкратено копие на резултатите ти, за да правим статистика за кандидатстването: програма, година на започване, решение, месец, група на успеха, вид диплома и закръглен бал. В него няма име, имейл, училище, град, дата на раждане или свободен текст. Това копие не е анонимно: свързано е с профила ти чрез вътрешен номер, за да можеш да го изтриеш. Можеш да го изключиш по всяко време от профила си и тогава изтриваме копието. Изтриваме го и ако изтриеш профила си, или ако си под 14 години и родителят ти оттегли съгласието си.",
  "What we publish": "Какво публикуваме",
  "Only rounded counts per programme and starting year, only when each group shown has at least 10 students, and only once per year. We don't recalculate them, so figures already published stay when someone withdraws. We always say that students reported the results themselves and that we haven't checked them.":
    "Само закръглен брой по програма и година на започване, само когато във всяка показана група има поне 10 ученици, и само веднъж годишно. Не го преизчисляваме, затова вече публикуваната статистика остава, ако някой се откаже. Винаги казваме, че учениците сами са съобщили резултатите си и че не сме ги проверявали.",
  "Under the GDPR you can access, correct, export or delete your data at any time. With an account you can do this on the Account page: download your plan and results as a file, stop sharing results, or delete them.":
    "Съгласно GDPR можеш по всяко време да получиш достъп до данните си, да ги коригираш, изтеглиш или изтриеш. Ако имаш профил, можеш да го направиш от страницата „Профил“: изтегли плана и резултатите си като файл, спри споделянето на резултати или ги изтрий.",
};

export default outcomes;
