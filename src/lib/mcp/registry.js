import { logAudit } from "./audit.js";

function getIdentity(ctx) {
  const extra = ctx?.http?.authInfo?.extra;
  const ownerId = extra?.clerkId;
  if (!ownerId) {
    throw new Error("Unauthenticated: no valid API key.");
  }
  return { ownerId, apiKeyId: extra.apiKeyId };
}

function toToolResult(data) {
  return {
    content: [{ type: "text", text: JSON.stringify(data ?? null, null, 2) }],
    structuredContent: data && typeof data === "object" ? data : { value: data },
  };
}

function toErrorResult(message) {
  return { content: [{ type: "text", text: message }], isError: true };
}

/**
 * Registers one MCP tool. Identity comes only from `ctx.http.authInfo`
 * (never from tool input), every call is scoped to the caller's own data —
 * this app has no admin role to grant anything wider — and every
 * non-read-only call is audit-logged by id, never by content.
 */
export function defineTool(server, name, config, handler) {
  server.registerTool(name, config, async (args, ctx) => {
    let identity;
    try {
      identity = getIdentity(ctx);
    } catch (error) {
      return toErrorResult(error.message);
    }

    const isReadOnly = Boolean(config.annotations?.readOnlyHint);
    try {
      const data = await handler(identity.ownerId, args, identity);
      if (!isReadOnly) {
        logAudit({
          ownerId: identity.ownerId,
          apiKeyId: identity.apiKeyId,
          tool: name,
          target: args?.id ?? null,
          result: "success",
        });
      }
      return toToolResult(data);
    } catch (error) {
      if (!isReadOnly) {
        logAudit({
          ownerId: identity.ownerId,
          apiKeyId: identity.apiKeyId,
          tool: name,
          target: args?.id ?? null,
          result: "error",
          error: error.message,
        });
      }
      return toErrorResult(error.message || "Tool call failed");
    }
  });
}
