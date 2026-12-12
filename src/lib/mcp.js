/**
 * Shared MCP server configuration for Clerk OAuth 2.1 authentication.
 *
 * `discoverable: false` enforces Clerk authentication immediately when an
 * MCP client connects, before any tools can be listed or invoked.
 */
export function getMcpResourceUrl() {
  if (process.env.MCP_RESOURCE_URL) {
    return process.env.MCP_RESOURCE_URL.replace(/\/$/, "");
  }

  if (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_APP_URL) {
    return `${process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "")}/mcp`;
  }

  return "http://localhost:3000/mcp";
}

export const mcpAuthOptions = {
  resourceUrl: getMcpResourceUrl(),
  requiredScopes: ["profile", "email"],
  discoverable: false,
  reporting: true,
};
