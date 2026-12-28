// AI meeting brief for school counsellors (ROADMAP §14). Reads the student's
// plan with the counsellor's own session, so row-level security decides access
// (supabase/migrations/20261103120000_schools.sql). Sends Claude a summary
// without the student's name, contact details or letter text.

import Anthropic from "@anthropic-ai/sdk";
import { aiErrorCode, MODEL } from "@/lib/agents/model";
import { withCommonPrompt, wrapData } from "@/lib/agents/prompt";
import { checkAnswer, qaMessages } from "@/lib/agents/qa";
import { reserveAi } from "@/lib/agents/budget";
import { rateLimited } from "@/lib/agents/rate-limit";
import { caseloadRow } from "@/lib/caseload";
import { getProgramme, getUniversity } from "@/lib/catalog";
import { completeState } from "@/lib/digest";
import { profileSummary } from "@/lib/profile-summary";
import { nextAction, strength } from "@/lib/readiness";
import agentsBg from "@/i18n/bg/agents";
import { translate } from "@/i18n/translate";
import { getServerSupabase } from "@/lib/supabase/server";
import { countWords, formats, letterText } from "@/lib/writing";


const guidelines = withCommonPrompt(
  `You prepare short meeting briefs for school counsellors in Bulgaria who support students (15–19) applying to universities in Bulgaria and abroad.

Rules:
- Use only the facts given. Never invent grades, deadlines, requirements or admission chances. If something important is unknown, list it as a question to ask.
- Be practical and specific: what has the student done, what is at risk in the next weeks, what to discuss.
- Respect the student's autonomy: suggest questions and options, not decisions. Never steer by gender, ethnicity, religion, disability, region or family income.
- Don't speculate about mental health or family situations; if the notes mention wellbeing concerns, simply flag "follow up on wellbeing per school procedures".
- Write in the language given as BRIEF LANGUAGE. Plain text in every field, no markdown.`,
  { student: false },
);

const schema = {
  type: "object",
  properties: {
    summary: { type: "string", description: "Two or three sentences: where the student is in the process." },
    risks: { type: "array", items: { type: "string" }, description: "Up to four concrete risks, most urgent first. Empty if none." },
    questions: { type: "array", items: { type: "string" }, description: "Three to five questions to ask in the meeting." },
    nextSteps: { type: "array", items: { type: "string" }, description: "Up to four suggested next steps to agree with the student." },
  },
  required: ["summary", "risks", "questions", "nextSteps"],
  additionalProperties: false,
};

export type CounsellorBrief = { summary: string; risks: string[]; questions: string[]; nextSteps: string[] };

export async function POST(request: Request) {
  const limited = await rateLimited("counsellor-brief", request);
  if (limited) return limited;
  const body = (await request.json().catch(() => ({}))) as { studentId?: unknown; schoolId?: unknown; locale?: unknown };
  if (typeof body.studentId !== "string" || typeof body.schoolId !== "string") return Response.json({ error: "bad_request" }, { status: 400 });
  const locale = body.locale === "en" ? "en" : "bg";

  const supabase = await getServerSupabase();
  if (!supabase) return Response.json({ error: "not_configured" }, { status: 503 });
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims.sub) return Response.json({ error: "unauthorized" }, { status: 401 });

  // Row-level security returns the row only to staff of the student's school.
  const { data: row } = await supabase.from("student_state").select("state, updated_at").eq("user_id", body.studentId).maybeSingle();
  if (!row) return Response.json({ error: "not_found" }, { status: 404 });
  const { data: notes } = await supabase
    .from("counsellor_notes")
    .select("body, created_at")
    .eq("school_id", body.schoolId)
    .eq("student_id", body.studentId)
    .order("created_at", { ascending: false })
    .limit(5);

  const today = new Date().toISOString().slice(0, 10);
  const state = completeState(row.state ?? {});
  const c = caseloadRow(state, row.updated_at, today);
  const action = nextAction(state, today);
  const facts = [
    `Today: ${today}.`,
    profileSummary(state, { withPlans: false }) || "No profile details yet.",
    `Application strength by area (0–100): ${strength(state)
      .map((a) => `${a.axis} ${Math.round(a.score * 100)}`)
      .join(", ")}.`,
    `Shortlist: ${state.shortlist
      .map((id) => getProgramme(id))
      .filter((p) => p !== undefined)
      .map((p) => `${p.name} (${getUniversity(p.universityId).name}, ${getUniversity(p.universityId).country})`)
      .join("; ") || "empty"}.`,
    `Applications: ${state.applications
      .map((a) => {
        const p = getProgramme(a.programmeId);
        return p ? `${p.name} at ${getUniversity(p.universityId).name}: ${a.status}` : null;
      })
      .filter(Boolean)
      .join("; ") || "none"}.`,
    `Overdue tasks: ${c.overdue}; due this week: ${c.dueThisWeek}.`,
    `Upcoming deadlines: ${c.deadlines
      .slice(0, 6)
      .map((d) => `${d.date} ${d.university} – ${d.label} (status ${d.status})`)
      .join("; ") || "none"}.`,
    `Writing: ${state.letters.map((l) => `${formats[l.kind]?.label ?? l.kind} "${l.title}", ${countWords(letterText(l))} words`).join("; ") || "no drafts"}.`,
    `App's suggested next step: ${action.detail}.`,
    `Days since last activity: ${c.daysInactive ?? "unknown"}. Risk flag: ${c.risk}${c.reasons.length ? ` (${c.reasons.map((r) => r.key.replace(/\{(\w+)\}/g, (_, k) => String(r.vars?.[k] ?? ""))).join("; ")})` : ""}.`,
    notes?.length ? `Counsellor's recent notes (newest first):\n${notes.map((n) => `- ${n.created_at.slice(0, 10)}: ${n.body}`).join("\n")}` : "No counsellor notes yet.",
  ].join("\n");

  const budget = await reserveAi("counsellor-brief", facts.length);
  if (budget instanceof Response) return budget;

  try {
    const client = new Anthropic();
    const stream = client.beta.messages.stream({
      model: MODEL,
      max_tokens: 4000,
      output_config: { effort: "medium", format: { type: "json_schema", schema } },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [{ type: "text", text: guidelines, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: `BRIEF LANGUAGE: ${locale === "bg" ? "Bulgarian" : "English"}\n\nSTUDENT FACTS:\n${wrapData(facts, "student facts and notes")}` }],
    });
    const final = await stream.finalMessage();
    await budget.settle([final.usage]);
    const block = final.content.find((b) => b.type === "text");
    if (final.stop_reason !== "end_turn" || !block || block.type !== "text") return Response.json({ error: "error" }, { status: 502 });
    const brief = JSON.parse(block.text) as CounsellorBrief;
    // The brief is shown as plain text, so a caution goes at the end of the summary.
    const notes = checkAnswer([brief.summary, ...brief.risks, ...brief.questions, ...brief.nextSteps].join("\n"), { data: [facts], context: [] });
    for (const n of notes) brief.summary += `\n\n${translate(locale === "bg" ? agentsBg : {}, qaMessages[n.kind], { values: n.values.join(", ") })}`;
    return Response.json(brief, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[counsellor-brief]", error instanceof Error ? error.message : error);
    const code = aiErrorCode(error);
    return Response.json({ error: code }, { status: code === "not_configured" ? 503 : 502 });
  }
}
