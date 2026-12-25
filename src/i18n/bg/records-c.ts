import type { Messages } from "../translate";

// Admissions record text: requirements, fees, deadlines and open questions.
const recordsC: Messages = {
  "Bachelor's degree": "Бакалавър",
  "Master's degree; qualification: Doctor of Dental Medicine": "Магистър; правоспособност „Лекар по дентална медицина“",
  "Bulgarian, EU and EEA citizens": "Граждани на България, ЕС и ЕИП",
  "Applicants": "Кандидат-студенти",
  "State-funded or paid place": "Държавна субсидия или обучение срещу заплащане",
  "State-funded place (Bulgarian, EU, EEA or Swiss citizens)": "Държавна поръчка (граждани на България, ЕС, ЕИП или Швейцария)",
  "Paid place, newly admitted students": "Обучение срещу заплащане, новоприети",
  "What is the first-year tuition? We couldn't open the fee page on www.unwe.bg.": "Каква е таксата за първата година? Не успяхме да отворим страницата с таксите на www.unwe.bg.",
  "Was the programme renamed? We couldn't open the page of the Economics of Tourism department, so ask UNWE.": "Преименувана ли е програмата? Не успяхме да отворим страницата на катедра „Икономика на туризма“, затова попитай УНСС.",
  "Which application form do you need? If you live outside Canada, have never studied there and apply only to U of T, the bulletin sends you to U of T's own International Application, not OUAC 105.": "Кой формуляр ти трябва? Ако живееш извън Канада, никога не си учил(а) там и кандидатстваш само в U of T, бюлетинът те насочва към собствената International Application на U of T, а не към OUAC 105.",
  "What are the requirements for the replacement, the B.Sc. in Natural Resources (Conservation Major)? We haven't checked them.": "Какви са изискванията за заместващата програма, B.Sc. in Natural Resources (Conservation Major)? Не сме ги проверили.",
  "The official 2027/2028 list of bachelor's programmes has Computer Systems and Technologies in German (Sofia) and without a language label (Plovdiv branch), but not in English.": "В официалния списък с бакалавърски програми за 2027/2028 г. Computer Systems and Technologies я има на немски (София) и без посочен език (филиал Пловдив), но не и на английски.",
  "Academic year 2027/2028 (autumn 2027)":
    "Учебна 2027/2028 г. (есен 2027 г.)",
  "The English-taught programmes in that list are: Intelligent Systems in Industry, the City and the Home; Intelligent Systems and Artificial Intelligence; Aerospace Engineering; Industrial Engineering.":
    "Програмите на английски в този списък са: Intelligent Systems in Industry, the City and the Home; Intelligent Systems and Artificial Intelligence; Aerospace Engineering; Industrial Engineering.",
  "The faculty website also shows Computer Science and Engineering as a bachelor in English, open to foreign and EU citizens, but the 2027/2028 regulation does not list it.":
    "Сайтът на факултета показва и Computer Science and Engineering като бакалавърска програма на английски, отворена за чужденци и граждани на ЕС, но в правилника за 2027/2028 г. я няма.",
  "You need a secondary school diploma that gives you the right to continue to higher education.":
    "Трябва ти диплома за средно образование, която ти дава право да продължиш във висше училище.",
  "Bulgarian, EU and EEA citizens, all TU-Sofia bachelor's programmes 2027/2028":
    "Граждани на България, ЕС и ЕИП, всички бакалавърски програми на TU-Sofia за 2027/2028 г.",
  "Bulgarian and EU citizens":
    "Граждани на България и ЕС",
  "No fee recorded: this programme is not in the 2027/2028 list in English.":
    "Няма записана такса: тази програма не е в списъка за 2027/2028 г. на английски.",
  "Application documents deadline":
    "Краен срок за документите за кандидатстване",
  "No date recorded for this programme because the 2027/2028 list does not offer it in English. The regulation sets one application period for all TU-Sofia bachelor's programmes; check it there for the programme you pick instead.":
    "Няма записана дата за тази програма, защото в списъка за 2027/2028 г. тя не се предлага на английски. Правилникът определя един период за кандидатстване за всички бакалавърски програми на TU-Sofia. Провери го там за програмата, която избереш вместо нея.",
  "Bulgarian and EU applicants":
    "Кандидати от България и ЕС",
  "The 2027/2028 admission guide, dates and fees are not published. All rules recorded here come from the 2026/2027 guide.":
    "Справочникът за прием, датите и таксите за 2027/2028 г. не са публикувани. Всички правила, записани тук, са от справочника за 2026/2027 г.",
  "The guide asks for a secondary education certificate from NACID and does not clearly say whether it applies to a diploma issued in Bulgaria. Ask the admissions office.":
    "Справочникът иска удостоверение за средно образование от НАЦИД (NACID) и не казва ясно дали това важи за диплома, издадена в България. Попитай приемния отдел.",
  "The university website does not state whether the 2027/2028 intake will run; it was running for 2026/2027.":
    "Сайтът на университета не посочва дали ще има прием за 2027/2028 г.; за 2026/2027 г. имаше.",
  "You need a secondary school diploma that gives you access to higher education.":
    "Трябва ти диплома за средно образование, която ти дава достъп до висше образование.",
  "Bulgarian, EU and other applicants to the English degree programmes (2026/2027 rules)":
    "Кандидати от България, ЕС и други държави за програмите на английски (правила за 2026/2027 г.)",
  "You must have studied Biology and Chemistry at school with an average of at least 62% of the maximum grade in your country's system.":
    "Трябва да си учил(а) биология и химия в училище със среден успех поне 62% от максималната оценка в системата на твоята държава.",
  "You must prove English at level B1 or higher, for example with an accepted certificate, a language-school diploma with a passed English matura, or the university's own English test.":
    "Трябва да докажеш английски на ниво B1 или по-високо, например с приет сертификат, с диплома от езикова гимназия с издържана матура по английски или с теста по английски на самия университет.",
  "You sit online entry tests in Biology and Chemistry, plus an English test if you need one.":
    "Явяваш се на онлайн приемни тестове по биология и химия, както и на тест по английски, ако ти е нужен.",
  "Applicants are ranked by score: three times the Biology test mark, three times the Chemistry test mark, plus the English test mark.":
    "Кандидатите се класират по бал: три пъти оценката от теста по биология, три пъти оценката от теста по химия плюс оценката от теста по английски.",
  "Submit the printed, completed and signed application form from the online system.":
    "Подай разпечатано, попълнено и подписано заявление за кандидатстване от онлайн системата.",
  "Submit a copy of your secondary diploma and an academic transcript with subjects and marks.":
    "Подай копие на дипломата си за средно образование и академична справка с предметите и оценките.",
  "Submit a copy of a valid citizenship document.":
    "Подай копие на валиден документ за гражданство.",
  "Submit four recent passport-size photographs.":
    "Подай четири скорошни снимки с паспортен размер.",
  "Tuition, first year":
    "Такса за обучение, първа година",
  "Newly admitted students in the English degree programmes":
    "Новоприети студенти в програмите на английски",
  "2026/27 first-year fee; 2027/28 is not published. Bulgarian citizens may apply, but the English programmes have paid places only.":
    "Таксата е за първата година на 2026/27 г.; за 2027/28 г. не е публикувана. Българските граждани може да кандидатстват, но програмите на английски имат само платени места.",
  "Data processing fee":
    "Такса за обработка на данни",
  "All applicants to the English degree programmes":
    "Всички кандидати за програмите на английски",
  "Set for the 2026 campaign; the 2027 amount is not published.":
    "Определена е за кампанията през 2026 г.; сумата за 2027 г. не е публикувана.",
  "Entry tests fee, per exam date":
    "Такса за приемните тестове, за всяка изпитна дата",
  "Paid for each exam date, on top of the data processing fee. Set for the 2026 campaign. The extra re-sit date cost EUR 400 in 2026.":
    "Плаща се за всяка изпитна дата, отделно от таксата за обработка на данни. Определена е за кампанията през 2026 г. Допълнителната дата за повторно явяване струваше 400 EUR през 2026 г.",
  "Only the 2026/2027 deadlines are published so far.":
    "Засега са публикувани само крайните срокове за 2026/2027 г.",
  "Applicants to the English degree programmes":
    "Кандидати за програмите на английски",
  "Entry tests (several dates to choose from)":
    "Приемни тестове (няколко дати, от които да избереш)",
  "Only the 2026 test dates are published so far. In the 2026 campaign each test date had its own registration deadline.":
    "Засега са публикувани само датите на тестовете за 2026 г. В кампанията през 2026 г. всяка дата имаше собствен краен срок за регистрация.",
  "The 2027/2028 rulebook is not published. The scoring, minimum score, documents and medical list come from the 2026/2027 rulebook; only the dates are for 2027/2028.":
    "Правилникът за 2027/2028 г. не е публикуван. Формулата за бала, минималният бал, документите и списъкът със заболявания са от правилника за 2026/2027 г.; само датите са за 2027/2028 г.",
  "The teaching language is not stated in the rows we read for Bulgarian applicants, though the university also runs a separate English programme for foreign citizens.":
    "Езикът на обучение не е посочен в редовете за български кандидати, които прочетохме, макар че университетът има и отделна програма на английски за чужди граждани.",
  "The enrolment dates after the July ranking are not in the 2027/2028 timetable.":
    "Датите за записване след класирането през юли не са в графика за 2027/2028 г.",
  "2027/28 tuition and exam fees are not published.":
    "Таксите за обучение и за изпити за 2027/28 г. не са публикувани.",
  "You need completed secondary education and a matura (DZI) grade in Bulgarian Language and Literature.":
    "Трябват ти завършено средно образование и оценка от ДЗИ (матура) по български език и литература.",
  "Bulgarian applicants for Medicine, Dental Medicine and Pharmacy (2026/2027 rules)":
    "Български кандидати за медицина, дентална медицина и фармация (правила за 2026/2027 г.)",
  "You sit the university's written exams in Biology and Chemistry, in the preliminary session, the regular session or both; the higher grade counts.":
    "Явяваш се на писмените изпити на университета по биология и химия – в предварителната сесия, в редовната сесия или и в двете. Зачита се по-високата оценка.",
  "Bulgarian applicants for Medicine, Dental Medicine and Pharmacy (exam dates for 2027/2028, scoring from the 2026/2027 rules)":
    "Български кандидати за медицина, дентална медицина и фармация (дати на изпитите за 2027/2028 г., формула за бала от правилата за 2026/2027 г.)",
  "Your score is the matura grade in Bulgarian plus three times each of the Biology and Chemistry exam grades; you need at least 24.00 out of 42.00 to be ranked.":
    "Балът ти е оценката от матурата по български плюс три пъти оценката от изпита по биология и три пъти оценката от изпита по химия. За да те класират, ти трябват поне 24.00 от 42.00.",
  "The rulebook lists medical conditions that rule out training, with extra ones for Dental Medicine; read the list before you apply.":
    "В правилника са изброени заболявания, които изключват обучението, като за дентална медицина има допълнителни. Прочети списъка, преди да кандидатстваш.",
  "If you have one of the medical conditions listed in the rulebook.":
    "Ако имаш някое от заболяванията, изброени в правилника.",
  "Fill in the online competition card with your programmes in order of preference, and the online declarations.":
    "Попълни онлайн състезателния картон с програмите, подредени по предпочитание, и онлайн декларациите.",
  "Yearly fee, state-funded place":
    "Годишна такса, място държавна поръчка",
  "2026/27 fee; 2027/28 is not published. The table does not give a separate price for paid places for Bulgarian and EU citizens.":
    "Таксата е за 2026/27 г.; за 2027/28 г. не е публикувана. Таблицата не дава отделна цена за платени места за граждани на България и ЕС.",
  "Entrance exam fee, first exam":
    "Такса за приемен изпит, първи изпит",
  "2026/27 amount; 2027/28 is not published.":
    "Сумата е за 2026/27 г.; за 2027/28 г. не е публикувана.",
  "Entrance exam fee, each further exam":
    "Такса за приемен изпит, всеки следващ изпит",
  "2026/27 amount; 2027/28 is not published. You need two exams: Biology and Chemistry.":
    "Сумата е за 2026/27 г.; за 2027/28 г. не е публикувана. Трябват ти два изпита: биология и химия.",
  "Online registration for the preliminary exams opens":
    "Отваря се онлайн регистрацията за предварителните изпити",
  "Bulgarian applicants for Medicine, Dental Medicine and Pharmacy":
    "Български кандидати за медицина, дентална медицина и фармация",
  "Register for the preliminary exams (optional session)":
    "Регистрирай се за предварителните изпити (сесия по желание)",
  "Only for the preliminary session; you can also sit the regular exams in June.":
    "Само за предварителната сесия; може да се явиш и на редовните изпити през юни.",
  "Preliminary Biology exam":
    "Предварителен изпит по биология",
  "Preliminary Chemistry exam":
    "Предварителен изпит по химия",
  "Submit documents online for the regular exams and ranking (opens 10 June 2027)":
    "Подай документи онлайн за редовните изпити и класирането (от 10 юни 2027 г.)",
  "The 2026/2027 rulebook makes this submission compulsory for the ranking, even if you use preliminary exam grades.":
    "Според правилника за 2026/2027 г. това подаване е задължително за класирането, дори ако използваш оценки от предварителните изпити.",
  "Regular Biology exam":
    "Редовен изпит по биология",
  "Regular Chemistry exam":
    "Редовен изпит по химия",
  "Ranking results":
    "Резултати от класирането",
  "Documents for paid places are accepted separately from 2 to 6 August 2027, 13:00.":
    "Документите за платени места се приемат отделно от 2 до 6 август 2027 г., 13:00 ч.",
  "The 2027/2028 rules, dates and admission plan are not published. Requirements and the application fee are from the 2026/2027 campaign.":
    "Правилата, датите и планът за прием за 2027/2028 г. не са публикувани. Изискванията и таксата за кандидатстване са от кампанията за 2026/2027 г.",
  "The programme page does not state the teaching language. A separate programme, Economics taught in English, is listed next to it.":
    "Страницата на програмата не посочва езика на обучение. До нея е посочена отделна програма – икономика с преподаване на английски (Economics taught in English).",
  "Bulgarian and EU applicants to UNWE bachelor's programmes (2026/2027 rules)":
    "Кандидати от България и ЕС за бакалавърските програми на УНСС (UNWE) (правила за 2026/2027 г.)",
  "Your overall diploma average must be at least “добър” (good) when you apply for the ranking.":
    "Общият ти успех от дипломата трябва да е поне „добър“, когато кандидатстваш за класирането.",
  "You need one competition grade: a recognised matura (DZI), or a UNWE entrance exam such as the unified exam or the mathematics exam; the grade that gives you the higher score counts.":
    "Трябва ти една състезателна оценка: от призната ДЗИ (матура) или от приемен изпит на УНСС (UNWE), например единния изпит или изпита по математика. Зачита се оценката, която ти дава по-висок бал.",
  "Your score is your diploma average plus the better of two options: a mathematics exam or mathematics matura times 4, or another accepted exam or matura times 3.":
    "Балът ти е средният успех от дипломата плюс по-добрия от два варианта: изпит или матура по математика, умножени по 4, или друг приет изпит или матура, умножени по 3.",
  "Enter your diploma data online and upload a two-sided scan of the diploma.":
    "Въведи данните от дипломата си онлайн и качи двустранно сканирано копие на дипломата.",
  "Semester fee, first year":
    "Семестриална такса, първа година",
  "Fees are charged per semester. The official fee page on www.unwe.bg refuses automated access, so the amount was not read; check it there.":
    "Таксите се плащат на семестър. Официалната страница с таксите на www.unwe.bg отказва автоматизиран достъп, затова сумата не е прочетена; провери я там.",
  "Ranking fee, or fee for the first entrance exam":
    "Такса за класиране или такса за първия приемен изпит",
  "2026/27 amount; 2027/28 is not published. If you paid for an entrance exam, you do not pay the ranking fee. Each further exam cost EUR 15.":
    "Сумата е за 2026/27 г.; за 2027/28 г. не е публикувана. Ако си платил(а) за приемен изпит, не плащаш таксата за класиране. Всеки следващ изпит струваше 15 EUR.",
  "Documents deadline for the regular exams and ranking":
    "Краен срок за документите за редовните изпити и класирането",
  "Only the 2026/2027 timetable is published so far.":
    "Засега е публикуван само графикът за 2026/2027 г.",
  "UNWE bachelor's applicants":
    "Кандидати за бакалавър в УНСС (UNWE)",
  "Preliminary entrance exams":
    "Предварителни приемни изпити",
  "Only the 2026 exam sessions are published so far.":
    "Засега са публикувани само изпитните сесии за 2026 г.",
  "“Economics of Tourism” is not in UNWE's 2026/2027 programme list or admission plan. The tourism programmes there are “Международен туризъм и икономика” (International Tourism and Economics) and “Здравен и делови туризъм и икономика” (Health and Business Tourism and Economics).":
    "„Икономика на туризма“ (Economics of Tourism) не е в списъка с програми, нито в плана за прием на УНСС (UNWE) за 2026/2027 г. Програмите по туризъм там са „Международен туризъм и икономика“ (International Tourism and Economics) и „Здравен и делови туризъм и икономика“ (Health and Business Tourism and Economics).",
  "The 2027/2028 rules, dates and admission plan are not published. The general UNWE rules recorded here are from 2026/2027.":
    "Правилата, датите и планът за прием за 2027/2028 г. не са публикувани. Общите правила на УНСС (UNWE), записани тук, са от 2026/2027 г.",
  "Tuition was not read because www.unwe.bg refuses automated access.":
    "Таксата за обучение не е прочетена, защото www.unwe.bg отказва автоматизиран достъп.",
  "The ranking fee amount was not found.":
    "Сумата на таксата за класиране не беше намерена.",
  "The faculty also offers this programme part-time (задочно); this record covers the full-time form.":
    "Факултетът предлага тази програма и задочно; този запис е за редовната форма.",
  "Your diploma grade in Bulgarian Language and Literature counts in the score.":
    "Оценката от дипломата ти по български език и литература влиза в бала.",
  "You need one matura (DZI) grade, which counts three times: Bulgarian, History, Geography, Philosophy, English, German, French, Spanish, Italian or Russian.":
    "Трябва ти една оценка от ДЗИ (матура), която се брои три пъти: по български, история, география, философия, английски, немски, френски, испански, италиански или руски.",
  "Applicants are ranked by a score made of the competition grade times its coefficient plus the diploma grade.":
    "Кандидатите се класират по бал, който се получава от състезателната оценка, умножена по нейния коефициент, плюс оценката от дипломата.",
  "2026/27 fee for the whole field of Pedagogy; 2027/28 is not published.":
    "Таксата е за 2026/27 г. за цялото направление „Педагогика“; за 2027/28 г. не е публикувана.",
  "Yearly fee, paid (non-subsidised) place, full-time":
    "Годишна такса, платено място (извън държавната поръчка), редовно обучение",
  "Is Education Studies BA still offered? Search results show no such course for 2027, only \"Education, Society and Culture BA\" (UCAS code X300), which may be its new name. The link goes to that course. UCL's site and the UCAS course page both refused to open, so this is not confirmed.":
    "Предлага ли се още Education Studies BA? Резултатите от търсенето не показват такава програма за 2027 г., а само „Education, Society and Culture BA“ (код в UCAS X300), което може да е новото ѝ име. Връзката води към тази програма. Сайтът на UCL и страницата на програмата в UCAS отказаха да се отворят, затова това не е потвърдено.",
  "Still to check: title, degree, length, grades, Bulgarian diploma equivalent, English level and fee.":
    "Още за проверка: име, степен, продължителност, оценки, еквивалент за българската диплома, ниво на английски и такса.",
  "What is the international fee and deposit for 2027/28? The course fees page showed no amounts when read automatically.":
    "Каква е таксата за международни студенти и какъв е депозитът за 2027/28 г.? Страницата с таксите на програмата не показа суми при автоматично четене.",
  "What Bulgarian diploma grade equals BBC, and how are the GCSE subjects met with a Bulgarian diploma?":
    "Каква оценка от българската диплома отговаря на BBC и как се покриват предметите за GCSE с българска диплома?",
  "Does King's take international fee-paying students on this course? The page we read says nothing about it.":
    "Приема ли King's в тази програма международни студенти, които плащат такса? Страницата, която прочетохме, не казва нищо за това.",
  "Which application deadline does the King's course page show?":
    "Какъв краен срок за кандидатстване показва страницата на програмата на King's?",
  "The required level is BBC at A level; the page we read gives no Bulgarian diploma equivalent.":
    "Изискваното ниво е BBC на A level; страницата, която прочетохме, не дава еквивалент за българската диплома.",
  "A-level applicants (Bulgarian equivalent not found)":
    "Кандидати с A level (българският еквивалент не е намерен)",
  "You need five GCSEs at grade 4/C, including English Language, Mathematics and Science; the page doesn't say what counts as the equivalent in a Bulgarian diploma.":
    "Трябват ти пет GCSE с оценка 4/C, включително английски език, математика и природни науки (Science). Страницата не казва какво се приема за еквивалент в българската диплома.",
  "GCSE applicants (Bulgarian equivalent not found)":
    "Кандидати с GCSE (българският еквивалент не е намерен)",
  "King's makes no offers without an interview; interviews run from November to May.":
    "King's не дава оферти без интервю; интервютата са от ноември до май.",
  "You must be 18 by 1 November of your first year.":
    "Трябва да имаш навършени 18 години до 1 ноември в първата си година.",
  "Your offer and your place depend on a satisfactory criminal record (DBS) check.":
    "Офертата и мястото ти зависят от задоволителна проверка за съдимост (DBS check).",
  "If you get an offer, you must complete an occupational health clearance.":
    "Ако получиш оферта, трябва да преминеш медицинска проверка за професионална пригодност (occupational health clearance).",
  "Offer holders":
    "Кандидати с оферта",
  "Your personal statement is used in shortlisting and should show commitment to nursing and a realistic view of it.":
    "Личното ти есе (personal statement) се използва при предварителния подбор. То трябва да показва отдаденост на сестринството и реалистична представа за него.",
  "Your reference is used in shortlisting.":
    "Препоръката ти се използва при предварителния подбор.",
  "EU students starting in 2021 or later pay the international rate. We couldn't read the amount on the course fees page; check it there.":
    "Студентите от ЕС, които започват през 2021 г. или по-късно, плащат международната такса. Не успяхме да прочетем сумата на страницата с таксите на програмата; провери я там.",
  "From the UCAS calendar for most courses. The deadline field on the King's page was empty when we read it.":
    "От календара на UCAS за повечето програми. Полето за краен срок на страницата на King's беше празно, когато я прочетохме.",
  "October 2027":
    "октомври 2027 г.",
  "The 2027 entry deadline (15 October 2026) has passed. A new applicant would aim for 2028 entry; its dates, fees and UCAT rules still need checking.":
    "Крайният срок за прием през 2027 г. (15 октомври 2026 г.) е минал. Нов кандидат би се насочил към прием през 2028 г.; датите, таксите и правилата за UCAT за него още трябва да се проверят.",
  "What is the College fee for overseas students?":
    "Каква е таксата на колежа (College fee) за чуждестранни студенти?",
  "Which exact subjects does each College want besides Chemistry, and do they accept them from a Bulgarian Matura?":
    "Кои точно предмети иска всеки колеж (College) освен химия и приема ли ги от българска ДЗИ (матура)?",
  "Does a Bulgarian diploma count as proof of C1 English? The page's examples don't name it.":
    "Приема ли се българската диплома като доказателство за английски на ниво C1? Примерите на страницата не я споменават.",
  "Cambridge's minimum offer for the Bulgarian diploma is 5.8 overall, with 6.0 in two relevant Matura subjects; Medicine's typical A-level offer is A*A*A.":
    "Минималната оферта на Cambridge за българската диплома е общо 5.8, с 6.0 на ДЗИ (матури) по два подходящи предмета; обичайната оферта за Medicine по A level е A*A*A.",
  "Cambridge recommends taking a third relevant subject to the highest level your school offers.":
    "Cambridge препоръчва да учиш и трети подходящ предмет на най-високото ниво, което училището ти предлага.",
  "You need Chemistry plus one or two other science or mathematics subjects; the exact rule depends on the College.":
    "Трябва ти химия плюс още един или два предмета от природните науки или математиката; точното правило зависи от колежа (College).",
  "If you're not from a majority English-speaking country you must show your English, normally with IELTS Academic 7.5 with 7.0 in each part, or C2 Proficiency 200 with 185 in each part; some school diplomas at C1 level also count.":
    "Ако не си от държава, в която мнозинството говори английски, трябва да докажеш английския си, обикновено с IELTS Academic 7.5 и 7.0 във всяка част или с C2 Proficiency 200 и 185 във всяка част; някои дипломи за средно образование на ниво C1 също се признават.",
};

export default recordsC;
