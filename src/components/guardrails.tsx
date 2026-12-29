"use client";

import { Icon } from "@/components/icons";
import { WithTerms } from "@/components/terms";
import type { Guardrail } from "@/lib/guardrails";
import { useT } from "@/i18n/client";

/** Rules of the application systems that the student's plan breaks or may break. */
export function Guardrails({ items }: { items: Guardrail[] }) {
  const t = useT();
  if (items.length === 0) return null;
  return (
    <section aria-label={t("Check your plan")} className="rounded-[18px] border border-magenta bg-background p-5 md:p-6">
      <h2 className="flex items-center gap-2.5 font-serif text-xl font-bold">
        <Icon name="alert" className="h-5 w-5 shrink-0 text-magenta" />
        {t("Check your plan")}
      </h2>
      <ul className="mt-3 space-y-3 text-[15px] leading-[1.6]">
        {items.map((g) => (
          <li key={g.id}>
            <WithTerms text={t(g.text, g.vars && Object.fromEntries(Object.entries(g.vars).map(([k, v]) => [k, typeof v === "string" ? t(v) : v])))} />
            {g.source && (
              <>
                {" "}
                <a href={g.source} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-2">
                  {t("Official page")} ↗
                </a>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
