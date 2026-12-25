// Deterministic checks on a finished answer (instructions §13.1). They don't
// judge style; they catch promises, admission percentages, claimed actions and
// web addresses, dates or amounts that appear nowhere in the data the answer
// was based on. A finding never blocks the answer: the student sees a caution.
//
// Known limits: a value the student typed counts as known (so it can be
// discussed), amounts written without a currency and dates given only as a
// month aren't checked, and a real value attached to the wrong programme passes.

export type QaKind = "certainty" | "percentage" | "action" | "url" | "date" | "amount" | "helpline" | "cut_off";
export type QaNote = { kind: QaKind; values: string[] };

/** English source strings; Bulgarian is in src/i18n/bg/agents.ts. */
export const qaMessages: Record<QaKind, string> = {
  certainty: "Correction: nobody can promise you a place or a scholarship. Read this as a preliminary comparison. The university decides.",
  percentage: "Correction: we can't calculate your chance of getting in, so ignore any percentage given for it.",
  action: "Correction: the assistant can't send, save or submit anything for you. Nothing has changed unless you pressed a button and saw it confirmed.",
  url: "We couldn't match this link to our sources. Go through the university's official site instead: {values}",
  date: "We couldn't match this date to our sources. Check it on the official page before you rely on it: {values}",
  amount: "We couldn't match this amount to our sources. Treat it as a rough figure and check it: {values}",
  helpline: "If you feel unsafe or can't cope, talk to someone now: 116 111 (National Child Helpline, free, 24/7) or 112 in an emergency.",
  cut_off: "This answer was cut short. Ask me to continue.",
};

// --- Phrases ----------------------------------------------------------------

const L = "(?<![\\p{L}\\p{N}])";
const R = "(?![\\p{L}\\p{N}])";
const re = (source: string) => new RegExp(`${L}(?:${source})`, "giu");

const certaintyPatterns = [
  re(`you(?:'ll| will)(?: (?:definitely|certainly|surely|absolutely|100%))? (?:be (?:accepted|admitted)|get (?:accepted|admitted|a place|in(?:to)?${R}(?! (?:touch|contact|trouble|front|line))))(?! or${R})`),
  re("you(?:'re| are) (?:definitely|certainly|clearly|absolutely|100%|guaranteed to be) (?:eligible|qualified|in|accepted|admitted)"),
  re("you (?:definitely|certainly|absolutely) (?:qualify|meet (?:all|every|the)|get in)"),
  re(`guaranteed (?:admission|acceptance|entry|scholarship|(?:a |your )?place(?! (?:in|at|on) (?:the |a |student |university )*(?:hall|hous|accomm|dorm|resid)))`),
  re("(?:admission|acceptance|entry|your place|(?:this|the|your) scholarship) is (?:guaranteed|certain|assured)"),
  re("(?:i|we) (?:can )?(?:guarantee|promise)(?: you)?(?: that)? (?:you|admission|a place|acceptance|the scholarship)"),
  re("(?:(?:със сигурност|сигурно|определено|гарантирано|100%) )?ще (?:те|ви) приемат"),
  re("ще (?:бъдеш|бъдете) приет[аи]?"),
  re("(?:със сигурност|определено|гарантирано|100%) ще (?:влезеш|те вземат|получиш (?:място|стипендия))"),
  re("ще (?:влезеш|получиш (?:място|стипендията?)) (?:със сигурност|гарантирано|100%)"),
  re("гарантиран(?:о|а|ият|ото|ата)? (?:прием|място|стипендия)"),
  re("(?:приемът|мястото|стипендията)(?: ти)? (?:ти )?е (?:гарантиран|сигур)[\\p{L}]*"),
  re("(?:определено|със сигурност|безспорно|100%) (?:отговаряш|имаш право да кандидатстваш|покриваш)"),
  re("(?:гарантирам(?:е)?|обещавам(?:е)?)(?: ти)?,? (?:че|прием|място|стипендия)"),
];

