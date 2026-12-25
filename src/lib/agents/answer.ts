// Splits an answer written with the §16 template into blocks the chat can
// render. Plain text stays one paragraph block, so short replies look as before.

export type AnswerBlock =
  | { type: "heading"; text: string }
  | { type: "text"; text: string }
  | { type: "list"; ordered: boolean; start: number; items: string[] };

export function parseAnswer(answer: string): AnswerBlock[] {
  const blocks: AnswerBlock[] = [];
  for (const raw of answer.split("\n")) {
    const line = raw.trimEnd();
    const last = blocks[blocks.length - 1];
    const heading = /^#{1,4}\s+(.+?)\s*#*$/.exec(line);
    if (heading) {
      blocks.push({ type: "heading", text: heading[1].replace(/\*\*/g, "") });
      continue;
    }
    // A lone "#" while the heading is still streaming in.
    if (/^#{1,4}$/.test(line)) continue;
    const item = /^\s*(?:([-•*])|(\d{1,2})[.)])\s+(.+)$/.exec(line);
    if (item) {
      const ordered = item[1] === undefined;
      if (last?.type === "list" && last.ordered === ordered) last.items.push(item[3]);
      else blocks.push({ type: "list", ordered, start: ordered ? Number(item[2]) : 1, items: [item[3]] });
      continue;
    }
    if (last?.type === "text") last.text += `\n${line}`;
    else if (line.trim()) blocks.push({ type: "text", text: line });
  }
  return blocks.map((b) => (b.type === "text" ? { ...b, text: b.text.trim() } : b)).filter((b) => b.type !== "text" || b.text);
}
