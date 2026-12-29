// What the student has shared in the app, as plain text for the AI tools
// (career coach, site assistant). Never includes name, email or contacts.

import { getProgramme } from "@/lib/catalog";
import { valueLabels } from "@/lib/careers";
import { matchCareers } from "@/lib/career-match";
import { getField } from "@/lib/fields";
import { languageResult } from "@/lib/limits";
import type { StudentState } from "@/lib/student-store";

export function profileSummary(state: StudentState, { withPlans = false } = {}) {
  const lines: string[] = [];
  const d = state.details;
  if (d.grade) lines.push(`School grade: ${d.grade >= 13 ? "graduated" : d.grade}`);
  if (d.averageGrade) lines.push(`Average grade: ${d.averageGrade.toFixed(2)} on the Bulgarian 2–6 scale`);
  if (d.grades.length) lines.push(`Subject grades: ${d.grades.map((g) => `${g.subject} ${g.grade}`).join(", ")}`);
  // Published rules differ for these two groups, so a comparison needs to know.
  if (withPlans && (d.schoolType === "ib" || d.schoolType === "foreign")) lines.push(`Diploma: ${d.schoolType === "ib" ? "International Baccalaureate" : "foreign school"}, not the Bulgarian one`);
  if (withPlans && d.euCitizen === false) lines.push("Not an EU citizen");
  if (withPlans && d.languages.length) lines.push(`Languages: ${d.languages.map((l) => `${l.test} ${languageResult(l) ?? "(no score yet)"}`).join(", ")}`);
  if (withPlans && d.tests.length) lines.push(`Tests: ${d.tests.map((x) => `${x.test} ${x.score ?? x.status}`).join(", ")}`);
  if (state.assessment)
    lines.push(
      `Interest profile (RIASEC): ${state.assessment.code.join("")}; suggested fields: ${state.assessment.fields
        .slice(0, 4)
        .map((f) => getField(f).label)
        .join(", ")}`,
    );
  if (state.careerPrefs) {
    lines.push(`Values: ${state.careerPrefs.values.map((v) => valueLabels[v].label).join(", ") || "not chosen"}`);
    const s = state.careerPrefs.style;
    lines.push(`Work style (0–1): people ${s.people}, hands-on ${s.hands}, outdoors ${s.outdoors}, structure ${s.structure}; preferred route: ${state.careerPrefs.route}`);
  }
  if (state.assessment || state.careerPrefs) {
    const top = matchCareers(state.assessment, state.careerPrefs, d.grades).slice(0, 6);
    lines.push(`Top career matches in the app: ${top.map((m) => m.career.id).join(", ")}`);
  }
  if (state.savedCareers.length) lines.push(`Saved careers: ${state.savedCareers.join(", ")}`);
  if (state.wizard)
    lines.push(
      `University plans: ${state.wizard.level}, fields ${state.wizard.fields.join(", ") || "open"}, countries ${state.wizard.countries.join(", ") || "by region"}, budget €${state.wizard.budgetEurPerYear}/year`,
    );
  if (withPlans) {
    if (state.shortlist.length) lines.push(`Shortlisted programme ids: ${state.shortlist.slice(0, 30).join(", ")}`);
    const apps = state.applications.filter((a) => getProgramme(a.programmeId));
    if (apps.length) lines.push(`Applications (programme id: status): ${apps.map((a) => `${a.programmeId}: ${a.status}`).join(", ")}`);
  }
  return lines.join("\n");
}
