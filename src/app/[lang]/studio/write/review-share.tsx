"use client";

// "Share for review" (ROADMAP §14, after Unifrog / Cialfo): send a snapshot of
// this text to a teacher or adviser and collect their comments here.
// Storage: supabase/migrations/20261102120000_review_links.sql.

import { useCallback, useEffect, useState } from "react";
import Link from "@/components/link";
import { Icon } from "@/components/icons";
import { inputClass } from "@/components/form";
import { useLocale, useT } from "@/i18n/client";
import { useAuth } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import type { ReviewComment } from "@/lib/review";
import { useStudent } from "@/lib/student-store";
import { getSupabase } from "@/lib/supabase/browser";
import type { Letter } from "@/lib/types";
import { countWords, letterText } from "@/lib/writing";
import { reveal } from "./coach-panel";

type LinkRow = {
  id: string;
  created_at: string;
  expires_at: string;
  revoked_at: string | null;
  message: string | null;
  body: string;
  review_comments: ReviewComment[];
};

export function ReviewShare({ letter }: { letter: Letter }) {
  const t = useT();
  const locale = useLocale();
  const auth = useAuth();
  const state = useStudent();
  const [links, setLinks] = useState<LinkRow[]>([]);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const text = letterText(letter);

  const load = useCallback(async () => {
    if (!auth.user) return;
    const { data } = (await getSupabase()
      ?.from("review_links")
      .select("id, created_at, expires_at, revoked_at, message, body, review_comments(id, quote, comment, author, created_at)")
      .eq("letter_id", letter.id)
      .order("created_at", { ascending: false })) ?? {};
    setLinks((data as LinkRow[]) ?? []);
  }, [auth.user, letter.id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  if (!auth.configured) return null;

  const urlFor = (id: string) => `${window.location.origin}/${locale}/review?t=${id}`;
  const now = new Date().toISOString();
  const active = (l: LinkRow) => !l.revoked_at && l.expires_at > now;
  const comments = links.flatMap((l) => l.review_comments.map((c) => ({ ...c, stale: l.body !== text })));

  async function create() {
    setBusy(true);
    setError(false);
    const { data, error: failed } = (await getSupabase()
      ?.from("review_links")
      .insert({
        student_id: auth.user!.id,
        letter_id: letter.id,
        kind: letter.kind,
        title: letter.title.slice(0, 200) || t("Untitled"),
        body: text.slice(0, 20000),
        student_name: (auth.profile?.display_name || state.profile?.name || "").split(" ")[0].slice(0, 80) || null,
        message: message.trim().slice(0, 1000) || null,
      })
      .select("id")
      .single()) ?? { data: null, error: true };
    setBusy(false);
    if (failed || !data) {
      setError(true);
      return;
    }
    setMessage("");
    setOpen(false);
    await load();
    copy(data.id);
  }

  async function copy(id: string) {
    try {
      await navigator.clipboard.writeText(urlFor(id));
      setCopied(id);
      setTimeout(() => setCopied(null), 2500);
    } catch {
      // Clipboard blocked; the link is shown to copy by hand.
    }
  }

  async function revoke(id: string) {
    await getSupabase()?.from("review_links").update({ revoked_at: new Date().toISOString() }).eq("id", id);
    load();
  }

  return (
    <section className="rounded-[18px] border border-line bg-background p-6 sm:px-10" aria-labelledby="review-heading">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="review-heading" className="flex items-center gap-2 font-serif text-2xl font-bold">
            <Icon name="user" className="h-6 w-6 text-magenta" /> {t("Teacher review")}
          </h2>
          <p className="mt-1 max-w-xl text-sm text-muted">
            {t("Send this draft to a teacher, mentor or adviser. They comment in the margin without an account; their notes appear here.")}
          </p>
        </div>
        {auth.user && !open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            disabled={countWords(text) < 30}
            className="rounded-[18px] bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-40"
          >
            {t("Share for review")}
          </button>
        )}
      </div>

      {!auth.user && auth.ready && (
        <p className="mt-4 text-sm">
          <Link href="/login" className="font-semibold text-primary underline underline-offset-2">
            {t("Sign in")}
          </Link>{" "}
          {t("to share drafts for review.")}
        </p>
      )}

      {open && (
        <div className="rise-in mt-5 rounded-[18px] bg-sand/60 p-5">
          <label className="block text-sm font-semibold" htmlFor="review-message">
            {t("Note for the reviewer (optional)")}
          </label>
          <textarea
            id="review-message"
            rows={3}
            maxLength={1000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t("e.g. Could you check whether my second paragraph is convincing?")}
            className={`${inputClass} mt-2 resize-y`}
          />
          <p className="mt-2 text-xs text-muted">
            {t("They'll see a copy of the text as it is now, your first name and this note. The link works for 30 days and you can withdraw it any time.")}
          </p>
          {error && <p className="mt-2 text-sm text-magenta">{t("Something went wrong. Please try again.")}</p>}
          <div className="mt-4 flex gap-2">
            <button type="button" onClick={create} disabled={busy} className="rounded-[12px] bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-40">
              {busy ? t("Creating…") : t("Create link and copy")}
            </button>
            <button type="button" onClick={() => setOpen(false)} className="rounded-[12px] border border-control px-4 py-2 text-sm font-semibold hover:border-control">
              {t("Cancel")}
            </button>
          </div>
        </div>
      )}

      {links.length > 0 && (
        <ul className="mt-5 divide-y divide-line border-y border-line text-sm">
          {links.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span>
                {t("Shared {date}", { date: formatDate(l.created_at.slice(0, 10), locale) })} ·{" "}
                {t("{n} comments", { n: l.review_comments.length })}
                {!active(l) && <span className="ml-2 rounded-full bg-sand px-2 py-0.5 text-xs">{l.revoked_at ? t("Withdrawn") : t("Expired")}</span>}
              </span>
              {active(l) && (
                <span className="flex gap-3">
                  <button type="button" onClick={() => copy(l.id)} className="font-semibold text-primary hover:underline">
                    {copied === l.id ? t("Link copied") : t("Copy link")}
                  </button>
                  <button type="button" onClick={() => revoke(l.id)} className="font-semibold text-muted hover:text-magenta">
                    {t("Withdraw")}
                  </button>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      {comments.length > 0 && (
        <ul className="mt-5 grid gap-3 md:grid-cols-2">
          {comments.map((c) => (
            <li key={c.id} className="rounded-[12px] border border-line p-4 text-sm">
              {c.quote && (
                <button
                  type="button"
                  onClick={() => reveal(c.quote!)}
                  title={t("Show in text")}
                  className="block w-full border-l-2 border-plum/60 pl-3 text-left italic text-foreground/80 hover:border-primary hover:text-primary"
                >
                  {locale === "bg" ? `„${c.quote}“` : `“${c.quote}”`}
                </button>
              )}
              <p className="mt-2 whitespace-pre-wrap leading-[1.55]">{c.comment}</p>
              <p className="mt-2 text-xs text-muted">
                {c.author} · {formatDate(c.created_at.slice(0, 10), locale)}
                {c.stale && ` · ${t("on an earlier version")}`}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
