import crypto from "node:crypto";
import connectDB from "@/lib/mongodb";
import ApiKey from "@/models/ApiKey";

export const API_KEY_PREFIX = "ft_live_";

export function hashApiKey(rawKey) {
  return crypto.createHash("sha256").update(rawKey).digest("hex");
}

export function generateRawApiKey() {
  return `${API_KEY_PREFIX}${crypto.randomBytes(24).toString("hex")}`;
}

export function isValidApiKeyFormat(rawKey) {
  return (
    typeof rawKey === "string" &&
    rawKey.startsWith(API_KEY_PREFIX) &&
    rawKey.length === API_KEY_PREFIX.length + 48
  );
}

/**
 * Generate a new unique MCP API key for a Clerk user.
 * Revokes any previously active keys for that user so each user has one active key.
 */
export async function generateUserApiKey(clerkId, name = "Default MCP Key") {
  if (!clerkId || typeof clerkId !== "string") {
    throw new Error("Authenticated user ID is required");
  }

  await connectDB();

  await ApiKey.updateMany(
    { clerkId, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );

  const rawKey = generateRawApiKey();
  const keyHash = hashApiKey(rawKey);
  const keyPrefix = `${rawKey.slice(0, 14)}...`;

  const created = await ApiKey.create({
    clerkId,
    name: typeof name === "string" && name.trim() ? name.trim() : "Default MCP Key",
    keyHash,
    keyPrefix,
  });

  return {
    apiKey: rawKey,
    keyPrefix: created.keyPrefix,
    name: created.name,
    createdAt: created.createdAt,
  };
}

/**
 * Return metadata for the user's currently active API key (never returns the raw key or hash).
 */
export async function getUserApiKeyStatus(clerkId) {
  if (!clerkId || typeof clerkId !== "string") {
    throw new Error("Authenticated user ID is required");
  }

  await connectDB();

  const active = await ApiKey.findOne({ clerkId, revokedAt: null })
    .sort({ createdAt: -1 })
    .select("keyPrefix name createdAt lastUsedAt")
    .lean();

  if (!active) {
    return { hasKey: false };
  }

  return {
    hasKey: true,
    keyPrefix: active.keyPrefix,
    name: active.name,
    createdAt: active.createdAt,
    lastUsedAt: active.lastUsedAt,
  };
}

/**
 * Revoke all active MCP API keys for the given Clerk user.
 */
export async function revokeUserApiKey(clerkId) {
  if (!clerkId || typeof clerkId !== "string") {
    throw new Error("Authenticated user ID is required");
  }

  await connectDB();

  const result = await ApiKey.updateMany(
    { clerkId, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );

  return { revokedCount: result.modifiedCount || 0 };
}

/**
 * Authenticate an incoming MCP API key and return its owner's Clerk user ID.
 * Returns null if the key is missing, malformed, unknown, or revoked.
 */
export async function authenticateApiKey(rawKey) {
  if (!isValidApiKeyFormat(rawKey)) {
    return null;
  }

  await connectDB();

  const keyHash = hashApiKey(rawKey);
  const record = await ApiKey.findOne({ keyHash, revokedAt: null })
    .select("_id clerkId keyPrefix")
    .lean();

  if (!record) {
    return null;
  }

  // Update lastUsedAt without blocking the request
  ApiKey.updateOne({ _id: record._id }, { $set: { lastUsedAt: new Date() } }).catch(
    () => {}
  );

  return {
    userId: record.clerkId,
    keyId: String(record._id),
    keyPrefix: record.keyPrefix,
  };
}
