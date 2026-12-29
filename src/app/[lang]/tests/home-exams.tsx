import { Button } from "@/components/ui";
import Link from "@/components/link";
import { getLocale, getT } from "@/i18n/server";
import { formatDate } from "@/lib/format";
import { formulaUniversities, maturaDates, maturaSource, maturaUse } from "@/lib/home-exams";

/** Maturas and entrance exams in Bulgaria: this year's dates, and which maturas count at how many universities. */
export async function HomeExams() {
  const t = await getT();
  const locale = await getLocale();
  return (
    <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
      <div>
        <h2 className="font-serif text-[28px] font-semibold leading-[1.3] text-primary md:text-[36px]">{t("Matura dates in 2027")}</h2>
        <dl className="mt-6 divide-y divide-line border-y border-line">
          {maturaDates.map((d) => (
            <div key={d.label} className="grid gap-1 py-4 sm:grid-cols-[1fr_auto] sm:gap-6">
              <dt className="font-semibold">{t(d.label)}</dt>
              <dd className="font-bold text-primary">
                {d.to ? `${formatDate(d.from, locale)} – ${formatDate(d.to, locale)}` : formatDate(d.from, locale)}
                {d.time && `, ${d.time}`}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm text-muted">
          <a href={maturaSource.url} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-2">
            {t("Order of the Minister of Education of 31 August 2026")}
          </a>
          {", "}
          {t("read on {date}", { date: formatDate(maturaSource.checkedAt, locale) })}
        </p>
        <p className="mt-5 leading-[1.6]">
          <Link href="/guides/entrance-exam-dates" className="font-semibold text-primary underline underline-offset-2">{t("Entrance exam dates by university")}</Link>
        </p>
      </div>
      <div>
        <h2 className="font-serif text-[28px] font-semibold leading-[1.3] text-primary md:text-[36px]">{t("Which maturas count for university")}</h2>
        <p className="mt-3 leading-[1.6]">
          {t("At how many of the {n} universities in our score calculator the matura can count towards at least one speciality:", { n: formulaUniversities })}
        </p>
        <ul className="mt-5 space-y-2.5">
          {maturaUse.map((m) => (
            <li key={m.name} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_2rem] items-center gap-3 text-sm">
              <span>{t(m.name)}</span>
              <span aria-hidden className="h-2.5 rounded-full bg-primary/10">
                <span className="block h-full rounded-full bg-primary" style={{ width: `${(m.universities / formulaUniversities) * 100}%` }} />
              </span>
              <span className="text-right font-bold">{m.universities}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 leading-[1.6]">
          {t("Some specialities, such as medicine, also need the university's own entrance exam.")}{" "}
          <Link href="/score" className="font-semibold text-primary underline underline-offset-2">
            {t("See the rules by university")}
          </Link>
        </p>
        <div className="mt-6">
          <Button href="/score" variant="solid">
            {t("Work out my score")}
          </Button>
        </div>
      </div>
    </div>
  );
}
