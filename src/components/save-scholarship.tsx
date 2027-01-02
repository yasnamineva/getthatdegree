"use client";

import Link from "@/components/link";
import { Icon } from "@/components/icons";
import { useT } from "@/i18n/client";
import { countAction } from "@/lib/count-action";
import { studentActions, useStudent } from "@/lib/student-store";

/** One step: the deadline joins the calendar and the documents become a checklist. */
export function SaveScholarship({ id, compact = false }: { id: string; compact?: boolean }) {
  const t = useT();
  const saved = useStudent().savedScholarships.includes(id);
  return (
    <button
      type="button"
      aria-pressed={saved}
      onClick={() => {
        studentActions.toggleScholarship(id);
        if (!saved) countAction("Saved a scholarship");
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-full border text-sm font-semibold transition-colors ${compact ? "px-4 py-2" : "min-h-[46px] px-6"} ${
        saved ? "border-primary bg-background text-primary hover:bg-sand" : "border-primary bg-primary text-white hover:bg-primary-hover"
      }`}
    >
      {saved && <Icon name="check" className="h-4 w-4 shrink-0" />}
      {saved ? t("In my plan") : t("Add to my plan")}
    </button>
  );
}

/** The documents as a checklist. A tick adds the scholarship to the plan, so the progress shows up there. */
export function ScholarshipDocuments({ id, documents }: { id: string; documents: { id: string; summary: string }[] }) {
  const t = useT();
  const { savedScholarships, scholarshipDocuments } = useStudent();
  const saved = savedScholarships.includes(id);
  return (
    <>
      <ul className="mt-5 divide-y divide-line overflow-hidden rounded-[18px] border border-line">
        {documents.map((d) => (
          <li key={d.id}>
            <label className="flex cursor-pointer gap-3 p-4 hover:bg-sand">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 shrink-0 accent-primary"
                checked={Boolean(scholarshipDocuments[`${id}:${d.id}`])}
                onChange={(e) => {
                  if (!saved) {
                    studentActions.toggleScholarship(id);
                    countAction("Saved a scholarship");
                  }
                  studentActions.setScholarshipDocument(id, d.id, e.target.checked);
                }}
              />
              <span className="leading-[1.5]">{t(d.summary)}</span>
            </label>
          </li>
        ))}
      </ul>
      {saved && (
        <p className="mt-3 text-sm">
          {t("It's in your plan. The deadline is in your calendar.")}{" "}
          <Link href="/deadlines" className="font-semibold text-primary underline underline-offset-2">{t("Open my calendar")}</Link>
        </p>
      )}
    </>
  );
}
