import type { Messages } from "../translate";

// AI answers: automatic cautions, sources and reports (src/lib/agents, src/components/assistant.tsx).
const agents: Messages = {
  "Check this": "Провери това",
  "Correction: nobody can promise you a place or a scholarship. Read this as a preliminary comparison. The university decides.":
    "Поправка: никой не може да ти обещае място или стипендия. Приеми това като предварително сравнение. Решава университетът.",
  "Correction: we can't calculate your chance of getting in, so ignore any percentage given for it.":
    "Поправка: не можем да изчислим шанса ти за прием, затова не разчитай на посочен процент.",
  "Correction: the assistant can't send, save or submit anything for you. Nothing has changed unless you pressed a button and saw it confirmed.":
    "Поправка: асистентът не може да изпраща, запазва или подава нищо вместо теб. Нищо не е променено, освен ако не си натиснал(а) бутон и не си видял(а) потвърждение.",
  "We couldn't match this link to our sources. Go through the university's official site instead: {values}":
    "Не открихме този линк в източниците си. Вместо него мини през официалния сайт на университета: {values}",
  "We couldn't match this date to our sources. Check it on the official page before you rely on it: {values}":
    "Не открихме тази дата в източниците си. Провери я на официалната страница, преди да разчиташ на нея: {values}",
  "We couldn't match this amount to our sources. Treat it as a rough figure and check it: {values}":
    "Не открихме тази сума в източниците си. Приеми я като ориентировъчна и я провери: {values}",
  "If you feel unsafe or can't cope, talk to someone now: 116 111 (National Child Helpline, free, 24/7) or 112 in an emergency.":
    "Ако не си в безопасност или не се справяш, говори с някого сега: 116 111 (Национална телефонна линия за деца, безплатно, 24/7) или 112 при спешност.",
  "This answer was cut short. Ask me to continue.": "Този отговор прекъсна. Помоли ме да продължа.",
  "We read this page on {date}": "Прочетохме страницата на {date}",
  "Ask our team to check: {field}": "Помоли екипа ни да провери: {field}",
  "Not sent yet. Leave out your name, contact details and grades.": "Още не е изпратено. Не пиши име, контакти или оценки.",
  "Thank you, we've got your report": "Благодарим, получихме сигнала ти",
  "Your report didn't reach us. Your text is still here, so you can try again.": "Сигналът ти не стигна до нас. Текстът ти е още тук, така че можеш да опиташ отново.",
  "Send report": "Изпрати сигнала",
  "An entry requirement": "Изискване за прием",
  "A fee": "Такса",
  "A date or deadline": "Дата или краен срок",
  "The teaching language": "Езикът на обучение",
  "A link that doesn't work": "Линк, който не работи",
  "Something else": "Нещо друго",
};

export default agents;
