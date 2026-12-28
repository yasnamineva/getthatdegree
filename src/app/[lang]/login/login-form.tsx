"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "@/components/link";
import { inputClass, labelClass, PrimaryButton } from "@/components/form";
import { Icon } from "@/components/icons";
import { useHref, useLocale, useT } from "@/i18n/client";
import { useAuth } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase/browser";

export function LoginForm() {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const router = useRouter();
  const params = useSearchParams();
  const { configured, user, ready } = useAuth();
  const [email, setEmail] = useState("");
  // Only same-site app paths, e.g. /counsellor; anything else falls back to the account page.
  const nextParam = params.get("next");
  const next = nextParam && /^\/[a-z0-9/-]*$/.test(nextParam) && !nextParam.startsWith("//") ? nextParam : "/account";
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [problem, setProblem] = useState(
    params.get("error")
      ? t("This sign-in link didn't work. It may be used, out of date, or opened in a different browser. Ask for a new one below and open the newest email.")
      : "",
  );

  useEffect(() => {
    if (ready && user) router.replace(href(next));
  }, [ready, user, router, href, next]);

  const callback = () => `${window.location.origin}/api/auth/callback?next=/${locale}${next}`;

  async function sendLink() {
    const supabase = getSupabase();
    if (!supabase || !email.trim()) return;
    setState("sending");
    setProblem("");
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: callback(), data: { locale } },
    });
    if (!error) return setState("sent");
    setState("idle");
    const wait = error.message.match(/after (\d+) seconds?/)?.[1];
    setProblem(
      wait
        ? t("We've just sent you a link. Check your email, or ask for a new one in {seconds} seconds.", { seconds: wait })
        : error.status === 429
          ? t("Too many sign-in emails were requested. Please try again in an hour.")
          : t("That didn't work. Please try again."),
    );
  }

  async function google() {
    await getSupabase()?.auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback() } });
  }

  if (!configured) {
    return (
      <div className="mx-auto max-w-md rounded-[18px] border border-line bg-background p-8 text-center">
        <Icon name="alert" className="mx-auto h-8 w-8 text-magenta" />
        <p className="mt-4">{t("Accounts aren't switched on yet. Everything you do is saved in this browser for now.")}</p>
        <Link href="/signup" className="mt-6 inline-block font-semibold text-primary underline underline-offset-4">
          {t("Continue without an account")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md rounded-[18px] border border-line bg-background p-8 shadow-soft">
      {state === "sent" ? (
        <div className="step-in text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/[0.08] text-primary">
            <Icon name="check" className="h-7 w-7" />
          </span>
          <h2 className="mt-4 font-serif text-2xl font-bold">{t("Check your email")}</h2>
          <p className="mt-2 text-muted">{t("We sent a sign-in link to {email}. It works once and expires in an hour.", { email })}</p>
          <button type="button" onClick={() => setState("idle")} className="mt-6 font-semibold text-primary hover:underline">
            {t("Use a different email")}
          </button>
        </div>
      ) : (
        <>
          <button
            type="button"
            onClick={google}
            className="flex h-12 w-full items-center justify-center gap-3 rounded-[18px] border border-line font-semibold transition-colors hover:bg-sand"
          >
            <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5">
              <path fill="#4285F4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.2a5.3 5.3 0 0 1-2.3 3.5v2.9h3.7c2.2-2 3.4-5 3.4-8.5z" />
              <path fill="#34A853" d="M12 23.5c3.1 0 5.7-1 7.6-2.8l-3.7-2.9c-1 .7-2.4 1.1-3.9 1.1-3 0-5.6-2-6.5-4.8H1.7v3A11.5 11.5 0 0 0 12 23.5z" />
              <path fill="#FBBC05" d="M5.5 14.1a6.9 6.9 0 0 1 0-4.3v-3H1.7a11.5 11.5 0 0 0 0 10.3z" />
              <path fill="#EA4335" d="M12 4.6c1.7 0 3.2.6 4.4 1.7l3.3-3.3A11.5 11.5 0 0 0 1.7 6.8l3.8 3C6.4 6.6 9 4.6 12 4.6z" />
            </svg>
            {t("Continue with Google")}
          </button>
          <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-[0.12em] text-muted">
            <span className="h-px flex-1 bg-black/15" />
            {t("or")}
            <span className="h-px flex-1 bg-black/15" />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendLink();
            }}
            className="space-y-4"
          >
            <label className="block">
              <span className={labelClass}>{t("Email")}</span>
              <input type="email" required autoComplete="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            {problem && (
              <p role="alert" className="text-sm font-semibold text-plum">
                {problem}
              </p>
            )}
            <PrimaryButton>{state === "sending" ? t("Sending…") : t("Email me a sign-in link")}</PrimaryButton>
          </form>
          <p className="mt-6 text-xs leading-[1.6] text-muted">
            {t("No password needed. Under 14? We'll ask a parent to agree before we save your data, as Bulgarian law requires.")}
          </p>
        </>
      )}
    </div>
  );
}
