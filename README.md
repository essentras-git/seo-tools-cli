# essentras-seo: SEO and AI visibility checks from your terminal

[![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](package.json)
[![Dependencies](https://img.shields.io/badge/dependencies-0-blue)](package.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-lightgrey)](LICENSE)

A small, dependency-free command line tool that answers 5 everyday SEO questions in one line each:

| Command | Question it answers |
| --- | --- |
| `essentras-seo dr <domain...>` | How strong is this domain (Essentras Authority, Ahrefs DR) and does it carry risk flags? |
| `essentras-seo ai-visibility <domain>` | Do ChatGPT, Gemini, Claude and others name this brand? Who do they name instead? |
| `essentras-seo cited-sources "<topic>"` | Which websites do AI answers cite for this topic? |
| `essentras-seo keywords "<seed>"` | What do people search for around this seed, with volume, CPC and competition? |
| `essentras-seo outlets [filters]` | Which publications can I get an article on, at what fixed price? |

It calls the public, read-only [Essentras MCP server](https://github.com/essentras-git/essentras-mcp) (`https://essentras.com/api/mcp`). No account, no API key, no install step, nothing is ever bought or charged.

## Contents

- [Install and run](#install-and-run)
- [Commands](#commands)
  - [dr: domain authority](#dr-domain-authority)
  - [ai-visibility: does AI name the brand](#ai-visibility-does-ai-name-the-brand)
  - [cited-sources: what AI answers cite](#cited-sources-what-ai-answers-cite)
  - [keywords: keyword ideas](#keywords-keyword-ideas)
  - [outlets: press and article placements](#outlets-press-and-article-placements)
- [JSON output and scripting](#json-output-and-scripting)
- [Recipes](#recipes)
- [How it works](#how-it-works)
- [Where the data comes from](#where-the-data-comes-from)
- [FAQ](#faq)
- [More from Essentras](#more-from-essentras)

## Install and run

Run it straight from GitHub with `npx` (Node 18 or newer):

```bash
npx github:essentras-git/seo-tools-cli dr github.com
```

Or clone it and link the binary:

```bash
git clone https://github.com/essentras-git/seo-tools-cli.git
cd seo-tools-cli
npm link            # makes `essentras-seo` available everywhere
essentras-seo --help
```

Or just run the file, it has no dependencies:

```bash
node bin/essentras-seo.mjs dr github.com
```

The package is published on GitHub only, not on the npm registry.

## Commands

### dr: domain authority

```bash
essentras-seo dr github.com
```

```
github.com
  Essentras Authority  97 (elite, top 1% of checked domains)
  Domain Rating        97 (Domain Rating by Ahrefs)
  Moz DA               n/a
  Referring domains    n/a
  Registered           2007-10-09
  Flags:
    aiBlocked (low) robots.txt blocks AI crawlers (Bytespider), so AI assistants may not read or cite the site.

  Higher authority publishers with fixed prices:
    sports.tmcnet.com          Ahrefs DR  80  $217  https://essentras.com/publishers/sports-tmcnet-com
    ipsnews.net                Ahrefs DR  78  $140  https://essentras.com/publishers/ipsnews-net
    digest.epizy.com           Ahrefs DR  77  $130  https://essentras.com/publishers/digest-epizy-com

  Full report: https://essentras.com/tools/domain-authority-checker/github.com
```

Pass several domains to get a comparison table:

```bash
essentras-seo dr stripe.com wikipedia.org essentras.com
```

```
Domain         Authority  Band   Ahrefs DR  Flags
-------------  ---------  -----  ---------  -----
stripe.com     95         elite  95         none
essentras.com  16         weak   16         none
wikipedia.org  97         elite  n/a        none
```

Yes, that is our own domain at 16. The numbers are what they are.

Risk flags the server can raise include link farm patterns, a thin backlink profile, a young domain and AI crawlers blocked in `robots.txt`. Check them before you pay for a link on any site.

### ai-visibility: does AI name the brand

```bash
essentras-seo ai-visibility notion.so
```

```
Notion Labs (notion.so)
  3 of 3 buyer questions named Notion Labs in at least one model's answer.
  Models (green = named the brand): metaai grok perplexity chatgpt deepseek gemini claude
  Named instead: ClickUp, Zapier, Slack, Asana, monday.com, Microsoft, Make, ChatGPT
  Questions asked:
    - What are the best AI tools for business productivity and workflow management?
    - Which AI workspace platforms should I compare for team collaboration and knowledge management?
    - What are the top AI productivity tools that can help automate work tasks?
  Stored check from 2026-12-07. A stored result from the date above. Models change their answers over time, and a single run is a sample, not a ranking.
```

This reads the latest stored public [AI Check](https://essentras.com/ai-check?utm_source=github&utm_medium=seo-tools-cli) for the domain. If there is none yet, the command says so and links the free check. Add `--question "..."` to focus on 1 buyer question.

### cited-sources: what AI answers cite

```bash
essentras-seo cited-sources "best project management software" --limit 6
```

```
Sources AI answers cite for "best project management software"
Based on 112 stored answers, 752 sources found, 39 with a placement available.

Domain               Answers  Citations  Models                                  Placement
-------------------  -------  ---------  --------------------------------------  ---------
g2.com               17       23         chatgpt,claude,grok,metaai,perplexity   -
forbes.com           13       14         claude,deepseek,grok,perplexity         -
zapier.com           10       12         chatgpt,claude,grok,perplexity          -
...
```

Add `--buyable` to list only the cited sites where a placement exists, with its price and outlet id:

```
Domain              Answers  Citations  Models                    Placement
------------------  -------  ---------  ------------------------  ---------------------------
builtin.com         4        11         grok,perplexity           $1663 (builtin-com)
morningstar.com     4        4          chatgpt,grok,metaai       $345 (morningstar-com)
walletinvestor.com  3        4          deepseek,grok,perplexity  $687 (walletinvestor-com)
```

If no stored answer matches the topic, the command says so instead of guessing.

### keywords: keyword ideas

```bash
essentras-seo keywords "backlinks" --limit 5
essentras-seo keywords "press release" --market uk
```

```
Keyword ideas for "backlinks" (US)
353 matching keywords. Google Keyword Planner (Google Ads), pulled by Essentras. A dated snapshot, not live data. Snapshot 2026-10-14.

Keyword                 Monthly searches  CPC (USD)         Competition
----------------------  ----------------  ----------------  -----------
checking backlinks      100K to 1M        $2.05 to 10.69    low
search backlinks        100K to 1M        $2.05 to 10.69    low
buy backlinks           1K to 10K         $12.78 to 52.27   medium
purchase backlinks      1K to 10K         $12.78 to 52.27   medium
seo services backlinks  100 to 1K         $10.56 to 126.83  low
```

Markets: `us`, `uk`, `ca`, `au`, `ae`, `in`, `es`, `mx`, `br`, `de`, `fr`, `it`. Volumes are the ranges Google reports, not invented point estimates.

### outlets: press and article placements

```bash
essentras-seo outlets --topic finance --max-price 250 --limit 4
essentras-seo outlets --country US --min-dr 60 --dofollow
essentras-seo outlets "Yahoo"
```

```
43 placements found

Outlet             Price  Ahrefs DR  Turnaround         Link      Id
-----------------  -----  ---------  -----------------  --------  -----------------
mcnbiografias.com  $104   55         1-3 business days  dofollow  mcnbiografias-com
findglocal.com     $110   70         1-2 weeks          dofollow  findglocal-com
...
```

Filters: `--topic`, `--country`, `--region`, `--language`, `--max-price`, `--min-price`, `--min-dr`, `--min-da`, `--dofollow`. A free-text argument matches the publication name. Every price is fixed and public; placements are refunded if not published or the turnaround is missed ([terms](https://essentras.com/legal/refunds?utm_source=github&utm_medium=seo-tools-cli)). Browse the same marketplace on the web at [essentras.com/publishers](https://essentras.com/publishers?utm_source=github&utm_medium=seo-tools-cli).

## JSON output and scripting

Every command accepts `--json` and prints the raw structured result from the server, so you can pipe it into `jq`:

```bash
# Authority score only
essentras-seo dr example.com --json | jq '.essentras_authority.score'

# Domains AI cites for a topic, one per line
essentras-seo cited-sources "best crm software" --json | jq -r '.sources[].domain'

# Cheapest dofollow tech placement under $200
essentras-seo outlets --topic technology --max-price 200 --dofollow --json \
  | jq -r '.results | sort_by(.price.amount) | .[0] | "\(.outlet.name) $\(.price.amount)"'
```

Exit codes: `0` success, `1` network or server error, `2` usage error. Colors turn off automatically when output is not a terminal, or when `NO_COLOR` is set.

## Recipes

**Weekly competitor authority check in CI**

```bash
essentras-seo dr yourbrand.com rival1.com rival2.com --json \
  | jq -r '.[] | [.domain, .essentras_authority.score, .ahrefs_domain_rating.value] | @csv' >> authority.csv
```

**Vet a list of link offers before you pay**

```bash
while read -r d; do
  essentras-seo dr "$d" --json | jq -r '"\(.domain)\t\(.essentras_authority.score)\t\([.flags[].flag] | join(","))"'
done < offers.txt
```

**From "who does AI cite" to a priced shortlist**

```bash
essentras-seo cited-sources "your category" --buyable
# then open the publisher pages, or ask an MCP-enabled assistant to quote_placements on the ids
```

## How it works

The CLI is about 300 lines across 3 files:

- [`bin/essentras-seo.mjs`](bin/essentras-seo.mjs): argument parsing and commands.
- [`lib/mcp.mjs`](lib/mcp.mjs): a minimal MCP client. It sends JSON-RPC 2.0 `tools/call` requests over HTTPS to `https://essentras.com/api/mcp` and handles both JSON and Server-Sent Events responses.
- [`lib/format.mjs`](lib/format.mjs): plain text tables.

Command to tool mapping:

| Command | MCP tool |
| --- | --- |
| `dr` | `check_domain_authority` |
| `ai-visibility` | `check_ai_visibility` |
| `cited-sources` | `find_cited_sources` |
| `keywords` | `seo_keyword_ideas` |
| `outlets` | `search_outlets` |

Set `ESSENTRAS_MCP_URL` to use another endpoint. Run the live smoke test with `npm test`.

## Where the data comes from

- **Domain Rating by Ahrefs** and **Domain Authority by Moz** are shown as those vendors report them, with the vendor named next to every figure. **Essentras Authority** is Essentras' own 0 to 100 blend, and the JSON explains what drives it.
- **AI visibility** and **cited sources** come from stored public AI Checks: buyer questions asked to ChatGPT, Gemini, Claude, Perplexity and other models. A single run is a sample, not a ranking. For tracking over time there is the [AI Tracker](https://essentras.com/ai-tracker?utm_source=github&utm_medium=seo-tools-cli).
- **Keyword ideas** are a dated snapshot of Google Keyword Planner ranges.
- **Outlets** are the public Essentras marketplace of 5,600+ publications with fixed prices. The full catalog of 153,000+ sites is members-only at [essentras.com/full-catalog](https://essentras.com/full-catalog?utm_source=github&utm_medium=seo-tools-cli).

Nothing here promises rankings, backlinks or that an AI assistant will name a brand.

## FAQ

**Is it free?** Yes. The checks are free and read-only.

**Do I need an API key?** No.

**Why is it not on npm?** It is small enough to run from GitHub with `npx github:essentras-git/seo-tools-cli`, and we prefer to keep 1 source of truth.

**Can I use it in a commercial project?** Yes, the code is MIT. Please cache results and avoid hammering the endpoint.

**What about the other tools on the server?** The MCP server also prices baskets and services and runs free case checkers. Use them from an AI assistant via the [MCP setup guide](https://github.com/essentras-git/essentras-mcp), or from code with its TypeScript and Python clients.

## More from Essentras

| Repository | What it is |
| --- | --- |
| [essentras-mcp](https://github.com/essentras-git/essentras-mcp) | MCP connector docs, configs for every client, TypeScript and Python clients |
| [essentras-claude-plugin](https://github.com/essentras-git/essentras-claude-plugin) | Essentras SEO plugin for Claude Code |
| [awesome-ai-visibility](https://github.com/essentras-git/awesome-ai-visibility) | Curated list of GEO and AI visibility resources |
| [pr-playbook](https://github.com/essentras-git/pr-playbook) | Open press release and digital PR playbook with templates |

Free tools: [AI Visibility Score](https://essentras.com/tools/ai-visibility-score?utm_source=github&utm_medium=seo-tools-cli), [Authority Audit](https://essentras.com/tools/authority-audit?utm_source=github&utm_medium=seo-tools-cli), [Domain Authority Checker](https://essentras.com/tools/domain-authority-checker?utm_source=github&utm_medium=seo-tools-cli), [AI Check](https://essentras.com/ai-check?utm_source=github&utm_medium=seo-tools-cli). Services: [press release distribution](https://essentras.com/services/press-release-distribution?utm_source=github&utm_medium=seo-tools-cli), [digital PR](https://essentras.com/services/digital-pr?utm_source=github&utm_medium=seo-tools-cli), [Google Knowledge Panels](https://essentras.com/services/google-knowledge-panel?utm_source=github&utm_medium=seo-tools-cli). Home: [essentras.com](https://essentras.com/?utm_source=github&utm_medium=seo-tools-cli).

## License

MIT, see [LICENSE](LICENSE).
