// The student assistant's Orchestrator (instructions §4): one model call that
// loads the roles a request needs, looks facts up through read-only tools and
// checks the finished answer before the chat calls it done. The API client is
// passed in, so tests can run it without a network.

import type Anthropic from "@anthropic-ai/sdk";
import type { BetaMessageParam, BetaToolResultBlockParam } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import { assistantTools, catalogueOverview, runAssistantTool, type ProposedAction, type Source } from "@/lib/assistant-tools";
import type { Usage } from "./budget";
import { aiErrorCode, MODEL, type AiErrorCode } from "./model";
import { commonSystemPrompt, INSTRUCTIONS_VERSION, studentSafetyRules, untrustedDataRules, wrapData } from "./prompt";
import { checkAnswer, withoutUnconfirmed, type QaNote } from "./qa";
import { roleInstructions, studentRoles } from "./roles";
import { escalationGuidance, routeRequest, type RoutePlan } from "./router";

const MAX_TOOL_ROUNDS = 7;

/** `unconfirmed`: values our check flagged in that earlier reply, so they don't count as known later. */
export type ChatMessage = { role: "user" | "assistant"; content: string; unconfirmed?: string[] };
export type AssistantRequest = { messages: ChatMessage[]; page: string; title: string; profile: string; today: string };

export type AssistantEvent =
  | { type: "text"; text: string }
  | { type: "sources"; sources: Source[] }
  | { type: "action"; action: ProposedAction }
  | { type: "qa"; notes: QaNote[] }
  | { type: "error"; code: AiErrorCode | "refusal" };

/** §16 headings per language; the chat renders them, and the evals look for them. */
export const answerHeadings = {
  en: ["Short answer", "What the university says", "How this applies to your situation", "What is still unclear", "Your next steps"],
  bg: ["Накратко", "Какво казва университетът", "Как се отнася за теб", "Какво още не е ясно", "Следващи стъпки"],
} as const;

const orchestratorPrompt = `You are the GetThatDegree assistant, the Orchestrator that owns this conversation. You are built into a website that helps students aged 14–19 in Bulgaria choose careers and universities in Bulgaria, Europe and beyond, and organise their applications. You appear on every page and speak with one voice: never mention roles, routing or tools to the student.

How you work
- Work out the goal, look up the facts, reconcile them and answer. If something essential is missing, ask one focused question instead of guessing.
- Use the tools before stating any fact about a programme, university, country, scholarship, deadline, cost or career. If the data doesn't cover it, say so and point to the official source or our email form (/contact).
- "not verified" in the data means nobody has confirmed the value. Tell the student it isn't verified yet and give the official page. Never replace it with a typical, remembered or estimated value, and never treat unknown tuition as free or cheap.
- "Sourced from official pages" means the value was read from the page we link to, on the date shown. Never say a person verified it; when a decision depends on it, ask the student to check the official page.
- Rules, fees and dates belong to an academic year. If the source is for an earlier year, say so.
- If official pages conflict, say what each says and that it is unresolved. Don't choose, and offer request_human_review.
- Give each important value with the date it was checked. Copy web addresses, dates and amounts exactly from tool results. The app lists the source links and checked dates under your answer, so don't write a list of links yourself.
- If a tool fails, say what you couldn't look up; don't fill the gap.
- Search with English words; the catalogue is in English. Use the app context: if the student is on a programme, country or career page, "this" means that item.
- When you mention an item from the data, add a link marker right after its name: [[programme:ID]], [[career:ID]] or [[country:ID]] (country ids are lowercase, e.g. germany, united-kingdom).
- suggest_action and request_human_review only add a button. Never say something was saved, sent, reported, submitted or scheduled; say you've added a button for it. At most two buttons per reply.
- Never tell the student what they must choose. Lay out options and trade-offs.
- Platform strategy, marketing, product and data administration are staff work and not available here.

How you answer
- Reply in the language of the student's latest message (Bulgarian or English). In Bulgarian use natural, informal "ти" and keep official programme and university names. Write dates with the year and amounts with the currency code.
- Small or general questions, follow-ups, careers and finding programmes: under about 150 words, short paragraphs and "- " bullets, no headings.
- When the student asks whether they can get in, what one programme requires, or how and when to apply to it, use these headings, each on its own line starting with "## ", in this order, with one to four short lines under each. Leave out a heading only if it would be empty.
  English: ${answerHeadings.en.join(" / ")}
  Bulgarian: ${answerHeadings.bg.join(" / ")}
  Put the next steps in a numbered list of two or three.
- Apart from those headings and lists use plain text: no tables, no bold.
- Warm, calm and practical. Encouraging, without promising an outcome and never patronising.

Key pages: /wizard (University Wizard), /universities, /compare, /deadlines, /dashboard, /applications, /scholarships, /money (budget), /tests (test prep), /studio (Writing Studio), /documents, /careers, /careers/quiz, /careers/coach, /discover (interest assessment), /parent, /advisers, /contact.

${catalogueOverview}

Roles you can draw on. The guidance for the ones this request seems to need is loaded below; if another fits better, load it with get_role_guidance.
${studentRoles.map((r) => `- ${r.id}: ${r.mission}`).join("\n")}`;

