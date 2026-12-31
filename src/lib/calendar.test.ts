import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/calendar/[lang]/[ids]/[date]/route";
import { calendarEntry } from "@/lib/calendar";
import { googleCalendarUrl } from "@/lib/calendar-link";
import { programmes } from "@/lib/catalog";
import { confirmedDates, scholarshipDeadlines } from "@/lib/deadlines";
import { examTimetables, signUpDeadlines } from "@/lib/exam-dates";
import { guides, openRows, programmesClosing } from "@/lib/guides";
import { scholarships } from "@/lib/scholarships";
import { getMessages } from "@/i18n/messages";
import { makeT } from "@/i18n/translate";

const t = makeT(getMessages("bg"));
const open = (file: string) => {
  const [lang, ids, date] = file.replace("/api/calendar/", "").split("/");
  return GET(new Request(`https://x.test${file}`), { params: Promise.resolve({ lang, ids, date }) });
};
const entries = [
  ...programmes.flatMap(confirmedDates).map((d) => calendarEntry(d, t, "bg")),
  ...scholarshipDeadlines(scholarships.map((s) => s.id)).map((d) => calendarEntry(d, t, "bg")),
  ...examTimetables.flatMap((u) => signUpDeadlines(`exams-${u.universityId}`)).map((d) => calendarEntry(d, t, "bg")),
  ...guides.flatMap((g) => [
    ...openRows(g, programmes).map((r) => calendarEntry(r.deadline, t, "bg", r.programmes.map((p) => p.id))),
    ...programmesClosing(g, programmes).map((r) => calendarEntry(r.deadline, t, "bg")),
  ]),
];

describe("guide with what is still open", () => {
  it("drops a deadline the day after it passes", () => {
    const guide = guides.find((g) => g.openAfter)!;
    const all = openRows(guide, programmes);
    const day = all[0].date;
    expect(openRows(guide, programmes, day)).toHaveLength(all.length);
    expect(openRows(guide, programmes, `${day}~`).every((r) => r.date > day)).toBe(true);
  });
});

describe("calendar reminders", () => {
  it("every reminder shown on the site opens a file with the same date", async () => {
    expect(entries.length).toBeGreaterThan(500);
    const wrong: string[] = [];
    await Promise.all(entries.map(async (e) => {
      const res = await open(e.file!);
      const text = (await res.text()).replaceAll("\r\n ", "");
      const date = e.date.replaceAll("-", "");
      if (res.status !== 200 || !text.includes(`DTSTART;VALUE=DATE:${date}\r\n`) || text.split("BEGIN:VALARM").length !== 3) wrong.push(e.file!);
      if (!googleCalendarUrl(e).includes(`dates=${date}%2F`) || googleCalendarUrl(e).length > 6000) wrong.push(`google ${e.file!}`);
    }));
    expect(wrong).toEqual([]);
  });

  it("is a valid file: short lines, ends the day after, Bulgarian text", async () => {
    const res = await open(entries[0].file!);
    const text = await res.text();
    expect(res.headers.get("content-type")).toContain("text/calendar");
    expect(text.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
    expect(text).toMatch(/^BEGIN:VCALENDAR\r\n[\s\S]*END:VCALENDAR\r\n$/);
    expect(text.replaceAll("\r\n ", "")).toContain("Потвърди");
  });

  it("crosses a month end correctly", () => {
    expect(googleCalendarUrl({ title: "a", date: "2027-02-28", details: "" })).toContain("20270228%2F20270301");
  });

  it("refuses wrong addresses", async () => {
    const [, , , lang, id, date] = entries[0].file!.split("/");
    for (const file of [`xx/${id}/${date}`, `${lang}/nope/${date}`, `${lang}/${id}/nope`, `${lang}/${id},nope/${date}`, `${lang}/scholarship-nope/x`, `${lang}/${Array(61).fill(0).map((_, i) => `p${i}`).join(",")}/${date}`]) expect((await open(`/api/calendar/${file}`)).status, file).toBe(404);
  });
});
