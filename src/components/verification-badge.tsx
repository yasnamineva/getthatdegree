"use client";

import { Icon, type IconName } from "@/components/icons";
import { useT } from "@/i18n/client";
import type { VerificationStatus } from "@/lib/types";

const badges: Partial<Record<VerificationStatus, { style: string; label: string; icon: IconName }>> = {
  verified: { style: "border-primary/30 bg-primary/5 text-primary", label: "Verified", icon: "check" },
  unverified: { style: "border-magenta/30 bg-magenta/5 text-[#9c2f1c]", label: "Not verified yet", icon: "alert" },
};

/** Says when we have no source. Sourced data needs no badge: its source and check date stand next to it. */
export function VerificationBadge({ status }: { status: VerificationStatus }) {
  const t = useT();
  const b = badges[status];
  if (!b) return null;
  return (
    <span className={`inline-flex items-center gap-1 rounded-[6px] border px-2 py-0.5 text-xs font-semibold ${b.style}`}>
      <Icon name={b.icon} className="h-3.5 w-3.5 shrink-0" />
      {t(b.label)}
    </span>
  );
}
