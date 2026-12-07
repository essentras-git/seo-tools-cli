// Plain-text renderers for each command. Kept separate so they are easy to test and change.
const tty = process.stdout.isTTY && !process.env.NO_COLOR;
const c = (code) => (s) => (tty ? `\x1b[${code}m${s}\x1b[0m` : String(s));
const bold = c(1);
const dim = c(2);
const green = c(32);
const yellow = c(33);

const na = (v) => (v === null || v === undefined || v === "" ? "n/a" : v);
const pad = (s, n) => String(na(s)).padEnd(n);
const lpad = (s, n) => String(na(s)).padStart(n);

function table(headers, rows) {
  const widths = headers.map((h, i) => Math.max(h.length, ...rows.map((r) => String(na(r[i])).length)));
  const line = (cells) => cells.map((v, i) => pad(v, widths[i])).join("  ").trimEnd();
  return [bold(line(headers)), dim(widths.map((w) => "-".repeat(w)).join("  ")), ...rows.map(line)].join("\n");
}

export function authority(r) {
  const ea = r.essentras_authority || {};
  const out = [
    bold(`${r.domain}`),
    `  Essentras Authority  ${bold(na(ea.score))} ${dim(`(${na(ea.band)}, top ${ea.percentile_among_checked_domains ? Math.max(1, 100 - ea.percentile_among_checked_domains) : "?"}% of checked domains)`)}`,
    `  Domain Rating        ${na(r.ahrefs_domain_rating?.value)} ${dim("(Domain Rating by Ahrefs)")}`,
    `  Moz DA               ${na(r.moz_domain_authority?.value ?? r.moz_domain_authority)}`,
    `  Referring domains    ${na(r.referring_domains?.value ?? r.referring_domains)}`,
    `  Registered           ${na(String(r.domain_registered || "").slice(0, 10))}`,
  ];
  const flags = r.flags || [];
  out.push(flags.length ? `  Flags:` : `  Flags                ${green("none")}`);
  for (const f of flags) out.push(`    ${yellow(f.flag)} (${f.severity}) ${dim(f.detail || "")}`);
  const pubs = r.higher_authority_publishers_to_get_links_from || [];
  if (pubs.length) {
    out.push("", `  Higher authority publishers with fixed prices:`);
    for (const p of pubs.slice(0, 5)) out.push(`    ${pad(p.domain, 26)} Ahrefs DR ${lpad(p.dr, 3)}  $${p.price_usd}  ${dim(p.url || "")}`);
  }
  if (r.report_url || r.link) out.push("", dim(`  Full report: ${r.report_url || r.link}`));
  return out.join("\n");
}

export function authorityTable(results) {
  const rows = results.map((r) => [
    r.domain,
    r.essentras_authority?.score,
    r.essentras_authority?.band,
    r.ahrefs_domain_rating?.value,
    (r.flags || []).map((f) => f.flag).join(", ") || "none",
  ]);
  return table(["Domain", "Authority", "Band", "Ahrefs DR", "Flags"], rows);
}

export function visibility(r) {
  if (r.status && r.status !== "stored_check") {
    return [bold(r.domain || ""), `  ${r.message || r.summary || r.status}`, r.link ? dim(`  ${r.link}`) : ""].join("\n");
  }
  const named = new Set(r.models_that_named_the_brand || []);
  const models = (r.models_that_answered || []).map((m) => (named.has(m) ? green(m) : dim(m))).join(" ");
  return [
    bold(`${r.brand || r.domain} (${r.domain})`),
    `  ${r.summary}`,
    `  Models (green = named the brand): ${models}`,
    r.competitors_named_instead?.length ? `  Named instead: ${r.competitors_named_instead.join(", ")}` : "",
    r.asked_questions?.length ? `  Questions asked:\n${r.asked_questions.map((q) => `    - ${q}`).join("\n")}` : "",
    dim(`  Stored check from ${String(r.checked_at || "").slice(0, 10)}. ${r.caveat || ""}`),
    r.link ? dim(`  Answers: ${r.link}`) : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export function cited(r) {
  if (r.status && r.status !== "ok") {
    return [bold(`Sources AI answers cite for "${r.topic}"`), `  ${r.message || r.status}`, r.next_step ? dim(`  ${r.next_step}`) : "", r.link ? dim(`  ${r.link}`) : ""]
      .filter(Boolean)
      .join("\n");
  }
  const rows = (r.sources || []).map((s) => [
    s.domain,
    s.cited_in_answers,
    s.times_cited,
    (s.models || []).join(","),
    s.in_catalog ? (s.placement?.price_usd ? `$${s.placement.price_usd} (${s.placement.outlet_id})` : "yes") : "-",
  ]);
  const b = r.based_on || {};
  return [
    bold(`Sources AI answers cite for "${r.topic}"`),
    dim(`Based on ${na(b.answers_matched)} stored answers, ${na(b.sources_found)} sources found, ${na(b.sources_in_catalog)} with a placement available.`),
    "",
    rows.length ? table(["Domain", "Answers", "Citations", "Models", "Placement"], rows) : "No sources found for that topic yet.",
    "",
    dim(r.caveat || ""),
    dim(r.placement_note || ""),
  ]
    .filter((x) => x !== undefined)
    .join("\n");
}

export function keywords(r) {
  const rows = (r.keywords || []).map((k) => [k.keyword, k.monthly_searches, k.cpc_usd ? `$${k.cpc_usd}` : "", k.competition]);
  return [
    bold(`Keyword ideas for "${r.seed}" (${String(r.market || "").toUpperCase()})`),
    dim(`${na(r.keywords_matching)} matching keywords. ${r.source || ""} Snapshot ${na(r.snapshot)}.`),
    "",
    table(["Keyword", "Monthly searches", "CPC (USD)", "Competition"], rows),
  ].join("\n");
}

export function outlets(r) {
  const rows = (r.results || []).map((o) => [
    o.outlet?.name,
    `$${o.price?.amount}`,
    o.outlet?.domain_rating,
    o.delivery?.turnaround_window,
    o.link?.dofollow ? "dofollow" : "nofollow",
    o.id,
  ]);
  return [
    bold(`${na(r.total)} placements found`),
    "",
    table(["Outlet", "Price", "Ahrefs DR", "Turnaround", "Link", "Id"], rows),
    "",
    dim("Fixed prices in USD. Refunded if not published or the turnaround is missed: https://essentras.com/legal/refunds"),
  ].join("\n");
}
