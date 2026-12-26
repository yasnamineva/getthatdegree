import { Suspense, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import { AppHero } from "@/components/hero";
import { Button, Container } from "@/components/ui";
import { getT } from "@/i18n/server";
import { adminGate, type AdminGate } from "@/lib/server/admin-data";
import { AdminNav } from "./admin-nav";
import { MfaScreen } from "./mfa-screen";
import { PublicQuality } from "./quality-panel";

type Open = Extract<AdminGate, { state: "ok" }>;

/**
 * Frame for every admin page. `children` runs on the server, and only after
 * this request's session, stored role and second factor have been checked.
 */
export async function AdminPage({ title, lead, children }: { title: string; lead: string; children: (session: Open) => Promise<ReactNode> }) {
  const t = await getT();
  return (
    <>
      <AppHero eyebrow={t("Data review")} title={title} lead={lead} />
      <section className="!bg-sand">
        <Container className="py-10 md:py-14">
          <Suspense fallback={<div role="status" aria-label={t("Loading")} className="h-[420px] animate-pulse rounded-[18px] bg-white/60" />}>
            <Gate>{children}</Gate>
          </Suspense>
        </Container>
      </section>
    </>
  );
}

async function Gate({ children }: { children: (session: Open) => Promise<ReactNode> }) {
  const t = await getT();
  const gate = await adminGate();
  if (gate.state === "ok")
    return (
      <div className="space-y-8">
        <AdminNav admin={gate.role === "admin"} />
        {await children(gate)}
      </div>
    );
  if (gate.state === "mfa") return <MfaScreen />;
  if (gate.state === "not_configured")
    return (
      <div className="space-y-8">
        <Message icon="alert" title={t("The review console isn't set up yet")}>
          <p>{t("It needs Supabase and one database migration. The regular check of the official pages works without it.")}</p>
          <ol className="mt-4 list-decimal space-y-2 pl-5">
            <li>{t("Add the Supabase keys from .env.example to the server.")}</li>
            <li>{t("Run the migration 20261223120000_admissions_data.sql.")}</li>
            <li>{t("Give your account the admin role and send the records with scripts/push-records.mjs.")}</li>
          </ol>
          <p className="mt-4 text-sm text-muted">{t("The steps are in web/supabase/README.md.")}</p>
        </Message>
        <PublicQuality />
      </div>
    );
  if (gate.state === "signed_out")
    return (
      <Message icon="user" title={t("Sign in to continue")}>
        <p>{t("This area is for the people who check our admissions data.")}</p>
        <div className="mt-5">
          <Button href="/login?next=/admin" variant="solid">
            {t("Sign in")}
          </Button>
        </div>
      </Message>
    );
  if (gate.state === "forbidden")
    return (
      <Message icon="alert" title={t("Your account can't open this area")}>
        <p>{t("Only researchers and admins can. If you should have access, ask an admin to give your account that role.")}</p>
      </Message>
    );
  return (
    <Message icon="alert" title={t("We couldn't load this")}>
      <p>{t("The database didn't answer. Nothing was changed. Reload the page to try again.")}</p>
    </Message>
  );
}

function Message({ icon, title, children }: { icon: "alert" | "user"; title: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl rounded-[18px] border border-line bg-background p-7 md:p-9">
      <Icon name={icon} className="h-8 w-8 text-magenta" />
      <h2 className="mt-4 font-serif text-2xl font-bold">{title}</h2>
      <div className="mt-3 leading-[1.6]">{children}</div>
    </div>
  );
}
