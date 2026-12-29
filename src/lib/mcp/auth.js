import connectDB from "@/lib/mongodb";
import ApiKey from "@/models/ApiKey";
import { hashApiKey } from "@/lib/apiKeyHash";

/**
 * Verifies the MCP client's bearer token against the same per-user API key
 * system Settings → API Keys already issues (see actions/apiKeys.js). There
 * is no Clerk OAuth here: a key's owning `clerkId` *is* the caller's
 * identity for every tool call, exactly like `auth()` is for server actions.
 */
export async function verifyApiKeyToken(_request, bearerToken) {
  if (!bearerToken) {
    return undefined;
  }

  await connectDB();

  const keyHash = hashApiKey(bearerToken);
  const apiKey = await ApiKey.findOne({ keyHash, revokedAt: null });
  if (!apiKey) {
    return undefined;
  }

  // Best-effort; a failed write here must never block the tool call.
  ApiKey.updateOne({ _id: apiKey._id }, { $set: { lastUsedAt: new Date() } }).catch(() => {});

  return {
    token: bearerToken,
    clientId: String(apiKey._id),
    scopes: ["owner"],
    extra: {
      clerkId: apiKey.clerkId,
      apiKeyId: String(apiKey._id),
    },
  };
}
