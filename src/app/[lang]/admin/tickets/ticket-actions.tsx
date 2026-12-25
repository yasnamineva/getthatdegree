"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { inputClass, labelClass } from "@/components/form";
import { useT } from "@/i18n/client";
import { callAdmin } from "../call";

export function TicketActions({ id, status }: { id: string; status: string }) {
  const t = useT();
  const router = useRouter();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function update(next: "in_progress" | "resolved" | "dismissed") {
    if (next !== "in_progress" && note.trim().length < 10) return setError(t("Write what you found first, in at least 10 characters."));
    setBusy(true);
    setError(null);
    const result = await callAdmin(`tickets/${id}`, "PATCH", { status: next, ...(note.trim().length >= 10 && { resolution: note }) });
    setBusy(false);
    if (!result.ok) return setError(result.message ? t(result.message) : t("That didn't work and nothing is confirmed. Reload the page to see where it stands."));
    router.refresh();
  }

  const button = "h-11 rounded-[18px] border border-primary px-4 text-sm font-semibold text-primary hover:bg-primary hover:text-white disabled:opacity-40";
  return (
    <div className="mt-5 border-t border-line pt-5">
      <label className="block">
        <span className={labelClass}>{t("What did you find?")}</span>
        <textarea rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} className={`${inputClass} !h-auto py-3`} />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        {status === "open" && (
          <button type="button" disabled={busy} onClick={() => update("in_progress")} className={button}>
            {t("I'm on it")}
          </button>
        )}
        <button type="button" disabled={busy} onClick={() => update("resolved")} className={button}>
          {t("Resolved")}
        </button>
        <button type="button" disabled={busy} onClick={() => update("dismissed")} className={button}>
          {t("Not a problem")}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm font-semibold text-plum">
          {error}
        </p>
      )}
    </div>
  );
}
