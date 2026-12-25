import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import bg from "@/i18n/bg";
import admin from "@/i18n/bg/admin";

it("the console and the reminder email are fully translated", () => {
  const known = { ...bg, ...admin };
  const dir = "src/app/[lang]/admin/";
  const files = [...readdirSync(dir, { recursive: true }).map((f) => dir + f).filter((f) => f.endsWith(".tsx")), "src/lib/server/reminder-email.ts"];
  const missing = files.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/\bt\(\s*"([^"]+)"/g)].map((m) => m[1])).filter((k) => !(k in known));
  expect([...new Set(missing)]).toEqual([]);
});
