"use client";

import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import Link from "@/components/link";
import { useT } from "@/i18n/client";
import { careers, getCareer, outlookLabels, valueLabels, type Career } from "@/lib/careers";
import { matchCareers, taskMix } from "@/lib/career-match";
import { getField } from "@/lib/fields";
import { useHydrated, useStudent } from "@/lib/student-store";
import { TaskMixBar } from "../task-mix-bar";

const payText = { below: "Below average", average: "Around average", above: "Above average", high: "Well above average" } as const;
const exposureText = { low: "Low", medium: "Medium", high: "High" } as const;
const tendencyText = { augment: "Mostly helps people", mixed: "Helps with some tasks, takes over others", automate: "Takes over many tasks" } as const;
const bandText = { strong: "Strong fit", good: "Good fit", explore: "Worth exploring" } as const;

export function CompareCareers() {
  const t = useT();
  const hydrated = useHydrated();
  const state = useStudent();
  const params = useSearchParams();
  const ids = (params.get("ids") ?? "").split(",").filter((id) => getCareer(id)).slice(0, 3);
  const picked = (ids.length ? ids : state.savedCareers.slice(0, 3)).map((id) => getCareer(id)).filter((c): c is Career => c !== undefined);

  if (!hydrated) return <div className="h-[600px] animate-pulse rounded-[18px] bg-white/60" />;

  const fits = new Map(matchCareers(state.assessment, state.careerPrefs, state.details.grades).map((m) => [m.career.id, m.band]));
  const rows: { label: string; cell: (c: Career) => ReactNode }[] = [
    { label: t("Your fit"), cell: (c) => (state.assessment || state.careerPrefs ? t(bandText[fits.get(c.id) ?? "explore"]) : "—") },
    { label: t("What you'd study"), cell: (c) => c.fields.map((f) => t(getField(f).label)).join(", ") },
    { label: t("Study route"), cell: (c) => t(c.studyYears) },
    { label: t("Good fit if you value"), cell: (c) => c.values.map((v) => t(valueLabels[v].label)).join(", ") },
    { label: t("Demand in Bulgaria"), cell: (c) => t(outlookLabels[c.outlook.bg]) + (c.outlook.shortageBg ? ` · ${t("skills shortage")}` : "") },
    { label: t("Demand in the EU"), cell: (c) => t(outlookLabels[c.outlook.eu]) },
    { label: t("Pay in Bulgaria"), cell: (c) => t(payText[c.pay.bg]) },
    { label: t("Exposure to AI"), cell: (c) => t(exposureText[c.ai.exposure]) },
    { label: t("What AI mostly does here"), cell: (c) => t(tendencyText[c.ai.tendency]) },
    { label: t("How AI may change the main tasks"), cell: (c) => <TaskMixBar mix={taskMix(c)} compact /> },
    { label: t("How to stay valuable"), cell: (c) => c.ai.staySharp.map((s) => t(s)).join(", ") },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {picked.map((c) => (
          <Link key={c.id} href={`/careers/compare?ids=${picked.filter((p) => p.id !== c.id).map((p) => p.id).join(",")}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-background px-3 py-1 text-sm hover:border-magenta">
            {t(c.title)} <span aria-hidden>×</span>
          </Link>
        ))}
        {picked.length < 3 && (
          <select
            aria-label={t("Add a career")}
            value=""
            onChange={(e) => {
              if (!e.target.value) return;
              const next = [...picked.map((c) => c.id), e.target.value].join(",");
              window.history.replaceState(null, "", `?ids=${next}`);
            }}
            className="select h-9 rounded-full border border-dashed border-primary/60 bg-background pl-4 text-sm text-primary"
          >
            <option value="">+ {t("Add a career")}</option>
            {careers
              .filter((c) => !picked.includes(c))
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {t(c.title)}
                </option>
              ))}
          </select>
        )}
      </div>

      {picked.length === 0 ? (
        <p className="rounded-[12px] border border-dashed border-control bg-background p-8 text-center text-muted">
          {t("Save careers with the bookmark to compare them later.")}{" "}
          <Link href="/careers" className="font-semibold text-primary underline underline-offset-2">
            {t("Browse careers")}
          </Link>
        </p>
      ) : (
        <div className="overflow-x-auto rounded-[12px] border border-line bg-background shadow-soft">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="align-top">
                <th scope="col" className="w-[180px] p-5">
                  <span className="sr-only">{t("Attribute")}</span>
                </th>
                {picked.map((c) => (
                  <th key={c.id} scope="col" className="border-l border-line p-5 font-normal">
                    <Link href={`/careers/${c.id}`} className="font-serif text-lg font-bold leading-snug hover:text-primary-hover">
                      {t(c.title)}
                    </Link>
                    <p className="mt-1 text-xs text-muted">{t(c.summary)}</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-t border-line align-top">
                  <th scope="row" className="p-5 text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                    {r.label}
                  </th>
                  {picked.map((c) => (
                    <td key={c.id} className="border-l border-line p-5">
                      {r.cell(c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
