"use client";

import { uniName } from "@/lib/university-name";
import { programmeName } from "@/lib/programme-name";
import { useCallback, useEffect, useState } from "react";
import Link from "@/components/link";
import { Icon } from "@/components/icons";
import { useT } from "@/i18n/client";
import { useAuth } from "@/lib/auth";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { studentActions } from "@/lib/student-store";
import { getSupabase } from "@/lib/supabase/browser";

type Suggestion = { id: string; programme_id: string; note: string | null };

/** Programmes a parent suggested; the student decides (after SCOIR). */
export function ParentSuggestions() {
  const t = useT();
  const auth = useAuth();
  const [list, setList] = useState<Suggestion[]>([]);

  const load = useCallback(async () => {
    if (!auth.user || auth.profile?.role !== "student") return;
    const { data } = (await getSupabase()
      ?.from("parent_suggestions")
      .select("id, programme_id, note")
      .eq("student_id", auth.user.id)
      .eq("status", "pending")
      .order("created_at", { ascending: false })) ?? {};
    setList((data as Suggestion[]) ?? []);
  }, [auth.user, auth.profile?.role]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function decide(s: Suggestion, accept: boolean) {
    setList((l) => l.filter((x) => x.id !== s.id));
    await getSupabase()?.from("parent_suggestions").update({ status: accept ? "accepted" : "declined" }).eq("id", s.id);
    if (accept) studentActions.addToShortlist([s.programme_id]);
  }

  if (list.length === 0) return null;

  return (
    <section className="rounded-[18px] border border-line bg-background p-6">
      <h2 className="flex items-center gap-2 font-serif text-2xl font-bold">
        <Icon name="sparkle" className="h-6 w-6 text-magenta" />
        {t("Suggested by your parent")}
      </h2>
      <p className="mt-1 text-sm text-muted">{t("Take a look. It's your decision.")}</p>
      <ul className="mt-5 space-y-3">
        {list.map((s) => {
          const p = getProgramme(s.programme_id);
          if (!p) return null;
          return (
            <li key={s.id} className="rise-in flex flex-wrap items-center justify-between gap-4 rounded-[18px] bg-sand/60 p-4">
              <div className="min-w-0">
                <Link href={`/programmes/${p.id}`} className="font-semibold hover:text-primary-hover">
                  {programmeName(p, t)}
                </Link>
                <p className="text-sm text-muted">{uniName(getUniversity(p.universityId).name, t)}</p>
                {s.note && <p className="mt-1 text-sm italic">“{s.note}”</p>}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => decide(s, true)} className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover">
                  {t("Add to my shortlist")}
                </button>
                <button type="button" onClick={() => decide(s, false)} className="rounded-full border border-control px-4 py-2 text-sm font-semibold hover:border-control">
                  {t("Not for me")}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
