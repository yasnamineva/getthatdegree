import type { Messages } from "../translate";

const score: Messages = {
  // Page
  "Admission score calculator for Bulgaria": "Калкулатор за кандидатстудентски бал",
  "Work out your admission score (бал)": "Изчисли кандидатстудентския си бал",
  "Enter your grades once and see your score at Bulgarian universities. We use the formula each university has published and link to it.":
    "Въведи оценките си веднъж и виж бала си в българските университети. Използваме формулата, която всеки университет е публикувал, и даваме връзка към нея.",
  "How the admission score works": "Как се образува балът",
  "It is a sum": "Балът е сбор",
  "The university multiplies your exam grades by a number called a coefficient, then usually adds grades from your diploma. Each university and speciality has its own formula, so your score is different in each one.":
    "Университетът умножава оценките ти от изпитите по число, наречено коефициент, и обикновено добавя оценки от дипломата. Всеки университет и всяка специалност имат своя формула, затова балът ти е различен навсякъде.",
  "A matura can count as an exam": "Матурата може да замени изпит",
  "Many universities accept a matura (ДЗИ) grade in place of their own entrance exam. If you have both, Sofia University, for example, uses the one that gives you the higher score.":
    "Много университети признават оценка от матура (ДЗИ) вместо своя приемен изпит. Ако имаш и двете, Софийският университет например взема тази, която ти дава по-висок бал.",
  "The highest scores go first": "Първи са най-високите балове",
  "The university puts everyone in order from the highest score down and offers places in rounds. The score of the last person who gets a place is the lowest admitted score. Nobody knows it in advance.":
    "Университетът подрежда кандидатите от най-високия бал надолу и разпределя местата на няколко класирания. Балът на последния приет е минималният бал. Никой не го знае предварително.",
  "An example with made-up grades:": "Пример с измислени оценки:",
  "the formula is 3 × the maths exam + the maths grade from the diploma + the Bulgarian grade from the diploma. With 5.50 on the exam, 5.00 in maths and 6.00 in Bulgarian, the score is 3 × 5.50 + 5.00 + 6.00 = 27.50.":
    "формулата е 3 × изпита по математика + оценката по математика от дипломата + оценката по български от дипломата. С 5,50 на изпита, 5,00 по математика и 6,00 по български балът е 3 × 5,50 + 5,00 + 6,00 = 27,50.",
  "Does your diploma show both a class grade and a matura grade in the same subject? Sofia University then counts the matura grade as the diploma grade. Check what your university does.":
    "Имаш ли в дипломата си и оценка от училище, и оценка от матура по един и същ предмет? Тогава Софийският университет взема оценката от матурата като оценка от дипломата. Провери как е в твоя университет.",
  "This page is a calculator, not a promise. The university works out your official score and decides who gets a place.":
    "Тази страница е калкулатор, а не обещание. Официалния ти бал изчислява университетът и той решава кой е приет.",
  "We checked this explanation against Sofia University's rules for 2027/28:": "Сверихме това обяснение с правилника на Софийския университет за 2027/28:",
  "Universities and specialities in the calculator": "Университети и специалности в калкулатора",
  "We add a formula only when we have read it on an official page. If yours is missing, look for it on the university's admissions page.":
    "Добавяме формула само когато сме я прочели на официална страница. Ако твоята липсва, потърси я на страницата за прием на университета.",
  "There are none yet.": "Все още няма такива.",
  "We are still collecting the universities' official formulas, so there is nothing to calculate yet.":
    "Още събираме официалните формули на университетите, затова засега няма какво да се изчисли.",

  // Filters
  "1. What do you want to study?": "1. Какво искаш да учиш?",
  "You can skip this and see every formula we have.": "Можеш да пропуснеш това и да видиш всички формули, които имаме.",
  "You are looking at {programme}, {university}.": "Разглеждаш {programme}, {university}.",
  "Show all formulas": "Покажи всички формули",
  "Speciality": "Специалност",
  "e.g. психология": "напр. психология",

  // Grades
  "2. Enter your grades": "2. Въведи оценките си",
  "Fill in what you have, or what you expect to get. We only ask for grades that these formulas use.":
    "Попълни оценките, които имаш или очакваш. Питаме само за тези, които участват във формулите.",
  "Matura (ДЗИ)": "Матури (ДЗИ)",
  "Only the exams you took or plan to take.": "Само матурите, които вече имаш или ще държиш.",
  "Diploma": "Диплома",
  "Class grades as they are, or will be, in your diploma.": "Оценките, които са или ще бъдат в дипломата ти.",
  "University entrance exams": "Приемни изпити в университетите",
  "Each university's exam counts only for that university here.": "Тук изпитът на един университет важи само за него.",
  "{n} filled in": "попълнени: {n}",
  "0 to 100 points": "от 0 до 100 точки",
  "Enter a number from {min} to {max}": "Въведи число от {min} до {max}",
  "See my scores": "Виж баловете ми",
  "Save diploma grades to my profile": "Запази оценките от дипломата в профила",
  "Clear all grades": "Изчисти всички оценки",
  "Saved to your profile.": "Запазено в профила ти.",
  "Your grades stay in this browser tab. Diploma grades from your profile are filled in for you, and your profile changes only if you press save.":
    "Оценките остават само в този раздел на браузъра. Оценките от дипломата в профила ти се попълват автоматично, а профилът се променя само ако натиснеш бутона за запазване.",
  "Diploma average": "Среден успех от дипломата",
  "Information technology": "Информационни технологии",
  "English language": "Английски език",
  "German language": "Немски език",
  "French language": "Френски език",
  "Spanish language": "Испански език",
  "Russian language": "Руски език",
  "Italian language": "Италиански език",
  "Another foreign language": "Друг чужд език",
  "Drawing": "Рисуване",
  "Another exam": "Друг изпит",
  "profile level": "профилирана подготовка",
  "general level": "общообразователна подготовка",
  "level {level}": "ниво {level}",
  "Level of the matura in {subject}": "Ниво на матурата: {subject}",
  "Which level?": "Кое ниво?",
  "a foreign language": "чужд език",
  "diploma average": "среден успех от дипломата",
  "matura: {subject}": "матура: {subject}",
  "university exam: {subject}": "приемен изпит: {subject}",
  "diploma: {subject}": "диплома: {subject}",

  // Results
  "3. Your scores": "3. Твоите балове",
  "No formula matches. Try another speciality, university or field.": "Няма подходяща формула. Опитай с друга специалност, университет или област.",
  "Worked out {n} of {total} scores.": "Изчислени балове: {n} от {total}.",
  "Only show the scores we could work out": "Покажи само изчислените балове",
  "Nothing to show yet. Enter more grades above, or untick the box to see what each formula needs.":
    "Засега няма какво да покажем. Въведи още оценки по-горе или махни отметката, за да видиш какво иска всяка формула.",
  "and {n} more": "и още {n}",
  "Rule for {year}": "Правило за {year}",
  "Rule for {year}, not for {current}": "Правило за {year}, не за {current}",
  "We haven't found a rule for {current} yet. The new one may be different.": "Още не сме намерили правило за {current}. Новото може да е различно.",
  "Your score": "Твоят бал",
  "out of {max}": "от {max}",
  "How we got it": "Как го получихме",
  "+ {n} points, the same for everyone": "+ {n} точки, еднакви за всички",
  "− {n} points, the same for everyone": "− {n} точки, еднакви за всички",
  "Your {grade} ({name}) is under this university's minimum of {min}, so it doesn't count.":
    "Твоята оценка {grade} ({name}) е под минимума на този университет, който е {min}, затова не се брои.",
  "You still need:": "Още ти трябва:",
  "You still need one of:": "Още ти трябва една от тези оценки:",
  "With top grades in everything you haven't entered: {score}.": "С най-високи оценки за всичко, което още липсва: {score}.",
  "This uses a grade under 3.00, which is a fail. Check if the university accepts it.": "Тук участва оценка под 3,00, тоест слаба. Провери дали университетът я приема.",
  "We haven't found past lowest admitted scores for this one.": "Не сме намерили минимални балове от минали години за тази формула.",
  "The formula, conditions and source": "Формула, условия и източник",
  "We use the way that gives you the highest score.": "Вземаме начина, който ти дава най-висок бал.",
  "Check these yourself": "Провери и тези условия",
  "See {programme}": "Виж {programme}",
  "{grade} (at least {min})": "{grade} (поне {min})",
  "{weight} × {grades}": "{weight} × {grades}",
  "{weight} × the best of: {grades}": "{weight} × най-високата от: {grades}",
  "Past lowest admitted scores": "Минимални балове от минали години",
  "Sources for these scores ({n})": "Източници за тези балове ({n})",
  "Show the other {n}": "Покажи останалите {n}",
  "These are past results, not a prediction. The lowest score changes every year with the applicants and the places, and the formula may have been different.":
    "Това са минали резултати, а не прогноза. Минималният бал се променя всяка година според кандидатите и местата, а и формулата може да е била друга.",
  "{n} above the lowest admitted score in {year}": "{n} над минималния бал през {year} г.",
  "{n} below the lowest admitted score in {year}": "{n} под минималния бал през {year} г.",
  "The same as the lowest admitted score in {year}": "Колкото минималния бал през {year} г.",
  "state-funded place": "държавна поръчка",
  "paid place": "платено обучение",
  "women": "жени",
  "men": "мъже",
  "full-time": "редовно",
  "part-time": "задочно",
  "distance learning": "дистанционно",

  // What grade do I need?
  "What grade do I need?": "Каква оценка ми трябва?",
  "The grade you don't have yet": "Оценката, която още нямаш",
  "The score you want": "Балът, който искаш",
  "We filled in a past lowest score: {what}. You can change it.": "Попълнихме минимален бал от минала година: {what}. Можеш да го смениш.",
  "Enter a score to see the grade you need.": "Въведи бал, за да видиш каква оценка ти трябва.",
  "You need at least {grade} ({name}) for a score of {target}.": "Трябва ти поне {grade} ({name}) за бал {target}.",
  "This grade alone can't bring you to {target}. The highest score with it is {best}.": "Само с тази оценка не можеш да стигнеш до {target}. Най-високият бал с нея е {best}.",
  "Your other grades already reach this score.": "Останалите ти оценки вече стигат за този бал.",
  "Fill in your other grades first.": "Първо попълни останалите си оценки.",

  // Programme page
  "What is your score for this programme?": "Какъв е балът ти за тази програма?",
  "Enter your grades and see your admission score next to the lowest admitted scores of past years.": "Въведи оценките си и виж бала си до минималните балове от минали години.",
  "Enter your grades and see your admission score with the university's own formula.": "Въведи оценките си и виж бала си по формулата на университета.",
  "Work out my score": "Изчисли бала ми",
  "Admission score calculator": "Калкулатор за кандидатстудентски бал",
  "The grades you type into the score calculator stay in this browser tab and are not sent to us. They are saved to your profile only if you press the save button.": "Оценките, които въвеждаш в калкулатора за бал, остават в този раздел на браузъра и не се изпращат до нас. Записват се в профила ти само ако натиснеш бутона за запазване.",
};

export default score;
