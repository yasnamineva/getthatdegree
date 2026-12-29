"use client";

import { Rows } from "@/components/rows";
import { programmeName } from "@/lib/programme-name";
import { useCallback, useEffect, useMemo, useState } from "react";
import { inputClass, labelClass, selectClass } from "@/components/form";
import { programmes } from "@/lib/catalog";
import { buildDigest, digestHtml } from "@/lib/digest";
import { Icon } from "@/components/icons";
import { Button } from "@/components/ui";
import { useLocale, useT } from "@/i18n/client";
import { useAuth } from "@/lib/auth";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { getCareer } from "@/lib/careers";
import { formatDate } from "@/lib/format";
import { statusLabel } from "@/lib/application-status";
import { datesToConfirm, nextDeadline } from "@/lib/deadlines";
import { completeState, type StudentState } from "@/lib/student-state";
import { getSupabase } from "@/lib/supabase/browser";
import { isOpenApplication } from "@/lib/tasks";
import { FamilyBudget } from "./family-budget";

type Request = { id: string; status: "pending" | "granted" | "revoked"; requested_at: string; student_id: string };
type Child = { id: string; state: StudentState; updatedAt: string | null };

export function ParentView() {
  const t = useT();
  const auth = useAuth();
  const [requests, setRequests] = useState<Request[]>([]);
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase || !auth.user) return setLoading(false);
    const [{ data: reqs }, { data: links }] = await Promise.all([
      supabase.from("parental_consents").select("id, status, requested_at, student_id").order("requested_at", { ascending: false }),
      supabase.from("parent_links").select("student_id").eq("parent_id", auth.user.id),
    ]);
    setRequests((reqs as Request[]) ?? []);
    const ids = (links ?? []).map((l) => l.student_id as string);
    const { data: states } = ids.length
      ? await supabase.from("student_state").select("user_id, state, updated_at").in("user_id", ids)
      : { data: [] as { user_id: string; state: Partial<StudentState>; updated_at: string }[] };
    setChildren(
      ids.map((id) => {
        const row = states?.find((s) => s.user_id === id);
        return { id, state: completeState(row?.state), updatedAt: row?.updated_at ?? null };
      }),
    );
    setLoading(false);
  }, [auth.user]);

  useEffect(() => {
    // Loads from Supabase once the session is known; state updates happen after the awaits.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (auth.ready) load();
  }, [auth.ready, load]);

  async function decide(id: string, decision: "granted" | "revoked") {
    await fetch("/api/consent/decide", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, decision }) });
    load();
  }

  if (!auth.ready || loading) return <div className="mx-auto h-[420px] max-w-3xl animate-pulse rounded-[18px] bg-white/60" />;
  if (!auth.user) {
    return (
      <div className="navy-band grid gap-10 rounded-[26px] p-7 text-white md:grid-cols-2 md:gap-16 md:p-12">
        <div className="self-center">
          <h2 className="font-serif text-3xl font-bold leading-tight">{t("See your child's plan")}</h2>
          <p className="mt-4 leading-[1.6] text-white/80">{t("Sign in with the email your child gave us to see their request.")}</p>
          <div className="mt-6">
            <Button href="/login" variant="light" arrow>{t("Sign in")}</Button>
          </div>
        </div>
        <Rows dark items={[
          { title: t("Your child invites you"), text: t("They enter your email in their account. You get a request there.") },
          { title: t("You agree or refuse"), text: t("You can change your mind at any time.") },
          { title: t("You follow the plan"), text: t("Shortlist, applications and deadlines, on one page.") },
        ]} />
      </div>
    );
  }

  const pending = requests.filter((r) => r.status === "pending");

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      {children.length > 0 && <DigestSettings child={children[0]} />}
      {pending.length > 0 && (
        <section className="navy-band rounded-[18px] p-6 text-white shadow-soft sm:p-8">
          <h2 className="font-serif text-2xl font-bold">{t("Your child is asking for your consent")}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-[1.6] text-white/80">
            {t("GetThatDegree helps students choose careers and universities and organise their applications. Because your child is under 14, we only store their data in their account once you agree. You'll be able to see their progress (read-only), and you can withdraw consent at any time.")}
          </p>
          <ul className="mt-6 space-y-3">
            {pending.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-white/10 px-4 py-3">
                <span className="text-sm">{t("Request from {date}", { date: new Date(r.requested_at).toLocaleDateString() })}</span>
                <span className="flex gap-2">
                  <button type="button" onClick={() => decide(r.id, "granted")} className="rounded-full bg-white px-4 py-2 font-semibold text-primary">
                    {t("I agree")}
                  </button>
                  <button type="button" onClick={() => decide(r.id, "revoked")} className="rounded-full border border-white/60 px-4 py-2 font-semibold">
                    {t("Decline")}
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {children.length === 0 && pending.length === 0 ? (
        <p className="rounded-[18px] border border-dashed border-control bg-background p-8 text-center text-muted">
          {t("No linked students yet. When your child asks for your consent, the request appears here.")}
        </p>
      ) : (
        children.map((c) => <ChildSummary key={c.id} child={c} onWithdraw={() => {
          const r = requests.find((x) => x.student_id === c.id && x.status === "granted");
          if (r && confirm(t("Withdraw consent? Your child's data will stop syncing to their account."))) decide(r.id, "revoked");
        }} />)
      )}
    </div>
  );
}

function ChildSummary({ child, onWithdraw }: { child: Child; onWithdraw: () => void }) {
  const t = useT();
  const locale = useLocale();
  const s = child.state;
  const applications = s.applications;
  const today = new Date().toISOString().slice(0, 10);
  const open = applications.filter(isOpenApplication);
  const toConfirm = new Set(datesToConfirm(open.map((a) => a.programmeId), today).filter((d) => d.label === "Application deadline").map((d) => d.universityName));
  const deadlines = open
    .map((a) => {
      const p = getProgramme(a.programmeId);
      const d = p && nextDeadline(p, today);
      return p && d ? { p, d } : null;
    })
    .filter((x) => x !== null)
    .sort((a, b) => a.d.date.localeCompare(b.d.date))
    .slice(0, 4);

  return (
    <section className="rounded-[18px] border border-line bg-background p-6 shadow-soft sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold">{s.profile?.name?.split(" ")[0] || t("Your child")}</h2>
          {child.updatedAt && <p className="text-sm text-muted">{t("Last active {date}", { date: formatDate(child.updatedAt.slice(0, 10), locale) })}</p>}
        </div>
        <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold">{t("Read-only")}</span>
      </div>
      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        <Stat label={t("Shortlisted programmes")} value={String(s.shortlist?.length ?? 0)} />
        <Stat label={t("Applications")} value={String(applications.length)} />
        <Stat label={t("Saved careers")} value={String(s.savedCareers?.length ?? 0)} />
      </dl>
      {s.savedCareers && s.savedCareers.length > 0 && (
        <p className="mt-5 text-sm">
          <span className="font-semibold">{t("Careers they're exploring")}:</span>{" "}
          {s.savedCareers.map((id) => getCareer(id)).filter((c) => c !== undefined).map((c) => t(c.title)).join(", ")}
        </p>
      )}
      {applications.length > 0 && (
        <ul className="mt-5 divide-y divide-line border-y border-line">
          {applications.map((a) => {
            const p = getProgramme(a.programmeId);
            if (!p) return null;
            return (
              <li key={a.programmeId} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span>
                  <span className="font-semibold">{getUniversity(p.universityId).name}</span> · {programmeName(p, t)}
                </span>
                <span className="rounded-full bg-primary/[0.08] px-2.5 py-0.5 text-xs font-semibold text-primary">{t(statusLabel(a))}</span>
              </li>
            );
          })}
        </ul>
      )}
      {deadlines.length > 0 && (
        <div className="mt-5">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Icon name="calendar" className="h-4 w-4 text-primary" /> {t("Next deadlines")}
          </p>
          <ul className="mt-2 space-y-1 text-sm text-foreground/80">
            {deadlines.map(({ p, d }) => (
              <li key={p.id}>
                {formatDate(d.date, locale)} · {getUniversity(p.universityId).name}: {t(d.label)}
              </li>
            ))}
          </ul>
        </div>
      )}
      {toConfirm.size > 0 && (
        <p className="mt-5 text-sm">
          <span className="font-semibold">{t("Deadlines still to confirm")}:</span> {[...toConfirm].join(", ")}. {t("Check the official sites together.")}
        </p>
      )}
      <FamilyBudget state={s} />
      <Suggestions studentId={child.id} />
      <button type="button" onClick={onWithdraw} className="mt-6 text-sm font-semibold text-muted hover:text-magenta">
        {t("Withdraw consent")}
      </button>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[18px] bg-sand p-4">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 font-serif text-2xl font-bold">{value}</dd>
    </div>
  );
}

type Suggestion = { id: string; programme_id: string; note: string | null; status: "pending" | "accepted" | "declined" };

/** "Parent suggests, student decides" (after SCOIR). */
function Suggestions({ studentId }: { studentId: string }) {
  const t = useT();
  const auth = useAuth();
  const [list, setList] = useState<Suggestion[]>([]);
  const [programmeId, setProgrammeId] = useState("");
  const [note, setNote] = useState("");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    const { data } = (await getSupabase()?.from("parent_suggestions").select("id, programme_id, note, status").eq("student_id", studentId).order("created_at", { ascending: false })) ?? {};
    setList((data as Suggestion[]) ?? []);
  }, [studentId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function suggest() {
    if (!programmeId || !auth.user) return;
    const { error: insertError } = (await getSupabase()
      ?.from("parent_suggestions")
      .insert({ parent_id: auth.user.id, student_id: studentId, programme_id: programmeId, note: note.trim() || null })) ?? { error: true };
    setError(Boolean(insertError));
    if (!insertError) {
      setProgrammeId("");
      setNote("");
      setOpen(false);
      load();
    }
  }

  async function withdraw(id: string) {
    await getSupabase()?.from("parent_suggestions").delete().eq("id", id);
    load();
  }

  const statusStyle = { pending: "bg-sand", accepted: "bg-[#1b6cb0]/10 text-[#1b6cb0]", declined: "bg-black/5 text-muted" };
  const statusText = { pending: "Waiting for their answer", accepted: "Added to their shortlist", declined: "Not for them" };

  return (
    <div className="mt-6 border-t border-line pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-serif text-lg font-bold">{t("Your suggestions")}</p>
        {!open && (
          <button type="button" onClick={() => setOpen(true)} className="rounded-full border border-dashed border-primary/60 px-4 py-2 text-sm font-semibold text-primary hover:border-solid hover:bg-primary/[0.05]">
            + {t("Suggest a programme")}
          </button>
        )}
      </div>
      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            suggest();
          }}
          className="rise-in mt-4 space-y-3 rounded-[18px] bg-sand/60 p-4"
        >
          <label className="block">
            <span className={labelClass}>{t("Programme")}</span>
            <select required className={selectClass} value={programmeId} onChange={(e) => setProgrammeId(e.target.value)}>
              <option value="">{t("Choose…")}</option>
              {programmes.map((p) => (
                <option key={p.id} value={p.id}>
                  {getUniversity(p.universityId).name} · {programmeName(p, t)}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={labelClass}>{t("Why you think it fits (optional)")}</span>
            <textarea maxLength={500} rows={2} className={`${inputClass} !h-auto py-3`} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          {error && <p className="text-sm font-semibold text-plum">{t("That didn't work. Please try again.")}</p>}
          <div className="flex gap-2">
            <button type="submit" className="rounded-full bg-primary px-4 py-2 font-semibold text-white hover:bg-primary-hover">
              {t("Send suggestion")}
            </button>
            <button type="button" onClick={() => setOpen(false)} className="rounded-full px-4 py-2 font-semibold text-muted hover:text-primary">
              {t("Cancel")}
            </button>
          </div>
          <p className="text-xs text-muted">{t("They'll see it on their dashboard and decide whether to add it.")}</p>
        </form>
      )}
      {list.length > 0 && (
        <ul className="mt-4 space-y-2">
          {list.map((sug) => {
            const p = getProgramme(sug.programme_id);
            return (
              <li key={sug.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span>{p ? `${getUniversity(p.universityId).name} · ${programmeName(p, t)}` : sug.programme_id}</span>
                <span className="flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyle[sug.status]}`}>{t(statusText[sug.status])}</span>
                  {sug.status === "pending" && (
                    <button type="button" onClick={() => withdraw(sug.id)} className="text-xs text-muted hover:text-magenta">
                      {t("Withdraw")}
                    </button>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** Weekly email on/off plus a preview built with the same code as the real email. */
function DigestSettings({ child }: { child: Child }) {
  const t = useT();
  const locale = useLocale();
  const auth = useAuth();
  const [enabled, setEnabled] = useState(auth.profile?.digest_opt_in ?? true);
  const [preview, setPreview] = useState(false);
  const html = useMemo(
    () => (preview ? digestHtml(buildDigest(child.state, new Date().toISOString().slice(0, 10), t, locale), t, window.location.origin, locale) : ""),
    [preview, child.state, t, locale],
  );

  async function toggle(next: boolean) {
    setEnabled(next);
    if (auth.user) await getSupabase()?.from("profiles").update({ digest_opt_in: next }).eq("id", auth.user.id);
  }

  return (
    <section className="rounded-[18px] border border-line bg-background p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-serif text-lg font-bold">{t("Weekly email")}</p>
          <p className="text-sm text-muted">{t("Every Monday: deadlines, progress and the next step.")}</p>
        </div>
        <div className="flex items-center gap-4">
          <button type="button" onClick={() => setPreview(!preview)} className="text-sm font-semibold text-primary hover:underline">
            {preview ? t("Hide preview") : t("Preview")}
          </button>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={enabled} onChange={(e) => toggle(e.target.checked)} className="h-4 w-4 accent-primary" />
            {enabled ? t("On") : t("Off")}
          </label>
        </div>
      </div>
      {preview && <iframe title={t("Weekly email")} srcDoc={html} className="rise-in mt-5 h-[640px] w-full rounded-[18px] border border-line" />}
    </section>
  );
}
