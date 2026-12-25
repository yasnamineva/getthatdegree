"use client";

import Link from "@/components/link";
import { completeness } from "../profile/profile-editor";
import type { StudentState } from "@/lib/student-store";
import { useT } from "@/i18n/client";

/** The five-stage path from the roadmap, with the next stage highlighted. */
export function Journey({ state }: { state: StudentState }) {
  const t = useT();
  const profilePercent = completeness(state.details, state.profile !== null);
  const stages = [
    { title: t("Discover"), text: t("Find fields that fit you"), href: "/discover", done: state.assessment !== null },
    { title: t("Choose"), text: t("Run the University Wizard"), href: state.wizard ? "/wizard/results" : "/wizard", done: state.wizard !== null },
    { title: t("Profile"), text: t("{n}% complete", { n: profilePercent }), href: "/profile", done: profilePercent >= 75 },
    { title: t("Shortlist"), text: state.shortlist.length === 1 ? t("1 programme") : t("{n} programmes", { n: state.shortlist.length }), href: "/wizard/results", done: state.shortlist.length >= 3 },
    { title: t("Apply"), text: t("{n} started", { n: state.applications.length }), href: "/dashboard#applications", done: state.applications.length > 0 },
  ];
  const nextIndex = stages.findIndex((s) => !s.done);

  return (
    <nav aria-label={t("Your journey")}>
      <ol className="grid gap-3 sm:grid-cols-5">
        {stages.map((s, i) => (
          <li key={s.title}>
            <Link
              href={s.href}
              aria-current={i === nextIndex ? "step" : undefined}
              className={`block h-full rounded-[18px] border p-4 transition-colors ${
                i === nextIndex ? "border-primary bg-primary text-white" : "border-control hover:border-primary"
              }`}
            >
              <span className={`text-xs font-semibold ${i === nextIndex ? "text-white/80" : s.done ? "text-primary" : "text-muted"}`}>
                {s.done ? `✓ ${t("Done")}` : i === nextIndex ? t("Next step") : t("Step {n}", { n: i + 1 })}
              </span>
              <span className="mt-1 block font-serif text-[17px] font-bold leading-snug">{s.title}</span>
              <span className={`block text-sm ${i === nextIndex ? "text-white/80" : "text-muted"}`}>{s.text}</span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
