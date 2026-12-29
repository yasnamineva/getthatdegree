"use client";

import { useEffect, useId, useRef, useState, type ComponentProps } from "react";
import { useLocale, useT } from "@/i18n/client";
import { formatDate, formatMonth } from "@/lib/format";
import { acceptNumberText, acceptText, dateFits, fits, textFits, textLimits, toNumber, type NumberLimit, type TextKind } from "@/lib/limits";

type Native = Omit<ComponentProps<"input">, "value" | "onChange" | "type" | "min" | "max" | "step" | "inputMode">;

/** Tells the form why it can't be sent, and shows the same words under the field. */
function useProblem(problem: string | null) {
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  useEffect(() => input.current?.setCustomValidity(problem ?? ""), [problem]);
  return { input, id };
}

function Problem({ id, children }: { id: string; children: string }) {
  return (
    <span id={id} role="alert" className="mt-1 block text-xs font-semibold leading-tight text-magenta">
      {children}
    </span>
  );
}

/**
 * A number between two limits. Letters, minus signs and numbers above the
 * limit can't be typed; a number that is too low or between two steps is
 * explained and never saved.
 */
export function NumberInput({ value, onChange, limit, check, className = "", ...rest }: Native & { value: number | undefined; onChange: (n: number | undefined) => void; limit: NumberLimit; check?: (n: number) => boolean }) {
  const t = useT();
  const locale = useLocale();
  const show = (n: number | undefined) => (n === undefined ? "" : locale === "bg" ? String(n).replace(".", ",") : String(n));
  const [typed, setTyped] = useState<string | null>(null);
  const [left, setLeft] = useState(true);
  const [refused, setRefused] = useState(false);
  const good = (n: number) => fits(n, limit) && (check?.(n) ?? true);

  const text = typed ?? show(value);
  const n = toNumber(text);
  const range = t("From {min} to {max}", { min: show(limit.min), max: show(limit.max) });
  const wrong = n === undefined || good(n) ? null : limit.step && n >= limit.min ? `${range}. ${t("In steps of {step}", { step: show(limit.step) })}` : range;
  const { input, id } = useProblem(wrong);
  const message = refused ? range : left ? wrong : null;

  return (
    <span className="block min-w-0">
      <input
        {...rest}
        ref={input}
        type="text"
        inputMode={limit.decimals ? "decimal" : "numeric"}
        autoComplete="off"
        maxLength={16}
        className={className}
        value={text}
        aria-invalid={message !== null}
        aria-describedby={message ? id : rest["aria-describedby"]}
        onFocus={() => setLeft(false)}
        onBlur={() => {
          setLeft(true);
          setRefused(false);
          if (!wrong) setTyped(null);
        }}
        onChange={(e) => {
          const next = acceptNumberText(e.target.value, limit);
          setRefused(next === null);
          if (next === null) return;
          setTyped(next);
          const m = toNumber(next);
          onChange(m !== undefined && good(m) ? m : undefined);
        }}
      />
      {message && <Problem id={id}>{message}</Problem>}
    </span>
  );
}

/** One line of text of a certain kind: words without digits, mixed text with at least one letter, or a phone number. */
export function TextInput({ value, onChange, kind, maxLength = textLimits.name, ...rest }: Native & { value: string; onChange: (text: string) => void; kind: TextKind }) {
  const t = useT();
  const [left, setLeft] = useState(true);
  const [refused, setRefused] = useState(false);
  const rule = kind === "phone" ? t("Digits only, at least 6") : kind === "words" ? t("Letters only") : t("Use at least one letter");
  const wrong = textFits(value, kind) ? null : rule;
  const { input, id } = useProblem(wrong);
  const message = refused ? rule : left ? wrong : null;
  return (
    <span className="block min-w-0">
      <input
        {...rest}
        ref={input}
        type={kind === "phone" ? "tel" : "text"}
        maxLength={maxLength}
        value={value}
        aria-invalid={message !== null}
        aria-describedby={message ? id : rest["aria-describedby"]}
        onFocus={() => setLeft(false)}
        onBlur={() => {
          setLeft(true);
          setRefused(false);
        }}
        onChange={(e) => {
          const next = acceptText(e.target.value, kind);
          setRefused(next !== e.target.value);
          onChange(next);
        }}
      />
      {message && <Problem id={id}>{message}</Problem>}
    </span>
  );
}

/** A day or a month between two dates. One outside them is explained and never saved. */
export function DateInput({ value, onChange, from, to, type = "date", ...rest }: Native & { value: string | undefined; onChange: (iso: string | undefined) => void; from: string; to: string; type?: "date" | "month" }) {
  const t = useT();
  const locale = useLocale();
  const [typed, setTyped] = useState<string | null>(null);
  const [left, setLeft] = useState(true);
  const cut = type === "month" ? 7 : 10;
  const [first, last] = [from.slice(0, cut), to.slice(0, cut)];
  const text = typed ?? value ?? "";
  const name = (iso: string) => (type === "month" ? formatMonth(`${iso}-01`, locale) : formatDate(iso, locale));
  const wrong = text === "" || dateFits(text, first, last) ? null : t("From {min} to {max}", { min: name(first), max: name(last) });
  const { input, id } = useProblem(wrong);
  const message = left ? wrong : null;
  return (
    <span className="block min-w-0">
      <input
        {...rest}
        ref={input}
        type={type}
        min={first}
        max={last}
        value={text}
        aria-invalid={message !== null}
        aria-describedby={message ? id : rest["aria-describedby"]}
        onFocus={() => setLeft(false)}
        onBlur={() => {
          setLeft(true);
          if (!wrong) setTyped(null);
        }}
        onChange={(e) => {
          const next = e.target.value;
          // Typing a year passes through 0002, 0020 and 0202, so keep what is typed until the field is left.
          setTyped(next);
          onChange(next !== "" && dateFits(next, first, last) ? next : undefined);
        }}
      />
      {message && <Problem id={id}>{message}</Problem>}
    </span>
  );
}
