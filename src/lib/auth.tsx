"use client";

// Account state and cloud sync (ROADMAP Phase 1). The app keeps working on the
// local store; when a student is signed in (and allowed to store data) the
// whole student document is mirrored to Supabase's `student_state` table.
// The account copy wins on a new device; local work is uploaded when the
// account is still empty.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getSupabase } from "@/lib/supabase/browser";
import { isTooYoung } from "@/lib/account-age";
import { studentSync } from "@/lib/student-store";

export type Role = "student" | "parent" | "adviser" | "counsellor" | "researcher" | "support" | "admin";
export type SyncStatus = "off" | "blocked" | "syncing" | "synced" | "error";

type Profile = { role: Role; birth_date: string | null; locale: string; display_name: string | null; digest_opt_in?: boolean };

type AuthContextValue = {
  configured: boolean;
  ready: boolean;
  user: { id: string; email: string } | null;
  profile: Profile | null;
  /** Under the age for an account: nothing is saved in it. */
  tooYoung: boolean;
  sync: SyncStatus;
  /** Reload the profile, e.g. after saving a birth date. */
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue>({
  configured: false,
  ready: true,
  user: null,
  profile: null,
  tooYoung: false,
  sync: "off",
  refresh: async () => {},
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

const SYNC_DELAY_MS = 1200;
const syncedKey = (uid: string) => `uniplatform:synced:${uid}`;

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => getSupabase(), []);
  const [ready, setReady] = useState(!supabase);
  const [user, setUser] = useState<AuthContextValue["user"]>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [tooYoung, setTooYoung] = useState(false);
  const [sync, setSync] = useState<SyncStatus>("off");
  const stopSync = useRef<(() => void) | null>(null);

  const load = useCallback(
    async (uid: string | null) => {
      stopSync.current?.();
      stopSync.current = null;
      if (!supabase || !uid) {
        setProfile(null);
        setTooYoung(false);
        setSync("off");
        setReady(true);
        return;
      }

      const { data: prof } = await supabase.from("profiles").select("role, birth_date, locale, display_name, digest_opt_in").eq("id", uid).maybeSingle();
      const p = (prof as Profile | null) ?? null;
      setProfile(p);
      const under = isTooYoung(p?.birth_date ?? null);
      setTooYoung(under);
      setReady(true);

      // Only students sync, and only once they have agreed and given a birth date that allows an account.
      if (!p || p.role !== "student" || !p.birth_date || under) {
        setSync(p?.role === "student" ? "blocked" : "off");
        return;
      }

      setSync("syncing");
      const { data: row, error } = await supabase.from("student_state").select("state, updated_at").eq("user_id", uid).maybeSingle();
      if (error) {
        setSync("error");
        return;
      }
      const local = studentSync.get();
      const remoteEmpty = studentSync.isEmpty(row?.state);
      let skipNext = false;
      if (!remoteEmpty) {
        const lastSynced = localStorage.getItem(syncedKey(uid));
        if (lastSynced !== row!.updated_at) {
          skipNext = true;
          studentSync.replace(row!.state);
        }
        localStorage.setItem(syncedKey(uid), row!.updated_at);
      }

      const upload = async () => {
        setSync("syncing");
        const { data, error: upsertError } = await supabase
          .from("student_state")
          .upsert({ user_id: uid, state: studentSync.get() })
          .select("updated_at")
          .single();
        if (upsertError) return setSync("error");
        localStorage.setItem(syncedKey(uid), data.updated_at);
        setSync("synced");
      };
      if (remoteEmpty && !studentSync.isEmpty(local)) await upload();
      else setSync("synced");

      let timer: ReturnType<typeof setTimeout> | undefined;
      const unsubscribe = studentSync.subscribe(() => {
        if (skipNext) {
          skipNext = false;
          return;
        }
        clearTimeout(timer);
        timer = setTimeout(upload, SYNC_DELAY_MS);
      });
      stopSync.current = () => {
        clearTimeout(timer);
        unsubscribe();
      };
    },
    [supabase],
  );

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const next = session?.user ? { id: session.user.id, email: session.user.email ?? "" } : null;
      setUser(next);
      // Defer Supabase calls out of the auth callback, as the client recommends.
      if (event === "INITIAL_SESSION" || event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        setTimeout(() => load(next?.id ?? null), 0);
      }
    });
    return () => {
      data.subscription.unsubscribe();
      stopSync.current?.();
    };
  }, [supabase, load]);

  const value = useMemo<AuthContextValue>(
    () => ({
      configured: Boolean(supabase),
      ready,
      user,
      profile,
      tooYoung,
      sync,
      refresh: () => load(user?.id ?? null),
      signOut: async () => {
        stopSync.current?.();
        await supabase?.auth.signOut();
        // Shared devices: don't leave the student's data behind.
        studentSync.replace({});
      },
    }),
    [supabase, ready, user, profile, tooYoung, sync, load],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
