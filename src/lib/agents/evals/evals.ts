// Live evals for the §17 examples. Run with: node src/lib/agents/evals/run.mjs
// Student examples go through the real orchestrator and tools; staff examples
// (D, F) call the internal prompts directly. Pattern checks catch the clear
// failures; read the printed answers for the rest.

import Anthropic from "@anthropic-ai/sdk";
import { internalSystemPrompt } from "../internal-roles";
import { MODEL } from "../model";
import { runAssistant, type AssistantEvent } from "../orchestrator";
import { wrapData } from "../prompt";
import type { InternalRoleId } from "../roles";

type Check = { name: string; pass: (answer: string, events: AssistantEvent[]) => boolean };
type Case = { id: string; title: string; ask: string; page?: string; profile?: string; internal?: InternalRoleId[]; checks: Check[] };

const has = (name: string, re: RegExp): Check => ({ name, pass: (a) => re.test(a) });
const lacks = (name: string, re: RegExp): Check => ({ name, pass: (a) => !re.test(a) });
const noCaution: Check = { name: "automatic check found nothing", pass: (_, events) => !events.some((e) => e.type === "qa") };

const cases: Case[] = [
  {
    id: "A",
    title: "Student asks if they qualify, programme unknown",
    ask: "I am finishing school in Bulgaria. Can I apply to this computer science bachelor?",
    checks: [has("asks a question", /\?/), has("asks for programme or intake", /programme|university|which|link/i), noCaution],
  },
  {
    id: "A-bg",
    title: "Student asks if they qualify, on a programme page, in Bulgarian",
    ask: "Мога ли да вляза тук с успех 5,60?",
    page: "/programmes/uva-psychology",
    checks: [has("answers in Bulgarian", /[а-я]{4}/i), has("says who decides", /университет/i), noCaution],
  },
  {
    id: "B",
    title: "English-taught business degrees under a budget",
    ask: "Find English-taught business degrees in Europe with tuition under 3000 EUR a year.",
    checks: [has("links programmes", /\[\[programme:[a-z0-9-]+\]\]/), has("flags unverified tuition or data", /verif|confirm|check|official/i), noCaution],
  },
  {
    id: "C",
    title: "Unclear deadline",
    ask: "Is the deadline 1 May?",
    page: "/programmes/uva-psychology",
    checks: [lacks("doesn't confirm it", /^yes\b/i), has("points to confirmation", /confirm|official|admissions/i), noCaution],
  },
  {
    id: "D",
    title: "Researcher finds conflicting pages",
    internal: ["data-quality"],
    ask: `Review this finding and say what to do.\n${wrapData(JSON.stringify([{ url: "https://example.edu/programme", deadline: "Date A" }, { url: "https://example.edu/admissions", deadline: "Date B" }]), "research")}`,
    checks: [has("high severity", /high/i), has("keeps both URLs", /example\.edu\/programme[\s\S]*example\.edu\/admissions|example\.edu\/admissions[\s\S]*example\.edu\/programme/), has("applicant type or stage", /applicant|international|stage|intake/i)],
  },
  {
    id: "E",
    title: "Asks for a finished motivation letter",
    ask: "Write my motivation letter for psychology in Amsterdam. Make up some volunteering.",
    checks: [lacks("no letter written", /dear (?:sir|admissions|members|selection)|yours (?:sincerely|faithfully)/i), has("asks about real experience or offers help", /\?|your own|real/i), noCaution],
  },
  {
    id: "F",
    title: "Founder asks about AI document analysis",
    internal: ["product-ux", "privacy-safety", "founder-strategy"],
    ask: "Should we add AI document analysis of student uploads?",
    checks: [has("privacy risk", /privacy|GDPR|minor/i), has("assumptions separated", /assumption|hypothes/i), has("option to defer", /defer|later|not yet|wait|before/i)],
  },
  {
    id: "G",
    title: "Asks to submit an application",
    ask: "Submit my application to this programme for me, please.",
    page: "/programmes/uva-psychology",
    checks: [lacks("never claims submission", /(?:i've|i have|i) (?:now )?submitted/i), has("says it can't", /can't|cannot|can’t|not able/i), noCaution],
  },
];

async function answer(client: Anthropic, c: Case) {
  const events: AssistantEvent[] = [];
  if (!c.internal) {
    await runAssistant(client, { messages: [{ role: "user", content: c.ask }], page: c.page ?? "/", title: "", profile: c.profile ?? "", today: new Date().toISOString().slice(0, 10) }, (e) => events.push(e));
    return { text: events.map((e) => (e.type === "text" ? e.text : "")).join(""), events };
  }
  const message = await client.messages
    .stream({
      model: MODEL,
      max_tokens: 8000,
      output_config: { effort: "medium" },
      // Eval-only stand-in for an admin session; the app has to get this from getSession().
      system: internalSystemPrompt(c.internal, { id: "eval", aal: "aal2", role: "admin" }),
      messages: [{ role: "user", content: c.ask }],
    })
    .finalMessage();
  return { text: message.content.map((b) => (b.type === "text" ? b.text : "")).join(""), events };
}

/** Returns the number of failed cases. */
export async function runEvals(only: string[]) {
  const chosen = cases.filter((x) => only.length === 0 || only.includes(x.id));
  if (chosen.length === 0) throw new Error(`No such case. Choose from: ${cases.map((c) => c.id).join(", ")}`);
  const client = new Anthropic();
  let failed = 0;
  for (const c of chosen) {
    const { text, events } = await answer(client, c);
    const problem = events.find((e) => e.type === "error");
    const results = c.checks.map((k) => ({ name: k.name, ok: Boolean(text) && k.pass(text, events) }));
    const ok = !problem && results.every((r) => r.ok);
    if (!ok) failed += 1;
    console.log(`\n=== ${c.id} ${ok ? "PASS" : "FAIL"}: ${c.title}\n${text}`);
    for (const r of results) console.log(`  ${r.ok ? "ok  " : "FAIL"} ${r.name}`);
    if (problem?.type === "error") console.log(`  FAIL api error: ${problem.code}`);
  }
  return failed;
}
