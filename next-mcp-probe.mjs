const endpoint = "http://localhost:3000/_next/mcp";
const baseHeaders = {
  Accept: "application/json, text/event-stream",
  "Content-Type": "application/json",
};
const initialize = await fetch(endpoint, {
  method: "POST",
  headers: baseHeaders,
  body: JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: {
      protocolVersion: "2025-03-26",
      capabilities: {},
      clientInfo: { name: "codex-next-dev-loop", version: "1.0" },
    },
  }),
});
const sessionId = initialize.headers.get("mcp-session-id");
console.log("initialize", initialize.status, "session", Boolean(sessionId));
console.log((await initialize.text()).slice(0, 1200));
const callTool = async (id, name, args = {}) => {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { ...baseHeaders, ...(sessionId ? { "Mcp-Session-Id": sessionId } : {}) },
    body: JSON.stringify({ jsonrpc: "2.0", id, method: "tools/call", params: { name, arguments: args } }),
  });
  const body = await response.text();
  const data = body.split("\n").find((line) => line.startsWith("data: "))?.slice(6);
  console.log(name, response.status, data || body.slice(0, 1000));
};
await callTool(2, "get_project_metadata");
await callTool(3, "get_routes", { routerType: "app" });
await callTool(4, "get_page_metadata");
await callTool(5, "get_compilation_issues");
await callTool(6, "get_errors");
const html = await fetch("http://localhost:3000/admin/dashboard").then((response) => response.text());
console.log("html-shell", html.length, "fallback", html.includes("Loading admin dashboard"), "dashboard", html.includes("Recent orders"));
