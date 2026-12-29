"use client";

// Source, date checked and status, shown the same way everywhere (instructions §11).

import { Icon, type IconName } from "@/components/icons";
import { useLocale, useT } from "@/i18n/client";
import { isStaleDate, isStaleRecord, type DateStatus, type Evidence, type FieldStatus } from "@/lib/evidence";
import { formatDate } from "@/lib/format";
import { useToday } from "@/lib/use-today";

const publisher = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

/** Where a value comes from. Pass kind="date" for deadlines, which go out of date faster. */
export function SourceLine({ evidence, kind = "record" }: { evidence: Evidence[]; kind?: "record" | "date" }) {
  const t = useT();
  const locale = useLocale();
  const today = useToday();
  /** Bulgarian text on an English page. */
  const foreign = (text: string) => locale !== "bg" && /\p{Script=Cyrillic}/u.test(text);
  if (evidence.length === 0) return <p className="text-xs text-muted">{t("No source yet")}</p>;

  return (
    <ul className="space-y-1.5 text-xs text-muted">
      {evidence.map((e, i) => {
        const stale = today !== null && (kind === "date" ? isStaleDate(e.checkedAt, today) : isStaleRecord(e.checkedAt, today));
        return (
          <li key={`${e.url}-${i}`}>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <a href={e.url} target="_blank" rel="noreferrer" title={foreign(e.title) ? undefined : e.title} className="break-all font-semibold text-primary underline underline-offset-2 hover:text-primary-hover">
                {publisher(e.url)}
                <span className="sr-only"> ({t("opens in a new tab")})</span>
              </a>
              <span>{t("Checked {date}", { date: formatDate(e.checkedAt, locale) })}</span>
              {e.tier > 2 && <span>{t("Not an official source")}</span>}
              {stale && (
                <span className="inline-flex items-center gap-1 font-semibold text-[#8a6420]">
                  <Icon name="alert" className="h-3.5 w-3.5" />
                  {t("This check is old. Open the page before you rely on it.")}
                </span>
              )}
            </p>
            {e.excerpt && (
              <details className="mt-0.5">
                <summary className="cursor-pointer hover:text-primary">{foreign(e.excerpt) ? t("Show the exact words (in Bulgarian)") : t("Show the exact words")}</summary>
                <blockquote lang={foreign(e.excerpt) ? "bg" : undefined} className="mt-1 border-l-2 border-primary/40 pl-3 text-[13px] leading-[1.55] text-foreground/80">“{e.excerpt}”</blockquote>
              </details>
            )}
          </li>
        );
      })}
    </ul>
  );
}

type Tone = "good" | "warn" | "bad" | "plain";

const tones: Record<Tone, string> = {
  good: "border-primary/30 bg-primary/5 text-primary",
  warn: "border-amber/60 bg-amber/10 text-[#7a5718]",
  bad: "border-magenta/40 bg-magenta/5 text-[#9c2f1c]",
  plain: "border-control bg-background text-foreground/75",
};

/** Icon and words together, so the status never depends on colour. */
export function StatusTag({ icon, tone, children }: { icon: IconName; tone: Tone; children: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-[6px] border px-2 py-0.5 text-xs font-semibold ${tones[tone]}`}>
      <Icon name={icon} className="h-3.5 w-3.5 shrink-0" />
      {children}
    </span>
  );
}

const dateTags: Record<DateStatus, { icon: IconName; tone: Tone; label: string }> = {
  confirmed: { icon: "check", tone: "good", label: "On the official page" },
  estimated: { icon: "clock", tone: "warn", label: "Estimate, not official" },
  user_reported: { icon: "user", tone: "plain", label: "Added by a student" },
  unverified: { icon: "alert", tone: "warn", label: "Not verified yet" },
  expired: { icon: "clock", tone: "bad", label: "Date has passed" },
};

export function DateStatusTag({ status }: { status: DateStatus }) {
  const t = useT();
  const s = dateTags[status];
  return <StatusTag icon={s.icon} tone={s.tone}>{t(s.label)}</StatusTag>;
}

const fieldTags: Record<FieldStatus, { icon: IconName; tone: Tone; label: string }> = {
  sourced: { icon: "check", tone: "good", label: "From the official page" },
  conflicting: { icon: "alert", tone: "bad", label: "Official pages disagree" },
  unverified: { icon: "alert", tone: "warn", label: "Not verified yet" },
};

export function FieldStatusTag({ status }: { status: FieldStatus }) {
  const t = useT();
  const s = fieldTags[status];
  return <StatusTag icon={s.icon} tone={s.tone}>{t(s.label)}</StatusTag>;
}
