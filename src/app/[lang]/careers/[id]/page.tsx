import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/link";
import { Icon } from "@/components/icons";
import { AppHero } from "@/components/hero";
import { Button, Container, VerificationBadge } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { careerMeta, careers, getCareer, outlookLabels, valueLabels, type TaskMode } from "@/lib/careers";
import { taskMix } from "@/lib/career-match";
import { getField } from "@/lib/fields";
import { programmes } from "@/lib/catalog";
import { SaveCareerButton } from "./save-button";
import { TaskMixBar } from "../task-mix-bar";

export function generateStaticParams() {
  return careers.map((c) => ({ id: c.id }));
}

// Sent as one finished page, with no loading placeholder, so the text is in the HTML for search engines too.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/careers/[id]">): Promise<Metadata> {
  const { id } = await params;
  const t = await getT();
  const c = getCareer(id);
  return pageMeta(t, await getLocale(), `/careers/${id}`, c ? t(c.title) : t("Career"), { description: c && t(c.summary), index: Boolean(c) });
}

const modeStyles: Record<TaskMode, { label: string; className: string }> = {
  human: { label: "Mostly human", className: "bg-navy text-white" },
  assisted: { label: "AI-assisted", className: "bg-[#3f6fa8] text-white" },
  automated: { label: "Largely automated", className: "bg-[#cadff5] text-ink" },
};

const exposureText = { low: "Low", medium: "Medium", high: "High" } as const;
const tendencyText = { augment: "Mostly helps people", mixed: "Helps with some tasks, takes over others", automate: "Takes over many tasks" } as const;
const payText = { below: "Below average", average: "Around average", above: "Above average", high: "Well above average" } as const;

export default async function CareerPage({ params }: PageProps<"/[lang]/careers/[id]">) {
  const { id } = await params;
  const c = getCareer(id);
  if (!c) notFound();
  const t = await getT();
  const programmeCount = programmes.filter((p) => c.fields.includes(p.fieldId)).length;
  const related = c.related.map(getCareer).filter((r) => r !== undefined);

  return (
    <>
      <AppHero eyebrow={t("Career")} title={t(c.title)} lead={t(c.summary)}>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <SaveCareerButton id={c.id} />
          <span className="rounded-full bg-white/15 px-3 py-1 text-sm">ISCO-08 {c.isco}</span>
          <span className="rounded-full bg-white/15 px-3 py-1 text-sm">{t(c.studyYears)}</span>
        </div>
      </AppHero>

      <section className="!bg-sand">
        <Container className="grid gap-8 py-12 md:py-16 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 space-y-6">
            <Card title={t("A typical day")} icon="clock">
              <p className="leading-[1.7]">{t(c.day)}</p>
            </Card>

            <Card title={t("How AI may change this job")} icon="sparkle">
              <TaskMixBar mix={taskMix(c)} compact />
              <ul className="mt-5 divide-y divide-line">
                {c.tasks.map((task) => (
                  <li key={task.task} className="flex items-center justify-between gap-4 py-3">
                    <span>{t(task.task)}</span>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${modeStyles[task.mode].className}`}>{t(modeStyles[task.mode].label)}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                <Fact label={t("Exposure to AI")} value={t(exposureText[c.ai.exposure])} />
                <Fact label={t("What AI mostly does here")} value={t(tendencyText[c.ai.tendency])} />
              </dl>
              <p className="mt-5 leading-[1.7] text-foreground/85">{t(c.ai.note)}</p>
              <div className="mt-5 rounded-[18px] bg-primary/[0.06] p-4">
                <p className="text-sm font-semibold">{t("How to stay valuable")}</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {c.ai.staySharp.map((s) => (
                    <li key={s} className="rounded-full bg-background px-3 py-1 text-sm">
                      {t(s)}
                    </li>
                  ))}
                </ul>
              </div>
            </Card>

            <Card title={t("How to get there")} icon="cap">
              <p className="leading-[1.7]">{t(c.studyYears)}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {c.fields.map((f) => (
                  <Link key={f} href={`/discover/fields/${f}`} className="rounded-full border border-control px-3 py-1 text-sm hover:border-primary hover:text-primary">
                    {t(getField(f).label)}
                  </Link>
                ))}
              </div>
              {c.subjects.length > 0 && (
                <p className="mt-4 text-sm text-muted">
                  {t("School subjects that help")}: {c.subjects.map((s) => t(s)).join(", ")}
                </p>
              )}
              <div className="mt-6">
                <Button href={`/wizard?fields=${c.fields.join(",")}`} variant="solid">
                  {programmeCount > 0 ? t("Find {n} matching programmes", { n: programmeCount }) : t("Find programmes")}
                </Button>
              </div>
            </Card>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-32 lg:self-start">
            <div className="navy-band rounded-[18px] p-6 text-white shadow-soft">
              <h2 className="font-serif text-lg font-bold">{t("Outlook")}</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <Row label={t("Demand in Bulgaria")} value={t(outlookLabels[c.outlook.bg])} />
                <Row label={t("Demand in the EU")} value={t(outlookLabels[c.outlook.eu])} />
                {c.outlook.shortageBg && <Row label={t("Skills shortage")} value={t("Yes, in Bulgaria")} />}
                <Row label={t("Pay in Bulgaria")} value={t(payText[c.pay.bg])} />
                <Row label={t("Pay in the EU")} value={t(payText[c.pay.eu])} />
              </dl>
            </div>
            <div className="rounded-[18px] border border-line bg-background p-6 text-sm">
              <p className="font-semibold">{t("Good fit if you value")}</p>
              <p className="mt-1 text-muted">{c.values.map((v) => t(valueLabels[v].label)).join(", ")}</p>
              <p className="mt-4 font-semibold">{t("Key skills")}</p>
              <p className="mt-1 text-muted">{c.skills.map((s) => t(s)).join(", ")}</p>
            </div>
            {related.length > 0 && (
              <div className="rounded-[18px] border border-line bg-background p-6">
                <p className="font-serif text-lg font-bold">{t("Related careers")}</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {related.map((r) => (
                    <li key={r.id}>
                      <Link href={`/careers/${r.id}`} className="text-primary hover:underline">
                        {t(r.title)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="space-y-2 text-xs text-muted">
              <VerificationBadge status={c.status} />
              <p>
                {t("Outlook, pay and AI notes are editorial estimates from ILO, WEF, Cedefop and AI-usage studies, last reviewed {date}.", {
                  date: careerMeta.lastVerified,
                })}
              </p>
            </div>
          </aside>
        </Container>
      </section>
    </>
  );
}

function Card({ title, icon, children }: { title: string; icon: "clock" | "sparkle" | "cap"; children: React.ReactNode }) {
  return (
    <section className="rounded-[18px] border border-line bg-background p-6 sm:p-8">
      <h2 className="flex items-center gap-3 font-serif text-2xl font-bold">
        <Icon name={icon} className="h-6 w-6 text-primary" />
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[18px] bg-sand p-4">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 font-semibold">{value}</dd>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-white/70">{label}</dt>
      <dd className="text-right font-semibold">{value}</dd>
    </div>
  );
}
