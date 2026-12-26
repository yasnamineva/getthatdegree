"use client";

import { useId, useRef, useState } from "react";
import { inputClass, labelClass, PrimaryButton, selectClass } from "@/components/form";
import { Icon } from "@/components/icons";
import { useT } from "@/i18n/client";
import { operator } from "@/lib/operator";

const fields = [
  { value: "requirements", label: "An entry requirement" },
  { value: "fees", label: "A fee" },
  { value: "dates", label: "A date or deadline" },
  { value: "language", label: "The teaching language" },
  { value: "link", label: "A link that doesn't work" },
  { value: "other", label: "Something else" },
];

const MAX = 1000;

/** "Something wrong or out of date?" on programme pages. Success is shown only once the server has stored the report. */
export function ReportError({ programmeId }: { programmeId: string }) {
  const t = useT();
  const id = useId();
  const busy = useRef(false);
  // Same text, same key: a retry after a lost reply can't create a second report.
  const attempt = useRef({ body: "", key: "" });
  const [open, setOpen] = useState(false);
  const [field, setField] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [problem, setProblem] = useState("");
  const [ticket, setTicket] = useState("");

  async function send() {
    if (busy.current) return;
    if (!field) return setProblem("Choose what is wrong.");
    if (message.trim().length < 5) return setProblem("Tell us in a few words what is wrong.");
    busy.current = true;
    setProblem("");
    setState("sending");
    try {
      const body = JSON.stringify({ programmeId, field, message: message.trim() });
      if (attempt.current.body !== body) attempt.current = { body, key: crypto.randomUUID() };
      const res = await fetch("/api/v1/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": attempt.current.key },
        body,
      });
      if (res.status !== 201) throw new Error();
      const reply = (await res.json().catch(() => null)) as { data?: { ticketId?: string } } | null;
      setTicket(reply?.data?.ticketId ?? "");
      setState("sent");
    } catch {
      setState("failed");
    } finally {
      busy.current = false;
    }
  }

  if (state === "sent")
    return (
      <section role="status" className="rounded-[18px] border border-line bg-sand p-6">
        <p className="flex items-center gap-2 font-serif text-xl font-bold">
          <Icon name="check" className="h-5 w-5 text-primary" /> {t("Thank you, we've got your report")}
        </p>
        <p className="mt-2 text-sm">{t("We'll check it against the official page.")}</p>
        {ticket && <p className="mt-2 break-all text-xs text-muted">{t("Report number: {id}", { id: ticket })}</p>}
      </section>
    );

  return (
    <section className="rounded-[18px] border border-line bg-sand p-6">
      <h2 className="font-serif text-xl font-bold">{t("Something wrong or out of date?")}</h2>
      <p className="mt-2 text-sm">{t("Tell us and we'll check it against the official page.")}</p>
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="mt-4 h-11 rounded-[18px] border border-primary bg-background px-5 font-semibold text-primary hover:bg-primary hover:text-white">
          {t("Report a problem")}
        </button>
      ) : (
        <form
          noValidate
          className="mt-5 space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
        >
          <div>
            <label htmlFor={`${id}-field`} className={labelClass}>{t("What is it about?")}</label>
            <select id={`${id}-field`} value={field} onChange={(e) => setField(e.target.value)} className={selectClass}>
              <option value="">{t("Choose…")}</option>
              {fields.map((f) => (
                <option key={f.value} value={f.value}>{t(f.label)}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-message`} className={labelClass}>{t("What is wrong?")}</label>
            <textarea
              id={`${id}-message`}
              rows={4}
              maxLength={MAX}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              aria-describedby={`${id}-hint`}
              className={`${inputClass} !h-auto py-3`}
            />
            <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">{t("Don't include your name, contact details or grades. A link to the right page helps.")}</p>
          </div>
          {problem && <p role="alert" className="flex items-center gap-2 text-sm font-semibold text-plum"><Icon name="alert" className="h-4 w-4 shrink-0" /> {t(problem)}</p>}
          {state === "failed" && (
            <p role="alert" className="flex items-start gap-2 text-sm font-semibold text-plum">
              <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                {t("Your report didn't reach us. Your text is still here, so you can try again.")} {t("Or write to us at")}{" "}
                <a href={`mailto:${operator.email}`} className="underline underline-offset-2">{operator.email}</a>
              </span>
            </p>
          )}
          {state === "sending" ? (
            <p role="status" className="flex h-12 items-center font-semibold text-muted">{t("Sending…")}</p>
          ) : (
            <PrimaryButton>{state === "failed" ? t("Try again") : t("Send report")}</PrimaryButton>
          )}
        </form>
      )}
    </section>
  );
}
