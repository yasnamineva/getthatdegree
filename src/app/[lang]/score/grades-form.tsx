"use client";

import { uniName } from "@/lib/university-name";
import { acceptNumberText } from "@/lib/limits";
import { useState, type ReactNode } from "react";
import { labelClass } from "@/components/form";
import { useLocale } from "@/i18n/client";
import { useScoreT } from "./english";
import { getUniversity } from "@/lib/catalog";
import { maturaLevels, parseGrade, scaleRange, slotKey, type Slot } from "@/lib/score";
import { levelText, subjectText } from "./labels";

type Props = {
  slots: Slot[];
  /** Text per slot key: typed here, or taken from the profile. */
  values: Record<string, string>;
  onType: (key: string, text: string) => void;
};

export function GradesForm({ slots, values, onType }: Props) {
  const t = useScoreT();
  const of = (kind: Slot["kind"]) => slots.filter((s) => s.kind === kind);
  // One row per subject: the levels of a matura are a choice, not separate exams.
  const maturas = new Map<string, Slot[]>();
  for (const s of of("matura")) {
    const id = s.subject === "other" ? slotKey(s) : s.subject!;
    maturas.set(id, [...(maturas.get(id) ?? []), s]);
  }
  const exams = new Map<string, Slot[]>();
  for (const s of of("entrance_exam")) exams.set(s.universityId!, [...(exams.get(s.universityId!) ?? []), s]);
  const row = (s: Slot) => <GradeRow key={slotKey(s)} slot={s} value={values[slotKey(s)] ?? ""} onType={onType} />;

  return (
    <div className="grid items-start gap-5 lg:grid-cols-3">
      {of("matura").length > 0 && (
        <Group title={t("Matura")} hint={t("Only the exams you took or plan to take.")}>
          {[...maturas.values()].map((levels) => {
            const exam: Slot = { ...levels[0], name: undefined };
            return levels.some((l) => l.name) && exam.subject !== "other" ? (
              <LevelRow key={slotKey(exam)} exam={exam} names={maturaLevels.filter((name) => levels.some((l) => l.name === name))} values={values} onType={onType} />
            ) : (
              row(levels[0])
            );
          })}
        </Group>
      )}
      {of("diploma_average").length + of("diploma_subject").length > 0 && (
        <Group title={t("Diploma")} hint={t("Class grades as they are, or will be, in your diploma.")}>
          {[...of("diploma_average"), ...of("diploma_subject")].map(row)}
        </Group>
      )}
      {exams.size > 0 && (
        <Group title={t("University entrance exams")} hint={t("Each university's exam counts only for that university here.")}>
          {[...exams].map(([id, list]) => (
            <ExamGroup key={id} name={uniName(getUniversity(id).name, t)} filled={list.filter((s) => values[slotKey(s)]).length} open={exams.size === 1}>
              {list.map(row)}
            </ExamGroup>
          ))}
        </Group>
      )}
    </div>
  );
}

function Group({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 rounded-[18px] border border-line bg-background p-5">
      <legend className="float-left w-full font-serif text-lg font-bold">{title}</legend>
      <p className="clear-both pt-1 text-sm text-muted">{hint}</p>
      <div className="mt-4 space-y-3">{children}</div>
    </fieldset>
  );
}

function ExamGroup({ name, filled, open, children }: { name: string; filled: number; open: boolean; children: ReactNode }) {
  const t = useScoreT();
  const [shown, setShown] = useState<boolean | null>(null);
  return (
    <details open={shown ?? (open || filled > 0)} onToggle={(e) => setShown(e.currentTarget.open)} className="border-t border-line pt-3">
      <summary className="cursor-pointer text-sm font-semibold hover:text-primary">
        {name}
        {filled > 0 && <span className="font-normal text-muted"> · {t("{n} filled in", { n: filled })}</span>}
      </summary>
      <div className="mt-3 space-y-3">{children}</div>
    </details>
  );
}

function LevelRow({ exam, names, values, onType }: { exam: Slot; names: string[]; values: Props["values"]; onType: Props["onType"] }) {
  const t = useScoreT();
  const at = (name: string): Slot => (name ? { ...exam, name } : exam);
  const [picked, setPicked] = useState("");
  // The level is part of the key a grade is stored under, so a filled-in grade already says it.
  const level = names.find((name) => values[slotKey(at(name))]) ?? picked;
  const value = values[slotKey(at(level))] ?? "";
  function pick(name: string) {
    setPicked(name);
    if (!value) return;
    onType(slotKey(at(level)), "");
    onType(slotKey(at(name)), value);
  }
  return (
    <GradeRow slot={exam} storeAs={slotKey(at(level))} value={value} onType={onType}>
      <select
        aria-label={t("Level of the matura in {subject}", { subject: subjectText(exam, t) })}
        value={level}
        onChange={(e) => pick(e.target.value)}
        className="mt-1 block w-full max-w-[170px] rounded-[6px] border border-control bg-background px-2 py-1.5 text-xs focus:border-primary focus:outline-none"
      >
        <option value="">{t("Which level?")}</option>
        {names.map((name) => <option key={name} value={name}>{levelText(name, t)}</option>)}
      </select>
    </GradeRow>
  );
}

type RowProps = {
  slot: Slot;
  /** Where the grade goes when it isn't the slot itself. */
  storeAs?: string;
  value: string;
  onType: Props["onType"];
  children?: ReactNode;
};

function GradeRow({ slot, storeAs, value, onType, children }: RowProps) {
  const t = useScoreT();
  const locale = useLocale();
  // Complain after the student leaves the field, not while they type "5" on the way to "5.50".
  const [left, setLeft] = useState(true);
  const id = `grade-${slotKey(slot)}`;
  const range = scaleRange[slot.scale];
  const points = slot.scale === "points100";
  const wrong = left && value.trim() !== "" && parseGrade(value, slot.scale) === null;
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <label htmlFor={id} className={`${labelClass} !mb-0 break-words !font-normal`}>
            {subjectText(slot, t)}
            {points && <span className="block text-xs text-muted">{t("0 to 100 points")}</span>}
          </label>
          {children}
        </div>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          maxLength={6}
          value={value}
          onChange={(e) => {
            const next = acceptNumberText(e.target.value, { ...range, decimals: 2 });
            if (next !== null) onType(storeAs ?? slotKey(slot), next);
          }}
          onFocus={() => setLeft(false)}
          onBlur={() => setLeft(true)}
          placeholder={points ? "0–100" : locale === "bg" ? "2,00–6,00" : "2.00–6.00"}
          aria-invalid={wrong}
          aria-describedby={wrong ? `${id}-error` : undefined}
          className={`h-11 w-[104px] shrink-0 rounded-[12px] border bg-background px-3 text-right placeholder:text-xs placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 ${wrong ? "border-magenta" : "border-control"}`}
        />
      </div>
      {wrong && (
        <p id={`${id}-error`} className="mt-1 text-right text-xs font-semibold text-magenta">
          {t("Enter a number from {min} to {max}", { min: range.min, max: range.max })}
        </p>
      )}
    </div>
  );
}
