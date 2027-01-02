import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { VisitSwitch } from "@/components/visit-switch";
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
      lead={"You can use the whole site without an account. What you enter stays in your own browser, and we don't see it."}
      sections={[
        { heading: "What stays in your browser", text: "Your browser keeps these so the site works between visits. They are not sent to us:", points: [
          "Your profile, saved programmes and scholarships, plan, budget and letters.",
          "Grades in the score calculator and answers in the career test. These disappear when you close the tab, unless you save them.",
          "Pages for reading your plan offline, if you install the site on your phone.",
        ] },
        { heading: "How to delete it", text: "Clear the data for getthatdegree.com in your browser settings. We have no copy, so we can't restore it. On a shared computer, do this when you finish." },
        { heading: "Cookies", text: "There is one cookie. It remembers the language you choose with the language button, for one year. We show no advertising and don't follow you to other sites. The visit counter below uses no cookies, so there is no cookie banner." },
        { heading: "How we count visits", text: "We count visits to see which pages and which of our posts help. For each page you open, we record its address without your searches or filters, the site you came from, your approximate location, and your type of device, browser and operating system. From your IP address and browser details Vercel makes a code that tells visits apart. It deletes the code after 24 hours and doesn't show it to us. We don't see who you are, and we can view the figures for up to 12 months. We do this to improve the site (legitimate interest, Art. 6(1)(f) GDPR). You can turn it off here for this browser:", extra: <VisitSwitch /> },
        { heading: "Useful actions we count", text: "We also count how often five useful things happen: someone saves a programme, saves a scholarship, adds a date to a calendar, opens an official page, or starts an email to us. This shows us which posts bring people the site really helps. We record which of the five it was, the language, the kind of page and, if you came from one of our posts, which post. We don't record which programme, scholarship, date or official page it was, or what you write. Vercel adds the same details as for a visit, for the same reason. The button above turns this off too." },
        { heading: "What our hosting company sees", text: "The site runs on servers of Vercel, a company in the United States. As with any website, its servers receive your IP address, browser type and the page you open. We need this to show you the site and keep it safe (legitimate interest, Art. 6(1)(f) GDPR). We don't make our own copy of these logs. Vercel takes part in the EU-U.S. Data Privacy Framework.", links: [{ label: "Vercel's privacy notice", href: "https://vercel.com/legal/privacy-notice" }] },
        { heading: "If you write to us", text: "We use your email address and message only to answer you (legitimate interest, Art. 6(1)(f) GDPR). Our mailbox is hosted by Hostinger. We delete the messages when we no longer need them. Please don't send identity documents or diplomas." },
        { heading: "What is not switched on yet", text: "Accounts, the AI assistant and coaches, error reports, email reminders and payments don't work yet, so they collect nothing. Before we switch on any of them, this page will say what data it uses, why, who receives it and how long we keep it. Where the law asks for your consent, we'll ask first." },
        { heading: "If you are under 18", text: "You can use the site without giving us your name or contact details. When accounts open, they will be for people aged 16 and over, because the site is for people applying to university." },
        { heading: "Your rights", text: "Under the GDPR you can ask to see, correct, delete, limit or move your personal data, and you can object to its use. Write to the address at the bottom of this page. We make no automatic decisions about you. You can also complain to the data protection authority in your country. In Bulgaria that is:", links: [{ label: "Commission for Personal Data Protection, 2 Prof. Tsvetan Lazarov Blvd, Sofia 1592", href: "https://cpdp.bg/" }] },
        { heading: "Links to other sites", text: "We link to universities and other official pages. When you open one, its own privacy policy applies. If you choose Google Calendar under \"Remind me\", Google receives the name, date and description of that event." },
      ]}
    />
  );
}
