import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/privacy", t("Privacy Policy"));
}

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      sections={[
        { heading: "What we collect", text: "Profile details, academic background, application preferences and the texts you write here. We don't ask for passport scans, identity numbers or document uploads." },
        { heading: "Why we collect it", text: "To recommend programmes, generate your calendar and checklists, and deliver adviser services you request." },
        { heading: "Results of your applications", text: "You can record what a university answered: the decision, the month, your admission score and whether you enrolled. This is optional. Without an account it stays in your browser and is not sent to us. With an account we store it with the rest of your plan, where a parent you linked and the counsellors of a school you joined can see it." },
        { heading: "Admission score calculator", text: "The grades you type into the score calculator stay in this browser tab and are not sent to us. They are saved to your profile only if you press the save button." },
        { heading: "Anonymous figures", text: "Separately, and only if you turn it on, we keep a reduced copy of your results to make figures about applications: programme, starting year, decision, month, grade band, type of diploma and rounded score. It has no name, email, school, city, date of birth or free text. This copy is not anonymous: it is linked to your account by an internal number so that you can delete it. You can turn it off any time in your account, and then we delete the copy. We also delete it if you delete your account, or if you are under 14 and your parent withdraws their consent." },
        { heading: "What we publish", text: "Only rounded counts per programme and starting year, only when each group shown has at least 10 students, and only once per year. We don't recalculate them, so figures already published stay when someone withdraws. We always say that students reported the results themselves and that we haven't checked them." },
        { heading: "Minors", text: "Some users may be under 18. We apply age-appropriate processes and parental involvement where required by law." },
        { heading: "Your rights", text: "Under the GDPR you can access, correct, export or delete your data at any time. With an account you can do this on the Account page: download your plan and results as a file, stop sharing results, or delete them." },
      ]}
    />
  );
}
