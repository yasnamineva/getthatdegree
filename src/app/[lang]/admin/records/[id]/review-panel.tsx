"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChoiceCard, inputClass, labelClass, PrimaryButton } from "@/components/form";
import { useT } from "@/i18n/client";
import type { RecordStatus } from "@/lib/evidence";
import { callAdmin } from "../../call";

const choices = [
  { id: "approve", title: "Approve", text: "I compared every value with its official page and they match.", icon: "check" },
  { id: "request_research", title: "Ask for more research", text: "Something is missing or unclear. The record goes back to the researcher.", icon: "book" },
  { id: "reject", title: "Reject", text: "The values are wrong. After the next deploy the site stops showing them.", icon: "alert" },
] as const;

/** Hides what this person can't do; the server and the database decide again. */
export function ReviewPanel({
  programmeId,
  reviewId,
  status,
  admin,
  own,
  blocked,
}: {
  programmeId: string;
  reviewId: string;
  status: RecordStatus;
  admin: boolean;
  own: boolean;
  blocked: boolean;
}) {
  const t = useT();
  const router = useRouter();
  const [decision, setDecision] = useState<(typeof choices)[number]["id"] | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send(path: string, body?: unknown) {
    setBusy(true);
    setError(null);
    const result = await callAdmin(path, "POST", body);
    setBusy(false);
    if (!result.ok) return setError(result.message ? t(result.message) : t("That didn't work and nothing is confirmed. Reload the page to see where it stands."));
    router.refresh();
  }

  const problem = error && (
    <p role="alert" className="mt-4 break-words font-semibold text-plum">
      {error}
    </p>
  );

  if (status === "draft" || status === "researching" || status === "stale")
    return (
      <section className="rounded-[18px] border border-line bg-background p-5 md:p-7">
        <h2 className="font-serif text-xl font-bold">{t("Ready for review?")}</h2>
        <p className="mt-2">{blocked ? t("Fix the blocking problems first.") : t("An admin who didn't write or submit it will decide.")}</p>
        <button
          type="button"
          disabled={busy || blocked}
          onClick={() => send(`programmes/${programmeId}/submit-review`)}
          className="mt-5 h-12 rounded-[18px] bg-primary px-6 font-semibold text-white hover:bg-primary-hover disabled:opacity-40"
        >
          {busy ? t("Sending…") : t("Submit for review")}
        </button>
        {problem}
      </section>
    );

  if (status !== "needs_review") return null;
  if (!admin) return <p className="rounded-[18px] border border-line bg-background p-6">{t("This record is waiting for an admin to decide.")}</p>;

  return (
    <section className="rounded-[18px] border border-line bg-background p-5 md:p-7">
      <h2 className="font-serif text-xl font-bold">{t("Your decision")}</h2>
      {own && <p className="mt-2">{t("You wrote or submitted this version, so another admin has to approve it.")}</p>}
      {blocked && <p className="mt-2">{t("It has blocking problems, so it can't be approved yet.")}</p>}
      <form
        className="mt-5 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (busy) return;
          if (!decision) return setError(t("Choose a decision first."));
          void send(`reviews/${reviewId}/decision`, { decision, reason });
        }}
      >
        <div role="group" aria-label={t("Your decision")} className="grid gap-3">
          {choices
            .filter((c) => c.id !== "approve" || !(own || blocked))
            .map((c) => (
              <ChoiceCard key={c.id} selected={decision === c.id} onClick={() => setDecision(c.id)} title={t(c.title)} text={t(c.text)} icon={c.icon} />
            ))}
        </div>
        <label className="block">
          <span className={labelClass}>{t("Reason (required, at least 10 characters)")}</span>
          <textarea
            required
            minLength={10}
            maxLength={1000}
            rows={4}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className={`${inputClass} !h-auto py-3`}
          />
        </label>
        <PrimaryButton>{busy ? t("Saving…") : t("Save decision")}</PrimaryButton>
      </form>
      {problem}
    </section>
  );
}
