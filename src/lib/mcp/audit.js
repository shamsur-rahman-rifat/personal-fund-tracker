/**
 * Structured audit log for every MCP write/destructive tool call. Logs
 * identifiers only — never note text, amounts, or other record content.
 */
export function logAudit({ ownerId, apiKeyId, tool, target, result, error }) {
  console.log(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      level: result === "error" ? "warn" : "info",
      event: "mcp.tool_call",
      tool,
      ownerId,
      apiKeyId,
      target: target ?? null,
      result,
      error: error ?? undefined,
    })
  );
}
