"use client";

import { useId, useState } from "react";
import { inputClass, labelClass, selectClass } from "@/components/form";
import { useT } from "@/i18n/client";
import { contactTopics, emailLinks, type ContactTopic } from "@/lib/contact";
import { operator } from "@/lib/operator";

/** Writes an email in the visitor's own mail app. There is no server behind it, so it never claims that something was sent. */
export function ContactForm({ topic: first = "applying" }: { topic?: ContactTopic }) {
  const t = useT();
  const id = useId();
  const [topic, setTopic] = useState<ContactTopic>(first);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const label = contactTopics.find((x) => x.id === topic)!.label;
  const links = emailLinks(t(label), message);

  async function copy() {
    try {
      await navigator.clipboard.writeText(message.trim());
      setCopied("yes");
    } catch {
      setCopied("no");
    }
  }
  // A long text doesn't fit in the link: copy it, so it only has to be pasted.
  const open = () => {
    if (!links.fits) void copy();
  };

  return (
    <div className="space-y-5 rounded-[24px] border border-line bg-white p-6 md:p-8">
      <div>
        <label htmlFor={`${id}-topic`} className={labelClass}>{t("What is it about?")}</label>
        <select id={`${id}-topic`} value={topic} onChange={(e) => setTopic(e.target.value as ContactTopic)} className={selectClass}>
          {contactTopics.map((x) => <option key={x.id} value={x.id}>{t(x.label)}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-message`} className={labelClass}>{t("Your message")}</label>
        <textarea
          id={`${id}-message`}
          rows={7}
          maxLength={3000}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            setCopied("");
          }}
          aria-describedby={`${id}-hint`}
          className={`${inputClass} !h-auto py-3`}
        />
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">{t("Please don't send identity documents or diplomas.")}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <a href={links.app} onClick={open} className="inline-flex min-h-[50px] items-center rounded-full bg-primary px-6 font-semibold text-white hover:bg-primary-hover">{t("Open in my email app")}</a>
        <a href={links.gmail} onClick={open} target="_blank" rel="noreferrer" className="inline-flex min-h-[50px] items-center rounded-full border border-primary px-6 font-semibold text-primary hover:bg-page">{t("Open in Gmail")}</a>
        <button type="button" onClick={copy} disabled={!message.trim()} className="min-h-[50px] px-2 font-semibold text-primary underline underline-offset-2 disabled:text-muted disabled:no-underline">{t("Copy the text")}</button>
      </div>
      <p role="status" className="text-sm leading-[1.6]">
        {copied === "yes"
          ? t("Copied. Paste it into an email to {email}.", { email: operator.email })
          : copied === "no"
            ? t("Your browser didn't let us copy it. Select the text and copy it yourself.")
            : links.fits
              ? t("The message is sent only when you press Send in your own email.")
              : t("This text is long. When you open your email, we'll copy it for you to paste.")}
      </p>
    </div>
  );
}
