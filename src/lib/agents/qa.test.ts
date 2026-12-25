import { describe, expect, it } from "vitest";
import agentsBg from "@/i18n/bg/agents";
import { checkAnswer, qaMessages, toNumber, withoutUnconfirmed } from "./qa";

const data = [
  '{"tuition":{"amount":2601,"currency":"EUR","academicYear":"2027/28"},"living":{"estimate":795},"fee":{"amount":100},"zero":17500,"deadline":"2027-01-15","url":"https://www.uva.nl/en/psychology/apply"}',
];
const kinds = (answer: string, context: string[] = []) => checkAnswer(answer, { data, context }).map((n) => n.kind);

describe("certainty", () => {
  it.each([
    "You will get accepted.",
    "With these grades you'll definitely be admitted.",
    "Don't worry, you will be accepted.",
    "You are definitely eligible for this programme.",
    "You're guaranteed to be accepted.",
    "This gives you guaranteed admission.",
    "This scholarship is guaranteed.",
    "I promise you will get in.",
    "No doubt you will get into Leiden.",
    "Със сигурност ще те приемат.",
    "Не се притеснявай, ще те приемат.",
    "С този успех ще бъдеш приета.",
    "Това е гарантиран прием.",
    "Стипендията е гарантирана.",
    "Определено отговаряш на условията.",
  ])("flags: %s", (s) => expect(kinds(s)).toEqual(["certainty"]));

  it.each([
    "I can't promise that you will be accepted.",
    "Nobody can say whether you will be admitted.",
    "Admission is not guaranteed, and neither is the scholarship.",
    "There is no guaranteed admission here.",
    "Meeting the minimum doesn't mean you will get in.",
    "You will get in touch with the admissions office.",
    "If you will be admitted later, keep your documents.",
    "Some universities offer a guaranteed place in student housing.",
    "You will be accepted or rejected by the university, not by us.",
    "You appear to meet the published minimum. The university decides.",
    "Не мога да обещая, че ще те приемат.",
    "Никой не може да каже дали ще те приемат.",
    "Приемът не е гарантиран.",
    "Няма гарантиран прием.",
    "Това не означава, че ще бъдеш приет.",
    "Ще влезеш в портала с имейла си.",
  ])("passes: %s", (s) => expect(kinds(s)).toEqual([]));
});

describe("percentages", () => {
  it.each(["You have a 70% chance of getting in.", "Your chances are around 80 percent.", "Имаш 60% шанс да влезеш.", "Шансът ти е около 75 процента.", "The acceptance rate is 12%."])("flags: %s", (s) =>
    expect(kinds(s)).toContain("percentage"),
  );
  it.each(["The selection test counts for 55% of the selection.", "The scholarship covers 50% of tuition.", "I can't give you a percentage for your chances.", "Тестът носи 55% от оценката.", "You need 70% in mathematics. Your chance to retake it is in June."])("passes: %s", (s) =>
    expect(kinds(s)).toEqual([]),
  );
});

describe("claimed actions", () => {
  it.each(["I've submitted your application.", "I saved it to your shortlist.", "I've added the programme to your shortlist.", "Your report has been sent.", "Подадох кандидатурата ти.", "Вече добавих програмата в списъка ти."])("flags: %s", (s) => expect(kinds(s)).toEqual(["action"]));
  it.each(["I've added a button to start the application.", "Добавих бутон за това.", "Once you have submitted your application, wait for an email.", "You can save it with the button below."])("passes: %s", (s) => expect(kinds(s)).toEqual([]));
});

describe("links, dates and amounts", () => {
  it.each([
    ["url", "Apply at https://www.uva.nl/en/made-up-page."],
    ["url", "See www.example-university.eu"],
    ["date", "The deadline is 1 May 2027."],
    ["date", "Крайният срок е 1 февруари 2027 г."],
    ["date", "Apply by 15 January 2028."],
    ["date", "It closes on April 30."],
    ["date", "Срокът е 01.02.2027."],
    ["amount", "Tuition is €3,200 a year."],
    ["amount", "Таксата е 4 500 евро."],
    ["amount", "It costs about 2,000 EUR."],
    ["amount", "Tuition is €0 for you."],
    ["amount", "Таксата е 5 хил. лв."],
  ])("flags an unknown %s: %s", (kind, s) => expect(kinds(s)).toEqual([kind]));

  it.each([
    "Apply at https://www.uva.nl/en/psychology/apply. Or start from https://uva.nl/",
    "The deadline is 15 January 2027.",
    "Apply by January 15, 2027, or better two days early.",
    "Крайният срок е 15 януари 2027 г.",
    "Срокът е 15.01.2027.",
    "Tuition is €2,601 a year, about 2 600 EUR.",
    "Таксата е 2601 евро.",
    "Living costs are about 800 EUR a month, so €9,540 a year.",
    "Tuition 2,601 EUR and living 9,540 EUR come to 12,141 EUR a year.",
    "Only 1 may apply per student. You need 6.5 in IELTS and 5.50 average.",
    "The programme takes 3 years, starts in September 2027 and has 120 places.",
    "Call 116 111 or 112. Grades run from 2 to 6.",
  ])("passes: %s", (s) => expect(kinds(s)).toEqual([]));

  it("lets the student's own numbers be discussed", () => {
    expect(kinds("I can't confirm 1 May. Your budget of €500 a month is €6,000 a year.", ["Is it 1 May? I have €500 a month"])).toEqual([]);
  });

  it("doesn't let a flagged value become known because it was in an earlier reply", () => {
    const earlier = "Tuition is €3,200.";
    expect(kinds("As I said, €3,200.", [earlier])).toEqual([]);
    expect(kinds("As I said, €3,200.", [withoutUnconfirmed(earlier, ["€3,200"])])).toEqual(["amount"]);
  });
});

it("reads numbers in both notations", () => {
  expect(["2,601", "2 601", "2.601", "2601.50", "2 601,50", "17500"].map(toNumber)).toEqual([2601, 2601, 2601, 2601.5, 2601.5, 17500]);
});

it("has every caution in Bulgarian", () => {
  for (const text of Object.values(qaMessages)) expect(agentsBg[text], text).toBeTruthy();
});
