// Placeholder articles until a CMS is connected.

export type Post = {
  slug: string;
  title: string;
  tag: string;
  date: string;
  excerpt: string;
  body: { heading?: string; text: string }[];
};

export const posts: Post[] = [
  {
    slug: "first-shortlist",
    title: "How to build your first university shortlist",
    tag: "Guide",
    date: "2026-10-12",
    excerpt: "Start from your profile, not from rankings. A practical method for choosing where to apply.",
    body: [
      { text: "Most students start with rankings. A better starting point is your own profile: your grades, the subjects you enjoy, your budget and the countries you would genuinely move to." },
      { heading: "Start broad, then filter", text: "List 15 to 20 programmes that match your subject. Then remove any where you do not meet a hard requirement, such as a prerequisite subject or a language level you cannot reach in time." },
      { heading: "Balance your list", text: "Keep a mix of ambitious, target and safer options. A balanced list means one rejection does not cost you a year." },
      { heading: "Check the total cost", text: "Tuition is only part of the cost. Add living costs, deposits, translations and travel before deciding a programme is affordable." },
    ],
  },
  {
    slug: "translations-apostilles",
    title: "Translations and apostilles: what to prepare and when",
    tag: "Documents",
    date: "2026-09-28",
    excerpt: "Official paperwork takes longer than you think. Here is how to plan it.",
    body: [
      { text: "Many universities abroad require official translations of your diploma and transcripts, and some require an apostille or other legalisation." },
      { heading: "Check each programme's rules", text: "Requirements differ between countries and even between universities in the same country. Some accept documents in English, others need certified translations into the local language." },
      { heading: "Plan backwards", text: "Ask how long the translation and legalisation steps take, then work back from your earliest deadline. Leave a buffer for corrections." },
    ],
  },
  {
    slug: "deadline-calendar",
    title: "One calendar for every deadline across Europe",
    tag: "Planning",
    date: "2026-09-10",
    excerpt: "Applying in several countries means juggling different systems and dates. Keep them in one place.",
    body: [
      { text: "Applying to the Netherlands, the UK and Denmark at once means three different application systems with three different timelines." },
      { heading: "Know the system", text: "Centralised portals such as Studielink, UCAS and national admission portals each have their own rules for deadlines and the number of choices." },
      { heading: "Track more than applications", text: "Language tests, scholarship applications and document deadlines often come before the application itself. Put them all in one calendar and export it to your phone." },
    ],
  },
];

export function getPost(slug: string) {
  return posts.find((p) => p.slug === slug);
}
