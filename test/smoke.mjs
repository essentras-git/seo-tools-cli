// Smoke test against the live, read-only Essentras MCP server.
//   npm test
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";

const bin = join(dirname(fileURLToPath(import.meta.url)), "..", "bin", "essentras-seo.mjs");
const run = (...args) => JSON.parse(execFileSync(process.execPath, [bin, ...args, "--json"], { encoding: "utf8" }));

const cases = [
  ["dr github.com", () => assert.equal(run("dr", "github.com").object, "domain_authority_report")],
  ["ai-visibility notion.so", () => assert.equal(run("ai-visibility", "notion.so").object, "ai_visibility")],
  ["cited-sources", () => assert.equal(run("cited-sources", "best project management software", "--limit", "3").object, "cited_sources")],
  ["keywords", () => assert.equal(run("keywords", "backlinks", "--limit", "3").object, "keyword_ideas")],
  ["outlets", () => assert.ok(Array.isArray(run("outlets", "--max-price", "200", "--limit", "2").results))],
];

let failed = 0;
for (const [name, fn] of cases) {
  try {
    fn();
    console.log(`ok   ${name}`);
  } catch (err) {
    failed++;
    console.log(`FAIL ${name}: ${err.message}`);
  }
}
process.exit(failed ? 1 : 0);
