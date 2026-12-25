"use client";

import Link from "@/components/link";
import { useStudent } from "@/lib/student-store";
import { useT } from "@/i18n/client";

export function ResultLink() {
  const { assessment } = useStudent();
  const t = useT();
  if (!assessment) return null;
  return (
    <Link href="/discover/results" className="text-base font-semibold text-foreground underline decoration-black/40 underline-offset-4 hover:decoration-black">
      {t("Or see your last results ({code})", { code: assessment.code.join("") })}
    </Link>
  );
}
