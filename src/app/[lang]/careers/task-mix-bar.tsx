"use client";

import { useT } from "@/i18n/client";

/** Share of a career's main tasks that stay human, get AI help, or are largely automated. Neutral colours on purpose. */
export function TaskMixBar({ mix, compact = false }: { mix: { human: number; assisted: number; automated: number }; compact?: boolean }) {
  const t = useT();
  const parts = [
    { key: "human", label: t("Mostly human"), value: mix.human, className: "bg-navy" },
    { key: "assisted", label: t("AI-assisted"), value: mix.assisted, className: "bg-[#3f6fa8]" },
    { key: "automated", label: t("Largely automated"), value: mix.automated, className: "bg-[#cadff5]" },
  ];
  return (
    <div>
      {!compact && <p className="mb-2 text-sm font-semibold">{t("How AI may change the main tasks")}</p>}
      <div className="flex h-2.5 overflow-hidden rounded-full bg-black/5" role="img" aria-label={parts.map((p) => `${p.label} ${Math.round(p.value * 100)}%`).join(", ")}>
        {parts.map((p) => (
          <span key={p.key} className={p.className} style={{ width: `${p.value * 100}%` }} />
        ))}
      </div>
      <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-muted">
        {parts.map((p) => (
          <span key={p.key} className="inline-flex items-center gap-1">
            <span aria-hidden className={`inline-block h-2 w-2 rounded-full ${p.className}`} />
            {p.label}
          </span>
        ))}
      </p>
    </div>
  );
}
