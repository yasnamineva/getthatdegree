import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import bg from "@/i18n/bg";

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : /\.tsx?$/.test(name) && !name.includes(".test.") ? [path] : [];
  });
}

it("has Bulgarian for every literal t(...) string in the app", () => {
  const missing = new Set<string>();
  for (const file of [...files("src/app"), ...files("src/components"), ...files("src/lib")])
    for (const m of readFileSync(file, "utf8").matchAll(/\bt\(\s*"((?:[^"\\]|\\.)+)"/g)) {
      const key = JSON.parse(`"${m[1]}"`) as string;
      if (/\p{L}{2}/u.test(key.replace(/\{\w+\}/g, "")) && !(key in bg)) missing.add(`${key}  (${file})`);
    }
  expect([...missing]).toEqual([]);
});
