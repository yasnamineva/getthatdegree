"use client";

import { Icon, type IconName } from "@/components/icons";
import { fitInfo, type FitLabel } from "@/lib/matching";
import { useT } from "@/i18n/client";

export const fitStyles: Record<FitLabel, { icon: IconName; pill: string; bar: string }> = {
  strong_fit: { icon: "check", pill: "bg-primary text-white", bar: "bg-primary" },
  possible_fit: { icon: "compass", pill: "bg-cyan text-ink", bar: "bg-cyan" },
  deadline_risk: { icon: "clock", pill: "bg-magenta text-white", bar: "bg-magenta" },
  needs_information: { icon: "pencil", pill: "bg-[#f3e3c3] text-ink", bar: "bg-amber" },
  not_currently_matching: { icon: "alert", pill: "bg-black/10 text-foreground", bar: "bg-black/40" },
};

/** Fit label with an icon and words, so it never depends on colour. */
export function FitTag({ fit }: { fit: FitLabel }) {
  const t = useT();
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${fitStyles[fit].pill}`}>
      <Icon name={fitStyles[fit].icon} className="h-3.5 w-3.5" />
      {t(fitInfo[fit].name)}
    </span>
  );
}
