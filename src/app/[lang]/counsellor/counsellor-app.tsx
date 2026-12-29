"use client";

// Counsellor dashboard data layer: sign-in and school setup, loading the
// caseload from Supabase (row-level security limits it to the counsellor's
// school), and the demo with fictional students (?demo=1).

import { TextInput } from "@/components/fields";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "@/components/link";
import { Icon, type IconName } from "@/components/icons";
import { inputClass, labelClass } from "@/components/form";
import { Button } from "@/components/ui";
import { useLocale, useT } from "@/i18n/client";
import { useAuth } from "@/lib/auth";
import { caseloadRow } from "@/lib/caseload";
import { demoBrief, demoStudents } from "@/lib/caseload-demo";
import type { StudentState } from "@/lib/student-store";
import { getSupabase } from "@/lib/supabase/browser";
import { Dashboard, type CaseloadStudent, type DashboardActions, type School } from "./dashboard";
import type { Brief, Note } from "./student-panel";

const today = () => new Date().toISOString().slice(0, 10);

export function CounsellorApp() {
  const demo = useSearchParams().get("demo") === "1";
  return demo ? <Demo /> : <Live />;
}

function Demo() {
  const t = useT();
  const locale = useLocale();
  const [students, setStudents] = useState<CaseloadStudent[]>(() =>
    demoStudents(locale).map((s) => ({ ...s, row: caseloadRow(s.state, s.updatedAt, today()) })),
  );
  const [notes, setNotes] = useState<Record<string, Note[]>>({
    "demo-1": [{ id: "n1", body: t("Met in October: set on Bocconi and Edinburgh, parents worried about costs. Look at scholarships together."), created_at: "2026-10-14T10:00:00Z", mine: true }],
  });
  const actions = useMemo<DashboardActions>(
    () => ({
      loadNotes: async (id) => notes[id] ?? [],
      addNote: async (id, body) => {
        const note = { id: crypto.randomUUID(), body, created_at: new Date().toISOString(), mine: true };
        setNotes((n) => ({ ...n, [id]: [note, ...(n[id] ?? [])] }));
        return note;
      },
      deleteNote: async () => {},
      setClass: async (ids, label) => {
        setStudents((list) => list.map((s) => (ids.includes(s.id) ? { ...s, classLabel: label || null } : s)));
        return true;
      },
      removeStudent: async (id) => setStudents((list) => list.filter((s) => s.id !== id)),
      reload: () => {},
      brief: async () => {
        await new Promise((r) => setTimeout(r, 700));
        return demoBrief(locale);
      },
    }),
    [notes, locale],
  );
  return (
    <Dashboard
      school={{ id: "demo", name: t("Demo High School"), city: t("Plovdiv"), verified: false }}
      codes={{ join_code: "DEMO2026", staff_code: "••••••••" }}
      students={students}
      staffCount={2}
      demo
      actions={actions}
    />
  );
}

type Loaded = { school: School; codes: { join_code: string; staff_code: string } | null; students: CaseloadStudent[]; staffCount: number };

