// Matura dates for the 2026/27 school year, from the ministry's order. Kept
// apart from home-exams.ts so checklists don't load the score formulas.

export const maturaSource = {
  title: "Заповед № РД09-3343 от 31.08.2026 г. на министъра на образованието и науката",
  url: "https://www.mon.bg/nfs/2026/08/grafik-dzi-2026-2027-27082026-31082026.pdf",
  checkedAt: "2026-12-29",
};

export const matura = {
  signUpFrom: "2027-02-04",
  signUpTo: "2027-02-19",
  bulgarian: "2027-05-19",
  second: "2027-05-21",
  extraFrom: "2027-05-26",
  extraTo: "2027-06-02",
  results: "2027-06-10",
  /** Second session, for anyone who failed or missed the first. */
  augustSignUpFrom: "2027-06-21",
  augustSignUpTo: "2027-07-02",
  augustBulgarian: "2027-08-20",
  augustSecond: "2027-08-23",
  augustResults: "2027-09-03",
} as const;
