export function getMcpResourceUrl() {
  if (process.env.MCP_RESOURCE_URL) {
    return process.env.MCP_RESOURCE_URL.replace(/\/$/, "");
  }

  if (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_APP_URL) {
    return `${process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "")}/mcp`;
  }

  return "http://localhost:3000/mcp";
}

/**
 * Extract an MCP API key from `Authorization: Bearer <key>` or `x-api-key: <key>`.
 */
export function extractApiKeyFromRequest(req) {
  const authHeader = req.headers.get("authorization");
  if (authHeader) {
    const match = authHeader.trim().match(/^Bearer\s+(\S+)$/i);
    if (match?.[1]) {
      return match[1].trim();
    }
    return null;
  }

  const xApiKey = req.headers.get("x-api-key");
  if (xApiKey && xApiKey.trim()) {
    return xApiKey.trim();
  }

  return null;
}
