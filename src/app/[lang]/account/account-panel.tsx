"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "@/components/link";
import { inputClass, labelClass, PrimaryButton } from "@/components/form";
import { Icon, IconBadge, type IconName } from "@/components/icons";
import { OutcomeSharing } from "@/components/outcome-sharing";
import { Rows } from "@/components/rows";
import { Button } from "@/components/ui";
import { useLocale, useT } from "@/i18n/client";
import { useAuth, type SyncStatus } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { operator } from "@/lib/operator";
import { listShared, withdrawOutcomes } from "@/lib/outcomes";
import { studentSync } from "@/lib/student-store";
import { getSupabase } from "@/lib/supabase/browser";

const syncLabels: Record<SyncStatus, { label: string; className: string }> = {
  off: { label: "Saved in this browser only", className: "bg-sand text-foreground/80" },
  blocked: { label: "Not syncing yet", className: "bg-amber/15 text-[#8a6420]" },
  syncing: { label: "Syncing…", className: "bg-primary/10 text-primary" },
  synced: { label: "Synced to your account", className: "bg-[#1b6cb0]/10 text-[#1b6cb0]" },
  error: { label: "Sync problem: retrying on your next change", className: "bg-magenta/10 text-magenta" },
};

export function AccountPanel() {
  const t = useT();
  const auth = useAuth();

  if (!auth.ready) return <div className="mx-auto h-[480px] max-w-3xl animate-pulse rounded-[18px] bg-white/60" />;
  if (!auth.configured || !auth.user) {
    return (
      <div className="navy-band grid gap-10 rounded-[26px] p-7 text-white md:grid-cols-2 md:gap-16 md:p-12">
        <div className="self-center">
          <h2 className="font-serif text-[28px] font-semibold leading-[1.2] md:text-[36px]">{t("Keep your plan on every device")}</h2>
          <p className="mt-4 max-w-md text-lg leading-[1.55] text-white/85">{t("Sign in to keep your work safe and in sync across devices.")}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button href="/login" variant="light" arrow>{t("Sign in")}</Button>
            <Button href="/plan" variant="outlineLight">{t("Open my plan")}</Button>
          </div>
        </div>
        <Rows dark items={[
          { title: t("Without an account"), text: t("Your shortlist, plan and letters stay in this browser only. Clearing its data deletes them.") },
          { title: t("With an account"), text: t("The same things open on your phone and your computer. You can delete everything at any time.") },
          { title: t("From 16 years"), text: t("Accounts are for people applying to university. If you are younger, use the site without one.") },
        ]} />
      </div>
    );
  }

  const sync = syncLabels[auth.sync];
  const isStudent = auth.profile?.role === "student";
  const canSave = isStudent && !!auth.profile?.birth_date && !auth.tooYoung;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Section icon="user" title={t("Your account")}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-semibold">{auth.user.email}</p>
            <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${sync.className}`}>{t(sync.label)}</span>
          </div>
          <button
            type="button"
            onClick={auth.signOut}
            className="rounded-[18px] border border-line px-4 py-2 font-semibold transition-colors hover:bg-primary hover:text-white"
          >
            {t("Sign out")}
          </button>
        </div>
        {auth.profile?.role === "parent" && (
          <Link href="/parent" className="mt-5 inline-flex items-center gap-2 font-semibold text-primary">
            {t("Go to the parent view")} →
          </Link>
        )}
      </Section>

      {isStudent && <BirthDate />}
      {canSave && <InviteParent />}
      {canSave && <SchoolMembership />}
      {canSave && (
        <Section icon="award" title={t("Your results")}>
          <OutcomeSharing />
        </Section>
      )}
      {isStudent && <YourData />}
    </div>
  );
}

function Section({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return (
    <section className="rounded-[18px] border border-line bg-background p-6 shadow-soft sm:p-8">
      <div className="mb-5 flex items-center gap-4">
        <IconBadge name={icon} />
        <h2 className="font-serif text-2xl font-bold">{title}</h2>
      </div>
      {children}
    </section>
  );
}

/** Joining a school's counsellor dashboard (supabase/migrations/20261103120000_schools.sql). */
function SchoolMembership() {
  const t = useT();
  const auth = useAuth();
  const [school, setSchool] = useState<{ id: string; name: string; verified: boolean } | null | undefined>(undefined);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase || !auth.user) return;
    const { data } = await supabase.from("school_members").select("school_id, schools(id, name, verified)").eq("student_id", auth.user.id).maybeSingle();
    setSchool((data?.schools as unknown as { id: string; name: string; verified: boolean } | null) ?? null);
  }, [auth.user]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function join(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { data, error: failed } = (await getSupabase()?.rpc("join_school", { p_code: code })) ?? { data: null, error: { message: "" } };
    setBusy(false);
    if (failed) {
      setError(
        failed.message.includes("not verified")
          ? t("We haven't checked this school yet, so students can't join. Your counsellor can tell you when it's ready.")
          : failed.message.includes("consent")
          ? t("Accounts are for people aged 16 and over.")
          : t("That code didn't work. Check it with your counsellor."),
      );
      return;
    }
    if ((data as { as?: string })?.as === "staff") setError(t("That's a staff code. You've been added as staff; open the dashboard for schools."));
    setCode("");
    load();
  }

  async function leave() {
    if (!auth.user || !confirm(t("Leave your school? Your counsellor will no longer see your plan."))) return;
    await getSupabase()?.from("school_members").delete().eq("student_id", auth.user.id);
    load();
  }

  if (school === undefined) return null;
  return (
    <Section icon="school" title={t("Your school")}>
      {school ? (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-semibold">
              {school.name}
              {!school.verified && <span className="ml-2 rounded-full bg-sand px-2 py-0.5 text-xs font-semibold text-muted">{t("Not yet verified")}</span>}
            </p>
            <p className="mt-1 max-w-xl text-sm text-muted">
              {t("Your school's counsellors can see your plan: profile and grades, shortlist, applications, tasks, deadlines and drafts. They can't change anything.")}
            </p>
          </div>
          <button type="button" onClick={leave} className="rounded-[18px] border border-control px-4 py-2 text-sm font-semibold hover:border-magenta hover:text-magenta">
            {t("Leave school")}
          </button>
        </div>
      ) : (
        <form onSubmit={join}>
          <p className="max-w-xl text-sm leading-[1.6] text-muted">
            {t("If your school uses GetThatDegree, your counsellor can give you a code. Joining lets them see your plan (not change it) and help you in time. It's your choice and you can leave any time.")}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
              maxLength={8}
              aria-label={t("School code")}
              placeholder="ABCD2345"
              className={`${inputClass} max-w-[200px] font-mono tracking-[0.2em]`}
            />
            <button type="submit" disabled={busy || code.length < 8} className="rounded-full bg-primary px-5 py-2.5 font-semibold text-white hover:bg-primary-hover disabled:opacity-40">
              {t("Join school")}
            </button>
          </div>
          {error && <p className="mt-3 rounded-full bg-magenta/10 px-3 py-2 text-sm text-magenta">{error}</p>}
        </form>
      )}
    </Section>
  );
}

function BirthDate() {
  const t = useT();
  const locale = useLocale();
  const auth = useAuth();
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const saved = auth.profile?.birth_date;

  async function save() {
    const supabase = getSupabase();
    if (!supabase || !auth.user || !value) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").update({ birth_date: value }).eq("id", auth.user.id);
    setFailed(!!error);
    await auth.refresh();
    setSaving(false);
  }

  if (saved) {
    return (
      <Section icon="calendar" title={t("Date of birth")}>
        {auth.tooYoung && (
          <p className="mb-4 rounded-[18px] bg-amber/15 px-4 py-3 leading-[1.6]">
            {t("Accounts are for people aged 16 and over, so we don't save your plan here. You can use the whole site without an account: your plan stays in this browser. You can delete this account below.")}
          </p>
        )}
        <p className="font-semibold">{formatDate(saved, locale)}</p>
        <p className="mt-2 text-sm text-muted">{t("Used only to check your age.")} {t("If it's wrong, write to {email} from the address of this account.", { email: operator.email })}</p>
      </Section>
    );
  }
  return (
    <Section icon="calendar" title={t("Save your plan in your account")}>
      <p className="text-sm leading-[1.6] text-muted">{t("Accounts are for people aged 16 and over.")} {t("Check the date before you save: you can't change it later.")}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        className="mt-5 space-y-5"
      >
        <label className="block">
          <span className={labelClass}>{t("Date of birth")}</span>
          <input type="date" required min="1930-01-01" max={new Date().toISOString().slice(0, 10)} className={`${inputClass} max-w-56`} value={value} onChange={(e) => setValue(e.target.value)} />
        </label>
        <label className="flex max-w-xl items-start gap-3 leading-[1.5]">
          <input type="checkbox" required className="mt-1 h-5 w-5 shrink-0 accent-primary" />
          <span>{t("I agree that GetThatDegree keeps my plan so I can open it on other devices. I can delete it at any time.")}</span>
        </label>
        <PrimaryButton>{saving ? t("Saving…") : t("Save")}</PrimaryButton>
        {failed && <p role="alert" className="text-sm font-semibold text-plum">{t("That didn't work. Please try again.")}</p>}
      </form>
    </Section>
  );
}

/** Sharing with a parent is the student's choice. They can end it here, the parent on /parent. */
function InviteParent() {
  const t = useT();
  const locale = useLocale();
  const auth = useAuth();
  const uid = auth.user?.id;
  const [email, setEmail] = useState("");
  const [parents, setParents] = useState<{ linked: number; pending: boolean } | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error" | "limit">("idle");

  const load = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase || !uid) return;
    const [links, invited] = await Promise.all([
      supabase.from("parent_links").select("parent_id").eq("student_id", uid),
      supabase.from("parental_consents").select("status").eq("student_id", uid).eq("status", "pending"),
    ]);
    setParents({ linked: links.data?.length ?? 0, pending: !!invited.data?.length });
  }, [uid]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function invite() {
    setState("sending");
    const response = await fetch("/api/consent/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ parentEmail: email, locale }),
    });
    setState(response.ok ? "sent" : response.status === 429 ? "limit" : "error");
    load();
  }

  async function stop() {
    if (!uid || !confirm(t("Stop sharing? Your parent will no longer see your plan."))) return;
    const { error } = (await getSupabase()?.from("parent_links").delete().eq("student_id", uid)) ?? { error: true };
    setState(error ? "error" : "idle");
    load();
  }

  if (!parents) return null;
  return (
    <Section icon="user" title={t("Share with a parent")}>
      {parents.linked > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="flex items-center gap-2 font-semibold text-primary"><Icon name="check" className="h-5 w-5" /> {t("Your parent can see your plan.")}</p>
          <button type="button" onClick={stop} className="rounded-full border border-control px-4 py-2 font-semibold hover:border-magenta hover:text-magenta">{t("Stop sharing")}</button>
        </div>
      ) : (
        <>
          <p className="text-sm leading-[1.6] text-muted">{t("If you want, a parent can see your plan. They can't change it, and you can stop at any time.")}</p>
          {state === "sent" ? (
            <p className="mt-4 rounded-[18px] bg-primary/[0.06] px-4 py-3 text-sm">{t("Done! We've emailed {email}. Ask them to open the link and accept.", { email })}</p>
          ) : (
            <>
              {parents.pending && <p className="mt-4 rounded-[18px] bg-primary/[0.06] px-4 py-3 text-sm">{t("Your invitation is waiting. Your parent can accept it after signing in to GetThatDegree.")}</p>}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  invite();
                }}
                className="mt-5 flex flex-wrap items-end gap-3"
              >
                <label className="block flex-1">
                  <span className={labelClass}>{t("Parent's email")}</span>
                  <input type="email" required maxLength={254} className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
                <PrimaryButton>{state === "sending" ? t("Sending…") : parents.pending ? t("Send again") : t("Invite")}</PrimaryButton>
              </form>
            </>
          )}
        </>
      )}
      {(state === "error" || state === "limit") && (
        <p role="alert" className="mt-3 text-sm font-semibold text-plum">
          {state === "limit" ? t("You've asked a few times today already. Please try again tomorrow.") : t("That didn't work. Please try again.")}
        </p>
      )}
    </Section>
  );
}

function YourData() {
  const t = useT();
  const auth = useAuth();
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function download() {
    setBusy(true);
    const shared = await listShared();
    setBusy(false);
    // Not switched on means there is no such table, so there is nothing of theirs in it.
    const sharedForFigures = shared.ok ? shared.data : shared.code === "not_configured" ? [] : null;
    setMessage(sharedForFigures ? null : { error: true, text: t("The file has your plan, but we couldn't load the results you share for the anonymous figures. Try again later for a complete file.") });
    const blob = new Blob([JSON.stringify({ email: auth.user?.email, exportedAt: new Date().toISOString(), data: studentSync.get(), sharedForFigures }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "getthatdegree-data.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function deleteCloud() {
    if (!auth.user || !confirm(t("Delete your plan and results from your account and from this browser, and the copy for the anonymous figures? This can't be undone. Download your data first if you want to keep it."))) return;
    setBusy(true);
    const shared = await withdrawOutcomes();
    const gone = shared.ok || shared.code === "not_configured";
    const failed = !gone || (await getSupabase()?.from("student_state").delete().eq("user_id", auth.user.id))?.error;
    setBusy(false);
    if (failed) return setMessage({ error: true, text: t("Something went wrong and not everything was deleted. Try again.") });
    // Otherwise the next sync would upload this browser's copy again.
    studentSync.replace({});
    setMessage({ error: false, text: t("Your plan is deleted. Your account is still open.") });
  }

  async function deleteAccount() {
    if (!confirm(t("Delete your account and everything in it, also from this browser? This can't be undone. Download your data first if you want to keep it."))) return;
    setBusy(true);
    const gone = await fetch("/api/account/delete", { method: "POST" }).then((r) => r.ok, () => false);
    setBusy(false);
    if (!gone) return setMessage({ error: true, text: t("Something went wrong and your account wasn't deleted. Try again or write to {email}.", { email: operator.email }) });
    // Sign out first, so the empty plan isn't sent to an account that no longer exists.
    await auth.signOut();
    studentSync.replace({});
  }

  return (
    <Section icon="bookmark" title={t("Your data")}>
      <p className="text-sm leading-[1.6] text-muted">{t("Your data is stored in the EU. You can see it, and so can a parent you linked and the counsellors of a school you joined.")} {t("The file holds your whole plan, your results and the copy you share for the anonymous figures.")}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" disabled={busy} onClick={download} className="disabled:opacity-40 rounded-full border border-control px-4 py-2 font-semibold hover:border-primary hover:text-primary">
          {t("Download my data")}
        </button>
        <button type="button" disabled={busy} onClick={deleteCloud} className="disabled:opacity-40 rounded-full border border-magenta/60 px-4 py-2 font-semibold text-magenta hover:bg-magenta/5">
          {t("Delete my plan")}
        </button>
        <button type="button" disabled={busy} onClick={deleteAccount} className="disabled:opacity-40 rounded-full bg-magenta px-4 py-2 font-semibold text-white hover:opacity-90">
          {t("Delete my account")}
        </button>
      </div>
      <p role={message?.error ? "alert" : "status"} className={`text-sm ${message ? "mt-3" : ""} ${message?.error ? "font-semibold text-magenta" : "text-muted"}`}>
        {message?.text}
      </p>
    </Section>
  );
}
