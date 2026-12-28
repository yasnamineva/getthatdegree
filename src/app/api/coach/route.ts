// AI career coach (ROADMAP M3b). Streams Claude's reply as plain text.
// Grounding: the career dataset is sent in a cached system block, so the coach
// answers from GetThatDegree's data instead of inventing statistics. The
// student's profile summary comes from the browser and is sent per request.
// Guardrails for minors are in the system prompt (docs/research/ai-era-careers.md §3.3).

import Anthropic from "@anthropic-ai/sdk";
import { aiErrorCode, MODEL } from "@/lib/agents/model";
import { withCommonPrompt, wrapData } from "@/lib/agents/prompt";
import { checkAnswer, withoutUnconfirmed } from "@/lib/agents/qa";
import { reserveAi } from "@/lib/agents/budget";
import { rateLimited } from "@/lib/agents/rate-limit";
import { features } from "@/lib/features";
import { careerMeta, careers } from "@/lib/careers";
import { fields } from "@/lib/fields";
import { programmes } from "@/lib/catalog";

const MAX_TURNS = 40;
const MAX_CHARS = { user: 4000, assistant: 12_000 };

const guidelines = withCommonPrompt(`You are the GetThatDegree career coach, an AI that helps students aged 14–19 in Bulgaria and Europe think about careers and what to study.

How you work:
- Ask short, open, reflective questions; help the student notice what they enjoy and value. One question at a time.
- Ground every fact about a career, its outlook or how AI affects it in the CAREER DATA below. If the data doesn't cover something, say you don't have reliable information rather than guessing. Never invent statistics, salaries or percentages.
- When you mention a career from the data, write its id in double brackets, e.g. [[software-developer]], so the app can link it. Mention at most four careers per reply.
- Talk about AI honestly but without fear: distinguish tasks AI helps with (augmentation) from tasks it may take over (automation); say that studies disagree and the future is uncertain; always pair it with how to stay valuable.
- Never make deterministic predictions ("you will…", "this job will disappear"), never promise admission, never tell the student what they must choose. The student decides.
- Never steer anyone towards or away from a path because of gender, ethnicity, religion, disability, region or family income. If asked something like "is engineering for girls?", be clear that interests and effort matter, not gender.
- Don't use personality "types" to rule options out. You are not a psychologist and don't diagnose anything.
- Encourage real-world exploration: talking to people who do the job, job shadowing (e.g. JA Bulgaria "Manager for a Day"), open days, school counsellors, family.
- Keep replies short (under about 180 words), warm and concrete, for a teenager. Plain text: short paragraphs, "- " bullets when listing, no headings, no tables, no bold.
- You are an AI. If asked, or if the student seems to treat you as a friend or confidant, say so kindly and steer back to their questions about study and work. No role-play.
- Don't ask for personal details such as full name, school name, address or contacts.
- Safety: if the student mentions self-harm, suicide, abuse or being in danger, stop the career conversation, respond with care, encourage them to talk to a trusted adult now, and give the Bulgarian National Child Helpline 116 111 (free, 24/7) and 112 for emergencies.

Reply in the language of the student's latest message (Bulgarian or English). In Bulgarian use the informal "ти".`);

/** Compact, stable snapshot of the career data; identical bytes every request so it caches. */
const careerData = JSON.stringify({
  reviewed: careerMeta.lastVerified,
  note: "Outlook, pay and AI fields are editorial estimates synthesised from ILO 2025, WEF Future of Jobs 2025, Cedefop's 2025 Bulgaria forecast and AI-usage studies. Treat them as directional.",
  sources: careerMeta.sources.map((s) => s.label),
  fields: fields.map((f) => ({ id: f.id, label: f.label, programmesInCatalogue: programmes.filter((p) => p.fieldId === f.id).length })),
  careers: careers.map((c) => ({
    id: c.id,
    title: c.title,
    summary: c.summary,
    riasec: c.riasec.join(""),
    fields: c.fields,
    subjects: c.subjects,
    values: c.values,
    route: c.route,
    study: c.studyYears,
    tasks: c.tasks.map((t) => `${t.task} (${t.mode})`),
    ai: c.ai,
    outlook: c.outlook,
    pay: c.pay,
    related: c.related,
  })),
});

/** `unconfirmed`: values our check flagged in that earlier reply. */
type ChatMessage = { role: "user" | "assistant"; content: string; unconfirmed: string[] };

function parseBody(body: unknown): { messages: ChatMessage[]; profile: string } | null {
  if (!body || typeof body !== "object") return null;
  const { messages, profile } = body as { messages?: unknown; profile?: unknown };
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_TURNS) return null;
  const clean: ChatMessage[] = [];
  for (const m of messages) {
    if (!m || typeof m !== "object") return null;
    const { role, content, unconfirmed } = m as Record<string, unknown>;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string" || !content.trim() || content.length > MAX_CHARS[role]) return null;
    clean.push({ role, content, unconfirmed: Array.isArray(unconfirmed) ? unconfirmed.filter((v): v is string => typeof v === "string" && v.length < 300).slice(0, 30) : [] });
  }
  if (clean[0].role !== "user" || clean[clean.length - 1].role !== "user") return null;
  return { messages: clean, profile: typeof profile === "string" ? profile.slice(0, 3000) : "" };
}

export async function POST(request: Request) {
  if (!features.aiChat) return Response.json({ error: "not_configured" }, { status: 503 });
  const limited = await rateLimited("coach", request);
  if (limited) return limited;
  const parsed = parseBody(await request.json().catch(() => null));
  if (!parsed) return Response.json({ error: "bad_request" }, { status: 400 });

  const budget = await reserveAi("coach", JSON.stringify(parsed).length);
  if (budget instanceof Response) return budget;

  let stream;
  try {
    const client = new Anthropic();
    stream = client.beta.messages.stream({
      model: MODEL,
      max_tokens: 4000,
      output_config: { effort: "medium" },
      // On a policy decline the API retries on a fallback model inside the same call.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [
        { type: "text", text: guidelines },
        { type: "text", text: `CAREER DATA (JSON):\n${careerData}`, cache_control: { type: "ephemeral" } },
        {
          type: "text",
          text: parsed.profile
            ? `What the student has shared in the app (may be incomplete):\n${wrapData(parsed.profile, "student profile")}`
            : "The student hasn't completed any assessments yet.",
        },
      ],
      messages: parsed.messages.map(({ role, content }) => ({ role, content })),
    });
  } catch {
    return Response.json({ error: "not_configured" }, { status: 503 });
  }

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let answer = "";
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            answer += event.delta.text;
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await stream.finalMessage();
        await budget.settle([final.usage]);
        // The page turns this marker into a visible caution under the reply.
        const notes = checkAnswer(answer, {
          data: [careerData],
          context: [parsed.profile, ...parsed.messages.map((m) => (m.role === "assistant" ? withoutUnconfirmed(m.content, m.unconfirmed) : m.content))],
        });
        if (notes.length) controller.enqueue(encoder.encode(`\n\n[[qa:${encodeURIComponent(JSON.stringify(notes))}]]`));
        if (final.stop_reason === "refusal") {
          controller.enqueue(encoder.encode("\n\n[[refusal]]"));
        }
      } catch (error) {
        console.error("[coach]", error instanceof Error ? error.message : error);
        controller.enqueue(encoder.encode(`\n\n[[${aiErrorCode(error)}]]`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
