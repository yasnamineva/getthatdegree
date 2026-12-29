import type { ReactNode } from "react";
import Link from "@/components/link";
import { RemindMe } from "@/components/remind-me";
import { getLocale, getT } from "@/i18n/server";
import { calendarEntry } from "@/lib/calendar";
import { getUniversity } from "@/lib/catalog";
import { examMonths, examTimetables, pendingCheckedAt, pendingTimetables, signUpDeadline, type ExamDate } from "@/lib/exam-dates";
import { formatDate } from "@/lib/format";
import { matura, maturaSource } from "@/lib/matura";
import { maturaDates } from "@/lib/home-exams";
import { uniName } from "@/lib/university-name";

const h2 = "font-serif text-2xl font-semibold md:text-[28px]";
const link = "text-primary underline underline-offset-2";
// A day never leaves its month, or a range its end, at a line break.
const NBSP = "\u00a0";
const DASH = "\u2060–\u2060";

const maturaRows: { label: string; from: string; to?: string; time?: string }[] = [
  ...maturaDates,
  { label: "Results are out by", from: matura.results },
  { label: "Sign up for the August session", from: matura.augustSignUpFrom, to: matura.augustSignUpTo },
  { label: "August session: Bulgarian Language and Literature", from: matura.augustBulgarian },
  { label: "August session: second matura", from: matura.augustSecond },
];

