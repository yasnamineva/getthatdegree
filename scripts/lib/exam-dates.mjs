// Entrance exam timetables in the source check. Dates are only compared, never
// changed here: a missing one is reported so somebody reads the timetable again.

const months = ["януари", "февруари", "март", "април", "май", "юни", "юли", "август", "септември", "октомври", "ноември", "декември"];

/** Is this day on the page, as 20.02.2027, "20.02.;", "20 февруари" or "7,8,9 януари"? */
export function pageHasDay(text, iso) {
  const [, month, day] = iso.split("-").map(Number);
  const page = text.toLowerCase();
  if (new RegExp(`(^|\\D)0?${day}\\.0?${month}\\.`).test(page.replace(/\s+/g, "")) || page.includes(iso)) return true;
  const named = new RegExp(`(^|\\D)0?${day}([,–-]\\d{1,2}|и\\d{1,2})*\\(?${months[month - 1]}`);
  return named.test(page.replace(/\s+/g, ""));
}

const days = (u) => [...new Set([...u.exams.flatMap((e) => e.dates.map((d) => d.date)), ...u.signUps.map((s) => s.by)])];

/** Every page the dates come from: the timetable, and a sign-up date's own page. */
export const examPages = (data) => data.announced.flatMap((u) => [u.url, ...u.signUps.flatMap((s) => s.url ?? [])]);

/** Moves the check date forward where every day is still there; returns what is missing. */
export function checkExamDates(data, pages, today) {
  const missing = [];
  for (const u of data.announced) {
    const read = examPages({ announced: [u] }).map((url) => pages.get(url));
    if (read.some((p) => !p || p.error) || u.exams.length === 0) continue;
    const text = read.map((p) => `${p.text}\n${p.raw ?? ""}`).join("\n");
    const gone = days(u).filter((d) => !pageHasDay(text, d));
    if (gone.length === 0) u.checkedAt = today;
    else missing.push(`${u.universityId}: ${gone.join(", ")} (${u.url})`);
  }
  return missing;
}
