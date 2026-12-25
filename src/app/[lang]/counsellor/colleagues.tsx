"use client";

import { useCallback, useEffect, useState } from "react";
import { useT } from "@/i18n/client";
import { getSupabase } from "@/lib/supabase/browser";

type Colleague = { user_id: string; name: string | null; is_manager: boolean; is_me: boolean };

const small = "rounded-full border border-control px-4 py-2 text-sm font-semibold hover:border-primary hover:text-primary disabled:opacity-50";

/** Who can read the students' plans, and how to end that (20261224130000_school_safety.sql). */
export function Colleagues({ schoolId, onChange }: { schoolId: string; onChange: () => void }) {
  const t = useT();
  const [people, setPeople] = useState<Colleague[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    const result = await getSupabase()?.rpc("school_colleagues", { p_school: schoolId });
    if (!result || result.error) return setFailed(true);
    setPeople(result.data as Colleague[]);
  }, [schoolId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function run(question: string, fn: string, args: Record<string, string>) {
    if (!confirm(question)) return;
    setBusy(true);
    setFailed(false);
    const result = await getSupabase()?.rpc(fn, { p_school: schoolId, ...args });
    setBusy(false);
    if (!result || result.error) return setFailed(true);
    load();
    onChange();
  }

  const manager = people?.some((p) => p.is_me && p.is_manager);
  const replace = (kind: "student" | "staff") => run(t("The old code will stop working at once. Continue?"), "replace_school_code", { p_kind: kind });

  return (
    <div className="rounded-[18px] border border-line bg-background p-6 md:col-span-2">
      <p className="font-serif text-xl font-bold">{t("Colleagues with access")}</p>
      <p className="mt-2 text-sm text-muted">{t("Everyone here can read every student's plan. Remove people who have left.")}</p>
      <ul className="mt-4 divide-y divide-line">
        {people?.map((p) => (
          <li key={p.user_id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <span>
              <span className="font-semibold">{p.name || t("Name not given")}</span>
              <span className="ml-2 text-sm text-muted">{[p.is_me && t("you"), p.is_manager && t("manages access")].filter(Boolean).join(", ")}</span>
            </span>
            {manager && !p.is_me && (
              <button
                type="button"
                disabled={busy}
                className={small}
                onClick={() => run(t("Remove this colleague? The staff code will change too, because they know the old one."), "remove_school_colleague", { p_user: p.user_id })}
              >
                {t("Remove access")}
              </button>
            )}
          </li>
        ))}
      </ul>
      {manager ? (
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" disabled={busy} className={small} onClick={() => replace("student")}>{t("New student code")}</button>
          <button type="button" disabled={busy} className={small} onClick={() => replace("staff")}>{t("New staff code")}</button>
        </div>
      ) : (
        people && <p className="mt-4 text-sm text-muted">{t("Only the person who set up the school can change codes and remove colleagues.")}</p>
      )}
      {failed && <p role="alert" className="mt-3 text-sm text-magenta">{t("That didn't work. Please try again.")}</p>}
    </div>
  );
}
