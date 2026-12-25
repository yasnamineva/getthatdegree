"use client";

import Link from "@/components/link";
import { useState, type CSSProperties } from "react";
import { Chip } from "@/components/form";
import { Icon, type IconName } from "@/components/icons";
import { ArrowIcon } from "@/components/ui";
import { kindLabels, prepTests, type TestKind } from "@/lib/test-prep";
import { useT } from "@/i18n/client";

const kindIcons: Record<TestKind, IconName> = { english: "language", language: "globe", admission: "pencil" };
const kindAccent: Record<TestKind, string> = { english: "text-primary", language: "text-magenta", admission: "text-primary" };

export function TestLibrary() {
  const t = useT();
  const [kind, setKind] = useState<TestKind | "all">("all");
  const shown = prepTests.filter((t) => kind === "all" || t.kind === kind);

  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label={t("Filter tests")}>
        <Chip selected={kind === "all"} onClick={() => setKind("all")}>
          {t("All tests")}
        </Chip>
        {(Object.keys(kindLabels) as TestKind[]).map((k) => (
          <Chip key={k} selected={kind === k} onClick={() => setKind(k)}>
            {t(kindLabels[k])}
          </Chip>
        ))}
      </div>
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((test, i) => (
          <li key={test.id} className="rise-in" style={{ "--i": Math.min(i, 9) } as CSSProperties}>
            <Link
              href={`/tests/${test.id}`}
              className="group flex h-full flex-col rounded-[18px] border border-line bg-background p-6 transition-all duration-200 ease-in-out hover:shadow-[0_10px_24px_-12px_rgba(43,45,74,0.45)]"
            >
              <span className={`flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] ${kindAccent[test.kind]}`}>
                <Icon name={kindIcons[test.kind]} className="h-4 w-4" />
                {t(test.language ?? kindLabels[test.kind])}
              </span>
              <span className="mt-3 font-serif text-xl font-bold leading-snug transition-colors group-hover:text-primary-hover">{test.name}</span>
              <span className="mt-2 text-sm leading-[1.5] text-muted">{t(test.measures)}</span>
              <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm">
                <div>
                  <dt className="text-xs text-muted">{t("Fee")}</dt>
                  <dd className="font-semibold">{test.costEur ? `≈ €${test.costEur}` : t("See site")}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">{t("Results")}</dt>
                  <dd className="font-semibold">~{test.resultsDays === 1 ? t("1 day") : t("{n} days", { n: test.resultsDays })}</dd>
                </div>
              </dl>
              <span className="mt-auto flex items-center gap-1 pt-5 text-sm font-semibold text-primary">
                {t("Details")}
                <ArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
