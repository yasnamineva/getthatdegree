"use client";

// Bilingual reference template for teachers (ROADMAP §14, after Unifrog).
// Shown on the review page when a student shares "Notes for my referee".
// Both languages are always available: Bulgarian teachers often write
// references in English for universities abroad.

import { useState } from "react";
import { useLocale, useT } from "@/i18n/client";

const guide = {
  en: {
    intro: "A structure most universities recognise. UCAS references have three sections and a 4,000-character limit; check the format for each route.",
    parts: [
      ["Relationship", "How long and in what role you have known the student (subject, class, years)."],
      ["Academic ability", "Results with context: predicted or Matura grades, rank in class or year group, olympiads. Compare with peers where you can."],
      ["Suitability for the course", "Two or three qualities relevant to the subject, each with an example you saw yourself."],
      ["Character", "Initiative, reliability, how they work with others. One example is worth three adjectives."],
      ["Context", "Anything that affected results (illness, family circumstances, school disruption), only with the student's agreement."],
      ["Recommendation", "A clear closing statement of support, your name, role, school and contact details."],
    ],
    note: "Write it yourself and keep it truthful; universities may verify references. Grading in Bulgaria is on a 2–6 scale: explain it if you write for a university abroad.",
  },
  bg: {
    intro: "Структура, която повечето университети познават. Препоръките в UCAS имат три части и до 4000 знака; проверете формата за всяка система.",
    parts: [
      ["Връзка с ученика", "Откога и в каква роля познавате ученика (предмет, клас, години)."],
      ["Академични способности", "Резултати в контекст: очаквани оценки или ДЗИ, място в класа или випуска, олимпиади. Сравнете с връстниците, където е възможно."],
      ["Пригодност за специалността", "Две-три качества, свързани с предмета, всяко с пример, който сте видели лично."],
      ["Личностни качества", "Инициативност, надеждност, работа с другите. Един пример е по-силен от три прилагателни."],
      ["Контекст", "Обстоятелства, повлияли на резултатите (болест, семейни причини, прекъсване на обучението), само със съгласието на ученика."],
      ["Препоръка", "Ясно заключение в подкрепа, име, длъжност, училище и данни за контакт."],
    ],
    note: "Напишете препоръката сами и я дръжте вярна; университетите може да я проверят. Ако пишете за университет в чужбина, обяснете шестобалната система.",
  },
} as const;

export function ReferenceGuide() {
  const t = useT();
  const locale = useLocale();
  const [lang, setLang] = useState<"bg" | "en">(locale === "bg" ? "bg" : "en");
  const g = guide[lang];
  return (
    <div className="rounded-[18px] bg-navy p-5 text-white">
      <div className="flex items-center justify-between gap-3">
        <p className="font-serif text-lg font-bold">{t("Writing the reference")}</p>
        <div className="flex rounded-full border border-white/30 p-0.5 text-xs font-semibold" role="group" aria-label={t("Template language")}>
          {(["bg", "en"] as const).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={lang === l}
              onClick={() => setLang(l)}
              className={`rounded-full px-2.5 py-1 ${lang === l ? "bg-white text-navy" : "text-white/80 hover:text-white"}`}
            >
              {l === "bg" ? "БГ" : "EN"}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-2 text-sm leading-[1.55] text-white/80" lang={lang}>
        {g.intro}
      </p>
      <ol className="mt-4 space-y-2.5 text-sm" lang={lang}>
        {g.parts.map(([title, text], i) => (
          <li key={title} className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan/20 text-xs font-bold text-cyan">{i + 1}</span>
            <span>
              <span className="font-semibold">{title}.</span> <span className="text-white/80">{text}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-xs leading-[1.5] text-white/70" lang={lang}>
        {g.note}
      </p>
    </div>
  );
}
