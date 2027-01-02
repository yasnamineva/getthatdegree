"use client";

import { useT } from "@/i18n/client";
import { countAction } from "@/lib/count-action";
import { studentActions, useStudent } from "@/lib/student-store";

export function ShortlistButton({ programmeId, compact = false }: { programmeId: string; compact?: boolean }) {
  const t = useT();
  const { shortlist } = useStudent();
  const saved = shortlist.includes(programmeId);

  return (
    <button
      type="button"
      aria-pressed={saved}
      onClick={() => {
        studentActions.toggleShortlist(programmeId);
        if (!saved) countAction("Saved a programme");
      }}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border text-sm font-semibold transition-colors ${
        compact ? "px-3 py-1.5" : "px-5 py-3"
      } ${
        saved
          ? "border-primary bg-primary text-white hover:bg-primary-hover"
          : "border-control text-foreground hover:border-primary hover:text-primary"
      }`}
    >
      <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0">
        <path
          d="M4 2h8v12l-4-3-4 3z"
          fill={saved ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
      {saved ? t("Shortlisted") : t("Add to shortlist")}
    </button>
  );
}
