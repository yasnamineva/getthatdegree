"use client";

import { uniName } from "@/lib/university-name";
import Link from "@/components/link";
import { useRouter } from "next/navigation";
import { Photo } from "@/components/photo";
import { Icon, type IconName } from "@/components/icons";
import { ArrowSwap } from "@/components/ui";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { formatDate } from "@/lib/format";
import { studentActions, useHydrated, useStudent } from "@/lib/student-store";
import type { LetterKind } from "@/lib/types";
import { countWords, formats, letterText, newLetter } from "@/lib/writing";
import { useHref, useLocale, useT } from "@/i18n/client";

const kindIcons: Record<LetterKind, IconName> = {
  motivation: "pencil",
  ucas: "flag",
  "common-app": "star",
  scholarship: "award",
  supplemental: "target",
  referee: "user",
};

export function StudioHome() {
  const hydrated = useHydrated();
  const state = useStudent();
  const router = useRouter();
  const localHref = useHref();
  const t = useT();
  const locale = useLocale();

  if (!hydrated) return <div className="h-[520px] animate-pulse rounded-[18px] bg-white/60" />;

  const linkable = [...new Set([...state.applications.map((a) => a.programmeId), ...state.shortlist])];

  function create(kind: LetterKind) {
    // UCAS statements cover every UK choice; other letters start linked to nothing.
    const ids = kind === "ucas" ? linkable.filter((id) => getProgramme(id)?.routeId === "ucas") : [];
    const letter = { ...newLetter(kind, ids, new Date().toISOString()), title: t(formats[kind].label) };
    studentActions.saveLetter(letter);
    router.push(localHref(`/studio/write?id=${letter.id}`));
  }

  const letters = [...state.letters].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <div className="space-y-14">
      <Link href="/studio/cv" className="navy-band group grid overflow-hidden rounded-[18px] text-white md:grid-cols-[minmax(0,1fr)_minmax(0,42%)]">
        <div className="order-2 p-7 md:order-1 md:p-11">
          <h2 className="text-[26px] font-semibold leading-tight md:text-[32px]">{t("CV builder")}</h2>
          <p className="mt-3 max-w-xl leading-[1.6] text-white/80">
            {t("Your education, languages, tests and activities are already in your profile. Pick a template and download a clean PDF.")}
          </p>
          <span className="mt-7 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-white px-6 font-semibold text-primary">
            {t("Open CV builder")} <ArrowSwap />
          </span>
        </div>
        <Photo id="laptop-shelves" sizes="(min-width: 768px) 500px, 100vw" className="zoom order-1 h-52 md:order-2 md:h-full [&_img]:object-[50%_48%] md:min-h-[300px]" />
      </Link>

      <section>
        <h2 className="font-serif text-[28px] font-semibold">{t("Start a new document")}</h2>
        <ul className="mt-6 border-t border-control/50">
          {Object.values(formats).map((f) => (
            <li key={f.kind} className="border-b border-control/50">
              <button type="button" onClick={() => create(f.kind)} className="group grid w-full items-center gap-x-8 gap-y-1 py-5 text-left md:grid-cols-[minmax(0,4fr)_minmax(0,6fr)_130px_24px]">
                <span className="text-[19px] font-semibold transition-colors group-hover:text-primary">{t(f.label)}</span>
                <span className="leading-[1.55] text-muted">{t(f.description)}</span>
                <span className="text-[15px] text-primary">
                  {f.maxChars
                    ? t("{n} characters", { n: f.maxChars.toLocaleString(locale === "bg" ? "bg-BG" : "en-GB") })
                    : f.maxWords
                      ? t("Up to {n} words", { n: f.maxWords })
                      : t("Varies")}
                </span>
                <span className="hidden text-primary md:block"><ArrowSwap className="h-5 w-5" /></span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-serif text-[28px] font-semibold">{t("Your documents")}</h2>
        {letters.length === 0 ? (
          <p className="mt-6 flex items-center gap-3 rounded-[12px] border border-dashed border-control bg-background px-6 py-8 text-muted">
            <Icon name="pencil" className="h-6 w-6 shrink-0" />
            {t("Nothing yet. Start with a motivation letter: the brainstorm prompts will get you going.")}
          </p>
        ) : (
          <ul className="mt-6 divide-y divide-line overflow-hidden rounded-[12px] border border-line bg-background">
            {letters.map((l) => {
              const text = letterText(l);
              const unis = [...new Set(l.programmeIds.map((id) => getProgramme(id)).filter((p) => p !== undefined).map((p) => uniName(getUniversity(p.universityId).name, t)))];
              return (
                <li key={l.id} className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-sand/50">
                  <Icon name={kindIcons[l.kind]} className="h-6 w-6 shrink-0 text-primary" />
                  <Link href={`/studio/write?id=${l.id}`} className="min-w-0 flex-1">
                    <span className="block truncate font-serif text-lg font-bold hover:text-primary-hover">{l.title}</span>
                    <span className="block truncate text-sm text-muted">
                      {t(formats[l.kind].label)} · {unis.length ? unis.join(", ") : t("Not linked to a programme")} ·{" "}
                      {t("{n} words", { n: countWords(text) })} · {t("edited {date}", { date: formatDate(l.updatedAt.slice(0, 10), locale) })}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => confirm(t('Delete "{title}"?', { title: l.title })) && studentActions.deleteLetter(l.id)}
                    className="rounded-[6px] px-2 py-1 text-sm text-muted hover:text-plum"
                  >
                    {t("Delete")}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <p className="flex max-w-2xl gap-3 text-sm text-muted">
        <Icon name="alert" className="h-5 w-5 shrink-0" />
        {t("Universities increasingly check for AI-generated writing. The Studio gives feedback on your own text and never drafts it for you, so what you submit stays yours.")}
      </p>
    </div>
  );
}