/** Matura dates, then the entrance exams by month and by university. */
export async function ExamDates() {
  const t = await getT();
  const locale = await getLocale();
  const tag = locale === "bg" ? "bg-BG" : "en-GB";
  const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
  const month = (iso: string, long = false) => new Intl.DateTimeFormat(tag, { month: "long", ...(long && { year: "numeric" }), timeZone: "UTC" }).format(utc(iso));
  const dayMonth = (iso: string) => `${Number(iso.slice(8))}${NBSP}${month(iso)}`;
  const days = (d: ExamDate) => (d.to ? `${Number(d.date.slice(8))}${DASH}${Number(d.to.slice(8))}` : `${Number(d.date.slice(8))}`);
  const span = (from: string, to: string) => (from.slice(0, 7) === to.slice(0, 7) ? `${Number(from.slice(8))}${DASH}${dayMonth(to)}` : `${dayMonth(from)} – ${dayMonth(to)}`);
  const name = (id: string) => uniName(getUniversity(id).name, t);
  const when = (dates: ExamDate[]): ReactNode => {
    if (dates.some((d) => d.place))
      return dates.map((d) => (
        <span key={d.date} className="block"><strong className="font-semibold">{d.to ? span(d.date, d.to) : dayMonth(d.date)}</strong>{d.place && <span className="text-muted">, {t(d.place)}</span>}</span>
      ));
    const months = [...Map.groupBy(dates, (d) => d.date.slice(0, 7)).values()].map((list) => `${list.map(days).join(", ")}${NBSP}${month(list[0].date)}`);
    return months.length === dates.length || months.length > 3 ? <strong className="font-semibold">{months.join(", ")}</strong> : months.map((m) => <strong key={m} className="block font-semibold">{m}</strong>);
  };

  return (
    <>
      <section id="maturas" className="scroll-mt-28">
        <h2 className={h2}>{t("Matura dates in 2027")}</h2>
        <dl className="mt-5 divide-y divide-line border-y border-line">
          {maturaRows.map((r) => (
            <div key={r.label} className="grid gap-x-6 py-3.5 sm:grid-cols-[minmax(0,1fr)_200px]">
              <dt>{t(r.label)}</dt>
              <dd className="font-semibold">{r.to ? span(r.from, r.to) : dayMonth(r.from)}{r.time && `, ${r.time}`}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-muted">
          <a href={maturaSource.url} target="_blank" rel="noreferrer" className={link}>{t("Order of the Minister of Education of 31 August 2026")} ↗</a>, {t("checked {date}", { date: formatDate(maturaSource.checkedAt, locale) })}
        </p>
      </section>

      <section id="by-month" className="scroll-mt-28">
        <h2 className={h2}>{t("Entrance exams by month")}</h2>
        <p className="mt-3 text-muted">{t("Choose a university to see which exam is on which day.")}</p>
        <div className="mt-5 divide-y divide-line border-y border-line">
          {examMonths().map((m) => (
            <div key={m.month} className="grid gap-x-6 gap-y-2 py-4 sm:grid-cols-[130px_minmax(0,1fr)]">
              <h3 className="font-semibold first-letter:uppercase">{month(`${m.month}-01`)}</h3>
              <ul className="space-y-1.5 leading-[1.5]">
                {m.universities.map((u) => (
                  <li key={u.universityId}><a href={`#u-${u.universityId}`} className={link}>{name(u.universityId)}</a>: {u.dates.map(days).join(", ")}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="by-university" className="scroll-mt-28">
        <h2 className={h2}>{t("Entrance exam dates by university")}</h2>
        <p className="mt-3 text-muted">{t("From the official timetables of {n} universities. Open the timetable before you sign up, because the university can change it.", { n: examTimetables.length })}</p>
        <p className="mt-2"><Link href="/score" className={`font-semibold ${link}`}>{t("Work out which matura or exam counts for your score")}</Link></p>
        {examTimetables.map((u) => (
          <section key={u.universityId} id={`u-${u.universityId}`} className="scroll-mt-28">
            <h3 className="mt-10 text-xl font-semibold leading-snug"><Link href={`/universities/${u.universityId}`} className="hover:text-primary">{name(u.universityId)}</Link></h3>
            {u.exams.length > 0 && (
              <dl className="mt-3 divide-y divide-line border-y border-line">
                {u.exams.map((e) => (
                  <div key={e.name} className="grid gap-x-6 gap-y-1 py-3.5 leading-[1.5] sm:grid-cols-2">
                    <dt>{t(e.name)}</dt>
                    <dd>{when(e.dates)}</dd>
                  </div>
                ))}
              </dl>
            )}
            {u.signUps.length > 0 && (
              <ul className="mt-4 space-y-3 leading-[1.5]">
                {u.signUps.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-baseline gap-x-3">
                    <span>{t(s.label)}: <strong className="font-semibold">{s.from ? span(s.from, s.by) : t("until {date}", { date: dayMonth(s.by) })}{s.time && `, ${s.time}`}</strong></span>
                    <RemindMe small entry={calendarEntry(signUpDeadline(u.universityId, s.id), t, locale)} />
                  </li>
                ))}
              </ul>
            )}
            {[u.signUpRule, u.note].map((x) => x && <p key={x} className="mt-3 leading-[1.6]">{t(x)}</p>)}
            <p className="mt-2 text-sm text-muted"><a href={u.url} target="_blank" rel="noreferrer" className={link}>{t("Official timetable")} ↗</a>, {t("checked {date}", { date: formatDate(u.checkedAt, locale) })}</p>
          </section>
        ))}
      </section>

      <section id="not-announced" className="scroll-mt-28">
        <h2 className={h2}>{t("Not announced for 2027 yet")}</h2>
        <p className="mt-3 text-muted">{t("We found no 2027 exam dates on their pages on {date}. Last year's dates only show you roughly when to look.", { date: formatDate(pendingCheckedAt, locale) })}</p>
        <ul className="mt-5 divide-y divide-line border-y border-line">
          {pendingTimetables.map((u) => (
            <li key={u.universityId} className="py-4 leading-[1.6]">
              <Link href={`/universities/${u.universityId}`} className="font-semibold hover:text-primary">{name(u.universityId)}</Link>
              {u.last && <p>{t(u.last)}</p>}
              <p className="text-sm text-muted"><a href={u.url} target="_blank" rel="noreferrer" className={link}>{t("Official page")} ↗</a></p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
