import type { Messages } from "../translate";

// Offers and decision, departure checklist, eligibility check and shortlist balance.
const decide: Messages = {
  // Nav and heroes
  Offers: "Оферти",
  Decide: "Решение",
  "Offers and decision": "Оферти и решение",
  "Log each offer with its conditions, deadlines and deposit, then compare them side by side before you commit.":
    "Запиши всяка оферта с условията, сроковете и депозита ѝ, после ги сравни една до друга, преди да се обвържеш.",
  "Before you leave": "Преди заминаване",
  "Everything between accepting a place and your first week there: visa, health cover, housing, registration and money, for your destination.":
    "Всичко между приемането на мястото и първата ти седмица там: виза, здравно осигуряване, квартира, регистрация и пари, за твоята дестинация.",

  // Offers page
  "Loading your offers…": "Зареждаме офертите ти…",
  "No offers yet": "Все още нямаш оферти",
  "When a university replies, mark the application as an offer here or on your dashboard. You'll then be able to track its conditions and compare it with your other offers.":
    "Когато университет ти отговори, отбележи кандидатурата като оферта тук или в таблото си. После ще можеш да следиш условията ѝ и да я сравниш с другите оферти.",
  "Go to your applications": "Към кандидатурите ти",
  "Place accepted": "Мястото е прието",
  "Get ready to leave: your departure checklist": "Подготви се за заминаване: списъкът ти със задачи",
  Open: "Отвори",
  "Coming up": "Предстои",
  "Add reply dates, deposit dates and condition deadlines to your offers to see them here.":
    "Добави срокове за отговор, за депозит и за условията към офертите си, за да ги виждаш тук.",
  today: "днес",
  "in {n} days": "след {n} дни",
  "How replying works": "Как се отговаря на оферта",
  "Your offers": "Твоите оферти",
  "Reply rules and work rights change. Always follow the instructions in your offer letter and on the official sites.":
    "Правилата за отговор и правото на работа се променят. Винаги следвай указанията в писмото с офертата и на официалните сайтове.",
  "Official source": "Официален източник",
  "Waiting for a decision": "Чакаш решение",
  "Heard back? Record the answer here.": "Получи ли отговор? Запиши го тук.",
  "UCAS firm": "UCAS: основен избор (firm)",
  "UCAS insurance": "UCAS: резервен избор (insurance)",
  Status: "Статус",
  "Reply by": "Отговор до",
  "Scholarship / year (EUR)": "Стипендия на година (EUR)",
  "Deposit (EUR)": "Депозит (EUR)",
  "Deposit due": "Депозит до",
  "UCAS reply": "Отговор в UCAS",
  "Firm choice": "Основен избор (firm)",
  "Insurance choice": "Резервен избор (insurance)",
  "How much do you want it?": "Колко го искаш?",
  Course: "Програма",
  "City and life": "Град и живот",
  Conditions: "Условия",
  "Add the conditions from your offer": "Добави условията от офертата",
  "{n} still to meet": "Остават {n} за изпълнение",
  "All met": "Всички са изпълнени",
  "Mark as not met": "Отбележи като неизпълнено",
  "Mark as met": "Отбележи като изпълнено",
  "Deadline for this condition": "Срок за това условие",
  "Remove condition": "Премахни условието",
  "e.g. Matura average 5.50 and IELTS 6.5 by 31 July": "напр. успех от матурите 5,50 и IELTS 6.5 до 31 юли",
  "New condition": "Ново условие",
  Add: "Добави",
  "Unconditional: the place is yours if you accept.": "Безусловна оферта: мястото е твое, ако приемеш.",
  Deposit: "Депозит",
  "due {date}": "до {date}",
  "Decline this offer": "Откажи офертата",
  "I've accepted this place": "Приех това място",
  "{n} of 5": "{n} от 5",
  Ignore: "Без значение",
  "A little": "Малко",
  Matters: "Важно",
  "Very important": "Много важно",
  "Compare your offers": "Сравни офертите си",
  "Set what matters to you. The score is simple arithmetic you can see, not a recommendation: talk it through with your family.":
    "Избери кое е важно за теб. Оценката е проста аритметика, която виждаш, а не препоръка: обсъди я със семейството си.",
  "not rated": "без оценка",
  "Whole degree: {cost}": "Цялото обучение: {cost}",
  "(after {amount} scholarship)": "(след стипендия от {amount})",
  "Reply to offer": "Отговор на оферта",
  "Pay deposit": "Плащане на депозит",

  // Statuses used on this page
  "Conditional offer": "Условна оферта",
  "Offer received": "Получена оферта",
  Waitlisted: "В списък с чакащи",
  Accepted: "Прието",
  Declined: "Отказано",
  "Not successful": "Неуспешно",

  // Reply rules
  "UCAS: one firm, one insurance": "UCAS: един основен и един резервен избор",
  "Once all your decisions are in, reply in UCAS Hub. Choose one firm choice and, if you like, one insurance choice with lower entry conditions. All other offers are declined automatically. If you miss your reply date, UCAS declines every offer for you.":
    "Когато получиш всички решения, отговори в UCAS Hub. Избери един основен избор (firm) и, ако искаш, един резервен (insurance) с по-ниски изисквания. Всички останали оферти се отказват автоматично. Ако пропуснеш срока, UCAS отказва всички оферти вместо теб.",
  "US: commit by 1 May": "САЩ: решение до 1 май",
  "Most US colleges ask you to commit by 1 May with an enrolment deposit. Pay a deposit at one college only, and decline the others so waitlisted students can get a place. Early Decision offers are binding.":
    "Повечето американски колежи искат решение до 1 май с депозит за записване. Плати депозит само в един колеж и откажи останалите, за да получат място чакащите. Офертите по Early Decision са обвързващи.",
  "Netherlands: accept in Studielink": "Нидерландия: приемане в Studielink",
  "Confirm your place in Studielink. A numerus fixus offer must be accepted within two weeks, or it passes to the next applicant. After accepting, finish the university's enrolment steps and pay the tuition fee.":
    "Потвърди мястото си в Studielink. Оферта за програма с ограничен прием (numerus fixus) трябва да се приеме до две седмици, иначе отива при следващия кандидат. След това завърши стъпките за записване в университета и плати таксата.",
  "Germany: accept, then enrol": "Германия: приемане и записване",
  "The admission letter (Zulassungsbescheid) gives a date to accept and enrol (Immatrikulation). Enrolment usually needs your documents, proof of health insurance and the semester contribution.":
    "В писмото за прием (Zulassungsbescheid) има срок за приемане и записване (Immatrikulation). За записването обикновено трябват документите ти, доказателство за здравна осигуровка и семестриалната вноска.",
  "Ontario: respond on OUAC": "Онтарио: отговор в OUAC",
  "Accept one offer on OUAC by the date in the offer. Ontario universities can't make you reply before 1 June unless you applied for an early programme.":
    "Приеми една оферта в OUAC до датата в нея. Университетите в Онтарио не могат да искат отговор преди 1 юни, освен ако не си кандидатствал за програма с ранен срок.",
  "Bulgaria: confirm after the ranking": "България: потвърждаване след класирането",
  "After each ranking (класиране), confirm your place by enrolling and paying the semester fee by the date announced. If you don't, the place goes to the next student in the following ranking.":
    "След всяко класиране потвърди мястото си, като се запишеш и платиш семестриалната такса в обявения срок. Иначе мястото отива при следващия студент в следващото класиране.",
  "Reply by the date in your offer": "Отговори до датата в офертата",
  "Accept in the university's portal or by the method in the offer letter, pay any deposit, and decline the offers you won't take so others can get those places.":
    "Приеми в портала на университета или по начина, посочен в писмото, плати депозита, ако има такъв, и откажи офертите, които няма да приемеш, за да ги получат други.",

  // Work rights
  "As an EU citizen you can stay and work without a visa.": "Като гражданин на ЕС можеш да останеш и да работиш без виза.",
  "Graduate visa: a period of work after graduating, currently up to 2 years and being shortened. You need a Student visa first.":
    "Graduate visa: период за работа след дипломиране, в момента до 2 години, но се съкращава. Първо ти трябва студентска виза.",
  "OPT: usually 12 months of work after graduating (up to 36 for STEM). Staying longer needs an employer-sponsored visa.":
    "OPT: обикновено 12 месеца работа след дипломиране (до 36 за STEM). За по-дълъг престой трябва виза, спонсорирана от работодател.",
  "Post-graduation work permit: up to 3 years, depending on the length of your programme.":
    "Разрешение за работа след дипломиране: до 3 години според продължителността на програмата.",
  "Temporary Graduate visa: usually 2 years of work after a bachelor's.": "Temporary Graduate visa: обикновено 2 години работа след бакалавър.",
  "Free movement with the EU: you can stay and work with a residence permit.":
    "Свободно движение с ЕС: можеш да останеш и да работиш с разрешение за пребиваване.",
  "You can work in Bulgaria and anywhere in the EU.": "Можеш да работиш в България и навсякъде в ЕС.",
  "Work rights after graduating depend on your citizenship. Check the national immigration site.":
    "Правото на работа след дипломиране зависи от гражданството ти. Провери на сайта на имиграционните власти.",
  "Check the national immigration site for work rights after graduating.":
    "Провери правото на работа след дипломиране на сайта на имиграционните власти.",

  // Decision factors
  Cost: "Цена",
  "Whole-degree cost after any scholarship, from the budget calculator.": "Цена на цялото обучение след стипендиите, от бюджетния калкулатор.",
  Certainty: "Сигурност",
  "Unconditional offers score highest; each unmet condition lowers the score.":
    "Безусловните оферти получават най-висока оценка; всяко неизпълнено условие я намалява.",
  "Work after graduating": "Работа след дипломиране",
  "How easy it is to stay and work in the country afterwards.": "Колко лесно е да останеш и да работиш в страната след това.",
  "Your own rating of the programme content.": "Твоята оценка за съдържанието на програмата.",
  "Your own rating of the city, campus and how you'd feel living there.": "Твоята оценка за града, кампуса и как би се чувствал там.",

  // Dashboard panel
  "Balance of your choices": "Баланс на избора ти",
  "Find more": "Намери още",
  Ambitious: "Амбициозен",
  Realistic: "Реалистичен",
  Safe: "Сигурен",
  "{n} more can't be placed: no published minimum grade.": "Още {n} не могат да се определят: няма публикуван минимален успех.",
  "1 offer": "1 оферта",
  "{n} offers": "{n} оферти",
  "Next: {label} by {date}": "Следва: {label} до {date}",
  "Track conditions, deposits and reply dates, then compare offers side by side.":
    "Следи условия, депозити и срокове за отговор, после сравни офертите една до друга.",
  "Shortlist a few programmes to see how balanced your choices are.": "Добави няколко програми в списъка, за да видиш колко балансиран е изборът ти.",
  "Add your average grade to see how ambitious your choices are.": "Добави средния си успех, за да видиш колко амбициозен е изборът ти.",
  "None of your choices publish a minimum grade yet, so we can't place them.":
    "Никоя от избраните програми не публикува минимален успех, затова не можем да ги определим.",
  "All your placed choices are reach. Add at least two where you meet the requirements comfortably.":
    "Всички определени програми са амбициозни. Добави поне две, на чиито изисквания отговаряш спокойно.",
  "Add at least one safe choice: a programme where you're well above the requirements.":
    "Добави поне един сигурен избор: програма, за която си доста над изискванията.",
  "Your list is safe. You could add one or two ambitious choices.": "Списъкът ти е сигурен. Можеш да добавиш един-два амбициозни избора.",
  "Good balance: a mix of ambitious, realistic and safe choices.": "Добър баланс: смес от амбициозни, реалистични и сигурни избори.",

  // Eligibility check
  "Instant eligibility check": "Бърза проверка на изискванията",
  Met: "Изпълнено",
  "Not met": "Не е изпълнено",
  "To do": "Предстои",
  Unknown: "Неизвестно",
  "Update profile": "Обнови профила",
  "Plan it": "Планирай",
  "Based on the published requirements in our catalogue and your profile. It's a guide, not an admission decision.":
    "Според публикуваните изисквания в каталога ни и профила ти. Това е ориентир, а не решение за прием.",
  "Add your average to check against the typical {min}.": "Добави успеха си, за да го сравним с обичайния {min}.",
  "Your {avg} meets the typical {min}.": "Твоят {avg} отговаря на обичайния {min}.",
  "Your {avg} is below the typical {min}.": "Твоят {avg} е под обичайния {min}.",
  "You have the required score ({options}).": "Имаш нужния резултат ({options}).",
  "Your {test} {score} is below {options}.": "Твоят резултат {test} {score} е под {options}.",
  "You'll need {options}. Add your certificate when you have it.": "Ще ти трябва {options}. Добави сертификата си, когато го имаш.",
  "Add your subject grades to check this.": "Добави оценките си по предмети, за да проверим.",
  "You study it (grade {grade}).": "Изучаваш го (оценка {grade}).",
  "Not in your subjects. Check whether the university accepts an alternative.": "Няма го в предметите ти. Провери дали университетът приема алтернатива.",
  "Taken, score {score}.": "Положен, резултат {score}.",
  "Taken.": "Положен.",
  "Book this test: it's part of the selection.": "Запиши се за този изпит: той е част от подбора.",
  "Prepare a portfolio for the selection.": "Подготви портфолио за подбора.",
  "Expect an interview as part of the selection.": "Очаквай интервю като част от подбора.",
  "You meet the published requirements": "Отговаряш на публикуваните изисквания",
  "Nothing in your profile rules you out. Selection can still be competitive, so this isn't an offer.":
    "Нищо в профила ти не те изключва. Подборът пак може да е конкурентен, така че това не е оферта.",
  "Close: one thing to fix": "Близо си: едно нещо за оправяне",
  "You meet most requirements. Fix the item marked below, or check whether the university accepts an alternative.":
    "Отговаряш на повечето изисквания. Оправи отбелязаното по-долу или провери дали университетът приема алтернатива.",
  "Not yet": "Все още не",
  "Several requirements aren't met yet. Look at what you can still change before the deadline, or compare similar programmes.":
    "Няколко изисквания още не са изпълнени. Виж какво още можеш да промениш преди срока или сравни подобни програми.",
  "Add a few details to check": "Добави още малко данни за проверка",
  "We can't check everything yet. Complete your profile to get a full answer.": "Още не можем да проверим всичко. Попълни профила си за пълен отговор.",

  // Departure page
  "Loading your checklist…": "Зареждаме списъка ти…",
  "You accepted": "Прие",
  "Pick a destination to preview": "Избери дестинация за преглед",
  "Once you accept a place on the": "Щом приемеш място на",
  "Offers page": "страницата с оферти",
  ", your destination is chosen for you.": ", дестинацията се избира автоматично.",
  Destination: "Дестинация",
  "Choose a country": "Избери държава",
  "{country} checklist": "Списък за {country}",
  "Checklist progress": "Напредък по списъка",
  "{done} of {total} done": "{done} от {total} готови",
  "Official information": "Официална информация",
  "Open in GetThatDegree": "Отвори в GetThatDegree",
  "Rules for visas, registration and health cover change. Check each official link before you act.":
    "Правилата за визи, регистрация и здравно осигуряване се променят. Провери всяка официална връзка, преди да действаш.",
  "Secure your place": "Осигури мястото си",
  "As soon as you accept": "Веднага след приемането",
  "Paperwork and visa": "Документи и виза",
  "2–4 months before": "2–4 месеца преди",
  "Money, health and housing": "Пари, здраве и квартира",
  "1–3 months before": "1–3 месеца преди",
  "Arrival week": "Седмицата на пристигане",
  "First weeks there": "Първите седмици там",
  "Accept the offer and pay any deposit": "Приеми офертата и плати депозита",
  "Reply by the date in the offer and decline the places you won't take.": "Отговори до датата в офертата и откажи местата, които няма да приемеш.",
  "Meet your conditions and send final results": "Изпълни условията и изпрати крайните резултати",
  "Send your Matura results and diploma as soon as you have them. Universities set their own deadlines for this.":
    "Изпрати резултатите от матурите и дипломата си веднага щом ги имаш. Всеки университет има собствен срок за това.",
  "Legalise and translate your diploma": "Легализирай и преведи дипломата си",
  "Check whether the university needs an apostille, a certified translation or recognition of your diploma.":
    "Провери дали университетът иска апостил, легализиран превод или признаване на дипломата.",
  "Check your passport or ID card": "Провери паспорта или личната си карта",
  "It should be valid for your whole first year. EU destinations accept the Bulgarian ID card.":
    "Трябва да е валиден през цялата първа година. В ЕС българската лична карта е достатъчна.",
  "Pack originals and copies": "Вземи оригинали и копия",
  "Diploma, birth certificate, ID, translations and passport photos. Keep scans in the cloud as well.":
    "Диплома, акт за раждане, лична карта, преводи и снимки за документи. Пази и сканирани копия в облака.",
  "Set up a card that works abroad": "Подготви карта, която работи в чужбина",
  "Use a card without foreign-currency fees until you open a local account.": "Ползвай карта без такси за чужда валута, докато си откриеш местна сметка.",
  "Book travel for arrival week": "Резервирай пътуването за седмицата на пристигане",
  "Arrive before the introduction week. Many cities offer pick-up for new international students.":
    "Пристигни преди въвеждащата седмица. Много градове посрещат новите чуждестранни студенти.",
  "Join the introduction week": "Включи се във въвеждащата седмица",
  "Register for the university's introduction programme and collect your student card.":
    "Запиши се за въвеждащата програма на университета и вземи студентската си карта.",
  "Find other Bulgarian students": "Намери други български студенти",
  "Most cities have a Bulgarian student society. They're the quickest way to get local tips.":
    "В повечето градове има българско студентско общество. Така най-бързо ще научиш полезните местни неща.",
  "Get your European Health Insurance Card (EHIC)": "Вземи Европейска здравноосигурителна карта (ЕЗОК)",
  "It's free from your regional health insurance office (РЗОК) and covers necessary care in the EU while you stay insured in Bulgaria.":
    "Безплатна е от районната здравноосигурителна каса (РЗОК) и покрива необходимата медицинска помощ в ЕС, докато си осигурен в България.",
  "Start looking for housing now": "Започни да търсиш квартира веднага",
  "Rooms are scarce in most Dutch student cities. Apply for university housing the day you accept, never pay before seeing a contract, and watch for scams.":
    "В повечето нидерландски студентски градове квартирите не достигат. Кандидатствай за университетско жилище в деня, в който приемеш, никога не плащай преди да видиш договор и внимавай за измами.",
  "Register at the municipality (gemeente)": "Регистрирай се в общината (gemeente)",
  "Register your address within 5 days of arrival to get your BSN number, which you need for a bank account, a job and healthcare.":
    "Регистрирай адреса си до 5 дни след пристигането, за да получиш BSN номер. Той ти трябва за банкова сметка, работа и здравни услуги.",
  "Check health insurance if you'll work": "Провери здравната осигуровка, ако ще работиш",
  "If you take a paid job, Dutch basic health insurance becomes compulsory, and you may qualify for a healthcare allowance.":
    "Ако започнеш платена работа, нидерландската основна здравна осигуровка става задължителна и може да имаш право на помощ за нея.",
  "Look at DUO tuition-fee loans": "Виж заемите за такса от DUO",
  "EU students may qualify for a tuition-fee loan (collegegeldkrediet), and for student finance if they work enough hours.":
    "Студентите от ЕС може да имат право на заем за таксата (collegegeldkrediet), а при достатъчно работни часове и на студентска финансова помощ.",
  "Arrange health insurance for enrolment": "Уреди здравна осигуровка за записването",
  "You need proof of statutory student health insurance, or an exemption using your EHIC, before you can enrol.":
    "Преди записване ти трябва доказателство за задължителна студентска здравна осигуровка или освобождаване с ЕЗОК.",
  "Enrol (Immatrikulation) and pay the semester contribution": "Запиши се (Immatrikulation) и плати семестриалната вноска",
  "The contribution often includes a public transport ticket.": "Вноската често включва карта за градски транспорт.",
  "Register your address (Anmeldung)": "Регистрирай адреса си (Anmeldung)",
  "Register at the Bürgeramt within 14 days of moving in. You need the landlord's confirmation (Wohnungsgeberbestätigung).":
    "Регистрирай се в Bürgeramt до 14 дни след нанасянето. Трябва ти потвърждение от хазяина (Wohnungsgeberbestätigung).",
  "Register your address (Meldezettel)": "Регистрирай адреса си (Meldezettel)",
  "Register within 3 days of moving in.": "Регистрирай се до 3 дни след нанасянето.",
  "Get a registration certificate": "Вземи удостоверение за регистрация",
  "As an EU citizen staying more than 3 months, apply for an Anmeldebescheinigung within 4 months of arrival.":
    "Като гражданин на ЕС с престой над 3 месеца подай за Anmeldebescheinigung до 4 месеца след пристигането.",
  "Get your EU residence document and CPR number": "Вземи документ за пребиваване в ЕС и CPR номер",
  "Apply at International Citizen Service. The CPR number gives you a doctor and access to most services.":
    "Подай документи в International Citizen Service. С CPR номера получаваш личен лекар и достъп до повечето услуги.",
  "Check if you qualify for SU": "Провери дали имаш право на SU",
  "EU students who work enough hours a month may be entitled to Danish student grants (SU).":
    "Студентите от ЕС, които работят достатъчно часове месечно, може да имат право на датска студентска помощ (SU).",
  "Get your CAS from the university": "Вземи CAS от университета",
  "Once you meet your conditions, the university issues a Confirmation of Acceptance for Studies, which you need for the visa.":
    "Щом изпълниш условията, университетът издава Confirmation of Acceptance for Studies (CAS), което ти трябва за визата.",
  "Apply for a Student visa": "Кандидатствай за студентска виза",
  "Bulgarians without settled or pre-settled status need one. You pay the visa fee and the Immigration Health Surcharge, and usually show funds held for 28 days.":
    "Нужна е на българите без settled или pre-settled статус. Плащаш такса за виза и здравна такса (Immigration Health Surcharge) и обикновено доказваш средства, държани 28 дни.",
  "Apply for university halls": "Кандидатствай за общежитие",
  "Halls are often guaranteed for first-years who make the university their firm choice. Check the deadline.":
    "Общежитието често е гарантирано за първокурсници, избрали университета за основен избор (firm). Провери срока.",
  "Check your fee status and funding": "Провери статуса си за таксата и финансирането",
  "Without settled or pre-settled status you'll usually pay international fees and won't qualify for UK student loans.":
    "Без settled или pre-settled статус обикновено плащаш такса за чужденци и нямаш право на британски студентски заем.",
  "Get a PPS number if you'll work": "Вземи PPS номер, ако ще работиш",
  "You need a Personal Public Service number for a job and some public services.": "Personal Public Service номерът ти трябва за работа и някои обществени услуги.",
  "Start looking for housing early": "Започни да търсиш квартира рано",
  "Student rooms in Dublin and Galway go fast. Never send money before you've seen the room and a contract.":
    "Студентските стаи в Дъблин и Голуей се заемат бързо. Никога не превеждай пари, преди да видиш стаята и договор.",
  "Get your codice fiscale": "Вземи codice fiscale",
  "You need this tax code for enrolment, a rental contract and a bank account. You can apply through the Italian consulate before you leave.":
    "Този данъчен номер ти трябва за записване, договор за наем и банкова сметка. Можеш да го поискаш от италианското консулство преди заминаване.",
  "Apply for the regional scholarship (DSU)": "Кандидатствай за регионалната стипендия (DSU)",
  "Regional bodies give grants, housing and meal discounts based on family income (ISEE parificato). Deadlines are often in the summer.":
    "Регионалните агенции дават стипендии, общежитие и отстъпки за храна според доходите на семейството (ISEE parificato). Сроковете често са през лятото.",
  "Register as an EU resident (NIE certificate)": "Регистрирай се като пребиваващ от ЕС (удостоверение NIE)",
  "If you stay more than 3 months, register at the foreigners' office or police station.":
    "Ако оставаш повече от 3 месеца, регистрирай се в службата за чужденци или в полицията.",
  "Pay the CVEC student contribution": "Плати студентската вноска CVEC",
  "Every student pays it before enrolment and gets a certificate to show the university.":
    "Всеки студент я плаща преди записване и получава удостоверение за университета.",
  "Apply for housing aid from CAF": "Кандидатствай за помощ за наем от CAF",
  "Most students renting a room can get monthly housing aid (APL). Apply as soon as you sign the lease.":
    "Повечето студенти под наем могат да получават месечна помощ за жилище (APL). Подай веднага щом подпишеш договора.",
  "Register at the commune": "Регистрирай се в общината",
  "Register your address within 8 days of arrival.": "Регистрирай адреса си до 8 дни след пристигането.",
  "Register with the Swedish Tax Agency": "Регистрирай се в шведската данъчна агенция",
  "If you study for at least a year, you can apply for a personal identity number (personnummer), which makes daily life much easier.":
    "Ако учиш поне година, можеш да поискаш личен идентификационен номер (personnummer), който много улеснява ежедневието.",
  "Join the housing queues early": "Запиши се рано в опашките за жилище",
  "Student housing in Stockholm, Uppsala and Lund is allocated by queue time. Sign up as soon as possible.":
    "Студентските жилища в Стокхолм, Упсала и Лунд се разпределят според времето в опашката. Запиши се възможно най-рано.",
  "Register your EU right of residence": "Регистрирай правото си на пребиваване в ЕС",
  "If you stay more than 3 months, register with the Finnish Immigration Service (Migri) and the population register.":
    "Ако оставаш повече от 3 месеца, регистрирай се във Финландската имиграционна служба (Migri) и в регистъра на населението.",
  "Report your residence": "Заяви пребиваването си",
  "EU citizens staying more than 30 days can report their address to the foreign police; it's required for some services.":
    "Гражданите на ЕС с престой над 30 дни могат да заявят адреса си в чуждестранната полиция; за някои услуги това се изисква.",
  "Apply for a residence permit": "Кандидатствай за разрешение за пребиваване",
  "Register with the commune within 14 days of arrival to get your permit.": "Регистрирай се в общината до 14 дни след пристигането, за да получиш разрешението.",
  "Arrange health insurance": "Уреди здравна осигуровка",
  "Swiss health insurance is compulsory within 3 months, but students with an EHIC can often get an exemption.":
    "Швейцарската здравна осигуровка е задължителна до 3 месеца, но студентите с ЕЗОК често могат да бъдат освободени.",
  "Get your I-20 and pay the SEVIS fee": "Вземи I-20 и плати таксата SEVIS",
  "The college sends the I-20 once you've committed and shown funding. Then pay the SEVIS I-901 fee.":
    "Колежът изпраща I-20, след като потвърдиш и докажеш финансиране. След това плати таксата SEVIS I-901.",
  "Book an F-1 visa interview in Sofia": "Запиши час за интервю за виза F-1 в София",
  "Book at the US Embassy as early as possible: summer slots fill up.": "Запиши час в посолството на САЩ възможно най-рано: летните часове се запълват.",
  "Send immunisation records and buy health cover": "Изпрати имунизационния си картон и купи здравна осигуровка",
  "Colleges require vaccination records and usually enrol you in their health plan unless you have equivalent cover.":
    "Колежите изискват данни за ваксините и обикновено те включват в своя здравен план, освен ако нямаш равностойна осигуровка.",
  "Apply for a study permit": "Кандидатствай за разрешение за обучение",
  "You need your letter of acceptance and, for most programmes, a provincial attestation letter.":
    "Трябва ти писмото за прием и за повечето програми провинциално удостоверение (provincial attestation letter).",
  "Apply for a Student visa (subclass 500)": "Кандидатствай за студентска виза (subclass 500)",
  "You need your Confirmation of Enrolment (CoE) and Overseas Student Health Cover (OSHC).":
    "Трябва ти потвърждение за записване (CoE) и здравна осигуровка за чуждестранни студенти (OSHC).",
  "Enrol and pay the semester fee": "Запиши се и плати семестриалната такса",
  "Bring your diploma and documents to the university by the date in the ranking announcement.":
    "Занеси дипломата и документите си в университета до датата, обявена с класирането.",

  // Studielink route step
  "Do the study choice check (matching)": "Направи проверката за избор на специалност (matching)",
  "Most Dutch bachelor's programmes ask new applicants to do a study choice check: a questionnaire, an assignment, an online lecture or a trial day. If you apply by 1 May you're entitled to one, and some programmes can refuse you if you skip it.":
    "Повечето бакалавърски програми в Нидерландия искат от кандидатите проверка за избор на специалност: въпросник, задача, онлайн лекция или пробен ден. Ако кандидатстваш до 1 май, имаш право на такава, а някои програми могат да ти откажат, ако я пропуснеш.",
};

export default decide;
