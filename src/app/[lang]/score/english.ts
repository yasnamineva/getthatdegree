"use client";

import { useMemo } from "react";
import { useLocale, useT } from "@/i18n/client";
import type { T } from "@/i18n/translate";
import { scoreNames } from "@/lib/score-names";

/** `t()` that also knows the names of specialities and exams in English. */
export function useScoreT(): T {
  const t = useT();
  const locale = useLocale();
  return useMemo(() => (locale === "en" ? (key, vars) => scoreNames[key] ?? t(key, vars) : t), [t, locale]);
}