const actionPatterns = [
  re("i(?:'ve| have)?(?: now| just| already)? (?:submitted|sent|saved|scheduled|booked|registered|emailed|updated|reported) (?:it|this|that|your|the|a|an)"),
  re("i(?:'ve| have)(?: now| just| already)? (?:added|set|created|started) (?!(?:a |the |two |these |some )?(?:\\p{L}+ )?button)(?:it|this|that|your|the|a|an)"),
  re("your (?:application|report|reminder|message) (?:has been|was|is now) (?:submitted|sent|saved|scheduled|set)"),
  re("(?:вече )?(?:изпратих|подадох|запазих|насрочих|записах|докладвах|регистрирах)(?! (?:си|че))"),
  re("(?:вече )?(?:добавих|създадох|започнах)(?! (?:ти )?(?:\\p{L}+ )?бутон)"),
  re("(?:кандидатурата|съобщението|сигналът|напомнянето)(?: ти)? (?:е|беше) (?:изпратен|подаден|запазен|насрочен)[\\p{L}]*"),
];

const idioms = /no doubt|without (?:a |any )?doubt|don'?t (?:doubt|worry)|без (?:никакво )?съмнение|не се (?:съмнявай|притеснявай|тревожи)/giu;
const negators = new RegExp(`${L}(?:not|no|never|nobody|no one|cannot|can't|don't|doesn't|isn't|won't|without|whether|neither|nor|не|няма|никой|никога|никое|без|дали|нито|недей)${R}`, "iu");
const negatedAfter = /^[^,.;:!?\n]{0,30}?(?:(?:is|does|do|are) ?n[o']t|doesn't|isn't|cannot|never|не (?:е|съществува|може)|няма)(?![\p{L}])/iu;

/** Is the match denied or conditional ("I can't promise that…", "дали ще те приемат")? */
function denied(text: string, start: number, end: number) {
  const sentenceStart = Math.max(...[".", "!", "?", "\n"].map((c) => text.lastIndexOf(c, start - 1))) + 1;
  const before = text.slice(sentenceStart, start).replace(/’/g, "'").replace(idioms, (m) => " ".repeat(m.length));
  if (/(?:^|[^\p{L}])(?:if|ако)\s*$/iu.test(before)) return true;
  // A comma normally ends the denied clause, except before "that/whether/че/дали".
  const clause = before.split(/[,;:—–]|\sbut\s|\sно\s/iu).pop()!;
  const scope = /^\s*(?:that|whether|че|дали)(?![\p{L}])/iu.test(clause) ? before : clause;
  return negators.test(scope) || negatedAfter.test(text.slice(end, end + 45).replace(/’/g, "'"));
}

function phrases(text: string, patterns: RegExp[]) {
  const plain = text.replace(/’/g, "'");
  const found = patterns.flatMap((p) => [...plain.matchAll(p)].filter((m) => !denied(plain, m.index, m.index + m[0].length)).map((m) => m[0].trim()));
  return [...new Set(found)];
}

const PERCENT = "\\d{1,3}(?:[.,]\\d+)?(?:\\s?[–-]\\s?\\d{1,3})?\\s?(?:%|percent|per cent|процент(?:а|ов)?)";
const CHANCE = "(?:chances?|likelihood|probability|odds|likely|acceptance rate|admission rate|шанс(?:а|ът|ове|овете)?|вероятност(?:та)?|процент на прием)";
const percentPatterns = [
  re(`${PERCENT}${"[^.!?\\n]{0,30}?"}${L}${CHANCE}${R}`),
  re(`${CHANCE}${R}(?:[^.!?\\n]|\\.(?=\\d)){0,40}?${PERCENT}`),
];

// --- Values -----------------------------------------------------------------

const monthNames: string[][] = [
  ["january", "jan", "януари"],
  ["february", "feb", "февруари"],
  ["march", "mar", "март"],
  ["april", "apr", "април"],
  ["may", "май"],
  ["june", "jun", "юни"],
  ["july", "jul", "юли"],
  ["august", "aug", "август"],
  ["september", "sept", "sep", "септември"],
  ["october", "oct", "октомври"],
  ["november", "nov", "ноември"],
  ["december", "dec", "декември"],
];
const monthOf = new Map(monthNames.flatMap((names, i) => names.map((n) => [n, i + 1] as const)));
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
// Longest first; English months need a capital so "only 1 may apply" isn't a date.
const MONTH = monthNames
  .flat()
  .sort((a, b) => b.length - a.length)
  .flatMap((n) => (/[a-z]/.test(n) ? [cap(n)] : [n, cap(n)]))
  .join("|");
const DAY = "(0?[1-9]|[12]\\d|3[01])";

type Found = { raw: string; year: number | null; month: number; day: number };

function findDates(text: string): Found[] {
  const out: Found[] = [];
  const add = (raw: string, y: string | undefined, m: number, d: string) => {
    if (m >= 1 && m <= 12) out.push({ raw: raw.trim(), year: y ? Number(y) : null, month: m, day: Number(d) });
  };
  for (const m of text.matchAll(/(?<!\d)(20\d{2})-(\d{2})-(\d{2})(?!\d)/g)) add(m[0], m[1], Number(m[2]), m[3]);
  for (const m of text.matchAll(/(?<![\d.])(0?[1-9]|[12]\d|3[01])[./](0?[1-9]|1[0-2])[./](20\d{2})(?!\d)/g)) add(m[0], m[3], Number(m[2]), m[1]);
  for (const m of text.matchAll(new RegExp(`(?<![\\d.,])${DAY}(?:st|nd|rd|th|-?(?:ви|ри|ти|и))?(?: of)? (${MONTH})${R}\\.?(?:,? (20\\d{2}))?`, "gu"))) add(m[0], m[3], monthOf.get(m[2].toLowerCase())!, m[1]);
  for (const m of text.matchAll(new RegExp(`${L}(${MONTH})\\.? ${DAY}(?:st|nd|rd|th)?(?!\\d)(?:,? (20\\d{2}))?`, "gu"))) if (/[A-Z]/.test(m[1][0])) add(m[0], m[3], monthOf.get(m[1].toLowerCase())!, m[2]);
  return out;
}

const NUM = "\\d{1,3}(?:[ \\u00a0\\u202f.,]\\d{3})+(?:[.,]\\d{1,2})?(?!\\d)|\\d+(?:[.,]\\d{1,2})?(?!\\d)";
const SYMBOL = "[€£$]";
const CODE = "(?:EUR|GBP|USD|BGN|CHF|DKK|SEK|CZK|CAD|AUD|NZD|AED|PLN|HUF|RON|NOK|TRY)";
const UNIT = `(?:${SYMBOL}|${CODE}${R}|euros?${R}|pounds?${R}|dollars?${R}|евро${R}|лв\\.?|лева${R}|паунда?${R}|долара?${R}|крони${R})`;

export function toNumber(raw: string): number {
  const s = raw.replace(/[\s\u00a0\u202f]/g, "");
  const decimal = /[.,](\d{1,2})$/.exec(s);
  const whole = (decimal ? s.slice(0, decimal.index) : s).replace(/[.,]/g, "");
  return Number(whole) + (decimal ? Number(`0.${decimal[1]}`) : 0);
}

type Amount = { raw: string; value: number };

function findAmounts(text: string): Amount[] {
  const out: Amount[] = [];
  const thousands = (suffix: string | undefined) => (suffix ? 1000 : 1);
  const K = "( ?(?:k|хил\\.?|хиляди)(?![\\p{L}]))?";
  // "€2,500–2,800", "€3k", "EUR 750"
  for (const m of text.matchAll(new RegExp(`(?:${SYMBOL}|${L}${CODE}) ?(${NUM})${K}(?: ?[–-] ?${SYMBOL}?(${NUM})${K})?`, "gu"))) {
    out.push({ raw: m[0].trim(), value: toNumber(m[1]) * thousands(m[2] ?? m[4]) });
    if (m[3]) out.push({ raw: m[0].trim(), value: toNumber(m[3]) * thousands(m[4]) });
  }
  // "2 500–2 800 евро", "3 хил. лв."
  for (const m of text.matchAll(new RegExp(`(?<![\\d€£$.,])(?:(${NUM})${K} ?(?:[–-]|to|до) ?)?(${NUM})${K} ?${UNIT}`, "gu"))) {
    if (m[1]) out.push({ raw: m[0].trim(), value: toNumber(m[1]) * thousands(m[2] ?? m[4]) });
    out.push({ raw: m[0].trim(), value: toNumber(m[3]) * thousands(m[4]) });
  }
  return out;
}

const urlPattern = /(?:https?:\/\/|www\.)[^\s<>"'“”„)\]]+/giu;
const cleanUrl = (u: string) =>
  u
    .replace(/[.,;:!?*]+$/, "")
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/[/#]+$/, "")
    .toLowerCase();

const findUrls = (text: string) => [...text.matchAll(urlPattern)].map((m) => ({ raw: m[0].replace(/[.,;:!?*]+$/, ""), key: cleanUrl(m[0]) }));

// --- Check ------------------------------------------------------------------

export type Grounding = {
  /** Tool results of this conversation turn: every number in them counts as known. */
  data: string[];
  /** Student messages, profile, earlier checked replies: values count when written as dates, amounts or links. */
  context: string[];
};

/** Months and years people multiply by: a year's rent, a three-year degree. */
const FACTORS = [2, 3, 4, 5, 6, 9, 10, 12];
const MONTHS = [9, 10, 12];

/** True when `v` is `k`, or `k` rounded the way people round amounts of that size. */
function same(v: number, k: number) {
  if (Math.abs(v - k) <= 1) return v !== 0 || k === 0;
  if (v === 0 || k < 100) return false;
  const steps = k >= 10_000 ? [10, 50, 100, 500, 1000] : k >= 3000 ? [10, 50, 100, 500] : [10, 50, 100];
  return steps.some((s) => Math.round(k / s) * s === v);
}

/** Numbers in tool data, without the years and dates that would make "2,000 EUR" look known. */
function dataNumbers(text: string) {
  const plain = text
    .replace(/https?:\/\/[^\s"]+/g, " ")
    .replace(/20\d{2}-\d{2}-\d{2}/g, " ")
    .replace(/(?<!":)(?<![\d.,])20[23]\d(?:\s?[/–-]\s?\d{2,4})?(?![\d.,]\d)/g, " ");
  return [...plain.matchAll(new RegExp(`(?<![\\d.])(?:${NUM})`, "g"))].map((m) => toNumber(m[0]));
}

export function checkAnswer(answer: string, grounding: Grounding): QaNote[] {
  const notes: QaNote[] = [];
  const add = (kind: QaKind, values: string[]) => values.length && notes.push({ kind, values: [...new Set(values)].slice(0, 6) });

  add("certainty", phrases(answer, certaintyPatterns));
  add("percentage", phrases(answer, percentPatterns));
  add("action", phrases(answer, actionPatterns));

  const all = [...grounding.data, ...grounding.context].join("\n");

  const knownUrls = new Set(findUrls(all).map((u) => u.key));
  const hosts = new Set([...knownUrls].map((u) => u.split("/")[0]));
  add("url", findUrls(answer).filter((u) => !knownUrls.has(u.key) && !hosts.has(u.key)).map((u) => u.raw));

  const knownDates = findDates(all);
  add(
    "date",
    findDates(answer)
      .filter((d) => !knownDates.some((k) => k.month === d.month && k.day === d.day && (d.year === null || k.year === null || k.year === d.year)))
      .map((d) => d.raw),
  );

  const known = [...grounding.data.flatMap(dataNumbers), ...findAmounts(all).map((a) => a.value)];
  const amounts = findAmounts(answer);
  const isKnown = (v: number) => known.some((k) => same(v, k) || (k >= 100 && MONTHS.some((f) => same(v, k * f))));
  const shown = amounts.map((a) => a.value).filter((v) => v > 0 && isKnown(v));
  // Sums the student can follow in the answer itself: times months or years, or two shown amounts together.
  const steps = [...new Set(shown.flatMap((v) => [v, ...FACTORS.map((f) => v * f)]))];
  const derived = (v: number) => v > 0 && steps.some((a, i) => same(v, a) || steps.some((b, j) => j !== i && (same(v, a + b) || same(v, a - b))));
  add("amount", amounts.filter((a) => !isKnown(a.value) && !derived(a.value)).map((a) => a.raw));

  return notes;
}

/** Earlier replies count as known text, minus the values we couldn't confirm at the time. */
export function withoutUnconfirmed(text: string, unconfirmed: string[]) {
  return unconfirmed.reduce((s, v) => (v ? s.split(v).join(" ") : s), text);
}
