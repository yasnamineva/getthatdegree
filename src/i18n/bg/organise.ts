import type { Messages } from "../translate";

// Dashboard, application workspaces, deadlines, statuses and application routes.
const organise: Messages = {
  // Dashboard
  "Loading your workspace…": "Зареждаме работното ти пространство…",
  "No profile yet": "Все още нямаш профил",
  "Create a free profile to get your application workspace, shortlist and calendar.":
    "Създай безплатен профил и ще получиш работно пространство за кандидатурите, списък с избрани програми и календар.",
  "Create free profile": "Създай безплатен профил",
  "Your workspace": "Твоето работно пространство",
  "Hi, {name}": "Здравей, {name}",
  Bachelor: "Бакалавър",
  Master: "Магистър",
  "Intake {year}": "Прием {year}",
  "Find programmes": "Намери програми",
  Package: "Пакет",
  Upgrade: "Надгради",
  Free: "Безплатен",
  "See packages": "Виж пакетите",
  "Upcoming deadlines": "Предстоящи крайни срокове",
  Calendar: "Календар",
  "Shortlist programmes to see their deadlines here.": "Добави програми в списъка, за да видиш крайните им срокове тук.",
  "1 day": "1 ден",
  "{n} days": "{n} дни",
  Applications: "Кандидатури",
  "No applications yet. Start one from your shortlist below.": "Още нямаш кандидатури. Започни от списъка с избрани по-долу.",
  Shortlist: "Списък с избрани",
  "Nothing waiting on your shortlist.": "В списъка ти няма чакащи програми.",
  "Browse programmes": "Разгледай програмите",
  Remove: "Премахни",
  Start: "Започни",
  "Delete your profile and all application data from this browser?":
    "Да изтрия ли профила ти и всички данни за кандидатури от този браузър?",
  "Delete profile data": "Изтрий данните от профила",
  "This week": "Тази седмица",
  "{n} due in the next 7 days": "{n} за следващите 7 дни",
  "{n} overdue": "{n} просрочени",
  "Nothing due this week. Open an application to work ahead.":
    "Тази седмица нямаш срокове. Отвори някоя кандидатура и свърши нещо предварително.",
  Overdue: "Просрочени",
  "Due this week": "До края на седмицата",
  Status: "Статус",
  "Open workspace": "Отвори кандидатурата",
  "{done}/{total} tasks": "{done}/{total} задачи",

  // Start-application checks (student store)
  "Unknown programme": "Непозната програма",
  "Already started": "Вече е започната",

  // Journey strip
  "Your journey": "Твоят път",
  Discover: "Открий",
  "Find fields that fit you": "Намери областите, които ти пасват",
  Choose: "Избери",
  "Run the University Wizard": "Мини през Университетския помощник",
  Profile: "Профил",
  "{n}% complete": "{n}% попълнен",
  "1 programme": "1 програма",
  "{n} programmes": "{n} програми",
  Apply: "Кандидатствай",
  "{n} started": "{n} започнати",
  Done: "Готово",
  "Next step": "Следваща стъпка",
  "Step {n}": "Стъпка {n}",

  // Task list
  Step: "Стъпка",
  Document: "Документ",
  Deadline: "Краен срок",
  today: "днес",
  "in 1 day": "след 1 ден",
  "in {n} days": "след {n} дни",
  "1 day overdue": "просрочено с 1 ден",
  "{n} days overdue": "просрочено с {n} дни",
  'Mark "{task}" as done': "Отбележи „{task}“ като готово",
  "Prepare: {document}": "Подготви: {document}",

  // Application statuses
  Researching: "Проучвам",
  Preparing: "Подготвям",
  "Ready to submit": "Готова за подаване",
  Submitted: "Подадена",
  "Interview / selection": "Интервю / подбор",
  "Conditional offer": "Условно предложение",
  "Offer received": "Получено предложение",
  Waitlisted: "В списък с чакащи",
  "Not successful": "Неуспешна",
  Accepted: "Приета",
  Declined: "Отказана от мен",

  // Application workspace
  "Application: {programme}": "Кандидатура: {programme}",
  Application: "Кандидатура",
  Dashboard: "Табло",
  "Application workspace": "Работно пространство за кандидатурата",
  "Programme details": "Детайли за програмата",
  "How {route} works": "Как работи {route}",
  Fees: "Такси",
  "Official site": "Официален сайт",
  "Route checked {date}": "Процедурата е проверена на {date}",
  "Step dates are counted back from the programme's application deadline and are a planning aid. Your school or the university may set earlier dates; always confirm on the":
    "Датите на стъпките са изчислени назад от крайния срок на програмата и са само за планиране. Училището или университетът може да имат по-ранни срокове; винаги проверявай на",
  "official programme page": "официалната страница на програмата",
  "Loading your application…": "Зареждаме кандидатурата ти…",
  "You haven't started this application": "Още не си започнал(а) тази кандидатура",
  Progress: "Напредък",
  "{done} of {total} tasks done": "{done} от {total} задачи са готови",
  "1 overdue task": "1 просрочена задача",
  "{n} overdue tasks": "{n} просрочени задачи",
  "To do": "За вършене",
  "Everything on the checklist is done.": "Всичко от списъка е готово.",
  "Done ({n})": "Готови ({n})",
  "Programme deadlines": "Крайни срокове на програмата",
  "All deadlines and calendar export": "Всички срокове и експорт към календар",
  "Remove application": "Премахни кандидатурата",
  "Prepare for the interview or selection step: re-read your motivation letter, research the programme and practise explaining your choice.":
    "Подготви се за интервюто или подбора: препрочети мотивационното си писмо, проучи програмата и се упражни да обясняваш избора си.",
  "Read the conditions in your offer letter, usually final grades and a language certificate, and note the date by which you must send proof.":
    "Прочети условията в писмото с предложението (обикновено крайни оценки и езиков сертификат) и запиши датата, до която трябва да изпратиш доказателства.",
  "Compare this offer with your others before the reply deadline. Accepting may require a deposit.":
    "Сравни това предложение с другите преди крайния срок за отговор. Приемането може да изисква депозит.",
  "Keep your other applications moving and reply to the university if it asks you to confirm continued interest.":
    "Продължавай с другите кандидатури и отговори на университета, ако те помоли да потвърдиш, че още се интересуваш.",
  "Congratulations. Finish enrolment, housing and any visa or registration steps.":
    "Поздравления! Завърши записването, намери жилище и мини през стъпките за виза или регистрация.",

  // Deadlines page
  Deadlines: "Крайни срокове",
  Organise: "Организирай",
  "Every application, exam, document and scholarship deadline for your programmes in one calendar.":
    "Всички срокове за кандидатстване, изпити, документи и стипендии за твоите програми в един календар.",
  "Dates shown are sample data. Always confirm deadlines on the official university website.":
    "Показаните дати са примерни. Винаги проверявай сроковете на официалния сайт на университета.",
  "My programmes ({n})": "Моите програми ({n})",
  "All programmes": "Всички програми",
  "Include my application tasks": "Покажи и задачите по кандидатурите",
  "Show past": "Покажи изминалите",
  "Export .ics": "Експорт към календар (.ics)",
  "You haven't shortlisted any programmes yet, so all sample deadlines are shown.":
    "Още нямаш програми в списъка, затова показваме всички примерни срокове.",
  "No upcoming deadlines.": "Няма предстоящи срокове.",
  Today: "Днес",
  "In 1 day": "След 1 ден",
  "In {n} days": "След {n} дни",
  "{university}. Confirm on the official source: {url}": "{university}. Провери в официалния източник: {url}",

  // Deadline kinds
  Scholarship: "Стипендия",
  Exam: "Изпит",
  Documents: "Документи",
  "My task": "Моя задача",

  // Catalogue deadline labels
  "Application deadline": "Краен срок за кандидатстване",
  "Quota 2 application": "Кандидатстване по квота 2",
  "Selection test": "Тест за подбор",
  "Scholarship application": "Кандидатстване за стипендия",
  "Regular decision": "Regular Decision (основен прием)",
  "Registration for admission procedure": "Регистрация за процедурата по прием",
  "Pre-registration": "Предварителна регистрация",
  "Joint application": "Съвместно кандидатстване",
  "Entrance exam registration": "Записване за приемен изпит",
  "Admission test registration": "Записване за приемен тест",
  "UCAT booking closes (confirm on ucat.ac.uk)": "Краен срок за записване за UCAT (провери на ucat.ac.uk)",
  "UCAS equal-consideration deadline (confirm date on UCAS)": "Основен краен срок на UCAS (провери датата в UCAS)",
  "UCAS deadline for Oxford, Cambridge and medicine": "Срок на UCAS за Оксфорд, Кеймбридж и медицина",
  "Studielink application": "Кандидатстване в Studielink",
  "Studielink application (numerus fixus)": "Кандидатстване в Studielink (numerus fixus)",
  "Round 2 application": "Кандидатстване във втори кръг",
  "Regular application": "Основно кандидатстване",
  "Priority application and scholarship deadline": "Приоритетен срок за кандидатстване и стипендии",
  "Portfolio upload (when requested)": "Качване на портфолио (при поискване)",
  "Portfolio submission": "Подаване на портфолио",
  "Parcoursup choices (confirm date)": "Избори в Parcoursup (провери датата)",
  "OUAC application": "Кандидатстване в OUAC",
  "Online application": "Онлайн кандидатстване",
  "LNAT registration (confirm on lnat.ac.uk)": "Записване за LNAT (провери на lnat.ac.uk)",
  "Language certificate upload": "Качване на езиков сертификат",
  "Final session application": "Кандидатстване в последната сесия",
  "Final application deadline": "Последен срок за кандидатстване",
  "Entrance exam": "Приемен изпит",
  Enrolment: "Записване",
  "Enrolment after ranking": "Записване след класиране",
  "Early session application": "Кандидатстване в ранната сесия",
  "Early decision I": "Early Decision I (ранно обвързващо кандидатстване)",
  "Early application": "Ранно кандидатстване",
  "Early action": "Early Action (ранно кандидатстване)",
  "Documents for recognition": "Документи за признаване",
  "Document submission": "Подаване на документи",
  "CAO application": "Кандидатстване в CAO",
  "Application round": "Кръг на кандидатстване",
  "Application deadline (EU/EEA)": "Краен срок за кандидатстване (ЕС/ЕИП)",
  "Application deadline (EEA)": "Краен срок за кандидатстване (ЕИП)",
  "Admission deadline": "Краен срок за прием",

  // Catalogue document names
  "Bachelor's diploma or enrolment certificate": "Бакалавърска диплома или уверение, че следваш",
  "Bachelor's transcript": "Академична справка от бакалавъра",
  CV: "CV",
  "Certified translation of diploma": "Заверен превод на дипломата",
  "Creative portfolio": "Творческо портфолио",
  "Digital portfolio": "Дигитално портфолио",
  "English language certificate": "Сертификат по английски език",
  "GMAT/GRE score": "Резултат от GMAT/GRE",
  "German language certificate": "Сертификат по немски език",
  "Health and background checks (after offer)": "Медицински проверки и свидетелство за съдимост (след предложение)",
  "Legalised diploma translation": "Легализиран превод на дипломата",
  "Letter of intent": "Писмо за намерения",
  "Matriculation exam certificate": "Удостоверение за ДЗИ (матури)",
  "Medical certificate": "Медицинско свидетелство",
  "Motivation letter": "Мотивационно писмо",
  "My Cambridge Application": "My Cambridge Application",
  Passport: "Паспорт",
  "Passport or national ID": "Паспорт или лична карта",
  Portfolio: "Портфолио",
  "School transcripts": "Училищни справки за оценките",
  "Secondary-school diploma": "Диплома за средно образование",
  "Statement of purpose": "Изложение на целите (statement of purpose)",
  "Student visa (after offer)": "Студентска виза (след предложение)",
  "Study permit (after offer)": "Разрешение за обучение (след предложение)",
  "Transcript of grades": "Справка за оценките",
  Transcripts: "Справки за оценките",

  // Application routes
  "Bulgarian university admission": "Прием в български университет",
  "Each Bulgarian university runs its own admission campaign (кандидатстудентска кампания) with an online candidate portal. Places are allocated by a competitive score built from entrance exams and/or matriculation (Matura) results and school grades, in several ranking rounds.":
    "Всеки български университет провежда собствена кандидатстудентска кампания с онлайн портал за кандидати. Местата се разпределят по състезателен бал от приемни изпити и/или ДЗИ и оценки от дипломата, в няколко класирания.",
  "Apply to each university separately. Within one university you can usually rank several programmes in one application.":
    "Кандидатстваш във всеки университет поотделно. В един университет обикновено подреждаш няколко специалности в едно заявление.",
  "Each university charges its own candidate fee per application or exam.": "Всеки университет събира своя такса за кандидатстване или за изпит.",
  "Check the admission score formula": "Провери формулата за бала",
  "Find which exams, Matura subjects and school grades count towards the score for this programme.":
    "Разбери кои изпити, матури и оценки от дипломата участват в бала за тази специалност.",
  "Register for entrance exams": "Запиши се за приемните изпити",
  "Register in the university's candidate portal for any pre-exams or entrance exams and pay the exam fee.":
    "Регистрирай се в портала за кандидати за предварителни или приемни изпити и плати таксата.",
  "Sit the entrance exams or Matura": "Яви се на приемните изпити или матурите",
  "Take the exams that count towards your score. Matura results are added automatically by most universities; check yours.":
    "Яви се на изпитите, които влизат в бала. Повечето университети добавят резултатите от матурите автоматично; провери как е при твоя.",
  "Submit the online application": "Подай онлайн заявлението",
  "Rank your preferred programmes in the candidate portal and upload your diploma and any other documents.":
    "Подреди желаните специалности в портала и качи дипломата и другите документи.",
  "Check the ranking lists": "Следи класиранията",
  "Results are published in rounds. Check each round and confirm your place by the stated date, or you lose it.":
    "Резултатите излизат на кръгове. Проверявай всяко класиране и потвърди мястото си в срок, иначе го губиш.",
  Enrol: "Запиши се",
  "Enrol in person or online with your original diploma and pay the semester fee by the enrolment deadline.":
    "Запиши се на място или онлайн с оригиналната диплома и плати семестриалната такса до крайния срок за записване.",

  "UCAS (United Kingdom)": "UCAS (Обединено кралство)",
  "Undergraduate applications to UK universities go through one UCAS application with up to five choices, one personal statement and one school reference.":
    "Кандидатстването за бакалавър във Великобритания минава през едно заявление в UCAS с до пет избора, едно лично есе и една препоръка от училището.",
  "Up to 5 choices in one application (at most 4 in medicine, dentistry or veterinary science). One personal statement is shared by all choices, so choose courses in the same subject area.":
    "До 5 избора в едно заявление (най-много 4 за медицина, дентална или ветеринарна медицина). Едно лично есе важи за всички избори, затова избирай програми в една и съща област.",
  "One UCAS fee per cycle covers all your choices. Check the current amount on ucas.com.":
    "Една такса към UCAS за целия цикъл покрива всички избори. Провери актуалната сума на ucas.com.",
  "Register in UCAS Hub": "Регистрирай се в UCAS Hub",
  "Create your account, link it to your school (buzzword) if it is a UCAS centre, and fill in personal details.":
    "Създай профил, свържи го с училището си (с buzzword), ако то е UCAS център, и попълни личните данни.",
  "Add your course choices": "Добави изборите си",
  "Add up to five courses. Oxford or Cambridge, and medicine, dentistry and veterinary courses have an earlier October deadline.":
    "Добави до пет програми. Оксфорд, Кеймбридж, медицина, дентална и ветеринарна медицина имат по-ранен срок през октомври.",
  "Write the personal statement": "Напиши личното есе",
  "Answer the three personal statement questions. It is shared across all your choices, so keep it focused on the subject.":
    "Отговори на трите въпроса за личното есе. То е общо за всички избори, затова го фокусирай върху специалността.",
  "Book any admission tests": "Запиши се за приемните тестове",
  "Some courses require tests such as UCAT, LNAT, TMUA or ESAT, with their own registration deadlines. Check each course page.":
    "Някои програми изискват тестове като UCAT, LNAT, TMUA или ESAT, със собствени срокове за записване. Провери страницата на всяка програма.",
  "Request your school reference": "Поискай препоръка от училището",
  "Your referee needs time to write and upload the reference, and predicted grades are added with it.":
    "Учителят, който те препоръчва, има нужда от време да напише и качи препоръката; заедно с нея се добавят и прогнозните оценки.",
  "Enter education and predicted grades": "Въведи образованието и прогнозните оценки",
  "Enter all qualifications, including Bulgarian school grades and any certificates. Mark pending results.":
    "Въведи всички квалификации, включително оценките от българското училище и сертификатите. Отбележи резултатите, които още чакаш.",
  "Pay and submit": "Плати и подай",
  "Check every section, pay the application fee and send it before the deadline (your school may set an earlier internal date).":
    "Провери всяка секция, плати таксата и изпрати преди крайния срок (училището може да има по-ранен вътрешен срок).",
  "Track decisions and interviews": "Следи решенията и поканите за интервю",
  "Universities reply in UCAS Hub. Some invite you to interviews or ask for extra work.":
    "Университетите отговарят в UCAS Hub. Някои канят на интервю или искат допълнителни задачи.",
  "Choose Firm and Insurance": "Избери Firm и Insurance",
  "Once you have all decisions, choose one Firm and optionally one Insurance offer by your reply date.":
    "Когато получиш всички решения, избери едно основно (Firm) и по желание едно резервно (Insurance) предложение до срока за отговор.",
  "Meet your offer conditions": "Изпълни условията на предложението",
  "Send final grades and language certificates if the offer is conditional. Results Day confirms your place.":
    "Ако предложението е условно, изпрати крайните оценки и езиковия сертификат. На Results Day мястото ти се потвърждава.",
  "Apply for accommodation and student status": "Кандидатствай за общежитие и уреди статута си",
  "Apply for university housing and check your immigration and fee status for the UK.":
    "Кандидатствай за университетско жилище и провери имиграционния си статут и статута си за таксите във Великобритания.",

  "Studielink (Netherlands)": "Studielink (Нидерландия)",
  "Dutch programmes start with an enrolment request in Studielink, the national registration system. The university then invites you to its own portal to complete the application and upload documents.":
    "Кандидатстването в Нидерландия започва със заявка в Studielink, националната система за регистрация. След това университетът те кани в своя портал, за да довършиш кандидатурата и да качиш документите.",
  "Up to 4 enrolment requests per academic year, of which at most 2 for numerus fixus (limited-place) programmes.":
    "До 4 заявки за учебна година, от които най-много 2 за програми с numerus fixus (ограничен брой места).",
  "No Studielink fee for EU/EEA students. Some universities charge non-EU applicants an application fee.":
    "За студенти от ЕС/ЕИП Studielink е безплатен. Някои университети взимат такса от кандидати извън ЕС.",
  "Create a Studielink account": "Създай профил в Studielink",
  "Students without a Dutch DigiD can create an account with a username and password.":
    "Ако нямаш нидерландски DigiD, можеш да си направиш профил с потребителско име и парола.",
  "Submit the enrolment request": "Подай заявката за записване",
  "Add the programme in Studielink. For numerus fixus programmes this must be done by the national deadline, usually 15 January.":
    "Добави програмата в Studielink. За програми с numerus fixus това трябва да стане до националния срок, обикновено 15 януари.",
  "Complete the university portal": "Попълни портала на университета",
  "Activate the university's own applicant portal from the email you receive and fill in the application there.":
    "Активирай портала на университета от имейла, който ще получиш, и попълни кандидатурата там.",
  "Upload your documents": "Качи документите си",
  "Upload transcripts, diploma or predicted grades, CV, motivation letter and language certificates.":
    "Качи справките за оценките, дипломата или прогнозните оценки, CV, мотивационното писмо и езиковите сертификати.",
  "Complete the selection procedure": "Мини през процедурата за подбор",
  "Numerus fixus and selective programmes run tests, assignments or interviews. Watch your email for dates.":
    "Програмите с numerus fixus и другите селективни програми правят тестове, задачи или интервюта. Следи имейла си за датите.",
  "Accept your place": "Приеми мястото си",
  "Accept the offer or ranking number by the stated date. Numerus fixus results are usually published around mid-April.":
    "Приеми предложението или номера в класирането до посочената дата. Резултатите за numerus fixus обикновено излизат около средата на април.",
  "Finish enrolment and housing": "Завърши записването и намери жилище",
  "Send final diploma proof, set up tuition payment and look for housing early, which is scarce in most Dutch cities.":
    "Изпрати доказателство за дипломата, уреди плащането на таксата и търси жилище отрано, защото в повечето нидерландски градове е трудно.",

  "uni-assist (Germany)": "uni-assist (Германия)",
  "Many German universities have international applications checked by uni-assist, which evaluates your school certificate and forwards the application to the university.":
    "Много германски университети възлагат проверката на чуждестранните кандидатури на uni-assist, който оценява дипломата ти и препраща кандидатурата към университета.",
  "One uni-assist account per semester; each programme is a separate application.":
    "Един профил в uni-assist за семестър; всяка програма е отделна кандидатура.",
  "uni-assist charges a handling fee for the first programme and a lower fee for each additional one in the same semester.":
    "uni-assist взима такса за обработка на първата програма и по-ниска такса за всяка следваща в същия семестър.",
  "Check your entry qualification": "Провери дали дипломата ти дава достъп",
  "Confirm in the DAAD admission database that your Bulgarian diploma gives direct access, and whether German or English proof is needed.":
    "Провери в базата данни на DAAD дали българската ти диплома дава пряк достъп и дали трябва доказателство за немски или английски.",
  "Register in My assist": "Регистрирай се в My assist",
  "Create your uni-assist account and fill in your personal and education details.":
    "Създай профил в uni-assist и попълни личните си данни и образованието.",
  "Prepare certified copies and translations": "Подготви заверени копия и преводи",
  "Upload certified copies of your diploma and transcript with certified German or English translations.":
    "Качи заверени копия на дипломата и приложението ѝ със заверени преводи на немски или английски.",
  "Submit and pay the fee": "Подай и плати таксата",
  "Select the programme, submit and pay. Processing takes several weeks, so submit well before the deadline.":
    "Избери програмата, подай и плати. Обработката отнема няколко седмици, затова подай доста преди крайния срок.",
  "Confirm the university received it": "Провери дали университетът я е получил",
  "uni-assist forwards complete applications to the university. Some universities ask for an extra step in their own portal.":
    "uni-assist препраща пълните кандидатури към университета. Някои университети искат още една стъпка в своя портал.",
  "Accept the admission letter": "Приеми писмото за прием",
  "Accept your place in the university portal within the given time.": "Приеми мястото си в портала на университета в дадения срок.",
  "Enrol (Immatrikulation)": "Запиши се (Immatrikulation)",
  "Enrol by the deadline, pay the semester contribution and arrange health insurance.":
    "Запиши се в срок, плати семестриалната вноска и си уреди здравна осигуровка.",

  "German university portal": "Портал на германски университет",
  "Some German universities take applications directly in their own portal, sometimes with an aptitude assessment (Eignungsverfahren). Some restricted programmes use Hochschulstart instead.":
    "Някои германски университети приемат кандидатури директно в своя портал, понякога с оценка на пригодността (Eignungsverfahren). За някои програми с ограничен прием се използва Hochschulstart.",
  "Each programme is a separate application in the university's portal.":
    "Всяка програма е отделна кандидатура в портала на университета.",
  "Usually no application fee; check the university's page.": "Обикновено няма такса за кандидатстване; провери на страницата на университета.",
  "Check entry qualification and language": "Провери достъпа с дипломата и езика",
  "Confirm your diploma gives direct access and which German or English certificate is needed.":
    "Провери дали дипломата ти дава пряк достъп и какъв сертификат по немски или английски ти трябва.",
  "Create a portal account": "Създай профил в портала",
  "Register in the university's application portal.": "Регистрирай се в портала за кандидатстване на университета.",
  "Prepare documents": "Подготви документите",
  "Collect transcripts, CV, motivation letter and, for many programmes, certified translations.":
    "Събери справките за оценките, CV, мотивационно писмо и, за много програми, заверени преводи.",
  "Upload documents and submit before the deadline. Some programmes also need documents by post.":
    "Качи документите и подай преди крайния срок. Някои програми искат документи и по пощата.",
  "Accept your place in the portal within the given time.": "Приеми мястото си в портала в дадения срок.",
  "Aptitude assessment": "Оценка на пригодността",
  "Some programmes score your documents or invite you to an interview or test.":
    "Някои програми оценяват документите ти или те канят на интервю или тест.",
  "Accept the offer": "Приеми предложението",

  "Italian university admission": "Прием в италиански университет",
  "EU citizens usually apply directly to the Italian university. Non-EU applicants living abroad also file a pre-enrolment on Universitaly for their visa. Many programmes need an admission test such as TOLC or IMAT.":
    "Гражданите на ЕС обикновено кандидатстват директно в италианския университет. Кандидатите извън ЕС подават и предварителна регистрация в Universitaly заради визата. Много програми изискват приемен тест като TOLC или IMAT.",
  "Each programme is a separate application.": "Всяка програма е отделна кандидатура.",
  "Some universities charge an application or test fee.": "Някои университети взимат такса за кандидатстване или за тест.",
  "Register for the admission test": "Запиши се за приемния тест",
  "Check whether the programme needs TOLC, IMAT or its own test, and book a date in time.":
    "Провери дали програмата изисква TOLC, IMAT или собствен тест и си запази дата навреме.",
  "Request diploma comparability": "Поискай съпоставимост на дипломата",
  "Request a CIMEA statement of comparability (or a Declaration of Value) for your diploma.":
    "Поискай удостоверение за съпоставимост от CIMEA (или Declaration of Value) за дипломата си.",
  "Apply in the university portal": "Кандидатствай в портала на университета",
  "Create an account and submit the application with your documents.": "Създай профил и подай кандидатурата с документите си.",
  "Pre-enrol on Universitaly (non-EU only)": "Предварителна регистрация в Universitaly (само извън ЕС)",
  "Applicants who need a student visa file the pre-enrolment request on Universitaly.":
    "Кандидатите, на които им трябва студентска виза, подават заявка за предварителна регистрация в Universitaly.",
  "Enrol and set your fee band": "Запиши се и определи размера на таксата",
  "Enrol by the deadline and submit income documents if you want reduced, income-based tuition.":
    "Запиши се в срок и подай документи за доходите, ако искаш намалена такса според дохода на семейството.",

  "optagelse.dk (Denmark)": "optagelse.dk (Дания)",
  "Danish bachelor's programmes use the national portal optagelse.dk. Applicants with foreign qualifications apply under quota 2, with a deadline in mid-March.":
    "Датските бакалавърски програми използват националния портал optagelse.dk. Кандидатите с чуждестранна диплома кандидатстват по квота 2 със срок в средата на март.",
  "Up to 8 prioritised programmes in one application.":
    "До 8 подредени по приоритет програми в едно заявление.",
  "No application fee for EU/EEA citizens.": "Няма такса за кандидатстване за граждани на ЕС/ЕИП.",
  "Check specific admission requirements": "Провери специфичните изисквания за прием",
  "Danish programmes require certain subjects at certain levels. Check how your Bulgarian subjects match.":
    "Датските програми изискват определени предмети на определено ниво. Провери как се съпоставят твоите предмети.",
  "Get your English proof": "Сдобий се с доказателство за английски",
  "Most English-taught programmes need English at Danish level B or A, usually shown with IELTS or TOEFL.":
    "Повечето програми на английски изискват английски на датско ниво B или A, обикновено доказано с IELTS или TOEFL.",
  "Apply on optagelse.dk": "Кандидатствай в optagelse.dk",
  "Create the application, list your priorities and upload documents.": "Създай заявлението, подреди приоритетите си и качи документите.",
  "Sign and submit": "Подпиши и подай",
  "Submit before 12:00 noon Danish time on the deadline day.": "Подай преди 12:00 ч. датско време в деня на крайния срок.",
  "Receive the answer": "Получи отговора",
  "All applicants get their answer on the same day in late July.": "Всички кандидати получават отговор в един и същи ден в края на юли.",
  "Accept and arrange housing": "Приеми и уреди жилище",
  "Accept your place and apply for housing straight away.": "Приеми мястото си и веднага кандидатствай за жилище.",

  DreamApply: "DreamApply",
  "Many European universities run their own DreamApply application site. You create an account on each university's site, not one central account.":
    "Много европейски университети имат собствен сайт за кандидатстване в DreamApply. Правиш профил на сайта на всеки университет, а не един общ профил.",
  "Usually several prioritised programmes per university application.":
    "Обикновено няколко подредени по приоритет програми в една кандидатура към университета.",
  "Some universities charge an application fee inside DreamApply.": "Някои университети взимат такса за кандидатстване в DreamApply.",
  "Create an account on the university's site": "Създай профил на сайта на университета",
  "Each university has its own DreamApply address.": "Всеки университет има собствен адрес в DreamApply.",
  "Fill in the application": "Попълни заявлението",
  "Add education, programme choices and motivation.": "Добави образованието си, избраните програми и мотивацията.",
  "Upload documents": "Качи документите",
  "Upload transcripts, language certificate and other required files.": "Качи справките за оценките, езиковия сертификат и другите нужни файлове.",
  "Pay the fee and submit": "Плати таксата и подай",
  "Submit before the deadline; some programmes then invite you to an interview or test.":
    "Подай преди крайния срок; някои програми след това канят на интервю или тест.",
  "Confirm your place in DreamApply.": "Потвърди мястото си в DreamApply.",

  "University application portal": "Портал за кандидатстване на университета",
  "The university takes applications in its own online portal. Check the programme page for its exact steps.":
    "Университетът приема кандидатури в собствен онлайн портал. Провери точните стъпки на страницата на програмата.",
  "Some universities charge an application fee.": "Някои университети взимат такса за кандидатстване.",
  "Check requirements and documents": "Провери изискванията и документите",
  "Read the programme's admission page: entry qualification, language, documents and any test.":
    "Прочети страницата за прием на програмата: изисквания към дипломата, език, документи и евентуален тест.",
  "Complete and submit the application": "Попълни и подай кандидатурата",
  "Upload documents and submit before the deadline.": "Качи документите и подай преди крайния срок.",
  "Respond to the decision": "Отговори на решението",
  "Accept the offer, or complete any extra selection step.": "Приеми предложението или мини през допълнителната стъпка на подбор.",
  "Enrol by the deadline with your final diploma and pay any fees.": "Запиши се в срок с окончателната си диплома и плати таксите.",

  "Common App (United States)": "Common App (САЩ)",
  "Most US colleges accept the Common App: one main essay, an activities list, school reports and teacher recommendations, plus each college's supplemental questions.":
    "Повечето американски колежи приемат Common App: едно основно есе, списък с дейности, документи от училището и препоръки от учители, плюс допълнителните въпроси на всеки колеж.",
  "Up to 20 colleges in one Common App account.": "До 20 колежа в един профил в Common App.",
  "Each college sets its own application fee; fee waivers exist. Financial aid forms such as the CSS Profile may cost extra.":
    "Всеки колеж определя своя такса за кандидатстване; има и освобождаване от такса. Формулярите за финансова помощ, като CSS Profile, може да струват допълнително.",
  "Plan SAT/ACT and English tests": "Планирай SAT/ACT и теста по английски",
  "Check whether each college is test-optional or test-required, and whether it needs TOEFL, IELTS or Duolingo.":
    "Провери за всеки колеж дали тестовете са по избор или задължителни и дали иска TOEFL, IELTS или Duolingo.",
  "Create your Common App account": "Създай профил в Common App",
  "Add your colleges and invite your counselor and teachers.": "Добави колежите си и покани училищния си консултант и учителите.",
  "Write the main essay": "Напиши основното есе",
  "Choose one of the prompts; the essay has a 650-word limit.": "Избери една от темите; есето е до 650 думи.",
  "Fill in the activities list": "Попълни списъка с дейности",
  "Up to 10 activities with short descriptions.": "До 10 дейности с кратки описания.",
  "Request recommendations": "Поискай препоръки",
  "Ask your counselor and usually two teachers, giving them at least a month.":
    "Помоли училищния консултант и обикновено двама учители, като им дадеш поне месец.",
  "Write the supplemental essays": "Напиши допълнителните есета",
  "Each college's own questions, inside the Common App.": "Собствените въпроси на всеки колеж, в рамките на Common App.",
  "Submit financial aid forms": "Подай формулярите за финансова помощ",
  "International students usually file the CSS Profile or the college's own form, often by the same deadline.":
    "Чуждестранните студенти обикновено подават CSS Profile или формуляр на колежа, често в същия срок.",
  "Submit each college's application and send official test scores.": "Подай кандидатурата към всеки колеж и изпрати официалните резултати от тестовете.",
  "Decide and pay the deposit": "Реши и плати депозита",
  "Compare offers and aid, then confirm one college, typically by 1 May.": "Сравни предложенията и помощта, после потвърди един колеж, обикновено до 1 май.",
  "I-20 and student visa": "I-20 и студентска виза",
  "Receive your I-20, pay the SEVIS fee and book the F-1 visa interview.": "Получи I-20, плати таксата SEVIS и си запиши час за интервю за виза F-1.",

  "OUAC (Ontario, Canada)": "OUAC (Онтарио, Канада)",
  "Undergraduate applicants from outside Canada apply to Ontario universities with the OUAC 105 form, then complete each university's own portal.":
    "Кандидатите за бакалавър извън Канада кандидатстват в университетите в Онтарио с формуляр OUAC 105, а след това попълват портала на всеки университет.",
  "One OUAC application with several programme choices.":
    "Едно заявление в OUAC с няколко избрани програми.",
  "A base OUAC fee plus a fee for each additional choice.": "Основна такса към OUAC плюс такса за всеки допълнителен избор.",
  "Submit the OUAC 105 application": "Подай заявлението OUAC 105",
  "Choose your programmes and pay the OUAC fee.": "Избери програмите си и плати таксата към OUAC.",
  "Activate the university portal": "Активирай портала на университета",
  "Each university then sends access to its own portal, such as JOIN U of T.": "След това всеки университет ти дава достъп до своя портал, например JOIN U of T.",
  "Send transcripts and supplementary forms": "Изпрати справките и допълнителните формуляри",
  "Upload school transcripts, English proof and any supplementary application.":
    "Качи училищните справки, доказателство за английски и допълнителните формуляри.",
  "Accept your offer": "Приеми предложението си",
  "Accept the offer through OUAC by the reply date.": "Приеми предложението през OUAC до срока за отговор.",
  "Apply for a study permit": "Кандидатствай за разрешение за обучение",
  "Use your letter of acceptance to apply for a Canadian study permit early.":
    "С писмото за прием кандидатствай отрано за канадско разрешение за обучение (study permit).",

  "Direct international application": "Директно международно кандидатстване",
  "The university accepts international applications directly online. After an offer you confirm, pay a deposit and apply for a student visa.":
    "Университетът приема чуждестранни кандидатури директно онлайн. След предложението потвърждаваш, плащаш депозит и кандидатстваш за студентска виза.",
  "Check requirements": "Провери изискванията",
  "Check academic entry scores, English requirements and documents for international students.":
    "Провери изискванията за оценки, английски и документи за чуждестранни студенти.",
  "Upload transcripts, passport and English results.": "Качи справките за оценките, паспорта и резултатите по английски.",
  "Accept the offer and pay the deposit": "Приеми предложението и плати депозита",
  "Accepting confirms your enrolment, for example a Confirmation of Enrolment in Australia.":
    "С приемането записването ти се потвърждава, например с Confirmation of Enrolment в Австралия.",
  "Apply for the student visa": "Кандидатствай за студентска виза",
  "Apply for the student visa and the required health cover.": "Кандидатствай за студентска виза и нужната здравна застраховка.",
};

export default organise;
