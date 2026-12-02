#!/usr/bin/env node
// Sends one hook event (a tool used, or the end of a turn) to Kubbo's trace of the factory run this session works.
// Kubbo keeps it only while this token holds a running factory run, and only for the session that took it.
// Never blocks Claude Code: any failure is silent, and the request times out after 3 seconds.
const url = (process.env.CLAUDE_PLUGIN_OPTION_API_URL || "https://api.kubbo.angelkurten.com").replace(/\/$/, "");
const token = process.env.CLAUDE_PLUGIN_OPTION_API_TOKEN;
let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", async () => {
  if (!token) return;
  let e;
  try {
    e = JSON.parse(raw);
  } catch {
    return;
  }
  const short = (v) => (v === undefined ? "" : (typeof v === "string" ? v : JSON.stringify(v)).slice(0, 400));
  const body = {
    session_id: e.session_id,
    event: e.hook_event_name,
    tool: e.tool_name || "",
    input: short(e.tool_input),
    output: short(e.tool_response),
  };
  try {
    await fetch(`${url}/factory/trace`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    // the trace is best effort; the work goes on
  }
});
