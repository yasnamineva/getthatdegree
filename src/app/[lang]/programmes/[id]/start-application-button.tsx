"use client";

import Link from "@/components/link";
import { canStartApplication, useStudent } from "@/lib/student-store";
import { useT } from "@/i18n/client";

export function StartApplicationButton({ programmeId }: { programmeId: string }) {
  const state = useStudent();
  const t = useT();
  const started = state.applications.some((a) => a.programmeId === programmeId);
  const check = canStartApplication(state, programmeId);

  if (started) {
    return (
      <Link
        href={`/applications/${programmeId}`}
        className="bg-primary px-5 py-3 text-center rounded-full text-base font-semibold text-white hover:bg-primary-hover"
      >
        {t("Open application workspace")}
      </Link>
    );
  }

  return (
    <div>
      {check.ok ? (
        // The next screen shows the draft checklist; nothing is created until the student confirms there.
        <Link href={`/applications/${programmeId}`} className="block w-full rounded-full bg-primary px-5 py-3 text-center text-base font-semibold text-white transition-colors hover:bg-primary-hover">
          {t("Start application")}
        </Link>
      ) : (
        <button type="button" disabled className="w-full cursor-not-allowed rounded-full bg-line px-5 py-3 text-base font-semibold text-muted">
          {t("Start application")}
        </button>
      )}
      {!check.ok && (
        <p className="mt-2 text-xs text-muted">
          {t(check.reason)}.{" "}
          {!state.packageId && (
            <Link href="/packages" className="text-primary underline underline-offset-2">
              {t("See packages")}
            </Link>
          )}
        </p>
      )}
    </div>
  );
}
