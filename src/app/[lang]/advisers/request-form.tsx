"use client";

import { useState } from "react";
import { addOns } from "@/lib/packages";
import { useT } from "@/i18n/client";
import { useStudent } from "@/lib/student-store";

const inputClass = "w-full rounded-[12px] border border-control bg-background px-4 py-3 focus:border-primary focus:outline-none";
const labelClass = "mb-2 block text-sm font-semibold text-muted";

export function RequestForm() {
  const t = useT();
  const { profile } = useStudent();
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="border-2 border-primary p-8">
        <h3 className="font-serif text-2xl font-bold">{t("Not sent")}</h3>
        <p className="mt-2 text-muted">
          {t("This form isn't connected yet, so nobody has received your message. Please try again after we open adviser services.")}
        </p>
        <button type="button" onClick={() => setSent(false)} className="mt-6 text-sm font-semibold text-primary underline">
          {t("Back to the form")}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
      className="space-y-5"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className={labelClass}>{t("Name")}</span>
          <input required name="name" defaultValue={profile?.name} className={inputClass} autoComplete="name" />
        </label>
        <label className="block">
          <span className={labelClass}>{t("Email")}</span>
          <input required type="email" name="email" defaultValue={profile?.email} className={inputClass} autoComplete="email" />
        </label>
      </div>
      <label className="block">
        <span className={labelClass}>{t("Service")}</span>
        <select name="service" className={inputClass} defaultValue="">
          <option value="" disabled>{t("Select a service")}</option>
          {addOns.map((a) => (
            <option key={a.name} value={a.name}>{t(a.name)}</option>
          ))}
          <option value="Not sure yet">{t("Not sure yet")}</option>
        </select>
      </label>
      <label className="block">
        <span className={labelClass}>{t("What do you need help with?")}</span>
        <textarea required name="message" rows={5} className={inputClass} />
      </label>
      <button type="submit" className="bg-primary px-6 py-3 rounded-full text-base font-semibold text-white hover:bg-primary-hover">
        {t("Send request")}
      </button>
    </form>
  );
}
