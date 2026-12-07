// Minimal MCP-over-HTTP client (JSON-RPC 2.0, Streamable HTTP). No dependencies.
export const ENDPOINT = process.env.ESSENTRAS_MCP_URL || "https://essentras.com/api/mcp";
const PROTOCOL_VERSION = "2025-06-18";
let nextId = 1;

async function rpc(method, params) {
  const id = nextId++;
  let res;
  try {
    res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        "mcp-protocol-version": PROTOCOL_VERSION,
        "user-agent": "essentras-seo-cli/1.0.0",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id, method, ...(params ? { params } : {}) }),
      signal: AbortSignal.timeout(60_000),
    });
  } catch (err) {
    throw new Error(`Could not reach ${ENDPOINT}: ${err.cause?.code || err.message}`);
  }
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${ENDPOINT}`);
  let body = await res.text();
  if ((res.headers.get("content-type") || "").includes("text/event-stream")) {
    const msgs = body
      .split("\n\n")
      .map((b) => b.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trimStart()).join("\n"))
      .filter(Boolean)
      .map((d) => JSON.parse(d));
    const msg = msgs.find((m) => m.id === id);
    if (!msg) throw new Error("No response in event stream");
    body = JSON.stringify(msg);
  }
  const msg = JSON.parse(body);
  if (msg.error) throw new Error(msg.error.message || "MCP error");
  return msg.result;
}

export async function callTool(name, args) {
  const result = await rpc("tools/call", { name, arguments: args });
  const text = result.content?.find((c) => c.type === "text")?.text;
  if (result.isError) throw new Error(text || `${name} failed`);
  if (result.structuredContent) return result.structuredContent;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function serverInfo() {
  const r = await rpc("initialize", {
    protocolVersion: PROTOCOL_VERSION,
    capabilities: {},
    clientInfo: { name: "essentras-seo-cli", version: "1.0.0" },
  });
  return r.serverInfo;
}
