import crypto from "node:crypto";

/** SHA-256 hex digest. Must match the Web Crypto hashing done in the MCP worker. */
export function hashApiKey(rawKey) {
  return crypto.createHash("sha256").update(rawKey).digest("hex");
}

export function generateApiKey() {
  const rawKey = `fk_${crypto.randomBytes(24).toString("base64url")}`;
  return { rawKey, keyPrefix: rawKey.slice(0, 10) };
}
