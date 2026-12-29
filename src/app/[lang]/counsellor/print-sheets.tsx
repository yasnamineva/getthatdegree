"use client";

// Paper versions for the counsellor: a class overview for a staff meeting and a
// sheet with the join code for the classroom wall. Shown as a preview first.

import { uniName } from "@/lib/university-name";
import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLocale, useT } from "@/i18n/client";
import { riskLabels, type NamedRow } from "@/lib/caseload";
import { formatDate } from "@/lib/format";
import type { School } from "./dashboard";

// Only the sheet is printed. It sits directly in <body>, so the page behind it
// can be removed completely and leaves no empty pages.
const printCss = `@media print {
  @page { size: A4; margin: 14mm; }
  body > *:not(.school-print) { display: none !important; }
  .school-print, .school-print * { visibility: visible; }
  .school-print { position: static !important; overflow: visible !important; padding: 0 !important; background: none !important; }
  .school-print-page { box-shadow: none !important; padding: 0 !important; max-width: none !important; margin: 0 !important; }
  .school-print tr, .school-print li { break-inside: avoid; }
}`;

function PrintPreview({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const t = useT();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const behind = [...document.body.children].filter((el): el is HTMLElement => el instanceof HTMLElement && el !== root.current && !el.inert);
    behind.forEach((el) => (el.inert = true));
    button.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close.current();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      behind.forEach((el) => (el.inert = false));
      before?.focus();
    };
  }, []);

  return createPortal(
    <div ref={root} role="dialog" aria-modal="true" aria-label={title} className="school-print fixed inset-0 z-[60] overflow-y-auto bg-navy/60 px-3 py-6">
      <style>{printCss}</style>
      <div className="mx-auto mb-4 flex max-w-[820px] flex-wrap justify-end gap-3 print:hidden">
        <button ref={button} type="button" onClick={() => window.print()} className="rounded-[18px] bg-primary px-5 py-2.5 font-semibold text-white hover:bg-primary-hover">
          {t("Print")}
        </button>
        <button type="button" onClick={onClose} className="rounded-[18px] bg-white px-5 py-2.5 font-semibold hover:text-primary">
          {t("Close")}
        </button>
      </div>
      <div className="school-print-page mx-auto max-w-[820px] bg-white p-6 text-foreground shadow-soft sm:p-12">{children}</div>
    </div>,
    document.body,
  );
}

const today = () => new Date().toISOString().slice(0, 10);

