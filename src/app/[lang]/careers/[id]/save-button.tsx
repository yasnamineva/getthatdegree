"use client";

import { useT } from "@/i18n/client";
import { studentActions, useHydrated, useStudent } from "@/lib/student-store";

export function SaveCareerButton({ id }: { id: string }) {
  const t = useT();
  const hydrated = useHydrated();
  const saved = useStudent().savedCareers.includes(id);
  return (
    <button
      type="button"
      aria-pressed={saved}
      disabled={!hydrated}
      onClick={() => studentActions.toggleSavedCareer(id)}
      className={`inline-flex h-10 items-center gap-2 rounded-full px-5 font-semibold transition-colors ${saved ? "bg-primary text-white" : "border border-control bg-white hover:border-primary hover:text-primary"}`}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8}>
        <path d="M6 3h12v18l-6-4-6 4z" />
      </svg>
      {saved ? t("Saved") : t("Save career")}
    </button>
  );
}
