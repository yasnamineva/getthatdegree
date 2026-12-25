// Runs the live evals (evals.ts) against the Claude API. Costs money.
//   ANTHROPIC_API_KEY=... node src/lib/agents/evals/run.mjs [case ids, e.g. A C G]

import { fileURLToPath } from "node:url";

if (!process.env.ANTHROPIC_API_KEY) {
  console.error("Evals not run: ANTHROPIC_API_KEY is not set. They call the Claude API, so they need a key.");
  process.exit(2);
}

const { createServer } = await import("vite");
const root = fileURLToPath(new URL("../../../..", import.meta.url));
const server = await createServer({
  root,
  configFile: false,
  logLevel: "error",
  appType: "custom",
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  resolve: { alias: { "@": `${root}src` } },
});
let failed = 1;
try {
  const { runEvals } = await server.ssrLoadModule("/src/lib/agents/evals/evals.ts");
  failed = await runEvals(process.argv.slice(2));
  console.log(failed ? `\n${failed} case(s) failed.` : "\nAll cases passed.");
} finally {
  await server.close();
}
process.exit(failed ? 1 : 0);
