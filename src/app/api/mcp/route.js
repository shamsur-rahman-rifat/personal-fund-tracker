import { createMcpHandler, withMcpAuth } from "mcp-handler";
import { verifyApiKeyToken } from "@/lib/mcp/auth";
import { registerTransactionTools } from "@/lib/mcp/tools/transactions";
import { registerPlatformTools } from "@/lib/mcp/tools/platforms";

/**
 * Full MCP parity for the dashboard: every tool here calls the same
 * lib/services/* functions the server actions call, scoped to the caller's
 * own data. Auth is the same per-user API key system as Settings → API
 * Keys (see lib/mcp/auth.js) — not Clerk OAuth, since this app has no
 * server-side concept of "client app" beyond the user's own key.
 */
const handler = createMcpHandler(
  (server) => {
    registerTransactionTools(server);
    registerPlatformTools(server);
  },
  {
    serverInfo: { name: "fund-tracker", version: "1.0.0" },
  }
);

const authedHandler = withMcpAuth(handler, verifyApiKeyToken, { required: true });

export { authedHandler as GET, authedHandler as POST, authedHandler as DELETE };
