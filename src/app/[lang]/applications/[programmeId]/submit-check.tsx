"use client";

import { useState } from "react";
import Link from "@/components/link";
import { Icon } from "@/components/icons";
import { useT } from "@/i18n/client";
import { checkApplication, type CheckLevel } from "@/lib/readiness";
import type { Application, StudentState } from "@/lib/student-store";

const levelStyles: Record<CheckLevel, { icon: "check" | "alert" | "target"; label: string; className: string }> = {
  ok: { icon: "check", label: "OK", className: "bg-[#1b6cb0]/10 text-[#1b6cb0]" },
  warn: { icon: "target", label: "To check", className: "bg-amber/15 text-[#7a5616]" },
  fail: { icon: "alert", label: "To fix", className: "bg-magenta/10 text-magenta" },
};

const verdicts: Record<CheckLevel, { title: string; text: string; className: string }> = {
  ok: { title: "Nothing left on our list", text: "Everything we can check looks good. Read the official instructions once more before you submit it in the portal.", className: "bg-[#1b6cb0] text-white" },
  warn: { title: "Almost ready", text: "A few things are worth fixing first, but nothing blocks you.", className: "bg-amber text-ink" },
  fail: { title: "Not ready yet", text: 'Fix the items marked "To fix" before you submit.', className: "bg-magenta text-white" },
};

/** "Ready to submit?" (after Cialfo's pre-submission review), computed from the student's own data. */
export function SubmitCheck({ state, application, today }: { state: StudentState; application: Application; today: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const { verdict, checks, required } = checkApplication(state, application, today, t);
  const v = verdicts[verdict];
  const order: CheckLevel[] = ["fail", "warn", "ok"];
  const sorted = [...checks].sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level));

  return (
    <section className="overflow-hidden rounded-[18px] border border-line bg-background">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full flex-wrap items-center justify-between gap-4 p-6 text-left">
        <span>
          <span className="text-sm font-semibold text-muted">{t("Ready to submit?")}</span>
          <span className="mt-1 flex items-center gap-3">
            <span className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold ${v.className}`}>{t(v.title)}</span>
            <span className="text-sm text-muted">
              {required > 0 && `${required === 1 ? t("1 required checklist item is still open") : t("{n} required checklist items are still open", { n: required })} · `}
              {t("{ok} of {total} checks passed", { ok: checks.filter((c) => c.level === "ok").length, total: checks.length })}
            </span>
          </span>
        </span>
        <span className="font-semibold text-primary">{open ? t("Hide") : t("Run the check")}</span>
      </button>
      {open && (
        <div className="rise-in border-t border-line px-6 pb-6">
          <p className="pt-4 text-sm text-muted">{t(v.text)}</p>
          <ul className="mt-4 space-y-2">
            {sorted.map((c, i) => (
              <li key={i} className="flex items-start gap-3 text-sm">
                <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${levelStyles[c.level].className}`}>
                  <Icon name={levelStyles[c.level].icon} className="h-3.5 w-3.5" />
                </span>
                <span className="flex-1 pt-0.5">
                  <span className="font-semibold">{t(levelStyles[c.level].label)}:</span>{" "}
                  {t(c.key, c.vars && Object.fromEntries(Object.entries(c.vars).map(([k, val]) => [k, typeof val === "string" ? t(val) : val])))}
                </span>
                {c.href && c.level !== "ok" && (
                  <Link href={c.href} className="shrink-0 pt-0.5 font-semibold text-primary hover:underline">
                    {t("Fix")}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs text-muted">{t("Automatic checks of what you've entered in GetThatDegree. Always follow the university's own instructions.")}</p>
        </div>
      )}
    </section>
  );
}
