import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Every field a visitor can type in needs a limit: numbers and dates at both
// ends, text in length. Shared fields in src/components/fields.tsx have them.
const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx") && f !== "components/fields.tsx");

/** The opening tag, reading over braces so an arrow function doesn't end it. */
function tags(source: string, name: string) {
  const found: string[] = [];
  for (const m of source.matchAll(new RegExp(`<${name}(?=[\\s/>])`, "g"))) {
    let depth = 0;
    let i = m.index;
    for (; i < source.length; i++) {
      if (source[i] === "{") depth++;
      else if (source[i] === "}") depth--;
      else if (source[i] === ">" && depth === 0) break;
    }
    found.push(source.slice(m.index, i + 1));
  }
  return found;
}

const unlimited = files.flatMap((file) => {
  const source = readFileSync(`src/${file}`, "utf8");
  const problems: string[] = [];
  for (const tag of tags(source, "input")) {
    const type = /\btype=(?:"(\w+)"|\{)/.exec(tag)?.[1] ?? "text";
    if (["checkbox", "radio", "file", "hidden"].includes(type)) continue;
    const ok = ["number", "date", "month", "range"].includes(type) ? /\bmin=/.test(tag) && /\bmax=/.test(tag) : /\bmaxLength=/.test(tag);
    if (!ok) problems.push(`${file}: ${tag.replace(/\s+/g, " ").slice(0, 120)}`);
  }
  for (const tag of tags(source, "textarea")) if (!/\bmaxLength=/.test(tag)) problems.push(`${file}: ${tag.replace(/\s+/g, " ").slice(0, 120)}`);
  return problems;
});

describe("fields", () => {
  it("all have limits", () => expect(unlimited).toEqual([]));
});
