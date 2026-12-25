import { Icon } from "@/components/icons";
import { getT } from "@/i18n/server";
import type { DateStatus, FieldStatus, RecordStatus } from "@/lib/evidence";
import type { IconName } from "@/components/icons";

const labels: Record<RecordStatus | FieldStatus | DateStatus, { label: string; icon: IconName; tone: string }> = {
  draft: { label: "Draft", icon: "pencil", tone: "border-control bg-background" },
  researching: { label: "Needs more research", icon: "book", tone: "border-amber/60 bg-amber/10 text-[#7a5718]" },
  needs_review: { label: "From official pages", icon: "check", tone: "border-primary/40 bg-primary/5 text-primary" },
  verified: { label: "Approved by a person", icon: "check", tone: "border-primary/40 bg-primary/5 text-primary" },
  published: { label: "Approved and published", icon: "check", tone: "border-primary/40 bg-primary/5 text-primary" },
  stale: { label: "Stale", icon: "clock", tone: "border-magenta/40 bg-magenta/5 text-plum" },
  withdrawn: { label: "Withdrawn", icon: "alert", tone: "border-magenta/40 bg-magenta/5 text-plum" },
  archived: { label: "Archived", icon: "bookmark", tone: "border-control bg-background" },
  sourced: { label: "Has a source", icon: "check", tone: "border-primary/40 bg-primary/5 text-primary" },
  conflicting: { label: "Sources disagree", icon: "alert", tone: "border-magenta/40 bg-magenta/5 text-plum" },
  unverified: { label: "Not verified yet", icon: "alert", tone: "border-magenta/40 bg-magenta/5 text-plum" },
  confirmed: { label: "Stated on an official page", icon: "check", tone: "border-primary/40 bg-primary/5 text-primary" },
  estimated: { label: "Estimate", icon: "clock", tone: "border-amber/60 bg-amber/10 text-[#7a5718]" },
  user_reported: { label: "Reported by a user", icon: "user", tone: "border-amber/60 bg-amber/10 text-[#7a5718]" },
  expired: { label: "Passed", icon: "clock", tone: "border-control bg-background" },
};

export async function StatusTag({ status }: { status: keyof typeof labels }) {
  const t = await getT();
  const { label, icon, tone } = labels[status];
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-[6px] border px-2 py-0.5 text-xs font-semibold ${tone}`}>
      <Icon name={icon} className="h-3.5 w-3.5" /> {t(label)}
    </span>
  );
}
