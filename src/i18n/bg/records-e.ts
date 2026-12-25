import type { Messages } from "../translate";

// Admissions record text: requirements, fees, deadlines and open questions.
const recordsE: Messages = {
  "You upload a CV in English.":
    "Качваш автобиография (CV) на английски.",
  "You write a letter of motivation in English of under 500 words.":
    "Пишеш мотивационно писмо на английски под 500 думи.",
  "You upload two letters of recommendation.":
    "Качваш две препоръчителни писма.",
  "EU citizens generally pay no tuition; the page names some joint programmes as the exception, and this programme isn't listed as one on the pages read. You must prove your citizenship. The page names no academic year.":
    "Гражданите на ЕС по принцип не плащат такса за обучение. Страницата посочва като изключение някои съвместни програми, а тази програма не е сред тях на прочетените страници. Трябва да докажеш гражданството си. На страницата няма учебна година.",
  "The SEK 900 fee is for applicants from outside the EU, EEA and Switzerland. You must prove your citizenship, for example with a passport copy.":
    "Таксата от SEK 900 е за кандидати извън ЕС, ЕИП и Швейцария. Трябва да докажеш гражданството си, например с копие от паспорта.",
  "Documents and proof of EU citizenship":
    "Документи и доказателство за гражданство на ЕС",
  "The pages give the day without a year, in the calendar for studies starting in August 2027.":
    "Страниците дават деня без година, в календара за обучение с начало август 2027 г.",
  "The admissions office, College of Engineering, registrar and Computer Science pages refused automated access, so the official title, length and Fall 2027 intake of this degree were not confirmed.":
    "Страниците на приемната служба, College of Engineering, службата по регистрация (registrar) и Computer Science отказаха автоматизиран достъп. Затова официалното наименование, продължителността и приемът за есента на 2027 г. за тази специалност не са потвърдени.",
  "How are first-year applicants chosen for Computer Science in the College of Engineering, and is anything needed beyond the Common Application?":
    "Как се избират кандидатите за първи курс по Computer Science в College of Engineering и нужно ли е нещо освен Common Application?",
  "Which school subjects and Bulgarian grades does Michigan expect?":
    "Какви учебни предмети и български оценки очаква Michigan?",
  "The 2027/28 tuition was not found.":
    "Таксата за обучение за 2027/28 г. не беше намерена.",
  "The grades and school subjects needed from a Bulgarian diploma are not verified: Michigan's requirements-by-country page could not be opened.":
    "Нужните оценки и учебни предмети от българската диплома не са проверени: страницата на Michigan с изискванията по държави не можа да бъде отворена.",
  "If English is your second language you must take a test: Michigan looks for around 7.0 in IELTS with 6.5+ in each section, C1 Advanced 185 with 180+ in each section, or PTE Academic 68; it does not accept Duolingo.":
    "Ако английският е вторият ти език, трябва да се явиш на тест. Michigan търси около 7.0 на IELTS с 6.5+ във всяка част, C1 Advanced 185 със 180+ във всяка част или PTE Academic 68. Duolingo не се приема.",
  "Applicants whose second language is English":
    "Кандидати, за които английският е втори език",
  "You must answer Michigan's own essay questions as well as the Common Application.":
    "Трябва да отговориш и на собствените въпроси за есе на Michigan, освен на Common Application.",
  "Your school must send your official high school transcript directly to Michigan.":
    "Училището ти трябва да изпрати официалната ти академична справка (high school transcript) директно до Michigan.",
  "Documents not issued in English need an official English translation.":
    "Документите, които не са издадени на английски, трябва да имат официален превод на английски.",
  "If your documents are not issued in English.":
    "Ако документите ти не са издадени на английски.",
  "A School Report must arrive together with the official transcript.":
    "Заедно с официалната академична справка трябва да пристигне и училищен доклад (School Report).",
  "You need one teacher evaluation, from a core academic teacher or another non-relative who knows your classroom work.":
    "Нужна ти е една препоръка от учител (teacher evaluation): от преподавател по основен учебен предмет или от друг човек, който не ти е роднина и познава работата ти в клас.",
  "SAT or ACT scores are optional.":
    "Резултатите от SAT или ACT са по желание.",
  "Tuition and required fees per term, College of Engineering, lower division":
    "Такса за обучение и задължителни такси на семестър, College of Engineering, долен курс (lower division)",
  "Undergraduate non-resident":
    "Студенти бакалаври, които не са жители на щата (non-resident)",
  "This is for the 2026/27 year; 2027/28 was not found. The schedule calls it the proposed rate for Fall 2026 and includes required fees. Non-resident means not a resident of the state of Michigan. Later years (upper division) cost more: $37,859 a term in the same table.":
    "Това е за учебната 2026/27 г.; за 2027/28 г. не беше намерена сума. В тарифата тя е наречена предложена ставка за есента на 2026 г. и включва задължителните такси. Non-resident означава, че не си жител на щата Мичиган. По-горните години (upper division) струват повече: $37,859 на семестър в същата таблица.",
  "International fee per term":
    "Такса за международни студенти на семестър",
  "Students with F or J visa status":
    "Студенти със статут по виза F или J",
  "Charged each term on top of tuition. The 2027/28 amount was not found.":
    "Начислява се всеки семестър отделно от таксата за обучение. Сумата за 2027/28 г. не беше намерена.",
  "The page doesn't name a year.":
    "На страницата няма година.",
  "Fall term application deadline (Regular Decision)":
    "Краен срок за кандидатстване за есенния семестър (Regular Decision)",
  "The page gives the day and month next to the statement that the 2027 application is open. The time is your own local time, so Bulgarian time if you apply from Bulgaria. All required materials are due by the same date. The Early Action and Early Decision date, November 1, has passed.":
    "Страницата дава деня и месеца до съобщението, че кандидатстването за 2027 г. е отворено. Часът е по твоето местно време, тоест българско време, ако кандидатстваш от България. Всички задължителни материали се подават до същата дата. Датата за Early Action и Early Decision, 1 ноември, вече мина.",
  "Confirm that January 5 is the Regular Decision deadline for Fall 2027 entry, and whether the time is New York time or local time.":
    "Потвърди, че 5 януари е крайният срок за Regular Decision за прием през есента на 2027 г. и дали часът е по нюйоркско или по местно време.",
  "NYU's bulletin did not load, so the length of the degree was not confirmed; Tisch only says a minimum of 128 credits.":
    "Каталогът (bulletin) на NYU не се зареди, затова продължителността на специалността не е потвърдена. Tisch посочва само минимум 128 кредита.",
  "No page read names Fall 2027 for this programme.":
    "Никоя прочетена страница не посочва есента на 2027 г. за тази програма.",
  "Which Bulgarian documents and grades does NYU ask for?":
    "Какви български документи и оценки иска NYU?",
  "You must finish your country's pre-university education, equal to US 12th grade, before you enrol; no Bulgarian grade is published on the pages read.":
    "Трябва да завършиш предуниверситетското образование в държавата си, равностойно на 12. клас в САЩ, преди да се запишеш. На прочетените страници не е публикувана българска оценка.",
  "You must submit a five-part Creative Portfolio through SlideRoom: a one-page resume, a 1-2 minute self-portrait video, two short pieces of writing and one creative submission.":
    "Трябва да подадеш творческо портфолио (Creative Portfolio) от пет части през SlideRoom: автобиография от една страница, видео автопортрет от 1-2 минути, два кратки писмени текста и една творческа работа.",
  "All applicants to Undergraduate Film & TV":
    "Всички кандидати за Undergraduate Film & TV",
  "You generally need an English test if English isn't your first language; NYU sets no minimum but calls 7.5+ in IELTS, 135+ in Duolingo, 70+ in PTE and 191+ on the Cambridge scale competitive.":
    "Обикновено ти трябва тест по английски, ако английският не е първият ти език. NYU не определя минимум, но нарича конкурентни резултати 7.5+ на IELTS, 135+ на Duolingo, 70+ на PTE и 191+ по скалата на Cambridge.",
  "If English isn't your first language and you haven't completed at least 3 years of study taught only in English.":
    "Ако английският не е първият ти език и нямаш поне 3 завършени години обучение само на английски.",
  "Applicants whose first language is not English":
    "Кандидати, чийто първи език не е английски",
  "The SAT, ACT and other standardized tests are not required.":
    "SAT, ACT и други стандартизирани тестове не се изискват.",
  "Applicants to Undergraduate Film & TV":
    "Кандидати за Undergraduate Film & TV",
  "You need one letter of recommendation, from a teacher, counselor, coach, supervisor or similar.":
    "Нужно ти е едно препоръчително писмо: от учител, училищен консултант, треньор, ръководител или подобен човек.",
  "Your counselor or another school representative completes the Common Application School Report and sends your transcript with it.":
    "Училищният ти консултант или друг представител на училището попълва School Report в Common Application и изпраща с него академичната ти справка (transcript).",
  "Tuition and fees, Tisch School of the Arts":
    "Такса за обучение и други такси, Tisch School of the Arts",
  "Full-time undergraduates, Tisch School of the Arts":
    "Студенти бакалаври в редовно обучение, Tisch School of the Arts",
  "An estimate for two semesters of full-time study. NYU says the amounts are not officially approved until July 2027. Housing, food and other costs are extra.":
    "Приблизителна сума за два семестъра редовно обучение. NYU казва, че сумите се одобряват официално едва през юли 2027 г. Жилището, храната и другите разходи се плащат отделно.",
  "NYU application fee":
    "Такса за кандидатстване в NYU",
  "The page doesn't name a year. You can ask for a waiver if you can't pay.":
    "На страницата няма година. Можеш да поискаш освобождаване от таксата (waiver), ако не можеш да платиш.",
  "SlideRoom portfolio fee":
    "Такса за портфолио в SlideRoom",
  "Regular Decision deadline":
    "Краен срок за Regular Decision",
  "Urgent: NYU's pages list January 5 (and January 1 for Early Decision II) but don't tie either date to Fall 2027. Tisch labels them for the 2026-2027 school year. Check the date in the Common App now. The pages also differ on the time: 11:59pm New York time on one, 11:59 pm your local time on the other.":
    "Спешно: страниците на NYU посочват 5 януари (и 1 януари за Early Decision II), но не свързват нито една от датите с есента на 2027 г. Tisch ги обозначава за учебната 2026-2027 г. Провери датата в Common App сега. Страниците се разминават и за часа: на едната е 11:59pm нюйоркско време, на другата е 11:59 pm твое местно време.",
  "Which subjects does the St. George Life Sciences stream itself require? The Arts & Science site blocked automated access.":
    "Кои предмети изисква самото направление Life Sciences в St. George? Сайтът на Arts & Science блокира автоматизирания достъп.",
  "The grades expected from the Bulgarian diploma are not published on the pages read.":
    "Очакваните оценки от българската диплома не са публикувани на прочетените страници.",
  "The length of the degree was not stated on the pages read.":
    "Продължителността на специалността не е посочена на прочетените страници.",
  "The minimum for Bulgaria is the Diploma Za Zavarsheno Sredno Obrazovanie; the page gives no grade, and places are limited and competitive.":
    "Минимумът за България е диплома за завършено средно образование (Diploma Za Zavarsheno Sredno Obrazovanie). Страницата не посочва оценка, а местата са ограничени и конкуренцията е голяма.",
  "You need a final-year (Grade 12 level) school course in English.":
    "Трябва да имаш училищен курс по английски от последния клас (ниво Grade 12).",
  "Mathematics including calculus is required for programs that list Mathematics as a prerequisite.":
    "Математика, включително математически анализ (calculus), се изисква за програмите, които посочват Mathematics като предварително изискване.",
  "If your program lists Mathematics as a prerequisite.":
    "Ако програмата ти посочва Mathematics като предварително изискване.",
  "If English isn't your first language you need proof, for example IELTS Academic 6.5 with no band below 6.0, PTE 65 with no part below 60, Cambridge 180 with 170 in each part, Duolingo 120 with 120 in Production, or TOEFL iBT 4.5 on the new scale.":
    "Ако английският не е първият ти език, трябва да го докажеш, например с IELTS Academic 6.5 без част под 6.0, PTE 65 без част под 60, Cambridge 180 със 170 във всяка част, Duolingo 120 със 120 на Production или TOEFL iBT 4.5 по новата скала.",
  "Year 1 program fee, Arts & Science admission streams":
    "Програмна такса за 1. година, направления за прием в Arts & Science",
  "International full-time program fee":
    "Програмна такса за международни студенти в редовно обучение",
  "This is for 2026/27. The 2027/28 fee comes out in summer 2027. Incidental fees and health insurance (UHIP) bring the 2026/27 total to $69,158.29. The fee goes up in the second year of some programs.":
    "Това е за 2026/27 г. Таксата за 2027/28 г. излиза през лятото на 2027 г. С допълнителните такси (incidental fees) и здравната застраховка (UHIP) общата сума за 2026/27 г. става $69,158.29. При някои програми таксата се повишава през втората година.",
  "International application fee":
    "Такса за кандидатстване за международни студенти",
  "Full-time International Undergraduate Application":
    "Full-time International Undergraduate Application (кандидатура за международни студенти бакалаври в редовно обучение)",
  "The page shows a dollar sign without naming the currency or year; Canadian dollars is our reading.":
    "Страницата показва знак за долар, без да посочва валутата или годината. Че са канадски долари, е наше тълкуване.",
  "No time or time zone is stated. The early consideration date, November 7, 2026, has passed.":
    "Не са посочени час и часова зона. Датата за ранно разглеждане (early consideration), 7 ноември 2026 г., вече мина.",
  "International applicants, Arts & Science, U of T St. George":
    "Международни кандидати, Arts & Science, U of T St. George",
  "Supporting documents deadline":
    "Краен срок за придружаващите документи",
  "The page gives the day and month under a 2027 admissions heading. No time or time zone is stated.":
    "Страницата дава деня и месеца под заглавие за прием през 2027 г. Не са посочени час и часова зона.",
  "Arts & Science, U of T St. George, all program areas except those listed separately":
    "Arts & Science, U of T St. George, всички програмни области без тези, които са посочени отделно",
  "Residence application deadline":
    "Краен срок за кандидатстване за общежитие",
  "New full-time students who want a place in residence":
    "Нови студенти в редовно обучение, които искат място в общежитие",
  "For that record: UBC's student fee pages refused automated access, and Bulgaria could not be read in the international high school selector.":
    "За този запис: страниците на UBC за студентските такси отказаха автоматизиран достъп, а България не можа да бъде прочетена в менюто за международни средни училища.",
  "This degree has taken no new students since September 2024; the B.Sc. in Natural Resources (Conservation Major) replaces it.":
    "Тази специалност не приема нови студенти от септември 2024 г. Замества я B.Sc. in Natural Resources (Conservation Major).",
  "Tuition fee":
    "Такса за обучение",
  "No fee is recorded because this degree takes no new students.":
    "Не е записана такса, защото тази специалност не приема нови студенти.",
  "No deadline: this degree takes no new students. UBC's general deadline for September 2027, which would matter for the replacement degree, is January 15, 2027.":
    "Няма краен срок: тази специалност не приема нови студенти. Общият краен срок на UBC за септември 2027 г., който би бил важен за заместващата специалност, е 15 януари 2027 г.",
  "The first-year Foundation programme (U0) page says it covers students who start before Fall 2027. What changes for Fall 2027?":
    "На страницата за първата година, програмата Foundation (U0), пише, че тя важи за студенти, които започват преди есента на 2027 г. Какво се променя за есента на 2027 г.?",
  "The four years come from McGill's page on the 120-credit B.A.; confirm this still holds from Fall 2027.":
    "Четирите години са от страницата на McGill за B.A. със 120 кредита. Потвърди, че това важи и от есента на 2027 г.",
  "Do you apply to Psychology directly, or to Arts and choose Psychology later?":
    "Директно в Psychology ли се кандидатства, или в Arts, а Psychology се избира по-късно?",
  "Which Bulgarian grades count as a B+ average, and how much higher does Arts go?":
    "Кои български оценки се броят за среден успех B+ и колко по-високо стига изискването на Arts?",
  "McGill accepts the Bulgarian diploma of completed secondary education; the minimum is the equivalent of a B+ average and most programs ask for more.":
    "McGill приема българската диплома за завършено средно образование. Минимумът е еквивалентът на среден успех B+, а повечето програми искат повече.",
  "Bulgaria: Diploma za Zavursheno Sredno Obrazovanie":
    "България: диплома за завършено средно образование (Diploma za Zavursheno Sredno Obrazovanie)",
  "You need proof of English unless you are exempt, for example IELTS 6.5 with 6.0 in each part, PTE 65 with 60 in each part, Duolingo 125 or C1 Advanced with grade B; TOEFL iBT is also accepted.":
    "Трябва да докажеш английския си, освен ако не си освободен(а), например с IELTS 6.5 с 6.0 във всяка част, PTE 65 с 60 във всяка част, Duolingo 125 или C1 Advanced с оценка B. Приема се и TOEFL iBT.",
  "Applicants who don't meet an exemption":
    "Кандидати, които не отговарят на условие за освобождаване",
  "You upload a copy of your high school transcript, including mid-year results from your final year.":
    "Качваш копие от академичната си справка от гимназията, включително междинните резултати от последния клас.",
  "Applicants from other international high schools":
    "Кандидати от други международни средни училища",
  "Transcripts not in English or French need a certified translation.":
    "Академичните справки, които не са на английски или френски, трябва да имат заверен превод.",
  "If your transcript is not in English or French.":
    "Ако академичната ти справка не е на английски или френски.",
  "Applicants whose transcripts are not in English or French":
    "Кандидати, чиито академични справки не са на английски или френски",
  "Annual tuition, Bachelor of Arts":
    "Годишна такса за обучение, Bachelor of Arts",
  "International students admitted in 2026-27":
    "Международни студенти, приети през 2026-27 г.",
  "This is for students admitted in 2026-27; the rate for Fall 2027 was not found. Other compulsory fees bring the 2026/27 total to 57,646.94. McGill guaranteed the 2026-27 group the same tuition for the whole degree.":
    "Това е за студенти, приети през 2026-27 г.; таксата за есента на 2027 г. не беше намерена. С другите задължителни такси общата сума за 2026/27 г. става 57,646.94. McGill гарантира на приетите през 2026-27 г. една и съща такса за обучение за цялата специалност.",
  "Application deadline for applicants from schools outside Canada":
    "Краен срок за кандидатстване за кандидати от училища извън Канада",
  "Covers Arts. No time or time zone is stated.":
    "Включва Arts. Не са посочени час и часова зона.",
  "Applicants studying or who last studied in an overseas or U.S. high school, college or university":
    "Кандидати, които учат или последно са учили в гимназия, колеж или университет в чужбина или в САЩ",
  "McGill's page says March 1 but doesn't say for which year. Check the date for Fall 2027.":
    "На страницата на McGill пише 1 март, но не и за коя година. Провери датата за есента на 2027 г.",
  "February 2028":
    "февруари 2028 г.",
  "The intake recorded is the first one after finishing school in mid-2027: the start of the 2028 Australian academic year. The requirements come from the 2027 Handbook; the 2028 one was not found.":
    "Записаният прием е първият след завършване на училище в средата на 2027 г.: началото на австралийската учебна 2028 г. Изискванията са от Handbook за 2027 г.; този за 2028 г. не беше намерен.",
  "Is there also a July 2027 intake that a student finishing school in May or June 2027 could join?":
    "Има ли и прием през юли 2027 г., в който може да се включи ученик, завършващ през май или юни 2027 г.?",
  "The admissions site (study.unimelb.edu.au) refused automated access: fees, English test scores, application dates and how to apply are missing.":
    "Сайтът за прием (study.unimelb.edu.au) отказа автоматизиран достъп: липсват таксите, резултатите от тестове по английски, датите за кандидатстване и начинът на кандидатстване.",
  "Does Melbourne accept the Bulgarian diploma directly, or ask for a foundation year first?":
    "Приема ли Melbourne българската диплома директно, или първо иска подготвителна година (foundation year)?",
  "You need an Australian senior secondary certificate, a foundation programme or an approved equivalent; whether the Bulgarian diploma counts is not stated, and meeting the minimum does not guarantee a place.":
    "Нужна ти е австралийска диплома за завършен горен курс на средното училище (senior secondary certificate), подготвителна програма (foundation programme) или одобрен еквивалент. Не е посочено дали българската диплома се признава, а покриването на минимума не гарантира място.",
  "Applicants with secondary qualifications (2027 Handbook)":
    "Кандидати с квалификация от средно училище (Handbook за 2027 г.)",
  "You need appropriate studies in English and Mathematics.":
    "Трябва да имаш подходящо обучение по английски и математика.",
  "Applicants with an equivalent secondary qualification (2027 Handbook)":
    "Кандидати с еквивалентна квалификация от средно училище (Handbook за 2027 г.)",
  "You must meet the University's Level 1 English scores; the page with the test scores could not be opened.":
    "Трябва да покриеш резултатите по английски за Level 1 на университета. Страницата с резултатите от тестовете не можа да бъде отворена.",
  "Melbourne's international fee tables refused automated access, so no amount is recorded.":
    "Таблиците на Melbourne с таксите за международни студенти отказаха автоматизиран достъп, затова не е записана сума.",
  "No deadline for the 2028 intake was found; Melbourne's application pages could not be opened. The start month comes from our catalogue and is not confirmed.":
    "Не беше намерен краен срок за приема през 2028 г.; страниците на Melbourne за кандидатстване не можаха да бъдат отворени. Началният месец е от нашия каталог и не е потвърден.",
  "Semester 1, February 2028":
    "Семестър 1 (Semester 1), февруари 2028 г.",
  "The intake recorded is the first one after finishing school in mid-2027: the start of the 2028 Australian academic year. UNSW moves to a new calendar in 2028; it lists orientation week from 21 February 2028 and teaching from 28 February 2028, and says 2028 information may change.":
    "Записаният прием е първият след завършване на училище в средата на 2027 г.: началото на австралийската учебна 2028 г. UNSW минава на нов календар през 2028 г. Посочва въвеждаща седмица (orientation week) от 21 февруари 2028 г. и занятия от 28 февруари 2028 г. и казва, че информацията за 2028 г. може да се промени.",
  "The degree is now called Bachelor of Media. Communication & journalism is one of its five specialisations, not part of the title. Will it still be offered in 2028?":
    "Специалността вече се казва Bachelor of Media. Communication & journalism е една от петте ѝ специализации, а не част от наименованието. Ще се предлага ли още през 2028 г.?",
  "UNSW also has a Term 3 start in September 2027; applications from outside Australia close on 10 June 2027. Could a Bulgarian student have the diploma in time?":
    "UNSW има и начало в Term 3 през септември 2027 г.; кандидатстването извън Австралия приключва на 10 юни 2027 г. Може ли български ученик да има диплома навреме?",
  "Does UNSW accept the Bulgarian diploma directly, or ask for a pathway programme first?":
    "Приема ли UNSW българската диплома директно, или първо иска подготвителна програма (pathway programme)?",
  "The academic requirement for a Bulgarian diploma is not verified: UNSW's 2027 table of accepted qualifications does not list Bulgaria and says to contact the university about anything not listed.":
    "Академичното изискване за българска диплома не е проверено: таблицата на UNSW за 2027 г. с приеманите квалификации не включва България и казва да се свържеш с университета за всичко, което не е посочено.",
  "You must prove your English before you can get an offer, for example IELTS 6.5 with 6.0 in each part, PTE 64 with 54 in each part, or C1 Advanced 176 with 169 in each part.":
    "Трябва да докажеш английския си, преди да можеш да получиш предложение за място, например с IELTS 6.5 с 6.0 във всяка част, PTE 64 с 54 във всяка част или C1 Advanced 176 със 169 във всяка част.",
  "Undergraduate applicants, Arts, Design & Architecture":
    "Кандидати за бакалавър, Arts, Design & Architecture",
  "A portfolio is optional: a strong one could help you get an early conditional offer.":
    "Портфолиото е по желание: силно портфолио би могло да ти помогне да получиш ранно условно предложение (conditional offer).",
  "Applicants to the Bachelor of Media":
    "Кандидати за Bachelor of Media",
  "Indicative first year full fee":
    "Ориентировъчна пълна такса за първата година (indicative first year full fee)",
  "This is the 2027 calendar-year fee; 2028 is not published. It is indicative and reviewed every year. UNSW puts the whole degree at $166,500 at 2027 rates.":
    "Това е таксата за календарната 2027 г.; за 2028 г. не е публикувана. Тя е ориентировъчна и се преразглежда всяка година. UNSW посочва $166,500 за цялата специалност по ставките за 2027 г.",
  "The 2028 closing date was not found: UNSW's page only lists dates for 2027 starts.":
    "Крайната дата за 2028 г. не беше намерена: страницата на UNSW посочва само дати за начало през 2027 г.",
  "International applicants living outside Australia":
    "Международни кандидати, които живеят извън Австралия",
};

export default recordsE;
