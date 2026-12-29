import { uniName } from "@/lib/university-name";
import type { Metadata } from "next";
import { SourceLine } from "@/components/evidence";
import Link from "@/components/link";
import { AppHero } from "@/components/hero";
import { Container, SectionHeading } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { getUniversity } from "@/lib/catalog";
import type { Evidence } from "@/lib/evidence";
import { scoreNames } from "@/lib/score-names";
import { scoreFormulas } from "@/lib/scores";
import { pageMeta } from "@/lib/seo";
import { Calculator } from "./calculator";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/score", t("Admission score calculator for Bulgaria"));
}

const rules = "https://www.uni-sofia.bg/index.php/bul/priem/priem_za_obrazovatelno_kvalifikacionna_stepen_bakalav_r_i_magist_r_sled_sredno_obrazovanie/kandidatstudentska_kampaniya_2027/pravilnik_za_priemane_na_studenti_v_sofijskiya_universitet_sv_kliment_ohridski_za_uchebnata_2027_2028_g";
const ruleSources: Evidence[] = [
  {
    url: `${rules}/obrazuvane_na_s_stezatelen_bal`,
    title: "Софийски университет, правилник за прием 2027/2028: образуване на състезателен бал",
    tier: 1,
    checkedAt: "2026-12-24",
    excerpt: "Балът за класиране на кандидат-студентите се образува като сума от конкурсни оценки, умножени със съответен коефициент и балообразуващи оценки от дипломата за средно образование",
  },
  {
    url: `${rules}/klasirane_na_kandidat_studentite`,
    title: "Софийски университет, правилник за прием 2027/2028: класиране на кандидат-студентите",
    tier: 1,
    checkedAt: "2026-12-24",
    excerpt: "Класирането се извършва по низходящ ред на състезателния бал и по реда на посочените от кандидата желани специалности, форми и основания на прием, съгласно утвърдените места.",
  },
];

const covered = [...new Set(scoreFormulas.map((f) => f.universityId))]
  .map((id) => ({ university: getUniversity(id), specialties: [...new Set(scoreFormulas.filter((f) => f.universityId === id).flatMap((f) => f.specialties))].sort((a, b) => a.localeCompare(b, "bg")) }))
  .sort((a, b) => a.university.name.localeCompare(b.university.name));

export default async function ScorePage() {
  const t = await getT();
  const locale = await getLocale();
  const steps = [
    { title: t("It is a sum"), text: t("The university multiplies your exam grades by a number called a coefficient, then usually adds grades from your diploma. Each university and speciality has its own formula, so your score is different in each one.") },
    { title: t("A matura can count as an exam"), text: t("Many universities accept a matura grade in place of their own entrance exam. If you have both, Sofia University, for example, uses the one that gives you the higher score.") },
    { title: t("The highest scores go first"), text: t("The university puts everyone in order from the highest score down and offers places in rounds. The score of the last person who gets a place is the lowest admitted score. Nobody knows it in advance.") },
  ];
  return (
    <>
      <AppHero photo="grades-calculator"
        title={t("Work out your admission score")}
        lead={t("Enter your grades once and see your score at Bulgarian universities. We use the formula each university has published and link to it.")}
      />

      <Container className="py-14 md:py-20">
        <Calculator />
      </Container>

      <section className="!bg-sand">
        <Container className="py-14 md:py-20">
          <SectionHeading title={t("How the admission score works")} />
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.title} className="border-t-2 border-primary pt-4">
                <h3 className="font-serif text-xl font-bold">{s.title}</h3>
                <p className="mt-2 leading-[1.6]">{s.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 max-w-3xl space-y-4 leading-[1.6]">
            <p>
              <strong>{t("An example with made-up grades:")}</strong>{" "}
              {t("the formula is 3 × the maths exam + the maths grade from the diploma + the Bulgarian grade from the diploma. With 5.50 on the exam, 5.00 in maths and 6.00 in Bulgarian, the score is 3 × 5.50 + 5.00 + 6.00 = 27.50.")}
            </p>
            <p>{t("Does your diploma show both a class grade and a matura grade in the same subject? Sofia University then counts the matura grade as the diploma grade. Check what your university does.")}</p>
            <p><Link href="/guides/entrance-exam-dates" className="font-semibold text-primary underline underline-offset-2">{t("Entrance exam dates by university")}</Link></p>
            <p>{t("This page is a calculator, not a promise. The university works out your official score and decides who gets a place.")}</p>
          </div>
          <div className="mt-6">
            <p className="mb-2 text-sm font-semibold">{t("We checked this explanation against Sofia University's rules for 2027/28:")}</p>
            <SourceLine evidence={ruleSources} />
          </div>
        </Container>
      </section>

      <Container className="py-14 md:py-20">
        <SectionHeading title={t("Universities and specialities in the calculator")} lead={t("We add a formula only when we have read it on an official page. If yours is missing, look for it on the university's admissions page.")} />
        {covered.length === 0 ? (
          <p className="mt-6">{t("There are none yet.")}</p>
        ) : (
          <div className="mt-8 grid gap-x-10 gap-y-9 md:grid-cols-2">
            {covered.map(({ university, specialties }) => (
              <section key={university.id} className="min-w-0 border-t-2 border-primary pt-4">
                <h3 className="font-serif text-lg font-bold">
                  <Link href={`/universities/${university.id}`} className="hover:text-primary">{uniName(university.name, t)}</Link>
                </h3>
                <p className="mt-2 break-words text-sm leading-[1.6]">{specialties.map((x) => (locale === "en" && scoreNames[x]) || t(x)).join(", ")}</p>
              </section>
            ))}
          </div>
        )}
      </Container>
    </>
  );
}