export function ClassOverview({ school, students, classLabel, demo, onClose }: { school: School; students: NamedRow[]; classLabel: string; demo: boolean; onClose: () => void }) {
  const t = useT();
  const locale = useLocale();
  const deadlines = students
    .flatMap((s) => s.row.deadlines.filter((d) => d.days <= 30).map((d) => ({ ...d, name: s.name })))
    .sort((a, b) => a.date.localeCompare(b.date));
  const count = (risk: string) => students.filter((s) => s.row.risk === risk).length;
  return (
    <PrintPreview title={t("Class overview")} onClose={onClose}>
      <h2 className="font-serif text-[28px] leading-tight">
        {t("Class overview")}
        {classLabel ? `: ${classLabel}` : ""}
      </h2>
      <p className="mt-1 text-sm text-muted">
        {school.name} · {formatDate(today(), locale)} · {t("Students")}: {students.length}
        {(["at-risk", "watch", "on-track"] as const).map((r) => ` · ${t(riskLabels[r])}: ${count(r)}`).join("")}
      </p>
      {demo && <p className="mt-2 text-sm font-semibold">{t("Example with fictional students.")}</p>}
      <div className="overflow-x-auto print:overflow-visible">
        <table className="mt-6 w-full min-w-[620px] border-collapse text-left text-[13px] print:min-w-0">
          <thead>
            <tr className="border-b-2 border-foreground align-bottom">
              {["Student", "Status", "Applications", "Next deadline", "Notes"].map((h) => (
                <th key={h} className="py-2 pr-3 font-semibold">
                  {t(h)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {students.map((s, i) => (
              <tr key={i} className="border-b border-line align-top">
                <td className="py-2.5 pr-3 font-semibold">
                  {s.name}
                  {!classLabel && s.classLabel && <span className="font-semibold text-muted"> {s.classLabel}</span>}
                </td>
                <td className="py-2.5 pr-3">
                  {t(riskLabels[s.row.risk])}
                  {s.row.reasons.map((r) => (
                    <span key={r.key} className="block text-xs text-muted">
                      {t(r.key, r.vars)}
                    </span>
                  ))}
                </td>
                <td className="py-2.5 pr-3">
                  {s.row.applications} · {t("{n} submitted", { n: s.row.submitted })}
                </td>
                <td className="py-2.5 pr-3">
                  {s.row.nextDeadline ? (
                    <>
                      <span className="whitespace-nowrap">{formatDate(s.row.nextDeadline.date, locale)}</span>
                      <span className="block text-xs text-muted">{uniName(s.row.nextDeadline.university, t)}</span>
                    </>
                  ) : s.row.unconfirmed > 0 ? (
                    t("To confirm")
                  ) : (
                    "–"
                  )}
                </td>
                <td className="w-[20%]" />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3 className="mt-8 font-serif text-xl">{t("Deadlines in the next 30 days")}</h3>
      {deadlines.length === 0 ? (
        <p className="mt-2 text-sm">{t("None that we know of.")}</p>
      ) : (
        <ul className="mt-2 text-[13px]">
          {deadlines.map((d, i) => (
            <li key={i} className="border-b border-line py-1.5">
              <strong>{formatDate(d.date, locale)}</strong> · {d.name} · {uniName(d.university, t)}: {t(d.label)}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-8 text-xs text-muted">{t("Contains students' personal data. Keep it private and shred it when you no longer need it. Check every date on the official page.")}</p>
    </PrintPreview>
  );
}

export function JoinSheet({ school, code, classLabel, demo, onClose }: { school: School; code: string; classLabel: string; demo: boolean; onClose: () => void }) {
  const t = useT();
  const locale = useLocale();
  const address = `${window.location.host}/${locale}/account`;
  const steps = [
    t("Open {address} and sign in with Google or with a link we send to your email.", { address }),
    t("Add your date of birth. You need to be 16 or over."),
    t("Find \"Your school\", type the code and press \"Join school\"."),
  ];
  return (
    <PrintPreview title={t("Join sheet")} onClose={onClose}>
      <p className="text-lg text-muted">
        {school.name}
        {classLabel ? ` · ${classLabel}` : ""}
      </p>
      <h2 className="mt-2 font-serif text-[34px] leading-tight">{t("Plan your university applications with your counsellor")}</h2>
      <p className="mt-8 text-lg">{t("School code")}</p>
      <p className="mt-2 inline-block rounded-full border-2 border-foreground px-5 py-3 font-mono text-[34px] font-bold tracking-[0.16em] sm:text-[44px]">{code}</p>
      {demo && <p className="mt-2 font-semibold">{t("Example code. It doesn't open a real school.")}</p>}
      <ol className="mt-8 list-decimal space-y-3 pl-6 text-lg leading-[1.5]">
        {steps.map((s) => (
          <li key={s} className="break-words pl-1">
            {s}
          </li>
        ))}
      </ol>
      <div className="mt-8 rounded-[18px] border border-control p-5 leading-[1.6]">
        <h3 className="text-lg font-bold">{t("Before you join")}</h3>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>{t("It's your choice. Nobody at school should make you join, and it doesn't affect your grades.")}</li>
          <li>{t("Staff at your school who use the dashboard will be able to see your whole plan: profile, date of birth, grades, shortlist, applications, tasks and drafts. They can't change it.")}</li>
          <li>{t("You can leave any time from the same page. You can also use GetThatDegree without joining.")}</li>
        </ul>
      </div>
    </PrintPreview>
  );
}
