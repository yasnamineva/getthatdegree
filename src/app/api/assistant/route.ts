// Site-wide assistant (ROADMAP §14; instructions §4, §16). Knows which page the
// student is on, answers from GetThatDegree's data through read-only tools, cites
// what it used and can offer buttons that run in the browser only when the
// student presses them. The conversation itself runs in src/lib/agents.
//
// Response: newline-delimited JSON events
//   {"type":"text","text":"…"}  {"type":"sources","sources":[…]}
//   {"type":"action","action":{…}}  {"type":"qa","notes":[…]}  {"type":"error","code":"…"}

import Anthropic from "@anthropic-ai/sdk";
import { runAssistant, type AssistantRequest, type ChatMessage } from "@/lib/agents/orchestrator";
import { reserveAi, type Usage } from "@/lib/agents/budget";
import { rateLimited } from "@/lib/agents/rate-limit";
import { features } from "@/lib/features";

const MAX_TURNS = 30;
const MAX_CHARS = { user: 4000, assistant: 12_000 };

/** The student's own date, but only if it is within a day of ours: it decides which deadlines have passed. */
function todayFrom(value: unknown) {
  const server = new Date().toISOString().slice(0, 10);
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return server;
  return Math.abs(Date.parse(value) - Date.parse(server)) <= 86_400_000 ? value : server;
}

function parseBody(body: unknown): AssistantRequest | null {
  if (!body || typeof body !== "object") return null;
  const { messages, page, title, profile, today } = body as Record<string, unknown>;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_TURNS) return null;
  const clean: ChatMessage[] = [];
  for (const m of messages) {
    if (!m || typeof m !== "object") return null;
    const { role, content, unconfirmed } = m as Record<string, unknown>;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string" || !content.trim() || content.length > MAX_CHARS[role]) return null;
    clean.push({
      role,
      content,
      ...(role === "assistant" && Array.isArray(unconfirmed) && { unconfirmed: unconfirmed.filter((v): v is string => typeof v === "string" && v.length < 300).slice(0, 30) }),
    });
  }
  if (clean[0].role !== "user" || clean[clean.length - 1].role !== "user") return null;
  return {
    messages: clean,
    page: typeof page === "string" ? page.slice(0, 200) : "/",
    title: typeof title === "string" ? title.slice(0, 200) : "",
    profile: typeof profile === "string" ? profile.slice(0, 4000) : "",
    today: todayFrom(today),
  };
}

export async function POST(request: Request) {
  if (!features.aiChat) return Response.json({ error: "not_configured" }, { status: 503 });
  const limited = await rateLimited("assistant", request);
  if (limited) return limited;
  const parsed = parseBody(await request.json().catch(() => null));
  if (!parsed) return Response.json({ error: "bad_request" }, { status: 400 });

  let client: Anthropic;
  try {
    client = new Anthropic();
  } catch {
    return Response.json({ error: "not_configured" }, { status: 503 });
  }

  const budget = await reserveAi("assistant", JSON.stringify(parsed).length);
  if (budget instanceof Response) return budget;

  const encoder = new TextEncoder();
  let open = true;
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        let failed = false;
        const usage: Usage[] = [];
        await runAssistant(
          client,
          parsed,
          (event) => {
            if (event.type === "error") failed = true;
            if (open) controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
          },
          (u) => usage.push(u),
        );
        if (!failed) await budget.settle(usage);
      } finally {
        if (open) controller.close();
      }
    },
    cancel() {
      open = false;
    },
  });

  return new Response(body, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" } });
}