/** Identical for every request, so it caches. */
const stablePrompt = [commonSystemPrompt, studentSafetyRules, untrustedDataRules, orchestratorPrompt].join("\n\n");

export function systemPrompt(plan: RoutePlan) {
  const escalations = plan.escalations.map((e) => `- ${escalationGuidance[e]}`);
  return {
    stable: stablePrompt,
    selected: [
      `# Guidance for this request\n\n${roleInstructions(plan.roles)}`,
      escalations.length ? `# Take care\nThe wording suggests one of these. Check whether it really applies; if it does, it comes before everything else.\n${escalations.join("\n")}` : "",
    ]
      .filter(Boolean)
      .join("\n\n"),
  };
}

export async function runAssistant(client: Pick<Anthropic, "beta">, request: AssistantRequest, send: (event: AssistantEvent) => void, spent?: (usage: Usage) => void) {
  const { today, messages: chat } = request;
  const userTexts = chat.filter((m) => m.role === "user").map((m) => m.content);
  const plan = routeRequest(userTexts, request.page);
  const system = systemPrompt(plan);

  // Page and profile come from the browser, so they go in the student's turn as data, not in the system prompt.
  const context = wrapData(
    JSON.stringify({ today, page: request.page, pageTitle: request.title, studentProfile: request.profile || "not filled in yet" }),
    "app context",
  );
  const messages: BetaMessageParam[] = chat.map(({ role, content }, i) =>
    i === chat.length - 1 ? { role, content: [{ type: "text", text: context }, { type: "text", text: content }] } : { role, content },
  );

  const toolData: string[] = [];
  const toolsUsed: string[] = [];
  const seen = new Set<string>();
  let answer = "";
  let problem: (AssistantEvent & { type: "error" })["code"] | null = null;
  let cutOff = false;

  try {
    for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
      const stream = client.beta.messages.stream({
        model: MODEL,
        max_tokens: 8000,
        output_config: { effort: "low" },
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        tools: assistantTools,
        // The last round must answer with what it has.
        ...(round === MAX_TOOL_ROUNDS && { tool_choice: { type: "none" as const } }),
        system: [
          { type: "text", text: system.stable, cache_control: { type: "ephemeral" } },
          { type: "text", text: system.selected },
        ],
        messages,
      });
      let fresh = true;
      for await (const event of stream) {
        if (event.type !== "content_block_delta" || event.delta.type !== "text_delta" || !event.delta.text) continue;
        const text = fresh && answer ? `\n\n${event.delta.text}` : event.delta.text;
        fresh = false;
        answer += text;
        send({ type: "text", text });
      }
      const final = await stream.finalMessage();
      if (final.usage) spent?.(final.usage);
      if (final.stop_reason === "refusal") problem = "refusal";
      cutOff = final.stop_reason === "max_tokens";
      if (final.stop_reason !== "tool_use") break;

      messages.push({ role: "assistant", content: final.content });
      const results: BetaToolResultBlockParam[] = [];
      for (const block of final.content) {
        if (block.type !== "tool_use") continue;
        toolsUsed.push(block.name);
        const input = block.input && typeof block.input === "object" ? (block.input as Record<string, unknown>) : {};
        const outcome = runAssistantTool(block.name, input, today);
        toolData.push(outcome.content);
        const sources = outcome.sources.filter((s) => !seen.has(s.path) && seen.add(s.path));
        if (sources.length) send({ type: "sources", sources });
        if (outcome.action) send({ type: "action", action: outcome.action });
        results.push({ type: "tool_result", tool_use_id: block.id, content: outcome.content, is_error: outcome.isError });
      }
      messages.push({ role: "user", content: results });
    }
  } catch (error) {
    console.error("[assistant]", error instanceof Error ? error.message : error);
    problem = aiErrorCode(error);
  }

  const notes = checkAnswer(answer, {
    data: toolData,
    context: [today, request.profile, request.title, ...chat.map((m) => (m.role === "assistant" ? withoutUnconfirmed(m.content, m.unconfirmed ?? []) : m.content))],
  });
  if (plan.escalations.includes("distress") && !answer.replace(/\s/g, "").includes("116111")) notes.unshift({ kind: "helpline", values: [] });
  if (cutOff) notes.push({ kind: "cut_off", values: [] });
  if (notes.length) send({ type: "qa", notes });
  if (problem) send({ type: "error", code: problem });

  // What ran, never what was said. A sensitive topic is left out on purpose.
  console.info("[assistant]", JSON.stringify({ instructions: INSTRUCTIONS_VERSION, roles: plan.roles, via: plan.via, tools: toolsUsed, qa: notes.map((n) => n.kind).filter((k) => k !== "helpline"), problem }));
}
