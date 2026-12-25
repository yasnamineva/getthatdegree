import type { Messages } from "../translate";

// Admissions record text: requirements, fees, deadlines and open questions.
const recordsA: Messages = {
  "The English track has limited places (270), so you take part in a selection procedure.":
    "Местата в курса на английски са ограничени (270), затова участваш в процедура за подбор.",
  "All applicants":
    "Всички кандидати",
  "Statutory tuition fee":
    "Законоустановена такса за обучение (statutory tuition fee)",
  "EU/EEA statutory fee":
    "Законоустановена такса за ЕС/ЕИП (statutory fee)",
  "For EU/EEA nationals taking a first Dutch degree at this level.":
    "За граждани на ЕС/ЕИП, които учат за първа нидерландска степен на това ниво.",
  "Application fee":
    "Такса за кандидатстване",
  "Applicants with a non-Dutch diploma":
    "Кандидати с диплома, която не е нидерландска",
  "Not stated on the pages we could read.":
    "Не е посочено на страниците, които успяхме да прочетем.",
  "Studielink application deadline (numerus fixus)":
    "Краен срок за кандидатстване в Studielink (numerus fixus)",
  "The page says 15 January but doesn't name the year. Treat it as urgent and check the UvA page now.":
    "На страницата пише 15 януари, но без година. Приеми го за спешно и провери страницата на UvA сега.",
  "September 2027":
    "септември 2027 г.",
  "Is the 15 January deadline for the September 2027 intake 15 January 2027? The page we read names no year.":
    "Срокът 15 януари за приема през септември 2027 г. означава ли 15 януари 2027 г.? На страницата, която прочетохме, няма година.",
  "Which grade and mathematics level does UvA Psychology ask for with a Bulgarian diploma? The step-by-step section for international applicants couldn't be read.":
    "Каква оценка и какво ниво по математика иска UvA Psychology при българска диплома? Разделът със стъпките за международни кандидати не можа да бъде прочетен.",
  "Which English tests and minimum scores are accepted, and by what date?":
    "Кои тестове по английски и какви минимални резултати се приемат и до коя дата?",
  "What does the selection consist of, and which documents are needed?":
    "Какво включва подборът и кои документи са нужни?",
  "You need the Bulgarian secondary diploma, and a profile that is too vocational is not accepted.":
    "Нужна ти е българската диплома за средно образование. Профил с твърде силна професионална насоченост не се приема.",
  "Bulgarian Diploma za Sredno Obrazovanie":
    "Българска диплома за средно образование",
  "Mathematics must be a profiled subject and a Matura exam subject, with a Matura score of at least 3.":
    "Математиката трябва да е профилиращ предмет и да имаш ДЗИ (матура) по нея с оценка поне 3.",
  "Mathematics":
    "Математика",
  "You need proof of English, for example IELTS Academic 6.5 with at least 6.0 in each section.":
    "Трябва да докажеш английския си, например с IELTS Academic 6.5 и поне 6.0 във всяка част.",
  "At least 6.0 per section":
    "Поне 6.0 на всяка част",
  "C1 Advanced: at least 169 per section. C2 Proficiency needs 180 overall.":
    "C1 Advanced: поне 169 на всяка част. За C2 Proficiency са нужни общо 180.",
  "There are 375 places, and you must take part in an online selection day.":
    "Местата са 375 и трябва да участваш в онлайн ден за подбор.",
  "A certified copy of your diploma if you have already graduated; if you are in your final year, proof of enrolment instead.":
    "Заверено копие на дипломата, ако вече си завършил(а); ако си в последния клас, вместо това удостоверение, че си ученик (proof of enrolment).",
  "Certified grade reports for the last three years of secondary school.":
    "Заверени справки с оценките от последните три години на средното училище.",
  "An official English or Dutch translation of your diploma and grade list.":
    "Официален превод на английски или нидерландски на дипломата и списъка с оценките.",
  "If the documents aren't in English or Dutch.":
    "Ако документите не са на английски или нидерландски.",
  "Proof of your English level.":
    "Доказателство за нивото ти по английски.",
  "A copy of your passport.":
    "Копие на паспорта ти.",
  "A CV.":
    "Автобиография (CV).",
  "For EU/EEA nationals without an earlier comparable Dutch degree. A second TU/e page still shows 2027-2028 as TBA; it gives no different amount.":
    "За граждани на ЕС/ЕИП без предишна сравнима нидерландска степен. Друга страница на TU/e още показва TBA (предстои да се обяви) за 2027-2028 г.; там няма различна сума.",
  "Application fee (non-refundable)":
    "Такса за кандидатстване (не се възстановява)",
  "Studielink and complete application deadline":
    "Краен срок за Studielink и за пълната кандидатура",
  "By this date the whole application, with documents and paid fee, must be in.":
    "До тази дата трябва да е подадена цялата кандидатура, с документите и платената такса.",
  "Motivation and capacities questionnaire":
    "Въпросник за мотивация и способности (Motivation and capacities questionnaire)",
  "Online selection day":
    "Онлайн ден за подбор",
  "Ranking numbers released":
    "Обявяване на номерата в класирането",
  "The page gives separate TOEFL minimums for the old and new score scales, so the TOEFL score isn't stored as a comparable value.":
    "Страницата дава отделни минимуми за TOEFL по старата и новата скала, затова резултатът от TOEFL не е записан като сравнима стойност.",
  "How is the Bulgarian grade average weighed in the selection ranking? The page describes it for Dutch VWO grades only.":
    "Каква тежест има средният успех от българската диплома в класирането? Страницата го описва само за нидерландските оценки от VWO.",
  "The Bulgarian Diploma za Sredno Obrazovanie is listed as the equivalent of the Dutch VWO diploma.":
    "Българската диплома за средно образование е посочена като еквивалент на нидерландската диплома VWO.",
  "You must have passed mathematics as a standard-level school subject; the Admissions Board assesses the level.":
    "Трябва да имаш успешно завършена математика като училищен предмет на стандартно ниво; нивото се преценява от приемната комисия (Admissions Board).",
  "You need proof of English, for example IELTS Academic 6.0 overall with 6 in speaking and writing and 5.5 in listening and reading.":
    "Трябва да докажеш английския си, например с IELTS Academic общо 6.0, с 6 на говорене и писане и 5.5 на слушане и четене.",
  "Speaking 6, writing 6, listening 5.5, reading 5.5":
    "Говорене 6, писане 6, слушане 5.5, четене 5.5",
  "There are 400 places, and you take part in a Fit & Benchmarking procedure.":
    "Местата са 400 и участваш в процедура Fit & Benchmarking.",
  "Your secondary school diploma, or a statement of enrolment if you haven't finished yet.":
    "Дипломата ти за средно образование или удостоверение, че си ученик (statement of enrolment), ако още не си завършил(а).",
  "A scan of your grade list.":
    "Сканиран списък с оценките ти.",
  "Descriptions of your mathematics courses, using the faculty's mathematics checklist.":
    "Описание на курсовете ти по математика по математическия списък (mathematics checklist) на факултета.",
  "Not mentioned on the programme, admission or checklist pages we read.":
    "Не се споменава на страниците за програмата, приема и списъка с документи, които прочетохме.",
  "Studielink and Progress Portal deadline":
    "Краен срок за Studielink и Progress Portal",
  "EU/EEA students":
    "Студенти от ЕС/ЕИП",
  "Fit & Benchmark web form deadline":
    "Краен срок за уеб формуляра Fit & Benchmark",
  "Is there an application fee for applicants with a Bulgarian diploma?":
    "Има ли такса за кандидатстване за кандидати с българска диплома?",
  "By what date must English results arrive? One page says before 20 August, another 31 August, for EU/EEA applicants.":
    "До коя дата трябва да пристигнат резултатите по английски? За кандидати от ЕС/ЕИП една страница казва преди 20 август, друга – 31 август.",
  "The online selection activity runs on 13 or 27 February 2027; confirm how the day is chosen.":
    "Онлайн дейността за подбор е на 13 или 27 февруари 2027 г.; потвърди как се определя денят.",
  "The Bulgarian diploma is accepted if it has enough general, academic subjects.":
    "Българската диплома се приема, ако има достатъчно общообразователни, академични предмети.",
  "You need good English, but the accepted tests and scores couldn't be read on the page.":
    "Трябва да владееш добре английски, но приеманите тестове и резултати не можаха да бъдат прочетени на страницата.",
  "Places are limited and given out by an unweighted lottery, so grades don't change your chance.":
    "Местата са ограничени и се разпределят чрез жребий с равни шансове, така че оценките не променят шанса ти.",
  "An overview of your subjects in the last two school years, showing your profile subjects.":
    "Списък на предметите ти през последните две учебни години, в който се виждат профилиращите предмети.",
  "A copy of your passport or EU identity card.":
    "Копие на паспорта ти или на лична карта от ЕС.",
  "Your latest grade transcript, and your diploma if you already have it.":
    "Последната ти академична справка с оценки, както и дипломата, ако вече я имаш.",
  "Documents that show your English level.":
    "Документи, които показват нивото ти по английски.",
  "May be needed, depending on your previous education.":
    "Може да е нужно в зависимост от предишното ти образование.",
  "Handling fee":
    "Такса за обработка (handling fee)",
  "Diploma based on a non-EU/EEA curriculum":
    "Диплома по учебна програма извън ЕС/ЕИП",
  "The page asks for a handling fee only from applicants whose diploma is based on a non-EU/EEA curriculum. It may not apply with a Bulgarian diploma; ask the university to be sure.":
    "Страницата иска такса за обработка само от кандидати, чиято диплома е по учебна програма извън ЕС/ЕИП. Може да не важи за българска диплома; попитай университета, за да си сигурен/сигурна.",
  "Studielink and MyApplication deadline":
    "Краен срок за Studielink и MyApplication",
  "Deadline for all enrolment tasks":
    "Краен срок за всички задачи по записването",
  "Which English tests and scores are accepted for 2027/28, and is a Bulgarian applicant exempt? The page answers this through an interactive tool we couldn't read.":
    "Кои тестове по английски и какви резултати се приемат за 2027/28 г. и освободен ли е кандидат от България? Страницата отговаря чрез интерактивен инструмент, който не успяхме да прочетем.",
  "How many places are there? Studiekeuze123 lists 900, but we didn't find the number on a university page.":
    "Колко места има? Studiekeuze123 посочва 900, но не открихме броя на страница на университета.",
  "The Bulgarian diploma is accepted if it is from the academic stream.":
    "Българската диплома се приема, ако е от академичното направление (academic stream).",
  "You must study mathematics up to and including your last school year.":
    "Трябва да учиш математика до последния си учебен клас включително.",
  "With a Bulgarian diploma you must also pass an accepted mathematics exam, such as OMPT-A with 70% or OMPT-B with 60%, by the 15 January deadline.":
    "С българска диплома трябва да вземеш и признат изпит по математика, например OMPT-A със 70% или OMPT-B с 60%, до крайния срок 15 януари.",
  "Mathematics deficiency exam (OMPT-A 70%, OMPT-B 60% or another accepted certificate)":
    "Допълнителен изпит по математика (OMPT-A 70%, OMPT-B 60% или друг приет сертификат)",
  "With a Bulgarian diploma you must pass an English test, for example IELTS Academic 6.0, before the application deadline.":
    "С българска диплома трябва да вземеш тест по английски, например IELTS Academic 6.0, преди крайния срок за кандидатстване.",
  "No subscores required":
    "Няма изискване за отделните части",
  "B2 First or C1 Advanced. C2 Proficiency needs 180.":
    "B2 First или C1 Advanced. За C2 Proficiency са нужни 180.",
  "There are 500 places, given out through a selection procedure that includes an online activity.":
    "Местата са 500 и се разпределят чрез процедура за подбор, която включва онлайн дейност.",
  "Studielink and EUR Admission Portal deadline":
    "Краен срок за Studielink и EUR Admission Portal",
  "English and mathematics certificates must be in by this date too.":
    "До тази дата трябва да са подадени и сертификатите по английски и математика.",
  "Online curriculum-based activity must be finished":
    "Онлайн дейността върху учебното съдържание (curriculum-based activity) трябва да е завършена",
  "The page writes \"12:00 AM CET (noon)\". Finish the day before to be safe.":
    "На страницата пише „12:00 AM CET (noon)“. За по-сигурно приключи предния ден.",
  "The certified diploma is due by 1 August. Can a Bulgarian school issue it, with a sworn translation, in time?":
    "Заверената диплома се подава до 1 август. Може ли българско училище да я издаде навреме, заедно с легализиран превод?",
  "TOEFL iBT is accepted with 4.5 on the new 1-6 scale; it isn't stored as a comparable value because old scores use 0-120.":
    "TOEFL iBT се приема с 4.5 по новата скала 1-6; не е записан като сравнима стойност, защото старите резултати са по скала 0-120.",
  "You need the Bulgarian diploma with mathematics as a profiled Matura exam.":
    "Нужна ти е българската диплома с ДЗИ (матура) по математика като профилиращ предмет.",
  "Aerospace Engineering requires mathematics and physics, each as a profiled Matura exam with a score of at least 3.":
    "Aerospace Engineering изисква математика и физика, всяка с ДЗИ (матура) като профилиращ предмет и оценка поне 3.",
  "Physics":
    "Физика",
  "The English track asks for proof of English, for example IELTS Academic 6.5 overall or a C1 Advanced certificate.":
    "За курса на английски трябва да докажеш езика, например с IELTS Academic общо 6.5 или сертификат C1 Advanced.",
  "There are 440 places, 308 of them in the English track, and you must go through a selection procedure with an online test.":
    "Местата са 440, от които 308 в курса на английски, и трябва да минеш през процедура за подбор с онлайн тест.",
  "Your secondary school diploma, with a certified translation if needed.":
    "Дипломата ти за средно образование, със заверен превод, ако е нужен.",
  "Your grade list, with a certified translation if needed.":
    "Списъкът с оценките ти, със заверен превод, ако е нужен.",
  "A copy of your passport or European ID card.":
    "Копие на паспорта ти или на европейска лична карта.",
  "For EU/EFTA nationals.":
    "За граждани на ЕС/ЕАСТ.",
  "The page says \"A non-refundable application fee of €100 applies to all applicants\" but doesn't say for which year, so the amount isn't recorded as a 2027/28 value.":
    "На страницата пише „A non-refundable application fee of €100 applies to all applicants“ (невъзстановима такса за кандидатстване от €100 за всички кандидати), но не и за коя година, затова сумата не е записана като стойност за 2027/28 г.",
  "Studielink and TU Delft application deadline":
    "Краен срок за кандидатстване в Studielink и TU Delft",
  "Matching phase deadline":
    "Краен срок за етапа Matching",
  "Academic Aptitude Assessment deadline":
    "Краен срок за Academic Aptitude Assessment",
  "Selection test":
    "Тест за подбор",
  "Confirmation statement and full payment deadline":
    "Краен срок за потвърждението (confirmation statement) и пълното плащане",
  "The Bulgaria entry on the country page names no academic year. Confirm it applies to 2027/28.":
    "Информацията за България на страницата за държавите не посочва учебна година. Потвърди, че важи за 2027/28 г.",
  "Is the €100 application fee the same for 2027/28?":
    "Същата ли е таксата за кандидатстване от €100 за 2027/28 г.?",
  "You need the general-stream Bulgarian diploma with an academic profile and a final overall grade of at least 5.0.":
    "Нужна ти е българска диплома от общообразователно направление, с академичен профил и краен общ успех поне 5.0.",
  "You need proof of English, for example IELTS Academic 6.0 with at least 6.0 in each part.":
    "Трябва да докажеш английския си, например с IELTS Academic 6.0 и поне 6.0 във всяка част.",
  "6.0 in each part":
    "6.0 във всяка част",
  "61 in each part":
    "61 във всяка част",
  "You must complete an online matching activity; its result doesn't decide your place.":
    "Трябва да завършиш онлайн дейност за съответствие (matching); резултатът не решава дали ще получиш място.",
  "Your school records so far, and your diploma once you have it.":
    "Училищните ти оценки досега, а когато получиш дипломата, и нея.",
  "Official translations of your documents.":
    "Официални преводи на документите ти.",
  "If the documents aren't in English, Dutch, German or French.":
    "Ако документите не са на английски, нидерландски, немски или френски.",
  "The page says the application fee is €100 but doesn't say for which year, so the amount isn't recorded as a 2027/28 value.":
    "На страницата пише, че таксата за кандидатстване е €100, но не и за коя година, затова сумата не е записана като стойност за 2027/28 г.",
  "Studielink and Leiden application deadline":
    "Краен срок за кандидатстване в Studielink и Leiden",
  "The page says 1 May but doesn't name the year.":
    "На страницата пише 1 май, но без година.",
  "International students who don't need a visa or residence permit":
    "Международни студенти, които не се нуждаят от виза или разрешение за пребиваване",
  "Is the 1 May deadline for the September 2027 intake 1 May 2027? The page names no year.":
    "Срокът 1 май за приема през септември 2027 г. означава ли 1 май 2027 г.? На страницата няма година.",
  "By what date must the English test result arrive?":
    "До коя дата трябва да пристигне резултатът от теста по английски?",
  "Studielink application deadline":
    "Краен срок за кандидатстване в Studielink",
  "The step-by-step section for international applicants couldn't be read. Check the UvA page.":
    "Разделът със стъпките за международни кандидати не можа да бъде прочетен. Провери страницата на UvA.",
  "The programme is now shown as Global Communication Science; search results say to pick that name in Studielink. Confirm.":
    "Програмата вече се показва като Global Communication Science; според резултатите от търсене това име се избира в Studielink. Потвърди го.",
  "What is the deadline for the September 2027 intake? Search results mention 1 April (advised) and 1 May (final), without a year.":
    "Какъв е крайният срок за приема през септември 2027 г.? Резултатите от търсене споменават 1 април (препоръчителен) и 1 май (окончателен), без година.",
  "Which grade, mathematics level and English scores are needed with a Bulgarian diploma?":
    "Каква оценка, какво ниво по математика и какви резултати по английски са нужни при българска диплома?",
  "Does the programme have a selection? It isn't on Studiekeuze123's 2027-2028 list of limited-place programmes.":
    "Има ли програмата подбор? Няма я в списъка на Studiekeuze123 за 2027-2028 г. с програми с ограничен брой места.",
  "Offers have recently ranged from A*A*A* to AAB at A level; Edinburgh states AAB as 5.5 overall in the Bulgarian diploma with State Exams at 5.8 and 5.5, and A*A*A* as 5.95 overall with two State Exams at 5.95.":
    "Напоследък офертите са от A*A*A* до AAB на A level. Според Edinburgh AAB отговаря на общ успех 5.5 в българската диплома с ДЗИ (матури) 5.8 и 5.5, а A*A*A* – на общ успех 5.95 с две ДЗИ по 5.95.",
  "You need Mathematics at A-level grade A, which Edinburgh states as 5.8 in the Bulgarian State Exam, taken no more than two academic years before entry.":
    "Нужна ти е математика на A level с оценка A, което според Edinburgh е 5.8 на българския ДЗИ (матура), положен не повече от две учебни години преди постъпването.",
  "You must prove your English, for example IELTS Academic 6.5 with 5.5 in each part, Cambridge 176 with 162 in each part, or TOEFL iBT 4.5 on the new scale (92 on the old one).":
    "Трябва да докажеш английския си, например с IELTS Academic 6.5 и 5.5 във всяка част, Cambridge 176 и 162 във всяка част или TOEFL iBT 4.5 по новата скала (92 по старата).",
  "at least 5.5 in each component":
    "поне 5.5 във всяка част",
  "at least 162 in each component":
    "поне 162 във всяка част",
  "A personal statement is part of the UCAS application.":
    "Личното есе (personal statement) е част от кандидатурата в UCAS.",
  "Applicants from Bulgaria":
    "Кандидати от България",
  "A reference is part of the UCAS application.":
    "Препоръката (reference) е част от кандидатурата в UCAS.",
  "Predicted grades are needed for every qualification you have not finished yet; your referee should add them.":
    "Нужни са прогнозни оценки (predicted grades) за всяка квалификация, която още не си завършил(а); добавя ги човекът, който пише препоръката ти.",
  "If you have not finished your diploma when you apply.":
    "Ако още не си завършил(а) средното си образование, когато кандидатстваш.",
  "Edinburgh considers only one application to its Computer Science degrees.":
    "Edinburgh разглежда само една кандидатура за своите програми по Computer Science.",
  "Annual tuition fee":
    "Годишна такса за обучение",
  "International/EU fee rate":
    "Такса за международни студенти и студенти от ЕС",
  "The columns are Scotland, Rest of UK and International/EU. International students pay a fixed annual fee based on their start date.":
    "Колоните са Scotland, Rest of UK и International/EU. Международните студенти плащат фиксирана годишна такса според датата, на която започват.",
  "UCAS equal consideration deadline":
    "Краен срок на UCAS за равно разглеждане (equal consideration)",
  "UK, EU and international applicants (not medicine or veterinary medicine)":
    "Кандидати от Обединеното кралство, ЕС и други държави (без медицина и ветеринарна медицина)",
  "The programme page has a country selector for Bulgaria that could not be read automatically; the grades here come from Edinburgh's Bulgaria page combined with the programme's A-level range. Check the selector.":
    "Страницата на програмата има меню за избор на държава с България, което не можа да бъде прочетено автоматично; оценките тук идват от страницата на Edinburgh за България, съчетана с диапазона на програмата по A level. Провери менюто.",
  "The UCAS application fee was not checked.":
    "Таксата за кандидатстване в UCAS не е проверена.",
  "Which exact grade in the Bulgarian diploma will this course ask for? The university publishes a range, not one minimum.":
    "Каква точно оценка от българската диплома ще иска тази програма? Университетът публикува диапазон, а не един минимум.",
  "Bulgarian diploma holders are normally asked for at least 5 overall to be considered; as a guide, offers run from 5.0 to 5.9 with no exam below 5.0, and this course asks for A*A*A, near the top of that range.":
    "От кандидатите с българска диплома обикновено се иска общ успех поне 5, за да бъдат разгледани. Ориентировъчно офертите са от 5.0 до 5.9 без изпит под 5.0, а тази програма иска A*A*A – близо до горния край на диапазона.",
  "The offer includes Mathematics and Physics; Manchester expects required subjects to be taken as a State Maturity Exam and may ask for 5 or 6 in them.":
    "Офертата включва математика и физика; Manchester очаква задължителните предмети да са положени като ДЗИ (матура) и може да поиска 5 или 6 по тях.",
  "You must prove your English, for example IELTS 6.5 with 6.5 in each part, Pearson PTE 70 with 70 in each part, or TOEFL iBT 4.5 on the new scale (90 on the old one).":
    "Трябва да докажеш английския си, например с IELTS 6.5 и 6.5 във всяка част, Pearson PTE 70 и 70 във всяка част или TOEFL iBT 4.5 по новата скала (90 по старата).",
  "UK and overseas applicants":
    "Кандидати от Обединеното кралство и чужбина",
  "no subskill below 6.5":
    "нито една част под 6.5",
  "no subskill below 70":
    "нито една част под 70",
  "International students":
    "Международни студенти",
  "The course page doesn't name EU students. That they pay the international rate comes from a UK government rule quoted by King's College London, not from Manchester.":
    "Страницата на програмата не споменава студентите от ЕС. Че плащат международната такса, следва от правило на британското правителство, цитирано от King's College London, а не от Manchester.",
  "From the UCAS calendar for most courses; the Manchester course page doesn't state a deadline.":
    "От календара на UCAS за повечето програми; страницата на програмата в Manchester не посочва краен срок.",
  "Applicants to most undergraduate courses":
    "Кандидати за повечето бакалавърски програми",
  "2027 entry":
    "Прием 2027 г.",
  "Manchester's own fee-status page was not found: confirm that a Bulgarian citizen living in Bulgaria pays the international fee.":
    "Не открихме страница на самия Manchester за статута при таксите (fee status): потвърди, че български гражданин, който живее в България, плаща международната такса.",
  "The exact Bulgarian grades for an A*A*A offer on this course are not published; ask admissions.":
    "Точните български оценки за оферта A*A*A в тази програма не са публикувани; попитай приемния отдел.",
  "The start month is not stated on the course page.":
    "Месецът на започване не е посочен на страницата на програмата.",
  "The academic entry requirements are on the programme page, but that section loads separately and could not be read.":
    "Академичните изисквания за прием са на страницата на програмата, но този раздел се зарежда отделно и не можа да бъде прочетен.",
  "You must prove your English, for example IELTS Academic 6.5 with no part under 6.0, Cambridge 176 with 169 in each part, PTE 59 in every part or Duolingo 120.":
    "Трябва да докажеш английския си, например с IELTS Academic 6.5 без част под 6.0, Cambridge 176 и 169 във всяка част, PTE 59 във всяка част или Duolingo 120.",
  "Applicants from non-English speaking countries":
    "Кандидати от държави, в които не се говори английски",
  "no subtest under 6.0":
    "нито една част под 6.0",
  "no subtest less than 169":
    "нито една част под 169",
  "minimum 59 in all subtests":
    "минимум 59 във всички части",
  "writing 120, no subtest less than 110":
    "писане 120, нито една част под 110",
  "To be considered for English Literature you must apply with a UCAS code for English Literature, alone or in a joint degree.":
    "За да те разгледат за English Literature, трябва да кандидатстваш с код в UCAS за English Literature, самостоятелно или в комбинирана степен (joint degree).",
  "Annual tuition fee, Arts and Social Sciences":
    "Годишна такса за обучение, Arts and Social Sciences",
  "EU and international students":
    "Студенти от ЕС и международни студенти",
  "Glasgow calls these expected rates. Its EU scholarship page describes a £5,000 yearly discount for new students with EU fee status, subject to its conditions.":
    "Glasgow нарича тези суми очаквани. Страницата му за стипендии за ЕС описва отстъпка от £5,000 годишно за нови студенти със статут на ЕС за таксите (EU fee status), при определени условия.",
  "The programme page gives 30 June for international students but doesn't say whether EU applicants count as international. 13 January is the safe date.":
    "Страницата на програмата дава 30 юни за международни студенти, но не казва дали кандидатите от ЕС се броят за международни. 13 януари е сигурната дата.",
  "Academic requirements and any Bulgarian diploma grades could not be read: that part of the programme page loads separately. Open the page and check.":
    "Академичните изисквания и евентуалните оценки за българска диплома не можаха да бъдат прочетени: тази част от страницата на програмата се зарежда отделно. Отвори страницата и провери.",
  "Does the 30 June deadline for international students cover a Bulgarian applicant?":
    "Важи ли срокът 30 юни за международни студенти и за кандидат от България?",
  "The required level is A*AA at A level, with no required subjects; the Bulgarian diploma equivalent is in the page's country selector and could not be read.":
    "Изискваното ниво е A*AA на A level, без задължителни предмети; еквивалентът за българска диплома е в менюто за избор на държава на страницата и не можа да бъде прочетен.",
  "A-level applicants (Bulgarian equivalent not read)":
    "Кандидати с A level (българският еквивалент не е прочетен)",
  "You need King's English band B, for example IELTS Academic 7.0 with 6.5 in each skill, Cambridge 185 with 176 in each skill, or PTE Academic 69 with 62 in each skill.":
    "Нужен ти е английски на ниво band B на King's, например IELTS Academic 7.0 и 6.5 за всяко умение, Cambridge 185 и 176 за всяко умение или PTE Academic 69 и 62 за всяко умение.",
  "International applicants":
    "Международни кандидати",
  "minimum 6.5 in each skill":
    "минимум 6.5 за всяко умение",
  "minimum 176 in each skill":
    "минимум 176 за всяко умение",
  "minimum 62 in each communicative skill":
    "минимум 62 за всяко комуникативно умение",
  "Every applicant must take the LNAT law test between 1 September and 31 December of the cycle in which they apply.":
    "Всеки кандидат трябва да се яви на теста по право LNAT между 1 септември и 31 декември в цикъла, в който кандидатства.",
  "All Home and Overseas applicants":
    "Всички кандидати със статут Home и Overseas",
  "LNAT":
    "LNAT",
  "King's does not accept resit students for its Law programmes, apart from significant mitigating circumstances.":
    "King's не приема в програмите си по право кандидати, които се явяват повторно на изпити (resit), освен при сериозни смекчаващи обстоятелства.",
  "International":
    "Международни",
  "A figure was found in the page's data without an academic year, so it isn't shown. Check the fee on the King's page.":
    "В данните на страницата намерихме сума без учебна година, затова не я показваме. Провери таксата на страницата на King's.",
  "Deposit for international students":
    "Депозит за международни студенти",
  "Last day to sit the LNAT":
    "Последен ден за явяване на LNAT",
  "This is the last day to sit the test, not to book it. Slots depend on the test centre, so book earlier.":
    "Това е последният ден за явяване на теста, а не за записване. Свободните часове зависят от изпитния център, затова се запиши по-рано.",
  "All LLB Law applicants":
    "Всички кандидати за LLB Law",
  "Home and Overseas applicants":
    "Кандидати със статут Home и Overseas",
  "The Bulgarian diploma grade equal to A*AA is in a country selector on the entry page that could not be read.":
    "Оценката от българската диплома, равна на A*AA, е в меню за избор на държава на страницата за прием, което не можа да бъде прочетено.",
  "Confirm the fee and its year on the fees page in a browser.":
    "Потвърди таксата и годината ѝ на страницата с таксите в браузър.",
  "What are the 2027/28 tuition fee and deposit? The figures found (GBP 35,900 and GBP 2,000) had no year next to them.":
    "Какви са таксата за обучение и депозитът за 2027/28 г.? До намерените суми (GBP 35,900 и GBP 2,000) нямаше година.",
  "We couldn't open UCL's website, so we haven't read the entry requirements.":
    "Не успяхме да отворим сайта на UCL, затова не сме прочели изискванията за прием.",
  "Overseas":
    "Международни (Overseas)",
  "We couldn't open UCL's website, so we haven't read the fee.":
    "Не успяхме да отворим сайта на UCL, затова не сме прочели таксата.",
  "From the UCAS calendar for most courses; UCL's own page could not be opened to confirm it.":
    "От календара на UCAS за повечето програми; страницата на самия UCL не можа да бъде отворена, за да го потвърдим.",
  "We couldn't open UCL's website. Still to check: title, degree, start month, length, portfolio, grades, Bulgarian diploma equivalent, English level and fee.":
    "Не успяхме да отворим сайта на UCL. Остава да се проверят: наименование, степен, месец на започване, продължителност, портфолио, оценки, еквивалент на българската диплома, ниво по английски и такса",
  "You need a pass in 5 recognised subjects, including examined subjects, with grade 5 or better in English, Mathematics and another language.":
    "Трябва да имаш успешно завършени 5 признати предмета, включително предмети с изпит, с оценка 5 или по-висока по английски, математика и още един език.",
  "Bulgarian Diploma of Completed Secondary Education":
    "Българска диплома за завършено средно образование",
  "English":
    "Английски",
  "The course asks for Leaving Certificate H4 Mathematics, which CAO compares to grade 5 in an examined subject in Bulgaria.":
    "Програмата иска математика на ниво H4 от Leaving Certificate, което CAO приравнява на оценка 5 по предмет с изпит в България.",
  "Leaving Certificate level, compared for Bulgarian applicants":
    "Ниво от Leaving Certificate, приравнено за кандидати от България",
  "Places go to the highest points: the course needed 498 in 2026, and a Bulgarian diploma average of 6 gives 505 points while 5.5 gives 406.":
    "Местата се дават на кандидатите с най-много точки: за програмата през 2026 г. са били нужни 498, а среден успех 6 от българската диплома дава 505 точки, докато 5.5 дава 406.",
  "When more people apply than there are places. The points needed change every year.":
    "Когато кандидатите са повече от местата. Нужните точки се променят всяка година.",
  "EU applicants through CAO":
    "Кандидати от ЕС чрез CAO",
  "You need Trinity Band B English, for example IELTS Academic 6.5 with 6.0 in each band, Cambridge 180, PTE Academic 69 or Duolingo 120.":
    "Нужен ти е английски на ниво Band B на Trinity, например IELTS Academic 6.5 и 6.0 във всяка част, Cambridge 180, PTE Academic 69 или Duolingo 120.",
  "6.0 in each band":
    "6.0 във всяка част (band)",
  "no score below 170":
    "нито един резултат под 170",
  "59 in each section":
    "59 във всяка част",
  "100 in each subscore":
    "100 във всеки подрезултат",
  "Send or upload your official exam results and your final-year school results to CAO.":
    "Изпрати или качи в CAO официалните резултати от изпитите и училищните си оценки от последната година.",
  "Both documents need a translation; CAO asks for English where the original is not in English or Irish.":
    "И за двата документа е нужен превод; CAO иска английски, когато оригиналът не е на английски или ирландски.",
  "EU tuition, year 1":
    "Такса за обучение за ЕС, 1. година",
  "EU tuition":
    "Такса за обучение за ЕС",
  "The state may pay this for you under the Free Fees Initiative. A first-degree student who is an EU citizen and has lived in the EU for three of the last five years should check. The student contribution is still due.":
    "Държавата може да плати това вместо теб по Free Fees Initiative. Провери, ако учиш за първа степен, гражданин си на ЕС и си живял(а) в ЕС три от последните пет години. Студентската вноска (student contribution) пак се дължи.",
  "EU student contribution":
    "Студентска вноска за ЕС (student contribution)",
  "EU undergraduates":
    "Студенти бакалаври от ЕС",
  "Charged as well as tuition.":
    "Плаща се отделно от таксата за обучение.",
  "Student Levies and Charges":
    "Студентски такси и вноски (Student Levies and Charges)",
  "All students":
    "Всички студенти",
  "The 2027/28 amount was not found.":
    "Сумата за 2027/28 г. не беше намерена.",
  "CAO application fee":
    "Такса за кандидатстване в CAO",
  "All CAO applicants":
    "Всички кандидати чрез CAO",
  "Online or paper, until 1 February 2027.":
    "Онлайн или на хартия, до 1 февруари 2027 г.",
  "CAO application fee, early online rate":
    "Такса за кандидатстване в CAO, намалена при ранно онлайн подаване",
  "Paid instead of the €50 fee if you apply online by 20 January 2027, 17:00.":
    "Плаща се вместо таксата от €50, ако кандидатстваш онлайн до 20 януари 2027 г., 17:00 ч.",
  "CAO applications open":
    "Отваряне на кандидатстването в CAO",
  "EU applicants":
    "Кандидати от ЕС",
  "CAO normal closing date":
    "Редовен краен срок на CAO",
  "CAO also lists a late online application until 1 May 2027, 17:00, for €65. Some courses have restrictions, so treat 1 February as the deadline.":
    "CAO посочва и късно онлайн кандидатстване до 1 май 2027 г., 17:00 ч., за €65. За някои програми има ограничения, затова приеми 1 февруари за краен срок.",
  "Exam results should reach CAO for Round 1":
    "Резултатите от изпитите трябва да са в CAO за Round 1",
  "The source says \"generally\" and gives the day without a year, in its document for 2027 entry.":
    "Източникът казва „generally“ (обикновено) и дава деня без година, в документа си за прием 2027 г.",
  "EU/EFTA/UK applicants waiting for this year's results":
    "Кандидати от ЕС/ЕАСТ/Обединеното кралство, които чакат резултатите си от тази година",
  "Bonus points for maths: Trinity's Bulgaria page says they don't apply, but CAO's 2027 guidelines give 25 for a grade of at least 5 in the profiled maths matura. Ask Trinity.":
    "Бонус точки за математика: страницата на Trinity за България казва, че не важат, но указанията на CAO за 2027 г. дават 25 при оценка поне 5 на профилираната матура по математика. Попитай Trinity.",
  "The start month is not stated on the pages read.":
    "Месецът на започване не е посочен на прочетените страници.",
  "Confirm that a Bulgarian applicant gets the Free Fees Initiative; without it the €4,982 tuition is payable.":
    "Потвърди, че кандидат от България може да ползва Free Fees Initiative; без нея се плаща таксата за обучение от €4,982.",
  "The 2027/28 Student Levies and Charges amount was not found.":
    "Сумата за Student Levies and Charges за 2027/28 г. не беше намерена.",
  "CAO's guidelines say diplomas from professional schools are only accepted with Matriculation; Trinity's page says this without naming a school type.":
    "Според указанията на CAO дипломите от професионални училища се приемат само с Matriculation; страницата на Trinity казва това, без да посочва вид училище.",
  "For an honours degree the national minimum is a pass in 5 recognised subjects, with at least 2 examined subjects and 2 or 3 subjects at grade 5 or better, depending on the university.":
    "За степен honours националният минимум е 5 успешно завършени признати предмета, с поне 2 предмета с изпит и 2 или 3 предмета с оценка 5 или по-висока, в зависимост от университета.",
  "Proof of English is required; the national minimum includes IELTS Academic 6.5 with 6.0 in each band, or Duolingo 120, and a university may ask for more.":
    "Трябва да докажеш английския си; националният минимум включва IELTS Academic 6.5 и 6.0 във всяка част или Duolingo 120, а университетът може да иска повече.",
  "EU/EFTA/UK applicants (national minimum)":
    "Кандидати от ЕС/ЕАСТ/Обединеното кралство (национален минимум)",
  "minimum 6.0 in each band":
    "минимум 6.0 във всяка част",
  "at least 110 in each subscore":
    "поне 110 във всеки подрезултат",
  "Places are given by points: a Bulgarian diploma average of 6 gives 505 points, 5.5 gives 406 and 5 gives 369.":
    "Местата се дават по точки: среден успех 6 от българската диплома дава 505 точки, 5.5 дава 406, а 5 дава 369.",
  "You can apply for DN250 only once and must choose one of its degree options on the CAO form.":
    "Можеш да кандидатстваш за DN250 само веднъж и трябва да избереш една от степените в нея във формуляра на CAO.",
  "CAO applicants":
    "Кандидати чрез CAO",
  "We couldn't open UCD's website, so we haven't read the tuition fee. The Free Fees Initiative may cover it.":
    "Не успяхме да отворим сайта на UCD, затова не сме прочели таксата за обучение. Free Fees Initiative може да я покрие.",
  "Student contribution":
    "Студентска вноска (student contribution)",
  "Students eligible for the Free Fees Initiative":
    "Студенти с право на Free Fees Initiative",
  "A national charge, published here for 2026/27. The 2027/28 figure for UCD was not read.":
    "Национална такса, публикувана тук за 2026/27 г. Сумата за UCD за 2027/28 г. не е прочетена.",
  "We couldn't open UCD's website. Still to check: award, length, required subjects (such as maths and a laboratory science), tuition and last year's points.":
    "Не успяхме да отворим сайта на UCD. Остава да се проверят ръчно: степен, продължителност, задължителни предмети (например математика и лабораторна природна наука), такса за обучение и точките от миналата година.",
  "Which national minimum does UCD use: 2 or 3 subjects at grade 5 or better?":
    "Кой национален минимум прилага UCD: 2 или 3 предмета с оценка 5 или по-висока?",
  "CAO's 2027 guidelines give 25 bonus points for a grade of at least 5 in the profiled maths matura; confirm that UCD applies this.":
    "Указанията на CAO за 2027 г. дават 25 бонус точки при оценка поне 5 на профилираната матура по математика; потвърди, че UCD прилага това.",
  "We couldn't open Oxford's website, so we haven't read the entry requirements.":
    "Не успяхме да отворим сайта на Oxford, затова не сме прочели изискванията за прием.",
  "Whether this course needs an admissions test for 2027 entry has not been confirmed.":
    "Не е потвърдено дали за тази програма се иска приемен тест за прием 2027 г.",
  "We couldn't open Oxford's website, so we haven't read the fee.":
    "Не успяхме да отворим сайта на Oxford, затова не сме прочели таксата.",
  "UCAS deadline for Oxford and Cambridge":
    "Краен срок на UCAS за Oxford и Cambridge",
  "This deadline has passed. The deadline for 2028 entry was not found.":
    "Този срок е минал. Срокът за прием 2028 г. не беше намерен.",
  "Applicants to the universities of Oxford and Cambridge":
    "Кандидати за университетите Oxford и Cambridge",
  "We couldn't open Oxford's website. Still to check: title, degree, length, grades, Bulgarian diploma equivalent, admissions test, interview, English level and fee.":
    "Не успяхме да отворим сайта на Oxford. Остава да се проверят: наименование, степен, продължителност, оценки, еквивалент на българската диплома, приемен тест, интервю, ниво по английски и такса",
  "The 2027 entry deadline has passed; dates for 2028 entry are still needed.":
    "Срокът за прием 2027 г. е минал; още са нужни датите за прием 2028 г.",
  "You submit your secondary school leaving certificate after completing the whole selection procedure, not when you register.":
    "Подаваш дипломата си за средно образование, след като преминеш цялата процедура за подбор, а не при регистрацията.",
  "All BBE applicants":
    "Всички кандидати за BBE",
  "You need proof of English at level B2 by personal admission; a passing English grade on a school leaving certificate from an EU school is accepted, or a test such as IELTS 6.0.":
    "Трябва да докажеш английски на ниво B2 до личното записване (personal admission); приема се положителна оценка по английски в диплома от училище в ЕС или тест като IELTS 6.0.",
  "Bachelor's Program in Business and Economics applicants":
    "Кандидати за Bachelor's Program in Business and Economics",
  "If more people register than there are places (240 for winter 2027/28), a selection procedure takes place.":
    "Ако се регистрират повече хора, отколкото са местата (240 за зимния семестър 2027/28 г.), се провежда процедура за подбор.",
  "All applicants (EU and non EU/EEA)":
    "Всички кандидати (от ЕС и извън ЕС/ЕИП)",
  "Once the selection procedure begins, you must complete the Online Self-Assessment in full.":
    "Щом процедурата за подбор започне, трябва да попълниш докрай Online Self-Assessment (онлайн самооценка).",
  "If the selection procedure starts because registrations exceed the places available.":
    "Ако процедурата за подбор започне, защото регистрациите са повече от местата.",
  "The in-person multiple-choice entrance exam covers basic economics and business, English and mathematics.":
    "Присъственият приемен изпит с избираеми отговори обхваща основи на икономиката и бизнеса, английски и математика.",
  "If an entrance exam is held; WU emails applicants after the self-assessment deadline.":
    "Ако има приемен изпит; WU пише на кандидатите по имейл след крайния срок за самооценката.",
  "WU BBE entrance examination":
    "Приемен изпит за WU BBE",
  "Tuition within the standard study time plus two semesters":
    "Такса за обучение в рамките на стандартния срок плюс два семестъра",
  "Citizens of EU countries (temporary waiver)":
    "Граждани на държави от ЕС (временно освобождаване)",
  "Waived for the standard duration plus two semesters; after that the standard fee of EUR 363.36 per semester applies. The page names no academic year. Amount shown on 23 December 2026.":
    "Не се плаща за стандартния срок плюс два семестъра; след това важи стандартната такса от EUR 363.36 на семестър. Страницата не посочва учебна година. Сумата е показана на 23 декември 2026 г.",
  "Students' Union (ÖH) dues":
    "Членски внос за студентския съюз (ÖH)",
  "All students, including those whose tuition fees are waived":
    "Всички студенти, включително освободените от такса за обучение",
  "The page names no academic year for this amount. Amount shown on 23 December 2026. The 2027/28 amount may differ.":
    "Страницата не посочва учебна година за тази сума. Сумата е показана на 23 декември 2026 г. За 2027/28 г. може да е различна.",
  "Selection procedure registration fee":
    "Такса за регистрация за процедурата за подбор",
  "Selection procedure registration opens":
    "Отваряне на регистрацията за процедурата за подбор",
  "Winter semester 2027/28":
    "Зимен семестър 2027/28 г.",
  "Selection procedure registration closes":
    "Край на регистрацията за процедурата за подбор",
  "An older FAQ block further down the same page still shows 2023 dates; the 2027 heading is the current one.":
    "По-стар блок с въпроси и отговори (FAQ) по-долу на същата страница още показва дати от 2023 г.; актуално е заглавието за 2027 г.",
  "Online Self-Assessment must be complete":
    "Online Self-Assessment трябва да е завършен",
  "Entrance exam in Vienna":
    "Приемен изпит във Виена",
  "Enrolment period ends (opens 12 July 2027)":
    "Край на периода за записване (започва на 12 юли 2027 г.)",
  "WU's document checklist for holders of EU/EEA school certificates could not be opened; the pages reached were for non-EU/EEA certificates. Confirm translation and legalisation rules for a Bulgarian diploma.":
    "Списъкът на WU с документи за притежатели на дипломи от ЕС/ЕИП не можа да бъде отворен; страниците, до които стигнахме, бяха за дипломи извън ЕС/ЕИП. Потвърди правилата за превод и легализация на българска диплома.",
  "No date for the 2027 entrance exam results was found.":
    "Не намерихме дата за резултатите от приемния изпит през 2027 г.",
  "2027/28 students' union dues are not published separately.":
    "Членският внос за студентския съюз за 2027/28 г. не е публикуван отделно.",
  "If your school qualification is not German, uni-assist must review your documents before you apply.":
    "Ако дипломата ти за средно образование не е немска, uni-assist трябва да прегледа документите ти, преди да кандидатстваш.",
  "Applicants with an international higher education entrance qualification":
    "Кандидати с чуждестранна диплома, която дава достъп до висше образование",
  "The programme is taught in German, and you must prove your German before the application deadline.":
    "Програмата се преподава на немски и трябва да докажеш немския си преди крайния срок за кандидатстване.",
  "Applicants without a German university entrance qualification":
    "Кандидати без немска диплома за достъп до висше образование",
  "Places are not capped, but you must take part in the aptitude recommendation procedure (SOV).":
    "Броят на местата не е ограничен, но трябва да участваш в процедурата за препоръка според пригодността (SOV).",
  "All first-semester applicants":
    "Всички кандидати за първи семестър",
  "You may be invited to an in-person orientation interview of about 20 minutes between early July and mid-September.":
    "Може да те поканят на присъствено ориентационно интервю от около 20 минути между началото на юли и средата на септември.",
  "If TUM invites you after reviewing your documents.":
    "Ако TUM те покани след преглед на документите ти.",
  "Applicants invited after the document review":
    "Кандидати, поканени след прегледа на документите",
  "You need a preliminary documentation (VPD) from uni-assist; it usually takes about 4 to 6 weeks.":
    "Нужна ти е предварителна документация (VPD) от uni-assist; обикновено отнема около 4 до 6 седмици.",
  "Submit a letter of motivation of at most one page.":
    "Подай мотивационно писмо от най-много една страница.",
  "Maximum one page, in German":
    "Най-много една страница, на немски",
  "Submit a mathematics essay with the online application.":
    "Подай есе по математика заедно с онлайн кандидатурата.",
  "About one page":
    "Около една страница",
  "Tuition":
    "Такса за обучение",
  "Students from an EU/EEA country":
    "Студенти от държава в ЕС/ЕИП",
  "This is the page's list of people who generally do not pay tuition. No year is named. Amount shown on 23 December 2026. The increase announced for winter 2027/28 concerns non-EU/EEA students.":
    "Това е списъкът на страницата с хората, които обикновено не плащат такса за обучение. Не е посочена година. Сумата е показана на 23 декември 2026 г. Обявеното увеличение за зимния семестър 2027/28 г. се отнася за студенти извън ЕС/ЕИП.",
  "Student fees":
    "Студентски такси",
  "All students, Garching campus":
    "Всички студенти, кампус Garching",
  "TUM's fee page gives this amount for the summer semester 2026. The 2027/28 amount was not found.":
    "Страницата на TUM с таксите дава тази сума за летния семестър 2026 г. Сумата за 2027/28 г. не беше намерена.",
  "Application deadline in TUMonline":
    "Краен срок за кандидатстване в TUMonline",
  "TUM shows a yearly window of 15 May to 15 July without naming a year, so the date for this intake is not confirmed.":
    "TUM показва ежегоден период от 15 май до 15 юли, без да посочва година, затова датата за този прием не е потвърдена.",
  "Latest date to apply to uni-assist for the VPD":
    "Последна дата за кандидатстване в uni-assist за VPD",
  "Yearly date with no year stated. uni-assist needs about 4 to 6 weeks.":
    "Ежегодна дата без посочена година. На uni-assist са нужни около 4 до 6 седмици.",
  "Confirm the 2027 application dates once TUM shows them with a year.":
    "Потвърди датите за кандидатстване през 2027 г., когато TUM ги покаже с година.",
  "Whether a Bulgarian diploma gives direct access was not stated on the pages read; uni-assist decides this in its review.":
    "На прочетените страници не пише дали българската диплома дава пряк достъп; uni-assist решава това при прегледа си.",
  "The semester fee for 2027/28 was not found.":
    "Семестриалната такса за 2027/28 г. не беше намерена.",
  "The department page gives two lengths for the mathematics essay: about one page and 1-2 pages.":
    "Страницата на факултета дава две дължини за есето по математика: около една страница и 1-2 страници.",
  "Accepted German certificates are listed at https://www.tum.de/en/studies/application/application-info-portal/admission-requirements/language-certificates ; we read them as DSH-2, TestDaF 4 in all sections, Goethe C2 and others, but check the list.":
    "Приеманите сертификати по немски са изброени на https://www.tum.de/en/studies/application/application-info-portal/admission-requirements/language-certificates ; според нас това са DSH-2, TestDaF 4 във всички части, Goethe C2 и други, но провери в списъка.",
  "You can apply before you have your diploma; an offer then depends on your final grades.":
    "Можеш да кандидатстваш, преди да имаш диплома; тогава офертата зависи от крайните ти оценки.",
  "First-year applicants":
    "Кандидати за първи курс",
  "You need to show adequate English, for example IELTS 6.5 or Duolingo 110.":
    "Трябва да покажеш достатъчно добър английски, например IELTS 6.5 или Duolingo 110.",
  "SAT or ACT is not needed to be considered, but may be required to enrol if your diploma does not give direct access to German universities.":
    "SAT или ACT не е нужен, за да те разгледат, но може да се изисква за записване, ако дипломата ти не дава пряк достъп до немски университети.",
  "If your diploma does not grant direct admission to a German university.":
    "Ако дипломата ти не дава право на пряк прием в немски университет.",
  "Applicants whose diploma does not grant direct admission to a German university":
    "Кандидати, чиято диплома не дава право на пряк прием в немски университет",
  "SAT or ACT":
    "SAT или ACT",
  "Provide proof of identity; EU citizens can use a national ID card.":
    "Представи документ за самоличност; гражданите на ЕС могат да използват лична карта.",
  "EU/EFTA/EEA citizens":
    "Граждани на ЕС/ЕАСТ/ЕИП",
  "Provide school transcripts or report cards covering the last 2-3 years.":
    "Представи академични справки или бележници за последните 2-3 години.",
  "Documents not in English or German need a sworn translation.":
    "За документи, които не са на английски или немски, е нужен легализиран превод.",
  "If the document is not in English or German.":
    "Ако документът не е на английски или немски.",
  "Provide a CV.":
    "Представи автобиография (CV).",
  "Write a motivation statement.":
    "Напиши мотивационно писмо (motivation statement).",
  "A recommendation letter is optional or given on request.":
    "Препоръката е по желание или се представя при поискване.",
  "Tuition per semester":
    "Такса за обучение на семестър",
  "All students (one rate, no EU/non-EU split)":
    "Всички студенти (една такса, без разделение ЕС/извън ЕС)",
  "The university says costs can change without notice.":
    "Университетът казва, че разходите може да се променят без предупреждение.",
  "One-time enrolment fee":
    "Еднократна такса за записване",
  "EU":
    "ЕС",
  "University fees and semester ticket (up to)":
    "Университетски такси и семестриален билет (до)",
  "The 2027/2028 cost table shows up to €350 for this, but not clearly whether per semester or per year.":
    "Таблицата с разходи за 2027/2028 г. показва до €350 за това, но не е ясно дали е на семестър, или на година.",
  "Enrolment deposit (non-refundable, counted towards a later invoice)":
    "Депозит за записване (enrolment deposit; не се възстановява, приспада се от следваща фактура)",
  "Admitted students":
    "Приети студенти",
  "Undergraduate applicants":
    "Кандидати за бакалавър",
  "Applications open":
    "Отваряне на кандидатстването",
  "Fall 2027":
    "есен 2027 г.",
  "Early Action deadline":
    "Краен срок за Early Action",
  "Not the last chance: rolling admissions follow until 31 July 2027.":
    "Не е последният шанс: след това има текущ прием (rolling admissions) до 31 юли 2027 г.",
  "Rolling admissions close":
    "Край на текущия прием (rolling admissions)",
  "The pages do not say whether a Bulgarian diploma gives direct admission to a German university; if not, SAT/ACT or another entrance test may be needed.":
    "Страниците не казват дали българската диплома дава право на пряк прием в немски университет; ако не дава, може да е нужен SAT/ACT или друг приемен тест.",
  "TOEFL is listed on two scales (4.5 new, 90 old), so it is not stored as a comparable score.":
    "TOEFL е посочен по две скали (4.5 по новата, 90 по старата), затова не е записан като сравним резултат.",
  "Your school diploma must be equivalent to a German entrance qualification; otherwise you may first need a Studienkolleg course.":
    "Дипломата ти трябва да е равностойна на немска диплома за достъп до висше образование; иначе може първо да ти е нужен курс Studienkolleg.",
  "EU/EEA citizens without a German university entrance qualification":
    "Граждани на ЕС/ЕИП без немска диплома за достъп до висше образование",
  "You must prove German at level C1 by the application deadline (for example TestDaF 4 in all parts, DSH 2, telc C1 Hochschule or Goethe C2).":
    "Трябва да докажеш немски на ниво C1 до крайния срок за кандидатстване (например TestDaF 4 във всички части, DSH 2, telc C1 Hochschule или Goethe C2).",
  "You need very good English (for example IELTS Academic 7.0 or TOEFL iBT 100), proven by the start of lectures; proof sent by the application deadline also earns selection points.":
    "Нужен ти е много добър английски (например IELTS Academic 7.0 или TOEFL iBT 100), доказан до началото на лекциите; ако изпратиш доказателството до крайния срок за кандидатстване, получаваш и точки за подбора.",
  "Business Administration applicants":
    "Кандидати за Business Administration",
  "Test Date Score, iBT 0-120 scale":
    "Резултат от една дата (Test Date Score), скала iBT 0-120",
  "The programme is selective: applicants are ranked by diploma average, grades in Mathematics, German and a foreign language, and relevant experience.":
    "Програмата е с подбор: кандидатите се класират по среден успех от дипломата, оценки по математика, немски и чужд език и подходящ опит.",
  "Upload your school qualification with a sworn translation into German or English.":
    "Качи дипломата си за средно образование с легализиран превод на немски или английски.",
  "PDF":
    "PDF",
  "The fee page lists tuition only for non-EU/EEA international students (EUR 1,500 per semester) and for second degrees. It does not state the EU position outright, so no amount is recorded.":
    "Страницата с таксите посочва такса за обучение само за международни студенти извън ЕС/ЕИП (EUR 1,500 на семестър) и за втора степен. Не казва изрично какво важи за ЕС, затова не е записана сума.",
  "Semester fee":
    "Семестриална такса",
  "The fee page gives this for the spring semester 2027. The 2027/28 amount is not published yet.":
    "Страницата с таксите дава тази сума за пролетния семестър 2027 г. Сумата за 2027/28 г. още не е публикувана.",
  "Bachelor's applicants":
    "Кандидати за бакалавърски програми",
  "Fall semester 2027/2028":
    "Есенен семестър 2027/2028 г.",
  "Application deadline":
    "Краен срок за кандидатстване",
  "The university calls this window 'planned'. The table column is headed 'Fall Semester 2027/2028'.":
    "Университетът нарича този период „планиран“. Колоната в таблицата е озаглавена „Fall Semester 2027/2028“.",
  "German certificate must arrive":
    "Сертификатът по немски трябва да е пристигнал",
  "One university page says all bachelor's programmes are taught in German; the programme page says 'English, German'. German C1 is required either way.":
    "Една страница на университета казва, че всички бакалавърски програми се преподават на немски; на страницата на програмата пише „English, German“ (английски, немски). И в двата случая се иска немски C1.",
  "Whether a Bulgarian diploma counts as directly equivalent is not stated.":
    "Не е посочено дали българската диплома се смята за пряко равностойна.",
  "Confirm in writing that EU students pay no tuition; the pages only state who does pay.":
    "Поискай писмено потвърждение, че студентите от ЕС не плащат такса за обучение; страниците посочват само кой плаща.",
};

export default recordsA;
