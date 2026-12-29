"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { inputClass, labelClass, PrimaryButton } from "@/components/form";
import { Icon } from "@/components/icons";
import { useT } from "@/i18n/client";
import { getSupabase } from "@/lib/supabase/browser";

type Step = { at: "loading" | "start" | "error" } | { at: "enrol"; factorId: string; qr: string; secret: string } | { at: "verify"; factorId: string };

/** Second factor for staff. The server checks the result again on every request. */
export function MfaScreen() {
  const t = useT();
  const router = useRouter();
  const [step, setStep] = useState<Step>({ at: "loading" });
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    getSupabase()
      ?.auth.mfa.listFactors()
      .then(({ data, error: failed }) => {
        if (!current) return;
        const factor = data?.totp[0];
        setStep(failed ? { at: "error" } : factor ? { at: "verify", factorId: factor.id } : { at: "start" });
      });
    return () => {
      current = false;
    };
  }, []);

  async function enrol() {
    const mfa = getSupabase()?.auth.mfa;
    if (!mfa) return;
    setBusy(true);
    setError(null);
    // An earlier attempt that was never confirmed would block a new one.
    const { data: factors } = await mfa.listFactors();
    for (const f of factors?.all ?? []) if (f.status === "unverified") await mfa.unenroll({ factorId: f.id });
    const { data, error: failed } = await mfa.enroll({ factorType: "totp" });
    setBusy(false);
    if (failed) setError(t("That didn't work. Please try again."));
    else setStep({ at: "enrol", factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  }

  async function verify(factorId: string) {
    const mfa = getSupabase()?.auth.mfa;
    if (!mfa) return;
    setBusy(true);
    setError(null);
    const { error: failed } = await mfa.challengeAndVerify({ factorId, code: code.trim() });
    setBusy(false);
    if (failed) {
      setCode("");
      return setError(t("That code didn't work. Wait for the next one and try again."));
    }
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-lg rounded-[18px] border border-line bg-background p-7 md:p-9">
      <Icon name="user" className="h-8 w-8 text-primary" />
      <h2 className="mt-4 font-serif text-2xl font-bold">{step.at === "verify" ? t("Enter your code") : t("Protect your account first")}</h2>
      {step.at === "loading" && (
        <p role="status" className="mt-3 text-muted">
          {t("Loading")}…
        </p>
      )}
      {step.at === "error" && (
        <p role="alert" className="mt-3">
          {t("We couldn't check your account. Reload the page to try again.")}
        </p>
      )}
      {step.at === "start" && (
        <>
          <p className="mt-3 leading-[1.6]">{t("People who can change admissions data sign in with a second step: a code from an authenticator app on their phone.")}</p>
          <button
            type="button"
            disabled={busy}
            onClick={enrol}
            className="mt-6 h-12 rounded-[18px] bg-primary px-6 font-semibold text-white hover:bg-primary-hover disabled:opacity-40"
          >
            {t("Set up an authenticator app")}
          </button>
        </>
      )}
      {step.at === "enrol" && (
        <div className="mt-4 space-y-4">
          <p>{t("Scan this with your authenticator app, then type the 6-digit code it shows.")}</p>
          {/* eslint-disable-next-line @next/next/no-img-element -- a data URI made for this session */}
          <img src={step.qr} alt={t("QR code for your authenticator app")} width={200} height={200} className="rounded-[18px] border border-line bg-white p-2" />
          <p className="text-sm">
            {t("Can't scan it? Type this key:")} <code className="break-all font-semibold">{step.secret}</code>
          </p>
        </div>
      )}
      {(step.at === "enrol" || step.at === "verify") && (
        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!busy) void verify(step.factorId);
          }}
        >
          <label className="block">
            <span className={labelClass}>{t("6-digit code")}</span>
            <input
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              className={`${inputClass} text-xl tracking-[0.3em]`}
            />
          </label>
          <PrimaryButton>{busy ? t("Checking…") : t("Continue")}</PrimaryButton>
        </form>
      )}
      {error && (
        <p role="alert" className="mt-4 flex items-center gap-2 text-sm font-semibold text-plum">
          <Icon name="alert" className="h-4 w-4 shrink-0" /> {error}
        </p>
      )}
    </div>
  );
}
