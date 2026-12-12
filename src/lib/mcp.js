import {
  McpTokenVerificationError,
  toClerkAuthInfo,
} from "@clerk/mcp-tools/next";

async function defaultGetClerkClient() {
  const { clerkClient } = await import("@clerk/nextjs/server");
  return clerkClient();
}

export const MCP_RESOURCE_URL = (
  process.env.MCP_RESOURCE_URL || "https://personal-fund-tracker.vercel.app/mcp"
).replace(/\/$/, "");

export const CLERK_ISSUER_URL = (
  process.env.CLERK_ISSUER_URL || "https://clerk.fund.com"
).replace(/\/$/, "");

export const MCP_REQUIRED_SCOPES = ["profile", "email"];

export function getMcpResourceUrl() {
  return MCP_RESOURCE_URL;
}

export function getClerkIssuerUrl() {
  return CLERK_ISSUER_URL;
}

/**
 * Derive the RFC 9728 protected-resource metadata URL from the resource URI.
 * e.g. https://personal-fund-tracker.vercel.app/mcp
 *   -> https://personal-fund-tracker.vercel.app/.well-known/oauth-protected-resource/mcp
 */
export function deriveProtectedResourceMetadataUrl(
  resourceUrl = MCP_RESOURCE_URL
) {
  const url = new URL(resourceUrl);
  const path = url.pathname === "/" ? "" : url.pathname.replace(/\/$/, "");
  return `${url.origin}/.well-known/oauth-protected-resource${path}`;
}

/**
 * Derive the RFC 8414 authorization-server discovery URL from the Clerk issuer URI.
 * e.g. https://clerk.fund.com
 *   -> https://clerk.fund.com/.well-known/oauth-authorization-server
 */
export function deriveAuthorizationServerMetadataUrl(
  issuerUrl = CLERK_ISSUER_URL
) {
  const url = new URL(issuerUrl);
  const path = url.pathname === "/" ? "" : url.pathname.replace(/\/$/, "");
  return `${url.origin}/.well-known/oauth-authorization-server${path}`;
}

function normalizeUrl(value) {
  return String(value).replace(/\/$/, "");
}

function hasExactAudience(aud, expectedResource) {
  if (Array.isArray(aud)) {
    return aud.some((entry) => normalizeUrl(entry) === expectedResource);
  }
  if (typeof aud === "string" && aud.length > 0) {
    return normalizeUrl(aud) === expectedResource;
  }
  return false;
}

/**
 * Verify a Clerk OAuth 2.1 access token for the MCP resource.
 * - Rejects unauthenticated requests and session tokens (requires `tokenType === "oauth_token"`).
 * - Uses Clerk's `authenticateRequest` with `acceptsToken: "oauth_token"` and `audience: MCP_RESOURCE_URL`
 *   (never decodes an unverified JWT; performs resource-aware verification/introspection).
 * - Explicitly validates issuer, expiry, and exact audience on the verified auth object when exposed.
 */
export async function verifyClerkMcpToken(
  token,
  _req,
  { getClerkClient = defaultGetClerkClient } = {}
) {
  const client = await getClerkClient();
  if (!client || typeof client.authenticateRequest !== "function") {
    throw new Error("Clerk client with authenticateRequest is required");
  }

  const requestState = await client.authenticateRequest(
    new Request(MCP_RESOURCE_URL, {
      headers: { authorization: `Bearer ${token}` },
    }),
    {
      acceptsToken: "oauth_token",
      audience: MCP_RESOURCE_URL,
    }
  );

  if (!requestState?.isAuthenticated) {
    throw new McpTokenVerificationError(
      requestState?.reason || "invalid_token",
      requestState?.message || "Clerk rejected the OAuth access token"
    );
  }

  const auth = requestState.toAuth();
  if (!auth || auth.tokenType !== "oauth_token") {
    throw new McpTokenVerificationError(
      "invalid_token_type",
      "Only Clerk OAuth access tokens are accepted; session tokens are rejected"
    );
  }

  if (!auth.userId || !auth.clientId) {
    throw new McpTokenVerificationError(
      "token-claims-missing",
      "Verified token is missing required userId or clientId"
    );
  }

  // Explicit issuer check if exposed on the verified auth object
  const verifiedIssuer = auth.iss ?? auth.issuer;
  if (verifiedIssuer !== undefined) {
    if (normalizeUrl(verifiedIssuer) !== normalizeUrl(CLERK_ISSUER_URL)) {
      throw new McpTokenVerificationError(
        "token-issuer-mismatch",
        `Token issuer '${verifiedIssuer}' does not match '${CLERK_ISSUER_URL}'`
      );
    }
  }

  // Explicit expiry check if exposed on the verified auth object
  const verifiedExp = auth.exp ?? auth.expiresAt;
  if (verifiedExp !== undefined) {
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (typeof verifiedExp !== "number" || verifiedExp <= nowSeconds) {
      throw new McpTokenVerificationError(
        "token-expired",
        "OAuth access token has expired"
      );
    }
  }

  // Explicit audience check if exposed on the verified auth object
  const verifiedAud = auth.aud ?? auth.audience;
  if (verifiedAud !== undefined) {
    if (!hasExactAudience(verifiedAud, normalizeUrl(MCP_RESOURCE_URL))) {
      throw new McpTokenVerificationError(
        "token-audience-mismatch",
        `Token audience does not match '${MCP_RESOURCE_URL}'`
      );
    }
  }

  const authInfo = toClerkAuthInfo(auth, token);
  if (!authInfo) {
    throw new McpTokenVerificationError(
      "token-claims-missing",
      "Unable to construct ClerkAuthInfo from verified token"
    );
  }

  return authInfo;
}

export const mcpAuthOptions = {
  resourceUrl: MCP_RESOURCE_URL,
  requiredScopes: MCP_REQUIRED_SCOPES,
  discoverable: false,
  reporting: true,
  verifyToken: (token, req) => verifyClerkMcpToken(token, req),
};