function Live() {
  const t = useT();
  const locale = useLocale();
  const auth = useAuth();
  const [data, setData] = useState<Loaded | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase || !auth.user) return setLoading(false);
    // A failed read must not look like "no school yet" or an empty class.
    const fail = () => {
      setFailed(true);
      setLoading(false);
    };
    setFailed(false);
    const { data: staffRows, error: staffError } = await supabase.from("school_staff").select("school_id").eq("user_id", auth.user.id).limit(1);
    if (staffError) return fail();
    const schoolId = staffRows?.[0]?.school_id as string | undefined;
    if (!schoolId) {
      setData(null);
      return setLoading(false);
    }
    const [{ data: school, error: schoolError }, { data: codes }, { data: members, error: membersError }, { count: staffCount }] = await Promise.all([
      supabase.from("schools").select("id, name, city, verified").eq("id", schoolId).single(),
      supabase.rpc("school_codes", { school: schoolId }),
      supabase.from("school_members").select("student_id, class_label").eq("school_id", schoolId),
      supabase.from("school_staff").select("user_id", { count: "exact", head: true }).eq("school_id", schoolId),
    ]);
    if (schoolError || membersError) return fail();
    const ids = (members ?? []).map((m) => m.student_id as string);
    const [{ data: states, error: statesError }, { data: profiles }] = ids.length
      ? await Promise.all([
          supabase.from("student_state").select("user_id, state, updated_at").in("user_id", ids),
          supabase.from("profiles").select("id, display_name").in("id", ids),
        ])
      : [{ data: [], error: null }, { data: [] }];
    if (statesError) return fail();
    const students: CaseloadStudent[] = (members ?? []).map((m) => {
      const row = states?.find((s) => s.user_id === m.student_id);
      const state = (row?.state as Partial<StudentState>) ?? {};
      const name = profiles?.find((p) => p.id === m.student_id)?.display_name || state.profile?.name || t("Student");
      return {
        id: m.student_id,
        name,
        classLabel: m.class_label,
        updatedAt: row?.updated_at ?? null,
        state,
        row: caseloadRow(state, row?.updated_at ?? null, today()),
      };
    });
    setData({ school: school as School, codes: codes as Loaded["codes"], students, staffCount: staffCount ?? 1 });
    setLoading(false);
  }, [auth.user, t]);

  useEffect(() => {
    // Loads once the session is known; state updates happen after the awaits.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (auth.ready) load();
  }, [auth.ready, load]);

  const actions = useMemo<DashboardActions | null>(() => {
    const supabase = getSupabase();
    if (!supabase || !data || !auth.user) return null;
    const schoolId = data.school.id;
    const uid = auth.user.id;
    return {
      loadNotes: async (studentId) => {
        const { data: rows } = await supabase
          .from("counsellor_notes")
          .select("id, body, created_at, author_id")
          .eq("school_id", schoolId)
          .eq("student_id", studentId)
          .order("created_at", { ascending: false });
        return (rows ?? []).map((r) => ({ id: r.id, body: r.body, created_at: r.created_at, mine: r.author_id === uid }));
      },
      addNote: async (studentId, body) => {
        const { data: r } = await supabase
          .from("counsellor_notes")
          .insert({ school_id: schoolId, student_id: studentId, author_id: uid, body })
          .select("id, body, created_at")
          .single();
        return r ? { ...r, mine: true } : null;
      },
      deleteNote: async (id) => {
        await supabase.from("counsellor_notes").delete().eq("id", id);
      },
      setClass: async (studentIds, label) => {
        const { error } = await supabase.from("school_members").update({ class_label: label || null }).eq("school_id", schoolId).in("student_id", studentIds);
        if (!error) load();
        return !error;
      },
      removeStudent: async (studentId) => {
        await supabase.from("school_members").delete().eq("student_id", studentId);
        load();
      },
      reload: load,
      brief: async (studentId): Promise<Brief> => {
        const r = await fetch("/api/counsellor/brief", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ studentId, schoolId, locale }),
        });
        const json = await r.json().catch(() => ({ error: "error" }));
        if (!r.ok) throw new Error(r.status === 429 ? "rate_limited" : (json.error ?? "error"));
        return json;
      },
    };
  }, [data, auth.user, load, locale]);

  if (!auth.configured) return <Landing note={t("School accounts need the account service, which isn't switched on yet on this server.")} />;
  if (!auth.ready || loading) return <div className="h-[520px] animate-pulse rounded-[18px] bg-white/60" />;
  if (!auth.user) return <Landing signIn />;
  if (failed)
    return (
      <div role="alert" className="rounded-[18px] border border-line bg-background p-10 text-center">
        <p>{t("We couldn't load your school. Check your connection and try again.")}</p>
        <button type="button" onClick={load} className="mt-5 rounded-full bg-primary px-5 py-2.5 font-semibold text-white hover:bg-primary-hover">
          {t("Try again")}
        </button>
      </div>
    );
  if (!data || !actions) return <Setup onDone={load} />;
  return <Dashboard school={data.school} codes={data.codes} students={data.students} staffCount={data.staffCount} demo={false} actions={actions} />;
}

const features: { icon: IconName; title: string; text: string }[] = [
  { icon: "chart", title: "Whole caseload at a glance", text: "Every student's shortlist, applications, deadlines and profile strength, with a clear flag for who needs attention." },
  { icon: "calendar", title: "Deadlines across the year group", text: "One calendar of every upcoming application, exam and document deadline your students have." },
  { icon: "sparkle", title: "AI brief before each meeting", text: "Where the student is, what's at risk and what to ask, prepared from their plan and your notes." },
  { icon: "user", title: "Students stay in control", text: "Students join with your school code, see what you can see and can leave at any time. Accounts are for students aged 16 and over." },
];

