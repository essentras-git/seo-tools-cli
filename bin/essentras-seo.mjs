#!/usr/bin/env node
// essentras-seo: a small, dependency-free CLI for SEO and AI visibility checks.
// It calls the public, read-only Essentras MCP server (https://essentras.com/api/mcp).
// Source: https://github.com/essentras-git/seo-tools-cli  License: MIT
import { callTool, serverInfo } from "../lib/mcp.mjs";
import * as fmt from "../lib/format.mjs";

const VERSION = "1.0.0";

const HELP = `essentras-seo ${VERSION}
SEO and AI visibility checks from your terminal, powered by the Essentras MCP server.

Usage
  essentras-seo dr <domain> [more domains...]   Domain authority: Essentras Authority, Ahrefs DR, risk flags
  essentras-seo ai-visibility <domain>           Does ChatGPT, Gemini, Claude name the brand? (stored AI Check)
  essentras-seo cited-sources "<topic>"          Which sites AI answers cite for a topic
  essentras-seo keywords "<seed>" [--market us]  Keyword ideas: volume range, CPC, competition
  essentras-seo outlets [--topic t] [--max-price n] [--min-dr n] [--country c]
                                                 Search press and article placements with fixed prices
  essentras-seo server                           Server name and version

Options
  --json         Print the raw JSON result
  --limit <n>    Number of rows (cited-sources, keywords, outlets)
  --buyable      cited-sources: only sites with a placement available
  -h, --help     Show this help
  -v, --version  Show the version

Examples
  npx github:essentras-git/seo-tools-cli dr github.com stripe.com
  npx github:essentras-git/seo-tools-cli ai-visibility notion.so
  npx github:essentras-git/seo-tools-cli cited-sources "best crm for startups" --limit 10

Everything here is read-only: nothing is bought, charged or published.
More: https://essentras.com/agents?utm_source=github&utm_medium=seo-tools-cli`;

function parseArgs(argv) {
  const pos = [];
  const opt = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") opt.help = true;
    else if (a === "-v" || a === "--version") opt.version = true;
    else if (a.startsWith("--")) {
      const [k, inline] = a.slice(2).split("=");
      const next = argv[i + 1];
      if (inline !== undefined) opt[k] = inline;
      else if (next !== undefined && !next.startsWith("--")) opt[k] = argv[++i];
      else opt[k] = true;
    } else pos.push(a);
  }
  return { pos, opt };
}

const num = (v) => (v === undefined || v === true ? undefined : Number(v));

async function main() {
  const { pos, opt } = parseArgs(process.argv.slice(2));
  const [cmd, ...rest] = pos;
  if (opt.version) return console.log(VERSION);
  if (opt.help || !cmd) return console.log(HELP);
  const json = !!opt.json;
  const print = (data, render) => console.log(json ? JSON.stringify(data, null, 2) : render(data));

  switch (cmd) {
    case "dr":
    case "authority": {
      if (!rest.length) throw usage("dr needs at least 1 domain");
      const results = await Promise.all(rest.map((d) => callTool("check_domain_authority", { domain: cleanDomain(d) })));
      if (json) return console.log(JSON.stringify(results.length === 1 ? results[0] : results, null, 2));
      return console.log(results.length === 1 ? fmt.authority(results[0]) : fmt.authorityTable(results));
    }
    case "ai-visibility":
    case "ai": {
      if (!rest[0]) throw usage("ai-visibility needs a domain, e.g. notion.so");
      const args = { domain: cleanDomain(rest[0]) };
      if (opt.question) args.question = String(opt.question);
      return print(await callTool("check_ai_visibility", args), fmt.visibility);
    }
    case "cited-sources":
    case "cited": {
      const topic = rest.join(" ");
      if (!topic) throw usage('cited-sources needs a topic, e.g. "best crm for startups"');
      const args = { topic, limit: num(opt.limit) ?? 12 };
      if (opt.buyable) args.only_buyable = true;
      return print(await callTool("find_cited_sources", args), fmt.cited);
    }
    case "keywords":
    case "kw": {
      const seed = rest.join(" ");
      if (!seed) throw usage('keywords needs a seed, e.g. "press release"');
      const args = { seed, limit: num(opt.limit) ?? 20 };
      if (opt.market) args.market = String(opt.market).toLowerCase();
      return print(await callTool("seo_keyword_ideas", args), fmt.keywords);
    }
    case "outlets": {
      const args = { limit: num(opt.limit) ?? 10 };
      if (rest.length) args.q = rest.join(" ");
      for (const [flag, key] of [["topic", "topic"], ["country", "country"], ["region", "region"], ["language", "language"]]) {
        if (typeof opt[flag] === "string") args[key] = opt[flag];
      }
      for (const [flag, key] of [["max-price", "max_price"], ["min-price", "min_price"], ["min-dr", "min_dr"], ["min-da", "min_da"]]) {
        if (opt[flag] !== undefined) args[key] = num(opt[flag]);
      }
      if (opt.dofollow) args.dofollow = true;
      return print(await callTool("search_outlets", args), fmt.outlets);
    }
    case "server": {
      return print(await serverInfo(), (s) => `${s.title || s.name} ${s.version}\n${s.websiteUrl || ""}`);
    }
    default:
      throw usage(`Unknown command: ${cmd}`);
  }
}

function cleanDomain(input) {
  return String(input).trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/.*$/, "").toLowerCase();
}

function usage(message) {
  const e = new Error(message);
  e.usage = true;
  return e;
}

main().catch((err) => {
  console.error(`essentras-seo: ${err.message}`);
  if (err.usage) console.error("Run essentras-seo --help for usage.");
  process.exit(err.usage ? 2 : 1);
});
