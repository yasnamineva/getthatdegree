export type NavLink = { label: string; href: string; external?: boolean };

/** Shown everywhere; the address is https://getthatdegree.com. */
export const siteName = "GetThatDegree";

export const mainNav: NavLink[] = [
  { label: "Universities", href: "/universities" },
  { label: "Countries", href: "/countries" },
  { label: "What to study", href: "/discover" },
  { label: "Scholarships", href: "/scholarships" },
];

/** "More" dropdown, grouped by stage of the journey. */
export const moreNavGroups: { title: string; links: NavLink[] }[] = [
  {
    title: "Choose",
    links: [
      { label: "University Wizard", href: "/wizard" },
      { label: "Admission score", href: "/score" },
      { label: "Careers", href: "/careers" },
      { label: "Compare", href: "/compare" },
      { label: "My plan", href: "/plan" },
      { label: "Deadlines", href: "/deadlines" },
      { label: "Offers", href: "/offers" },
      { label: "Before you leave", href: "/departure" },
    ],
  },
  {
    title: "Prepare",
    links: [
      { label: "Application guides", href: "/guides" },
      { label: "How to apply", href: "/nextsteps" },
      { label: "Key Topics", href: "/keytopics" },
      { label: "Test Prep", href: "/tests" },
      { label: "Writing Studio", href: "/studio" },
      { label: "Documents", href: "/documents" },
      { label: "Diploma translation", href: "/diploma-translation" },
    ],
  },
  {
    title: "Money",
    links: [
      { label: "Budget", href: "/money" },
      { label: "Packages", href: "/packages" },
    ],
  },
  {
    title: "GetThatDegree",
    links: [
      { label: "Account", href: "/account" },
      { label: "For parents", href: "/parent" },
      { label: "For schools", href: "/schools" },
      { label: "Advisers", href: "/advisers" },
      { label: "Why GetThatDegree?", href: "/why" },
      { label: "Who pays us", href: "/independence" },
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Blog", href: "/blog" },
    ],
  },
];

export const moreNav: NavLink[] = moreNavGroups.flatMap((g) => g.links);

export const footerNav: NavLink[] = [
  { label: "Terms of Service", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Accessibility Statement", href: "/accessibility" },
  { label: "Refund Policy", href: "/refunds" },
  { label: "Photo credits", href: "/photo-credits" },
];