function Landing({ signIn = false, note }: { signIn?: boolean; note?: string }) {
  const t = useT();
  return (
    <div className="space-y-10">
      <div className="grid gap-5 md:grid-cols-2">
        {features.map((f, i) => (
          <div key={f.title} className="rise-in rounded-[18px] border border-line bg-background p-7" style={{ "--i": i } as React.CSSProperties}>
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Icon name={f.icon} className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-serif text-[22px] font-bold">{t(f.title)}</h2>
            <p className="mt-2 leading-[1.6] text-muted">{t(f.text)}</p>
          </div>
        ))}
      </div>
      <div className="navy-band flex flex-wrap items-center justify-between gap-6 rounded-[18px] p-8 text-white">
        <div className="max-w-xl">
          <p className="font-serif text-2xl font-bold">{t("Free for Bulgarian schools")}</p>
          <p className="mt-2 text-white/80">{note ?? t("Sign in, create your school and share the code with your students.")}</p>
          <Link href="/schools" className="mt-3 inline-block font-semibold underline underline-offset-4">
            {t("How a school pilot works")}
          </Link>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/counsellor?demo=1" className="rounded-full border border-white/70 px-5 py-3 font-semibold transition-colors hover:bg-white hover:text-navy">
            {t("See a demo caseload")}
          </Link>
          {signIn && (
            <Button href="/login?next=/counsellor" variant="solid">
              {t("Sign in")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function Setup({ onDone }: { onDone: () => void }) {
  const t = useT();
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: failed } = (await getSupabase()?.rpc("create_school", { p_name: name, p_city: city })) ?? { error: true };
    setBusy(false);
    if (failed) setError(t("Couldn't create the school. Please try again."));
    else onDone();
  }

  async function join(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { data, error: failed } = (await getSupabase()?.rpc("join_school", { p_code: code })) ?? { data: null, error: true };
    setBusy(false);
    if (failed || (data as { as?: string } | null)?.as !== "staff") setError(t("That isn't a staff code. Ask your colleague for the staff code from School and codes."));
    else onDone();
  }

  return (
    <div className="grid gap-6 md:grid-cols-[1.3fr_1fr]">
      <form onSubmit={create} className="rounded-[18px] border border-line bg-background p-7">
        <h2 className="font-serif text-2xl font-bold">{t("Set up your school")}</h2>
        <p className="mt-2 text-sm text-muted">{t("Free. You'll get a code for students and one for colleagues.")}</p>
        <label className="mt-6 block">
          <span className={labelClass}>{t("School name")}</span>
          <input required minLength={2} maxLength={160} value={name} onChange={(e) => setName(e.target.value)} placeholder={t("e.g. 125 SU „Boyan Penev“")} className={inputClass} />
        </label>
        <label className="mt-4 block">
          <span className={labelClass}>{t("City")}</span>
          <TextInput kind="words" value={city} onChange={setCity} className={inputClass} />
        </label>
        <button type="submit" disabled={busy || name.trim().length < 2} className="mt-6 rounded-full bg-primary px-5 py-2.5 font-semibold text-white hover:bg-primary-hover disabled:opacity-40">
          {t("Create school")}
        </button>
      </form>
      <form onSubmit={join} className="rounded-[18px] border border-control bg-background p-7">
        <h2 className="font-serif text-xl font-bold">{t("Joining a colleague?")}</h2>
        <p className="mt-2 text-sm text-muted">{t("Enter the staff code they shared with you.")}</p>
        <input
          required
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
          maxLength={8}
          aria-label={t("Staff code")}
          placeholder="ABCD2345"
          className={`${inputClass} mt-4 font-mono tracking-[0.2em]`}
        />
        <button type="submit" disabled={busy || code.length < 8} className="mt-4 rounded-full border border-line px-5 py-2.5 font-semibold hover:bg-primary hover:text-white disabled:opacity-40">
          {t("Join as staff")}
        </button>
        {error && <p className="mt-4 rounded-[18px] bg-magenta/10 px-3 py-2 text-sm text-magenta">{error}</p>}
      </form>
    </div>
  );
}
